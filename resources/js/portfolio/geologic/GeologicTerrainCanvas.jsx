import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

/**
 * Custom GLSL Living Stratovolcano Shader (Mount Merapi Inspired)
 * - High-resolution procedural volcanic cone with radial erosion gullies & summit caldera
 * - Anti-aliased cartographic topographic contour lines (fwidth) instead of boxy wireframe grids
 * - Subtle LiDAR / seismic elevation wave sweeping down the mountain ridges
 * - Living geothermal caldera glow that intensifies smoothly as the user scrolls deeper (0m -> -5,200m)
 * - Zero floating square particles!
 */
const TERRAIN_VERTEX_SHADER = /* glsl */ `
    uniform float uTime;
    uniform float uScroll;
    uniform vec2 uPointer;

    varying float vElevation;
    varying float vRadial;
    varying vec3 vWorldPos;
    varying vec3 vNormalApprox;
    varying float vRidgeMask;

    // 2D hash & smooth value noise for authentic volcanic ridges & gullies
    float hash(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
    }

    float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        float a = hash(i);
        float b = hash(i + vec2(1.0, 0.0));
        float c = hash(i + vec2(0.0, 1.0));
        float d = hash(i + vec2(1.0, 1.0));
        return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
    }

    float fbm(vec2 p) {
        float val = 0.0;
        float amp = 0.5;
        mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
        for (int i = 0; i < 5; i++) {
            val += amp * noise(p);
            p = rot * p * 2.03 + vec2(1.7, 9.2);
            amp *= 0.5;
        }
        return val;
    }

    float ridgedFbm(vec2 p) {
        float val = 0.0;
        float amp = 0.52;
        mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
        for (int i = 0; i < 4; i++) {
            float n = 1.0 - abs(noise(p) * 2.0 - 1.0);
            val += amp * n * n;
            p = rot * p * 2.1 + vec2(3.1, 4.7);
            amp *= 0.48;
        }
        return val;
    }

    float computeElevation(vec2 p) {
        float r = length(p);
        float angle = atan(p.y, p.x);

        // Main Mount Merapi stratovolcano silhouette — sharp asymmetric summit cone matching Merapi profile
        float mainCone = 8.4 * exp(-(r * r) / 52.0);
        // Subtle rocky summit vent notch (authentic Merapi crown)
        float caldera = -1.25 * exp(-(r * r) / 2.2);

        // Left & right volcanic shoulder ridges mirroring Merapi's real silhouette
        float rLeft = length(p - vec2(-8.2, 1.8));
        float leftShoulder = 3.1 * exp(-(rLeft * rLeft) / 42.0);

        float rRight = length(p - vec2(8.6, -2.4));
        float rightShoulder = 3.6 * exp(-(rRight * rRight) / 36.0);

        // Radial erosion gullies (jurang & sungai lahar radiating from summit)
        float gullyWave = sin(angle * 12.0 + fbm(p * 0.24) * 3.6);
        float gullies = gullyWave * 0.44 * smoothstep(1.1, 4.8, r) * exp(-r * 0.075);

        // Natural rocky ridges + subtle living magma-chamber breathing
        float ridges = (ridgedFbm(p * 0.16) - 0.35) * 2.35 * smoothstep(0.6, 10.0, r + 1.5);
        float fineDetail = (fbm(p * 0.45) - 0.5) * 0.65;

        // Very gentle living tectonic breath (slow & organic, never jittery)
        float breath = sin(uTime * 0.55 - r * 0.32) * 0.09 * exp(-r * 0.06);

        return mainCone + caldera + leftShoulder + rightShoulder + gullies + ridges + fineDetail + breath - 2.1;
    }

    void main() {
        vec3 pos = position;
        vec2 xz = pos.xz;

        float h = computeElevation(xz);
        pos.y = h;

        // Finite-difference surface normal for crisp volcanic ridge shading
        float eps = 0.22;
        float hL = computeElevation(xz - vec2(eps, 0.0));
        float hR = computeElevation(xz + vec2(eps, 0.0));
        float hD = computeElevation(xz - vec2(0.0, eps));
        float hU = computeElevation(xz + vec2(0.0, eps));
        vec3 n = normalize(vec3(hL - hR, 2.0 * eps, hD - hU));

        vElevation = h;
        vRadial = length(xz);
        vNormalApprox = n;
        vRidgeMask = ridgedFbm(xz * 0.22);

        vec4 worldPosition = modelMatrix * vec4(pos, 1.0);
        vWorldPos = worldPosition.xyz;
        gl_Position = projectionMatrix * viewMatrix * worldPosition;
    }
`;

