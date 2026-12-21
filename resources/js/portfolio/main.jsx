import '../../css/app.css';
import '../../css/premium-geological.css';

import React from 'react';
import { createRoot } from 'react-dom/client';
import axios from 'axios';
import { ThemeContextProvider } from '../ThemeContext';
import PortfolioShell, { getDemoLookupRecords } from './PortfolioShell';
import { DEMO_ADMIN_VISITOR_SERIES, DEMO_ADMIN_SUBMISSION_STATUS, DEMO_TICKETS } from './demoData';
import { DEMO_EMAIL_SETTINGS_RESPONSE, DEMO_ADMIN_SCORES_PROPS } from './moduleDemoData';

// Complete Ziggy route() shim covering every route across Landing, Tickets, Auth, and all 4 Role Dashboards
const ROUTE_MAP = {
    landing: () => '/',
    'privacy.policy': () => '/privacy-policy',
    'terms.conditions': () => '/terms-and-conditions',
    'refund.policy': () => '/refund-policy',

    // Public Visitor Tickets
    'visitor.tickets': () => '/tickets',
    'visitor.tickets.group': () => '/tickets/group',
    'visitor.tickets.store': () => '/tickets',
    'visitor.tickets.lookup': () => '/tickets/lookup',
    'visitor.payment.status': (param) =>
        `/tickets/payment/${encodeURIComponent(typeof param === 'object' ? param.payment_code : param || 'VPAY-261103-DEMO')}`,
    'visitor.receipt.show': (param) =>
        `/tickets/receipt/${encodeURIComponent(typeof param === 'object' ? param.payment_code : param || 'VPAY-261103-DEMO')}`,
    'visitor.ticket.show': (param) =>
        `/tickets/${encodeURIComponent(typeof param === 'object' ? param.ticket_code : param || 'TKT-PRO-26-DEMO01')}`,
    'visitor.tickets.show': (param) =>
        `/tickets/${encodeURIComponent(typeof param === 'object' ? param.ticket_code : param || 'TKT-PRO-26-DEMO01')}`,

    // Auth
    login: () => '/login',
    register: () => '/register',
    logout: () => '/logout',
    'password.request': () => '/forgot-password',
    'password.email': () => '/forgot-password',
    'password.update': () => '/profile/password',
    'verification.send': () => '/email/verification-notification',

    // Author / User
    dashboard: () => '/dashboard',
    'submissions.index': () => '/submissions',
    'submissions.store': () => '/submissions',
    'submissions.update': (id) => `/submissions/${encodeURIComponent(id || 501)}`,
    'submissions.show': (id) => `/submissions/${encodeURIComponent(id || 501)}`,
    'submissions.requestDeletion': (id) => `/submissions/${encodeURIComponent(id || 501)}/request-deletion`,
    'payments.index': () => '/payments',
    'payments.store': () => '/payments',
    'payments.createSnapToken': () => '/payments/snap-token',
    'payments.checkStatus': () => '/payments/check-status',
    'certificates.index': () => '/certificates',
    'certificates.download': () => '/images/conference/resources/1770494452_698799f476034.pdf',
    'profile.edit': () => '/profile',
    'profile.update': () => '/profile',
    'profile.destroy': () => '/profile',

    // Admin
    'admin.dashboard': () => '/admin/dashboard',
    'admin.submissions': () => '/admin/submissions',
    'admin.submissions.bulkUpdate': () => '/admin/submissions/bulk-update',
    'admin.submissions.updateStatus': (id) => `/admin/submissions/${encodeURIComponent(id || 501)}/status`,
    'admin.submissions.assignReviewer': (id) => `/admin/submissions/${encodeURIComponent(id || 501)}/assign-reviewer`,
    'admin.submissions.removeReviewer': (id) => `/admin/submissions/${encodeURIComponent(id || 501)}/remove-reviewer`,
    'admin.submissions.assignJuri': (id) => `/admin/submissions/${encodeURIComponent(id || 501)}/assign-juri`,
    'admin.submissions.removeJuri': (id) => `/admin/submissions/${encodeURIComponent(id || 501)}/remove-juri`,
    'admin.submissions.approveDeletion': (id) => `/admin/submissions/${encodeURIComponent(id || 501)}/approve-deletion`,
    'admin.submissions.rejectDeletion': (id) => `/admin/submissions/${encodeURIComponent(id || 501)}/reject-deletion`,
    'admin.submissions.delete': (id) => `/admin/submissions/${encodeURIComponent(id || 501)}`,
    'admin.submissions.export': () => '#demo-export',
    'admin.submissions.exportFiles': () => '#demo-export',
    'admin.payments': () => '/admin/payments',
    'admin.payments.verify': (id) => `/admin/payments/${encodeURIComponent(id || 401)}/verify`,
    'admin.payments.reject': (id) => `/admin/payments/${encodeURIComponent(id || 401)}/reject`,
    'admin.payments.delete': (id) => `/admin/payments/${encodeURIComponent(id || 401)}`,
    'admin.payments.export': () => '#demo-export',
    'admin.visitorTickets': () => '/admin/visitor-tickets',
    'admin.visitorTickets.export': () => '#demo-export',
    'admin.visitorTickets.toggleCheckIn': (id) => `/admin/visitor-tickets/${encodeURIComponent(id || 1001)}/toggle-checkin`,
    'admin.gateScanner': () => '/admin/gate-scanner',
    'admin.gateScanner.checkin': () => '/admin/gate-scanner/checkin',
    'admin.users': () => '/admin/users',
    'admin.users.create': () => '/admin/users',
    'admin.users.updateRole': (id) => `/admin/users/${encodeURIComponent(id || 1)}/role`,
    'admin.users.updateProfile': (id) => `/admin/users/${encodeURIComponent(id || 1)}`,
    'admin.users.delete': (id) => `/admin/users/${encodeURIComponent(id || 1)}`,
    'admin.users.toggleVerification': (id) => `/admin/users/${encodeURIComponent(id || 1)}/verify`,
    'admin.users.export': () => '#demo-export',
    'admin.scores': () => '/admin/scores',
    'admin.presentation-scores': () => '/admin/presentation-scores',
    'admin.certificates': () => '/admin/certificates',
    'admin.certificates.upload': (id) => `/admin/certificates/${encodeURIComponent(id || 501)}`,
    'admin.certificates.delete': (id) => `/admin/certificates/${encodeURIComponent(id || 501)}`,
    'admin.settings': () => '/admin/settings',
    'admin.settings.store': () => '/admin/settings',
    'admin.settings.update': (id) => `/admin/settings/${encodeURIComponent(id || 'general')}`,
    'admin.email.settings.page': () => '/admin/email-settings',
    'admin.email.settings': () => '/admin/email-settings/data',
    'admin.email.save': () => '/admin/email-settings',
    'admin.email.test': () => '/admin/email-settings/test',
    'admin.logs': () => '/admin/logs',
    'admin.logs.restore': (id) => `/admin/logs/${encodeURIComponent(id || 1)}/restore`,
    'admin.logs.clearSystem': () => '/admin/logs/clear',
    'admin.logs.downloadSystem': () => '#demo-export',
    'admin.export': () => '#demo-export',

    // Reviewer
    'reviewer.dashboard': () => '/reviewer/dashboard',
    'reviewer.submissions': () => '/reviewer/submissions',
    'reviewer.submissions.view': (id) => `/reviewer/submissions/${encodeURIComponent(id || 501)}`,
    'reviewer.reviews.scoring': (id) => `/reviewer/reviews/${encodeURIComponent(id || 901)}/score`,
    'reviewer.reviews.comment': (id) => `/reviewer/reviews/${encodeURIComponent(id || 901)}/comment`,

    // Juri
    'juri.dashboard': () => '/juri/dashboard',
    'juri.submissions': () => '/juri/submissions',
    'juri.submissions.view': (id) => `/juri/submissions/${encodeURIComponent(id || 501)}`,
    'juri.submissions.score': (id) => `/juri/submissions/${encodeURIComponent(id || 501)}/score`,
};

