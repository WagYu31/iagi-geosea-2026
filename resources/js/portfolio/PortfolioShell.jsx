import React, { useState, useEffect, useMemo, useRef, lazy, Suspense } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
    Box,
    Button,
    Chip,
    CircularProgress,
    Container,
    Grid,
    IconButton,
    Paper,
    Stack,
    Tooltip,
    Typography,
    Alert,
} from '@mui/material';
import HomeRoundedIcon from '@mui/icons-material/HomeRounded';
import ConfirmationNumberRoundedIcon from '@mui/icons-material/ConfirmationNumberRounded';
import QrCode2RoundedIcon from '@mui/icons-material/QrCode2Rounded';
import ReceiptLongRoundedIcon from '@mui/icons-material/ReceiptLongRounded';
import InsightsRoundedIcon from '@mui/icons-material/InsightsRounded';
import LoginRoundedIcon from '@mui/icons-material/LoginRounded';
import DarkModeRoundedIcon from '@mui/icons-material/DarkModeRounded';
import LightModeRoundedIcon from '@mui/icons-material/LightModeRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';
import KeyRoundedIcon from '@mui/icons-material/KeyRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import ContentCopyRoundedIcon from '@mui/icons-material/ContentCopyRounded';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';

// Flagship Geologic 3D + Framer Motion Landing Page (plus Classic Production Landing toggle)
import GeologicLandingPage from './geologic/GeologicLandingPage';
const ClassicLandingPage = lazy(() => import('../Pages/LandingPage'));

// Lazy-loaded real production pages (code-split so initial load stays ultra-fast!)
const AuthLogin = lazy(() => import('../Pages/Auth/Login'));
const AuthRegister = lazy(() => import('../Pages/Auth/Register'));
const AuthForgotPassword = lazy(() => import('../Pages/Auth/ForgotPassword'));

const AdminDashboard = lazy(() => import('../Pages/Admin/Dashboard'));
const AdminSubmissions = lazy(() => import('../Pages/Admin/Submissions'));
const AdminPayments = lazy(() => import('../Pages/Admin/Payments'));
const AdminVisitorTickets = lazy(() => import('../Pages/Admin/VisitorTickets/Index'));
const AdminGateScanner = lazy(() => import('../Pages/Admin/VisitorTickets/GateScanner'));
const AdminUsers = lazy(() => import('../Pages/Admin/Users'));
const AdminScores = lazy(() => import('../Pages/Admin/Scores'));
const AdminPresentationScores = lazy(() => import('../Pages/Admin/PresentationScores'));
const AdminCertificates = lazy(() => import('../Pages/Admin/Certificates'));
const AdminSettings = lazy(() => import('../Pages/Admin/Settings'));
const AdminEmailSettings = lazy(() => import('../Pages/Admin/EmailSettings'));
const AdminLogs = lazy(() => import('../Pages/Admin/Logs/Index'));

const AuthorDashboard = lazy(() => import('../Pages/Dashboard'));
const AuthorSubmissions = lazy(() => import('../Pages/Submissions/Index'));
const SubmissionView = lazy(() => import('../Pages/Submissions/View'));
const AuthorPayments = lazy(() => import('../Pages/Payments/Index'));
const AuthorCertificates = lazy(() => import('../Pages/Certificates/Index'));
const ProfileEdit = lazy(() => import('../Pages/Profile/Edit'));

const ReviewerDashboard = lazy(() => import('../Pages/Reviewer/Dashboard'));
const ReviewerSubmissions = lazy(() => import('../Pages/Reviewer/Submissions'));

const JuriDashboard = lazy(() => import('../Pages/Juri/Dashboard'));
const JuriSubmissions = lazy(() => import('../Pages/Juri/Submissions'));
const JuriScoreForm = lazy(() => import('../Pages/Juri/ScoreForm'));

const VisitorRegister = lazy(() => import('../Pages/VisitorTickets/Register'));
const VisitorGroupRegister = lazy(() => import('../Pages/VisitorTickets/GroupRegister'));
const ShowTicket = lazy(() => import('../Pages/VisitorTickets/ShowTicket'));
const Receipt = lazy(() => import('../Pages/VisitorTickets/Receipt'));
const PaymentStatus = lazy(() => import('../Pages/VisitorTickets/PaymentStatus'));
const VisitorAnalyticsDashboard = lazy(() => import('../Components/VisitorTickets/VisitorAnalyticsDashboard'));

const PrivacyPolicy = lazy(() => import('../Pages/PrivacyPolicy'));
const TermsAndConditions = lazy(() => import('../Pages/TermsAndConditions'));
const RefundPolicy = lazy(() => import('../Pages/RefundPolicy'));

import { useThemeMode } from '../ThemeContext';
import { NAV_EVENT, STORE_EVENT, AUTH_EVENT, navigateTo } from './inertiaShim';
import {
    AUTH_CHANGED_EVENT,
    DEMO_ACCOUNTS,
    PREFILL_LOGIN_EVENT,
    getActiveDemoUser,
    getRouteForUser,
    setActiveDemoUser,
} from './demoAccounts';
import {
    DEMO_SETTINGS,
    DEMO_PAYMENT,
    DEMO_TICKETS,
    DEMO_ANALYTICS,
    DEMO_ANALYTICS_STATS,
    DEMO_ADMIN_DASHBOARD_PROPS,
    DEMO_AUTHOR_SUBMISSIONS,
    DEMO_ANNOUNCEMENT,
    DEMO_REVIEWER_PROPS,
    DEMO_JURI_PROPS,
} from './demoData';
import {
    DEMO_SUBMISSIONS_FULL,
    DEMO_ADMIN_SUBMISSIONS_PROPS,
    DEMO_ADMIN_PAYMENTS_PROPS,
    DEMO_ADMIN_VISITOR_TICKETS_PROPS,
    DEMO_ADMIN_USERS_PROPS,
    DEMO_ADMIN_SCORES_PROPS,
    DEMO_ADMIN_PRESENTATION_SCORES_PROPS,
    DEMO_ADMIN_CERTIFICATES_PROPS,
    DEMO_ADMIN_SETTINGS_PROPS,
    DEMO_ADMIN_LOGS_PROPS,
    DEMO_AUTHOR_PAYMENTS_PROPS,
    DEMO_AUTHOR_CERTIFICATES_PROPS,
    DEMO_REVIEWER_SUBMISSIONS_PROPS,
    DEMO_JURI_SUBMISSIONS_PROPS,
} from './moduleDemoData';

