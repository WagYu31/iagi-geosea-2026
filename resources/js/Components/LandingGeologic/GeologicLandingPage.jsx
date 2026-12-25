import React, { useState, useEffect, useRef, lazy, Suspense } from 'react';
import { Head, router } from '@inertiajs/react';
import { motion, useScroll, useTransform, useMotionValue, useSpring, useReducedMotion } from 'motion/react';
import {
    Box,
    Container,
    Typography,
    Button,
    Stack,
    Chip,
    Grid,
    IconButton,
    Drawer,
    CssBaseline,
} from '@mui/material';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import ConfirmationNumberRoundedIcon from '@mui/icons-material/ConfirmationNumberRounded';
import LoginRoundedIcon from '@mui/icons-material/LoginRounded';
import PersonAddRoundedIcon from '@mui/icons-material/PersonAddRounded';
import MenuRoundedIcon from '@mui/icons-material/MenuRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import KeyboardArrowDownRoundedIcon from '@mui/icons-material/KeyboardArrowDownRounded';
import PlaceRoundedIcon from '@mui/icons-material/PlaceRounded';
import CalendarMonthRoundedIcon from '@mui/icons-material/CalendarMonthRounded';
import LayersRoundedIcon from '@mui/icons-material/LayersRounded';
import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';
import InsightsRoundedIcon from '@mui/icons-material/InsightsRounded';
import QrCode2RoundedIcon from '@mui/icons-material/QrCode2Rounded';

import './geologic.css';
const GeologicTerrainCanvas = lazy(() => import('./GeologicTerrainCanvas'));

const navigateTo = (href) => {
    if (!href) return;
    if (/^(https?:|mailto:|tel:)/i.test(href)) {
        window.open(href, '_blank', 'noopener,noreferrer');
        return;
    }
    if (href.startsWith('#')) {
        const el = document.getElementById(href.slice(1));
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
    }
    router.visit(href);
};
import {
    GEOLOGIC_STRATA,
    SpotlightCard,
    TiltCard3D,
    StrataDivider,
    StrataDepthHUD,
    MaskedText,
    ClipWipeReveal,
} from './GeologicPrimitives';
import {
    AfgeoNetworkStratum,
    CorePillarsStratum,
    ChronostratigraphicTimeline,
    SpeakersFaultStratum,
    ExpeditionScheduleStratum,
    ResourcesAndSponsorsStratum,
    BasecampAndFaqStratum,
} from './GeologicSections';
import { ScrollMaskManifesto, ZoomParallaxExpedition } from './GeologicShowpieceMotion';
import GeologicDocumentationSection from './GeologicDocumentationSection';

const geologicTheme = createTheme({
    palette: {
        mode: 'dark',
        primary: { main: '#10b981', light: '#34d399', dark: '#065f46' },
        secondary: { main: '#f59e0b', light: '#fbbf24', dark: '#b45309' },
        background: { default: '#030d0b', paper: '#061713' },
        text: { primary: '#f0fdf9', secondary: '#94b8ad' },
    },
    typography: {
        fontFamily: '"Inter", system-ui, -apple-system, sans-serif',
    },
});

const NAV_LINKS = [
    { id: 'afgeo', label: 'AFGEO' },
    { id: 'pillars', label: 'Pillars' },
    { id: 'timeline', label: 'Timeline' },
    { id: 'speakers', label: 'Speakers' },
    { id: 'schedule', label: 'Schedule' },
    { id: 'documentation', label: 'Gallery' },
    { id: 'resources', label: 'Resources' },
    { id: 'basecamp', label: 'Venue & FAQ' },
];

function useConferenceCountdown(targetDateStr) {
    const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, mins: 0, secs: 0, isLive: false });

    useEffect(() => {
        const raw = targetDateStr && !String(targetDateStr).startsWith('2026-03') ? targetDateStr : '2026-11-03T08:00:00+07:00';
        const target = new Date(raw).getTime();
        const safeTarget = Number.isNaN(target) ? new Date('2026-11-03T08:00:00+07:00').getTime() : target;

        const compute = () => {
            const diff = safeTarget - Date.now();
            if (diff <= 0) {
                setTimeLeft({ days: 0, hours: 0, mins: 0, secs: 0, isLive: true });
                return;
            }
            const days = Math.floor(diff / (1000 * 60 * 60 * 24));
            const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
            const mins = Math.floor((diff / (1000 * 60)) % 60);
            const secs = Math.floor((diff / 1000) % 60);
            setTimeLeft({ days, hours, mins, secs, isLive: false });
        };

        compute();
        const id = setInterval(compute, 1000);
        return () => clearInterval(id);
    }, [targetDateStr]);

    return timeLeft;
}

