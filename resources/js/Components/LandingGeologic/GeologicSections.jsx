import React, { useState, useRef, useMemo, useEffect } from 'react';
import { motion, AnimatePresence, useScroll, useTransform, useReducedMotion } from 'motion/react';
import {
    Box,
    Container,
    Typography,
    Grid,
    Chip,
    Button,
    Stack,
    Avatar,
    Dialog,
    DialogContent,
    IconButton,
    Collapse,
} from '@mui/material';
import DownloadRoundedIcon from '@mui/icons-material/DownloadRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import PublicRoundedIcon from '@mui/icons-material/PublicRounded';
import TerrainRoundedIcon from '@mui/icons-material/TerrainRounded';
import WhatshotRoundedIcon from '@mui/icons-material/WhatshotRounded';
import LandscapeRoundedIcon from '@mui/icons-material/LandscapeRounded';
import CalendarMonthRoundedIcon from '@mui/icons-material/CalendarMonthRounded';
import AccessTimeRoundedIcon from '@mui/icons-material/AccessTimeRounded';
import PlaceRoundedIcon from '@mui/icons-material/PlaceRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded';
import PictureAsPdfRoundedIcon from '@mui/icons-material/PictureAsPdfRounded';
import ConfirmationNumberRoundedIcon from '@mui/icons-material/ConfirmationNumberRounded';
import VerifiedRoundedIcon from '@mui/icons-material/VerifiedRounded';
import EmailRoundedIcon from '@mui/icons-material/EmailRounded';
import PhoneRoundedIcon from '@mui/icons-material/PhoneRounded';
import OpenInNewRoundedIcon from '@mui/icons-material/OpenInNewRounded';
import GroupsRoundedIcon from '@mui/icons-material/GroupsRounded';

import { router } from '@inertiajs/react';
import { SCHEDULE_DAYS } from '../Landing/ProgramSchedule';
import { DEFAULT_SPONSORS } from '../../constants/sponsors';

const navigateTo = (href) => {
    if (!href) return;
    if (/^(https?:|mailto:|tel:)/i.test(href)) {
        window.open(href, '_blank', 'noopener,noreferrer');
        return;
    }
    router.visit(href);
};
import {
    SpotlightCard,
    DepthReveal,
    SectionStratumBadge,
    StrataDivider,
    TiltCard3D,
    MaskedText,
    ClipWipeReveal,
    ParallaxImageFrame,
} from './GeologicPrimitives';

const CORE_PILLARS = [
    {
        id: 'georesources',
        code: 'STRATUM I • -650m',
        title: 'Georesources & Energy Transition',
        tagline: 'Unlocking low-carbon basins, geothermal reservoirs, and critical minerals across ASEAN.',
        accent: '#10b981',
        accentGlow: 'rgba(16, 185, 129, 0.22)',
        icon: <WhatshotRoundedIcon />,
        tracks: [
            'Oil, Gas & Frontier Basin Exploration',
            'Geothermal Systems & Clean Energy',
            'Critical Minerals & Rare Earth Elements',
            'Carbon Capture, Utilization & Storage (CCUS)',
        ],
        metric: '130+ Technical Papers',
        depthRange: '0.5 km – 3.5 km Reservoir Zone',
    },
    {
        id: 'geohazard',
        code: 'STRATUM II • -1,150m',
        title: 'Geohazard & Tectonic Resilience',
        tagline: 'Advancing volcano monitoring, seismic risk modeling, and early-warning mitigation around the Ring of Fire.',
        accent: '#f59e0b',
        accentGlow: 'rgba(245, 158, 11, 0.22)',
        icon: <TerrainRoundedIcon />,
        tracks: [
            'Active Volcanology & Mount Merapi Dynamics',
            'Active Faults, Seismotectonics & Tsunami Risk',
            'Engineering Geology & Landslide Mitigation',
            'Hydrogeology & Urban Subsidence Monitoring',
        ],
        metric: '58+ Mitigation Studies',
        depthRange: 'Subduction & Active Fault Zone',
    },
    {
        id: 'heritage',
        code: 'STRATUM III • -1,480m',
        title: 'Geological Heritage & Geoparks',
        tagline: 'Sustaining UNESCO Global Geoparks, karst conservation, and geo-education for future generations.',
        accent: '#2dd4bf',
        accentGlow: 'rgba(45, 212, 191, 0.22)',
        icon: <LandscapeRoundedIcon />,
        tracks: [
            'Gunung Sewu & Regional UNESCO Geoparks',
            'Geo-conservation & Sustainable Geotourism',
            'Paleontology, Stratigraphy & Geo-history',
            'Community-Based Earth Science Education',
        ],
        metric: '36+ Heritage Tracks',
        depthRange: 'Holocene Karst & Cultural Crust',
    },
];

const FAQ_ITEMS = [
    {
        q: 'How do I register for 55th PIT IAGI - GEOSEA XIX 2026?',
        a: 'Click "Visitor Pass" to register as an Individual or Corporate Group with instant digital QR E-Ticket & Official Receipt, or create an Author Account via "Register" to submit scientific abstracts and manuscripts.',
    },
    {
        q: 'Can companies register multiple delegates across mixed ticket categories?',
        a: 'Yes! Use our Mixed-Category Group Registration portal (/tickets/group) to register Professional Members, Non-Members, Expatriates, and Students under one consolidated corporate invoice and receipt.',
    },
    {
        q: 'What presentation formats are accepted in the scientific program?',
        a: 'Both Oral Presentations and Poster Presentations are evaluated through blind peer-review and scored onsite by our Scientific Jury panel for Best Oral and Best Poster awards.',
    },
    {
        q: 'Where is the official conference venue and when does it take place?',
        a: 'The main convention takes place on 3–5 November 2026 at Royal Ambarrukmo Yogyakarta, preceded by the GOBAR IAGI Golf Tournament and Ice Breaking Night on 2 November 2026.',
    },
    {
        q: 'How can I verify my E-Ticket or download my Official Receipt?',
        a: 'Open the Ticket Portal and use "Check Status / Find Ticket" with your email, ticket code, or payment code to retrieve your live QR Badge and printable Official Receipt anytime.',
    },
];

const AFGEO_META = {
    IAGI: { code: '01 // ID', full: 'Ikatan Ahli Geologi Indonesia', coord: '06.2°S • 106.8°E', host: true },
    GSM: { code: '02 // MY', full: 'Geological Society of Malaysia', coord: '03.1°N • 101.7°E', needsLightDisc: true },
    GST: { code: '03 // TH', full: 'Geological Society of Thailand', coord: '13.7°N • 100.5°E' },
    GSP: { code: '04 // PH', full: 'Geological Society of the Philippines', coord: '14.6°N • 121.0°E' },
    GSV: { code: '05 // VN', full: 'Vietnam Union of Geological Sciences', coord: '21.0°N • 105.8°E' },
    GSC: { code: '06 // MM', full: 'Myanmar Geosciences Society', coord: '16.8°N • 96.2°E', ovalRatio: true },
};

const AFGEO_TRIMMED_VARIANTS = {
    'afgeo_1770420198_0.png': '/images/geologic/crests/afgeo_1770420198_0.png',
    'afgeo_1770420369_1.png': '/images/geologic/crests/afgeo_1770420369_1.png',
    'afgeo_1770420391_2.png': '/images/geologic/crests/afgeo_1770420391_2.png',
    'afgeo_1770420422_3.png': '/images/geologic/crests/afgeo_1770420422_3.png',
    'afgeo_1770420440_4.png': '/images/geologic/crests/afgeo_1770420440_4.png',
    'afgeo_1770420549_5.png': '/images/geologic/crests/afgeo_1770420549_5.png',
};

const COHOST_DARK_VARIANTS = {
    'hero_logo_secondary_1770233024_0.png': {
        src: '/images/geologic/crests/hero_logo_secondary_1770233024_0.png',
        label: 'FOSI — Indonesian Sedimentologists Forum',
        height: { xs: 42, sm: 48, md: 52 },
    },
    'hero_logo_secondary_1770233042_1.png': {
        src: '/images/geologic/crests/hero_logo_secondary_1770233042_1.png',
        label: 'MAGI-IGS — Indonesian Geotourism Society',
        height: { xs: 50, sm: 58, md: 64 },
    },
    'hero_logo_secondary_1770233049_2.png': {
        src: '/images/geologic/crests/hero_logo_secondary_1770233049_2.png',
        label: 'MGEI — Masyarakat Geologi Ekonomi Indonesia',
        height: { xs: 50, sm: 58, md: 64 },
    },
    'hero_logo_secondary_1770233059_3.png': {
        src: '/images/geologic/crests/hero_logo_secondary_1770233059_3.png',
        label: 'FGMI — Forum Geosaintis Muda Indonesia',
        height: { xs: 50, sm: 58, md: 64 },
    },
    'hero_logo_secondary_1770233066_4.png': {
        src: '/images/geologic/crests/cohost_4_ispg.png',
        label: 'ISPG — Indonesian Society of Petroleum Geologists',
        height: { xs: 62, sm: 70, md: 76 },
    },
    'hero_logo_secondary_1770233084_5.png': {
        src: '/images/geologic/crests/hero_logo_secondary_1770233084_5.png',
        label: 'MGTI — Masyarakat Geologi Teknik Indonesia',
        height: { xs: 50, sm: 58, md: 64 },
    },
    'hero_logo_secondary_1770233090_6.png': {
        src: '/images/geologic/crests/hero_logo_secondary_1770233090_6.png',
        label: 'MAGETI — Masyarakat Geologi Tata Lingkungan Indonesia',
        height: { xs: 50, sm: 58, md: 64 },
    },
    'hero_logo_secondary_1770233098_7.png': {
        src: '/images/geologic/crests/cohost_7_pengda.png',
        label: 'IAGI Pengurus Daerah dan Komisariat',
        height: { xs: 66, sm: 74, md: 82 },
    },
    'hero_logo_secondary_1770233103_8.png': {
        src: '/images/geologic/crests/cohost_8_smiagi.png',
        label: 'SM-IAGI — Student Member IAGI',
        height: { xs: 62, sm: 70, md: 78 },
    },
    'hero_logo_secondary_1770233109_9.png': {
        src: '/images/geologic/crests/cohost_9_mgeisc.png',
        label: 'MGEI-SC — Student Chapter MGEI',
        height: { xs: 62, sm: 70, md: 78 },
    },
};

/* ============================================================================
   STRATUM 01 — AFGEO REGIONAL TECTONIC NETWORK & METRICS
   ============================================================================ */
