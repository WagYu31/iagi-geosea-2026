import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import crypto from 'node:crypto';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

// Compatibility shim for Node 18 when running Vite 7 locally (Vercel runs Node 22)
if (typeof crypto.hash !== 'function') {
    crypto.hash = (algorithm, data, outputEncoding = 'hex') =>
        crypto.createHash(algorithm).update(data).digest(outputEncoding);
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function portfolioHtmlPlugin() {
    return {
        name: 'portfolio-spa-html',
        configureServer(server) {
            server.middlewares.use((req, _res, next) => {
                const rawUrl = req.url || '/';
                const pathname = rawUrl.split('?')[0];
                const isAsset =
                    pathname.startsWith('/@') ||
                    pathname.startsWith('/resources/') ||
                    pathname.startsWith('/node_modules/') ||
                    pathname.startsWith('/images/') ||
                    /\.[a-zA-Z0-9]+$/.test(pathname);

                if (!isAsset) {
                    req.url = '/portfolio.html';
                }
                next();
            });
        },
        configurePreviewServer(server) {
            server.middlewares.use((req, _res, next) => {
                const rawUrl = req.url || '/';
                const pathname = rawUrl.split('?')[0];
                const isAsset =
                    pathname.startsWith('/assets/') ||
                    pathname.startsWith('/images/') ||
                    /\.[a-zA-Z0-9]+$/.test(pathname);

                if (!isAsset) {
                    req.url = '/index.html';
                }
                next();
            });
        },
        closeBundle() {
            const outDir = path.resolve(__dirname, 'dist-vercel');
            const srcHtml = path.join(outDir, 'portfolio.html');
            const destHtml = path.join(outDir, 'index.html');
            if (fs.existsSync(srcHtml)) {
                fs.renameSync(srcHtml, destHtml);
            }
        },
    };
}

export default defineConfig({
    plugins: [react(), portfolioHtmlPlugin()],
    publicDir: path.resolve(__dirname, '.vercel-public'),
    resolve: {
        alias: {
            '@inertiajs/react': path.resolve(__dirname, 'resources/js/portfolio/inertiaShim.jsx'),
            '@': path.resolve(__dirname, 'resources/js'),
        },
    },
    build: {
        outDir: path.resolve(__dirname, 'dist-vercel'),
        emptyOutDir: true,
        chunkSizeWarningLimit: 1800,
        cssCodeSplit: true,
        minify: 'esbuild',
        rollupOptions: {
            input: path.resolve(__dirname, 'portfolio.html'),
            output: {
                manualChunks: {
                    'vendor-react': ['react', 'react-dom'],
                    'vendor-three': ['three'],
                    'vendor-mui-core': ['@mui/material', '@emotion/react', '@emotion/styled'],
                    'vendor-mui-icons': ['@mui/icons-material'],
                    'vendor-mui-charts': ['@mui/x-charts'],
                },
            },
        },
    },
});
