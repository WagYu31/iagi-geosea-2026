import React, { useState, useEffect, useCallback, forwardRef } from 'react';
import {
    AUTH_CHANGED_EVENT,
    PREFILL_LOGIN_EVENT,
    authenticateDemoUser,
    getActiveDemoUser,
    registerDemoUser,
    setActiveDemoUser,
} from './demoAccounts';

const NAV_EVENT = 'portfolio:navigate';
const STORE_EVENT = 'portfolio:ticket-created';
const AUTH_EVENT = 'portfolio:auth-submit';

export function navigateTo(href, options = {}) {
    if (!href) return;
    if (/^(https?:|mailto:|tel:)/i.test(href)) {
        window.open(href, '_blank', 'noopener,noreferrer');
        return;
    }
    if (href.startsWith('#')) {
        const el = document.getElementById(href.slice(1));
        if (el) el.scrollIntoView({ behavior: 'smooth' });
        return;
    }

    const url = href.startsWith('/') ? href : `/${href}`;
    if (url === '/logout') {
        setActiveDemoUser(null);
        window.history.pushState({}, '', '/login');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        window.dispatchEvent(new CustomEvent(NAV_EVENT, { detail: { url: '/login' } }));
        return;
    }

    if (options.replace) {
        window.history.replaceState({}, '', url);
    } else {
        window.history.pushState({}, '', url);
    }
    if (!options.preserveScroll) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    window.dispatchEvent(new CustomEvent(NAV_EVENT, { detail: { url } }));
}

export function Head({ title }) {
    useEffect(() => {
        if (title) {
            document.title = title.includes('PIT IAGI') ? title : `${title} - 55th PIT IAGI - GEOSEA XIX 2026`;
        }
    }, [title]);

    return null;
}

export const Link = forwardRef(function Link(
    { href = '/', onClick, children, method, as, preserveScroll, replace, data, ...rest },
    ref
) {
    const handleClick = (e) => {
        if (onClick) onClick(e);
        if (e.defaultPrevented) return;
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        if (rest.target === '_blank') return;

        if (href && !/^(https?:|mailto:|tel:)/i.test(href)) {
            e.preventDefault();
            navigateTo(href, { preserveScroll, replace });
        }
    };

    const Component = as === 'button' ? 'button' : 'a';
    const props = Component === 'a' ? { href } : { type: 'button' };

    return (
        <Component ref={ref} {...props} {...rest} onClick={handleClick}>
            {children}
        </Component>
    );
});

export function usePage() {
    const [user, setUser] = useState(() => (typeof window !== 'undefined' ? getActiveDemoUser() : null));
    const [locationUrl, setLocationUrl] = useState(() =>
        typeof window !== 'undefined' ? window.location.href : 'https://pitiagi-geosea-demo.vercel.app'
    );

    useEffect(() => {
        const onAuth = (e) => setUser(e.detail?.user ?? getActiveDemoUser());
        const onNav = () => setLocationUrl(window.location.href);

        window.addEventListener(AUTH_CHANGED_EVENT, onAuth);
        window.addEventListener(NAV_EVENT, onNav);
        window.addEventListener('popstate', onNav);
        return () => {
            window.removeEventListener(AUTH_CHANGED_EVENT, onAuth);
            window.removeEventListener(NAV_EVENT, onNav);
            window.removeEventListener('popstate', onNav);
        };
    }, []);

    return {
        url: typeof window !== 'undefined' ? window.location.pathname : '/',
        component: 'PortfolioDemo',
        props: {
            auth: { user },
            flash: {},
            errors: {},
            menuVisibility: {
                payments: true,
                certificates: true,
            },
            ziggy: {
                location: locationUrl,
            },
        },
    };
}