export function AfgeoNetworkStratum({ settings }) {
    const members = settings?.afgeo_members || [];
    const coHosts = settings?.hero_logos_secondary || [];
    const metrics = [
        { value: '1,338+', label: 'Registered Delegates', sub: 'Onsite & International', accent: '#34d399' },
        { value: '224+', label: 'Scientific Papers', sub: 'Oral & Poster Tracks', accent: '#2dd4bf' },
        { value: '6 Nations', label: 'AFGEO Federation', sub: 'ASEAN Geoscience Network', accent: '#fbbf24' },
        { value: '33+', label: 'Industry Partners', sub: 'Energy, Mining & Gov', accent: '#10b981' },
    ];

    return (
        <Box id="afgeo" component="section" sx={{ position: 'relative', zIndex: 2, py: { xs: 8, md: 12 } }}>
            <Container maxWidth="lg">
                {/* Executive Metrics Strip */}
                <DepthReveal>
                    <Grid container spacing={2} sx={{ mb: { xs: 7, md: 9 } }}>
                        {metrics.map((m, idx) => (
                            <Grid size={{ xs: 6, md: 3 }} key={m.label}>
                                <SpotlightCard
                                    spotlightColor={`${m.accent}24`}
                                    borderGlow={`${m.accent}66`}
                                    sx={{ p: { xs: 2.2, md: 2.8 }, textAlign: 'left', height: '100%' }}
                                >
                                    <Typography
                                        className="geologic-mono"
                                        sx={{ fontSize: '0.64rem', color: 'rgba(148,184,173,0.75)', letterSpacing: '0.1em', mb: 0.6 }}
                                    >
                                        0{idx + 1} // TELEMETRY
                                    </Typography>
                                    <Typography
                                        className="geologic-display"
                                        sx={{
                                            fontSize: { xs: '1.65rem', md: '2.25rem' },
                                            fontWeight: 700,
                                            color: m.accent,
                                            lineHeight: 1.1,
                                            mb: 0.5,
                                        }}
                                    >
                                        {m.value}
                                    </Typography>
                                    <Typography sx={{ fontWeight: 700, fontSize: '0.88rem', color: '#f0fdf9' }}>
                                        {m.label}
                                    </Typography>
                                    <Typography sx={{ fontSize: '0.74rem', color: '#94b8ad' }}>{m.sub}</Typography>
                                </SpotlightCard>
                            </Grid>
                        ))}
                    </Grid>
                </DepthReveal>

                {/* AFGEO Section Header */}
                <DepthReveal sx={{ textAlign: 'center', mb: 5 }}>
                    <SectionStratumBadge depthLabel="DEPTH -180M" stratumName="AFGEO TECTONIC PLATE" accent="#2dd4bf" />
                    <Box sx={{ display: 'flex', justifyContent: 'center', mb: 1.5 }}>
                        <MaskedText
                            component="h2"
                            className="geologic-display"
                            text={settings?.afgeo_text?.title || 'AFGEO Member Federation'}
                            sx={{
                                fontSize: { xs: '2rem', md: '3rem' },
                                fontWeight: 700,
                                color: '#ffffff',
                                justifyContent: 'center',
                                m: 0,
                            }}
                        />
                    </Box>
                    <Typography sx={{ color: '#94b8ad', maxWidth: 640, mx: 'auto', fontSize: { xs: '0.94rem', md: '1.05rem' } }}>
                        {settings?.afgeo_text?.subtitle ||
                            'Association of Federation of Geoscientists of East and Southeast Asia — uniting national geological societies across one tectonic region.'}
                    </Typography>
                </DepthReveal>

                {/* 6 AFGEO Member Architectural Crest Cards (Circular Luminous Medallions, Zero Square White Stickers) */}
                <Grid container spacing={2.2}>
                    {members.map((member, idx) => {
                        const meta = AFGEO_META[member.name] || {
                            code: `0${idx + 1} // ASEAN`,
                            full: `${member.country} Geological Society`,
                            coord: 'ASEAN ARC',
                        };
                        const isHost = Boolean(meta.host);
                        const accent = isHost ? '#fbbf24' : '#34d399';

                        return (
                            <Grid size={{ xs: 12, sm: 6, md: 4 }} key={member.name || idx}>
                                <DepthReveal delay={idx * 0.05} sx={{ height: '100%' }}>
                                    <SpotlightCard
                                        spotlightColor={isHost ? 'rgba(251, 191, 36, 0.22)' : 'rgba(52, 211, 153, 0.18)'}
                                        borderGlow={isHost ? 'rgba(251, 191, 36, 0.58)' : 'rgba(45, 212, 191, 0.45)'}
                                        sx={{
                                            p: 2.5,
                                            height: '100%',
                                            background: isHost
                                                ? 'linear-gradient(155deg, rgba(35, 25, 9, 0.78) 0%, rgba(6, 22, 18, 0.9) 100%)'
                                                : undefined,
                                        }}
                                    >
                                        {/* Top Telemetry Row */}
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                                            <Typography className="geologic-mono" sx={{ fontSize: '0.62rem', fontWeight: 700, color: accent, letterSpacing: '0.1em' }}>
                                                {meta.code}
                                            </Typography>
                                            {isHost ? (
                                                <Chip
                                                    size="small"
                                                    label="HOST NATION"
                                                    className="geologic-mono"
                                                    sx={{
                                                        height: 20,
                                                        fontSize: '0.58rem',
                                                        fontWeight: 800,
                                                        bgcolor: 'rgba(251, 191, 36, 0.16)',
                                                        color: '#fbbf24',
                                                        border: '1px solid rgba(251, 191, 36, 0.4)',
                                                    }}
                                                />
                                            ) : (
                                                <Typography className="geologic-mono" sx={{ fontSize: '0.58rem', color: 'rgba(148, 184, 173, 0.62)' }}>
                                                    {meta.coord}
                                                </Typography>
                                            )}
                                        </Box>

                                        {/* Crest Medallion + Identity (Zero Inner Dead Space, Edge-to-Edge Fit) */}
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                            <Box
                                                sx={{
                                                    width: 68,
                                                    height: 68,
                                                    flexShrink: 0,
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                }}
                                            >
                                                <Box
                                                    sx={{
                                                        width: meta.ovalRatio ? 57 : 68,
                                                        height: 68,
                                                        borderRadius: '50%',
                                                        overflow: 'hidden',
                                                        p: meta.needsLightDisc ? '1.5px' : 0,
                                                        bgcolor: meta.needsLightDisc ? '#ffffff' : 'transparent',
                                                        border: `2px solid ${isHost ? 'rgba(251, 191, 36, 0.72)' : 'rgba(52, 211, 153, 0.52)'}`,
                                                        boxShadow: `0 10px 26px rgba(0, 0, 0, 0.48), 0 0 22px ${accent}26`,
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                    }}
                                                >
                                                    <Box
                                                        component="img"
                                                        src={AFGEO_TRIMMED_VARIANTS[(member.logo || '').split('/').pop()] || member.logo}
                                                        alt={`${member.name} - ${member.country}`}
                                                        loading="lazy"
                                                        sx={{
                                                            width: '100%',
                                                            height: '100%',
                                                            objectFit: meta.needsLightDisc ? 'contain' : 'cover',
                                                            transform: meta.needsLightDisc ? 'scale(1.01)' : 'scale(1.025)',
                                                            display: 'block',
                                                        }}
                                                    />
                                                </Box>
                                            </Box>

                                            <Box sx={{ minWidth: 0 }}>
                                                <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1, mb: 0.35 }}>
                                                    <Typography className="geologic-display" sx={{ fontWeight: 700, fontSize: '1.22rem', color: '#ffffff', lineHeight: 1.1 }}>
                                                        {member.name}
                                                    </Typography>
                                                    <Typography className="geologic-mono" sx={{ fontSize: '0.68rem', fontWeight: 700, color: accent }}>
                                                        {member.country}
                                                    </Typography>
                                                </Box>
                                                <Typography sx={{ fontSize: '0.76rem', color: '#94b8ad', lineHeight: 1.4 }}>
                                                    {meta.full}
                                                </Typography>
                                            </Box>
                                        </Box>
                                    </SpotlightCard>
                                </DepthReveal>
                            </Grid>
                        );
                    })}
                </Grid>

                {/* Co-Host & Institutional Emblems Architectural Strip */}
                {coHosts.length > 0 && (
                    <DepthReveal delay={0.12} sx={{ mt: 5 }}>
                        <Box
                            className="geo-glass"
                            sx={{
                                px: { xs: 2.2, md: 3.5 },
                                py: { xs: 2.5, md: 3 },
                                borderRadius: '22px',
                                background: 'linear-gradient(135deg, rgba(7, 26, 22, 0.88) 0%, rgba(4, 15, 13, 0.92) 100%)',
                                border: '1px solid rgba(52, 211, 153, 0.2)',
                            }}
                        >
                            <Box
                                sx={{
                                    display: 'flex',
                                    flexDirection: { xs: 'column', sm: 'row' },
                                    alignItems: { xs: 'flex-start', sm: 'center' },
                                    justifyContent: 'space-between',
                                    gap: 1,
                                    pb: 2.2,
                                    mb: 2.5,
                                    borderBottom: '1px solid rgba(52, 211, 153, 0.14)',
                                }}
                            >
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2 }}>
                                    <PublicRoundedIcon sx={{ fontSize: 18, color: '#34d399' }} />
                                    <Typography
                                        className="geologic-mono"
                                        sx={{ fontSize: '0.68rem', fontWeight: 700, color: '#e2e8f0', letterSpacing: '0.13em' }}
                                    >
                                        HOSTED &amp; SUPPORTED BY NATIONAL GEOSCIENCE BODIES
                                    </Typography>
                                </Box>
                                <Typography className="geologic-mono" sx={{ fontSize: '0.64rem', color: '#34d399', fontWeight: 700 }}>
                                    {coHosts.length} AFFILIATED ORGANIZATIONS
                                </Typography>
                            </Box>

                            <Box
                                sx={{
                                    display: 'grid',
                                    gridTemplateColumns: { xs: 'repeat(5, 1fr)', md: 'repeat(10, 1fr)' },
                                    gap: { xs: 1.5, md: 1.8 },
                                    alignItems: 'center',
                                    justifyItems: 'center',
                                }}
                            >
                                {coHosts.map((logo, i) => {
                                    const filename = logo.filename || (logo.url ? logo.url.split('/').pop() : '');
                                    const variant = COHOST_DARK_VARIANTS[filename] || {};
                                    const imgSrc = variant.src || logo.url;
                                    const imgHeight = variant.height || { xs: 50, sm: 58, md: 64 };
                                    return (
                                        <Box
                                            key={filename || i}
                                            component={motion.div}
                                            whileHover={{ y: -4, scale: 1.1 }}
                                            transition={{ type: 'spring', stiffness: 320, damping: 20 }}
                                            title={variant.label || `National Geoscience Institution ${i + 1}`}
                                            sx={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                width: '100%',
                                                minHeight: { xs: 68, sm: 76, md: 84 },
                                                cursor: 'default',
                                                filter: 'drop-shadow(0 8px 16px rgba(0, 0, 0, 0.52))',
                                                transition: 'filter 0.25s ease',
                                                '&:hover': {
                                                    filter: 'drop-shadow(0 10px 22px rgba(52, 211, 153, 0.36))',
                                                },
                                            }}
                                        >
                                            <Box
                                                component="img"
                                                src={imgSrc}
                                                alt={variant.label || `National Geoscience Institution ${i + 1}`}
                                                loading="lazy"
                                                sx={{
                                                    height: imgHeight,
                                                    width: 'auto',
                                                    maxWidth: '100%',
                                                    objectFit: 'contain',
                                                    display: 'block',
                                                }}
                                            />
                                        </Box>
                                    );
                                })}
                            </Box>
                        </Box>
                    </DepthReveal>
                )}
            </Container>
        </Box>
    );
}

