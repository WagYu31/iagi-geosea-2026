import React, { useRef } from 'react';
import { motion, useScroll, useTransform, useSpring, useReducedMotion } from 'motion/react';
import { Box, Container, Typography, Grid, Chip } from '@mui/material';
import { SectionStratumBadge, ParallaxImageFrame } from './GeologicPrimitives';

const MANIFESTO_LINES = [
    { text: 'GEOSCIENCE CONGRESS 2026', accent: '#ffffff' },
    { text: '55TH PIT IAGI & GEOSEA XIX', accent: '#34d399' },
    { text: 'CONFERENCE & EXHIBITION', accent: '#2dd4bf' },
    { text: 'YOGYAKARTA • 2–5 NOV 2026', accent: '#fbbf24' },
];

const CONGRESS_HIGHLIGHTS = [
    {
        code: '01 // CORE ISSUES',
        title: 'Georesources, Hazard & Heritage',
        desc: 'Critical minerals, geothermal, oil & gas, energy transition, active volcano & fault mitigation, and UNESCO Geoparks.',
        accent: '#34d399',
    },
    {
        code: '02 // FORUMS & CONGRESS',
        title: 'Opening Ceremony & CEO Talks',
        desc: 'Featuring Governor of DIY Sri Sultan Hamengkubuwono X, Ministry of ESDM / Geological Agency, executive panels & GEOSEA Congress.',
        accent: '#2dd4bf',
    },
    {
        code: '03 // SCIENTIFIC & EXPO',
        title: '180+ Papers, Booths & Community',
        desc: 'Technical oral & poster presentations, industry & institutional exhibition booths, workshops, student competitions & IAGI Election.',
        accent: '#fbbf24',
    },
];

function ScrubbedMaskLine({ text, accent, scrollYProgress, start, end, prefersReduced }) {
    const revealPct = useTransform(scrollYProgress, [start, end], [100, 0]);
    const clipPath = useTransform(revealPct, (v) => `inset(0 ${Math.max(0, Math.min(100, v)).toFixed(1)}% 0 0)`);
    const yShift = useTransform(scrollYProgress, [start, end], prefersReduced ? [0, 0] : [18, 0]);

    return (
        <Box
            component={motion.div}
            style={{ y: yShift }}
            sx={{
                position: 'relative',
                display: 'block',
                width: 'fit-content',
                maxWidth: '100%',
                my: { xs: 0.4, md: 0.6 },
            }}
        >
            {/* Unlit sculpted obsidian stone layer */}
            <Typography
                className="geologic-display"
                aria-hidden="true"
                sx={{
                    fontSize: { xs: '1.45rem', sm: '2.35rem', md: '3.25rem', lg: '3.85rem' },
                    fontWeight: 700,
                    lineHeight: 1.08,
                    letterSpacing: '-0.03em',
                    whiteSpace: { md: 'nowrap' },
                    color: 'rgba(148, 184, 173, 0.14)',
                    WebkitTextStroke: '1px rgba(52, 211, 153, 0.22)',
                    userSelect: 'none',
                }}
            >
                {text}
            </Typography>

            {/* Scroll-Scrubbed Illuminated Masked Layer */}
            <motion.div
                style={{
                    position: 'absolute',
                    inset: 0,
                    clipPath: prefersReduced ? 'inset(0 0% 0 0)' : clipPath,
                    willChange: 'clip-path',
                }}
            >
                <Typography
                    className="geologic-display"
                    sx={{
                        fontSize: { xs: '1.45rem', sm: '2.35rem', md: '3.25rem', lg: '3.85rem' },
                        fontWeight: 700,
                        lineHeight: 1.08,
                        letterSpacing: '-0.03em',
                        whiteSpace: { md: 'nowrap' },
                        color: accent,
                        textShadow:
                            accent === '#fbbf24'
                                ? '0 0 36px rgba(251, 191, 36, 0.28)'
                                : '0 0 36px rgba(52, 211, 153, 0.22)',
                    }}
                >
                    {text}
                </Typography>
            </motion.div>
        </Box>
    );
}

/**
 * SHOWPIECE 1 — REAL SCROLL-SCRUBBED MASKING TEXT + PHOTO-MASKED GIANT TYPOGRAPHY
 * - Giant "MERAPI • GEOSEA XIX" display text filled with live parallax Merapi photography (background-clip: text)
 * - 4 massive manifesto lines whose horizontal clip-path mask opens live as you scroll
 */
