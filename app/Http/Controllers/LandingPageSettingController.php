<?php

namespace App\Http\Controllers;

use App\Models\LandingPageSetting;
use App\Models\Setting;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Cache;
use Inertia\Inertia;

class LandingPageSettingController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $settings = LandingPageSetting::all()->groupBy('section');
        
        $submissionSettings = [
            'submission_deadline_start' => Setting::get('submission_deadline_start'),
            'submission_deadline_end' => Setting::get('submission_deadline_end'),
            'submission_enabled' => Setting::get('submission_enabled', '1'),
        ];

        // Load pricing: DB override first, then config fallback
        $pricingSetting = LandingPageSetting::where('key', 'registration_pricing')->first();
        $pricing = $pricingSetting 
            ? json_decode($pricingSetting->value, true) 
            : config('midtrans.pricing', []);

        return Inertia::render('Admin/Settings', [
            'settings' => $settings,
            'submissionSettings' => $submissionSettings,
            'pricing' => $pricing,
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, $setting)
    {
        $validated = $request->validate([
            'value' => 'nullable',
        ]);
        
        // Handle empty value - save as empty string
        $validated['value'] = $validated['value'] ?? '';

        // Find by key or id
        $settingModel = LandingPageSetting::where('key', $setting)->first();
        
        if (!$settingModel) {
            // Try to find by ID
            $settingModel = LandingPageSetting::find($setting);
        }

        if (!$settingModel) {
            // Create new setting with this key
            $settingModel = LandingPageSetting::create([
                'key' => $setting,
                'value' => $validated['value'],
                'section' => 'landing_page',
                'type' => 'json',
            ]);
            Log::info('Created new setting: ' . $setting);
        } else {
            $settingModel->update($validated);
            Log::info('Updated setting: ' . $setting);
        }

        // Clear landing page cache so changes appear immediately
        Cache::forget('landing-page-settings');

        return redirect()->back()->with('success', 'Setting updated successfully');
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'key' => 'required|string',
            'value' => 'nullable',
            'group' => 'nullable|string',
            'type' => 'nullable|string',
        ]);
        
        // Handle empty value
        $value = $validated['value'] ?? '';

        LandingPageSetting::updateOrCreate(
            ['key' => $validated['key']],
            [
                'value' => $value,
                'section' => $validated['group'] ?? 'payment',
                'type' => $validated['type'] ?? 'text',
            ]
        );

        // Clear landing page cache
        Cache::forget('landing-page-settings');

        return redirect()->back()->with('success', 'Setting saved successfully');
    }

    /**
     * Save registration pricing settings
     */
    public function savePricing(Request $request)
    {
        $request->validate([
            'pricing' => 'required|array',
            'pricing.professional' => 'required|numeric|min:0',
            'pricing.international' => 'required|numeric|min:0',
            'pricing.student' => 'required|numeric|min:0',
        ]);

        $pricing = $request->input('pricing');

        // Save to database (landing_page_settings table)
        $setting = LandingPageSetting::where('key', 'registration_pricing')->first();
        if ($setting) {
            $setting->update(['value' => json_encode($pricing)]);
        } else {
            LandingPageSetting::create([
                'key' => 'registration_pricing',
                'value' => json_encode($pricing),
                'section' => 'payment',
                'type' => 'json',
            ]);
        }

        // Also update config file so PaymentController picks it up immediately
        $configPath = config_path('midtrans.php');
        if (file_exists($configPath)) {
            $content = file_get_contents($configPath);
            $content = preg_replace(
                "/'professional'\s*=>\s*\d+/",
                "'professional'  => " . (int) $pricing['professional'],
                $content
            );
            $content = preg_replace(
                "/'international'\s*=>\s*\d+/",
                "'international' => " . (int) $pricing['international'],
                $content
            );
            $content = preg_replace(
                "/'student'\s*=>\s*\d+/",
                "'student'       => " . (int) $pricing['student'],
                $content
            );
            file_put_contents($configPath, $content);
        }

        Log::info('Registration pricing updated', $pricing);

        return response()->json(['success' => true, 'message' => 'Registration pricing updated successfully!']);
    }

    /**
     * Upload speaker photo
     */
    public function uploadSpeakerPhoto(Request $request)
    {
        try {
            $request->validate([
                'photo' => 'required|image|mimes:jpeg,png,jpg,gif|max:2048',
                'index' => 'required|integer'
            ]);

            $setting = LandingPageSetting::firstOrCreate(
                ['key' => 'keynote_speakers'],
                ['value' => json_encode([]), 'section' => 'landing_page', 'type' => 'json']
            );

            $speakers = json_decode($setting->value, true) ?: [];
            if ($request->filled('speakers')) {
                $clientSpeakers = is_array($request->speakers) ? $request->speakers : json_decode($request->speakers, true);
                if (is_array($clientSpeakers) && !empty($clientSpeakers)) {
                    $speakers = $clientSpeakers;
                }
            }
            $index = (int) $request->index;

            if (!isset($speakers[$index])) {
                $speakers[$index] = [
                    'name' => '',
                    'title' => '',
                    'photo' => '',
                    'institution' => '',
                    'session' => 'Special Keynote Speech',
                    'role' => 'Speaker / Panelist',
                    'day' => 'Day 1',
                ];
            }

            // Ensure directory exists
            $uploadPath = public_path('storage/speakers');
            if (!file_exists($uploadPath)) {
                mkdir($uploadPath, 0777, true);
            }

            // Delete old photo if exists
            if (isset($speakers[$index]['photo']) && $speakers[$index]['photo']) {
                $oldPhotoPath = public_path($speakers[$index]['photo']);
                if (file_exists($oldPhotoPath)) {
                    unlink($oldPhotoPath);
                    \Log::info('Deleted old photo: ' . $oldPhotoPath);
                }
            }

            // Upload new photo
            $file = $request->file('photo');
            $filename = time() . '_' . $index . '.' . $file->getClientOriginalExtension();

            $file->move($uploadPath, $filename);
            \Log::info('Photo uploaded: ' . $filename);

            // Update speaker photo path
            $speakers[$index]['photo'] = '/storage/speakers/' . $filename;

            // Save to database
            $setting->update(['value' => json_encode($speakers)]);
            \Log::info('Database updated with new photo path');

            return response()->json([
                'success' => true,
                'photo_url' => $speakers[$index]['photo'],
                'message' => 'Photo uploaded successfully'
            ]);

        } catch (\Exception $e) {
            \Log::error('Photo upload error: ' . $e->getMessage());
            \Log::error('Stack trace: ' . $e->getTraceAsString());
            return response()->json([
                'error' => 'Upload failed: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Upload sponsor logo
     */
    public function uploadSponsorLogo(Request $request)
    {
        try {
            $request->validate([
                'logo' => 'required|image|mimes:jpeg,png,jpg,gif,svg|max:2048',
                'index' => 'required|integer'
            ]);

            $setting = LandingPageSetting::firstOrCreate(
                ['key' => 'sponsors'],
                ['value' => json_encode([]), 'section' => 'landing_page', 'type' => 'json']
            );

            $sponsors = json_decode($setting->value, true) ?: [];
            $index = (int) $request->index;

            if (!isset($sponsors[$index])) {
                $sponsors[$index] = [
                    'name' => '',
                    'logo' => '',
                    'category' => 'silver',
                ];
            }

            // Ensure directory exists
            $uploadPath = public_path('storage/sponsors');
            if (!file_exists($uploadPath)) {
                mkdir($uploadPath, 0777, true);
            }

            // Delete old logo if exists (ONLY IF IT'S IN STORAGE, NEVER DELETE STATIC PUBLIC IMAGES)
            if (isset($sponsors[$index]['logo']) && $sponsors[$index]['logo']) {
                if (str_starts_with($sponsors[$index]['logo'], '/storage/')) {
                    $oldLogoPath = public_path($sponsors[$index]['logo']);
                    if (file_exists($oldLogoPath)) {
                        @unlink($oldLogoPath);
                        Log::info('Deleted old logo from storage: ' . $oldLogoPath);
                    }
                }
            }

            // Upload new logo
            $file = $request->file('logo');
            $filename = time() . '_' . $index . '.' . $file->getClientOriginalExtension();

            $file->move($uploadPath, $filename);
            Log::info('Logo uploaded: ' . $filename);

            // Update sponsor logo path
            $sponsors[$index]['logo'] = '/storage/sponsors/' . $filename;

            // Save to database
            $setting->update(['value' => json_encode($sponsors)]);
            Log::info('Database updated with new logo path');

            // Clear landing page cache
            Cache::forget('landing-page-settings');

            return response()->json([
                'success' => true,
                'logo_url' => $sponsors[$index]['logo'],
                'message' => 'Logo uploaded successfully'
            ]);

        } catch (\Exception $e) {
            Log::error('Logo upload error: ' . $e->getMessage());
            Log::error('Stack trace: ' . $e->getTraceAsString());
            return response()->json([
                'error' => 'Upload failed: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Upload partner poster
     */
    public function uploadPartnerPoster(Request $request)
    {
        try {
            $request->validate([
                'poster' => 'required|image|mimes:jpeg,png,jpg,gif,svg,webp|max:5120',
                'index' => 'required|integer'
            ]);

            $setting = LandingPageSetting::firstOrCreate(
                ['key' => 'partners'],
                ['value' => json_encode([]), 'section' => 'landing_page', 'type' => 'json']
            );

            $partners = json_decode($setting->value, true) ?: [];
            $index = (int) $request->index;

            if (!isset($partners[$index])) {
                $partners[$index] = [
                    'name' => '',
                    'poster' => '',
                    'category' => 'co-host',
                ];
            }

            // Ensure directory exists
            $uploadPath = public_path('storage/partners');
            if (!file_exists($uploadPath)) {
                mkdir($uploadPath, 0777, true);
            }

            // Delete old poster if exists
            if (isset($partners[$index]['poster']) && $partners[$index]['poster']) {
                $oldPosterPath = public_path($partners[$index]['poster']);
                if (file_exists($oldPosterPath)) {
                    unlink($oldPosterPath);
                    Log::info('Deleted old partner poster: ' . $oldPosterPath);
                }
            }

            // Upload new poster
            $file = $request->file('poster');
            $filename = 'partner_' . time() . '_' . $index . '.' . $file->getClientOriginalExtension();

            $file->move($uploadPath, $filename);
            Log::info('Partner poster uploaded: ' . $filename);

            // Update partner poster path
            $partners[$index]['poster'] = '/storage/partners/' . $filename;

            // Save to database
            $setting->update(['value' => json_encode($partners)]);
            Log::info('Database updated with new partner poster path');

            // Clear landing page cache
            Cache::forget('landing-page-settings');

            return response()->json([
                'success' => true,
                'poster_url' => $partners[$index]['poster'],
                'message' => 'Partner poster uploaded successfully'
            ]);

        } catch (\Exception $e) {
            Log::error('Partner poster upload error: ' . $e->getMessage());
            Log::error('Stack trace: ' . $e->getTraceAsString());
            return response()->json([
                'error' => 'Upload failed: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Download resource file
     */
    public function downloadResource($index)
    {
        try {
            $setting = LandingPageSetting::where('key', 'resources')->first();

            if (!$setting) {
                abort(404, 'Resources not found');
            }

            $resources = json_decode($setting->value, true);

            if (!isset($resources[$index])) {
                abort(404, 'Resource not found');
            }

            $resource = $resources[$index];
            $filePath = public_path($resource['file']);

            if (!file_exists($filePath)) {
                abort(404, 'File not found');
            }

            // Determine MIME type based on extension
            $extension = strtolower($resource['type']);
            $mimeTypes = [
                'pdf' => 'application/pdf',
                'pptx' => 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
                'ppt' => 'application/vnd.ms-powerpoint',
                'docx' => 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                'doc' => 'application/msword',
                'txt' => 'text/plain',
            ];

            $mimeType = $mimeTypes[$extension] ?? 'application/octet-stream';

            // Get original filename
            $filename = basename($resource['file']);

            // Create a better filename based on title
            $title = str_replace(' ', '-', strtolower($resource['title']));
            $downloadFilename = $title . '.' . $extension;

            return response()->download($filePath, $downloadFilename, [
                'Content-Type' => $mimeType,
            ]);

        } catch (\Exception $e) {
            Log::error('Download error: ' . $e->getMessage());
            abort(500, 'Download failed');
        }
    }

    /**
     * Get settings for public landing page
     */
    public function getPublicSettings()
    {
        $settings = LandingPageSetting::all();

        $formatted = [];
        foreach ($settings as $setting) {
            if ($setting->type === 'json') {
                $formatted[$setting->key] = json_decode($setting->value, true);
            } else {
                $formatted[$setting->key] = $setting->value;
            }
        }

        return response()->json($formatted);
    }

    /**
     * Upload resource file (PDF, PPT, Word, TXT, images)
     */
    public function uploadResourceFile(Request $request)
    {
        try {
            // Check for PHP upload errors (file too large for php.ini limits)
            if (isset($_FILES['file']) && $_FILES['file']['error'] !== UPLOAD_ERR_OK) {
                $phpError = $_FILES['file']['error'];
                $errorMessages = [
                    UPLOAD_ERR_INI_SIZE => 'File terlalu besar (melebihi batas server ' . ini_get('upload_max_filesize') . '). Silakan upload file yang lebih kecil.',
                    UPLOAD_ERR_FORM_SIZE => 'File terlalu besar untuk form upload.',
                    UPLOAD_ERR_PARTIAL => 'File hanya terupload sebagian. Silakan coba lagi.',
                    UPLOAD_ERR_NO_FILE => 'Tidak ada file yang dipilih.',
                    UPLOAD_ERR_NO_TMP_DIR => 'Folder temporary server tidak ditemukan.',
                    UPLOAD_ERR_CANT_WRITE => 'Gagal menulis file ke server.',
                    UPLOAD_ERR_EXTENSION => 'Upload dihentikan oleh extension server.',
                ];
                $msg = $errorMessages[$phpError] ?? 'Upload error (code: ' . $phpError . ')';
                \Log::error('Resource upload PHP error', ['error_code' => $phpError, 'message' => $msg, 'upload_max_filesize' => ini_get('upload_max_filesize')]);
                return response()->json(['error' => $msg], 422);
            }

            // Check if file was not received at all (PHP silently dropped it)
            if (!$request->hasFile('file')) {
                \Log::error('Resource upload: no file received', [
                    'content_length' => $request->header('Content-Length'),
                    'upload_max_filesize' => ini_get('upload_max_filesize'),
                    'post_max_size' => ini_get('post_max_size'),
                ]);
                return response()->json([
                    'error' => 'File tidak diterima oleh server. Kemungkinan file terlalu besar (batas: ' . ini_get('upload_max_filesize') . '). Coba file yang lebih kecil.'
                ], 422);
            }

            $request->validate([
                'file' => 'required|file|mimes:pdf,doc,docx,ppt,pptx,txt,jpg,jpeg,png,gif|max:10240', // 10MB max
                'title' => 'required|string|max:255',
                'description' => 'nullable|string',
                'resource_index' => 'nullable|integer|min:0', // Support unlimited resources
            ]);

            $setting = LandingPageSetting::where('key', 'resources')->first();

            // Initialize resources array if not exists
            $resources = $setting ? json_decode($setting->value, true) : [];
            if (!is_array($resources)) {
                $resources = [];
            }

            // Ensure we have at least 3 slots for fixed resources
            while (count($resources) < 3) {
                $resources[] = [];
            }

            // Ensure directory exists
            $uploadPath = public_path('storage/resources');
            if (!file_exists($uploadPath)) {
                mkdir($uploadPath, 0777, true);
            }

            // Get file object and info BEFORE moving
            $file = $request->file('file');
            $fileType = $file->getClientOriginalExtension();
            $fileSize = $this->formatBytes($file->getSize());
            
            // Upload file
            $filename = time() . '_' . uniqid() . '.' . $fileType;
            $file->move($uploadPath, $filename);

            \Log::info('Resource file uploaded: ' . $filename);

            // Get file URL
            $fileUrl = '/storage/resources/' . $filename;

            // Create resource object
            $newResource = [
                'title' => $request->title,
                'description' => $request->description ?? '',
                'file_url' => $fileUrl,
                'file_type' => $fileType,
                'file_size' => $fileSize,
            ];

            // Update specific index or append
            $resourceIndex = $request->resource_index;
            if ($resourceIndex !== null && $resourceIndex >= 0) {
                // Ensure array has enough slots
                while (count($resources) <= $resourceIndex) {
                    $resources[] = ['title' => '', 'description' => ''];
                }
                // Update specific slot
                $resources[$resourceIndex] = $newResource;
                \Log::info('Updated resource at index: ' . $resourceIndex);
            } else {
                // Append new resource
                $resources[] = $newResource;
                \Log::info('Appended new resource');
            }

            // Save or create setting
            if ($setting) {
                $setting->update(['value' => json_encode($resources)]);
            } else {
                LandingPageSetting::create([
                    'key' => 'resources',
                    'value' => json_encode($resources),
                    'type' => 'json',
                ]);
            }

            \Log::info('Resources updated in database');

            return response()->json([
                'success' => true,
                'resource' => $newResource,
                'message' => 'Resource file uploaded successfully'
            ]);

        } catch (\Exception $e) {
            \Log::error('Resource upload error: ' . $e->getMessage());
            \Log::error('Stack trace: ' . $e->getTraceAsString());
            return response()->json([
                'error' => 'Upload failed: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Save all resources (metadata only, no file upload required)
     */
    public function saveResources(Request $request)
    {
        try {
            $request->validate([
                'resources' => 'required|array',
                'resources.*.title' => 'nullable|string|max:255',
                'resources.*.description' => 'nullable|string',
            ]);

            $setting = LandingPageSetting::where('key', 'resources')->first();
            
            // Get current resources from DB to preserve file data
            $currentResources = $setting ? json_decode($setting->value, true) : [];
            if (!is_array($currentResources)) {
                $currentResources = [];
            }

            // Merge incoming metadata with existing file data
            $resources = $request->resources;
            foreach ($resources as $index => $resource) {
                // Preserve existing file_url, file_type, file_size if they exist
                if (isset($currentResources[$index])) {
                    $resources[$index] = array_merge($currentResources[$index], $resource);
                }
            }

            // Save to database
            if ($setting) {
                $setting->update(['value' => json_encode($resources)]);
            } else {
                LandingPageSetting::create([
                    'key' => 'resources',
                    'value' => json_encode($resources),
                    'type' => 'json',
                ]);
            }

            \Log::info('Resources metadata saved successfully');

            return response()->json([
                'success' => true,
                'resources' => $resources,
                'message' => 'Resources saved successfully'
            ]);

        } catch (\Exception $e) {
            \Log::error('Save resources error: ' . $e->getMessage());
            return response()->json([
                'error' => 'Save failed: ' . $e->getMessage()
            ], 500);
        }
    }
    /**
     * Save conference timeline
     */
    public function saveTimeline(Request $request)
    {
        try {
            $request->validate([
                'timeline' => 'required|array',
                'timeline.*.title' => 'required|string|max:255',
                'timeline.*.date' => 'required|string|max:100',
                'timeline.*.status' => 'required|in:active,upcoming,completed',
            ]);

            $setting = LandingPageSetting::where('key', 'timeline')->first();

            // Save to database
            if ($setting) {
                $setting->update(['value' => json_encode($request->timeline)]);
            } else {
                LandingPageSetting::create([
                    'key' => 'timeline',
                    'value' => json_encode($request->timeline),
                    'type' => 'json',
                ]);
            }

            \Log::info('Conference timeline saved successfully');

            return response()->json([
                'success' => true,
                'timeline' => $request->timeline,
                'message' => 'Timeline saved successfully'
            ]);

        } catch (\Exception $e) {
            \Log::error('Save timeline error: ' . $e->getMessage());
            return response()->json([
                'error' => 'Save failed: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Upload hero background (video or image)
     */
    public function uploadHeroBackground(Request $request)
    {
        try {
            $request->validate([
                'hero_background' => 'required|file|mimes:mp4,webm,jpg,jpeg,png,gif|max:51200', // 50MB max
            ]);

            // Ensure directory exists
            $uploadPath = public_path('storage/hero');
            if (!file_exists($uploadPath)) {
                mkdir($uploadPath, 0777, true);
            }

            // Get or create hero_background setting
            $setting = LandingPageSetting::where('key', 'hero_background')->first();
            
            // Delete old file if exists
            if ($setting && $setting->value) {
                $oldData = json_decode($setting->value, true);
                if (isset($oldData['url'])) {
                    $oldPath = public_path($oldData['url']);
                    if (file_exists($oldPath)) {
                        unlink($oldPath);
                        Log::info('Deleted old hero background: ' . $oldPath);
                    }
                }
            }

            // Upload new file
            $file = $request->file('hero_background');
            $extension = $file->getClientOriginalExtension();
            $filename = 'hero_bg_' . time() . '.' . $extension;
            $file->move($uploadPath, $filename);

            Log::info('Hero background uploaded: ' . $filename);

            // Determine type (video or image)
            $videoExtensions = ['mp4', 'webm'];
            $type = in_array(strtolower($extension), $videoExtensions) ? 'video' : 'image';

            // Save to database
            $heroData = [
                'url' => '/storage/hero/' . $filename,
                'type' => $type,
                'filename' => $filename,
            ];

            if ($setting) {
                $setting->update(['value' => json_encode($heroData)]);
            } else {
                LandingPageSetting::create([
                    'key' => 'hero_background',
                    'value' => json_encode($heroData),
                    'section' => 'landing_page',
                    'type' => 'json',
                ]);
            }

            Log::info('Hero background saved to database');

            return response()->json([
                'success' => true,
                'hero_background' => $heroData,
                'message' => 'Hero background uploaded successfully'
            ]);

        } catch (\Exception $e) {
            Log::error('Hero background upload error: ' . $e->getMessage());
            Log::error('Stack trace: ' . $e->getTraceAsString());
            return response()->json([
                'error' => 'Upload failed: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Save hero text settings
     */
    public function saveHeroText(Request $request)
    {
        try {
            $request->validate([
                'hero_text' => 'required|array',
                'hero_text.title_line1' => 'required|string|max:255',
                'hero_text.title_line2' => 'required|string|max:255',
                'hero_text.theme_label' => 'required|string|max:255',
                'hero_text.theme_text' => 'required|string|max:500',
            ]);

            $setting = LandingPageSetting::where('key', 'hero_text')->first();

            // Save to database
            if ($setting) {
                $setting->update(['value' => json_encode($request->hero_text)]);
            } else {
                LandingPageSetting::create([
                    'key' => 'hero_text',
                    'value' => json_encode($request->hero_text),
                    'section' => 'landing_page',
                    'type' => 'json',
                ]);
            }

            Log::info('Hero text saved successfully');

            return response()->json([
                'success' => true,
                'hero_text' => $request->hero_text,
                'message' => 'Hero text saved successfully'
            ]);

        } catch (\Exception $e) {
            Log::error('Save hero text error: ' . $e->getMessage());
            return response()->json([
                'error' => 'Save failed: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Save active Landing Page theme version (v1 = Geologic 3D Interactive, v2 = Classic Original)
     */
    public function saveLandingTheme(Request $request)
    {
        try {
            $validated = $request->validate([
                'landing_theme' => 'required|string|in:v1,v2',
            ]);

            LandingPageSetting::updateOrCreate(
                ['key' => 'landing_theme'],
                [
                    'value' => $validated['landing_theme'],
                    'section' => 'landing_page',
                    'type' => 'text',
                    'description' => 'Active Landing Page theme (v1 = Geologic 3D Interactive, v2 = Classic Original)',
                ]
            );

            Cache::forget('landing-page-settings');
            if (function_exists('opcache_reset')) {
                @opcache_reset();
            }

            return response()->json([
                'success' => true,
                'landing_theme' => $validated['landing_theme'],
                'message' => 'Tema Landing Page berhasil diperbarui!',
            ]);
        } catch (\Throwable $e) {
            Log::error('Failed to save landing theme: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Save countdown timer settings (target date, label, and sublabel)
     */
    public function saveCountdownSettings(Request $request)
    {
        try {
            $validated = $request->validate([
                'countdown_target_date' => 'nullable|string',
                'countdown_label' => 'nullable|string|max:255',
                'countdown_sublabel' => 'nullable|string|max:500',
                'countdown_date_text' => 'nullable|string|max:255',
            ]);

            if (!empty($validated['countdown_target_date'])) {
                LandingPageSetting::updateOrCreate(
                    ['key' => 'countdown_target_date'],
                    [
                        'value' => $validated['countdown_target_date'],
                        'section' => 'countdown',
                        'type' => 'date',
                        'description' => 'Target date for abstract submission countdown',
                    ]
                );
            }

            LandingPageSetting::updateOrCreate(
                ['key' => 'countdown_label'],
                [
                    'value' => $validated['countdown_label'] ?? 'ROAD TO 55TH PIT IAGI & GEOSEA XIX 2026',
                    'section' => 'countdown',
                    'type' => 'text',
                    'description' => 'Badge label for countdown timer',
                ]
            );

            LandingPageSetting::updateOrCreate(
                ['key' => 'countdown_sublabel'],
                [
                    'value' => $validated['countdown_sublabel'] ?? '',
                    'section' => 'countdown',
                    'type' => 'text',
                    'description' => 'Subtext explaining countdown purpose',
                ]
            );

            LandingPageSetting::updateOrCreate(
                ['key' => 'countdown_date_text'],
                [
                    'value' => $validated['countdown_date_text'] ?? '3 - 5 November 2026',
                    'section' => 'countdown',
                    'type' => 'text',
                    'description' => 'Formatted date text for countdown badge',
                ]
            );

            Cache::forget('landing-page-settings');
            if (function_exists('opcache_reset')) {
                @opcache_reset();
            }

            Log::info('Countdown settings saved successfully');

            return response()->json([
                'success' => true,
                'message' => 'Countdown settings saved successfully'
            ]);
        } catch (\Exception $e) {
            Log::error('Save countdown error: ' . $e->getMessage());
            return response()->json([
                'error' => 'Save failed: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Upload hero logo (center logo in hero section)
     */
    public function uploadHeroLogo(Request $request)
    {
        try {
            $request->validate([
                'hero_logo' => 'required|image|mimes:jpeg,png,jpg,gif,svg|max:5120', // 5MB max
            ]);

            // Ensure directory exists
            $uploadPath = public_path('storage/hero');
            if (!file_exists($uploadPath)) {
                mkdir($uploadPath, 0777, true);
            }

            // Get or create hero_logo setting
            $setting = LandingPageSetting::where('key', 'hero_logo')->first();
            
            // Delete old file if exists
            if ($setting && $setting->value) {
                $oldData = json_decode($setting->value, true);
                if (isset($oldData['url'])) {
                    $oldPath = public_path($oldData['url']);
                    if (file_exists($oldPath)) {
                        unlink($oldPath);
                        Log::info('Deleted old hero logo: ' . $oldPath);
                    }
                }
            }

            // Upload new file
            $file = $request->file('hero_logo');
            $extension = $file->getClientOriginalExtension();
            $filename = 'hero_logo_' . time() . '.' . $extension;
            $file->move($uploadPath, $filename);

            Log::info('Hero logo uploaded: ' . $filename);

            // Save to database
            $logoData = [
                'url' => '/storage/hero/' . $filename,
                'filename' => $filename,
            ];

            if ($setting) {
                $setting->update(['value' => json_encode($logoData)]);
            } else {
                LandingPageSetting::create([
                    'key' => 'hero_logo',
                    'value' => json_encode($logoData),
                    'section' => 'landing_page',
                    'type' => 'json',
                ]);
            }

            Log::info('Hero logo saved to database');

            return response()->json([
                'success' => true,
                'hero_logo' => $logoData,
                'message' => 'Hero logo uploaded successfully'
            ]);

        } catch (\Exception $e) {
            Log::error('Hero logo upload error: ' . $e->getMessage());
            return response()->json([
                'error' => 'Upload failed: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Upload secondary hero logo (add to array of logos)
     */
    public function uploadHeroLogoSecondary(Request $request)
    {
        try {
            $request->validate([
                'hero_logo_secondary' => 'required|image|mimes:jpeg,png,jpg,gif,svg|max:5120',
            ]);

            $uploadPath = public_path('storage/hero');
            if (!file_exists($uploadPath)) {
                mkdir($uploadPath, 0777, true);
            }

            // Get existing logos array
            $setting = LandingPageSetting::where('key', 'hero_logos_secondary')->first();
            $logos = [];
            if ($setting && $setting->value) {
                $logos = json_decode($setting->value, true);
                if (!is_array($logos)) $logos = [];
            }

            // Upload new file
            $file = $request->file('hero_logo_secondary');
            $extension = $file->getClientOriginalExtension();
            $filename = 'hero_logo_secondary_' . time() . '_' . count($logos) . '.' . $extension;
            $file->move($uploadPath, $filename);

            // Add new logo to array
            $logos[] = [
                'url' => '/storage/hero/' . $filename,
                'filename' => $filename,
            ];

            // Save to database
            if ($setting) {
                $setting->update(['value' => json_encode($logos)]);
            } else {
                LandingPageSetting::create([
                    'key' => 'hero_logos_secondary',
                    'value' => json_encode($logos),
                    'section' => 'landing_page',
                    'type' => 'json',
                ]);
            }

            return response()->json([
                'success' => true,
                'hero_logos_secondary' => $logos,
                'message' => 'Secondary logo added successfully'
            ]);

        } catch (\Exception $e) {
            Log::error('Secondary logo upload error: ' . $e->getMessage());
            return response()->json([
                'error' => 'Upload failed: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Delete secondary hero logo by index
     */
    public function deleteHeroLogoSecondary(Request $request)
    {
        try {
            $request->validate([
                'index' => 'required|integer|min:0',
            ]);

            $index = $request->index;
            $setting = LandingPageSetting::where('key', 'hero_logos_secondary')->first();
            
            if (!$setting || !$setting->value) {
                return response()->json(['error' => 'No secondary logos found'], 404);
            }

            $logos = json_decode($setting->value, true);
            
            if (!isset($logos[$index])) {
                return response()->json(['error' => 'Logo not found at index ' . $index], 404);
            }

            // Delete file
            $logoPath = public_path($logos[$index]['url']);
            if (file_exists($logoPath)) {
                unlink($logoPath);
            }

            // Remove from array
            array_splice($logos, $index, 1);

            // Update database
            $setting->update(['value' => json_encode($logos)]);

            return response()->json([
                'success' => true,
                'hero_logos_secondary' => $logos,
                'message' => 'Secondary logo deleted successfully'
            ]);

        } catch (\Exception $e) {
            Log::error('Delete secondary logo error: ' . $e->getMessage());
            return response()->json([
                'error' => 'Delete failed: ' . $e->getMessage()
            ], 500);
        }
    }


    /**
     * Upload AFGEO member logo
     */
    public function uploadAfgeoMemberLogo(Request $request)
    {
        try {
            $request->validate([
                'logo' => 'required|image|mimes:jpeg,png,jpg,gif,svg|max:2048',
                'index' => 'required|integer'
            ]);

            $setting = LandingPageSetting::where('key', 'afgeo_members')->first();

            // Initialize members array if not exists
            $members = $setting ? json_decode($setting->value, true) : [];
            if (!is_array($members)) {
                $members = [];
            }

            $index = $request->index;

            // Ensure array has enough slots
            while (count($members) <= $index) {
                $members[] = ['name' => '', 'country' => '', 'logo' => ''];
            }

            // Ensure directory exists
            $uploadPath = public_path('storage/afgeo');
            if (!file_exists($uploadPath)) {
                mkdir($uploadPath, 0777, true);
            }

            // Delete old logo if exists
            if (isset($members[$index]['logo']) && $members[$index]['logo']) {
                $oldLogoPath = public_path($members[$index]['logo']);
                if (file_exists($oldLogoPath)) {
                    unlink($oldLogoPath);
                    Log::info('Deleted old AFGEO logo: ' . $oldLogoPath);
                }
            }

            // Upload new logo
            $file = $request->file('logo');
            $filename = 'afgeo_' . time() . '_' . $index . '.' . $file->getClientOriginalExtension();

            $file->move($uploadPath, $filename);
            Log::info('AFGEO logo uploaded: ' . $filename);

            // Update member logo path
            $members[$index]['logo'] = '/storage/afgeo/' . $filename;

            // Save to database
            if ($setting) {
                $setting->update(['value' => json_encode($members)]);
            } else {
                LandingPageSetting::create([
                    'key' => 'afgeo_members',
                    'value' => json_encode($members),
                    'section' => 'landing_page',
                    'type' => 'json',
                ]);
            }

            Log::info('AFGEO members updated with new logo path');

            return response()->json([
                'success' => true,
                'logo_url' => $members[$index]['logo'],
                'message' => 'Logo uploaded successfully'
            ]);

        } catch (\Exception $e) {
            Log::error('AFGEO logo upload error: ' . $e->getMessage());
            Log::error('Stack trace: ' . $e->getTraceAsString());
            return response()->json([
                'error' => 'Upload failed: ' . $e->getMessage()
            ], 500);
        }
    }



    /**
     * Upload AFGEO Section background
     */
    public function uploadAfgeoBackground(Request $request)
    {
        try {
            $request->validate([
                'background' => 'required|image|mimes:jpeg,png,jpg,gif,webp|max:5120'
            ]);

            // Ensure directory exists
            $uploadPath = public_path('storage/afgeo');
            if (!file_exists($uploadPath)) {
                mkdir($uploadPath, 0777, true);
            }

            // Get existing setting to check for old background
            $setting = LandingPageSetting::where('key', 'afgeo_text')->first();
            $afgeoText = $setting ? json_decode($setting->value, true) : [];
            
            // Delete old background if exists
            $oldBackground = $afgeoText['background'] ?? null;
            if ($oldBackground) {
                $oldPath = public_path($oldBackground);
                if (file_exists($oldPath)) {
                    unlink($oldPath);
                    Log::info('Deleted old AFGEO background: ' . $oldPath);
                }
            }

            // Upload new background
            $file = $request->file('background');
            $filename = 'afgeo_bg_' . time() . '.' . $file->getClientOriginalExtension();

            $file->move($uploadPath, $filename);
            Log::info('AFGEO background uploaded: ' . $filename);

            $backgroundUrl = '/storage/afgeo/' . $filename;

            // Update afgeo_text setting with new background
            $afgeoText['background'] = $backgroundUrl;
            
            if ($setting) {
                $setting->update(['value' => json_encode($afgeoText)]);
            } else {
                LandingPageSetting::create([
                    'key' => 'afgeo_text',
                    'value' => json_encode($afgeoText),
                    'section' => 'landing_page',
                    'type' => 'json',
                ]);
            }

            Log::info('AFGEO settings updated with new background');

            return response()->json([
                'success' => true,
                'background_url' => $backgroundUrl,
                'message' => 'Background uploaded successfully'
            ]);

        } catch (\Exception $e) {
            Log::error('AFGEO background upload error: ' . $e->getMessage());
            Log::error('Stack trace: ' . $e->getTraceAsString());
            return response()->json([
                'error' => 'Upload failed: ' . $e->getMessage()
            ], 500);
        }
    }


    /**
     * Upload FAQ Section background
     */
    public function uploadFaqBackground(Request $request)
    {
        try {
            // Debug logging for upload diagnostics
            Log::info('FAQ background upload attempt', [
                'has_file' => $request->hasFile('background'),
                'file_valid' => $request->hasFile('background') ? $request->file('background')->isValid() : false,
                'file_error' => $request->hasFile('background') ? $request->file('background')->getError() : 'no file',
                'upload_max_filesize' => ini_get('upload_max_filesize'),
                'post_max_size' => ini_get('post_max_size'),
                'content_length' => $request->header('Content-Length'),
                'all_files' => array_keys($_FILES),
                'files_error' => isset($_FILES['background']) ? $_FILES['background']['error'] : 'not set',
            ]);

            $request->validate([
                'background' => 'required|image|mimes:jpeg,png,jpg,gif,webp|max:5120'
            ]);

            // Ensure directory exists
            $uploadPath = public_path('storage/faq');
            if (!file_exists($uploadPath)) {
                mkdir($uploadPath, 0777, true);
            }

            // Get existing setting to check for old background
            $setting = LandingPageSetting::where('key', 'faq_background')->first();
            $faqBackground = $setting ? json_decode($setting->value, true) : [];
            
            // Delete old background if exists
            $oldBackground = $faqBackground['url'] ?? null;
            if ($oldBackground) {
                $oldPath = public_path($oldBackground);
                if (file_exists($oldPath)) {
                    unlink($oldPath);
                    Log::info('Deleted old FAQ background: ' . $oldPath);
                }
            }

            // Upload new background
            $file = $request->file('background');
            $filename = 'faq_bg_' . time() . '.' . $file->getClientOriginalExtension();

            $file->move($uploadPath, $filename);
            Log::info('FAQ background uploaded: ' . $filename);

            $backgroundUrl = '/storage/faq/' . $filename;

            // Update faq_background setting
            $faqBackground = [
                'url' => $backgroundUrl,
                'filename' => $file->getClientOriginalName(),
            ];
            
            if ($setting) {
                $setting->update(['value' => json_encode($faqBackground)]);
            } else {
                LandingPageSetting::create([
                    'key' => 'faq_background',
                    'value' => json_encode($faqBackground),
                    'section' => 'landing_page',
                    'type' => 'json',
                ]);
            }

            Log::info('FAQ background settings saved');

            return response()->json([
                'success' => true,
                'background_url' => $backgroundUrl,
                'message' => 'Background uploaded successfully'
            ]);

        } catch (\Exception $e) {
            Log::error('FAQ background upload error: ' . $e->getMessage());
            Log::error('Stack trace: ' . $e->getTraceAsString());
            return response()->json([
                'error' => 'Upload failed: ' . $e->getMessage()
            ], 500);
        }
    }


    /**
     * Upload Custom Section logo
     */
    public function uploadCustomSectionLogo(Request $request)
    {
        try {
            $request->validate([
                'logo' => 'required|image|mimes:jpeg,png,jpg,gif,svg|max:2048',
                'section_index' => 'required|integer',
                'member_index' => 'required|integer'
            ]);

            $setting = LandingPageSetting::where('key', 'custom_sections')->first();

            // Initialize sections array if not exists
            $sections = $setting ? json_decode($setting->value, true) : [];
            if (!is_array($sections)) {
                $sections = [];
            }

            $sectionIndex = $request->section_index;
            $memberIndex = $request->member_index;

            // Ensure section exists
            if (!isset($sections[$sectionIndex])) {
                return response()->json(['error' => 'Section not found'], 404);
            }

            // Ensure members array exists
            if (!isset($sections[$sectionIndex]['members'])) {
                $sections[$sectionIndex]['members'] = [];
            }

            // Ensure member exists
            if (!isset($sections[$sectionIndex]['members'][$memberIndex])) {
                return response()->json(['error' => 'Member not found'], 404);
            }

            // Ensure directory exists
            $uploadPath = public_path('storage/custom-sections');
            if (!file_exists($uploadPath)) {
                mkdir($uploadPath, 0777, true);
            }

            // Delete old logo if exists
            $oldLogo = $sections[$sectionIndex]['members'][$memberIndex]['logo'] ?? null;
            if ($oldLogo) {
                $oldLogoPath = public_path($oldLogo);
                if (file_exists($oldLogoPath)) {
                    unlink($oldLogoPath);
                    Log::info('Deleted old custom section logo: ' . $oldLogoPath);
                }
            }

            // Upload new logo
            $file = $request->file('logo');
            $filename = 'custom_' . time() . '_' . $sectionIndex . '_' . $memberIndex . '.' . $file->getClientOriginalExtension();

            $file->move($uploadPath, $filename);
            Log::info('Custom section logo uploaded: ' . $filename);

            // Update member logo path
            $sections[$sectionIndex]['members'][$memberIndex]['logo'] = '/storage/custom-sections/' . $filename;

            // Save to database
            if ($setting) {
                $setting->update(['value' => json_encode($sections)]);
            } else {
                LandingPageSetting::create([
                    'key' => 'custom_sections',
                    'value' => json_encode($sections),
                    'section' => 'landing_page',
                    'type' => 'json',
                ]);
            }

            Log::info('Custom sections updated with new logo path');

            return response()->json([
                'success' => true,
                'logo_url' => $sections[$sectionIndex]['members'][$memberIndex]['logo'],
                'message' => 'Logo uploaded successfully'
            ]);

        } catch (\Exception $e) {
            Log::error('Custom section logo upload error: ' . $e->getMessage());
            Log::error('Stack trace: ' . $e->getTraceAsString());
            return response()->json([
                'error' => 'Upload failed: ' . $e->getMessage()
            ], 500);
        }
    }


    /**
     * Upload Custom Section background
     */
    public function uploadCustomSectionBackground(Request $request)
    {
        try {
            $request->validate([
                'background' => 'required|image|mimes:jpeg,png,jpg,gif,webp|max:5120',
                'section_index' => 'required|integer'
            ]);

            $setting = LandingPageSetting::where('key', 'custom_sections')->first();

            // Initialize sections array if not exists
            $sections = $setting ? json_decode($setting->value, true) : [];
            if (!is_array($sections)) {
                $sections = [];
            }

            $sectionIndex = $request->section_index;

            // Ensure section exists
            if (!isset($sections[$sectionIndex])) {
                return response()->json(['error' => 'Section not found'], 404);
            }

            // Ensure directory exists
            $uploadPath = public_path('storage/custom-sections/backgrounds');
            if (!file_exists($uploadPath)) {
                mkdir($uploadPath, 0777, true);
            }

            // Delete old background if exists
            $oldBackground = $sections[$sectionIndex]['background'] ?? null;
            if ($oldBackground) {
                $oldPath = public_path($oldBackground);
                if (file_exists($oldPath)) {
                    unlink($oldPath);
                    Log::info('Deleted old section background: ' . $oldPath);
                }
            }

            // Upload new background
            $file = $request->file('background');
            $filename = 'bg_section_' . time() . '_' . $sectionIndex . '.' . $file->getClientOriginalExtension();

            $file->move($uploadPath, $filename);
            Log::info('Section background uploaded: ' . $filename);

            // Update section background path
            $sections[$sectionIndex]['background'] = '/storage/custom-sections/backgrounds/' . $filename;

            // Save to database
            if ($setting) {
                $setting->update(['value' => json_encode($sections)]);
            } else {
                LandingPageSetting::create([
                    'key' => 'custom_sections',
                    'value' => json_encode($sections),
                    'section' => 'landing_page',
                    'type' => 'json',
                ]);
            }

            Log::info('Custom section updated with new background');

            return response()->json([
                'success' => true,
                'background_url' => $sections[$sectionIndex]['background'],
                'message' => 'Background uploaded successfully'
            ]);

        } catch (\Exception $e) {
            Log::error('Section background upload error: ' . $e->getMessage());
            Log::error('Stack trace: ' . $e->getTraceAsString());
            return response()->json([
                'error' => 'Upload failed: ' . $e->getMessage()
            ], 500);
        }
    }



    /**
     * Save visitor ticket settings (pricing, status, bank info, venue)
     */
    public function saveVisitorTicketSettings(Request $request)
    {
        $validated = $request->validate([
            'visitor_ticket_price_iagi_member_professional' => 'nullable|numeric|min:0',
            'visitor_ticket_price_non_iagi_member_professional' => 'nullable|numeric|min:0',
            'visitor_ticket_price_iagi_member_expatriate' => 'nullable|numeric|min:0',
            'visitor_ticket_price_non_iagi_member_expatriate' => 'nullable|numeric|min:0',
            'visitor_ticket_price_student_undergraduate' => 'nullable|numeric|min:0',
            'visitor_ticket_price_dosen' => 'nullable|numeric|min:0',
            'visitor_ticket_price_professional' => 'nullable|numeric|min:0',
            'visitor_ticket_price_exclusive' => 'nullable|numeric|min:0',
            'visitor_ticket_price_non_exclusive' => 'nullable|numeric|min:0',
            'visitor_registration_enabled' => 'nullable|string|in:0,1',
            'visitor_free_pass_unlocked' => 'nullable|string|in:0,1',
            'visitor_free_pass_unlock_date' => 'nullable|string|max:255',
            'visitor_bank_transfer_info' => 'nullable|string',
            'visitor_event_date' => 'nullable|string|max:255',
            'visitor_event_venue' => 'nullable|string|max:255',
        ]);

        foreach ($validated as $key => $value) {
            LandingPageSetting::updateOrCreate(
                ['key' => $key],
                [
                    'value' => (string) ($value ?? ''),
                    'section' => 'visitor_tickets',
                    'type' => 'text',
                ]
            );
        }

        Cache::forget('landing-page-settings');

        return response()->json([
            'success' => true,
            'message' => 'Pengaturan tiket penonton berhasil disimpan!',
        ]);
    }

    /**
     * Upload Lanyard Card Template (Exclusive / Non-Exclusive) or QRIS Image
     */
    public function uploadVisitorLanyardTemplate(Request $request)
    {
        $request->validate([
            'type' => 'required|in:exclusive,non_exclusive,qris',
            'file' => 'required|file|image|max:5120', // max 5MB
        ]);

        $type = $request->type;
        $file = $request->file('file');
        
        $keyMap = [
            'exclusive' => 'visitor_exclusive_lanyard_template',
            'non_exclusive' => 'visitor_non_exclusive_lanyard_template',
            'qris' => 'visitor_qris_image',
        ];

        $settingKey = $keyMap[$type];
        $path = $file->store('lanyard_templates', 'public');

        LandingPageSetting::updateOrCreate(
            ['key' => $settingKey],
            [
                'value' => $path,
                'section' => 'visitor_tickets',
                'type' => 'image',
            ]
        );

        Cache::forget('landing-page-settings');

        return response()->json([
            'success' => true,
            'path' => '/storage/' . $path,
            'message' => 'Template berhasil diunggah!',
        ]);
    }

    /**
     * Helper function to format file size
     */
    private function formatBytes($bytes, $precision = 2)
    {
        $units = ['B', 'KB', 'MB', 'GB'];
        $bytes = max($bytes, 0);
        $pow = floor(($bytes ? log($bytes) : 0) / log(1024));
        $pow = min($pow, count($units) - 1);
        $bytes /= pow(1024, $pow);
        return round($bytes, $precision) . ' ' . $units[$pow];
    }
}
