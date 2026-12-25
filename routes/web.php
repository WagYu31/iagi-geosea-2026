<?php

use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

use Illuminate\Support\Facades\Cache;
use App\Models\LandingPageSetting;

Route::get('/', function () {
    $settings = Cache::remember('landing-page-settings', 300, function () {
        $allSettings = LandingPageSetting::all();
        $formatted = [];
        foreach ($allSettings as $setting) {
            if ($setting->type === 'json') {
                $formatted[$setting->key] = json_decode($setting->value, true);
            } else {
                $formatted[$setting->key] = $setting->value;
            }
        }
        return $formatted;
    });

    return Inertia::render('LandingPage', ['serverSettings' => $settings]);
})->middleware(\App\Http\Middleware\TrackPageVisit::class)->name('landing');

// Public API for landing page settings (must be outside auth middleware)
Route::get('/api/landing-settings', [App\Http\Controllers\LandingPageSettingController::class, 'getPublicSettings']);
Route::get('/download/resource/{index}', [App\Http\Controllers\LandingPageSettingController::class, 'downloadResource'])->name('download.resource');

// Legal/Policy Pages (public, required by Midtrans for production)
Route::get('/privacy-policy', function () { return Inertia::render('PrivacyPolicy'); })->name('privacy.policy');
Route::get('/terms-and-conditions', function () { return Inertia::render('TermsAndConditions'); })->name('terms.conditions');
Route::get('/refund-policy', function () { return Inertia::render('RefundPolicy'); })->name('refund.policy');

// Public Visitor Tickets Registration & E-Ticket Routes
Route::get('/tickets', [App\Http\Controllers\VisitorTicketController::class, 'index'])->name('visitor.tickets');
Route::get('/tickets/group', [App\Http\Controllers\VisitorTicketController::class, 'groupIndex'])->name('visitor.tickets.group');
Route::post('/tickets', [App\Http\Controllers\VisitorTicketController::class, 'store'])->name('visitor.tickets.store');
Route::post('/tickets/lookup', [App\Http\Controllers\VisitorTicketController::class, 'lookup'])->name('visitor.tickets.lookup');
Route::get('/tickets/payment/{payment_code}', [App\Http\Controllers\VisitorTicketController::class, 'paymentStatus'])->name('visitor.payment.status');
Route::get('/tickets/receipt/{payment_code}', [App\Http\Controllers\VisitorTicketController::class, 'showReceipt'])->name('visitor.receipt.show');
Route::get('/tickets/{ticket_code}', [App\Http\Controllers\VisitorTicketController::class, 'showTicket'])->name('visitor.ticket.show');
Route::get('/ticket/{ticket_code}', [App\Http\Controllers\VisitorTicketController::class, 'showTicket'])->name('visitor.tickets.show');

// Midtrans webhook (public, no auth, no CSRF — called by Midtrans servers)
Route::post('/api/midtrans/notification', [App\Http\Controllers\PaymentController::class, 'handleNotification'])
    ->name('midtrans.notification')
    ->withoutMiddleware([
        \Illuminate\Foundation\Http\Middleware\VerifyCsrfToken::class,
        \Illuminate\Foundation\Http\Middleware\ValidateCsrfToken::class,
    ]);

// Xendit webhook (public, no auth, no CSRF — called by Xendit servers)
Route::post('/api/xendit/notification', [App\Http\Controllers\PaymentController::class, 'handleXenditWebhook'])
    ->name('xendit.notification')
    ->withoutMiddleware([
        \Illuminate\Foundation\Http\Middleware\VerifyCsrfToken::class,
        \Illuminate\Foundation\Http\Middleware\ValidateCsrfToken::class,
    ]);