const STORAGE_KEY = 'pit_iagi_portfolio_demo_records_v1';

const CATEGORY_PRICE_LOOKUP = {
    iagi_member_professional: 3000000,
    non_iagi_member_professional: 4000000,
    iagi_member_expatriate: 6000000,
    non_iagi_member_expatriate: 7000000,
    student_undergraduate: 1000000,
    non_exclusive: 0,
};

function loadDemoStore() {
    try {
        const raw = sessionStorage.getItem(STORAGE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed?.tickets && parsed?.payments) return parsed;
        }
    } catch {
        // Ignore storage errors
    }
    return {
        payments: { [DEMO_PAYMENT.payment_code]: DEMO_PAYMENT },
        tickets: [...DEMO_TICKETS],
    };
}

function saveDemoStore(store) {
    try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch {
        // Ignore storage errors
    }
}

export function getDemoLookupRecords(query) {
    const q = String(query || '').trim().toLowerCase();
    const store = loadDemoStore();
    const all = store.tickets || DEMO_TICKETS;

    const matched = all.filter((t) => {
        if (q === 'demo' || q === 'all') return true;
        return (
            String(t.visitor_name || '').toLowerCase().includes(q) ||
            String(t.visitor_email || '').toLowerCase().includes(q) ||
            String(t.visitor_phone || '').toLowerCase().includes(q) ||
            String(t.ticket_code || '').toLowerCase().includes(q) ||
            String(t.payment?.payment_code || '').toLowerCase().includes(q)
        );
    });

    return matched.map((t) => ({
        id: t.id,
        name: t.visitor_name,
        email: t.visitor_email,
        phone: t.visitor_phone,
        institution: t.institution,
        category_label:
            t.visitor_type === 'non_exclusive'
                ? 'Visitor Pass (Free)'
                : t.visitor_type === 'iagi_member_professional'
                ? 'Professional (Member)'
                : t.visitor_type,
        status: t.status || 'active',
        payment_status: t.payment?.status === 'approved' ? 'verified' : t.payment?.status || 'verified',
        ticket_code: t.ticket_code,
        payment_code: t.payment?.payment_code || null,
        has_payment: Boolean(t.payment?.payment_code),
        status_url: t.payment?.payment_code ? `/tickets/payment/${t.payment.payment_code}` : `/tickets/${t.ticket_code}`,
        ticket_url: `/tickets/${t.ticket_code}`,
        receipt_url: t.payment?.payment_code ? `/tickets/receipt/${t.payment.payment_code}` : null,
    }));
}

class PortfolioErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, errorMsg: '' };
    }
    static getDerivedStateFromError(error) {
        return { hasError: true, errorMsg: error?.message || 'Unexpected render error' };
    }
    componentDidUpdate(prevProps) {
        if (prevProps.resetKey !== this.props.resetKey && this.state.hasError) {
            this.setState({ hasError: false, errorMsg: '' });
        }
    }
    render() {
        if (this.state.hasError) {
            return (
                <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', p: 3, bgcolor: '#f8fafc' }}>
                    <Paper sx={{ p: 4, maxWidth: 520, borderRadius: '18px', textAlign: 'center' }}>
                        <Typography variant="h6" sx={{ fontWeight: 800, color: '#094d42', mb: 1 }}>
                            Halaman Demo Sedang Dimuat Ulang
                        </Typography>
                        <Typography sx={{ fontSize: '0.84rem', color: '#64748b', mb: 2.5 }}>
                            {this.state.errorMsg}
                        </Typography>
                        <Button
                            variant="contained"
                            onClick={() => {
                                this.setState({ hasError: false, errorMsg: '' });
                                navigateTo('/');
                            }}
                            sx={{ bgcolor: '#094d42', textTransform: 'none', fontWeight: 700, borderRadius: '10px' }}
                        >
                            Kembali ke Landing Page
                        </Button>
                    </Paper>
                </Box>
            );
        }
        return this.props.children;
    }
}