if (typeof window !== 'undefined') {
    window.route = function route(name, params) {
        if (!name) return '/';
        const builder = ROUTE_MAP[name];
        if (builder) return builder(params);
        if (String(name).startsWith('admin.')) {
            return `/admin/${String(name).slice(6).replace(/\./g, '/')}`;
        }
        return `/#${encodeURIComponent(String(name))}`;
    };

    // Intercept Admin Dashboard & Email Settings fetch() calls in static portfolio mode
    const nativeFetch = window.fetch.bind(window);
    window.fetch = async function demoFetch(input, init) {
        const url = typeof input === 'string' ? input : input?.url || '';
        if (url.includes('/admin/visitor-analytics')) {
            return new Response(JSON.stringify(DEMO_ADMIN_VISITOR_SERIES), {
                status: 200,
                headers: { 'Content-Type': 'application/json' },
            });
        }
        if (url.includes('/admin/submission-analytics')) {
            return new Response(JSON.stringify({ statusCounts: DEMO_ADMIN_SUBMISSION_STATUS }), {
                status: 200,
                headers: { 'Content-Type': 'application/json' },
            });
        }
        if (url.includes('/admin/email-settings/data')) {
            return new Response(JSON.stringify(DEMO_EMAIL_SETTINGS_RESPONSE), {
                status: 200,
                headers: { 'Content-Type': 'application/json' },
            });
        }
        return nativeFetch(input, init);
    };
}

