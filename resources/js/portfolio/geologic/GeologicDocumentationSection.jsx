import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
    Box,
    Container,
    Typography,
    Grid,
    Chip,
    Button,
    Stack,
    Dialog,
    DialogContent,
    IconButton,
} from '@mui/material';
import PhotoLibraryRoundedIcon from '@mui/icons-material/PhotoLibraryRounded';
import PlayArrowRoundedIcon from '@mui/icons-material/PlayArrowRounded';
import OpenInNewRoundedIcon from '@mui/icons-material/OpenInNewRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import ChevronLeftRoundedIcon from '@mui/icons-material/ChevronLeftRounded';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import MovieFilterRoundedIcon from '@mui/icons-material/MovieFilterRounded';
import ZoomInRoundedIcon from '@mui/icons-material/ZoomInRounded';

import { DepthReveal, MaskedText, SectionStratumBadge, SpotlightCard } from './GeologicPrimitives';

const DRIVE_ARCHIVE_URL = 'https://drive.google.com/drive/folders/1dNy4DfYvcOQSzDcoUW9aSWPT5Cj6WFAg';

const CURATED_PHOTOS = [
    {
        id: 'opening-stage',
        src: '/images/conference/documentation/doc_01_opening_ceremony.jpg',
        title: 'Grand Opening Ceremony — Main Stage',
        caption: 'Distinguished national & ASEAN geoscience leaders inaugurating the 55th PIT IAGI & GEOSEA XIX 2026 at Royal Ambarrukmo Yogyakarta.',
        category: 'Opening & Plenary',
        day: 'DAY 1 • 3 NOV',
        accent: '#fbbf24',
        featured: true,
    },
    {
        id: 'geosea-handover',
        src: '/images/conference/documentation/doc_04_geosea_handover.jpg',
        title: 'GEOSEA Leadership Handover: Indonesia → Philippines',
        caption: 'Historic regional federation handover ceremony transferring the GEOSEA presidency banner between Indonesia and the Philippines.',
        category: 'GEOSEA & Scientific',
        day: 'DAY 2 • 4 NOV',
        accent: '#34d399',
        featured: true,
    },
    {
        id: 'cultural-wayang',
        src: '/images/conference/documentation/doc_02_cultural_wayang_launch.jpg',
        title: 'Symbolic Javanese Wayang Inauguration',
        caption: 'Traditional Yogyakarta wayang gunungan launch celebrating cultural heritage alongside earth science innovation.',
        category: 'Opening & Plenary',
        day: 'DAY 1 • 3 NOV',
        accent: '#fbbf24',
    },
    {
        id: 'ceo-talks',
        src: '/images/conference/documentation/doc_03_ceo_panel_talks.jpg',
        title: 'CEO Talks & Energy Executive Panel',
        caption: 'Energy sector executives discussing critical minerals, geothermal transition, and regional policy resilience.',
        category: 'Opening & Plenary',
        day: 'DAY 1 • 3 NOV',
        accent: '#2dd4bf',
    },
    {
        id: 'plenary-ballroom',
        src: '/images/conference/documentation/doc_05_plenary_ballroom.jpg',
        title: 'Packed International Plenary Ballroom',
        caption: 'More than 1,338 geoscientists, delegates, and international guests gathered inside the Royal Ambarrukmo Grand Ballroom.',
        category: 'GEOSEA & Scientific',
        day: 'DAY 2 • 4 NOV',
        accent: '#34d399',
    },
    {
        id: 'technical-oral',
        src: '/images/conference/documentation/doc_06_technical_session.jpg',
        title: 'Parallel Technical Oral Presentations',
        caption: 'Peer-reviewed technical research presentations covering frontier basins, volcanology, and subsurface modeling.',
        category: 'GEOSEA & Scientific',
        day: 'DAY 2 • 4 NOV',
        accent: '#2dd4bf',
    },
    {
        id: 'exhibition-booths',
        src: '/images/conference/documentation/doc_07_exhibition_booths.jpg',
        title: 'Industry & Geoscience Exhibition Arena',
        caption: 'Interactive corporate exhibition hall showcasing energy technology, mining innovation, and institutional partners.',
        category: 'Expo & Heritage',
        day: 'DAY 1 • 3 NOV',
        accent: '#34d399',
    },
    {
        id: 'poster-dialogue',
        src: '/images/conference/documentation/doc_08_poster_dialogue.jpg',
        title: 'Scientific Poster Session & Jury Review',
        caption: 'Direct academic dialogue and live onsite rubric evaluation across geological heritage and exploration poster tracks.',
        category: 'Expo & Heritage',
        day: 'DAY 1 • 3 NOV',
        accent: '#2dd4bf',
    },
    {
        id: 'ice-breaking-pendopo',
        src: '/images/conference/documentation/doc_09_ice_breaking_pendopo.jpg',
        title: 'Ice Breaking Night — Srawung at Geojakarta',
        caption: 'Welcome evening inside the historic Royal Ambarrukmo Pendopo connecting ASEAN delegations ahead of main sessions.',
        category: 'Expo & Heritage',
        day: 'DAY 0 • 2 NOV',
        accent: '#fbbf24',
    },
    {
        id: 'geothermal-launch',
        src: '/images/conference/documentation/doc_10_geothermal_launch.jpg',
        title: 'Special Session: Geothermal Community Launching',
        caption: 'Launching Indonesia’s collaborative geothermal geoscience community for clean energy acceleration.',
        category: 'Awards & Finale',
        day: 'DAY 2 • 4 NOV',
        accent: '#34d399',
    },
    {
        id: 'closing-finale',
        src: '/images/conference/documentation/doc_11_closing_finale.jpg',
        title: 'Grand Closing Ceremony & Cultural Showcase',
        caption: 'Illuminated closing celebration honoring Best Oral, Best Poster, and Pengda IAGI Award recipients.',
        category: 'Awards & Finale',
        day: 'DAY 3 • 5 NOV',
        accent: '#fbbf24',
    },
    {
        id: 'committee-finale',
        src: '/images/conference/documentation/doc_12_committee_celebration.jpg',
        title: 'Organizing Committee & Crew Celebration',
        caption: 'The dedicated PIT IAGI – GEOSEA XIX 2026 organizing committee celebrating a landmark international congress in Yogyakarta.',
        category: 'Awards & Finale',
        day: 'DAY 3 • 5 NOV',
        accent: '#34d399',
    },
];