/* ============================================================================
   STRATUM 02 — INTERACTIVE CORE LITHOSPHERE PILLARS & STRATIGRAPHIC INSPECTOR
   ============================================================================ */
export function CorePillarsStratum({ settings }) {
    const [activeIdx, setActiveIdx] = useState(0);
    const active = CORE_PILLARS[activeIdx];

    return (
        <Box id="pillars" component="section" className="geo-section-lazy" sx={{ position: 'relative', zIndex: 2, py: { xs: 8, md: 12 } }}>
            <Container maxWidth="lg">
                <DepthReveal sx={{ mb: 5 }}>
                    <SectionStratumBadge depthLabel="DEPTH -900M" stratumName="CORE LITHOSPHERE" accent="#10b981" />
                    <Grid container spacing={3} alignItems="flex-end">
                        <Grid size={{ xs: 12, md: 7 }}>
                            <Box component="h2" className="geologic-display" sx={{ fontSize: { xs: '2rem', md: '3rem' }, fontWeight: 700, color: '#ffffff', lineHeight: 1.12, m: 0 }}>
                                <MaskedText text="Three Pillars of" sx={{ mr: '0.28em' }} />
                                <MaskedText text="Geoscience Harmony" gradient delay={0.14} />
                            </Box>
                        </Grid>
                        <Grid size={{ xs: 12, md: 5 }}>
                            <Typography sx={{ color: '#94b8ad', fontSize: '0.96rem', lineHeight: 1.65 }}>
                                {settings?.hero_text?.theme_text ||
                                    'Harmonizing Georesources, Geohazard, and Heritage Conservation to Promote Sustainable Development.'}
                            </Typography>
                        </Grid>
                    </Grid>
                </DepthReveal>

                <Grid container spacing={3} alignItems="stretch">
                    {/* Left: Clickable 3-Stratum Selector */}
                    <Grid size={{ xs: 12, md: 5 }}>
                        <Stack spacing={1.8} sx={{ height: '100%' }}>
                            {CORE_PILLARS.map((pillar, idx) => {
                                const isSelected = idx === activeIdx;
                                return (
                                    <Box
                                        key={pillar.id}
                                        component={motion.button}
                                        type="button"
                                        onClick={() => setActiveIdx(idx)}
                                        whileHover={{ x: 5 }}
                                        transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                                        className="geo-glass"
                                        sx={{
                                            width: '100%',
                                            textAlign: 'left',
                                            cursor: 'pointer',
                                            p: 2.5,
                                            borderRadius: '18px',
                                            borderColor: isSelected ? pillar.accent : 'rgba(52, 211, 153, 0.14)',
                                            boxShadow: isSelected ? `0 0 30px ${pillar.accentGlow}` : 'none',
                                            display: 'flex',
                                            alignItems: 'flex-start',
                                            gap: 2,
                                            transition: 'border-color 0.25s ease, box-shadow 0.25s ease',
                                        }}
                                    >
                                        <Box
                                            sx={{
                                                width: 44,
                                                height: 44,
                                                borderRadius: '12px',
                                                flexShrink: 0,
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                bgcolor: isSelected ? `${pillar.accent}24` : 'rgba(255,255,255,0.04)',
                                                color: pillar.accent,
                                                border: `1px solid ${pillar.accent}44`,
                                            }}
                                        >
                                            {pillar.icon}
                                        </Box>
                                        <Box sx={{ flex: 1 }}>
                                            <Typography
                                                className="geologic-mono"
                                                sx={{ fontSize: '0.64rem', color: pillar.accent, letterSpacing: '0.09em', mb: 0.4 }}
                                            >
                                                {pillar.code}
                                            </Typography>
                                            <Typography
                                                className="geologic-display"
                                                sx={{ fontWeight: 700, fontSize: '1.08rem', color: '#ffffff', mb: 0.4 }}
                                            >
                                                {pillar.title}
                                            </Typography>
                                            <Typography sx={{ fontSize: '0.8rem', color: '#94b8ad', lineHeight: 1.5 }}>
                                                {pillar.tagline}
                                            </Typography>
                                        </Box>
                                    </Box>
                                );
                            })}
                        </Stack>
                    </Grid>

                    {/* Right: Interactive Stratigraphic Core Cross-Section Inspector */}
                    <Grid size={{ xs: 12, md: 7 }}>
                        <TiltCard3D maxTilt={4} sx={{ height: '100%' }}>
                            <SpotlightCard
                                spotlightColor={active.accentGlow}
                                borderGlow={`${active.accent}77`}
                                sx={{ p: { xs: 2.8, md: 3.6 }, height: '100%' }}
                            >
                                <AnimatePresence mode="wait">
                                    <motion.div
                                        key={active.id}
                                        initial={{ opacity: 0, y: 14 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -12 }}
                                        transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                                    >
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1, mb: 2.5 }}>
                                            <Chip
                                                label={active.depthRange}
                                                size="small"
                                                className="geologic-mono"
                                                sx={{
                                                    bgcolor: `${active.accent}20`,
                                                    color: active.accent,
                                                    border: `1px solid ${active.accent}55`,
                                                    fontWeight: 700,
                                                    fontSize: '0.68rem',
                                                }}
                                            />
                                            <Typography className="geologic-mono" sx={{ fontSize: '0.76rem', color: '#e2e8f0', fontWeight: 700 }}>
                                                {active.metric}
                                            </Typography>
                                        </Box>

                                        {/* Animated Stratigraphic Cross-Section Diagram */}
                                        <Box
                                            sx={{
                                                borderRadius: '14px',
                                                overflow: 'hidden',
                                                bgcolor: 'rgba(2, 10, 8, 0.72)',
                                                border: '1px solid rgba(52, 211, 153, 0.16)',
                                                p: 2,
                                                mb: 3,
                                            }}
                                        >
                                            <svg viewBox="0 0 600 140" style={{ width: '100%', height: 'auto', display: 'block' }}>
                                                <defs>
                                                    <linearGradient id="strataGrad0" x1="0" y1="0" x2="1" y2="0">
                                                        <stop offset="0%" stopColor="#064e3b" stopOpacity={activeIdx === 0 ? '0.95' : '0.35'} />
                                                        <stop offset="100%" stopColor="#10b981" stopOpacity={activeIdx === 0 ? '0.75' : '0.2'} />
                                                    </linearGradient>
                                                    <linearGradient id="strataGrad1" x1="0" y1="0" x2="1" y2="0">
                                                        <stop offset="0%" stopColor="#78350f" stopOpacity={activeIdx === 1 ? '0.95' : '0.3'} />
                                                        <stop offset="100%" stopColor="#f59e0b" stopOpacity={activeIdx === 1 ? '0.75' : '0.18'} />
                                                    </linearGradient>
                                                    <linearGradient id="strataGrad2" x1="0" y1="0" x2="1" y2="0">
                                                        <stop offset="0%" stopColor="#134e4a" stopOpacity={activeIdx === 2 ? '0.95' : '0.3'} />
                                                        <stop offset="100%" stopColor="#2dd4bf" stopOpacity={activeIdx === 2 ? '0.75' : '0.18'} />
                                                    </linearGradient>
                                                </defs>
                                                {/* Stratum Layer 1 */}
                                                <path d="M0,26 Q150,6 300,24 T600,20 L600,58 Q450,42 300,60 T0,54 Z" fill="url(#strataGrad0)" />
                                                {/* Stratum Layer 2 */}
                                                <path d="M0,56 Q150,74 300,58 T600,56 L600,96 Q450,82 300,98 T0,92 Z" fill="url(#strataGrad1)" />
                                                {/* Stratum Layer 3 */}
                                                <path d="M0,94 Q150,110 300,96 T600,94 L600,136 L0,136 Z" fill="url(#strataGrad2)" />
                                                {/* Vertical Borehole Core Line */}
                                                <line x1="300" y1="4" x2="300" y2="136" stroke="#ffffff" strokeOpacity="0.4" strokeDasharray="4 4" />
                                                <circle cx="300" cy={activeIdx === 0 ? 38 : activeIdx === 1 ? 76 : 114} r="7" fill={active.accent} />
                                                <circle cx="300" cy={activeIdx === 0 ? 38 : activeIdx === 1 ? 76 : 114} r="14" fill="none" stroke={active.accent} strokeOpacity="0.6" />
                                                <text x="16" y="42" fill="#e2e8f0" fontSize="10" fontFamily="JetBrains Mono, monospace" opacity={activeIdx === 0 ? 1 : 0.45}>
                                                    01 GEORESOURCES
                                                </text>
                                                <text x="16" y="80" fill="#fde68a" fontSize="10" fontFamily="JetBrains Mono, monospace" opacity={activeIdx === 1 ? 1 : 0.45}>
                                                    02 GEOHAZARD
                                                </text>
                                                <text x="16" y="120" fill="#99f6e4" fontSize="10" fontFamily="JetBrains Mono, monospace" opacity={activeIdx === 2 ? 1 : 0.45}>
                                                    03 HERITAGE
                                                </text>
                                            </svg>
                                        </Box>

                                        <Typography className="geologic-display" sx={{ fontSize: '1.45rem', fontWeight: 700, color: '#ffffff', mb: 1 }}>
                                            {active.title}
                                        </Typography>
                                        <Typography sx={{ color: '#94b8ad', fontSize: '0.9rem', mb: 2.5, lineHeight: 1.65 }}>
                                            {active.tagline}
                                        </Typography>

                                        <Grid container spacing={1.2}>
                                            {active.tracks.map((track) => (
                                                <Grid size={{ xs: 12, sm: 6 }} key={track}>
                                                    <Box
                                                        sx={{
                                                            p: 1.3,
                                                            borderRadius: '12px',
                                                            bgcolor: 'rgba(255,255,255,0.03)',
                                                            border: '1px solid rgba(52, 211, 153, 0.14)',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            gap: 1,
                                                        }}
                                                    >
                                                        <VerifiedRoundedIcon sx={{ fontSize: 16, color: active.accent, flexShrink: 0 }} />
                                                        <Typography sx={{ fontSize: '0.8rem', fontWeight: 600, color: '#e2e8f0' }}>
                                                            {track}
                                                        </Typography>
                                                    </Box>
                                                </Grid>
                                            ))}
                                        </Grid>
                                    </motion.div>
                                </AnimatePresence>
                            </SpotlightCard>
                        </TiltCard3D>
                    </Grid>
                </Grid>
            </Container>
        </Box>
    );
}