Route::get('/dashboard', function () {
    $user = Auth::user();

    // Redirect reviewers to their specific dashboard
    if (strtolower($user->role) === 'reviewer') {
        return redirect()->route('reviewer.dashboard');
    }

    // Redirect juris to their specific dashboard
    if (strtolower($user->role) === 'juri') {
        return redirect()->route('juri.dashboard');
    }

    // Redirect admins to their specific dashboard
    if (strtolower($user->role) === 'admin') {
        return redirect()->route('admin.dashboard');
    }

    $submissions = $user->submissions()
        ->with(['payment', 'reviews'])
        ->get()
        ->map(function ($submission) {
            $submission->payment_status = $submission->payment?->verified ? 'paid' : 'unpaid';
            
            // Calculate average of all 5 categories per reviewer
            $validReviews = $submission->reviews->filter(fn($r) => $r->overall_score !== null);
            if ($validReviews->count() > 0) {
                $submission->score = $validReviews->avg(function($r) {
                    return (
                        ($r->originality_score ?? 0) +
                        ($r->relevance_score ?? 0) +
                        ($r->clarity_score ?? 0) +
                        ($r->methodology_score ?? 0) +
                        ($r->overall_score ?? 0)
                    ) / 5;
                });
            } else {
                $submission->score = null;
            }
            
            return $submission;
        });

    $announcementSetting = \App\Models\LandingPageSetting::where('key', 'dashboard_announcement')->first();
    $announcement = null;
    if ($announcementSetting && $announcementSetting->value) {
        $announcement = json_decode($announcementSetting->value, true);
    }

    return Inertia::render('Dashboard', [
        'user' => $user,
        'submissions' => $submissions,
        'announcement' => $announcement,
    ]);
})->middleware(['auth', 'verified'])->name('dashboard');