export function ScrollMaskManifesto() {
    const containerRef = useRef(null);
    const prefersReduced = useReducedMotion();

    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ['start 85%', 'end 35%'],
    });
    const smoothProgress = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });

    // Background image inside giant masked text slides smoothly on scroll
    const textMaskBgY = useTransform(smoothProgress, [0, 1], prefersReduced ? ['45%', '45%'] : ['15%', '78%']);
    const textMaskScale = useTransform(smoothProgress, [0, 1], prefersReduced ? [1, 1] : [0.94, 1.04]);

    return (
        <Box
            ref={containerRef}
            component="section"
            sx={{
                position: 'relative',
                zIndex: 2,
                py: { xs: 9, md: 14 },
                overflow: 'hidden',
            }}
        >
            <Container maxWidth="lg">
                <SectionStratumBadge
                    depthLabel="ABOUT THE CONGRESS"
                    stratumName="2–5 NOV 2026 • YOGYAKARTA"
                    accent="#34d399"
                />

                {/* Giant Image-Inside-Text Masked Display Wordmark */}
                <Box sx={{ overflow: 'hidden', mb: { xs: 3.5, md: 5 } }}>
                    <motion.div style={{ scale: textMaskScale, transformOrigin: 'left center' }}>
                        <motion.div
                            className="geologic-display"
                            style={{
                                backgroundImage: 'url(/images/conference/hero/hero_bg_1770235015.jpeg)',
                                backgroundSize: '120% auto',
                                backgroundPositionX: '50%',
                                backgroundPositionY: textMaskBgY,
                                WebkitBackgroundClip: 'text',
                                backgroundClip: 'text',
                                color: 'transparent',
                                WebkitTextStroke: '1px rgba(52, 211, 153, 0.35)',
                                fontWeight: 800,
                                fontSize: 'clamp(2.25rem, 6.8vw, 6.1rem)',
                                lineHeight: 0.98,
                                letterSpacing: '-0.04em',
                                userSelect: 'none',
                                filter: 'brightness(1.38) contrast(1.15) saturate(1.15)',
                            }}
                        >
                            PIT IAGI • GEOSEA XIX
                        </motion.div>
                    </motion.div>
                    <Typography
                        className="geologic-mono"
                        sx={{
                            fontSize: { xs: '0.68rem', md: '0.78rem' },
                            color: '#94b8ad',
                            letterSpacing: '0.14em',
                            mt: 1.2,
                        }}
                    >
                        55ᵀᴴ ANNUAL SCIENTIFIC MEETING OF IAGI &amp; 19ᵀᴴ GEOLOGICAL SOCIETY OF SOUTHEAST ASIA CONGRESS
                    </Typography>
                </Box>

                {/* 4 Scroll-Scrubbed Masked Identity Lines */}
                <Box sx={{ mt: 2 }}>
                    {MANIFESTO_LINES.map((line, i) => (
                        <ScrubbedMaskLine
                            key={line.text}
                            text={line.text}
                            accent={line.accent}
                            scrollYProgress={smoothProgress}
                            start={0.08 + i * 0.14}
                            end={0.28 + i * 0.14}
                            prefersReduced={prefersReduced}
                        />
                    ))}
                </Box>

                {/* Clear Event Summary & 3 Main Focus Pillars */}
                <Box
                    className="geo-glass"
                    sx={{
                        mt: { xs: 4.5, md: 6 },
                        p: { xs: 2.5, md: 3.5 },
                        borderRadius: '22px',
                        border: '1px solid rgba(52, 211, 153, 0.22)',
                        background: 'linear-gradient(145deg, rgba(6, 24, 20, 0.86) 0%, rgba(3, 13, 11, 0.92) 100%)',
                    }}
                >
                    <Grid container spacing={3} alignItems="stretch">
                        <Grid size={{ xs: 12, md: 5 }}>
                            <Typography
                                className="geologic-mono"
                                sx={{ fontSize: '0.64rem', fontWeight: 700, color: '#34d399', letterSpacing: '0.12em', mb: 1 }}
                            >
                                OFFICIAL EVENT OVERVIEW
                            </Typography>
                            <Typography sx={{ fontSize: { xs: '0.94rem', md: '1rem' }, color: '#e2e8f0', lineHeight: 1.7, mb: 2 }}>
                                <strong style={{ color: '#ffffff' }}>55th PIT IAGI – GEOSEA XIX 2026</strong> is an international
                                geoscience conference, convention, and exhibition uniting the{' '}
                                <strong style={{ color: '#34d399' }}>55th Annual Scientific Meeting of IAGI</strong> and the{' '}
                                <strong style={{ color: '#2dd4bf' }}>19th GEOSEA Regional Congress</strong> at Royal Ambarrukmo,
                                Yogyakarta (main congress 3–5 November 2026).
                            </Typography>
                            <Box
                                sx={{
                                    pl: 1.8,
                                    py: 0.4,
                                    borderLeft: '2.5px solid #fbbf24',
                                }}
                            >
                                <Typography className="geologic-mono" sx={{ fontSize: '0.6rem', color: '#fbbf24', letterSpacing: '0.1em', mb: 0.3 }}>
                                    OFFICIAL THEME
                                </Typography>
                                <Typography sx={{ fontSize: '0.84rem', fontStyle: 'italic', color: '#d1fae5', lineHeight: 1.55 }}>
                                    &ldquo;Harmonizing Georesources, Geohazard, and Heritage Conservation to Promote Sustainable
                                    Development&rdquo;
                                </Typography>
                            </Box>
                        </Grid>

                        <Grid size={{ xs: 12, md: 7 }}>
                            <Grid container spacing={1.8} sx={{ height: '100%' }}>
                                {CONGRESS_HIGHLIGHTS.map((item) => (
                                    <Grid size={{ xs: 12, sm: 4 }} key={item.code}>
                                        <Box
                                            sx={{
                                                p: 2,
                                                height: '100%',
                                                borderRadius: '16px',
                                                bgcolor: 'rgba(255, 255, 255, 0.03)',
                                                border: '1px solid rgba(52, 211, 153, 0.14)',
                                            }}
                                        >
                                            <Typography
                                                className="geologic-mono"
                                                sx={{ fontSize: '0.58rem', fontWeight: 700, color: item.accent, letterSpacing: '0.1em', mb: 0.7 }}
                                            >
                                                {item.code}
                                            </Typography>
                                            <Typography
                                                className="geologic-display"
                                                sx={{ fontSize: '0.92rem', fontWeight: 700, color: '#ffffff', lineHeight: 1.25, mb: 0.7 }}
                                            >
                                                {item.title}
                                            </Typography>
                                            <Typography sx={{ fontSize: '0.76rem', color: '#94b8ad', lineHeight: 1.55 }}>
                                                {item.desc}
                                            </Typography>
                                        </Box>
                                    </Grid>
                                ))}
                            </Grid>
                        </Grid>
                    </Grid>
                </Box>
            </Container>
        </Box>
    );
}