/* ============================================================================
   STRATUM 03 — SCROLL-DRIVEN GEOTHERMAL CHRONOSTRATIGRAPHIC TIMELINE
   ============================================================================ */
export function ChronostratigraphicTimeline({ settings }) {
    const timelineRef = useRef(null);
    const prefersReduced = useReducedMotion();
    const { scrollYProgress } = useScroll({
        target: timelineRef,
        offset: ['start 72%', 'end 68%'],
    });
    const lineScaleY = useTransform(scrollYProgress, [0, 1], prefersReduced ? [1, 1] : [0.05, 1]);

    const events = settings?.timeline?.length > 0 ? settings.timeline : settings?.timeline_events || [];

    return (
        <Box id="timeline" component="section" ref={timelineRef} sx={{ position: 'relative', zIndex: 2, py: { xs: 8, md: 12 } }}>
            <Container maxWidth="lg">
                <DepthReveal sx={{ textAlign: 'center', mb: 7 }}>
                    <SectionStratumBadge depthLabel="DEPTH -1,650M" stratumName="CHRONOSTRATIGRAPHY" accent="#f59e0b" />
                    <Box sx={{ display: 'flex', justifyContent: 'center', mb: 1.5 }}>
                        <MaskedText
                            component="h2"
                            className="geologic-display"
                            text="Expedition Milestones 2026"
                            sx={{ fontSize: { xs: '2rem', md: '3rem' }, fontWeight: 700, color: '#ffffff', justifyContent: 'center', m: 0 }}
                        />
                    </Box>
                    <Typography sx={{ color: '#94b8ad', maxWidth: 580, mx: 'auto', fontSize: '0.98rem' }}>
                        Follow the chronological core log from abstract opening to the flagship Yogyakarta convention.
                    </Typography>
                </DepthReveal>

                <Box sx={{ position: 'relative', maxWidth: 880, mx: 'auto' }}>
                    {/* Base Borehole Track */}
                    <Box
                        aria-hidden="true"
                        sx={{
                            position: 'absolute',
                            left: { xs: 20, md: '50%' },
                            top: 0,
                            bottom: 0,
                            width: 3,
                            transform: { md: 'translateX(-50%)' },
                            bgcolor: 'rgba(148, 184, 173, 0.16)',
                            borderRadius: 4,
                        }}
                    />
                    {/* Scroll-Driven Glowing Magma Borehole Fill */}
                    <Box
                        aria-hidden="true"
                        sx={{
                            position: 'absolute',
                            left: { xs: 20, md: '50%' },
                            top: 0,
                            bottom: 0,
                            width: 3,
                            transform: { md: 'translateX(-50%)' },
                            pointerEvents: 'none',
                        }}
                    >
                        <motion.div
                            style={{
                                width: '100%',
                                height: '100%',
                                transformOrigin: 'top center',
                                scaleY: lineScaleY,
                                background: 'linear-gradient(180deg, #10b981 0%, #2dd4bf 45%, #f59e0b 100%)',
                                boxShadow: '0 0 18px rgba(245, 158, 11, 0.65)',
                                borderRadius: 4,
                            }}
                        />
                    </Box>

                    <Stack spacing={3.5}>
                        {events.map((item, idx) => {
                            const isLeft = idx % 2 === 0;
                            const isActive = item.status === 'active';
                            const isLast = idx === events.length - 1;
                            const accent = isLast ? '#f59e0b' : isActive ? '#34d399' : '#2dd4bf';

                            return (
                                <DepthReveal key={`${item.title}-${idx}`} delay={idx * 0.06} y={24}>
                                    <Box
                                        sx={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: { xs: 'flex-start', md: isLeft ? 'flex-start' : 'flex-end' },
                                            position: 'relative',
                                            pl: { xs: 6, md: 0 },
                                        }}
                                    >
                                        {/* Borehole Core Node */}
                                        <Box
                                            sx={{
                                                position: 'absolute',
                                                left: { xs: 13, md: '50%' },
                                                transform: { md: 'translateX(-50%)' },
                                                width: 17,
                                                height: 17,
                                                borderRadius: '50%',
                                                bgcolor: '#030d0b',
                                                border: `3px solid ${accent}`,
                                                boxShadow: `0 0 16px ${accent}`,
                                                zIndex: 2,
                                            }}
                                        />

                                        <Box sx={{ width: { xs: '100%', md: '45%' } }}>
                                            <SpotlightCard
                                                spotlightColor={`${accent}26`}
                                                borderGlow={`${accent}66`}
                                                sx={{ p: 2.6 }}
                                            >
                                                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1, gap: 1 }}>
                                                    <Typography className="geologic-mono" sx={{ fontSize: '0.7rem', fontWeight: 700, color: accent }}>
                                                        PHASE 0{idx + 1} • {item.date}
                                                    </Typography>
                                                    <Chip
                                                        size="small"
                                                        label={isLast ? 'FLAGSHIP' : isActive ? 'ACTIVE' : 'UPCOMING'}
                                                        className="geologic-mono"
                                                        sx={{
                                                            height: 20,
                                                            fontSize: '0.6rem',
                                                            fontWeight: 700,
                                                            bgcolor: `${accent}20`,
                                                            color: accent,
                                                            border: `1px solid ${accent}44`,
                                                        }}
                                                    />
                                                </Box>
                                                <Typography className="geologic-display" sx={{ fontWeight: 700, fontSize: '1.12rem', color: '#ffffff' }}>
                                                    {item.title}
                                                </Typography>
                                            </SpotlightCard>
                                        </Box>
                                    </Box>
                                </DepthReveal>
                            );
                        })}
                    </Stack>
                </Box>
            </Container>
        </Box>
    );
}

/* ============================================================================
   STRATUM 04 — KEYNOTE FAULT & ALL 24 REAL SPEAKERS
   ============================================================================ */