export default function GeologicLandingPage({ auth, serverSettings }) {
    const settings = serverSettings || {};
    const prefersReduced = useReducedMotion();
    const [scrolled, setScrolled] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [activeStratumIndex, setActiveStratumIndex] = useState(0);
    const [terrainReady, setTerrainReady] = useState(false);

    // Defer loading Three.js (514 kB) until after Hero paints so initial load feels instant
    useEffect(() => {
        let idleId = null;
        let timerId = null;
        const enable = () => setTerrainReady(true);
        if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
            idleId = window.requestIdleCallback(enable, { timeout: 600 });
        } else {
            timerId = setTimeout(enable, 220);
        }
        return () => {
            if (idleId !== null && 'cancelIdleCallback' in window) window.cancelIdleCallback(idleId);
            if (timerId !== null) clearTimeout(timerId);
        };
    }, []);

    const scrollProgressRef = useRef(0);
    const heroRef = useRef(null);

    const { scrollYProgress } = useScroll();
    const { scrollYProgress: heroScroll } = useScroll({
        target: heroRef,
        offset: ['start start', 'end start'],
    });

    // Multi-layer depth parallax transforms (compositor-only transform & opacity)
    const heroBgY = useTransform(heroScroll, [0, 1], prefersReduced ? [0, 0] : [0, 130]);
    const heroBgScale = useTransform(heroScroll, [0, 1], prefersReduced ? [1, 1] : [1.02, 1.14]);
    const heroBgOpacity = useTransform(heroScroll, [0, 0.55, 0.95], [1, 0.45, 0]);
    const heroContentY = useTransform(heroScroll, [0, 1], prefersReduced ? [0, 0] : [0, 65]);
    const heroContentOpacity = useTransform(heroScroll, [0, 0.85], [1, 0.12]);
    const heroCardY = useTransform(heroScroll, [0, 1], prefersReduced ? [0, 0] : [0, -36]);

    // Interactive mouse-driven 3D parallax on Mount Merapi hero photo & volumetric mist
    const mouseRawX = useMotionValue(0);
    const mouseRawY = useMotionValue(0);
    const mountainPanX = useSpring(mouseRawX, { stiffness: 45, damping: 24 });
    const mountainPanY = useSpring(mouseRawY, { stiffness: 45, damping: 24 });
    const mistPanX = useTransform(mountainPanX, (v) => v * 1.9);
    const mistPanY = useTransform(mountainPanY, (v) => v * 1.5);

    const handleHeroPointerMove = (e) => {
        if (prefersReduced) return;
        const nx = e.clientX / window.innerWidth - 0.5;
        const ny = e.clientY / window.innerHeight - 0.5;
        mouseRawX.set(-nx * 26);
        mouseRawY.set(-ny * 16);
    };

    const countdown = useConferenceCountdown(settings?.countdown_target_date);

    // Sync scroll progress to Three.js ref + fallback CSS progress var + shrinking header state
    useEffect(() => {
        const supportsScrollTimeline =
            typeof CSS !== 'undefined' && typeof CSS.supports === 'function' && CSS.supports('animation-timeline', 'scroll()');

        const unsubscribe = scrollYProgress.on('change', (latest) => {
            scrollProgressRef.current = latest;
            if (!supportsScrollTimeline) {
                document.documentElement.style.setProperty('--geo-scroll-fallback', String(latest));
            }
        });

        const onScroll = () => {
            setScrolled(window.scrollY > 36);
        };
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });

        return () => {
            unsubscribe();
            window.removeEventListener('scroll', onScroll);
        };
    }, [scrollYProgress]);

    // Track active geological stratum via IntersectionObserver
    useEffect(() => {
        const elements = GEOLOGIC_STRATA.map((s) => document.getElementById(s.id)).filter(Boolean);
        if (elements.length === 0) return;

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        const idx = GEOLOGIC_STRATA.findIndex((s) => s.id === entry.target.id);
                        if (idx !== -1) setActiveStratumIndex(idx);
                    }
                });
            },
            { rootMargin: '-38% 0px -48% 0px', threshold: 0.01 }
        );

        elements.forEach((el) => observer.observe(el));
        return () => observer.disconnect();
    }, []);

    const jumpToSection = (id) => {
        setMobileMenuOpen(false);
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    const rawHeroBgUrl =
        settings?.hero_background?.type !== 'video' && settings?.hero_background?.url
            ? settings.hero_background.url
            : '';
    const isDefaultHeavyMerapi = !rawHeroBgUrl || rawHeroBgUrl.includes('hero_bg_1770235015');
    const heroBgUrl = isDefaultHeavyMerapi ? '/images/geologic/merapi_hero.webp' : rawHeroBgUrl;
    const heroLogoUrl = settings?.hero_logo?.url || '/favicon.webp';
    const titleLine1 = settings?.hero_text?.title_line1 || '55ᵀᴴ IAGI Annual Scientific Meeting 2026';
    const titleLine2 = settings?.hero_text?.title_line2 || 'GEOSEA XIX Convention & Exhibition';
    const themeText =
        settings?.hero_text?.theme_text ||
        'Harmonizing Georesources, Geohazard, and Heritage Conservation to Promote Sustainable Development';

    return (
        <ThemeProvider theme={geologicTheme}>
            <CssBaseline />
            <Head title="55TH PIT IAGI - GEOSEA XIX 2026 | International Geological Conference" />

            <Box className="geologic-root geo-topo-grid">
                {/* 0. Initial 5-Column Staggered Geological Strata Opening Curtain */}
                {!prefersReduced && (
                    <Box
                        aria-hidden="true"
                        sx={{
                            position: 'fixed',
                            inset: 0,
                            zIndex: 99980,
                            pointerEvents: 'none',
                            display: 'grid',
                            gridTemplateColumns: 'repeat(5, 1fr)',
                            '@media print': { display: 'none' },
                        }}
                    >
                        {[0, 1, 2, 3, 4].map((col) => (
                            <motion.div
                                key={col}
                                initial={{ y: '0%' }}
                                animate={{ y: '-102%' }}
                                transition={{
                                    duration: 0.72,
                                    delay: 0.05 + col * 0.055,
                                    ease: [0.76, 0, 0.24, 1],
                                }}
                                style={{
                                    height: '100%',
                                    background:
                                        col % 2 === 0
                                            ? 'linear-gradient(180deg, #030d0b 0%, #06211b 100%)'
                                            : 'linear-gradient(180deg, #041310 0%, #082921 100%)',
                                    borderRight: '1px solid rgba(52, 211, 153, 0.14)',
                                    borderBottom:
                                        col === 2
                                            ? '3px solid #fbbf24'
                                            : '2px solid rgba(52, 211, 153, 0.65)',
                                    willChange: 'transform',
                                }}
                            />
                        ))}
                    </Box>
                )}

                {/* 1. Native CSS Scroll-Driven Top Progress Bar */}
                <div className="geo-scroll-progress" aria-hidden="true" />

                {/* 2. Deferred Interactive Three.js 3D Geologic Terrain WebGL Canvas */}
                {terrainReady && (
                    <Suspense fallback={null}>
                        <GeologicTerrainCanvas scrollProgressRef={scrollProgressRef} />
                    </Suspense>
                )}

                {/* 3. Interactive Floating Stratigraphic Depth HUD (Desktop right rail) */}
                <StrataDepthHUD scrollProgress={scrollYProgress} activeStratumIndex={activeStratumIndex} />

                {/* 4. Shrinking Glassmorphic Top Header */}
                <Box
                    component="header"
                    sx={{
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        right: 0,
                        zIndex: 1200,
                        px: { xs: 1.5, md: 3 },
                        pt: scrolled ? 1.2 : 2,
                        transition: 'padding 0.3s ease',
                        pointerEvents: 'none',
                    }}
                >
                    <Container maxWidth="xl" sx={{ pointerEvents: 'auto' }}>
                        <Box
                            className="geo-glass-nav"
                            sx={{
                                px: { xs: 1.8, md: 2.6 },
                                py: scrolled ? 0.9 : 1.25,
                                borderRadius: scrolled ? '999px' : '20px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                gap: 1.5,
                                borderColor: scrolled ? 'rgba(52, 211, 153, 0.34)' : 'rgba(52, 211, 153, 0.18)',
                                boxShadow: scrolled
                                    ? '0 16px 40px rgba(0, 0, 0, 0.65), 0 0 24px rgba(16, 185, 129, 0.14)'
                                    : '0 8px 24px rgba(0, 0, 0, 0.35)',
                                transition: 'all 0.32s cubic-bezier(0.22, 1, 0.36, 1)',
                            }}
                        >
                            {/* Brand */}
                            <Box
                                component="button"
                                type="button"
                                onClick={() => jumpToSection('summit')}
                                sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 1.2,
                                    border: 'none',
                                    background: 'none',
                                    p: 0,
                                    cursor: 'pointer',
                                    textAlign: 'left',
                                }}
                            >
                                <Box
                                    sx={{
                                        width: 38,
                                        height: 38,
                                        borderRadius: '50%',
                                        overflow: 'hidden',
                                        p: 0,
                                        border: '1.5px solid rgba(52, 211, 153, 0.58)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        boxShadow: '0 0 14px rgba(52, 211, 153, 0.4)',
                                    }}
                                >
                                    <Box
                                        component="img"
                                        src="/favicon.webp"
                                        alt="IAGI"
                                        sx={{
                                            width: '100%',
                                            height: '100%',
                                            objectFit: 'cover',
                                            transform: 'scale(1.04)',
                                            display: 'block',
                                        }}
                                    />
                                </Box>
                                <Box>
                                    <Typography className="geologic-display" sx={{ fontWeight: 700, fontSize: { xs: '0.84rem', sm: '0.94rem' }, color: '#ffffff', lineHeight: 1.1 }}>
                                        55ᵀᴴ PIT IAGI • GEOSEA XIX
                                    </Typography>
                                    <Typography className="geologic-mono" sx={{ fontSize: '0.6rem', color: '#34d399', letterSpacing: '0.1em' }}>
                                        YOGYAKARTA 2026
                                    </Typography>
                                </Box>
                            </Box>

                            {/* Desktop Anchor Links */}
                            <Stack direction="row" spacing={0.5} sx={{ display: { xs: 'none', lg: 'flex' }, alignItems: 'center' }}>
                                {NAV_LINKS.map((item) => {
                                    const active = GEOLOGIC_STRATA[activeStratumIndex]?.id === item.id;
                                    return (
                                        <Button
                                            key={item.id}
                                            size="small"
                                            onClick={() => jumpToSection(item.id)}
                                            sx={{
                                                textTransform: 'none',
                                                fontSize: '0.78rem',
                                                fontWeight: active ? 700 : 500,
                                                color: active ? '#34d399' : '#cbd5e1',
                                                px: 1.3,
                                                py: 0.6,
                                                borderRadius: '999px',
                                                bgcolor: active ? 'rgba(16, 185, 129, 0.14)' : 'transparent',
                                                '&:hover': { color: '#ffffff', bgcolor: 'rgba(255,255,255,0.06)' },
                                            }}
                                        >
                                            {item.label}
                                        </Button>
                                    );
                                })}
                            </Stack>

                            {/* Right Actions */}
                            <Stack direction="row" spacing={0.9} alignItems="center">
                                <Button
                                    size="small"
                                    variant="outlined"
                                    startIcon={<ConfirmationNumberRoundedIcon sx={{ fontSize: 15 }} />}
                                    onClick={() => navigateTo('/tickets')}
                                    sx={{
                                        display: { xs: 'none', sm: 'inline-flex' },
                                        borderRadius: '999px',
                                        px: 1.8,
                                        py: 0.65,
                                        textTransform: 'none',
                                        fontWeight: 700,
                                        fontSize: '0.76rem',
                                        color: '#34d399',
                                        borderColor: 'rgba(52, 211, 153, 0.42)',
                                        bgcolor: 'rgba(16, 185, 129, 0.1)',
                                        '&:hover': { borderColor: '#34d399', bgcolor: 'rgba(16, 185, 129, 0.2)' },
                                    }}
                                >
                                    Visitor Pass
                                </Button>

                                <Button
                                    size="small"
                                    onClick={() => navigateTo(auth?.user ? '/dashboard' : '/login')}
                                    sx={{
                                        display: { xs: 'none', md: 'inline-flex' },
                                        borderRadius: '999px',
                                        px: 1.6,
                                        textTransform: 'none',
                                        fontWeight: 700,
                                        fontSize: '0.76rem',
                                        color: '#e2e8f0',
                                        '&:hover': { color: '#34d399' },
                                    }}
                                >
                                    {auth?.user ? 'Dashboard' : 'Sign in'}
                                </Button>

                                <Button
                                    size="small"
                                    variant="contained"
                                    onClick={() => navigateTo('/register')}
                                    sx={{
                                        display: { xs: 'none', sm: 'inline-flex' },
                                        borderRadius: '999px',
                                        px: 2.1,
                                        py: 0.7,
                                        textTransform: 'none',
                                        fontWeight: 800,
                                        fontSize: '0.76rem',
                                        background: 'linear-gradient(135deg, #10b981 0%, #34d399 100%)',
                                        color: '#03120e',
                                        boxShadow: '0 6px 20px rgba(16, 185, 129, 0.35)',
                                        '&:hover': { background: 'linear-gradient(135deg, #34d399 0%, #6ee7b7 100%)' },
                                    }}
                                >
                                    Register
                                </Button>

                                <IconButton
                                    aria-label="Open navigation menu"
                                    onClick={() => setMobileMenuOpen(true)}
                                    sx={{ display: { lg: 'none' }, color: '#f0fdf9' }}
                                >
                                    <MenuRoundedIcon />
                                </IconButton>
                            </Stack>
                        </Box>
                    </Container>
                </Box>

                {/* Mobile Drawer */}
                <Drawer
                    anchor="right"
                    open={mobileMenuOpen}
                    onClose={() => setMobileMenuOpen(false)}
                    PaperProps={{
                        sx: { width: 280, bgcolor: '#051511', borderLeft: '1px solid rgba(52,211,153,0.2)', p: 2.5 },
                    }}
                >
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                        <Typography className="geologic-mono" sx={{ fontSize: '0.72rem', color: '#34d399', fontWeight: 700 }}>
                            STRATA NAVIGATION
                        </Typography>
                        <IconButton onClick={() => setMobileMenuOpen(false)} sx={{ color: '#94b8ad' }}>
                            <CloseRoundedIcon />
                        </IconButton>
                    </Box>
                    <Stack spacing={1} sx={{ mb: 3 }}>
                        {NAV_LINKS.map((item) => (
                            <Button
                                key={item.id}
                                fullWidth
                                onClick={() => jumpToSection(item.id)}
                                sx={{ justifyContent: 'flex-start', textTransform: 'none', color: '#f0fdf9', fontWeight: 600, borderRadius: '10px', px: 1.5 }}
                            >
                                {item.label}
                            </Button>
                        ))}
                    </Stack>
                    <Stack spacing={1.2}>
                        <Button fullWidth variant="contained" onClick={() => navigateTo('/tickets')} startIcon={<ConfirmationNumberRoundedIcon />} sx={{ borderRadius: '12px', bgcolor: '#10b981', color: '#03120e', fontWeight: 800, textTransform: 'none' }}>
                            Visitor Pass
                        </Button>
                        <Button fullWidth variant="outlined" onClick={() => navigateTo(auth?.user ? '/dashboard' : '/login')} startIcon={<LoginRoundedIcon />} sx={{ borderRadius: '12px', borderColor: 'rgba(52,211,153,0.4)', color: '#f0fdf9', fontWeight: 700, textTransform: 'none' }}>
                            {auth?.user ? 'Open Dashboard' : 'Sign in'}
                        </Button>
                        <Button fullWidth variant="outlined" onClick={() => navigateTo('/register')} startIcon={<PersonAddRoundedIcon />} sx={{ borderRadius: '12px', borderColor: 'rgba(251,191,36,0.4)', color: '#fbbf24', fontWeight: 700, textTransform: 'none' }}>
                            Create Account
                        </Button>
                    </Stack>
                </Drawer>

                {/* ====================================================================
                    STRATUM 00 — VOLCANIC SUMMIT HERO (0m DEPTH + 3D TERRAIN PARALLAX)
                    ==================================================================== */}
                <Box
                    id="summit"
                    ref={heroRef}
                    onMouseMove={handleHeroPointerMove}
                    component="section"
                    sx={{
                        position: 'relative',
                        minHeight: '100vh',
                        display: 'flex',
                        alignItems: 'center',
                        pt: { xs: 13, md: 15 },
                        pb: { xs: 8, md: 10 },
                        overflow: 'hidden',
                        zIndex: 2,
                    }}
                >
                    {/* Living Mount Merapi Backdrop: 100% solid real mountain at 0m (zero double-3D ghosting), X-Ray dissolves into 3D LiDAR terrain on scroll */}
                    <motion.div
                        aria-hidden="true"
                        style={{
                            position: 'absolute',
                            inset: '-8% -4% -6% -4%',
                            y: heroBgY,
                            x: mountainPanX,
                            scale: heroBgScale,
                            opacity: heroBgOpacity,
                            zIndex: 0,
                            pointerEvents: 'none',
                            background:
                                'radial-gradient(ellipse 80% 60% at 52% 28%, rgba(16, 68, 54, 0.55) 0%, rgba(5, 22, 18, 0.92) 60%, #030d0b 100%)',
                        }}
                    >
                        <Box
                            component="img"
                            src={heroBgUrl}
                            alt=""
                            fetchPriority="high"
                            decoding="sync"
                            className="geo-mountain-living"
                            sx={{
                                width: '100%',
                                height: '100%',
                                objectFit: 'cover',
                                objectPosition: 'center 28%',
                                opacity: 0.78,
                                filter: 'saturate(0.92) contrast(1.08) brightness(0.78)',
                            }}
                        />

                        {/* Atmospheric Sunlight & Caldera Thermal Glow behind Merapi summit (zero GPU blur filter) */}
                        <Box
                            className="geo-summit-plume"
                            sx={{
                                position: 'absolute',
                                top: '6%',
                                left: '40%',
                                width: '44vw',
                                height: '38vh',
                                borderRadius: '50%',
                                background:
                                    'radial-gradient(ellipse at center, rgba(251, 191, 36, 0.20) 0%, rgba(16, 185, 129, 0.12) 40%, transparent 72%)',
                            }}
                        />

                        {/* Volumetric Drifting Mountain Mist Layers (Soft radial gradients — zero filter blur passes) */}
                        <motion.div
                            style={{
                                position: 'absolute',
                                inset: 0,
                                x: mistPanX,
                                y: mistPanY,
                            }}
                        >
                            <Box
                                className="geo-mist-layer-a"
                                sx={{
                                    position: 'absolute',
                                    top: '14%',
                                    left: '-12%',
                                    right: '-12%',
                                    height: '48%',
                                    background:
                                        'radial-gradient(ellipse 46% 52% at 32% 48%, rgba(209, 250, 229, 0.16) 0%, transparent 72%), radial-gradient(ellipse 42% 46% at 68% 40%, rgba(167, 243, 208, 0.13) 0%, transparent 70%)',
                                }}
                            />
                            <Box
                                className="geo-mist-layer-b"
                                sx={{
                                    position: 'absolute',
                                    bottom: '2%',
                                    left: '-14%',
                                    right: '-14%',
                                    height: '50%',
                                    background:
                                        'radial-gradient(ellipse 52% 48% at 55% 65%, rgba(16, 185, 129, 0.18) 0%, transparent 72%), radial-gradient(ellipse 38% 44% at 22% 72%, rgba(209, 250, 229, 0.12) 0%, transparent 70%)',
                                }}
                            />
                        </motion.div>

                        {/* Deep Obsidian Seam Vignette blending smoothly into the Three.js 3D Stratovolcano below */}
                        <Box
                            sx={{
                                position: 'absolute',
                                inset: 0,
                                background:
                                    'linear-gradient(180deg, rgba(3, 13, 11, 0.56) 0%, rgba(3, 13, 11, 0.24) 38%, rgba(3, 13, 11, 0.72) 80%, #030d0b 100%)',
                            }}
                        />
                    </motion.div>

                    <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 2 }}>
                        <Grid container spacing={{ xs: 4, lg: 5 }} alignItems="center">
                            {/* Left Column: Summit Typography, Theme & CTAs */}
                            <Grid size={{ xs: 12, lg: 7 }}>
                                <motion.div style={{ y: heroContentY, opacity: heroContentOpacity }}>
                                    {/* Live Seismic Coordinates Pill */}
                                    <Box
                                        component={motion.div}
                                        initial={prefersReduced ? false : { opacity: 0, y: 16 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ duration: 0.55 }}
                                        sx={{
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: 1.2,
                                            px: 1.8,
                                            py: 0.7,
                                            borderRadius: '999px',
                                            bgcolor: 'rgba(6, 28, 23, 0.85)',
                                            border: '1px solid rgba(52, 211, 153, 0.32)',
                                            mb: 2.5,
                                            flexWrap: 'wrap',
                                        }}
                                    >
                                        <span className="geo-beacon" />
                                        <Typography className="geologic-mono" sx={{ fontSize: '0.68rem', fontWeight: 700, color: '#34d399', letterSpacing: '0.09em' }}>
                                            ELEVATION +2,910M • MERAPI VOLCANIC ARC
                                        </Typography>
                                        <Typography className="geologic-mono" sx={{ fontSize: '0.66rem', color: '#fbbf24', fontWeight: 700 }}>
                                            • 3–5 NOV 2026
                                        </Typography>
                                    </Box>

                                    {/* Display Heading with Masking Text Animation */}
                                    <Box sx={{ mb: 1.2, textShadow: '0 8px 36px rgba(0,0,0,0.65)' }}>
                                        <MaskedText
                                            component="h1"
                                            trigger="mount"
                                            delay={0.14}
                                            stagger={0.055}
                                            text={titleLine1}
                                            className="geologic-display"
                                            sx={{
                                                fontSize: { xs: '2.35rem', sm: '3.25rem', md: '3.85rem' },
                                                fontWeight: 700,
                                                lineHeight: 1.06,
                                                color: '#ffffff',
                                                m: 0,
                                            }}
                                        />
                                    </Box>

                                    <Box sx={{ mb: 2.5 }}>
                                        <MaskedText
                                            component="div"
                                            trigger="mount"
                                            delay={0.38}
                                            stagger={0.05}
                                            gradient
                                            text={titleLine2}
                                            className="geologic-display"
                                            sx={{
                                                fontSize: { xs: '1.25rem', sm: '1.6rem', md: '1.9rem' },
                                                fontWeight: 700,
                                            }}
                                        />
                                    </Box>

                                    {/* Theme Callout Quote with Horizontal Clip-Path Wipe Mask */}
                                    <ClipWipeReveal
                                        trigger="mount"
                                        delay={0.48}
                                        sx={{
                                            pl: 2.2,
                                            borderLeft: '3px solid #f59e0b',
                                            mb: 3.5,
                                            maxWidth: 600,
                                        }}
                                    >
                                        <Typography className="geologic-mono" sx={{ fontSize: '0.64rem', color: '#fbbf24', letterSpacing: '0.12em', mb: 0.4 }}>
                                            CONFERENCE THEME
                                        </Typography>
                                        <Typography sx={{ fontSize: { xs: '0.94rem', md: '1.05rem' }, color: '#d1fae5', lineHeight: 1.6 }}>
                                            &ldquo;{themeText}&rdquo;
                                        </Typography>
                                    </ClipWipeReveal>

                                    {/* Live Countdown Matrix (or Official Edition Telemetry once event has concluded) */}
                                    <Box
                                        component={motion.div}
                                        initial={prefersReduced ? false : { opacity: 0, y: 18 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ duration: 0.65, delay: 0.3 }}
                                        sx={{ mb: 3.8 }}
                                    >
                                        <Stack direction="row" spacing={1.2} flexWrap="wrap" sx={{ gap: 1.2 }}>
                                            {(countdown.isLive
                                                ? [
                                                      { val: '1,338+', unit: 'DELEGATES', accent: '#34d399' },
                                                      { val: '224+', unit: 'PAPERS', accent: '#2dd4bf' },
                                                      { val: '6', unit: 'AFGEO NATIONS', accent: '#fbbf24' },
                                                      { val: '3–5 NOV', unit: 'YOGYAKARTA', accent: '#10b981' },
                                                  ]
                                                : [
                                                      { val: String(countdown.days).padStart(2, '0'), unit: 'DAYS', accent: '#34d399' },
                                                      { val: String(countdown.hours).padStart(2, '0'), unit: 'HOURS', accent: '#34d399' },
                                                      { val: String(countdown.mins).padStart(2, '0'), unit: 'MINS', accent: '#34d399' },
                                                      { val: String(countdown.secs).padStart(2, '0'), unit: 'SECS', accent: '#34d399' },
                                                  ]
                                            ).map((slot) => (
                                                <Box
                                                    key={slot.unit}
                                                    className="geo-glass"
                                                    sx={{
                                                        minWidth: { xs: 72, sm: 92 },
                                                        py: 1.1,
                                                        px: 1.5,
                                                        borderRadius: '14px',
                                                        textAlign: 'center',
                                                        borderColor: 'rgba(52, 211, 153, 0.28)',
                                                    }}
                                                >
                                                    <Typography
                                                        className="geologic-mono"
                                                        sx={{ fontSize: { xs: '1.12rem', sm: '1.35rem' }, fontWeight: 700, color: '#ffffff', lineHeight: 1.1, fontVariantNumeric: 'tabular-nums' }}
                                                    >
                                                        {slot.val}
                                                    </Typography>
                                                    <Typography className="geologic-mono" sx={{ fontSize: '0.56rem', color: slot.accent, letterSpacing: '0.09em', mt: 0.35 }}>
                                                        {slot.unit}
                                                    </Typography>
                                                </Box>
                                            ))}
                                        </Stack>
                                    </Box>

                                    {/* Dual Hero CTAs */}
                                    <Stack
                                        component={motion.div}
                                        initial={prefersReduced ? false : { opacity: 0, y: 18 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ duration: 0.65, delay: 0.36 }}
                                        direction={{ xs: 'column', sm: 'row' }}
                                        spacing={1.5}
                                    >
                                        <Button
                                            size="large"
                                            variant="contained"
                                            onClick={() => navigateTo('/tickets')}
                                            startIcon={<ConfirmationNumberRoundedIcon />}
                                            sx={{
                                                borderRadius: '14px',
                                                px: 3.2,
                                                py: 1.45,
                                                textTransform: 'none',
                                                fontWeight: 800,
                                                fontSize: '0.94rem',
                                                background: 'linear-gradient(135deg, #10b981 0%, #34d399 100%)',
                                                color: '#03120e',
                                                boxShadow: '0 12px 34px rgba(16, 185, 129, 0.38)',
                                                '&:hover': {
                                                    background: 'linear-gradient(135deg, #34d399 0%, #6ee7b7 100%)',
                                                    transform: 'translateY(-1px)',
                                                },
                                                transition: 'all 0.2s ease',
                                            }}
                                        >
                                            Get Visitor Pass &amp; E-Ticket
                                        </Button>
                                        <Button
                                            size="large"
                                            variant="outlined"
                                            onClick={() => navigateTo(auth?.user ? '/dashboard' : '/login')}
                                            startIcon={<LoginRoundedIcon />}
                                            sx={{
                                                borderRadius: '14px',
                                                px: 3,
                                                py: 1.45,
                                                textTransform: 'none',
                                                fontWeight: 700,
                                                fontSize: '0.92rem',
                                                color: '#f0fdf9',
                                                borderColor: 'rgba(251, 191, 36, 0.45)',
                                                bgcolor: 'rgba(251, 191, 36, 0.08)',
                                                backdropFilter: 'blur(10px)',
                                                '&:hover': {
                                                    borderColor: '#fbbf24',
                                                    bgcolor: 'rgba(251, 191, 36, 0.16)',
                                                },
                                            }}
                                        >
                                            {auth?.user ? 'Open My Dashboard' : 'Author & Delegate Login'}
                                        </Button>
                                    </Stack>
                                </motion.div>
                            </Grid>

                            {/* Right Column: Interactive 3D Tilt Summit Telemetry Card */}
                            <Grid size={{ xs: 12, lg: 5 }}>
                                <motion.div style={{ y: heroCardY }}>
                                    <TiltCard3D maxTilt={6}>
                                        <SpotlightCard
                                            spotlightColor="rgba(52, 211, 153, 0.24)"
                                            borderGlow="rgba(52, 211, 153, 0.5)"
                                            sx={{ p: { xs: 2.6, md: 3.2 } }}
                                        >
                                            {/* Official Emblem Header */}
                                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2.4 }}>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                                    <Box
                                                        sx={{
                                                            width: 58,
                                                            height: 58,
                                                            borderRadius: '16px',
                                                            bgcolor: '#ffffff',
                                                            p: 0.7,
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center',
                                                            boxShadow: '0 8px 24px rgba(16, 185, 129, 0.32)',
                                                        }}
                                                    >
                                                        <Box component="img" src={heroLogoUrl} alt="IAGI Official Emblem" sx={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                                                    </Box>
                                                    <Box>
                                                        <Typography className="geologic-mono" sx={{ fontSize: '0.62rem', color: '#34d399', fontWeight: 700, letterSpacing: '0.09em' }}>
                                                            OFFICIAL PORTAL
                                                        </Typography>
                                                        <Typography className="geologic-display" sx={{ fontWeight: 700, fontSize: '1.05rem', color: '#ffffff' }}>
                                                            IAGI &amp; GEOSEA XIX
                                                        </Typography>
                                                    </Box>
                                                </Box>
                                                <Chip
                                                    size="small"
                                                    icon={<LayersRoundedIcon sx={{ fontSize: 13, color: '#fbbf24 !important' }} />}
                                                    label="3D STRATA"
                                                    className="geologic-mono"
                                                    sx={{
                                                        bgcolor: 'rgba(251, 191, 36, 0.14)',
                                                        color: '#fbbf24',
                                                        border: '1px solid rgba(251, 191, 36, 0.35)',
                                                        fontWeight: 700,
                                                        fontSize: '0.62rem',
                                                    }}
                                                />
                                            </Box>

                                            {/* Venue & Date Metadata */}
                                            <Stack spacing={1.2} sx={{ mb: 2.5 }}>
                                                <Box sx={{ p: 1.4, borderRadius: '12px', bgcolor: 'rgba(255,255,255,0.035)', border: '1px solid rgba(52,211,153,0.14)', display: 'flex', alignItems: 'center', gap: 1.2 }}>
                                                    <CalendarMonthRoundedIcon sx={{ color: '#34d399', fontSize: 19 }} />
                                                    <Box>
                                                        <Typography className="geologic-mono" sx={{ fontSize: '0.6rem', color: '#94b8ad' }}>CONVENTION DATES</Typography>
                                                        <Typography sx={{ fontSize: '0.86rem', fontWeight: 700, color: '#ffffff' }}>3 – 5 November 2026 (Pre-Event: 2 Nov)</Typography>
                                                    </Box>
                                                </Box>
                                                <Box sx={{ p: 1.4, borderRadius: '12px', bgcolor: 'rgba(255,255,255,0.035)', border: '1px solid rgba(52,211,153,0.14)', display: 'flex', alignItems: 'center', gap: 1.2 }}>
                                                    <PlaceRoundedIcon sx={{ color: '#fbbf24', fontSize: 19 }} />
                                                    <Box>
                                                        <Typography className="geologic-mono" sx={{ fontSize: '0.6rem', color: '#94b8ad' }}>OFFICIAL VENUE • 07°46&apos;55&quot;S 110°24&apos;11&quot;E</Typography>
                                                        <Typography sx={{ fontSize: '0.86rem', fontWeight: 700, color: '#ffffff' }}>Royal Ambarrukmo Yogyakarta, Indonesia</Typography>
                                                    </Box>
                                                </Box>
                                            </Stack>

                                            {/* Quick-Access Conference Portal Modules */}
                                            <Typography className="geologic-mono" sx={{ fontSize: '0.62rem', color: '#94b8ad', letterSpacing: '0.1em', mb: 1.1 }}>
                                                QUICK PORTAL ACCESS
                                            </Typography>
                                            <Grid container spacing={1}>
                                                {[
                                                    { label: 'Individual Pass', path: '/tickets', icon: <ConfirmationNumberRoundedIcon sx={{ fontSize: 15 }} />, color: '#34d399' },
                                                    { label: 'Group Tickets', path: '/tickets/group', icon: <QrCode2RoundedIcon sx={{ fontSize: 15 }} />, color: '#2dd4bf' },
                                                    { label: 'Event Gallery', path: '#documentation', icon: <InsightsRoundedIcon sx={{ fontSize: 15 }} />, color: '#fbbf24' },
                                                    { label: auth?.user ? 'My Dashboard' : 'Author Portal', path: auth?.user ? '/dashboard' : '/login', icon: <AutoAwesomeRoundedIcon sx={{ fontSize: 15 }} />, color: '#a78bfa' },
                                                ].map((mod) => (
                                                    <Grid size={{ xs: 6 }} key={mod.path}>
                                                        <Button
                                                            fullWidth
                                                            size="small"
                                                            onClick={() => navigateTo(mod.path)}
                                                            startIcon={mod.icon}
                                                            sx={{
                                                                justifyContent: 'flex-start',
                                                                px: 1.4,
                                                                py: 0.9,
                                                                borderRadius: '10px',
                                                                textTransform: 'none',
                                                                fontWeight: 700,
                                                                fontSize: '0.74rem',
                                                                color: '#f0fdf9',
                                                                bgcolor: 'rgba(255,255,255,0.04)',
                                                                border: `1px solid ${mod.color}38`,
                                                                '& .MuiButton-startIcon': { color: mod.color },
                                                                '&:hover': { bgcolor: `${mod.color}1a`, borderColor: mod.color },
                                                            }}
                                                        >
                                                            {mod.label}
                                                        </Button>
                                                    </Grid>
                                                ))}
                                            </Grid>
                                        </SpotlightCard>
                                    </TiltCard3D>
                                </motion.div>
                            </Grid>
                        </Grid>

                        {/* Scroll Prompt: Descend Into Strata */}
                        <Box sx={{ textAlign: 'center', mt: { xs: 6, md: 8 } }}>
                            <Box
                                component="button"
                                type="button"
                                onClick={() => jumpToSection('afgeo')}
                                sx={{
                                    border: 'none',
                                    background: 'none',
                                    cursor: 'pointer',
                                    display: 'inline-flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    gap: 0.4,
                                    color: '#94b8ad',
                                    '&:hover': { color: '#34d399' },
                                }}
                            >
                                <Typography className="geologic-mono" sx={{ fontSize: '0.64rem', letterSpacing: '0.16em' }}>
                                    SCROLL TO DESCEND INTO GEOLOGICAL STRATA
                                </Typography>
                                <motion.div
                                    animate={prefersReduced ? {} : { y: [0, 6, 0] }}
                                    transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                                >
                                    <KeyboardArrowDownRoundedIcon sx={{ fontSize: 26, color: '#34d399' }} />
                                </motion.div>
                            </Box>
                        </Box>
                    </Container>
                </Box>

                {/* ====================================================================
                    SUBSURFACE GEOLOGICAL STRATA (01 -> 07) + SHOWPIECE MOTION
                    ==================================================================== */}
                <StrataDivider />
                <ScrollMaskManifesto />

                <StrataDivider flip />
                <AfgeoNetworkStratum settings={settings} />

                <StrataDivider />
                <CorePillarsStratum settings={settings} />

                <ZoomParallaxExpedition />

                <StrataDivider warm />
                <ChronostratigraphicTimeline settings={settings} />

                <StrataDivider flip warm />
                <SpeakersFaultStratum settings={settings} />

                <StrataDivider />
                <ExpeditionScheduleStratum settings={settings} />

                <StrataDivider warm />
                <GeologicDocumentationSection />

                <StrataDivider flip />
                <ResourcesAndSponsorsStratum settings={settings} />

                <StrataDivider warm />
                <BasecampAndFaqStratum settings={settings} />
            </Box>
        </ThemeProvider>
    );
}