const EXPEDITION_FRAMES = [
    {
        id: 'center',
        src: '/images/conference/hero/hero_bg_1770235015.jpeg',
        tag: '01 • MOUNT MERAPI',
        title: 'Active Stratovolcano Summit',
        scaleRange: [1, 3.35],
        xRange: ['0vw', '0vw'],
        yRange: ['0vh', '0vh'],
        boxSx: { width: '28vw', height: '30vh', top: '35vh', left: '36vw', zIndex: 5 },
    },
    {
        id: 'top-left',
        src: '/images/conference/geologic/volcanic_caldera_aerial.jpg',
        tag: '02 • CALDERA CRATER',
        title: 'Volcanic Fissure & Rim Dynamics',
        scaleRange: [1, 4.4],
        xRange: ['0vw', '-22vw'],
        yRange: ['0vh', '-18vh'],
        boxSx: { width: '24vw', height: '25vh', top: '13vh', left: '9vw', zIndex: 3 },
    },
    {
        id: 'top-right',
        src: '/images/conference/geologic/geothermal_valley.jpg',
        tag: '03 • GEOTHERMAL VALLEY',
        title: 'Clean Energy & Steam Reservoirs',
        scaleRange: [1, 4.9],
        xRange: ['0vw', '24vw'],
        yRange: ['0vh', '-15vh'],
        boxSx: { width: '25vw', height: '25vh', top: '13vh', left: '66vw', zIndex: 3 },
    },
    {
        id: 'bottom-left',
        src: '/images/conference/geologic/karst_strata_geopark.jpg',
        tag: '04 • GUNUNG SEWU GEOPARK',
        title: 'Sedimentary Strata & Karst Heritage',
        scaleRange: [1, 5.4],
        xRange: ['0vw', '-24vw'],
        yRange: ['0vh', '20vh'],
        boxSx: { width: '24vw', height: '26vh', top: '65vh', left: '12vw', zIndex: 4 },
    },
    {
        id: 'bottom-right',
        src: '/images/conference/geologic/mineral_core_specimen.jpg',
        tag: '05 • CRITICAL MINERALS',
        title: 'Basalt Core & Ore Mineralization',
        scaleRange: [1, 6.0],
        xRange: ['0vw', '23vw'],
        yRange: ['0vh', '18vh'],
        boxSx: { width: '23vw', height: '26vh', top: '64vh', left: '66vw', zIndex: 4 },
    },
];