function getTransitionRouteMeta(path) {
    const clean = (path || '/').replace(/\/+$/, '') || '/';
    if (clean === '/') return { code: 'STRATUM 00 • 0M', label: '55ᵀᴴ PIT IAGI — VOLCANIC SUMMIT' };
    if (clean === '/tickets') return { code: 'PORTAL • PASS', label: 'CONFERENCE & VISITOR REGISTRATION' };
    if (clean === '/tickets/group') return { code: 'PORTAL • GROUP', label: 'MIXED-CATEGORY CORPORATE REGISTRATION' };
    if (clean.startsWith('/tickets/receipt/')) return { code: 'TREASURY • DOC', label: 'OFFICIAL DIGITAL RECEIPT' };
    if (clean.startsWith('/tickets/payment/')) return { code: 'TREASURY • STATUS', label: 'PAYMENT VERIFICATION PORTAL' };
    if (clean.startsWith('/tickets/')) return { code: 'PASS • QR', label: 'DELEGATE DIGITAL E-TICKET' };
    if (clean === '/login') return { code: 'AUTH • GATEWAY', label: '4-ROLE CONFERENCE PORTAL' };
    if (clean === '/register') return { code: 'AUTH • ENROLL', label: 'AUTHOR & DELEGATE ACCOUNT' };
    if (clean.startsWith('/admin/')) return { code: 'COMMAND • ADMIN', label: clean.replace('/admin/', '').toUpperCase() };
    if (clean.startsWith('/reviewer/')) return { code: 'SCIENTIFIC • REVIEWER', label: 'PEER REVIEW PORTAL' };
    if (clean.startsWith('/juri/')) return { code: 'EVALUATION • JURY', label: 'PRESENTATION SCORING DECK' };
    if (clean === '/demo/analytics') return { code: 'TELEMETRY • LIVE', label: 'EXECUTIVE ANALYTICS DASHBOARD' };
    return { code: 'PORTAL • 2026', label: clean.replace(/^\//, '').toUpperCase() || 'CONFERENCE PORTAL' };
}

function GeologicRouteCurtain({ transitionKey, targetPath }) {
    const prefersReduced = useReducedMotion();
    if (prefersReduced || !transitionKey) return null;
    const meta = getTransitionRouteMeta(targetPath);

    return (
        <Box
            aria-hidden="true"
            sx={{
                position: 'fixed',
                inset: 0,
                zIndex: 99990,
                pointerEvents: 'none',
                '@media print': { display: 'none' },
            }}
        >
            {/* 5-Column Staggered Geological Strata Stairs Transition */}
            <Box
                key={`cols-${transitionKey}`}
                sx={{
                    position: 'absolute',
                    inset: 0,
                    display: 'grid',
                    gridTemplateColumns: 'repeat(5, 1fr)',
                }}
            >
                {[0, 1, 2, 3, 4].map((col) => (
                    <motion.div
                        key={`${transitionKey}-${col}`}
                        initial={{ y: '102%' }}
                        animate={{ y: ['102%', '0%', '0%', '-102%'] }}
                        transition={{
                            duration: 0.92,
                            delay: col * 0.045,
                            times: [0, 0.34, 0.58, 1],
                            ease: [0.76, 0, 0.24, 1],
                        }}
                        style={{
                            height: '100%',
                            background:
                                col % 2 === 0
                                    ? 'linear-gradient(180deg, #030d0b 0%, #07261f 50%, #030d0b 100%)'
                                    : 'linear-gradient(180deg, #041411 0%, #093229 50%, #041310 100%)',
                            borderRight: '1px solid rgba(52, 211, 153, 0.16)',
                            borderTop: col === 2 ? '3px solid #fbbf24' : '2px solid #34d399',
                            borderBottom: col === 2 ? '3px solid #34d399' : '2px solid #f59e0b',
                            willChange: 'transform',
                        }}
                    />
                ))}
            </Box>

            {/* Centered Masked Route Telemetry Label */}
            <motion.div
                key={`label-${transitionKey}`}
                initial={{ opacity: 0, y: 18, scale: 0.96 }}
                animate={{
                    opacity: [0, 1, 1, 0],
                    y: [18, 0, 0, -14],
                    scale: [0.96, 1, 1, 0.98],
                }}
                transition={{ duration: 0.96, times: [0, 0.34, 0.62, 0.92], ease: [0.22, 1, 0.36, 1] }}
                style={{
                    position: 'absolute',
                    inset: 0,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    textAlign: 'center',
                    padding: '0 24px',
                }}
            >
                <Typography
                    className="geologic-mono"
                    sx={{
                        fontSize: '0.74rem',
                        fontWeight: 700,
                        letterSpacing: '0.24em',
                        color: '#34d399',
                        mb: 1,
                    }}
                >
                    {meta.code}
                </Typography>
                <Typography
                    className="geologic-display"
                    sx={{
                        fontSize: { xs: '1.25rem', sm: '1.85rem' },
                        fontWeight: 700,
                        color: '#ffffff',
                        letterSpacing: '-0.02em',
                        textShadow: '0 6px 28px rgba(0,0,0,0.65)',
                    }}
                >
                    {meta.label}
                </Typography>
                <Box
                    sx={{
                        width: 130,
                        height: 2.5,
                        mx: 'auto',
                        mt: 1.6,
                        borderRadius: 999,
                        background: 'linear-gradient(90deg, #10b981 0%, #fbbf24 100%)',
                        boxShadow: '0 0 18px rgba(52, 211, 153, 0.6)',
                    }}
                />
            </motion.div>
        </Box>
    );
}

function PageLoader() {
    return (
        <Box
            sx={{
                minHeight: '100vh',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 2,
                bgcolor: '#f8fafc',
            }}
        >
            <CircularProgress size={34} sx={{ color: '#0d9488' }} />
            <Typography sx={{ fontSize: '0.84rem', fontWeight: 600, color: '#64748b' }}>
                Memuat halaman...
            </Typography>
        </Box>
    );
}

function LoginWithDemoAccounts() {
    const [filledId, setFilledId] = useState(null);
    const [copiedId, setCopiedId] = useState(null);

    const handlePrefill = (acc, autoSubmit = false) => {
        window.dispatchEvent(
            new CustomEvent(PREFILL_LOGIN_EVENT, {
                detail: { email: acc.email, password: acc.password },
            })
        );
        setFilledId(acc.id);
        window.scrollTo({ top: 0, behavior: 'smooth' });

        if (autoSubmit) {
            setTimeout(() => {
                const form = document.querySelector('form');
                if (form) {
                    form.requestSubmit
                        ? form.requestSubmit()
                        : form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
                }
            }, 120);
        }
    };

    const handleCopy = (e, acc) => {
        e.stopPropagation();
        if (navigator.clipboard) {
            navigator.clipboard.writeText(`${acc.email} / ${acc.password}`);
            setCopiedId(acc.id);
            setTimeout(() => setCopiedId(null), 1800);
        }
    };

    return (
        <Box
            sx={{
                position: 'relative',
                minHeight: '100vh',
                background: 'linear-gradient(145deg, #031410 0%, #06231c 35%, #051d18 70%, #020d0a 100%)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                py: { xs: 2, md: 3 },
                '& > .portfolio-login-stage > div': {
                    minHeight: 'auto !important',
                    background: 'transparent !important',
                    paddingTop: '8px !important',
                    paddingBottom: '8px !important',
                },
            }}
        >
            <Box className="portfolio-login-stage">
                <AuthLogin canResetPassword={true} />
            </Box>

            {/* Compact 4-Role Demo Accounts Bar immediately visible below the Login card */}
            <Box sx={{ px: { xs: 2, sm: 3 }, mt: 0.5, pb: 3, position: 'relative', zIndex: 5 }}>
                <Container maxWidth="lg" sx={{ maxWidth: '1040px !important' }}>
                    <Paper
                        elevation={0}
                        sx={{
                            p: { xs: 1.8, sm: 2.2 },
                            borderRadius: '18px',
                            background: 'linear-gradient(165deg, rgba(6, 55, 47, 0.62) 0%, rgba(2, 26, 21, 0.88) 100%)',
                            backdropFilter: 'blur(16px)',
                            border: '1px solid rgba(52, 211, 153, 0.3)',
                            boxShadow: '0 16px 40px rgba(0, 0, 0, 0.4)',
                            color: '#ffffff',
                        }}
                    >
                        <Box
                            sx={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                flexWrap: 'wrap',
                                gap: 1,
                                mb: 1.5,
                            }}
                        >
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <KeyRoundedIcon sx={{ fontSize: 18, color: '#34d399' }} />
                                <Typography sx={{ fontWeight: 800, fontSize: '0.86rem', color: '#ffffff' }}>
                                    Akun Demo Portfolio (Klik untuk Isi Otomatis atau Langsung Masuk)
                                </Typography>
                            </Box>
                            <Chip
                                size="small"
                                label="Password: demo1234 • Passcode Tiket: del08"
                                sx={{
                                    height: 24,
                                    bgcolor: 'rgba(52, 211, 153, 0.16)',
                                    color: '#6ee7b7',
                                    border: '1px solid rgba(52, 211, 153, 0.35)',
                                    fontFamily: 'monospace',
                                    fontWeight: 800,
                                    fontSize: '0.72rem',
                                }}
                            />
                        </Box>

                        <Grid container spacing={1.2}>
                            {DEMO_ACCOUNTS.map((acc) => {
                                const isFilled = filledId === acc.id;
                                return (
                                    <Grid size={{ xs: 12, sm: 6, md: 3 }} key={acc.id}>
                                        <Box
                                            onClick={() => handlePrefill(acc, false)}
                                            sx={{
                                                p: 1.4,
                                                height: '100%',
                                                borderRadius: '12px',
                                                bgcolor: isFilled ? 'rgba(52, 211, 153, 0.14)' : 'rgba(255, 255, 255, 0.04)',
                                                border: `1.5px solid ${isFilled ? '#34d399' : 'rgba(255, 255, 255, 0.12)'}`,
                                                cursor: 'pointer',
                                                display: 'flex',
                                                flexDirection: 'column',
                                                justifyContent: 'space-between',
                                                gap: 0.9,
                                                transition: 'all 0.2s ease',
                                                '&:hover': {
                                                    bgcolor: 'rgba(255, 255, 255, 0.08)',
                                                    borderColor: acc.color,
                                                    transform: 'translateY(-1.5px)',
                                                },
                                            }}
                                        >
                                            <Box>
                                                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.5 }}>
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.7 }}>
                                                        <Chip
                                                            size="small"
                                                            label={acc.badge}
                                                            sx={{
                                                                height: 19,
                                                                fontSize: '0.6rem',
                                                                fontWeight: 900,
                                                                letterSpacing: '0.05em',
                                                                bgcolor: acc.bg,
                                                                color: acc.color,
                                                                border: `1px solid ${acc.border}`,
                                                            }}
                                                        />
                                                        <Typography sx={{ fontWeight: 700, fontSize: '0.76rem', color: '#ffffff' }}>
                                                            {acc.roleLabel}
                                                        </Typography>
                                                    </Box>
                                                    <Tooltip title={copiedId === acc.id ? 'Disalin!' : 'Salin email & password'}>
                                                        <IconButton
                                                            size="small"
                                                            onClick={(e) => handleCopy(e, acc)}
                                                            sx={{ color: copiedId === acc.id ? '#34d399' : '#94a3b8', p: 0.3 }}
                                                        >
                                                            {copiedId === acc.id ? (
                                                                <CheckRoundedIcon sx={{ fontSize: 14 }} />
                                                            ) : (
                                                                <ContentCopyRoundedIcon sx={{ fontSize: 13 }} />
                                                            )}
                                                        </IconButton>
                                                    </Tooltip>
                                                </Box>
                                                <Typography
                                                    sx={{
                                                        fontFamily: 'monospace',
                                                        fontSize: '0.72rem',
                                                        color: '#a7f3d0',
                                                        wordBreak: 'break-all',
                                                    }}
                                                >
                                                    {acc.email}
                                                </Typography>
                                            </Box>

                                            <Stack direction="row" spacing={0.7}>
                                                <Button
                                                    size="small"
                                                    variant="outlined"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handlePrefill(acc, false);
                                                    }}
                                                    sx={{
                                                        flex: 1,
                                                        textTransform: 'none',
                                                        fontSize: '0.7rem',
                                                        fontWeight: 700,
                                                        borderRadius: '7px',
                                                        color: isFilled ? '#34d399' : '#e2e8f0',
                                                        borderColor: isFilled ? '#34d399' : 'rgba(255,255,255,0.2)',
                                                        py: 0.35,
                                                        minWidth: 0,
                                                    }}
                                                >
                                                    {isFilled ? '✓ Terisi' : 'Isi Form'}
                                                </Button>
                                                <Button
                                                    size="small"
                                                    variant="contained"
                                                    endIcon={<ArrowForwardRoundedIcon sx={{ fontSize: 13 }} />}
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handlePrefill(acc, true);
                                                    }}
                                                    sx={{
                                                        flex: 1,
                                                        textTransform: 'none',
                                                        fontSize: '0.7rem',
                                                        fontWeight: 800,
                                                        borderRadius: '7px',
                                                        bgcolor: '#0d9488',
                                                        color: '#ffffff',
                                                        py: 0.35,
                                                        minWidth: 0,
                                                        '&:hover': { bgcolor: '#10b981' },
                                                    }}
                                                >
                                                    Masuk
                                                </Button>
                                            </Stack>
                                        </Box>
                                    </Grid>
                                );
                            })}
                        </Grid>
                    </Paper>
                </Container>
            </Box>
        </Box>
    );
}