const OFFICIAL_FILMS = [
    {
        id: 'aftermovie',
        driveId: '1Emv3feVSccEANueaB63hZUtpCtf0OILn',
        tag: 'OFFICIAL AFTERMOVIE',
        title: 'PIT IAGI – GEOSEA XIX 2026',
        sub: 'Full 4-day convention highlights',
        poster: '/images/conference/documentation/doc_01_opening_ceremony.jpg',
        accent: '#fbbf24',
    },
    {
        id: 'sri-sultan',
        driveId: '1nPa38k2jFquiDa_Zwq3BJB0kVwDz9gV8',
        tag: 'ROYAL ADDRESS',
        title: 'Sambutan Sri Sultan HB X',
        sub: 'Governor of D.I. Yogyakarta',
        poster: '/images/conference/documentation/doc_02_cultural_wayang_launch.jpg',
        accent: '#34d399',
    },
    {
        id: 'sameday-d1',
        driveId: '11atn-mbwa6GMn0qa2XZ1-SBB_Op8adIP',
        tag: 'SAME-DAY EDIT • D1',
        title: 'Opening & Plenary Recap',
        sub: 'Ceremony, CEO Talks & Expo',
        poster: '/images/conference/documentation/doc_03_ceo_panel_talks.jpg',
        accent: '#2dd4bf',
    },
    {
        id: 'sameday-full',
        driveId: '1WZrwLUUFmhi2bi349Ob4pEoA715uKh0b',
        tag: 'CONGRESS REEL',
        title: 'Same-Day Full Highlights',
        sub: 'Yogyakarta Congress Recap',
        poster: '/images/conference/documentation/doc_11_closing_finale.jpg',
        accent: '#fbbf24',
    },
];

const FILTER_TABS = [
    'All Highlights',
    'Opening & Plenary',
    'GEOSEA & Scientific',
    'Expo & Heritage',
    'Awards & Finale',
];

