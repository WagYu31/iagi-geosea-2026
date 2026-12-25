import React, { lazy, Suspense, useMemo } from 'react';
import { Head } from '@inertiajs/react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';

import AppAppBar from '../Components/Landing/AppAppBar';
import Hero from '../Components/Landing/Hero';
import LogoCollection from '../Components/Landing/LogoCollection';
import Features from '../Components/Landing/Features';
import Highlights from '../Components/Landing/Highlights';
import Pricing from '../Components/Landing/Pricing';
import Testimonials from '../Components/Landing/Testimonials';
import ProgramSchedule from '../Components/Landing/ProgramSchedule';
import FAQ from '../Components/Landing/FAQ';
import Footer from '../Components/Landing/Footer';
import ScrollReveal from '../Components/Landing/ScrollReveal';

const GeologicLandingPage = lazy(() => import('../Components/LandingGeologic/GeologicLandingPage'));

// Force light-mode theme for the landing page
const landingTheme = createTheme({
    palette: {
        mode: 'light',
        primary: {
            main: '#094d42',
            light: '#0d7a6a',
            dark: '#073d34',
        },
        secondary: {
            main: '#4dd4ac',
        },
        background: {
            default: '#ffffff',
            paper: '#ffffff',
        },
        text: {
            primary: '#111827',
            secondary: '#6b7280',
        },
        divider: '#e5e7eb',
    },
    typography: {
        fontFamily: '"Inter", "Segoe UI", "Roboto", "Helvetica Neue", sans-serif',
    },
    shape: {
        borderRadius: 8,
    },
    components: {
        MuiCssBaseline: {
            styleOverrides: {
                html: { scrollBehavior: 'smooth' },
            },
        },
    },
});

// Section Error Boundary to prevent any child section crash from breaking the entire page
class SectionErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false };
    }
    static getDerivedStateFromError() {
        return { hasError: true };
    }
    componentDidCatch(error, errorInfo) {
        console.error('LandingPage Section Error:', error, errorInfo);
    }
    render() {
        if (this.state.hasError) {
            return null; // Gracefully suppress error without crashing the rest of the landing page
        }
        return this.props.children;
    }
}

export default function LandingPage({ auth, serverSettings }) {
    const settings = serverSettings || {};

    // Determine active theme: URL ?theme=v1|v2 preview override -> DB setting (default 'v1' Geologic 3D)
    const activeTheme = useMemo(() => {
        if (typeof window !== 'undefined') {
            const qp = new URLSearchParams(window.location.search).get('theme');
            if (qp === 'v1' || qp === 'v2') return qp;
        }
        return settings.landing_theme === 'v2' ? 'v2' : 'v1';
    }, [settings.landing_theme]);

    if (activeTheme === 'v1') {
        return (
            <SectionErrorBoundary>
                <Suspense
                    fallback={
                        <Box
                            sx={{
                                minHeight: '100vh',
                                bgcolor: '#030d0b',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                            }}
                        >
                            <CircularProgress sx={{ color: '#34d399' }} />
                        </Box>
                    }
                >
                    <GeologicLandingPage auth={auth} serverSettings={settings} />
                </Suspense>
            </SectionErrorBoundary>
        );
    }

    // Tema V2 — Classic Light Original
    return (
        <ThemeProvider theme={landingTheme}>
            <Head title="55TH PIT IAGI - GEOSEA XIX 2026 | International Geological Conference">
                <meta name="description" content="Join the 55th Annual Convention of the Indonesian Association of Geologists (IAGI) and GEOSEA XIX 2026 — Southeast Asia's premier geological conference. Register now for keynote sessions, workshops, and networking opportunities." />
                <meta name="robots" content="index, follow" />
                <link rel="preload" as="image" href="/about-background.webp" type="image/webp" fetchPriority="high" />
            </Head>

            <AppAppBar auth={auth} />

            <Box sx={{ bgcolor: 'background.default' }}>
                <Hero settings={settings} auth={auth} />

                <LogoCollection settings={settings} />

                <Features settings={settings} />

                <Highlights settings={settings} />

                <Pricing settings={settings} />

                <Testimonials settings={settings} />

                <SectionErrorBoundary>
                    <ProgramSchedule />
                </SectionErrorBoundary>

                <FAQ settings={settings} />

                <Footer settings={settings} auth={auth} />
            </Box>
        </ThemeProvider>
    );
}