export function SpeakersFaultStratum({ settings }) {
    const allSpeakers = settings?.keynote_speakers || [];
    const [dayFilter, setDayFilter] = useState('All');
    const [selectedSpeaker, setSelectedSpeaker] = useState(null);
    const [showAll, setShowAll] = useState(false);

    const filtered = useMemo(() => {
        if (dayFilter === 'All') return allSpeakers;
        if (dayFilter === 'Keynotes') {
            return allSpeakers.filter((s) =>
                String(s.role || '').toLowerCase().includes('keynote') || String(s.session || '').toLowerCase().includes('ceo')
            );
        }
        return allSpeakers.filter((s) => s.day === dayFilter);
    }, [allSpeakers, dayFilter]);

    const visibleSpeakers = showAll ? filtered : filtered.slice(0, 8);
    const tabs = ['All', 'Keynotes', 'Day 1', 'Day 2'];

    return (
        <Box id="speakers" component="section" sx={{ position: 'relative', zIndex: 2, py: { xs: 8, md: 12 } }}>
            <Container maxWidth="lg">
                <DepthReveal sx={{ textAlign: 'center', mb: 4.5 }}>
                    <SectionStratumBadge depthLabel="DEPTH -2,400M" stratumName="KEYNOTE FAULT ZONE" accent="#fbbf24" />
                    <Box sx={{ display: 'flex', justifyContent: 'center', mb: 1.5 }}>
                        <MaskedText
                            component="h2"
                            className="geologic-display"
                            text="Distinguished Speakers & Panelists"
                            sx={{ fontSize: { xs: '2rem', md: '3rem' }, fontWeight: 700, color: '#ffffff', justifyContent: 'center', m: 0 }}
                        />
                    </Box>
                    <Typography sx={{ color: '#94b8ad', maxWidth: 640, mx: 'auto', fontSize: '0.98rem', mb: 3 }}>
                        Ministers, CEOs, geological agency directors, and international researchers convening in Yogyakarta.
                    </Typography>

                    {/* Filter Pills with Framer Motion Shared Layout Indicator */}
                    <Box
                        className="geo-glass"
                        sx={{
                            display: 'inline-flex',
                            p: 0.6,
                            borderRadius: '999px',
                            gap: 0.5,
                            flexWrap: 'wrap',
                            justifyContent: 'center',
                        }}
                    >
                        {tabs.map((tab) => {
                            const active = dayFilter === tab;
                            const count =
                                tab === 'All'
                                    ? allSpeakers.length
                                    : tab === 'Keynotes'
                                    ? allSpeakers.filter(
                                          (s) =>
                                              String(s.role || '').toLowerCase().includes('keynote') ||
                                              String(s.session || '').toLowerCase().includes('ceo')
                                      ).length
                                    : allSpeakers.filter((s) => s.day === tab).length;
                            return (
                                <Box
                                    key={tab}
                                    component="button"
                                    type="button"
                                    onClick={() => {
                                        setDayFilter(tab);
                                        setShowAll(false);
                                    }}
                                    sx={{
                                        position: 'relative',
                                        px: 2,
                                        py: 0.8,
                                        borderRadius: '999px',
                                        border: 'none',
                                        background: 'transparent',
                                        cursor: 'pointer',
                                        color: active ? '#03120e' : '#cbd5e1',
                                        fontWeight: 700,
                                        fontSize: '0.8rem',
                                        zIndex: 1,
                                        transition: 'color 0.2s ease',
                                    }}
                                >
                                    {active && (
                                        <motion.div
                                            layoutId="speakerFilterPill"
                                            transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                                            style={{
                                                position: 'absolute',
                                                inset: 0,
                                                borderRadius: 999,
                                                background: 'linear-gradient(135deg, #34d399 0%, #fbbf24 100%)',
                                                zIndex: -1,
                                            }}
                                        />
                                    )}
                                    {tab} ({count})
                                </Box>
                            );
                        })}
                    </Box>
                </DepthReveal>

                <Grid container spacing={2.2}>
                    <AnimatePresence mode="popLayout">
                        {visibleSpeakers.map((sp, idx) => {
                            const isKeynote = String(sp.role || '').toLowerCase().includes('keynote');
                            const badgeColor = isKeynote ? '#fbbf24' : '#34d399';
                            return (
                                <Grid size={{ xs: 12, sm: 6, md: 3 }} key={`${sp.name}-${idx}`}>
                                    <motion.div
                                        layout
                                        initial={{ opacity: 0, y: 18 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, scale: 0.96 }}
                                        transition={{ duration: 0.35, delay: Math.min(idx * 0.04, 0.24) }}
                                        style={{ height: '100%' }}
                                    >
                                        <SpotlightCard
                                            spotlightColor={`${badgeColor}24`}
                                            borderGlow={`${badgeColor}66`}
                                            onClick={() => setSelectedSpeaker(sp)}
                                            sx={{
                                                height: '100%',
                                                cursor: 'pointer',
                                                display: 'flex',
                                                flexDirection: 'column',
                                            }}
                                        >
                                            <ParallaxImageFrame
                                                src={sp.photo}
                                                alt={sp.name}
                                                speed={8}
                                                aspectRatio="4 / 4.2"
                                                objectPosition="center top"
                                                borderRadius="0px"
                                                sx={{ bgcolor: '#071b16' }}
                                            >
                                                <Box
                                                    sx={{
                                                        position: 'absolute',
                                                        inset: 0,
                                                        background: 'linear-gradient(180deg, transparent 52%, rgba(3, 13, 11, 0.94) 100%)',
                                                        pointerEvents: 'none',
                                                    }}
                                                />
                                                <Stack direction="row" spacing={0.6} sx={{ position: 'absolute', top: 10, left: 10, right: 10, justifyContent: 'space-between' }}>
                                                    <Chip
                                                        size="small"
                                                        label={sp.day || 'Day 1'}
                                                        className="geologic-mono"
                                                        sx={{
                                                            height: 21,
                                                            fontSize: '0.62rem',
                                                            fontWeight: 700,
                                                            bgcolor: 'rgba(3, 13, 11, 0.82)',
                                                            color: '#e2e8f0',
                                                            border: '1px solid rgba(255,255,255,0.16)',
                                                        }}
                                                    />
                                                    <Chip
                                                        size="small"
                                                        label={sp.role || 'Speaker'}
                                                        sx={{
                                                            height: 22,
                                                            fontSize: '0.62rem',
                                                            fontWeight: 800,
                                                            bgcolor: 'rgba(3, 13, 11, 0.9)',
                                                            color: badgeColor,
                                                            border: `1px solid ${badgeColor}88`,
                                                        }}
                                                    />
                                                </Stack>
                                            </ParallaxImageFrame>
                                            <Box sx={{ p: 2, flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                                                <Box>
                                                    <Typography className="geologic-mono" sx={{ fontSize: '0.62rem', color: badgeColor, mb: 0.4 }}>
                                                        {sp.session}
                                                    </Typography>
                                                    <Typography className="geologic-display" sx={{ fontWeight: 700, fontSize: '1rem', color: '#ffffff', lineHeight: 1.25, mb: 0.6 }}>
                                                        {sp.name}
                                                    </Typography>
                                                    <Typography sx={{ fontSize: '0.76rem', color: '#94b8ad', lineHeight: 1.45 }}>
                                                        {sp.title}
                                                    </Typography>
                                                </Box>
                                                {sp.institution && (
                                                    <Typography sx={{ fontSize: '0.72rem', color: '#cbd5e1', fontWeight: 600, mt: 1.2, pt: 1, borderTop: '1px solid rgba(52,211,153,0.12)' }}>
                                                        {sp.institution}
                                                    </Typography>
                                                )}
                                            </Box>
                                        </SpotlightCard>
                                    </motion.div>
                                </Grid>
                            );
                        })}
                    </AnimatePresence>
                </Grid>

                {filtered.length > 8 && (
                    <Box sx={{ textAlign: 'center', mt: 4 }}>
                        <Button
                            variant="outlined"
                            onClick={() => setShowAll((v) => !v)}
                            endIcon={<ExpandMoreRoundedIcon sx={{ transform: showAll ? 'rotate(180deg)' : 'none', transition: 'transform 0.25s' }} />}
                            sx={{
                                borderRadius: '999px',
                                px: 3.5,
                                py: 1.1,
                                textTransform: 'none',
                                fontWeight: 700,
                                color: '#34d399',
                                borderColor: 'rgba(52, 211, 153, 0.45)',
                                bgcolor: 'rgba(6, 28, 23, 0.6)',
                                '&:hover': { bgcolor: 'rgba(16, 185, 129, 0.14)', borderColor: '#34d399' },
                            }}
                        >
                            {showAll ? 'Show Compact View (8 Speakers)' : `Reveal All ${filtered.length} Speakers`}
                        </Button>
                    </Box>
                )}

                {/* Speaker Quick-Inspect Dialog */}
                <Dialog
                    open={Boolean(selectedSpeaker)}
                    onClose={() => setSelectedSpeaker(null)}
                    maxWidth="xs"
                    fullWidth
                    PaperProps={{
                        sx: {
                            borderRadius: '22px',
                            bgcolor: '#061713',
                            color: '#ffffff',
                            border: '1px solid rgba(52, 211, 153, 0.3)',
                        },
                    }}
                >
                    {selectedSpeaker && (
                        <DialogContent sx={{ p: 3, position: 'relative' }}>
                            <IconButton
                                aria-label="Close speaker profile"
                                onClick={() => setSelectedSpeaker(null)}
                                sx={{ position: 'absolute', top: 12, right: 12, color: '#94b8ad' }}
                            >
                                <CloseRoundedIcon />
                            </IconButton>
                            <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 2 }}>
                                <Avatar
                                    src={selectedSpeaker.photo}
                                    alt={selectedSpeaker.name}
                                    sx={{ width: 72, height: 72, border: '2px solid #34d399' }}
                                />
                                <Box>
                                    <Chip
                                        size="small"
                                        label={`${selectedSpeaker.day || 'Day 1'} • ${selectedSpeaker.session}`}
                                        sx={{ bgcolor: 'rgba(251, 191, 36, 0.16)', color: '#fbbf24', fontWeight: 700, fontSize: '0.66rem', mb: 0.6 }}
                                    />
                                    <Typography className="geologic-display" sx={{ fontWeight: 700, fontSize: '1.15rem' }}>
                                        {selectedSpeaker.name}
                                    </Typography>
                                </Box>
                            </Stack>
                            <Typography sx={{ color: '#e2e8f0', fontSize: '0.9rem', fontWeight: 600, mb: 0.6 }}>
                                {selectedSpeaker.title}
                            </Typography>
                            {selectedSpeaker.institution && (
                                <Typography sx={{ color: '#94b8ad', fontSize: '0.84rem', mb: 2 }}>
                                    {selectedSpeaker.institution}
                                </Typography>
                            )}
                            <Typography className="geologic-mono" sx={{ fontSize: '0.7rem', color: '#34d399' }}>
                                ROLE: {selectedSpeaker.role || 'Distinguished Speaker'} • 55th PIT IAGI - GEOSEA XIX 2026
                            </Typography>
                        </DialogContent>
                    )}
                </Dialog>
            </Container>
        </Box>
    );
}

/* ============================================================================
   STRATUM 05 — EXPEDITION PROGRAM SCHEDULE & GOBAR IAGI PRE-EVENT
   ============================================================================ */