const TERRAIN_FRAGMENT_SHADER = /* glsl */ `
    uniform float uTime;
    uniform float uScroll;
    uniform vec2 uPointer;

    varying float vElevation;
    varying float vRadial;
    varying vec3 vWorldPos;
    varying vec3 vNormalApprox;
    varying float vRidgeMask;

    void main() {
        vec3 N = normalize(vNormalApprox);

        // Dynamic directional sunlight + cursor rim light sweeping across mountain faces
        vec3 sunDir = normalize(vec3(0.55 + uPointer.x * 0.35, 0.72, 0.42 - uPointer.y * 0.25));
        float diff = max(dot(N, sunDir), 0.0);
        float rim = pow(1.0 - max(dot(N, vec3(0.0, 1.0, 0.0)), 0.0), 2.2);

        // Elevation-based lithology color palette (deep basalt -> forest slope -> rocky peak)
        float hNorm = clamp((vElevation + 2.6) / 8.2, 0.0, 1.0);
        vec3 colValley = vec3(0.015, 0.055, 0.048);   // Deep volcanic basalt
        vec3 colSlope  = vec3(0.035, 0.175, 0.140);   // Lush Merapi emerald forest
        vec3 colRidge  = vec3(0.060, 0.265, 0.215);   // Exposed andesite ridge
        vec3 colSummit = vec3(0.180, 0.165, 0.135);   // Rocky volcanic ash summit

        vec3 baseCol = mix(colValley, colSlope, smoothstep(0.05, 0.48, hNorm));
        baseCol = mix(baseCol, colRidge, smoothstep(0.42, 0.76, hNorm));
        baseCol = mix(baseCol, colSummit, smoothstep(0.74, 0.96, hNorm));

        // Realistic directional shading on mountain slopes
        vec3 shaded = baseCol * (0.48 + 0.95 * diff) + vec3(0.05, 0.24, 0.19) * rim * 0.35;

        // ── CRISP ANTI-ALIASED TOPOGRAPHIC CONTOUR LINES (USGS / BIG Map Style) ──
        float minorFreq = 2.6;
        float majorFreq = 0.52;

        float minorCoord = vElevation * minorFreq;
        float minorDist = abs(fract(minorCoord - 0.5) - 0.5) / max(fwidth(minorCoord), 0.001);
        float minorLine = 1.0 - smoothstep(0.0, 1.35, minorDist);

        float majorCoord = vElevation * majorFreq;
        float majorDist = abs(fract(majorCoord - 0.5) - 0.5) / max(fwidth(majorCoord), 0.001);
        float majorLine = 1.0 - smoothstep(0.0, 1.65, majorDist);

        // Shift contour accent smoothly from Emerald (surface) -> Teal -> Amber (deep geothermal)
        vec3 contourCol = mix(vec3(0.16, 0.80, 0.60), vec3(0.18, 0.84, 0.76), smoothstep(0.0, 0.5, uScroll));
        contourCol = mix(contourCol, vec3(0.96, 0.66, 0.14), smoothstep(0.48, 0.95, uScroll));

        // ── LIVING SEISMIC / LIDAR ELEVATION WAVE sweeping smoothly down the slopes ──
        float scanPhase = fract(uTime * 0.085);
        float scanRadius = scanPhase * 22.0;
        float scanRing = exp(-pow(vRadial - scanRadius, 2.0) * 0.55) * (1.0 - scanPhase);
        float scanContourBoost = scanRing * (0.65 + majorLine * 1.4);

        // ── LIVING GEOTHERMAL CALDERA CORE & THERMAL VEINS ──
        float craterGlow = exp(-pow(vRadial, 2.0) * 0.38) * smoothstep(2.4, 5.6, vElevation);
        float thermalPulse = 0.78 + 0.22 * sin(uTime * 1.35);
        float veinMask = smoothstep(0.68, 0.92, vRidgeMask) * exp(-vRadial * 0.14) * smoothstep(0.2, 0.95, uScroll);
        vec3 magmaColor = vec3(0.98, 0.55, 0.12);

        // Combine mountain surface + topographic contours + seismic pulse + geothermal warmth
        vec3 color = shaded;
        color += contourCol * minorLine * (0.14 + uScroll * 0.08);
        color += contourCol * majorLine * (0.34 + uScroll * 0.12);
        color += contourCol * scanContourBoost * 0.38;
        color += magmaColor * craterGlow * thermalPulse * (0.28 + uScroll * 0.62);
        color += magmaColor * veinMask * thermalPulse * 0.42;

        // Soft volcanic mist rising around valleys & distant foothills (distance fog)
        float valleyMist = smoothstep(1.6, -2.0, vElevation) * 0.55;
        float distFade = smoothstep(11.0, 24.5, vRadial);
        vec3 fogColor = vec3(0.012, 0.051, 0.043);
        color = mix(color, vec3(0.045, 0.145, 0.125), valleyMist * 0.5);
        color = mix(color, fogColor, distFade);

        gl_FragColor = vec4(color, 1.0 - distFade * 0.85);
    }
`;

