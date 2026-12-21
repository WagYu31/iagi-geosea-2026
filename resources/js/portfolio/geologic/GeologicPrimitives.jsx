import React, { useRef, useState, useEffect } from 'react';
import {
    motion,
    useMotionValue,
    useMotionTemplate,
    useSpring,
    useScroll,
    useTransform,
    useInView,
    useReducedMotion,
} from 'motion/react';
import { Box, Typography, Tooltip } from '@mui/material';

export const GEOLOGIC_STRATA = [
    { id: 'summit', depth: 0, label: 'VOLCANIC SUMMIT', code: '0m', accent: '#34d399', nav: 'Summit' },
    { id: 'afgeo', depth: 180, label: 'AFGEO TECTONIC PLATE', code: '-180m', accent: '#2dd4bf', nav: 'AFGEO' },
    { id: 'pillars', depth: 900, label: 'CORE LITHOSPHERE', code: '-900m', accent: '#10b981', nav: 'Pillars' },
    { id: 'timeline', depth: 1650, label: 'CHRONOSTRATIGRAPHY', code: '-1,650m', accent: '#f59e0b', nav: 'Timeline' },
    { id: 'speakers', depth: 2400, label: 'KEYNOTE FAULT ZONE', code: '-2,400m', accent: '#fbbf24', nav: 'Speakers' },
    { id: 'schedule', depth: 3200, label: 'EXPEDITION SCHEDULE', code: '-3,200m', accent: '#2dd4bf', nav: 'Schedule' },
    { id: 'documentation', depth: 3600, label: 'EVENT DOCUMENTATION', code: '-3,600m', accent: '#fbbf24', nav: 'Gallery' },
    { id: 'resources', depth: 4150, label: 'FIELD ARCHIVE & ALLIANCE', code: '-4,150m', accent: '#34d399', nav: 'Resources' },
    { id: 'basecamp', depth: 5200, label: 'BASECAMP YOGYAKARTA', code: '-5,200m', accent: '#f59e0b', nav: 'Venue & FAQ' },
];

/**
 * 21st.dev Cursor-Tracking Spotlight Card with subtle border luminescence & elevation lift
 */
export function SpotlightCard({
    children,
    spotlightColor = 'rgba(52, 211, 153, 0.16)',
    borderGlow = 'rgba(52, 211, 153, 0.38)',
    sx = {},
    className = '',
    onClick,
    ...rest
}) {
    const mouseX = useMotionValue(-300);
    const mouseY = useMotionValue(-300);
    const [hovered, setHovered] = useState(false);

    const handleMouseMove = (e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        mouseX.set(e.clientX - rect.left);
        mouseY.set(e.clientY - rect.top);
    };

    const background = useMotionTemplate`radial-gradient(360px circle at ${mouseX}px ${mouseY}px, ${spotlightColor}, transparent 72%)`;

    const innerLayoutSx =
        sx?.display === 'flex'
            ? {
                  display: 'flex',
                  flexDirection: sx.flexDirection,
                  justifyContent: sx.justifyContent,
                  alignItems: sx.alignItems,
                  gap: sx.gap,
              }
            : {};

    return (
        <Box
            component={motion.div}
            onMouseMove={handleMouseMove}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            whileHover={{ y: -4 }}
            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
            onClick={onClick}
            className={`geo-glass ${className}`}
            sx={{
                position: 'relative',
                overflow: 'hidden',
                borderRadius: '20px',
                borderColor: hovered ? borderGlow : 'rgba(52, 211, 153, 0.16)',
                transition: 'border-color 0.25s ease, box-shadow 0.25s ease',
                boxShadow: hovered
                    ? '0 22px 48px -18px rgba(0, 0, 0, 0.72), 0 0 24px rgba(16, 185, 129, 0.12)'
                    : '0 12px 32px -16px rgba(0, 0, 0, 0.55)',
                ...sx,
            }}
            {...rest}
        >
            <motion.div
                aria-hidden="true"
                style={{
                    position: 'absolute',
                    inset: 0,
                    pointerEvents: 'none',
                    opacity: hovered ? 1 : 0,
                    transition: 'opacity 0.28s ease',
                    background,
                    zIndex: 0,
                }}
            />
            <Box sx={{ position: 'relative', zIndex: 1, height: '100%', width: '100%', ...innerLayoutSx }}>{children}</Box>
        </Box>
    );
}