Route::middleware(['auth', 'verified'])->group(function () {
    // Test route
    Route::get('/test-admin', function () {
        return Inertia::render('TestAdmin');
    })->name('test.admin');

    // Profile routes
    Route::get('/profile', [App\Http\Controllers\ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [App\Http\Controllers\ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [App\Http\Controllers\ProfileController::class, 'destroy'])->name('profile.destroy');

    // Submissions routes
    Route::get('/submissions', [App\Http\Controllers\SubmissionController::class, 'index'])->name('submissions.index');
    Route::get('/submissions/{id}', [App\Http\Controllers\SubmissionController::class, 'show'])->name('submissions.show');
    Route::post('/submissions', [App\Http\Controllers\SubmissionController::class, 'store'])->name('submissions.store');
    Route::post('/submissions/{id}', [App\Http\Controllers\SubmissionController::class, 'update'])->name('submissions.update');
    Route::post('/submissions/{id}/request-deletion', [App\Http\Controllers\SubmissionController::class, 'requestDeletion'])->name('submissions.requestDeletion');

    // Payments routes
    Route::get('/payments', function () {
        $user = Auth::user();
        $submissions = $user->submissions()->get();

        // Get payments with submission relationship
        $payments = App\Models\Payment::where('user_id', $user->id)
            ->with('submission')
            ->get();

        // Load pricing: DB override first, then config fallback
        $pricingSetting = App\Models\LandingPageSetting::where('key', 'registration_pricing')->first();
        $pricing = $pricingSetting 
            ? json_decode($pricingSetting->value, true) 
            : config('midtrans.pricing');

        // Detect active payment gateway
        $gatewaySetting = App\Models\LandingPageSetting::where('key', 'payment_gateway')->first();
        $activeGateway = $gatewaySetting ? $gatewaySetting->value : env('PAYMENT_GATEWAY', 'manual');

        // Fetch payment unique code prefix
        $prefixSetting = App\Models\LandingPageSetting::where('key', 'payment_unique_code_prefix')->first();
        $uniqueCodePrefix = $prefixSetting ? $prefixSetting->value : '5000';

        return Inertia::render('Payments/Index', [
            'payments' => $payments,
            'submissions' => $submissions,
            'midtrans_client_key' => config('midtrans.client_key'),
            'pricing' => $pricing,
            'active_gateway' => $activeGateway,
            'unique_code_prefix' => $uniqueCodePrefix,
        ]);
    })->name('payments.index');
    Route::post('/payments', [App\Http\Controllers\PaymentController::class, 'store'])->name('payments.store');
    Route::post('/payments/snap-token', [App\Http\Controllers\PaymentController::class, 'createSnapToken'])->name('payments.createSnapToken');
    Route::post('/payments/check-status', [App\Http\Controllers\PaymentController::class, 'checkPaymentStatus'])->name('payments.checkStatus');
    Route::delete('/payments/{id}', [App\Http\Controllers\PaymentController::class, 'destroy'])->name('payments.destroy');

    // Author certificates routes
    Route::get('/certificates', function () {
        $user = Auth::user();
        $certificates = App\Models\Certificate::with('submission:id,title,submission_code')
            ->where('user_id', $user->id)
            ->latest()
            ->get();

        return Inertia::render('Certificates/Index', [
            'certificates' => $certificates,
        ]);
    })->name('certificates.index');
    Route::get('/certificates/{id}/download', function ($id) {
        $certificate = App\Models\Certificate::where('user_id', Auth::id())->findOrFail($id);
        return Storage::disk('public')->download($certificate->file_path, $certificate->label . '.' . pathinfo($certificate->file_path, PATHINFO_EXTENSION));
    })->name('certificates.download');

    // Admin & Scanner routes
    Route::prefix('admin')->name('admin.')->group(function () {
        // Visitor Tickets & Gate Scanner Management (Accessible by Admin and Scanner)
        Route::middleware(['role:admin,scanner,scaner'])->group(function () {
            Route::get('/visitor-tickets', [App\Http\Controllers\Admin\VisitorTicketAdminController::class, 'index'])->name('visitorTickets');
            Route::post('/visitor-tickets/onsite', [App\Http\Controllers\Admin\VisitorTicketAdminController::class, 'storeOnsite'])->name('visitorTickets.onsite');
            Route::patch('/visitor-tickets/{id}/quick-status', [App\Http\Controllers\Admin\VisitorTicketAdminController::class, 'updateTicketStatus'])->name('visitorTickets.quickStatus');
            Route::patch('/visitor-tickets/{id}/quick-category', [App\Http\Controllers\Admin\VisitorTicketAdminController::class, 'updateTicketCategory'])->name('visitorTickets.quickCategory');
            Route::patch('/visitor-tickets/payment/{id}/quick-status', [App\Http\Controllers\Admin\VisitorTicketAdminController::class, 'updatePaymentStatus'])->name('visitorTickets.quickPaymentStatus');
            Route::patch('/visitor-tickets/payment/{id}/verify', [App\Http\Controllers\Admin\VisitorTicketAdminController::class, 'verifyPayment'])->name('visitorTickets.verifyPayment');
            Route::patch('/visitor-tickets/payment/{id}/reject', [App\Http\Controllers\Admin\VisitorTicketAdminController::class, 'rejectPayment'])->name('visitorTickets.rejectPayment');
            Route::post('/visitor-tickets/payment/{id}/update-proof', [App\Http\Controllers\Admin\VisitorTicketAdminController::class, 'updatePaymentProof'])->name('visitorTickets.updatePaymentProof');
            Route::patch('/visitor-tickets/payment/{id}/toggle-debt', [App\Http\Controllers\Admin\VisitorTicketAdminController::class, 'toggleDebt'])->name('visitorTickets.toggleDebt');
            Route::patch('/visitor-tickets/{id}/toggle-checkin', [App\Http\Controllers\Admin\VisitorTicketAdminController::class, 'toggleCheckIn'])->name('visitorTickets.toggleCheckIn');
            Route::patch('/visitor-tickets/{id}/toggle-card-printed', [App\Http\Controllers\Admin\VisitorTicketAdminController::class, 'toggleCardPrinted'])->name('visitorTickets.toggleCardPrinted');
            Route::put('/visitor-tickets/{id}', [App\Http\Controllers\Admin\VisitorTicketAdminController::class, 'updateVisitor'])->name('visitorTickets.update');
            Route::delete('/visitor-tickets/{id}', [App\Http\Controllers\Admin\VisitorTicketAdminController::class, 'destroyVisitor'])->name('visitorTickets.destroy');
            Route::post('/visitor-tickets/{id}/resend-email', [App\Http\Controllers\Admin\VisitorTicketAdminController::class, 'resendEmail'])->name('visitorTickets.resendEmail');
            Route::post('/visitor-tickets/resend-emails-bulk', [App\Http\Controllers\Admin\VisitorTicketAdminController::class, 'resendEmailsBulk'])->name('visitorTickets.resendEmailsBulk');
            Route::post('/visitor-tickets/bulk-action', [App\Http\Controllers\Admin\VisitorTicketAdminController::class, 'bulkAction'])->name('visitorTickets.bulkAction');
            Route::get('/visitor-tickets/print-badges-bulk', [App\Http\Controllers\Admin\VisitorTicketAdminController::class, 'printBadgesBulk'])->name('visitorTickets.printBadgesBulk');
            Route::get('/visitor-tickets/{id}/print-badge', [App\Http\Controllers\Admin\VisitorTicketAdminController::class, 'printBadge'])->name('visitorTickets.printBadge');
            Route::match(['get', 'post'], '/visitor-tickets/export', [App\Http\Controllers\Admin\VisitorTicketAdminController::class, 'exportCsv'])->name('visitorTickets.export');
            Route::get('/visitor-tickets/import-template', [App\Http\Controllers\Admin\VisitorTicketAdminController::class, 'downloadImportTemplate'])->name('visitorTickets.importTemplate');
            Route::post('/visitor-tickets/import', [App\Http\Controllers\Admin\VisitorTicketAdminController::class, 'importTickets'])->name('visitorTickets.import');
            Route::post('/visitor-tickets/upload-unpaid-excel', [App\Http\Controllers\Admin\VisitorTicketAdminController::class, 'uploadUnpaidExcel'])->name('visitorTickets.uploadUnpaidExcel');
            Route::get('/visitor-tickets/download-unpaid-excel', [App\Http\Controllers\Admin\VisitorTicketAdminController::class, 'downloadUnpaidExcel'])->name('visitorTickets.downloadUnpaidExcel');
            Route::get('/gate-scanner', [App\Http\Controllers\Admin\VisitorTicketAdminController::class, 'gateScanner'])->name('gateScanner');
            Route::post('/gate-scanner/checkin', [App\Http\Controllers\Admin\VisitorTicketAdminController::class, 'processCheckIn'])->name('gateScanner.checkin');
            Route::post('/settings/save-visitor-ticket-settings', [App\Http\Controllers\LandingPageSettingController::class, 'saveVisitorTicketSettings'])->name('settings.saveVisitorTickets');
            Route::post('/settings/upload-visitor-lanyard-template', [App\Http\Controllers\LandingPageSettingController::class, 'uploadVisitorLanyardTemplate'])->name('settings.uploadVisitorLanyardTemplate');
        });

        // Admin Only routes (strictly restricted to role:admin)
        Route::middleware(['role:admin'])->group(function () {
            // Dashboard
            Route::get('/dashboard', [App\Http\Controllers\AdminController::class, 'dashboard'])->name('dashboard');
            Route::get('/visitor-analytics', [App\Http\Controllers\AdminController::class, 'visitorAnalytics'])->name('visitor-analytics');
            Route::get('/submission-analytics', [App\Http\Controllers\AdminController::class, 'submissionAnalytics'])->name('submission-analytics');

            // Submissions Management
            Route::get('/submissions', [App\Http\Controllers\AdminController::class, 'submissions'])->name('submissions');
            Route::patch('/submissions/{id}/status', [App\Http\Controllers\AdminController::class, 'updateSubmissionStatus'])->name('submissions.updateStatus');
            Route::post('/submissions/bulk-update', [App\Http\Controllers\AdminController::class, 'bulkUpdateStatus'])->name('submissions.bulkUpdate');
            Route::post('/submissions/{id}/assign-reviewer', [App\Http\Controllers\AdminController::class, 'assignReviewer'])->name('submissions.assignReviewer');
            Route::delete('/submissions/{submissionId}/reviewer/{reviewerId}', [App\Http\Controllers\AdminController::class, 'removeReviewer'])->name('submissions.removeReviewer');
            Route::delete('/submissions/{id}', [App\Http\Controllers\AdminController::class, 'deleteSubmission'])->name('submissions.delete');
            Route::post('/submissions/{id}/approve-deletion', [App\Http\Controllers\AdminController::class, 'approveDeletion'])->name('submissions.approveDeletion');
            Route::post('/submissions/{id}/reject-deletion', [App\Http\Controllers\AdminController::class, 'rejectDeletion'])->name('submissions.rejectDeletion');
            Route::get('/submissions/export', [App\Http\Controllers\AdminController::class, 'exportSubmissions'])->name('submissions.export');
            Route::get('/submissions/export-files', [App\Http\Controllers\AdminController::class, 'exportAllFiles'])->name('submissions.exportFiles');
            Route::get('/export', [App\Http\Controllers\AdminController::class, 'exportSubmissions'])->name('export');

            // Payments Management
            Route::get('/payments', [App\Http\Controllers\AdminController::class, 'payments'])->name('payments');
            Route::patch('/payments/{id}/verify', [App\Http\Controllers\AdminController::class, 'verifyPayment'])->name('payments.verify');
            Route::patch('/payments/{id}/reject', [App\Http\Controllers\AdminController::class, 'rejectPayment'])->name('payments.reject');
            Route::delete('/payments/{id}', [App\Http\Controllers\AdminController::class, 'deletePayment'])->name('payments.delete');
            Route::get('/payments/export', [App\Http\Controllers\AdminController::class, 'exportPayments'])->name('payments.export');

            // Users Management
            Route::get('/users', [App\Http\Controllers\AdminController::class, 'users'])->name('users');
            Route::post('/users', [App\Http\Controllers\AdminController::class, 'createUser'])->name('users.create');
            Route::patch('/users/{id}/role', [App\Http\Controllers\AdminController::class, 'updateUserRole'])->name('users.updateRole');
            Route::patch('/users/{id}/password', [App\Http\Controllers\AdminController::class, 'updatePassword'])->name('users.updatePassword');
            Route::patch('/users/{id}/profile', [App\Http\Controllers\AdminController::class, 'updateProfile'])->name('users.updateProfile');
            Route::patch('/users/{id}/toggle-verification', [App\Http\Controllers\AdminController::class, 'toggleVerification'])->name('users.toggleVerification');
            Route::delete('/users/{id}', [App\Http\Controllers\AdminController::class, 'deleteUser'])->name('users.delete');
            Route::get('/users/export', [App\Http\Controllers\AdminController::class, 'exportUsers'])->name('users.export');

            // Scores Management
            Route::get('/scores', [App\Http\Controllers\AdminController::class, 'scores'])->name('scores');

            // Presentation Scores Management (Juri)
            Route::get('/presentation-scores', [App\Http\Controllers\AdminController::class, 'presentationScores'])->name('presentation-scores');
            Route::post('/submissions/{id}/assign-juri', [App\Http\Controllers\AdminController::class, 'assignJuri'])->name('submissions.assignJuri');
            Route::delete('/submissions/{submissionId}/juri/{juriId}', [App\Http\Controllers\AdminController::class, 'removeJuri'])->name('submissions.removeJuri');

            // Certificates Management
            Route::get('/certificates', [App\Http\Controllers\AdminController::class, 'certificates'])->name('certificates');
            Route::post('/certificates/{submissionId}', [App\Http\Controllers\AdminController::class, 'uploadCertificate'])->name('certificates.upload');
            Route::delete('/certificates/{id}', [App\Http\Controllers\AdminController::class, 'deleteCertificate'])->name('certificates.delete');

        // Activity & Audit Logs
        Route::get('/logs', [App\Http\Controllers\Admin\AuditLogAdminController::class, 'index'])->name('logs');
        Route::post('/logs/clear-system', [App\Http\Controllers\Admin\AuditLogAdminController::class, 'clearSystemLog'])->name('logs.clearSystem');
        Route::get('/logs/download-system', [App\Http\Controllers\Admin\AuditLogAdminController::class, 'downloadSystemLog'])->name('logs.downloadSystem');
        Route::post('/logs/restore/{id}', [App\Http\Controllers\Admin\AuditLogAdminController::class, 'restoreFromLog'])->name('logs.restore');

        // Landing Page Settings
        Route::get('/settings', [App\Http\Controllers\LandingPageSettingController::class, 'index'])->name('settings');
        Route::post('/settings', [App\Http\Controllers\LandingPageSettingController::class, 'store'])->name('settings.store');
        Route::patch('/settings/{setting}', [App\Http\Controllers\LandingPageSettingController::class, 'update'])->name('settings.update');
        Route::post('/settings/upload-speaker-photo', [App\Http\Controllers\LandingPageSettingController::class, 'uploadSpeakerPhoto'])->name('settings.uploadSpeakerPhoto');
        Route::post('/settings/upload-sponsor-logo', [App\Http\Controllers\LandingPageSettingController::class, 'uploadSponsorLogo'])->name('settings.uploadSponsorLogo');
        Route::post('/settings/upload-resource-file', [App\Http\Controllers\LandingPageSettingController::class, 'uploadResourceFile'])->name('settings.uploadResourceFile');
        Route::post('/settings/save-resources', [App\Http\Controllers\LandingPageSettingController::class, 'saveResources'])->name('settings.saveResources');
        Route::post('/settings/save-timeline', [App\Http\Controllers\LandingPageSettingController::class, 'saveTimeline'])->name('settings.saveTimeline');
        Route::post('/settings/upload-hero-background', [App\Http\Controllers\LandingPageSettingController::class, 'uploadHeroBackground'])->name('settings.uploadHeroBackground');
        Route::post('/settings/save-hero-text', [App\Http\Controllers\LandingPageSettingController::class, 'saveHeroText'])->name('settings.saveHeroText');
        Route::post('/settings/save-landing-theme', [App\Http\Controllers\LandingPageSettingController::class, 'saveLandingTheme'])->name('settings.saveLandingTheme');
        Route::post('/settings/save-countdown', [App\Http\Controllers\LandingPageSettingController::class, 'saveCountdownSettings'])->name('settings.saveCountdown');
        Route::post('/settings/upload-hero-logo', [App\Http\Controllers\LandingPageSettingController::class, 'uploadHeroLogo'])->name('settings.uploadHeroLogo');
        Route::post('/settings/upload-hero-logo-secondary', [App\Http\Controllers\LandingPageSettingController::class, 'uploadHeroLogoSecondary'])->name('settings.uploadHeroLogoSecondary');
        Route::post('/settings/delete-hero-logo-secondary', [App\Http\Controllers\LandingPageSettingController::class, 'deleteHeroLogoSecondary'])->name('settings.deleteHeroLogoSecondary');
        Route::post('/settings/afgeo-member-logo', [App\Http\Controllers\LandingPageSettingController::class, 'uploadAfgeoMemberLogo'])->name('settings.uploadAfgeoMemberLogo');
        Route::post('/settings/custom-section-logo', [App\Http\Controllers\LandingPageSettingController::class, 'uploadCustomSectionLogo'])->name('settings.uploadCustomSectionLogo');
        Route::post('/settings/custom-section-background', [App\Http\Controllers\LandingPageSettingController::class, 'uploadCustomSectionBackground'])->name('settings.uploadCustomSectionBackground');
        Route::post('/settings/afgeo-background', [App\Http\Controllers\LandingPageSettingController::class, 'uploadAfgeoBackground'])->name('settings.uploadAfgeoBackground');
        Route::post('/settings/faq-background', [App\Http\Controllers\LandingPageSettingController::class, 'uploadFaqBackground'])->name('settings.uploadFaqBackground');
        Route::post('/settings/upload-partner-poster', [App\Http\Controllers\LandingPageSettingController::class, 'uploadPartnerPoster'])->name('settings.uploadPartnerPoster');

        // Registration Pricing Settings
        Route::post('/pricing-settings', [App\Http\Controllers\LandingPageSettingController::class, 'savePricing'])->name('settings.savePricing');

        // Menu Visibility Save + Cache Clear
        Route::post('/save-menu-visibility', function (\Illuminate\Http\Request $request) {
            $request->validate(['visibility' => 'required|array']);

            $setting = \App\Models\LandingPageSetting::where('key', 'menu_visibility')->first();
            $jsonValue = json_encode($request->visibility);

            if ($setting) {
                $setting->update(['value' => $jsonValue]);
            } else {
                \App\Models\LandingPageSetting::create([
                    'key' => 'menu_visibility',
                    'value' => $jsonValue,
                    'section' => 'system',
                    'type' => 'json',
                ]);
            }

            \Illuminate\Support\Facades\Cache::forget('menu_visibility');

            return response()->json(['success' => true, 'message' => 'Menu visibility saved successfully']);
        })->name('settings.saveMenuVisibility');

        // Submission Settings (Deadline Control) - Update only, displayed in Settings tabs
        Route::post('/submission-settings', [App\Http\Controllers\Admin\SettingsController::class, 'update'])->name('submission.settings.update');

        // Email/SMTP Settings
        Route::get('/email-settings', function () {
            return Inertia::render('Admin/EmailSettings');
        })->name('email.settings.page');
        Route::get('/email-settings/data', [App\Http\Controllers\AdminController::class, 'getEmailSettings'])->name('email.settings');
        Route::post('/email-settings', [App\Http\Controllers\AdminController::class, 'saveEmailSettings'])->name('email.save');
        Route::post('/email-test', [App\Http\Controllers\AdminController::class, 'testEmail'])->name('email.test');
    });
    });

    // Reviewer routes
    Route::middleware(['role:reviewer'])->prefix('reviewer')->name('reviewer.')->group(function () {
        // Dashboard
        Route::get('/dashboard', [App\Http\Controllers\ReviewerController::class, 'dashboard'])->name('dashboard');

        // Assigned Submissions
        Route::get('/submissions', [App\Http\Controllers\ReviewerController::class, 'submissions'])->name('submissions');
        Route::get('/submissions/{id}', [App\Http\Controllers\ReviewerController::class, 'viewSubmission'])->name('submissions.view');
        Route::post('/reviews/{id}/scoring', [App\Http\Controllers\ReviewerController::class, 'submitScoring'])->name('reviews.scoring');
        Route::post('/reviews/{id}/comment', [App\Http\Controllers\ReviewerController::class, 'submitComment'])->name('reviews.comment');
        Route::post('/reviews/{id}/upload-reviewed-file', [App\Http\Controllers\ReviewerController::class, 'uploadReviewedFile'])->name('reviews.uploadReviewedFile');
        Route::delete('/reviews/{id}/reviewed-file', [App\Http\Controllers\ReviewerController::class, 'deleteReviewedFile'])->name('reviews.deleteReviewedFile');

        // PDF Annotations
        Route::post('/submissions/{id}/annotations', [App\Http\Controllers\ReviewerController::class, 'storeAnnotation'])->name('annotations.store');
        Route::put('/annotations/{id}', [App\Http\Controllers\ReviewerController::class, 'updateAnnotation'])->name('annotations.update');
        Route::delete('/annotations/{id}', [App\Http\Controllers\ReviewerController::class, 'deleteAnnotation'])->name('annotations.destroy');
    });

    // Juri routes
    Route::middleware(['role:juri'])->prefix('juri')->name('juri.')->group(function () {
        // Dashboard
        Route::get('/dashboard', [App\Http\Controllers\JuriController::class, 'dashboard'])->name('dashboard');

        // Assigned Submissions
        Route::get('/submissions', [App\Http\Controllers\JuriController::class, 'submissions'])->name('submissions');
        Route::get('/submissions/{id}', [App\Http\Controllers\JuriController::class, 'viewSubmission'])->name('submissions.view');
        Route::post('/submissions/{id}/score', [App\Http\Controllers\JuriController::class, 'submitScoring'])->name('submissions.score');
    });
});