export default function GeologicDocumentationSection() {
    const [activeFilter, setActiveFilter] = useState('All Highlights');
    const [lightboxIndex, setLightboxIndex] = useState(null);
    const [activeFilm, setActiveFilm] = useState(null);

    const visiblePhotos =
        activeFilter === 'All Highlights'
            ? CURATED_PHOTOS
            : CURATED_PHOTOS.filter((p) => p.category === activeFilter);

    const handleStep = useCallback(
        (delta) => {
            setLightboxIndex((prev) => {
                if (prev === null) return null;
                return (prev + delta + visiblePhotos.length) % visiblePhotos.length;
            });
        },
        [visiblePhotos.length]
    );

    useEffect(() => {
        if (lightboxIndex === null) return;
        const onKey = (e) => {
            if (e.key === 'ArrowRight') handleStep(1);
            else if (e.key === 'ArrowLeft') handleStep(-1);
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [lightboxIndex, handleStep]);

    const getGridSize = (index) => {
        if (activeFilter !== 'All Highlights') {
            return { xs: 12, sm: 6, md: 4 };
        }
        // Balanced 12-card editorial bento: Row 1 (2x6) + Row 2-3 (6x4) + Row 4 (4x3) = zero orphans!
        if (index < 2) return { xs: 12, md: 6 };
        if (index < 8) return { xs: 12, sm: 6, md: 4 };
        return { xs: 12, sm: 6, md: 3 };
    };

    const currentPhoto = lightboxIndex !== null ? visiblePhotos[lightboxIndex] : null;

    return (
        <Box
            id="documentation"
            component="section"
            className="geo-section-lazy"
            sx={{ position: 'relative', zIndex: 2, py: { xs: 8, md: 12 } }}
        >
            <Container maxWidth="lg">
                {/* Header */}
                <DepthReveal sx={{ textAlign: 'center', mb: 4.5 }}>
                    <SectionStratumBadge
                        depthLabel="DEPTH -3,600M"
                        stratumName="EVENT DOCUMENTATION ARCHIVE"
                        accent="#fbbf24"
                    />
                    <Box sx={{ display: 'flex', justifyContent: 'center', mb: 1.4 }}>
                        <MaskedText
                            component="h2"
                            className="geologic-display"
                            text="Moments from Yogyakarta 2026"
                            sx={{
                                fontSize: { xs: '2rem', md: '3rem' },
                                fontWeight: 700,
                                color: '#ffffff',
                                justifyContent: 'center',
                                m: 0,
                            }}
                        />
                    </Box>
                    <Typography sx={{ color: '#94b8ad', maxWidth: 680, mx: 'auto', fontSize: { xs: '0.92rem', md: '1.02rem' } }}>
                        Curated highlights selected from 8,500+ official photographs and films captured across four days of 55th PIT IAGI &amp; GEOSEA XIX at Royal Ambarrukmo Yogyakarta.
                    </Typography>
                </DepthReveal>

                {/* Filter Bar + Full Google Drive Archive CTA */}
                <Box
                    sx={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 1.5,
                        mb: 3.5,
                    }}
                >
                    <Stack direction="row" spacing={0.9} flexWrap="wrap" sx={{ gap: 0.9 }}>
                        {FILTER_TABS.map((tab) => {
                            const active = activeFilter === tab;
                            const count =
                                tab === 'All Highlights'
                                    ? CURATED_PHOTOS.length
                                    : CURATED_PHOTOS.filter((p) => p.category === tab).length;
                            return (
                                <Button
                                    key={tab}
                                    size="small"
                                    onClick={() => {
                                        setActiveFilter(tab);
                                        setLightboxIndex(null);
                                    }}
                                    sx={{
                                        borderRadius: '999px',
                                        px: 1.8,
                                        py: 0.65,
                                        textTransform: 'none',
                                        fontSize: '0.78rem',
                                        fontWeight: 700,
                                        color: active ? '#03120e' : '#cbd5e1',
                                        bgcolor: active ? '#34d399' : 'rgba(6, 24, 20, 0.85)',
                                        border: active
                                            ? '1px solid #34d399'
                                            : '1px solid rgba(52, 211, 153, 0.22)',
                                        '&:hover': {
                                            bgcolor: active ? '#6ee7b7' : 'rgba(16, 185, 129, 0.16)',
                                        },
                                    }}
                                >
                                    {tab} ({count})
                                </Button>
                            );
                        })}
                    </Stack>

                    <Button
                        component="a"
                        href={DRIVE_ARCHIVE_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        size="small"
                        variant="outlined"
                        startIcon={<PhotoLibraryRoundedIcon sx={{ fontSize: 16 }} />}
                        endIcon={<OpenInNewRoundedIcon sx={{ fontSize: 14 }} />}
                        sx={{
                            borderRadius: '999px',
                            px: 2.1,
                            py: 0.7,
                            textTransform: 'none',
                            fontWeight: 700,
                            fontSize: '0.78rem',
                            color: '#fbbf24',
                            borderColor: 'rgba(251, 191, 36, 0.44)',
                            bgcolor: 'rgba(251, 191, 36, 0.08)',
                            '&:hover': {
                                borderColor: '#fbbf24',
                                bgcolor: 'rgba(251, 191, 36, 0.18)',
                            },
                        }}
                    >
                        Full Archive (8,500+ Files)
                    </Button>
                </Box>

                {/* Editorial Bento Photo Grid (12 Curated 3:2 DSLR Highlights) */}
                <Grid container spacing={2} sx={{ mb: 6 }}>
                    <AnimatePresence mode="popLayout">
                        {visiblePhotos.map((photo, idx) => {
                            const isFeatured = activeFilter === 'All Highlights' && idx < 2;
                            const isCompact = activeFilter === 'All Highlights' && idx >= 8;
                            return (
                                <Grid size={getGridSize(idx)} key={photo.id}>
                                    <motion.div
                                        layout
                                        initial={{ opacity: 0, y: 16 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, scale: 0.96 }}
                                        transition={{ duration: 0.35, delay: Math.min(idx * 0.03, 0.2) }}
                                        style={{ height: '100%' }}
                                    >
                                        <Box
                                            role="button"
                                            tabIndex={0}
                                            aria-label={`View ${photo.title}`}
                                            onClick={() => setLightboxIndex(idx)}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter' || e.key === ' ') {
                                                    e.preventDefault();
                                                    setLightboxIndex(idx);
                                                }
                                            }}
                                            sx={{
                                                position: 'relative',
                                                borderRadius: '18px',
                                                overflow: 'hidden',
                                                cursor: 'pointer',
                                                aspectRatio: isFeatured ? '16 / 10' : '3 / 2',
                                                bgcolor: '#051511',
                                                border: '1px solid rgba(52, 211, 153, 0.22)',
                                                boxShadow: '0 14px 36px rgba(0, 0, 0, 0.45)',
                                                transition: 'border-color 0.25s ease, transform 0.28s ease',
                                                '&:hover': {
                                                    borderColor: photo.accent,
                                                    transform: 'translateY(-3px)',
                                                    '& img': { transform: 'scale(1.05)' },
                                                    '& .doc-zoom-pill': { opacity: 1 },
                                                },
                                            }}
                                        >
                                            <Box
                                                component="img"
                                                src={photo.src}
                                                alt={photo.title}
                                                loading="lazy"
                                                decoding="async"
                                                sx={{
                                                    width: '100%',
                                                    height: '100%',
                                                    objectFit: 'cover',
                                                    display: 'block',
                                                    transition: 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)',
                                                }}
                                            />

                                            {/* Legible Bottom Editorial Scrim */}
                                            <Box
                                                sx={{
                                                    position: 'absolute',
                                                    inset: 0,
                                                    background:
                                                        'linear-gradient(180deg, rgba(3,13,11,0.12) 0%, rgba(3,13,11,0.06) 44%, rgba(3,13,11,0.88) 100%)',
                                                    pointerEvents: 'none',
                                                }}
                                            />

                                            {/* Top Badges */}
                                            <Box
                                                sx={{
                                                    position: 'absolute',
                                                    top: 12,
                                                    left: 12,
                                                    right: 12,
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'space-between',
                                                }}
                                            >
                                                <Chip
                                                    size="small"
                                                    label={photo.day}
                                                    className="geologic-mono"
                                                    sx={{
                                                        height: 22,
                                                        fontSize: '0.6rem',
                                                        fontWeight: 700,
                                                        bgcolor: 'rgba(3, 13, 11, 0.84)',
                                                        color: photo.accent,
                                                        border: `1px solid ${photo.accent}66`,
                                                    }}
                                                />
                                                <Box
                                                    className="doc-zoom-pill"
                                                    sx={{
                                                        width: 30,
                                                        height: 30,
                                                        borderRadius: '50%',
                                                        bgcolor: 'rgba(3, 13, 11, 0.82)',
                                                        border: '1px solid rgba(255,255,255,0.22)',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        color: '#ffffff',
                                                        opacity: 0.72,
                                                        transition: 'opacity 0.2s ease',
                                                    }}
                                                >
                                                    <ZoomInRoundedIcon sx={{ fontSize: 16 }} />
                                                </Box>
                                            </Box>

                                            {/* Bottom Caption */}
                                            <Box
                                                sx={{
                                                    position: 'absolute',
                                                    left: isCompact ? 12 : 16,
                                                    right: isCompact ? 12 : 16,
                                                    bottom: isCompact ? 12 : 14,
                                                }}
                                            >
                                                <Typography
                                                    className="geologic-mono"
                                                    sx={{
                                                        fontSize: '0.58rem',
                                                        fontWeight: 700,
                                                        color: photo.accent,
                                                        letterSpacing: '0.1em',
                                                        textTransform: 'uppercase',
                                                        mb: 0.25,
                                                    }}
                                                >
                                                    {photo.category}
                                                </Typography>
                                                <Typography
                                                    className="geologic-display"
                                                    sx={{
                                                        fontWeight: 700,
                                                        fontSize: isFeatured ? { xs: '1.06rem', md: '1.22rem' } : isCompact ? '0.86rem' : '0.96rem',
                                                        color: '#ffffff',
                                                        lineHeight: 1.22,
                                                    }}
                                                >
                                                    {photo.title}
                                                </Typography>
                                                {isFeatured && (
                                                    <Typography
                                                        sx={{
                                                            fontSize: '0.78rem',
                                                            color: '#cbd5e1',
                                                            mt: 0.45,
                                                            lineHeight: 1.45,
                                                            display: { xs: 'none', sm: 'block' },
                                                        }}
                                                    >
                                                        {photo.caption}
                                                    </Typography>
                                                )}
                                            </Box>
                                        </Box>
                                    </motion.div>
                                </Grid>
                            );
                        })}
                    </AnimatePresence>
                </Grid>

                {/* Official Video Highlight Reels (Zero-Bandwidth On-Demand Drive Cinema Player) */}
                <DepthReveal>
                    <Box
                        className="geo-glass"
                        sx={{
                            p: { xs: 2.2, md: 3 },
                            borderRadius: '22px',
                            border: '1px solid rgba(251, 191, 36, 0.24)',
                        }}
                    >
                        <Box
                            sx={{
                                display: 'flex',
                                flexDirection: { xs: 'column', sm: 'row' },
                                alignItems: { xs: 'flex-start', sm: 'center' },
                                justifyContent: 'space-between',
                                gap: 1,
                                mb: 2.4,
                            }}
                        >
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2 }}>
                                <MovieFilterRoundedIcon sx={{ color: '#fbbf24', fontSize: 20 }} />
                                <Typography className="geologic-mono" sx={{ fontSize: '0.7rem', fontWeight: 700, color: '#ffffff', letterSpacing: '0.12em' }}>
                                    OFFICIAL CONGRESS FILMS &amp; SAME-DAY EDITS
                                </Typography>
                            </Box>
                            <Typography className="geologic-mono" sx={{ fontSize: '0.64rem', color: '#94b8ad' }}>
                                CLICK ANY REEL TO WATCH IN FULL HD
                            </Typography>
                        </Box>

                        <Grid container spacing={2} alignItems="stretch">
                            {OFFICIAL_FILMS.map((film) => (
                                <Grid size={{ xs: 12, sm: 6, md: 3 }} key={film.id} sx={{ display: 'flex' }}>
                                    <SpotlightCard
                                        spotlightColor={`${film.accent}24`}
                                        borderGlow={`${film.accent}66`}
                                        onClick={() => setActiveFilm(film)}
                                        sx={{
                                            width: '100%',
                                            height: '100%',
                                            cursor: 'pointer',
                                            display: 'flex',
                                            flexDirection: 'column',
                                        }}
                                    >
                                        <Box sx={{ position: 'relative', aspectRatio: '16 / 9', overflow: 'hidden', bgcolor: '#030d0b' }}>
                                            <Box
                                                component="img"
                                                src={film.poster}
                                                alt={film.title}
                                                loading="lazy"
                                                decoding="async"
                                                sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', opacity: 0.78 }}
                                            />
                                            <Box
                                                sx={{
                                                    position: 'absolute',
                                                    inset: 0,
                                                    background: 'linear-gradient(180deg, rgba(3,13,11,0.18) 0%, rgba(3,13,11,0.68) 100%)',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                }}
                                            >
                                                <Box
                                                    sx={{
                                                        width: 48,
                                                        height: 48,
                                                        borderRadius: '50%',
                                                        bgcolor: film.accent,
                                                        color: '#03120e',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        boxShadow: `0 0 28px ${film.accent}88`,
                                                    }}
                                                >
                                                    <PlayArrowRoundedIcon sx={{ fontSize: 28 }} />
                                                </Box>
                                            </Box>
                                            <Chip
                                                size="small"
                                                label={film.tag}
                                                className="geologic-mono"
                                                sx={{
                                                    position: 'absolute',
                                                    top: 8,
                                                    left: 8,
                                                    height: 20,
                                                    fontSize: '0.56rem',
                                                    fontWeight: 800,
                                                    bgcolor: 'rgba(3, 13, 11, 0.85)',
                                                    color: film.accent,
                                                    border: `1px solid ${film.accent}55`,
                                                }}
                                            />
                                        </Box>
                                        <Box sx={{ p: 1.8 }}>
                                            <Typography className="geologic-display" sx={{ fontWeight: 700, fontSize: '0.92rem', color: '#ffffff', lineHeight: 1.25 }}>
                                                {film.title}
                                            </Typography>
                                            <Typography sx={{ fontSize: '0.74rem', color: '#94b8ad', mt: 0.35 }}>
                                                {film.sub}
                                            </Typography>
                                        </Box>
                                    </SpotlightCard>
                                </Grid>
                            ))}
                        </Grid>
                    </Box>
                </DepthReveal>

                {/* Full-Screen Photo Lightbox Dialog */}
                <Dialog
                    open={Boolean(currentPhoto)}
                    onClose={() => setLightboxIndex(null)}
                    maxWidth="md"
                    fullWidth
                    PaperProps={{
                        sx: {
                            borderRadius: '20px',
                            bgcolor: '#04120f',
                            color: '#ffffff',
                            border: '1px solid rgba(52, 211, 153, 0.3)',
                            overflow: 'hidden',
                        },
                    }}
                >
                    {currentPhoto && (
                        <DialogContent sx={{ p: 0, position: 'relative' }}>
                            <IconButton
                                aria-label="Close gallery preview"
                                onClick={() => setLightboxIndex(null)}
                                sx={{
                                    position: 'absolute',
                                    top: 12,
                                    right: 12,
                                    zIndex: 4,
                                    bgcolor: 'rgba(3, 13, 11, 0.78)',
                                    color: '#ffffff',
                                    '&:hover': { bgcolor: 'rgba(16, 185, 129, 0.32)' },
                                }}
                            >
                                <CloseRoundedIcon />
                            </IconButton>

                            <Box sx={{ position: 'relative', bgcolor: '#020807' }}>
                                <Box
                                    component="img"
                                    src={currentPhoto.src}
                                    alt={currentPhoto.title}
                                    sx={{ width: '100%', maxHeight: '72vh', objectFit: 'contain', display: 'block', mx: 'auto' }}
                                />
                                <IconButton
                                    aria-label="Previous photo"
                                    onClick={() => handleStep(-1)}
                                    sx={{
                                        position: 'absolute',
                                        left: 12,
                                        top: '50%',
                                        transform: 'translateY(-50%)',
                                        bgcolor: 'rgba(3, 13, 11, 0.78)',
                                        color: '#ffffff',
                                        '&:hover': { bgcolor: 'rgba(16, 185, 129, 0.35)' },
                                    }}
                                >
                                    <ChevronLeftRoundedIcon />
                                </IconButton>
                                <IconButton
                                    aria-label="Next photo"
                                    onClick={() => handleStep(1)}
                                    sx={{
                                        position: 'absolute',
                                        right: 12,
                                        top: '50%',
                                        transform: 'translateY(-50%)',
                                        bgcolor: 'rgba(3, 13, 11, 0.78)',
                                        color: '#ffffff',
                                        '&:hover': { bgcolor: 'rgba(16, 185, 129, 0.35)' },
                                    }}
                                >
                                    <ChevronRightRoundedIcon />
                                </IconButton>
                            </Box>

                            <Box sx={{ p: { xs: 2, md: 2.8 }, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 2, flexWrap: 'wrap' }}>
                                <Box sx={{ maxWidth: 640 }}>
                                    <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.7 }}>
                                        <Chip
                                            size="small"
                                            label={currentPhoto.day}
                                            className="geologic-mono"
                                            sx={{ height: 22, fontSize: '0.62rem', fontWeight: 700, bgcolor: 'rgba(251,191,36,0.14)', color: '#fbbf24' }}
                                        />
                                        <Typography className="geologic-mono" sx={{ fontSize: '0.66rem', color: '#34d399', fontWeight: 700 }}>
                                            {currentPhoto.category}
                                        </Typography>
                                    </Stack>
                                    <Typography className="geologic-display" sx={{ fontWeight: 700, fontSize: '1.2rem', color: '#ffffff', mb: 0.5 }}>
                                        {currentPhoto.title}
                                    </Typography>
                                    <Typography sx={{ fontSize: '0.84rem', color: '#94b8ad', lineHeight: 1.55 }}>
                                        {currentPhoto.caption}
                                    </Typography>
                                </Box>
                                <Typography className="geologic-mono" sx={{ fontSize: '0.74rem', color: '#94b8ad', fontWeight: 700 }}>
                                    {String(lightboxIndex + 1).padStart(2, '0')} / {String(visiblePhotos.length).padStart(2, '0')}
                                </Typography>
                            </Box>
                        </DialogContent>
                    )}
                </Dialog>

                {/* Official Video Cinema Modal */}
                <Dialog
                    open={Boolean(activeFilm)}
                    onClose={() => setActiveFilm(null)}
                    maxWidth="md"
                    fullWidth
                    PaperProps={{
                        sx: {
                            borderRadius: '20px',
                            bgcolor: '#04120f',
                            color: '#ffffff',
                            border: '1px solid rgba(251, 191, 36, 0.35)',
                            overflow: 'hidden',
                        },
                    }}
                >
                    {activeFilm && (
                        <DialogContent sx={{ p: 0 }}>
                            <Box
                                sx={{
                                    px: 2.4,
                                    py: 1.6,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    borderBottom: '1px solid rgba(52, 211, 153, 0.16)',
                                }}
                            >
                                <Box>
                                    <Typography className="geologic-mono" sx={{ fontSize: '0.6rem', color: activeFilm.accent, fontWeight: 700 }}>
                                        {activeFilm.tag}
                                    </Typography>
                                    <Typography className="geologic-display" sx={{ fontWeight: 700, fontSize: '1.05rem', color: '#ffffff' }}>
                                        {activeFilm.title}
                                    </Typography>
                                </Box>
                                <Stack direction="row" spacing={1} alignItems="center">
                                    <Button
                                        component="a"
                                        href={`https://drive.google.com/file/d/${activeFilm.driveId}/view`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        size="small"
                                        endIcon={<OpenInNewRoundedIcon sx={{ fontSize: 14 }} />}
                                        sx={{ textTransform: 'none', color: '#34d399', fontWeight: 700, fontSize: '0.76rem' }}
                                    >
                                        Open in Drive
                                    </Button>
                                    <IconButton onClick={() => setActiveFilm(null)} sx={{ color: '#cbd5e1' }}>
                                        <CloseRoundedIcon />
                                    </IconButton>
                                </Stack>
                            </Box>
                            <Box sx={{ position: 'relative', width: '100%', aspectRatio: '16 / 9', bgcolor: '#000000' }}>
                                <iframe
                                    title={activeFilm.title}
                                    src={`https://drive.google.com/file/d/${activeFilm.driveId}/preview`}
                                    width="100%"
                                    height="100%"
                                    allow="autoplay; fullscreen"
                                    style={{ border: 0, display: 'block' }}
                                />
                            </Box>
                        </DialogContent>
                    )}
                </Dialog>
            </Container>
        </Box>
    );
}