function ZoomParallaxItem({ item, scrollYProgress, prefersReduced }) {
    const scale = useTransform(scrollYProgress, [0, 1], prefersReduced ? [1, 1] : item.scaleRange);
    const x = useTransform(scrollYProgress, [0, 1], prefersReduced ? ['0vw', '0vw'] : item.xRange);
    const y = useTransform(scrollYProgress, [0, 1], prefersReduced ? ['0vh', '0vh'] : item.yRange);
    const sideOpacity = useTransform(scrollYProgress, [0, 0.72, 0.96], item.id === 'center' ? [1, 1, 1] : [1, 0.9, 0.12]);
    const labelOpacity = useTransform(scrollYProgress, [0, 0.45], [1, 0]);

    return (
        <motion.div
            style={{
                position: 'absolute',
                inset: 0,
                display: 'block',
                scale,
                x,
                y,
                opacity: sideOpacity,
                transformOrigin: '50% 50%',
                pointerEvents: 'none',
                willChange: 'transform, opacity',
                zIndex: item.boxSx.zIndex,
            }}
        >
            <Box
                sx={{
                    position: 'absolute',
                    top: item.boxSx.top,
                    left: item.boxSx.left,
                    width: item.boxSx.width,
                    height: item.boxSx.height,
                    borderRadius: '16px',
                    overflow: 'hidden',
                    border:
                        item.id === 'center'
                            ? '1.5px solid rgba(52, 211, 153, 0.55)'
                            : '1px solid rgba(52, 211, 153, 0.25)',
                    boxShadow: '0 24px 60px rgba(0, 0, 0, 0.72)',
                    bgcolor: '#051511',
                }}
            >
                <Box
                    component="img"
                    src={item.src}
                    alt={item.title}
                    loading="lazy"
                    sx={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        display: 'block',
                    }}
                />
                <Box
                    sx={{
                        position: 'absolute',
                        inset: 0,
                        background: 'linear-gradient(180deg, rgba(3,13,11,0.05) 40%, rgba(3,13,11,0.82) 100%)',
                    }}
                />
                <motion.div
                    style={{
                        position: 'absolute',
                        left: 14,
                        right: 14,
                        bottom: 12,
                        opacity: labelOpacity,
                    }}
                >
                    <Typography
                        className="geologic-mono"
                        sx={{ fontSize: '0.58rem', fontWeight: 700, color: '#fbbf24', letterSpacing: '0.1em' }}
                    >
                        {item.tag}
                    </Typography>
                    <Typography
                        className="geologic-display"
                        sx={{ fontSize: '0.88rem', fontWeight: 700, color: '#ffffff', lineHeight: 1.2 }}
                    >
                        {item.title}
                    </Typography>
                </motion.div>
            </Box>
        </motion.div>
    );
}

/**
 * SHOWPIECE 2 — FULL-SCREEN STICKY ZOOM PARALLAX EXPEDITION (240vh Sticky Stage)
 * Desktop: 5 clean text-free geological photographs expand outward in 3D depth parallax as the
 *          central Mount Merapi frame zooms to full viewport immersion.
 * Mobile:  Clean stacked ParallaxImageFrame showcase.
 */