/**
 * 3D Interactive Perspective Tilt Card (Mouse-reactive depth)
 */
export function TiltCard3D({ children, maxTilt = 7, sx = {} }) {
    const prefersReduced = useReducedMotion();
    const rawX = useMotionValue(0);
    const rawY = useMotionValue(0);
    const rotateX = useSpring(rawX, { stiffness: 220, damping: 24 });
    const rotateY = useSpring(rawY, { stiffness: 220, damping: 24 });

    const handleMove = (e) => {
        if (prefersReduced) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        rawX.set(-py * maxTilt * 2);
        rawY.set(px * maxTilt * 2);
    };

    const handleLeave = () => {
        rawX.set(0);
        rawY.set(0);
    };

    return (
        <Box sx={{ perspective: '1100px', ...sx }}>
            <motion.div
                onMouseMove={handleMove}
                onMouseLeave={handleLeave}
                style={{
                    rotateX: prefersReduced ? 0 : rotateX,
                    rotateY: prefersReduced ? 0 : rotateY,
                    transformStyle: 'preserve-3d',
                }}
            >
                {children}
            </motion.div>
        </Box>
    );
}

/**
 * Masking Text Animation (Overflow-Mask Word/Line Curtain Reveal)
 * Each word rises smoothly out of an invisible horizontal mask slit with staggered rhythm.
 * Works both on-mount (trigger="mount", for Hero) and scroll-triggered (trigger="view").
 */
export function MaskedText({
    text,
    trigger = 'view',
    delay = 0,
    stagger = 0.045,
    component = 'span',
    sx = {},
    className = '',
    gradient = false,
}) {
    const prefersReduced = useReducedMotion();
    const containerRef = useRef(null);
    const isInView = useInView(containerRef, { once: true, amount: 0.05 });
    const shouldReveal = trigger === 'mount' || isInView;
    const words = String(text || '').split(/\s+/).filter(Boolean);

    if (prefersReduced) {
        return (
            <Box
                component={component}
                className={className}
                sx={{
                    ...(gradient
                        ? {
                              background: 'linear-gradient(90deg, #34d399 0%, #2dd4bf 45%, #fbbf24 100%)',
                              WebkitBackgroundClip: 'text',
                              WebkitTextFillColor: 'transparent',
                          }
                        : {}),
                    ...sx,
                }}
            >
                {text}
            </Box>
        );
    }

    return (
        <Box
            ref={containerRef}
            component={component}
            className={className}
            aria-label={text}
            sx={{
                display: 'inline-flex',
                flexWrap: 'wrap',
                columnGap: '0.28em',
                rowGap: '0.06em',
                ...sx,
            }}
        >
            {words.map((word, idx) => (
                <Box
                    key={`${word}-${idx}`}
                    component="span"
                    aria-hidden="true"
                    sx={{
                        display: 'inline-block',
                        overflow: 'hidden',
                        verticalAlign: 'bottom',
                        pb: '0.08em',
                        mb: '-0.08em',
                    }}
                >
                    <motion.span
                        initial={{ y: '112%', opacity: 0.001, rotateZ: 1.4 }}
                        animate={
                            shouldReveal
                                ? { y: '0%', opacity: 1, rotateZ: 0 }
                                : { y: '112%', opacity: 0.001, rotateZ: 1.4 }
                        }
                        transition={{
                            duration: 0.68,
                            delay: delay + idx * stagger,
                            ease: [0.16, 1, 0.3, 1],
                        }}
                        style={{
                            display: 'inline-block',
                            transformOrigin: '0% 100%',
                            ...(gradient
                                ? {
                                      background: 'linear-gradient(90deg, #34d399 0%, #2dd4bf 48%, #fbbf24 100%)',
                                      WebkitBackgroundClip: 'text',
                                      WebkitTextFillColor: 'transparent',
                                  }
                                : {}),
                        }}
                    >
                        {word}
                    </motion.span>
                </Box>
            ))}
        </Box>
    );
}

