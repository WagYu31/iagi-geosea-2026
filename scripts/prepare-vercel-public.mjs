import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const publicDir = path.join(rootDir, 'public');
const targetDir = path.join(rootDir, '.vercel-public');

// Whitelist ONLY clean public conference branding & UI assets.
// Excludes private payment proofs (payments/, visitor_proofs/), 146MB print badges, and PHP files.
const FILE_WHITELIST = [
    'favicon.ico',
    'favicon.png',
    'favicon.webp',
    'apple-touch-icon.png',
    'manifest.json',
    'robots.txt',
    'about-background.webp',
    'about-background.jpg',
    'keynote-speakers-bg.jpg',
    'hero-background1.mp4',
    'WhatsApp_Image_2025-12-29_at_19.37.46-removebg-preview.png',
    'images/day1-poster.webp',
    'images/day1-poster.jpg',
    'images/day2-poster.webp',
    'images/day2-poster.jpg',
    'images/program-schedule.webp',
    'images/program-schedule.jpg',
    'images/iagi-geosea-logo-banner.png',
    'images/iagi-logo.webp',
    'images/keynote-session-bg.jpg',
    'images/payment-hero.png',
];

const DIR_WHITELIST = [
    'images/speakers',
    'images/sponsors',
    'images/conference',
];

function copyFileSafe(relPath) {
    const src = path.join(publicDir, relPath);
    if (!fs.existsSync(src)) return 0;
    const dest = path.join(targetDir, relPath);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
    return 1;
}

function copyDirSafe(relDir) {
    const srcDir = path.join(publicDir, relDir);
    if (!fs.existsSync(srcDir)) return 0;
    let count = 0;
    const entries = fs.readdirSync(srcDir, { withFileTypes: true });
    for (const entry of entries) {
        if (entry.name.startsWith('.')) continue;
        const childRel = path.join(relDir, entry.name);
        if (entry.isDirectory()) {
            count += copyDirSafe(childRel);
        } else {
            count += copyFileSafe(childRel);
        }
    }
    return count;
}

fs.rmSync(targetDir, { recursive: true, force: true });
fs.mkdirSync(targetDir, { recursive: true });

let copied = 0;
for (const file of FILE_WHITELIST) {
    copied += copyFileSafe(file);
}
for (const dir of DIR_WHITELIST) {
    copied += copyDirSafe(dir);
}

// Mirror the 4 public conference resource PDFs into /storage/images/conference/resources/
// so in-app PDF viewers & download links that prepend `/storage/` render real PDFs in static Vercel mode.
const resourcesSrcDir = path.join(publicDir, 'images/conference/resources');
const storageResourcesDestDir = path.join(targetDir, 'storage/images/conference/resources');
if (fs.existsSync(resourcesSrcDir)) {
    fs.mkdirSync(storageResourcesDestDir, { recursive: true });
    for (const entry of fs.readdirSync(resourcesSrcDir, { withFileTypes: true })) {
        if (!entry.isFile() || entry.name.startsWith('.')) continue;
        fs.copyFileSync(path.join(resourcesSrcDir, entry.name), path.join(storageResourcesDestDir, entry.name));
        copied += 1;
    }
}

console.log(`[vercel-public] Prepared ${copied} clean public assets in .vercel-public/`);