/**
 * Custom GLSL Volumetric Mountain Mist / Drifting Volcanic Clouds Shader
 * Pure organic soft cloud wisps drifting across the caldera & valley slopes (ZERO squares).
 */
const MIST_VERTEX_SHADER = /* glsl */ `
    varying vec2 vUv;
    void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
`;

const MIST_FRAGMENT_SHADER = /* glsl */ `
    uniform float uTime;
    uniform float uScroll;
    varying vec2 vUv;

    float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }

    float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
            mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
            mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
            u.y
        );
    }

    float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 4; i++) {
            v += a * noise(p);
            p = p * 2.04 + vec2(1.3, 2.7);
            a *= 0.5;
        }
        return v;
    }

    void main() {
        vec2 centered = (vUv - 0.5) * 2.0;
        float radialMask = 1.0 - smoothstep(0.25, 0.98, length(centered));

        vec2 drift1 = vUv * 3.4 + vec2(uTime * 0.022, -uTime * 0.012);
        vec2 drift2 = vUv * 5.2 + vec2(-uTime * 0.015, uTime * 0.018);

        float cloud = fbm(drift1) * 0.65 + fbm(drift2) * 0.35;
        float density = smoothstep(0.42, 0.78, cloud) * radialMask;

        // Warm caldera steam tint near the summit, cool mountain mist further out
        vec3 mistCol = mix(vec3(0.18, 0.52, 0.44), vec3(0.85, 0.64, 0.36), smoothstep(0.55, 0.0, length(centered)) * (0.25 + uScroll * 0.4));
        float alpha = density * (0.24 - uScroll * 0.08);
        gl_FragColor = vec4(mistCol, max(0.0, alpha));
    }
`;