export function ZoomParallaxExpedition() {
    const stageRef = useRef(null);
    const prefersReduced = useReducedMotion();

    const { scrollYProgress } = useScroll({
        target: stageRef,
        offset: ['start start', 'end end'],
    });
    const smoothProgress = useSpring(scrollYProgress, { stiffness: 100, damping: 24 });

    const introHeaderOpacity = useTransform(smoothProgress, [0, 0.22], [1, 0]);
    const finalOverlayOpacity = useTransform(smoothProgress, [0.58, 0.88], [0, 1]);
    const finalOverlayY = useTransform(smoothProgress, [0.58, 0.88], prefersReduced ? [0, 0] : [28, 0]);

    return (
        <Box component="section" sx={{ position: 'relative', zIndex: 2, my: { xs: 4, md: 6 } }}>
            {/* Desktop Sticky 240vh Zoom Parallax Stage */}
            <Box
                ref={stageRef}
                sx={{
                    display: { xs: 'none', md: 'block' },
                    position: 'relative',
                    height: '240vh',
                }}
            >
                <Box
                    sx={{
                        position: 'sticky',
                        top: 0,
                        height: '100vh',
                        width: '100%',
                        overflow: 'hidden',
                        bgcolor: 'rgba(3, 13, 11, 0.65)',
                        borderTop: '1px solid rgba(52, 211, 153, 0.16)',
                        borderBottom: '1px solid rgba(52, 211, 153, 0.16)',
                    }}
                >
                    {/* Top Floating Intro Caption (fades cleanly as zoom begins) */}
                    <motion.div
                        style={{
                            position: 'absolute',
                            top: 86,
                            left: 0,
                            right: 0,
                            zIndex: 12,
                            textAlign: 'center',
                            pointerEvents: 'none',
                            opacity: introHeaderOpacity,
                        }}
                    >
                        <Chip
                            size="small"
                            label="YOGYAKARTA GEOSCIENCE EXPEDITION • SCROLL TO EXPLORE"
                            className="geologic-mono"
                            sx={{
                                bgcolor: 'rgba(3, 13, 11, 0.85)',
                                color: '#34d399',
                                border: '1px solid rgba(52, 211, 153, 0.4)',
                                fontWeight: 700,
                                fontSize: '0.66rem',
                                letterSpacing: '0.12em',
                                px: 1,
                            }}
                        />
                    </motion.div>

                    {/* 5 Multi-Speed Zoom Parallax Geological Photographs */}
                    {EXPEDITION_FRAMES.map((item) => (
                        <ZoomParallaxItem
                            key={item.id}
                            item={item}
                            scrollYProgress={smoothProgress}
                            prefersReduced={prefersReduced}
                        />
                    ))}

                    {/* Immersive Full-Screen Reveal Overlay at Peak Zoom */}
                    <motion.div
                        style={{
                            position: 'absolute',
                            inset: 0,
                            zIndex: 15,
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            textAlign: 'center',
                            padding: '0 32px',
                            background: 'radial-gradient(ellipse at center, rgba(3,13,11,0.38) 0%, rgba(3,13,11,0.78) 100%)',
                            pointerEvents: 'none',
                            opacity: finalOverlayOpacity,
                            y: finalOverlayY,
                        }}
                    >
                        <Typography
                            className="geologic-mono"
                            sx={{ fontSize: '0.76rem', fontWeight: 700, color: '#fbbf24', letterSpacing: '0.2em', mb: 1.4 }}
                        >
                            YOGYAKARTA GEOLOGICAL LABORATORY • 2026
                        </Typography>
                        <Typography
                            className="geologic-display"
                            sx={{
                                fontSize: { md: '3rem', lg: '4.2rem' },
                                fontWeight: 700,
                                color: '#ffffff',
                                maxWidth: 860,
                                lineHeight: 1.06,
                                textShadow: '0 12px 40px rgba(0,0,0,0.8)',
                            }}
                        >
                            Where Active Volcanism Meets Clean Energy &amp; Heritage
                        </Typography>
                    </motion.div>
                </Box>
            </Box>

            {/* Mobile Clean Stacked Image Parallax Gallery */}
            <Container maxWidth="lg" sx={{ display: { xs: 'block', md: 'none' }, py: 4 }}>
                <SectionStratumBadge depthLabel="FIELD EXPEDITION" stratumName="GEOLOGIC GALLERY" accent="#fbbf24" />
                <Grid container spacing={2}>
                    {EXPEDITION_FRAMES.map((item) => (
                        <Grid size={{ xs: 12, sm: 6 }} key={item.id}>
                            <ParallaxImageFrame
                                src={item.src}
                                alt={item.title}
                                speed={12}
                                height={220}
                                borderRadius="18px"
                                sx={{ border: '1px solid rgba(52, 211, 153, 0.24)' }}
                            >
                                <Box
                                    sx={{
                                        position: 'absolute',
                                        inset: 0,
                                        background: 'linear-gradient(180deg, transparent 35%, rgba(3,13,11,0.86) 100%)',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        justifyContent: 'flex-end',
                                        p: 2,
                                    }}
                                >
                                    <Typography className="geologic-mono" sx={{ fontSize: '0.62rem', color: '#fbbf24', fontWeight: 700 }}>
                                        {item.tag}
                                    </Typography>
                                    <Typography className="geologic-display" sx={{ fontSize: '1rem', color: '#ffffff', fontWeight: 700 }}>
                                        {item.title}
                                    </Typography>
                                </Box>
                            </ParallaxImageFrame>
                        </Grid>
                    ))}
                </Grid>
            </Container>
        </Box>
    );
}