export function useForm(initialValues = {}) {
    const [data, setDataState] = useState(initialValues);
    const [processing, setProcessing] = useState(false);
    const [errors, setErrors] = useState({});
    const [wasSuccessful, setWasSuccessful] = useState(false);

    // Allow portfolio demo account quick-fill buttons to prefill Login form cleanly
    useEffect(() => {
        if (!('email' in initialValues) || !('password' in initialValues)) return;

        const handlePrefill = (e) => {
            const { email, password } = e.detail || {};
            setDataState((prev) => ({
                ...prev,
                email: email ?? prev.email,
                password: password ?? prev.password,
            }));
            setErrors({});
        };

        window.addEventListener(PREFILL_LOGIN_EVENT, handlePrefill);
        return () => window.removeEventListener(PREFILL_LOGIN_EVENT, handlePrefill);
    }, []);

    const setData = useCallback((keyOrUpdater, value) => {
        if (typeof keyOrUpdater === 'function') {
            setDataState((prev) => keyOrUpdater(prev));
        } else if (typeof keyOrUpdater === 'object' && keyOrUpdater !== null) {
            setDataState(keyOrUpdater);
        } else {
            setDataState((prev) => ({ ...prev, [keyOrUpdater]: value }));
        }
    }, []);

    const reset = useCallback(
        (...fields) => {
            if (fields.length > 0) {
                setDataState((prev) => {
                    const next = { ...prev };
                    fields.forEach((f) => {
                        next[f] = initialValues[f] ?? '';
                    });
                    return next;
                });
            } else {
                setDataState(initialValues);
            }
            setErrors({});
        },
        [initialValues]
    );

    const clearErrors = useCallback(() => setErrors({}), []);

    const post = useCallback(
        (url, options = {}) => {
            setProcessing(true);
            setErrors({});

            const urlStr = String(url || '');
            const delayMs = urlStr === '/login' ? 900 : 450;

            setTimeout(() => {
                setProcessing(false);

                if (urlStr === '/login') {
                    const authedUser = authenticateDemoUser(data.email, data.password);
                    if (!authedUser) {
                        const errObj = {
                            email: 'Akun tidak ditemukan. Klik salah satu Akun Demo di panel bawah (password: demo1234).',
                        };
                        setErrors(errObj);
                        if (options.onError) options.onError(errObj);
                        if (options.onFinish) options.onFinish();
                        return;
                    }
                    setWasSuccessful(true);
                    window.dispatchEvent(new CustomEvent(AUTH_EVENT, { detail: { url: '/login', user: authedUser } }));
                    if (options.onSuccess) options.onSuccess({ props: {} });
                    if (options.onFinish) options.onFinish();
                    return;
                }

                if (urlStr === '/register') {
                    const newUser = registerDemoUser(data);
                    setWasSuccessful(true);
                    window.dispatchEvent(new CustomEvent(AUTH_EVENT, { detail: { url: '/register', user: newUser } }));
                    if (options.onSuccess) options.onSuccess({ props: {} });
                    if (options.onFinish) options.onFinish();
                    return;
                }

                setWasSuccessful(true);
                if (urlStr.includes('/tickets')) {
                    window.dispatchEvent(new CustomEvent(STORE_EVENT, { detail: { payload: data } }));
                } else if (urlStr === '/forgot-password') {
                    window.dispatchEvent(new CustomEvent(AUTH_EVENT, { detail: { url: urlStr, payload: data } }));
                }
                if (options.onSuccess) options.onSuccess({ props: {} });
                if (options.onFinish) options.onFinish();
            }, delayMs);
        },
        [data]
    );

    return {
        data,
        setData,
        post,
        put: post,
        patch: post,
        delete: post,
        get: (url, opts) => navigateTo(url, opts),
        processing,
        errors,
        hasErrors: Object.keys(errors).length > 0,
        wasSuccessful,
        recentlySuccessful: wasSuccessful,
        reset,
        clearErrors,
        transform: () => {},
        progress: null,
    };
}

export const router = {
    visit: (url, options) => navigateTo(url, options),
    get: (url, _data, options) => navigateTo(url, options),
    post: (url, payload, options = {}) => {
        if (String(url) === '/logout') {
            navigateTo('/logout');
            return;
        }
        if (url && String(url).includes('/tickets')) {
            window.dispatchEvent(new CustomEvent(STORE_EVENT, { detail: { payload } }));
        }
        if (options.onSuccess) options.onSuccess({ props: {} });
        if (options.onFinish) options.onFinish();
    },
    put: (_url, _payload, options = {}) => {
        if (options.onSuccess) options.onSuccess({ props: {} });
        if (options.onFinish) options.onFinish();
    },
    patch: (_url, _payload, options = {}) => {
        if (options.onSuccess) options.onSuccess({ props: {} });
        if (options.onFinish) options.onFinish();
    },
    delete: (_url, options = {}) => {
        if (options.onSuccess) options.onSuccess({ props: {} });
        if (options.onFinish) options.onFinish();
    },
    reload: (options = {}) => {
        if (options.onSuccess) options.onSuccess({ props: {} });
        if (options.onFinish) options.onFinish();
    },
    on: () => () => {},
};

export { NAV_EVENT, STORE_EVENT, AUTH_EVENT };