function StandaloneAnalyticsDemoView() {
    const { mode, toggleMode } = useThemeMode();
    const isDark = mode === 'dark';
    const [typeFilter, setTypeFilter] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');

    return (
        <Box sx={{ minHeight: '100vh', bgcolor: isDark ? '#0b0f19' : '#f5f7fb', pb: 12 }}>
            <Box
                sx={{
                    position: 'sticky',
                    top: 0,
                    zIndex: 100,
                    bgcolor: isDark ? 'rgba(15,23,42,0.92)' : 'rgba(255,255,255,0.92)',
                    backdropFilter: 'blur(12px)',
                    borderBottom: `1px solid ${isDark ? 'rgba(255,255,255,0.08)' : '#e2e8f0'}`,
                    py: 1.5,
                }}
            >
                <Container maxWidth="xl" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1.5 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Box component="img" src="/favicon.webp" alt="IAGI" sx={{ width: 32, height: 32, objectFit: 'contain' }} />
                        <Box>
                            <Typography sx={{ fontWeight: 900, fontSize: '0.98rem', color: isDark ? '#f8fafc' : '#094d42', lineHeight: 1.2 }}>
                                Executive Analytics Dashboard — PIT IAGI &amp; GEOSEA XIX 2026
                            </Typography>
                            <Typography sx={{ fontSize: '0.72rem', color: isDark ? '#94a3b8' : '#64748b' }}>
                                Interactive Portfolio Preview • Anonymized Aggregate Conference Data (1,338 Delegates)
                            </Typography>
                        </Box>
                    </Box>

                    <Stack direction="row" spacing={1} alignItems="center">
                        <Chip
                            size="small"
                            label="Portfolio Demo Mode"
                            sx={{ bgcolor: '#dcfce7', color: '#047857', fontWeight: 800, fontSize: '0.72rem' }}
                        />
                        <Tooltip title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}>
                            <IconButton onClick={toggleMode} size="small" sx={{ border: '1px solid rgba(148,163,184,0.3)' }}>
                                {isDark ? <LightModeRoundedIcon fontSize="small" /> : <DarkModeRoundedIcon fontSize="small" />}
                            </IconButton>
                        </Tooltip>
                        <Button
                            size="small"
                            variant="outlined"
                            onClick={() => navigateTo('/')}
                            sx={{ textTransform: 'none', fontWeight: 700, borderRadius: '8px', borderColor: '#094d42', color: isDark ? '#4dd4ac' : '#094d42' }}
                        >
                            ← Back to Landing
                        </Button>
                    </Stack>
                </Container>
            </Box>

            <Container maxWidth="xl" sx={{ pt: 3 }}>
                <VisitorAnalyticsDashboard
                    analytics={DEMO_ANALYTICS}
                    stats={DEMO_ANALYTICS_STATS}
                    globalStats={DEMO_ANALYTICS_STATS}
                    isDark={isDark}
                    searchTerm={searchTerm}
                    onSearchChange={setSearchTerm}
                    typeFilter={typeFilter}
                    onTypeFilterChange={setTypeFilter}
                    onResetFilters={() => {
                        setTypeFilter([]);
                        setSearchTerm('');
                    }}
                    hasActiveFilters={typeFilter.length > 0 || Boolean(searchTerm)}
                    onSwitchToTable={() => navigateTo('/admin/visitor-tickets')}
                    onTriggerGateScanner={() => navigateTo('/admin/gate-scanner')}
                />
            </Container>
        </Box>
    );
}