export function ExpeditionScheduleStratum({ settings }) {
    const [activeDayIdx, setActiveDayIdx] = useState(1); // Default to Day 1
    const [posterOpen, setPosterOpen] = useState(false);
    const activeDay = SCHEDULE_DAYS[activeDayIdx] || SCHEDULE_DAYS[0];
    const partnerEvent = settings?.partners?.[0];

    return (
        <Box id="schedule" component="section" className="geo-section-lazy" sx={{ position: 'relative', zIndex: 2, py: { xs: 8, md: 12 } }}>
            <Container maxWidth="lg">
                <DepthReveal sx={{ textAlign: 'center', mb: 5 }}>
                    <SectionStratumBadge depthLabel="DEPTH -3,200M" stratumName="EXPEDITION SCHEDULE" accent="#2dd4bf" />
                    <Box sx={{ display: 'flex', justifyContent: 'center', mb: 1.5 }}>
                        <MaskedText
                            component="h2"
                            className="geologic-display"
                            text="Conference Program & Pre-Event"
                            sx={{ fontSize: { xs: '2rem', md: '3rem' }, fontWeight: 700, color: '#ffffff', justifyContent: 'center', m: 0 }}
                        />
                    </Box>
                    <Typography sx={{ color: '#94b8ad', maxWidth: 620, mx: 'auto', fontSize: '0.98rem' }}>
                        Four days of plenary keynotes, CEO talks, parallel technical sessions, exhibition showcases, and networking.
                    </Typography>
                </DepthReveal>

                <Grid container spacing={3}>
                    {/* Interactive Schedule Panel */}
                    <Grid size={{ xs: 12, lg: 8 }}>
                        <Box className="geo-glass" sx={{ p: { xs: 2, md: 3 }, borderRadius: '22px' }}>
                            {/* Day Tabs */}
                            <Stack direction="row" spacing={1} sx={{ mb: 3, flexWrap: 'wrap', gap: 1 }}>
                                {SCHEDULE_DAYS.map((day, idx) => {
                                    const isSel = idx === activeDayIdx;
                                    return (
                                        <Box
                                            key={day.id}
                                            component="button"
                                            type="button"
                                            onClick={() => setActiveDayIdx(idx)}
                                            sx={{
                                                position: 'relative',
                                                px: 2,
                                                py: 1,
                                                borderRadius: '12px',
                                                border: `1px solid ${isSel ? '#2dd4bf' : 'rgba(52,211,153,0.16)'}`,
                                                bgcolor: isSel ? 'rgba(45, 212, 191, 0.16)' : 'rgba(255,255,255,0.02)',
                                                cursor: 'pointer',
                                                textAlign: 'left',
                                                transition: 'all 0.2s ease',
                                            }}
                                        >
                                            <Typography className="geologic-mono" sx={{ fontSize: '0.68rem', fontWeight: 700, color: isSel ? '#2dd4bf' : '#94b8ad' }}>
                                                {day.dayNumber}
                                            </Typography>
                                            <Typography sx={{ fontSize: '0.82rem', fontWeight: 700, color: '#ffffff' }}>
                                                {day.shortDate}
                                            </Typography>
                                        </Box>
                                    );
                                })}
                            </Stack>

                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1, mb: 2.5, pb: 1.5, borderBottom: '1px solid rgba(52,211,153,0.14)' }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <CalendarMonthRoundedIcon sx={{ color: '#2dd4bf', fontSize: 20 }} />
                                    <Typography className="geologic-display" sx={{ fontWeight: 700, fontSize: '1.08rem', color: '#ffffff' }}>
                                        {activeDay.dateStr}
                                    </Typography>
                                </Box>
                                <Chip
                                    size="small"
                                    label={activeDay.badge}
                                    sx={{ bgcolor: 'rgba(16,185,129,0.16)', color: '#34d399', fontWeight: 700, fontSize: '0.72rem' }}
                                />
                            </Box>

                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={activeDay.id}
                                    initial={{ opacity: 0, y: 12 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
                                    transition={{ duration: 0.28 }}
                                >
                                    <Stack spacing={1.5}>
                                        {activeDay.events.slice(0, 6).map((ev, i) => (
                                            <Box
                                                key={`${ev.title}-${i}`}
                                                sx={{
                                                    p: 2,
                                                    borderRadius: '14px',
                                                    bgcolor: ev.highlight ? 'rgba(16, 185, 129, 0.08)' : 'rgba(255,255,255,0.025)',
                                                    border: `1px solid ${ev.highlight ? 'rgba(52, 211, 153, 0.3)' : 'rgba(52,211,153,0.12)'}`,
                                                    display: 'flex',
                                                    flexDirection: { xs: 'column', sm: 'row' },
                                                    gap: 1.8,
                                                    alignItems: { sm: 'flex-start' },
                                                }}
                                            >
                                                <Box sx={{ minWidth: 124 }}>
                                                    <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.6 }}>
                                                        <AccessTimeRoundedIcon sx={{ fontSize: 14, color: ev.highlight ? '#fbbf24' : '#2dd4bf' }} />
                                                        <Typography className="geologic-mono" sx={{ fontSize: '0.76rem', fontWeight: 700, color: ev.highlight ? '#fbbf24' : '#2dd4bf' }}>
                                                            {ev.time}
                                                        </Typography>
                                                    </Box>
                                                    <Typography sx={{ fontSize: '0.68rem', color: '#94b8ad', mt: 0.4 }}>
                                                        {ev.location}
                                                    </Typography>
                                                </Box>
                                                <Box sx={{ flex: 1 }}>
                                                    <Typography sx={{ fontWeight: 700, fontSize: '0.94rem', color: '#ffffff', mb: 0.4 }}>
                                                        {ev.title}
                                                    </Typography>
                                                    <Typography sx={{ fontSize: '0.8rem', color: '#94b8ad', lineHeight: 1.55 }}>
                                                        {ev.subtitle}
                                                    </Typography>
                                                </Box>
                                            </Box>
                                        ))}
                                    </Stack>
                                </motion.div>
                            </AnimatePresence>
                        </Box>
                    </Grid>

                    {/* Pre-Event GOBAR IAGI Spotlight Card */}
                    <Grid size={{ xs: 12, lg: 4 }}>
                        <TiltCard3D maxTilt={5} sx={{ height: '100%' }}>
                            <SpotlightCard
                                spotlightColor="rgba(251, 191, 36, 0.22)"
                                borderGlow="rgba(251, 191, 36, 0.45)"
                                sx={{ p: 2.5, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}
                            >
                                <Box>
                                    <Chip
                                        size="small"
                                        label="PRE-EVENT • 2 NOV 2026"
                                        className="geologic-mono"
                                        sx={{ bgcolor: 'rgba(251, 191, 36, 0.16)', color: '#fbbf24', fontWeight: 700, fontSize: '0.66rem', mb: 1.5 }}
                                    />
                                    <Typography className="geologic-display" sx={{ fontWeight: 700, fontSize: '1.35rem', color: '#ffffff', mb: 0.8 }}>
                                        {partnerEvent?.name || 'GOBAR IAGI — Merapi Golf'}
                                    </Typography>
                                    <Typography sx={{ fontSize: '0.82rem', color: '#94b8ad', mb: 2, lineHeight: 1.6 }}>
                                        Kick off the 55th PIT IAGI &amp; GEOSEA XIX with fellow geoscientists and energy executives at the foothills of Mount Merapi.
                                    </Typography>

                                    {partnerEvent?.poster && (
                                        <Box
                                            onClick={() => setPosterOpen(true)}
                                            sx={{
                                                borderRadius: '14px',
                                                overflow: 'hidden',
                                                cursor: 'pointer',
                                                border: '1px solid rgba(251, 191, 36, 0.28)',
                                                mb: 2,
                                                bgcolor: '#04120f',
                                                boxShadow: '0 14px 34px rgba(0, 0, 0, 0.48)',
                                                transition: 'transform 0.3s ease, border-color 0.25s ease',
                                                '&:hover': {
                                                    transform: 'translateY(-3px)',
                                                    borderColor: 'rgba(251, 191, 36, 0.6)',
                                                },
                                            }}
                                        >
                                            <Box
                                                component="img"
                                                src={partnerEvent.poster}
                                                alt="GOBAR IAGI Pre-Event Poster"
                                                loading="lazy"
                                                sx={{
                                                    width: '100%',
                                                    height: 'auto',
                                                    display: 'block',
                                                }}
                                            />
                                        </Box>
                                    )}
                                </Box>

                                <Button
                                    fullWidth
                                    variant="contained"
                                    onClick={() => navigateTo('/tickets')}
                                    endIcon={<ArrowForwardRoundedIcon />}
                                    sx={{
                                        borderRadius: '12px',
                                        py: 1.2,
                                        textTransform: 'none',
                                        fontWeight: 800,
                                        background: 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)',
                                        color: '#03120e',
                                        '&:hover': { background: 'linear-gradient(135deg, #fbbf24 0%, #fde68a 100%)' },
                                    }}
                                >
                                    Reserve Conference Pass
                                </Button>
                            </SpotlightCard>
                        </TiltCard3D>
                    </Grid>
                </Grid>

                <Dialog open={posterOpen} onClose={() => setPosterOpen(false)} maxWidth="sm" fullWidth PaperProps={{ sx: { bgcolor: '#030d0b', borderRadius: '18px' } }}>
                    <DialogContent sx={{ p: 1.5, position: 'relative' }}>
                        <IconButton aria-label="Close poster" onClick={() => setPosterOpen(false)} sx={{ position: 'absolute', top: 10, right: 10, bgcolor: 'rgba(0,0,0,0.6)', color: '#fff' }}>
                            <CloseRoundedIcon />
                        </IconButton>
                        {partnerEvent?.poster && (
                            <Box component="img" src={partnerEvent.poster} alt="GOBAR IAGI Poster Full" sx={{ width: '100%', borderRadius: '12px', display: 'block' }} />
                        )}
                    </DialogContent>
                </Dialog>
            </Container>
        </Box>
    );
}

/* ============================================================================
   STRATUM 06 — FIELD ARCHIVE (DOWNLOADS) & ALL 33 SPONSORS MARQUEE
   ============================================================================ */