export default function GeologicTerrainCanvas({ scrollProgressRef }) {
    const mountRef = useRef(null);
    const [webglFailed, setWebglFailed] = useState(false);

    useEffect(() => {
        const container = mountRef.current;
        if (!container) return;

        let renderer;
        try {
            renderer = new THREE.WebGLRenderer({
                antialias: true,
                alpha: true,
                powerPreference: 'high-performance',
            });
        } catch {
            setWebglFailed(true);
            return;
        }

        const scene = new THREE.Scene();
        const width = container.clientWidth || window.innerWidth;
        const height = container.clientHeight || window.innerHeight;

        const camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 160);
        camera.position.set(0, 8.8, 19.2);
        camera.lookAt(0, 1.4, 0);

        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(width, height);
        renderer.setClearColor(0x030d0b, 1);
        renderer.domElement.style.display = 'block';
        renderer.domElement.style.width = '100%';
        renderer.domElement.style.height = '100%';
        container.innerHTML = '';
        container.appendChild(renderer.domElement);

        // ── 1. HIGH-RES LIVING STRATOVOLCANO TERRAIN MESH (128x128) ──
        const terrainGeo = new THREE.PlaneGeometry(48, 48, 128, 128);
        terrainGeo.rotateX(-Math.PI / 2);

        const terrainUniforms = {
            uTime: { value: 0 },
            uScroll: { value: 0 },
            uPointer: { value: new THREE.Vector2(0, 0) },
        };

        const terrainMat = new THREE.ShaderMaterial({
            vertexShader: TERRAIN_VERTEX_SHADER,
            fragmentShader: TERRAIN_FRAGMENT_SHADER,
            uniforms: terrainUniforms,
            transparent: true,
        });

        const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
        scene.add(terrainMesh);

        // ── 2. TWO SOFT VOLUMETRIC MOUNTAIN MIST / CLOUD LAYERS (ZERO SQUARES!) ──
        const mistGeo = new THREE.PlaneGeometry(42, 42, 1, 1);
        mistGeo.rotateX(-Math.PI / 2);

        const mistUniforms1 = {
            uTime: { value: 0 },
            uScroll: { value: 0 },
        };
        const mistMat1 = new THREE.ShaderMaterial({
            vertexShader: MIST_VERTEX_SHADER,
            fragmentShader: MIST_FRAGMENT_SHADER,
            uniforms: mistUniforms1,
            transparent: true,
            depthWrite: false,
            blending: THREE.NormalBlending,
        });
        const mistLayer1 = new THREE.Mesh(mistGeo, mistMat1);
        mistLayer1.position.y = 1.9;
        scene.add(mistLayer1);

        const mistUniforms2 = {
            uTime: { value: 18.0 },
            uScroll: { value: 0 },
        };
        const mistMat2 = new THREE.ShaderMaterial({
            vertexShader: MIST_VERTEX_SHADER,
            fragmentShader: MIST_FRAGMENT_SHADER,
            uniforms: mistUniforms2,
            transparent: true,
            depthWrite: false,
            blending: THREE.NormalBlending,
        });
        const mistLayer2 = new THREE.Mesh(mistGeo, mistMat2);
        mistLayer2.position.y = 3.85;
        mistLayer2.rotation.y = 1.4;
        scene.add(mistLayer2);

        // ── POINTER & RESIZE TRACKING ──
        const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
        const onPointerMove = (e) => {
            pointer.targetX = (e.clientX / window.innerWidth) * 2 - 1;
            pointer.targetY = -(e.clientY / window.innerHeight) * 2 + 1;
        };
        window.addEventListener('pointermove', onPointerMove, { passive: true });

        const handleResize = () => {
            if (!container) return;
            const w = container.clientWidth || window.innerWidth;
            const h = container.clientHeight || window.innerHeight;
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
            renderer.setSize(w, h);
        };
        const ro = new ResizeObserver(handleResize);
        ro.observe(container);

        const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
        let prefersReduced = reducedMotionQuery.matches;
        const onMotionPrefChange = (e) => {
            prefersReduced = e.matches;
        };
        reducedMotionQuery.addEventListener?.('change', onMotionPrefChange);

        // ── RENDER LOOP: CINEMATIC DRONE ORBIT & GEOLOGICAL DESCENT ──
        let rafId = 0;
        let elapsed = 0;
        let lastTime = performance.now();

        const renderFrame = (now) => {
            const dt = Math.min((now - lastTime) / 1000, 0.05);
            lastTime = now;

            if (!prefersReduced) {
                elapsed += dt;
            }

            pointer.x += (pointer.targetX - pointer.x) * 0.04;
            pointer.y += (pointer.targetY - pointer.y) * 0.04;

            const scroll = Math.max(0, Math.min(1, scrollProgressRef?.current ?? 0));

            terrainUniforms.uTime.value = elapsed;
            terrainUniforms.uScroll.value = scroll;
            terrainUniforms.uPointer.value.set(pointer.x, pointer.y);

            mistUniforms1.uTime.value = elapsed;
            mistUniforms1.uScroll.value = scroll;
            mistUniforms2.uTime.value = elapsed * 0.8 + 18.0;
            mistUniforms2.uScroll.value = scroll;

            // Reveal 3D LiDAR terrain smoothly ONLY as user scrolls past the solid real Merapi Hero
            // Prevents double-mountain ghosting on the Hero while creating a seamless X-Ray descent!
            const reveal = Math.max(0, Math.min(1, (scroll - 0.03) / 0.1));
            if (mountRef.current) {
                mountRef.current.style.opacity = String(reveal * 0.96);
            }

            // Start aligned straight-on with Merapi's real peak silhouette, then begin cinematic orbital descent
            const descentT = Math.max(0, (scroll - 0.06) / 0.94);
            const orbitAngle = descentT * Math.PI * 0.85 + elapsed * 0.035 * reveal + pointer.x * 0.22;
            const radius = 20.5 - descentT * 5.2;
            const camY = 7.4 - descentT * 2.8 + pointer.y * 1.15;

            camera.position.x = Math.sin(orbitAngle) * radius;
            camera.position.z = Math.cos(orbitAngle) * radius;
            camera.position.y = Math.max(4.0, camY);
            camera.lookAt(0, 2.2 - descentT * 1.9, 0);

            renderer.render(scene, camera);
            rafId = requestAnimationFrame(renderFrame);
        };

        rafId = requestAnimationFrame(renderFrame);

        return () => {
            cancelAnimationFrame(rafId);
            window.removeEventListener('pointermove', onPointerMove);
            reducedMotionQuery.removeEventListener?.('change', onMotionPrefChange);
            ro.disconnect();
            terrainGeo.dispose();
            terrainMat.dispose();
            mistGeo.dispose();
            mistMat1.dispose();
            mistMat2.dispose();
            renderer.dispose();
        };
    }, [scrollProgressRef]);

    if (webglFailed) {
        return (
            <div
                aria-hidden="true"
                style={{
                    position: 'fixed',
                    inset: 0,
                    zIndex: 0,
                    pointerEvents: 'none',
                    background:
                        'radial-gradient(ellipse at 50% 25%, rgba(16,185,129,0.18) 0%, rgba(4,16,13,0.96) 65%, #030d0b 100%)',
                }}
            />
        );
    }

    return (
        <div
            ref={mountRef}
            aria-hidden="true"
            style={{
                position: 'fixed',
                inset: 0,
                zIndex: 0,
                pointerEvents: 'none',
                opacity: 0,
                transition: 'opacity 0.15s linear',
            }}
        />
    );
}