/**
 * Horizontal Clip-Path Wipe Mask Reveal (for callouts, subtitles, and tectonic banners)
 */
export function ClipWipeReveal({ children, trigger = 'view', delay = 0, sx = {} }) {
    const prefersReduced = useReducedMotion();
    if (prefersReduced) return <Box sx={sx}>{children}</Box>;

    return (
        <Box
            component={motion.div}
            initial={{ clipPath: 'inset(0 100% 0 0)', opacity: 0.4 }}
            {...(trigger === 'mount'
                ? { animate: { clipPath: 'inset(0 0% 0 0)', opacity: 1 } }
                : {
                      whileInView: { clipPath: 'inset(0 0% 0 0)', opacity: 1 },
                      viewport: { once: true, amount: 0.2 },
                  })}
            transition={{ duration: 0.82, delay, ease: [0.16, 1, 0.3, 1] }}
            sx={sx}
        >
            {children}
        </Box>
    );
}

/**
 * Scroll-Linked Image Parallax Frame
 * Moves the inner image across a clipped aperture on scroll + subtle clip-path entrance reveal.
 */
export function ParallaxImageFrame({
    src,
    alt = '',
    speed = 14,
    aspectRatio = '16 / 10',
    height,
    objectPosition = 'center center',
    objectFit = 'cover',
    borderRadius = '16px',
    sx = {},
    imgSx = {},
    children,
}) {
    const ref = useRef(null);
    const prefersReduced = useReducedMotion();
    const { scrollYProgress } = useScroll({
        target: ref,
        offset: ['start end', 'end start'],
    });

    const y = useTransform(
        scrollYProgress,
        [0, 1],
        prefersReduced ? ['0%', '0%'] : [`-${speed}%`, `${speed}%`]
    );
    const scale = useTransform(
        scrollYProgress,
        [0, 0.5, 1],
        prefersReduced ? [1, 1, 1] : [1.22, 1.13, 1.06]
    );

    return (
        <Box
            ref={ref}
            component={motion.div}
            initial={prefersReduced ? false : { clipPath: 'inset(8% 0% 8% 0% round 16px)', opacity: 0.7 }}
            whileInView={prefersReduced ? undefined : { clipPath: 'inset(0% 0% 0% 0% round 16px)', opacity: 1 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
            sx={{
                position: 'relative',
                overflow: 'hidden',
                borderRadius,
                aspectRatio: height ? undefined : aspectRatio,
                height,
                bgcolor: '#051511',
                ...sx,
            }}
        >
            <motion.img
                src={src}
                alt={alt}
                loading="lazy"
                style={{
                    width: '100%',
                    height: '100%',
                    objectFit,
                    objectPosition,
                    display: 'block',
                    y,
                    scale,
                    willChange: 'transform',
                    ...imgSx,
                }}
            />
            {children}
        </Box>
    );
}

/**
 * Scroll-Triggered Depth Reveal (respects reduced motion & never hides final state)
 */
export function DepthReveal({ children, delay = 0, y = 26, sx = {} }) {
    const prefersReduced = useReducedMotion();
    if (prefersReduced) {
        return <Box sx={sx}>{children}</Box>;
    }
    return (
        <Box
            component={motion.div}
            initial={{ opacity: 0, y }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.62, delay, ease: [0.22, 1, 0.36, 1] }}
            sx={sx}
        >
            {children}
        </Box>
    );
}

/**
 * Geological Stratum Header Badge with Depth Coordinates & Lithology Code
 */
export function SectionStratumBadge({ depthLabel, stratumName, accent = '#34d399', coordinates = '07°46\'55"S 110°24\'11"E' }) {
    return (
        <Box
            sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 1.2,
                px: 1.6,
                py: 0.6,
                borderRadius: '999px',
                bgcolor: 'rgba(6, 28, 23, 0.85)',
                border: `1px solid ${accent}44`,
                boxShadow: `0 0 22px ${accent}1f`,
                mb: 2,
                flexWrap: 'wrap',
            }}
        >
            <Box
                sx={{
                    width: 7,
                    height: 7,
                    borderRadius: '50%',
                    bgcolor: accent,
                    boxShadow: `0 0 8px ${accent}`,
                }}
            />
            <Typography
                className="geologic-mono"
                sx={{ fontSize: '0.68rem', fontWeight: 700, color: accent, letterSpacing: '0.09em' }}
            >
                {depthLabel}
            </Typography>
            <Box sx={{ width: '1px', height: 12, bgcolor: 'rgba(148, 184, 173, 0.28)' }} />
            <Typography
                className="geologic-mono"
                sx={{ fontSize: '0.68rem', fontWeight: 600, color: '#cbd5e1', letterSpacing: '0.08em' }}
            >
                {stratumName}
            </Typography>
            <Box sx={{ display: { xs: 'none', sm: 'inline-flex' }, alignItems: 'center', gap: 1 }}>
                <Box sx={{ width: '1px', height: 12, bgcolor: 'rgba(148, 184, 173, 0.28)' }} />
                <Typography
                    className="geologic-mono"
                    sx={{ fontSize: '0.64rem', color: 'rgba(148, 184, 173, 0.72)' }}
                >
                    {coordinates}
                </Typography>
            </Box>
        </Box>
    );
}