export function ResourcesAndSponsorsStratum({ settings, motionPaused, onToggleMotion }) {
    const sectionRef = useRef(null);
    const [loadLogos, setLoadLogos] = useState(false);

    useEffect(() => {
        const el = sectionRef.current;
        if (!el || typeof IntersectionObserver === 'undefined') {
            setLoadLogos(true);
            return;
        }
        const obs = new IntersectionObserver(
            (entries) => {
                if (entries.some((e) => e.isIntersecting)) {
                    setLoadLogos(true);
                    obs.disconnect();
                }
            },
            { rootMargin: '1100px 0px' }
        );
        obs.observe(el);
        return () => obs.disconnect();
    }, []);

    const resources = (settings?.resources || []).filter((r) => r && r.title && r.file_url);
    const sponsors = Array.isArray(settings?.sponsors) && settings.sponsors.length > 0 ? settings.sponsors : DEFAULT_SPONSORS;
    const diamondSponsors = sponsors.filter((s) => String(s.level || s.category || '').toLowerCase().includes('diamond'));
    const half = Math.ceil(sponsors.length / 2);
    const row1 = sponsors.slice(0, half);
    const row2 = sponsors.slice(half);

    return (
        <Box id="resources" ref={sectionRef} component="section" className="geo-section-lazy" sx={{ position: 'relative', zIndex: 2, py: { xs: 8, md: 12 } }}>
            <Container maxWidth="lg">
                {/* Field Archive / Resources */}
                <DepthReveal sx={{ mb: 5 }}>
                    <SectionStratumBadge depthLabel="DEPTH -4,050M" stratumName="FIELD ARCHIVE & ALLIANCE" accent="#34d399" />
                    <Box sx={{ mb: 1.2 }}>
                        <MaskedText
                            component="h2"
                            className="geologic-display"
                            text={settings?.resources_text?.title || 'Conference Resources & Guides'}
                            sx={{ fontSize: { xs: '2rem', md: '3rem' }, fontWeight: 700, color: '#ffffff', m: 0 }}
                        />
                    </Box>
                    <Typography sx={{ color: '#94b8ad', maxWidth: 620, fontSize: '0.96rem' }}>
                        {settings?.resources_text?.subtitle ||
                            'Download official guidelines, registration walkthroughs, and abstract submission templates.'}
                    </Typography>
                </DepthReveal>

                <Grid container spacing={2.2} alignItems="stretch" sx={{ mb: 10 }}>
                    {resources.map((res, idx) => (
                        <Grid size={{ xs: 12, sm: 6, md: 3 }} key={`${res.title}-${idx}`} sx={{ display: 'flex' }}>
                            <DepthReveal delay={idx * 0.06} sx={{ height: '100%', width: '100%' }}>
                                <SpotlightCard sx={{ p: 2.5, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                                    <Box>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                                            <Box
                                                sx={{
                                                    width: 42,
                                                    height: 42,
                                                    borderRadius: '12px',
                                                    bgcolor: 'rgba(16, 185, 129, 0.14)',
                                                    border: '1px solid rgba(52, 211, 153, 0.3)',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    color: '#34d399',
                                                }}
                                            >
                                                <PictureAsPdfRoundedIcon />
                                            </Box>
                                            <Typography className="geologic-mono" sx={{ fontSize: '0.68rem', color: '#94b8ad' }}>
                                                {res.file_size || 'PDF'}
                                            </Typography>
                                        </Box>
                                        <Typography className="geologic-display" sx={{ fontWeight: 700, fontSize: '1.02rem', color: '#ffffff', mb: 0.6 }}>
                                            {res.title}
                                        </Typography>
                                        <Typography sx={{ fontSize: '0.78rem', color: '#94b8ad', mb: 2 }}>
                                            {res.description || 'Official 55th PIT IAGI - GEOSEA XIX 2026 PDF document.'}
                                        </Typography>
                                    </Box>
                                    <Button
                                        component="a"
                                        href={res.file_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        size="small"
                                        fullWidth
                                        startIcon={<DownloadRoundedIcon sx={{ fontSize: 16 }} />}
                                        sx={{
                                            borderRadius: '10px',
                                            py: 0.9,
                                            textTransform: 'none',
                                            fontWeight: 700,
                                            color: '#34d399',
                                            bgcolor: 'rgba(16, 185, 129, 0.12)',
                                            border: '1px solid rgba(52, 211, 153, 0.26)',
                                            '&:hover': { bgcolor: 'rgba(16, 185, 129, 0.24)' },
                                        }}
                                    >
                                        Open / Download PDF
                                    </Button>
                                </SpotlightCard>
                            </DepthReveal>
                        </Grid>
                    ))}
                </Grid>

                {/* Official Sponsors & Partners */}
                <DepthReveal sx={{ textAlign: 'center', mb: 4 }}>
                    <Typography className="geologic-mono" sx={{ fontSize: '0.7rem', color: '#fbbf24', letterSpacing: '0.14em', mb: 1 }}>
                        INDUSTRY & STRATEGIC ALLIANCE ({sponsors.length} PARTNERS)
                    </Typography>
                    <Typography className="geologic-display" variant="h3" sx={{ fontSize: { xs: '1.75rem', md: '2.4rem' }, fontWeight: 700, color: '#ffffff', mb: 2 }}>
                        Official Sponsors & Exhibitors
                    </Typography>

                    {/* Diamond Tier Spotlight */}
                    {diamondSponsors.length > 0 && (
                        <Stack direction="row" spacing={2.5} justifyContent="center" flexWrap="wrap" sx={{ mb: 2, gap: 2 }}>
                            {diamondSponsors.map((sp) => (
                                <Box
                                    key={sp.name}
                                    component="a"
                                    href={sp.website || '#'}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="geo-glass-amber"
                                    sx={{
                                        px: 3.5,
                                        py: 2,
                                        borderRadius: '18px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 2,
                                        textDecoration: 'none',
                                        transition: 'transform 0.25s ease',
                                        '&:hover': { transform: 'translateY(-3px)' },
                                    }}
                                >
                                    <Box sx={{ bgcolor: '#ffffff', p: 1.2, borderRadius: '12px', height: 54, display: 'flex', alignItems: 'center' }}>
                                        {loadLogos && (
                                            <Box component="img" src={sp.logo} alt={sp.name} decoding="async" fetchPriority="low" sx={{ height: 34, width: 'auto', maxWidth: 130, objectFit: 'contain' }} />
                                        )}
                                    </Box>
                                    <Box sx={{ textAlign: 'left' }}>
                                        <Typography className="geologic-mono" sx={{ fontSize: '0.62rem', color: '#fbbf24', fontWeight: 700 }}>
                                            DIAMOND SPONSOR
                                        </Typography>
                                        <Typography sx={{ fontWeight: 700, fontSize: '0.94rem', color: '#ffffff' }}>{sp.name}</Typography>
                                    </Box>
                                </Box>
                            ))}
                        </Stack>
                    )}
                </DepthReveal>
            </Container>

            {/* Dual-Row Edge-Faded Infinite Sponsor Marquee */}
            <Box
                sx={{
                    overflow: 'hidden',
                    py: 1.5,
                    maskImage: 'linear-gradient(90deg, transparent 0%, black 10%, black 90%, transparent 100%)',
                    WebkitMaskImage: 'linear-gradient(90deg, transparent 0%, black 10%, black 90%, transparent 100%)',
                }}
            >
                <Stack spacing={2}>
                    {[row1, row2].map((row, rowIdx) => (
                        <Box
                            key={rowIdx}
                            className={`geo-marquee-track ${rowIdx === 0 ? 'geo-marquee-left' : 'geo-marquee-right'} ${motionPaused ? 'is-paused' : ''}`}
                        >
                            {[...row, ...row].map((sp, i) => (
                                <Box
                                    key={`${sp.name}-${i}`}
                                    sx={{
                                        px: 2.2,
                                        py: 1.4,
                                        borderRadius: '14px',
                                        bgcolor: 'rgba(255, 255, 255, 0.94)',
                                        minWidth: 156,
                                        height: 66,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        boxShadow: '0 8px 20px rgba(0,0,0,0.3)',
                                    }}
                                >
                                    {loadLogos && (
                                        <Box
                                            component="img"
                                            src={sp.logo}
                                            alt={sp.name}
                                            decoding="async"
                                            fetchPriority="low"
                                            sx={{ maxHeight: 40, maxWidth: 126, objectFit: 'contain' }}
                                        />
                                    )}
                                </Box>
                            ))}
                        </Box>
                    ))}
                </Stack>
            </Box>
        </Box>
    );
}

/* ============================================================================
   STRATUM 07 — FAQ ACCORDION, ROYAL AMBARRUKMO BASECAMP & FOOTER
   ============================================================================ */
export function BasecampAndFaqStratum({ settings }) {
    const [openFaq, setOpenFaq] = useState(0);
    const contact = settings?.contact_info || {};
    const mapsUrl =
        contact.maps_url ||
        'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3953.071712251235!2d110.40312379999999!3d-7.7822215!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e7a59e82583c5f9%3A0x8decbfc296a4eef2!2sRoyal%20Ambarrukmo%20Yogyakarta!5e0!3m2!1sid!2sid!4v1770202344114!5m2!1sid!2sid';

    return (
        <Box id="basecamp" component="section" className="geo-section-lazy" sx={{ position: 'relative', zIndex: 2, pt: { xs: 8, md: 12 }, pb: 8 }}>
            <Container maxWidth="lg">
                {/* FAQ & Venue Grid */}
                <DepthReveal sx={{ textAlign: 'center', mb: 6 }}>
                    <SectionStratumBadge depthLabel="DEPTH -5,200M" stratumName="BASECAMP YOGYAKARTA" accent="#f59e0b" />
                    <Box sx={{ display: 'flex', justifyContent: 'center', mb: 1.5 }}>
                        <MaskedText
                            component="h2"
                            className="geologic-display"
                            text="Venue Basecamp & Quick Answers"
                            sx={{ fontSize: { xs: '2rem', md: '3rem' }, fontWeight: 700, color: '#ffffff', justifyContent: 'center', m: 0 }}
                        />
                    </Box>
                </DepthReveal>

                <Grid container spacing={3.5} sx={{ mb: 10 }}>
                    {/* FAQ Accordion */}
                    <Grid size={{ xs: 12, md: 6 }}>
                        <Stack spacing={1.4}>
                            {FAQ_ITEMS.map((item, idx) => {
                                const isOpen = openFaq === idx;
                                return (
                                    <Box
                                        key={item.q}
                                        className="geo-glass"
                                        sx={{
                                            borderRadius: '16px',
                                            borderColor: isOpen ? 'rgba(52, 211, 153, 0.4)' : 'rgba(52, 211, 153, 0.14)',
                                            overflow: 'hidden',
                                        }}
                                    >
                                        <Box
                                            component="button"
                                            type="button"
                                            aria-expanded={isOpen}
                                            onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                                            sx={{
                                                width: '100%',
                                                p: 2.2,
                                                border: 'none',
                                                background: 'transparent',
                                                color: '#ffffff',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'space-between',
                                                gap: 2,
                                                textAlign: 'left',
                                                cursor: 'pointer',
                                            }}
                                        >
                                            <Typography sx={{ fontWeight: 700, fontSize: '0.94rem', color: isOpen ? '#34d399' : '#f0fdf9' }}>
                                                {item.q}
                                            </Typography>
                                            <ExpandMoreRoundedIcon
                                                sx={{
                                                    color: '#34d399',
                                                    transform: isOpen ? 'rotate(180deg)' : 'none',
                                                    transition: 'transform 0.25s ease',
                                                    flexShrink: 0,
                                                }}
                                            />
                                        </Box>
                                        <Collapse in={isOpen}>
                                            <Box sx={{ px: 2.2, pb: 2.2 }}>
                                                <Typography sx={{ fontSize: '0.86rem', color: '#94b8ad', lineHeight: 1.65 }}>
                                                    {item.a}
                                                </Typography>
                                            </Box>
                                        </Collapse>
                                    </Box>
                                );
                            })}
                        </Stack>
                    </Grid>

                    {/* Architectural Luxury Venue Basecamp Card */}
                    <Grid size={{ xs: 12, md: 6 }}>
                        <SpotlightCard
                            spotlightColor="rgba(251, 191, 36, 0.16)"
                            borderGlow="rgba(251, 191, 36, 0.42)"
                            sx={{
                                p: { xs: 2.4, md: 3 },
                                height: '100%',
                                display: 'flex',
                                flexDirection: 'column',
                                justifyContent: 'space-between',
                            }}
                        >
                            {/* Top Venue Header */}
                            <Box>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 1.2, mb: 1.4 }}>
                                    <Box>
                                        <Typography className="geologic-mono" sx={{ fontSize: '0.62rem', fontWeight: 700, color: '#fbbf24', letterSpacing: '0.14em', mb: 0.4 }}>
                                            OFFICIAL CONVENTION BASECAMP
                                        </Typography>
                                        <Typography className="geologic-display" sx={{ fontWeight: 700, fontSize: { xs: '1.28rem', sm: '1.45rem' }, color: '#ffffff', lineHeight: 1.15 }}>
                                            Royal Ambarrukmo Yogyakarta
                                        </Typography>
                                    </Box>
                                    <Chip
                                        size="small"
                                        icon={<TerrainRoundedIcon sx={{ fontSize: 13, color: '#34d399 !important' }} />}
                                        label="28 KM S OF MERAPI"
                                        className="geologic-mono"
                                        sx={{
                                            height: 24,
                                            fontSize: '0.6rem',
                                            fontWeight: 700,
                                            bgcolor: 'rgba(16, 185, 129, 0.14)',
                                            color: '#34d399',
                                            border: '1px solid rgba(52, 211, 153, 0.34)',
                                        }}
                                    />
                                </Box>

                                <Typography sx={{ fontSize: '0.82rem', color: '#94b8ad', mb: 2.2, lineHeight: 1.55 }}>
                                    {contact.location || 'Jl. Laksda Adisucipto No.81, Ambarukmo, Sleman, Daerah Istimewa Yogyakarta 55281'}
                                </Typography>

                                {/* Monochrome Obsidian-Emerald Topographic Map Frame (Zero Neon Pink/Purple Distortion) */}
                                <Box
                                    sx={{
                                        position: 'relative',
                                        borderRadius: '18px',
                                        overflow: 'hidden',
                                        border: '1px solid rgba(52, 211, 153, 0.28)',
                                        height: 255,
                                        mb: 2.2,
                                        bgcolor: '#04120f',
                                        boxShadow: 'inset 0 0 32px rgba(0, 0, 0, 0.65)',
                                    }}
                                >
                                    <iframe
                                        title="Royal Ambarrukmo Yogyakarta Map"
                                        src={mapsUrl}
                                        width="100%"
                                        height="275"
                                        style={{
                                            border: 0,
                                            marginTop: -10,
                                            filter: 'grayscale(100%) invert(94%) contrast(95%) brightness(84%) sepia(18%) hue-rotate(112deg)',
                                        }}
                                        loading="lazy"
                                        referrerPolicy="no-referrer-when-downgrade"
                                    />

                                    {/* Subtle vignette framing the cartographic edges */}
                                    <Box
                                        aria-hidden="true"
                                        sx={{
                                            position: 'absolute',
                                            inset: 0,
                                            pointerEvents: 'none',
                                            boxShadow: 'inset 0 0 42px rgba(3, 13, 11, 0.88)',
                                        }}
                                    />

                                    {/* Top-Right Coordinates HUD Overlay */}
                                    <Box
                                        sx={{
                                            position: 'absolute',
                                            top: 12,
                                            right: 12,
                                            px: 1.3,
                                            py: 0.55,
                                            borderRadius: '10px',
                                            bgcolor: 'rgba(3, 13, 11, 0.88)',
                                            backdropFilter: 'blur(10px)',
                                            border: '1px solid rgba(52, 211, 153, 0.34)',
                                            pointerEvents: 'none',
                                        }}
                                    >
                                        <Typography className="geologic-mono" sx={{ fontSize: '0.6rem', fontWeight: 700, color: '#34d399', letterSpacing: '0.08em' }}>
                                            7°46&apos;55&quot;S • 110°24&apos;11&quot;E
                                        </Typography>
                                    </Box>

                                    {/* Bottom-Right Direct Google Maps Action Pill */}
                                    <Button
                                        component="a"
                                        href="https://maps.google.com/?q=Royal+Ambarrukmo+Yogyakarta"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        size="small"
                                        endIcon={<OpenInNewRoundedIcon sx={{ fontSize: 13 }} />}
                                        sx={{
                                            position: 'absolute',
                                            bottom: 12,
                                            right: 12,
                                            borderRadius: '10px',
                                            px: 1.6,
                                            py: 0.6,
                                            textTransform: 'none',
                                            fontSize: '0.72rem',
                                            fontWeight: 800,
                                            bgcolor: 'rgba(3, 13, 11, 0.92)',
                                            color: '#fbbf24',
                                            border: '1px solid rgba(251, 191, 36, 0.45)',
                                            backdropFilter: 'blur(10px)',
                                            '&:hover': { bgcolor: '#fbbf24', color: '#03120e' },
                                        }}
                                    >
                                        Open Directions
                                    </Button>
                                </Box>

                                {/* 3-Column Venue Specs Strip */}
                                <Grid container spacing={1.2} sx={{ mb: 2 }}>
                                    {[
                                        { k: 'FACILITY', v: 'Grand Ballroom & Expo' },
                                        { k: 'HERITAGE', v: '5-Star Royal Precinct' },
                                        { k: 'DATES', v: '3–5 Nov 2026' },
                                    ].map((spec) => (
                                        <Grid size={{ xs: 4 }} key={spec.k}>
                                            <Box
                                                sx={{
                                                    p: 1.15,
                                                    borderRadius: '11px',
                                                    bgcolor: 'rgba(255,255,255,0.03)',
                                                    border: '1px solid rgba(52, 211, 153, 0.14)',
                                                }}
                                            >
                                                <Typography className="geologic-mono" sx={{ fontSize: '0.56rem', color: '#34d399', letterSpacing: '0.09em' }}>
                                                    {spec.k}
                                                </Typography>
                                                <Typography sx={{ fontSize: '0.74rem', fontWeight: 700, color: '#f0fdf9', mt: 0.2 }}>
                                                    {spec.v}
                                                </Typography>
                                            </Box>
                                        </Grid>
                                    ))}
                                </Grid>
                            </Box>

                            {/* Interactive Secretariat Contact Cards */}
                            <Grid container spacing={1.2}>
                                <Grid size={{ xs: 12, sm: 6 }}>
                                    <Box
                                        component="a"
                                        href={`https://wa.me/${String(contact.phone || '628111581461').replace(/[^0-9]/g, '')}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        sx={{
                                            p: 1.4,
                                            borderRadius: '13px',
                                            bgcolor: 'rgba(16, 185, 129, 0.08)',
                                            border: '1px solid rgba(52, 211, 153, 0.24)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: 1.3,
                                            textDecoration: 'none',
                                            transition: 'all 0.2s ease',
                                            '&:hover': { bgcolor: 'rgba(16, 185, 129, 0.18)', borderColor: '#34d399' },
                                        }}
                                    >
                                        <Box sx={{ width: 34, height: 34, borderRadius: '10px', bgcolor: 'rgba(52, 211, 153, 0.16)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                            <PhoneRoundedIcon sx={{ fontSize: 17, color: '#34d399' }} />
                                        </Box>
                                        <Box sx={{ minWidth: 0 }}>
                                            <Typography className="geologic-mono" sx={{ fontSize: '0.56rem', color: '#94b8ad', letterSpacing: '0.08em' }}>
                                                WHATSAPP SECRETARIAT
                                            </Typography>
                                            <Typography className="geologic-mono" sx={{ fontSize: '0.78rem', fontWeight: 700, color: '#ffffff' }}>
                                                {contact.phone || '+62 811-1581-461'}
                                            </Typography>
                                        </Box>
                                    </Box>
                                </Grid>
                                <Grid size={{ xs: 12, sm: 6 }}>
                                    <Box
                                        component="a"
                                        href={`mailto:${contact.email || 'iagisekretariat@gmail.com'}`}
                                        sx={{
                                            p: 1.4,
                                            borderRadius: '13px',
                                            bgcolor: 'rgba(251, 191, 36, 0.08)',
                                            border: '1px solid rgba(251, 191, 36, 0.24)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: 1.3,
                                            textDecoration: 'none',
                                            transition: 'all 0.2s ease',
                                            '&:hover': { bgcolor: 'rgba(251, 191, 36, 0.18)', borderColor: '#fbbf24' },
                                        }}
                                    >
                                        <Box sx={{ width: 34, height: 34, borderRadius: '10px', bgcolor: 'rgba(251, 191, 36, 0.16)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                            <EmailRoundedIcon sx={{ fontSize: 17, color: '#fbbf24' }} />
                                        </Box>
                                        <Box sx={{ minWidth: 0 }}>
                                            <Typography className="geologic-mono" sx={{ fontSize: '0.56rem', color: '#94b8ad', letterSpacing: '0.08em' }}>
                                                OFFICIAL EMAIL
                                            </Typography>
                                            <Typography className="geologic-mono" sx={{ fontSize: '0.74rem', fontWeight: 700, color: '#ffffff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                {contact.email || 'iagisekretariat@gmail.com'}
                                            </Typography>
                                        </Box>
                                    </Box>
                                </Grid>
                            </Grid>
                        </SpotlightCard>
                    </Grid>
                </Grid>

                {/* Final Flagship CTA Banner */}
                <DepthReveal>
                    <Box
                        className="geo-glass"
                        sx={{
                            p: { xs: 3.5, md: 5 },
                            borderRadius: '26px',
                            textAlign: 'center',
                            background: 'linear-gradient(135deg, rgba(9, 77, 66, 0.72) 0%, rgba(5, 22, 18, 0.92) 60%, rgba(45, 29, 8, 0.76) 100%)',
                            border: '1px solid rgba(52, 211, 153, 0.34)',
                            mb: 7,
                        }}
                    >
                        <Typography className="geologic-mono" sx={{ fontSize: '0.7rem', color: '#fbbf24', letterSpacing: '0.14em', mb: 1 }}>
                            EXPEDITION PORTAL READY • 3–5 NOVEMBER 2026
                        </Typography>
                        <Typography className="geologic-display" sx={{ fontSize: { xs: '1.75rem', md: '2.6rem' }, fontWeight: 700, color: '#ffffff', mb: 1.5 }}>
                            Ready to Join Southeast Asia&apos;s Premier Geoscience Convention?
                        </Typography>
                        <Typography sx={{ color: '#cbd5e1', maxWidth: 620, mx: 'auto', mb: 3.5, fontSize: '0.96rem' }}>
                            Book your conference pass, register a corporate delegation, or sign in to the Author, Reviewer &amp; Committee portal.
                        </Typography>
                        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.6} justifyContent="center">
                            <Button
                                size="large"
                                variant="contained"
                                onClick={() => navigateTo('/tickets')}
                                startIcon={<ConfirmationNumberRoundedIcon />}
                                sx={{
                                    borderRadius: '14px',
                                    px: 3.5,
                                    py: 1.4,
                                    textTransform: 'none',
                                    fontWeight: 800,
                                    background: 'linear-gradient(135deg, #10b981 0%, #34d399 100%)',
                                    color: '#03120e',
                                    boxShadow: '0 10px 30px rgba(16, 185, 129, 0.35)',
                                    '&:hover': { background: 'linear-gradient(135deg, #34d399 0%, #6ee7b7 100%)' },
                                }}
                            >
                                Get Visitor &amp; Delegate Pass
                            </Button>
                            <Button
                                size="large"
                                variant="outlined"
                                onClick={() => navigateTo('/login')}
                                startIcon={<GroupsRoundedIcon />}
                                endIcon={<OpenInNewRoundedIcon sx={{ fontSize: 16 }} />}
                                sx={{
                                    borderRadius: '14px',
                                    px: 3.5,
                                    py: 1.4,
                                    textTransform: 'none',
                                    fontWeight: 700,
                                    color: '#ffffff',
                                    borderColor: 'rgba(251, 191, 36, 0.5)',
                                    bgcolor: 'rgba(251, 191, 36, 0.08)',
                                    '&:hover': { borderColor: '#fbbf24', bgcolor: 'rgba(251, 191, 36, 0.16)' },
                                }}
                            >
                                Author &amp; Delegate Portal
                            </Button>
                        </Stack>
                    </Box>
                </DepthReveal>

                {/* Minimal Cohesive Footer */}
                <Box
                    component="footer"
                    sx={{
                        pt: 4,
                        borderTop: '1px solid rgba(52, 211, 153, 0.16)',
                        display: 'flex',
                        flexDirection: { xs: 'column', md: 'row' },
                        justifyContent: 'space-between',
                        alignItems: { xs: 'flex-start', md: 'center' },
                        gap: 2.5,
                    }}
                >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.6 }}>
                        <Box
                            component="img"
                            src="/WhatsApp_Image_2025-12-29_at_19.37.46-removebg-preview.png"
                            alt="55th PIT IAGI GEOSEA XIX"
                            sx={{ height: 42, width: 'auto', objectFit: 'contain' }}
                        />
                        <Box>
                            <Typography className="geologic-display" sx={{ fontWeight: 700, fontSize: '0.96rem', color: '#ffffff' }}>
                                55ᵀᴴ PIT IAGI • GEOSEA XIX 2026
                            </Typography>
                            <Typography className="geologic-mono" sx={{ fontSize: '0.68rem', color: '#94b8ad' }}>
                                Ikatan Ahli Geologi Indonesia (IAGI) • Yogyakarta, Indonesia
                            </Typography>
                        </Box>
                    </Box>

                    <Stack direction="row" spacing={2.2} flexWrap="wrap">
                        {[
                            { label: 'Privacy Policy', path: '/privacy-policy' },
                            { label: 'Terms', path: '/terms-and-conditions' },
                            { label: 'Refund Policy', path: '/refund-policy' },
                            { label: 'Group Tickets', path: '/tickets/group' },
                        ].map((link) => (
                            <Typography
                                key={link.path}
                                component="button"
                                type="button"
                                onClick={() => navigateTo(link.path)}
                                sx={{
                                    border: 'none',
                                    background: 'none',
                                    p: 0,
                                    cursor: 'pointer',
                                    fontSize: '0.8rem',
                                    color: '#94b8ad',
                                    fontWeight: 600,
                                    '&:hover': { color: '#34d399' },
                                }}
                            >
                                {link.label}
                            </Typography>
                        ))}
                    </Stack>
                </Box>
            </Container>
        </Box>
    );
}
