import{j as H}from"./vendor-mui-core-Dw6PrUQO.js";import{r as N}from"./vendor-inertia-DpAgMXgB.js";import{W as B,S as U,P as O,a as q,V as Q,M as Z,b as J,B as L}from"./vendor-three-CBZOkgdu.js";import"./vendor-react-DNWpyu2A.js";function C(n,i){let e=n*123.34%1,o=i*456.21%1;e<0&&(e+=1),o<0&&(o+=1);const a=e*(e+45.32)+o*(o+45.32);e+=a,o+=a;const t=e*o%1;return t<0?t+1:t}function _(n,i){const e=Math.floor(n),o=Math.floor(i),a=n-e,t=i-o,c=a*a*(3-2*a),s=t*t*(3-2*t),l=C(e,o),r=C(e+1,o),h=C(e,o+1),u=C(e+1,o+1);return l+(r-l)*c+(h+(u-h)*c-(l+(r-l)*c))*s}function I(n,i){let e=0,o=.5,a=n,t=i;for(let c=0;c<4;c++){e+=o*_(a,t);const s=(.8*a-.6*t)*2.03+1.7,l=(.6*a+.8*t)*2.03+9.2;a=s,t=l,o*=.5}return e}function X(n,i){let e=0,o=.52,a=n,t=i;for(let c=0;c<4;c++){const s=1-Math.abs(_(a,t)*2-1);e+=o*s*s;const l=(.8*a+.6*t)*2.1+3.1,r=(-.6*a+.8*t)*2.1+4.7;a=l,t=r,o*=.48}return e}function V(n,i,e){const o=Math.max(0,Math.min(1,(e-n)/(i-n)));return o*o*(3-2*o)}function x(n,i){const e=Math.hypot(n,i),o=Math.atan2(i,n),a=8.4*Math.exp(-(e*e)/52),t=-1.25*Math.exp(-(e*e)/2.2),c=Math.hypot(n+8.2,i-1.8),s=3.1*Math.exp(-(c*c)/42),l=Math.hypot(n-8.6,i+2.4),r=3.6*Math.exp(-(l*l)/36),u=Math.sin(o*12+I(n*.24,i*.24)*3.6)*.44*V(1.1,4.8,e)*Math.exp(-e*.075),p=(X(n*.16,i*.16)-.35)*2.35*V(.6,10,e+1.5),f=(I(n*.45,i*.45)-.5)*.62;return a+t+s+r+u+p+f-2.1}function K(){const n=new J(48,48,84,84);n.rotateX(-Math.PI/2);const i=n.attributes.position,e=i.count,o=new Float32Array(e*3),a=new Float32Array(e),t=new Float32Array(e),c=.24;for(let s=0;s<e;s++){const l=i.getX(s),r=i.getZ(s),h=x(l,r);i.setY(s,h);const u=x(l-c,r),p=x(l+c,r),f=x(l,r-c),m=x(l,r+c);let g=u-p,M=2*c,y=f-m;const v=1/(Math.hypot(g,M,y)||1);o[s*3]=g*v,o[s*3+1]=M*v,o[s*3+2]=y*v,a[s]=Math.hypot(l,r),t[s]=X(l*.22,r*.22)}return i.needsUpdate=!0,n.setAttribute("aNormal",new L(o,3)),n.setAttribute("aRadial",new L(a,1)),n.setAttribute("aRidgeMask",new L(t,1)),n}const $=`
    uniform float uTime;

    attribute vec3 aNormal;
    attribute float aRadial;
    attribute float aRidgeMask;

    varying float vElevation;
    varying float vRadial;
    varying vec3 vNormalApprox;
    varying float vRidgeMask;

    void main() {
        vec3 pos = position;
        // Ultra-cheap living tectonic breathing wave on precomputed Merapi mesh
        float breath = sin(uTime * 0.55 - aRadial * 0.32) * 0.08 * exp(-aRadial * 0.06);
        pos.y += breath;

        vElevation = pos.y;
        vRadial = aRadial;
        vNormalApprox = aNormal;
        vRidgeMask = aRidgeMask;

        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    }
`,ee=`
    uniform float uTime;
    uniform float uScroll;
    uniform vec2 uPointer;

    varying float vElevation;
    varying float vRadial;
    varying vec3 vNormalApprox;
    varying float vRidgeMask;

    void main() {
        vec3 N = normalize(vNormalApprox);

        // Directional sunlight + interactive cursor rim lighting
        vec3 sunDir = normalize(vec3(0.55 + uPointer.x * 0.35, 0.72, 0.42 - uPointer.y * 0.25));
        float diff = max(dot(N, sunDir), 0.0);
        float rim = pow(1.0 - max(N.y, 0.0), 2.2);

        // Elevation-based lithology palette (deep basalt -> forest slope -> rocky peak)
        float hNorm = clamp((vElevation + 2.6) / 8.2, 0.0, 1.0);
        vec3 colValley = vec3(0.015, 0.055, 0.048);
        vec3 colSlope  = vec3(0.035, 0.175, 0.140);
        vec3 colRidge  = vec3(0.060, 0.265, 0.215);
        vec3 colSummit = vec3(0.180, 0.165, 0.135);

        vec3 baseCol = mix(colValley, colSlope, smoothstep(0.05, 0.48, hNorm));
        baseCol = mix(baseCol, colRidge, smoothstep(0.42, 0.76, hNorm));
        baseCol = mix(baseCol, colSummit, smoothstep(0.74, 0.96, hNorm));

        vec3 shaded = baseCol * (0.48 + 0.95 * diff) + vec3(0.05, 0.24, 0.19) * rim * 0.35;

        // Crisp anti-aliased topographic contour lines (USGS cartographic style)
        float minorCoord = vElevation * 2.6;
        float minorDist = abs(fract(minorCoord - 0.5) - 0.5) / max(fwidth(minorCoord), 0.001);
        float minorLine = 1.0 - smoothstep(0.0, 1.35, minorDist);

        float majorCoord = vElevation * 0.52;
        float majorDist = abs(fract(majorCoord - 0.5) - 0.5) / max(fwidth(majorCoord), 0.001);
        float majorLine = 1.0 - smoothstep(0.0, 1.65, majorDist);

        vec3 contourCol = mix(vec3(0.16, 0.80, 0.60), vec3(0.18, 0.84, 0.76), smoothstep(0.0, 0.5, uScroll));
        contourCol = mix(contourCol, vec3(0.96, 0.66, 0.14), smoothstep(0.48, 0.95, uScroll));

        // Sweeping seismic / LiDAR elevation scan wave
        float scanPhase = fract(uTime * 0.085);
        float scanRadius = scanPhase * 22.0;
        float scanRing = exp(-pow(vRadial - scanRadius, 2.0) * 0.55) * (1.0 - scanPhase);
        float scanContourBoost = scanRing * (0.65 + majorLine * 1.4);

        // Living geothermal caldera glow & thermal ridge veins
        float craterGlow = exp(-pow(vRadial, 2.0) * 0.38) * smoothstep(2.4, 5.6, vElevation);
        float thermalPulse = 0.78 + 0.22 * sin(uTime * 1.35);
        float veinMask = smoothstep(0.68, 0.92, vRidgeMask) * exp(-vRadial * 0.14) * smoothstep(0.2, 0.95, uScroll);
        vec3 magmaColor = vec3(0.98, 0.55, 0.12);

        vec3 color = shaded;
        color += contourCol * minorLine * (0.14 + uScroll * 0.08);
        color += contourCol * majorLine * (0.34 + uScroll * 0.12);
        color += contourCol * scanContourBoost * 0.38;
        color += magmaColor * craterGlow * thermalPulse * (0.28 + uScroll * 0.62);
        color += magmaColor * veinMask * thermalPulse * 0.42;

        // Analytical atmospheric valley mist & distance fade (zero extra FBM passes)
        float valleyMist = smoothstep(1.6, -2.0, vElevation) * 0.55;
        float distFade = smoothstep(11.0, 24.5, vRadial);
        vec3 fogColor = vec3(0.012, 0.051, 0.043);
        color = mix(color, vec3(0.045, 0.145, 0.125), valleyMist * 0.5);
        color = mix(color, fogColor, distFade);

        gl_FragColor = vec4(color, 1.0 - distFade * 0.85);
    }
`;function ie({scrollProgressRef:n}){const i=N.useRef(null),[e,o]=N.useState(!1);return N.useEffect(()=>{const a=i.current;if(!a)return;let t;try{t=new B({antialias:!1,alpha:!1,powerPreference:"default",stencil:!1})}catch{o(!0);return}const c=new U,s=a.clientWidth||window.innerWidth,l=a.clientHeight||window.innerHeight,r=new O(46,s/l,.1,140);r.position.set(0,8.8,19.2),r.lookAt(0,1.4,0),t.setPixelRatio(Math.min(window.devicePixelRatio||1,1.25)),t.setSize(s,l),t.setClearColor(199947,1),t.domElement.style.display="block",t.domElement.style.width="100%",t.domElement.style.height="100%",a.innerHTML="",a.appendChild(t.domElement);const h=K(),u={uTime:{value:0},uScroll:{value:0},uPointer:{value:new Q(0,0)}},p=new q({vertexShader:$,fragmentShader:ee,uniforms:u,transparent:!0}),f=new Z(h,p);c.add(f);const m={x:0,y:0,targetX:0,targetY:0},g=d=>{m.targetX=d.clientX/window.innerWidth*2-1,m.targetY=-(d.clientY/window.innerHeight)*2+1};window.addEventListener("pointermove",g,{passive:!0});const M=()=>{if(!a)return;const d=a.clientWidth||window.innerWidth,R=a.clientHeight||window.innerHeight;r.aspect=d/R,r.updateProjectionMatrix(),t.setPixelRatio(Math.min(window.devicePixelRatio||1,1.25)),t.setSize(d,R)},y=new ResizeObserver(M);y.observe(a);const v=window.matchMedia("(prefers-reduced-motion: reduce)");let T=v.matches;const k=d=>{T=d.matches};v.addEventListener?.("change",k);let E=0,S=0,w=performance.now(),j=-1;const z=32,D=d=>{if(E=requestAnimationFrame(D),document.hidden){w=d;return}if(d-w<z)return;const R=Math.min((d-w)/1e3,.08);w=d;const A=Math.max(0,Math.min(1,n?.current??0)),P=Math.max(0,Math.min(1,(A-.03)/.1)),F=P*.96;if(i.current&&Math.abs(F-j)>.004&&(i.current.style.opacity=F.toFixed(3),j=F),P<=.002)return;T||(S+=R),m.x+=(m.targetX-m.x)*.06,m.y+=(m.targetY-m.y)*.06,u.uTime.value=S,u.uScroll.value=A,u.uPointer.value.set(m.x,m.y);const b=Math.max(0,(A-.06)/.94),W=b*Math.PI*.85+S*.035*P+m.x*.22,G=20.5-b*5.2,Y=7.4-b*2.8+m.y*1.15;r.position.x=Math.sin(W)*G,r.position.z=Math.cos(W)*G,r.position.y=Math.max(4,Y),r.lookAt(0,2.2-b*1.9,0),t.render(c,r)};return E=requestAnimationFrame(D),()=>{cancelAnimationFrame(E),window.removeEventListener("pointermove",g),v.removeEventListener?.("change",k),y.disconnect(),h.dispose(),p.dispose(),t.dispose()}},[n]),e?H.jsx("div",{"aria-hidden":"true",style:{position:"fixed",inset:0,zIndex:0,pointerEvents:"none",background:"radial-gradient(ellipse at 50% 25%, rgba(16,185,129,0.18) 0%, rgba(4,16,13,0.96) 65%, #030d0b 100%)"}}):H.jsx("div",{ref:i,"aria-hidden":"true",style:{position:"fixed",inset:0,zIndex:0,pointerEvents:"none",opacity:0,willChange:"opacity"}})}export{ie as default};