/**
 * Multi-Layer Parallax Geological Strata Divider SVG
 * Layers shift horizontally at distinct parallax speeds as the user scrolls past.
 */
export function StrataDivider({ flip = false, warm = false }) {
    const ref = useRef(null);
    const prefersReduced = useReducedMotion();
    const { scrollYProgress } = useScroll({
        target: ref,
        offset: ['start end', 'end start'],
    });
    const xLayer1 = useTransform(scrollYProgress, [0, 1], prefersReduced ? [0, 0] : [-28, 28]);
    const xLayer2 = useTransform(scrollYProgress, [0, 1], prefersReduced ? [0, 0] : [22, -22]);

    const strokeA = warm ? 'rgba(245, 158, 11, 0.34)' : 'rgba(52, 211, 153, 0.3)';
    const strokeB = warm ? 'rgba(251, 191, 36, 0.16)' : 'rgba(45, 212, 191, 0.16)';

    return (
        <Box
            ref={ref}
            aria-hidden="true"
            sx={{
                position: 'relative',
                height: { xs: 52, md: 76 },
                overflow: 'hidden',
                pointerEvents: 'none',
                transform: flip ? 'scaleX(-1)' : 'none',
                my: 1,
            }}
        >
            <motion.svg
                viewBox="0 0 1440 90"
                preserveAspectRatio="none"
                style={{
                    position: 'absolute',
                    inset: '-4px -40px',
                    width: 'calc(100% + 80px)',
                    height: '100%',
                    x: xLayer1,
                }}
            >
                <path
                    d="M0,42 C240,12 420,76 720,44 C1020,12 1220,66 1440,34"
                    fill="none"
                    stroke={strokeA}
                    strokeWidth="1.4"
                />
                <path
                    d="M0,58 C280,28 520,82 820,52 C1100,24 1280,74 1440,48"
                    fill="none"
                    stroke={strokeB}
                    strokeWidth="1"
                    strokeDasharray="6 6"
                />
            </motion.svg>
            <motion.svg
                viewBox="0 0 1440 90"
                preserveAspectRatio="none"
                style={{
                    position: 'absolute',
                    inset: '0 -40px',
                    width: 'calc(100% + 80px)',
                    height: '100%',
                    x: xLayer2,
                }}
            >
                <path
                    d="M0,72 C220,46 480,86 760,58 C1040,30 1240,78 1440,56 L1440,90 L0,90 Z"
                    fill={warm ? 'rgba(245, 158, 11, 0.03)' : 'rgba(16, 185, 129, 0.035)'}
                />
            </motion.svg>
        </Box>
    );
}