export default function PortfolioShell() {
    const initialPath = typeof window !== 'undefined' ? window.location.pathname || '/' : '/';
    const [pathname, setPathname] = useState(initialPath);
    const [displayedPathname, setDisplayedPathname] = useState(initialPath);
    const [activeUser, setActiveUser] = useState(() => (typeof window !== 'undefined' ? getActiveDemoUser() : null));
    const [store, setStore] = useState(() => loadDemoStore());
    const [dockOpen, setDockOpen] = useState(false);
    const [landingStyle, setLandingStyle] = useState('geologic'); // 'geologic' | 'classic'
    const [displayedLandingStyle, setDisplayedLandingStyle] = useState('geologic');
    const [toastMessage, setToastMessage] = useState(null);
    const [resetStatus, setResetStatus] = useState(null);
    const [routeTransition, setRouteTransition] = useState({ key: 0, path: initialPath });
    const prevRouteSigRef = useRef(`${initialPath}::geologic`);
    const prefersReducedMotion = useReducedMotion();

    useEffect(() => {
        const nextSig = `${pathname}::${landingStyle}`;
        if (prevRouteSigRef.current === nextSig) return;
        prevRouteSigRef.current = nextSig;

        if (prefersReducedMotion) {
            setDisplayedPathname(pathname);
            setDisplayedLandingStyle(landingStyle);
            if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'instant' });
            return;
        }

        // Launch 5-column strata curtain first, then swap the view cleanly while covered (350ms)
        setRouteTransition((prev) => ({ key: prev.key + 1, path: pathname }));
        const swapTimer = setTimeout(() => {
            setDisplayedPathname(pathname);
            setDisplayedLandingStyle(landingStyle);
            if (typeof window !== 'undefined') {
                window.scrollTo({ top: 0, behavior: 'instant' });
            }
        }, 340);

        return () => clearTimeout(swapTimer);
    }, [pathname, landingStyle, prefersReducedMotion]);

    useEffect(() => {
        const handlePop = () => setPathname(window.location.pathname || '/');
        const handleNav = (e) => {
            const next = e.detail?.url || window.location.pathname || '/';
            setPathname(next.split('?')[0].split('#')[0] || '/');
        };
        const handleAuthChanged = (e) => {
            setActiveUser(e.detail?.user ?? getActiveDemoUser());
        };
        const handleTicketCreated = (e) => {
            const payload = e.detail?.payload || {};
            const members =
                Array.isArray(payload.members) && payload.members.length > 0
                    ? payload.members
                    : [{ name: 'Demo Delegate', email: 'delegate@demo.id', phone: '+628120000000', institution: 'Demo Organization' }];

            const isMixed = payload.registration_mode === 'mixed';
            const vType = payload.visitor_type || 'iagi_member_professional';
            const subtotal = isMixed
                ? members.reduce((sum, m) => sum + (CATEGORY_PRICE_LOOKUP[m.visitor_type || 'iagi_member_professional'] ?? 0), 0)
                : (CATEGORY_PRICE_LOOKUP[vType] ?? 0) * members.length;
            const unitPrice = members.length > 0 ? Math.round(subtotal / members.length) : 0;
            const uniqueCode = subtotal > 0 ? Number(payload.unique_code) || 387 : 0;
            const totalAmount = subtotal + uniqueCode;
            const rand = Math.random().toString(36).slice(2, 7).toUpperCase();
            const paymentCode = subtotal > 0 ? `VPAY-261103-${rand}` : null;
            const pic = payload.pic || members[0] || {};

            const newPayment = paymentCode
                ? {
                      id: Math.floor(120 + Math.random() * 800),
                      payment_code: paymentCode,
                      receipt_no: `${Math.floor(120 + Math.random() * 80)}/PIT-IAGI/PY-R/XI/2026`,
                      status: 'approved',
                      payment_method: payload.payment_method || 'foreign_bank_transfer',
                      quantity: members.length,
                      price_per_ticket: unitPrice,
                      discount_amount: 0,
                      unique_code: uniqueCode,
                      total_amount: totalAmount,
                      pic_name: pic.name || members[0].name,
                      pic_email: pic.email || members[0].email,
                      pic_phone: pic.phone || members[0].phone || '+62 812-0000-2026',
                      pic_institution: pic.institution || members[0].institution || 'Demo Institution',
                      created_at: new Date().toISOString(),
                      verified_at: new Date().toISOString(),
                  }
                : null;

            const createdTickets = members.map((m, idx) => {
                const memberType = isMixed ? m.visitor_type || 'iagi_member_professional' : vType;
                const memberPrice = CATEGORY_PRICE_LOOKUP[memberType] ?? 0;
                return {
                    id: Date.now() + idx,
                    ticket_code: `TKT-DEMO-26-${rand}${idx + 1}`,
                    visitor_name: m.name || 'Demo Participant',
                    visitor_email: m.email || 'demo@example.com',
                    visitor_phone: m.phone || '+62 812-0000-2026',
                    institution: m.institution || pic.institution || 'Demo Institution',
                    visitor_type: memberType,
                    individual_price: memberPrice,
                    status: 'active',
                    checked_in: false,
                    created_at: new Date().toISOString(),
                    payment: newPayment,
                };
            });

            setStore((prev) => {
                const updated = {
                    payments: newPayment
                        ? { ...prev.payments, [newPayment.payment_code]: newPayment }
                        : prev.payments,
                    tickets: [...createdTickets, ...prev.tickets],
                };
                saveDemoStore(updated);
                return updated;
            });

            setToastMessage(`Demo E-Ticket berhasil dibuat: ${createdTickets[0].ticket_code}`);
            setTimeout(() => setToastMessage(null), 5000);
            navigateTo(`/tickets/${createdTickets[0].ticket_code}`);
        };

        const handleAuthSubmit = (e) => {
            const { url, user, payload } = e.detail || {};
            if (url === '/forgot-password') {
                setResetStatus(`We have emailed your password reset link to ${payload?.email || 'your email'}! (Portfolio Demo Mode)`);
                return;
            }
            if (url === '/register' && user) {
                setToastMessage(`Selamat datang, ${user.name}! Akun demo Author aktif.`);
                setTimeout(() => setToastMessage(null), 4500);
                navigateTo('/dashboard');
                return;
            }
            if (url === '/login' && user) {
                setToastMessage(`Login berhasil sebagai ${user.role}: ${user.name}`);
                setTimeout(() => setToastMessage(null), 4500);
                navigateTo(getRouteForUser(user));
            }
        };

        window.addEventListener('popstate', handlePop);
        window.addEventListener(NAV_EVENT, handleNav);
        window.addEventListener(STORE_EVENT, handleTicketCreated);
        window.addEventListener(AUTH_EVENT, handleAuthSubmit);
        window.addEventListener(AUTH_CHANGED_EVENT, handleAuthChanged);
        return () => {
            window.removeEventListener('popstate', handlePop);
            window.removeEventListener(NAV_EVENT, handleNav);
            window.removeEventListener(STORE_EVENT, handleTicketCreated);
            window.removeEventListener(AUTH_EVENT, handleAuthSubmit);
            window.removeEventListener(AUTH_CHANGED_EVENT, handleAuthChanged);
        };
    }, []);

    // Auto-activate matching demo role if user opens a protected role route directly via URL
    useEffect(() => {
        const clean = pathname.replace(/\/+$/, '') || '/';
        const currentRole = String(activeUser?.role || '').toLowerCase();

        if (clean.startsWith('/admin/') && currentRole !== 'admin') {
            const admin = DEMO_ACCOUNTS.find((a) => a.role === 'Admin');
            if (admin) setActiveDemoUser(admin);
        } else if (clean.startsWith('/reviewer/') && currentRole !== 'reviewer') {
            const rev = DEMO_ACCOUNTS.find((a) => a.role === 'Reviewer');
            if (rev) setActiveDemoUser(rev);
        } else if (clean.startsWith('/juri/') && currentRole !== 'juri') {
            const juri = DEMO_ACCOUNTS.find((a) => a.role === 'Juri');
            if (juri) setActiveDemoUser(juri);
        } else if (
            (clean === '/dashboard' ||
                clean.startsWith('/submissions') ||
                clean.startsWith('/payments') ||
                clean.startsWith('/certificates') ||
                clean === '/profile') &&
            !activeUser
        ) {
            const author = DEMO_ACCOUNTS.find((a) => a.role === 'Author');
            if (author) setActiveDemoUser(author);
        }
    }, [pathname, activeUser]);

    const activeView = useMemo(() => {
        const clean = displayedPathname.replace(/\/+$/, '') || '/';

        // ── PUBLIC LANDING & LEGAL ──
        if (clean === '/') {
            if (displayedLandingStyle === 'classic') {
                return <ClassicLandingPage auth={{ user: activeUser }} serverSettings={DEMO_SETTINGS} />;
            }
            return <GeologicLandingPage auth={{ user: activeUser }} serverSettings={DEMO_SETTINGS} />;
        }
        if (clean === '/privacy-policy') return <PrivacyPolicy />;
        if (clean === '/terms-and-conditions') return <TermsAndConditions />;
        if (clean === '/refund-policy') return <RefundPolicy />;

        // ── PUBLIC VISITOR TICKETS ──
        if (clean === '/tickets') {
            return (
                <VisitorRegister
                    enabled={true}
                    isFreeUnlocked={true}
                    eventDate="3 - 5 November 2026"
                    eventVenue="Royal Ambarrukmo Yogyakarta"
                    settings={{
                        enabled: true,
                        isFreeUnlocked: true,
                        eventDate: '3 - 5 November 2026',
                        eventVenue: 'Royal Ambarrukmo Yogyakarta',
                    }}
                />
            );
        }
        if (clean === '/tickets/group') {
            return (
                <VisitorGroupRegister
                    enabled={true}
                    bankTransferInfo="Bank Mandiri • Account No. 1030099991461 • Account Holder: IAGI"
                    eventDate="3 - 5 November 2026"
                    eventVenue="Royal Ambarrukmo Yogyakarta"
                />
            );
        }
        if (clean.startsWith('/tickets/receipt/')) {
            const code = decodeURIComponent(clean.replace('/tickets/receipt/', ''));
            const payment = store.payments[code] || DEMO_PAYMENT;
            const tickets = store.tickets.filter((t) => t.payment?.payment_code === payment.payment_code);
            return (
                <Receipt
                    payment={payment}
                    tickets={tickets.length ? tickets : DEMO_TICKETS}
                    eventDate="3 - 5 November 2026"
                    eventVenue="Royal Ambarrukmo Yogyakarta"
                />
            );
        }
        if (clean.startsWith('/tickets/payment/')) {
            const code = decodeURIComponent(clean.replace('/tickets/payment/', ''));
            const payment = store.payments[code] || DEMO_PAYMENT;
            const tickets = store.tickets.filter((t) => t.payment?.payment_code === payment.payment_code);
            return <PaymentStatus payment={payment} tickets={tickets.length ? tickets : DEMO_TICKETS} />;
        }
        if (clean.startsWith('/tickets/') || clean.startsWith('/ticket/')) {
            const code = decodeURIComponent(clean.replace(/^\/tickets?\//, ''));
            const found = store.tickets.find((t) => t.ticket_code === code) || DEMO_TICKETS[0];
            const group = found.payment?.payment_code
                ? store.tickets.filter((t) => t.payment?.payment_code === found.payment.payment_code)
                : [found];
            return (
                <ShowTicket
                    ticket={found}
                    groupTickets={group}
                    eventDate="3 - 5 November 2026"
                    eventVenue="Royal Ambarrukmo Yogyakarta"
                    sponsors={DEMO_SETTINGS.sponsors}
                />
            );
        }

        // ── AUTH PAGES ──
        if (clean === '/login') return <LoginWithDemoAccounts />;
        if (clean === '/register') return <AuthRegister />;
        if (clean === '/forgot-password') return <AuthForgotPassword status={resetStatus} />;

        // ── ADMIN REAL PAGES (ALL 13 SIDEBAR ROUTES!) ──
        if (clean === '/admin/dashboard') return <AdminDashboard {...DEMO_ADMIN_DASHBOARD_PROPS} />;
        if (clean === '/admin/submissions') return <AdminSubmissions {...DEMO_ADMIN_SUBMISSIONS_PROPS} />;
        if (clean === '/admin/payments') return <AdminPayments {...DEMO_ADMIN_PAYMENTS_PROPS} />;
        if (clean === '/admin/visitor-tickets') return <AdminVisitorTickets {...DEMO_ADMIN_VISITOR_TICKETS_PROPS} />;
        if (clean === '/admin/gate-scanner') return <AdminGateScanner eventVenue="Royal Ambarrukmo Yogyakarta" />;
        if (clean === '/admin/users') return <AdminUsers {...DEMO_ADMIN_USERS_PROPS} />;
        if (clean === '/admin/scores') return <AdminScores {...DEMO_ADMIN_SCORES_PROPS} />;
        if (clean === '/admin/presentation-scores') return <AdminPresentationScores {...DEMO_ADMIN_PRESENTATION_SCORES_PROPS} />;
        if (clean === '/admin/certificates') return <AdminCertificates {...DEMO_ADMIN_CERTIFICATES_PROPS} />;
        if (clean === '/admin/settings') return <AdminSettings {...DEMO_ADMIN_SETTINGS_PROPS} />;
        if (clean === '/admin/email-settings') return <AdminEmailSettings />;
        if (clean === '/admin/logs') return <AdminLogs {...DEMO_ADMIN_LOGS_PROPS} />;

        // Standalone shortcut to Analytics
        if (clean === '/demo/analytics') return <StandaloneAnalyticsDemoView />;

        // ── REVIEWER REAL PAGES ──
        if (clean === '/reviewer/dashboard') return <ReviewerDashboard {...DEMO_REVIEWER_PROPS} />;
        if (clean === '/reviewer/submissions') return <ReviewerSubmissions {...DEMO_REVIEWER_SUBMISSIONS_PROPS} />;
        if (clean.startsWith('/reviewer/submissions/')) {
            const id = Number(clean.split('/').pop()) || 501;
            const sub = DEMO_SUBMISSIONS_FULL.find((s) => s.id === id) || DEMO_SUBMISSIONS_FULL[0];
            return (
                <SubmissionView
                    submission={sub}
                    reviews={sub.reviews || []}
                    isReviewer={true}
                    annotations={[]}
                    currentReviewId={sub.reviews?.[0]?.id || 901}
                />
            );
        }

        // ── JURI REAL PAGES ──
        if (clean === '/juri/dashboard') return <JuriDashboard {...DEMO_JURI_PROPS} />;
        if (clean === '/juri/submissions') return <JuriSubmissions {...DEMO_JURI_SUBMISSIONS_PROPS} />;
        if (clean.startsWith('/juri/submissions/')) {
            const id = Number(clean.split('/').pop()) || 501;
            const sub = DEMO_SUBMISSIONS_FULL.find((s) => s.id === id) || DEMO_SUBMISSIONS_FULL[0];
            const scoreObj =
                DEMO_JURI_PROPS.recentAssignments.find((s) => s.submission_id === sub.id) ||
                DEMO_JURI_PROPS.recentAssignments[0];
            return (
                <JuriScoreForm
                    submission={sub}
                    presentationScore={scoreObj}
                    allScores={sub.presentation_scores || []}
                    currentJuriId={301}
                />
            );
        }

        // ── AUTHOR / USER REAL PAGES ──
        if (clean === '/dashboard') {
            const role = String(activeUser?.role || '').toLowerCase();
            if (role === 'admin') return <AdminDashboard {...DEMO_ADMIN_DASHBOARD_PROPS} />;
            if (role === 'reviewer') return <ReviewerDashboard {...DEMO_REVIEWER_PROPS} />;
            if (role === 'juri') return <JuriDashboard {...DEMO_JURI_PROPS} />;
            const authorUser = activeUser || DEMO_ACCOUNTS.find((a) => a.role === 'Author');
            return (
                <AuthorDashboard
                    user={authorUser}
                    submissions={DEMO_AUTHOR_SUBMISSIONS}
                    announcement={DEMO_ANNOUNCEMENT}
                />
            );
        }
        if (clean === '/submissions') {
            return (
                <AuthorSubmissions
                    submissions={DEMO_SUBMISSIONS_FULL.slice(0, 3)}
                    submissionStatus={{ open: true, message: 'Abstract & Manuscript Submission Open (Portfolio Demo)' }}
                />
            );
        }
        if (clean.startsWith('/submissions/')) {
            const id = Number(clean.split('/').pop()) || 501;
            const sub = DEMO_SUBMISSIONS_FULL.find((s) => s.id === id) || DEMO_SUBMISSIONS_FULL[0];
            return <SubmissionView submission={sub} reviews={sub.reviews || []} isReviewer={false} annotations={[]} />;
        }
        if (clean === '/payments') return <AuthorPayments {...DEMO_AUTHOR_PAYMENTS_PROPS} />;
        if (clean === '/certificates') return <AuthorCertificates {...DEMO_AUTHOR_CERTIFICATES_PROPS} />;
        if (clean === '/profile') return <ProfileEdit mustVerifyEmail={false} status={null} />;

        return <GeologicLandingPage auth={{ user: activeUser }} serverSettings={DEMO_SETTINGS} />;
    }, [displayedPathname, store, resetStatus, activeUser, displayedLandingStyle]);

    const dockItems = [
        { label: 'Landing', path: '/', icon: <HomeRoundedIcon sx={{ fontSize: 16 }} />, active: pathname === '/' },
        { label: 'Login (4 Role)', path: '/login', icon: <LoginRoundedIcon sx={{ fontSize: 16 }} />, active: pathname === '/login' || pathname === '/register' },
        { label: 'Ticket Portal', path: '/tickets', icon: <ConfirmationNumberRoundedIcon sx={{ fontSize: 16 }} />, active: pathname === '/tickets' },
        { label: 'E-Ticket QR', path: '/tickets/TKT-PRO-26-DEMO01', icon: <QrCode2RoundedIcon sx={{ fontSize: 16 }} />, active: /^\/tickets?\/TKT-/.test(pathname) },
        { label: 'Receipt', path: '/tickets/receipt/VPAY-261103-DEMO', icon: <ReceiptLongRoundedIcon sx={{ fontSize: 16 }} />, active: pathname.startsWith('/tickets/receipt/') },
        { label: 'Analytics', path: '/demo/analytics', icon: <InsightsRoundedIcon sx={{ fontSize: 16 }} />, active: pathname === '/demo/analytics' || pathname === '/admin/visitor-tickets' },
    ];

    return (
        <>
            {toastMessage && (
                <Box sx={{ position: 'fixed', top: 18, right: 18, zIndex: 99999, '@media print': { display: 'none' } }}>
                    <Alert severity="success" variant="filled" sx={{ borderRadius: '12px', fontWeight: 700, boxShadow: '0 10px 30px rgba(0,0,0,0.2)' }}>
                        {toastMessage}
                    </Alert>
                </Box>
            )}

            <GeologicRouteCurtain
                transitionKey={routeTransition.key}
                targetPath={routeTransition.path}
            />

            <PortfolioErrorBoundary resetKey={displayedPathname}>
                <Suspense fallback={<PageLoader />}>
                    <Box key={`${displayedPathname}::${displayedLandingStyle}`} sx={{ minHeight: '100vh' }}>
                        {activeView}
                    </Box>
                </Suspense>
            </PortfolioErrorBoundary>

            {/* Floating Portfolio Showcase Switcher (hidden on print) */}
            <Box
                sx={{
                    position: 'fixed',
                    bottom: 18,
                    right: 18,
                    zIndex: 1300,
                    '@media print': { display: 'none' },
                }}
            >
                {dockOpen ? (
                    <Paper
                        elevation={8}
                        sx={{
                            p: 1,
                            px: 1.2,
                            borderRadius: '16px',
                            bgcolor: 'rgba(9, 25, 23, 0.92)',
                            backdropFilter: 'blur(14px)',
                            border: '1px solid rgba(77, 212, 172, 0.35)',
                            color: '#ffffff',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 0.6,
                            flexWrap: 'wrap',
                            maxWidth: 'calc(100vw - 32px)',
                            boxShadow: '0 14px 36px rgba(0, 0, 0, 0.35)',
                        }}
                    >
                        <Chip
                            size="small"
                            icon={<AutoAwesomeRoundedIcon sx={{ fontSize: 14, color: '#4dd4ac !important' }} />}
                            label="Portfolio Demo"
                            sx={{
                                bgcolor: 'rgba(77, 212, 172, 0.14)',
                                color: '#4dd4ac',
                                fontWeight: 800,
                                fontSize: '0.68rem',
                                height: 26,
                                mr: 0.4,
                            }}
                        />
                        {dockItems.map((item) => (
                            <Button
                                key={item.path}
                                size="small"
                                startIcon={item.icon}
                                onClick={() => navigateTo(item.path)}
                                sx={{
                                    textTransform: 'none',
                                    fontSize: '0.74rem',
                                    fontWeight: 700,
                                    borderRadius: '10px',
                                    px: 1.2,
                                    py: 0.5,
                                    color: item.active ? '#062e28' : '#e2e8f0',
                                    bgcolor: item.active ? '#4dd4ac' : 'transparent',
                                    '&:hover': {
                                        bgcolor: item.active ? '#34d399' : 'rgba(255,255,255,0.1)',
                                    },
                                }}
                            >
                                {item.label}
                            </Button>
                        ))}
                        {pathname === '/' && (
                            <Button
                                size="small"
                                variant="outlined"
                                onClick={() => setLandingStyle((s) => (s === 'geologic' ? 'classic' : 'geologic'))}
                                sx={{
                                    textTransform: 'none',
                                    fontSize: '0.72rem',
                                    fontWeight: 800,
                                    borderRadius: '10px',
                                    px: 1.2,
                                    py: 0.45,
                                    color: '#fbbf24',
                                    borderColor: 'rgba(251, 191, 36, 0.45)',
                                    '&:hover': { bgcolor: 'rgba(251, 191, 36, 0.14)', borderColor: '#fbbf24' },
                                }}
                            >
                                {landingStyle === 'geologic' ? 'View Classic UI' : 'View Geologic 3D'}
                            </Button>
                        )}
                        <Tooltip title="Minimize Demo Bar">
                            <IconButton
                                size="small"
                                onClick={() => setDockOpen(false)}
                                sx={{ color: '#94a3b8', ml: 0.2, '&:hover': { color: '#ffffff' } }}
                            >
                                <CloseRoundedIcon sx={{ fontSize: 16 }} />
                            </IconButton>
                        </Tooltip>
                    </Paper>
                ) : (
                    <Button
                        variant="contained"
                        size="small"
                        startIcon={<AutoAwesomeRoundedIcon sx={{ fontSize: 16 }} />}
                        onClick={() => setDockOpen(true)}
                        sx={{
                            borderRadius: '999px',
                            bgcolor: '#094d42',
                            color: '#4dd4ac',
                            border: '1px solid rgba(77,212,172,0.5)',
                            textTransform: 'none',
                            fontWeight: 800,
                            px: 2,
                            py: 0.9,
                            boxShadow: '0 10px 28px rgba(0,0,0,0.28)',
                            '&:hover': { bgcolor: '#06372f' },
                        }}
                    >
                        Portfolio Views
                    </Button>
                )}
            </Box>
        </>
    );
}
