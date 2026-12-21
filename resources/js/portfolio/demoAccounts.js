export const DEMO_USER_STORAGE_KEY = 'pit_iagi_portfolio_active_user_v1';
export const DEMO_USERS_LIST_KEY = 'pit_iagi_portfolio_registered_users_v1';
export const AUTH_CHANGED_EVENT = 'portfolio:auth-changed';
export const PREFILL_LOGIN_EVENT = 'portfolio:prefill-login';

export const DEMO_ACCOUNTS = [
    {
        id: 1,
        role: 'Admin',
        roleLabel: 'Administrator',
        badge: 'ADMIN',
        color: '#10b981',
        bg: 'rgba(16, 185, 129, 0.14)',
        border: 'rgba(52, 211, 153, 0.4)',
        name: 'Dr. Wahyu Pratama (Demo Admin)',
        email: 'admin@demo.pitiagi.id',
        password: 'demo1234',
        affiliation: 'Organizing Committee PIT IAGI - GEOSEA XIX',
        category: 'Committee',
        whatsapp: '+62 812-0000-0001',
        email_verified_at: '2026-09-01T08:00:00+07:00',
        created_at: '2026-09-01T08:00:00+07:00',
        defaultRoute: '/admin/dashboard',
        description: 'Full Admin Dashboard, Sidebar, Visitor Analytics (1.338 Pax) & Revenue KPIs',
    },
    {
        id: 2,
        role: 'Author',
        roleLabel: 'Author / Peserta',
        badge: 'AUTHOR',
        color: '#38bdf8',
        bg: 'rgba(56, 189, 248, 0.14)',
        border: 'rgba(56, 189, 248, 0.38)',
        name: 'Dr. Aditya Pratama, S.T., M.T.',
        email: 'author@demo.pitiagi.id',
        password: 'demo1234',
        affiliation: 'Institut Teknologi Bandung (Demo)',
        category: 'Professional',
        whatsapp: '+62 812-0000-2026',
        email_verified_at: '2026-10-02T09:30:00+07:00',
        created_at: '2026-10-02T09:30:00+07:00',
        defaultRoute: '/dashboard',
        description: 'Author Dashboard, status abstrak ilmiah, skor review & progres pembayaran',
    },
    {
        id: 3,
        role: 'Reviewer',
        roleLabel: 'Peer Reviewer',
        badge: 'REVIEWER',
        color: '#a78bfa',
        bg: 'rgba(167, 139, 250, 0.14)',
        border: 'rgba(167, 139, 250, 0.38)',
        name: 'Prof. Dr. Hendra Wijaya (Reviewer)',
        email: 'reviewer@demo.pitiagi.id',
        password: 'demo1234',
        affiliation: 'Universitas Gadjah Mada (Demo)',
        category: 'Reviewer',
        whatsapp: '+62 812-0000-0201',
        email_verified_at: '2026-09-15T10:00:00+07:00',
        created_at: '2026-09-15T10:00:00+07:00',
        defaultRoute: '/reviewer/dashboard',
        description: 'Reviewer Dashboard, antrean naskah abstrak & statistik penilaian',
    },
    {
        id: 4,
        role: 'Juri',
        roleLabel: 'Presentation Judge',
        badge: 'JURI',
        color: '#fbbf24',
        bg: 'rgba(251, 191, 36, 0.14)',
        border: 'rgba(251, 191, 36, 0.38)',
        name: 'Ir. Ratna Sari, M.Sc. (Juri)',
        email: 'juri@demo.pitiagi.id',
        password: 'demo1234',
        affiliation: 'Badan Geologi KESDM (Demo)',
        category: 'Judge',
        whatsapp: '+62 812-0000-0301',
        email_verified_at: '2026-09-18T11:00:00+07:00',
        created_at: '2026-09-18T11:00:00+07:00',
        defaultRoute: '/juri/dashboard',
        description: 'Juri Dashboard, penilaian presentasi Oral & Poster beserta peringkat skor',
    },
];

function getRegisteredDemoUsers() {
    try {
        const raw = sessionStorage.getItem(DEMO_USERS_LIST_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) return parsed;
        }
    } catch {
        // ignore
    }
    return [];
}

export function getAllDemoAccounts() {
    return [...DEMO_ACCOUNTS, ...getRegisteredDemoUsers()];
}

export function getActiveDemoUser() {
    try {
        const raw = sessionStorage.getItem(DEMO_USER_STORAGE_KEY);
        if (raw) return JSON.parse(raw);
    } catch {
        // ignore
    }
    return null;
}

export function setActiveDemoUser(user) {
    try {
        if (user) {
            sessionStorage.setItem(DEMO_USER_STORAGE_KEY, JSON.stringify(user));
            // Unlock Visitor Tickets automatically for Admin demo showcase
            if (String(user.role || '').toLowerCase() === 'admin') {
                sessionStorage.setItem('visitor_tickets_unlocked', 'true');
            }
        } else {
            sessionStorage.removeItem(DEMO_USER_STORAGE_KEY);
        }
    } catch {
        // ignore
    }
    if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent(AUTH_CHANGED_EVENT, { detail: { user } }));
    }
}

export function authenticateDemoUser(email, password) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanPass = String(password || '');
    const all = getAllDemoAccounts();
    const found = all.find(
        (acc) => acc.email.toLowerCase() === cleanEmail && acc.password === cleanPass
    );
    if (!found) return null;

    const sessionUser = {
        id: found.id,
        name: found.name,
        email: found.email,
        role: found.role,
        affiliation: found.affiliation || 'PIT IAGI - GEOSEA XIX 2026',
        category: found.category || 'Professional',
        whatsapp: found.whatsapp || '+62 812-0000-2026',
        email_verified_at: found.email_verified_at || '2026-09-01T08:00:00+07:00',
        created_at: found.created_at || '2026-09-01T08:00:00+07:00',
        defaultRoute: found.defaultRoute || '/dashboard',
    };
    setActiveDemoUser(sessionUser);
    return sessionUser;
}

export function registerDemoUser(payload = {}) {
    const newUser = {
        id: Date.now(),
        role: 'Author',
        name: payload.full_name || payload.name || 'Demo Author',
        email: String(payload.email || 'author.baru@demo.pitiagi.id').trim().toLowerCase(),
        password: payload.password || 'demo1234',
        affiliation: payload.affiliation || 'Demo Institution',
        category: payload.category || 'Professional',
        whatsapp: payload.whatsapp || payload.phone || '+62 812-0000-2026',
        email_verified_at: new Date().toISOString(),
        created_at: new Date().toISOString(),
        defaultRoute: '/dashboard',
    };
    try {
        const existing = getRegisteredDemoUsers();
        sessionStorage.setItem(DEMO_USERS_LIST_KEY, JSON.stringify([newUser, ...existing]));
    } catch {
        // ignore
    }
    setActiveDemoUser(newUser);
    return newUser;
}

export function getRouteForUser(user) {
    const role = String(user?.role || '').toLowerCase();
    if (role === 'admin') return '/admin/dashboard';
    if (role === 'reviewer') return '/reviewer/dashboard';
    if (role === 'juri') return '/juri/dashboard';
    return '/dashboard';
}