/**
 * Interactive Floating Stratigraphic Depth Gauge HUD (Desktop right rail)
 * Tracks real-time scroll depth (0m -> -5,200m) and lets users click any stratum to jump directly.
 */
export function StrataDepthHUD({ scrollProgress, activeStratumIndex }) {
    const [depthMeters, setDepthMeters] = useState(0);
    const smoothProgress = useSpring(scrollProgress, { stiffness: 140, damping: 24 });

    useEffect(() => {
        return smoothProgress.on('change', (v) => {
            setDepthMeters(Math.round(Math.max(0, Math.min(1, v)) * 5200));
        });
    }, [smoothProgress]);

    const active = GEOLOGIC_STRATA[activeStratumIndex] || GEOLOGIC_STRATA[0];

    const jumpTo = (id) => {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    return (
        <Box
            aria-label="Geological depth navigator"
            sx={{
                position: 'fixed',
                right: 14,
                top: '50%',
                transform: 'translateY(-50%)',
                zIndex: 1100,
                display: { xs: 'none', lg: 'flex' },
                flexDirection: 'column',
                alignItems: 'flex-end',
                gap: 1,
                pointerEvents: 'auto',
            }}
        >
            {/* Telemetry Readout Pill */}
            <Box
                className="geo-glass"
                sx={{
                    px: 1.4,
                    py: 0.9,
                    borderRadius: '14px',
                    minWidth: 146,
                    textAlign: 'right',
                    borderColor: `${active.accent}44`,
                    boxShadow: '0 10px 28px rgba(0,0,0,0.45)',
                }}
            >
                <Typography
                    className="geologic-mono"
                    sx={{ fontSize: '0.58rem', color: 'rgba(148,184,173,0.75)', letterSpacing: '0.1em' }}
                >
                    CORE DEPTH
                </Typography>
                <Typography
                    className="geologic-mono"
                    sx={{
                        fontSize: '1.05rem',
                        fontWeight: 700,
                        color: active.accent,
                        lineHeight: 1.15,
                        fontVariantNumeric: 'tabular-nums',
                    }}
                >
                    {depthMeters === 0 ? '0 m' : `-${depthMeters.toLocaleString('en-US')} m`}
                </Typography>
                <Typography
                    className="geologic-mono"
                    sx={{ fontSize: '0.56rem', color: '#e2e8f0', letterSpacing: '0.07em', mt: 0.25 }}
                >
                    {active.label}
                </Typography>
            </Box>

            {/* Vertical Borehole Depth Scale */}
            <Box
                className="geo-glass"
                sx={{
                    py: 1.4,
                    px: 1.1,
                    borderRadius: '999px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 1.1,
                    position: 'relative',
                }}
            >
                {GEOLOGIC_STRATA.map((st, idx) => {
                    const isActive = idx === activeStratumIndex;
                    return (
                        <Tooltip
                            key={st.id}
                            title={`${st.code} • ${st.label}`}
                            placement="left"
                            arrow
                        >
                            <Box
                                component="button"
                                type="button"
                                onClick={() => jumpTo(st.id)}
                                aria-label={`Jump to ${st.nav} (${st.code})`}
                                sx={{
                                    width: isActive ? 12 : 7,
                                    height: isActive ? 12 : 7,
                                    p: 0,
                                    border: 'none',
                                    borderRadius: '999px',
                                    cursor: 'pointer',
                                    bgcolor: isActive ? st.accent : 'rgba(148, 184, 173, 0.38)',
                                    boxShadow: isActive ? `0 0 12px ${st.accent}` : 'none',
                                    transition: 'all 0.25s cubic-bezier(0.22, 1, 0.36, 1)',
                                    '&:hover': {
                                        bgcolor: st.accent,
                                        transform: 'scale(1.3)',
                                    },
                                }}
                            />
                        </Tooltip>
                    );
                })}
            </Box>
        </Box>
    );
}