// Intercept axios calls in static portfolio mode so all interactive buttons respond gracefully
const originalGet = axios.get.bind(axios);
const originalPost = axios.post.bind(axios);
const originalPatch = axios.patch.bind(axios);

axios.get = async function demoAxiosGet(url, config) {
    const s = String(url || '');
    if (s.includes('/admin/scores')) {
        return { status: 200, data: DEMO_ADMIN_SCORES_PROPS };
    }
    return originalGet(url, config);
};

axios.post = async function demoAxiosPost(url, body, config) {
    const s = String(url || '');
    if (s.includes('/tickets/lookup')) {
        const matches = getDemoLookupRecords(body?.query || '');
        return {
            status: 200,
            data: {
                success: matches.length > 0,
                data: matches,
                message:
                    matches.length > 0
                        ? `Found ${matches.length} demo record(s)`
                        : 'No matching demo record. Try searching "demo", "aditya", or "VPAY-261103-DEMO".',
            },
        };
    }
    if (s.includes('/admin/gate-scanner/checkin')) {
        return {
            status: 200,
            data: {
                success: true,
                already_checked_in: false,
                message: 'Check-In Berhasil (Portfolio Demo Mode)!',
                ticket: DEMO_TICKETS[0],
                group_tickets: DEMO_TICKETS,
            },
        };
    }
    if (s.includes('/admin/email-settings/test')) {
        return {
            status: 200,
            data: { success: true, message: `Demo test email simulated to ${body?.test_email || 'admin@demo.pitiagi.id'}!` },
        };
    }
    if (s.startsWith('/admin/') || s.startsWith('/payments/')) {
        return {
            status: 200,
            data: { success: true, message: 'Perubahan disimulasikan di Portfolio Demo Mode.' },
        };
    }
    return originalPost(url, body, config);
};

axios.patch = async function demoAxiosPatch(url, body, config) {
    const s = String(url || '');
    if (s.startsWith('/admin/')) {
        return {
            status: 200,
            data: { success: true, checked_in: true, message: 'Status diperbarui (Portfolio Demo Mode).' },
        };
    }
    return originalPatch(url, body, config);
};

const rootEl = document.getElementById('app');
if (rootEl) {
    createRoot(rootEl).render(
        <ThemeContextProvider>
            <PortfolioShell />
        </ThemeContextProvider>
    );
}
