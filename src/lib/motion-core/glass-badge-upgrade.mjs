import * as THREE from 'hanging-gallery-three';
import { createSurface } from './motion-runtime';

/** User-supplied Gemini recreation, refined for LeiBox. Design reference: Jib (@jbedln). */
export function createGlassBadgeUpgrade(target, initial, css, markup) {
  const surface = createSurface(target, { markup, css, width: 640, height: 640, responsive: true }, initial);
  const { element, document, window, on, ResizeObserver } = surface;
  const browser = target.ownerDocument.defaultView;
  const requestAnimationFrame = browser.requestAnimationFrame.bind(browser);
  const cancelAnimationFrame = browser.cancelAnimationFrame.bind(browser);
  const { setTimeout, clearTimeout } = surface;
  const performance = browser.performance;
  let options = { ...initial };
      const modalCard = document.getElementById('modalCard');
      const heroWrap = document.getElementById('heroWrap');
      const canvas = document.getElementById('hero-canvas');
      const upgradeBtn = document.getElementById('upgradeBtn');
      const upgradeShader = document.getElementById('upgradeShader');
      const upgradeLabel = document.getElementById('upgradeLabel');
      const notNowBtn = document.getElementById('notNowBtn');
      const replayBtn = document.getElementById('replayBtn');

      // ============================================================
      // 1. THREE.JS RENDERER & 5-TIER OPTICAL DEPTH-OF-FIELD PIPELINE
      // ============================================================
      const media = browser.matchMedia('(prefers-reduced-motion: reduce)');
      const motionPreference = { get matches() { return options.reducedMotion ?? media.matches; } };
      const pendingTimers = new Set();
      let isModalOpen = false;
      let destroyed = false;
      let inView = true;
      let restoreFocus = false;
      let onSceneUpdate = () => {};
      let onSceneDestroy = () => {};
      let onSceneOpen = () => {};
      let onSceneClose = () => {};

      function schedule(callback, delay) {
        const id = setTimeout(() => { pendingTimers.delete(id); callback(); }, delay);
        pendingTimers.add(id);
      }
      function clearPendingTimers() {
        pendingTimers.forEach(clearTimeout);
        pendingTimers.clear();
      }
      function openModal(notify = false) {
        clearPendingTimers();
        isModalOpen = true;
        replayBtn.hidden = true;
        replayBtn.classList.remove('is-visible');
        modalCard.inert = false;
        modalCard.removeAttribute('aria-hidden');
        modalCard.classList.remove('is-dismissing');
        modalCard.classList.add('is-visible');
        if (options.autoFocus || notify === true) modalCard.focus({ preventScroll: true });
        element.dataset.open = "true";
        if (notify === true) options.onOpenChange?.(true);
        onSceneOpen();
      }
      function dismissModal(notify = true) {
        if (!isModalOpen) return;
        clearPendingTimers();
        restoreFocus = modalCard.contains(document.activeElement);
        isModalOpen = false;
        element.dataset.open = "false";
        if (notify === true) options.onOpenChange?.(false);
        modalCard.inert = true;
        modalCard.setAttribute('aria-hidden', 'true');
        modalCard.classList.remove('is-visible');
        modalCard.classList.add('is-dismissing');
        onSceneClose();
        schedule(() => {
          replayBtn.hidden = false;
          replayBtn.classList.add('is-visible');
          if (restoreFocus) replayBtn.focus({ preventScroll: true });
        }, motionPreference.matches ? 0 : 260);
      }
      on(notNowBtn, 'click', () => dismissModal(true));
      on(replayBtn, 'click', () => openModal(true));
      on(modalCard, 'keydown', event => {
        if (!isModalOpen) return;
        if (event.key === 'Escape') { event.preventDefault(); dismissModal(); }
        if (event.key !== 'Tab') return;
        const active = document.activeElement;
        if (event.shiftKey && (active === upgradeBtn || active === modalCard)) {
          event.preventDefault(); notNowBtn.focus();
        } else if (!event.shiftKey && active === notNowBtn) {
          event.preventDefault(); upgradeBtn.focus();
        }
      });
      // This standalone recreation emits an integration event; it does not activate a subscription.
      on(upgradeBtn, 'click', () => {
        options.onUpgrade?.();
        upgradeBtn.dispatchEvent(new browser.CustomEvent('pro-upgrade-request', { bubbles: true, composed: true }));
      });
      function applyCopy() {
        const zh = options.locale === 'zh';
        modalCard.setAttribute('lang', zh ? 'zh-CN' : 'en');
        document.getElementById('modalTitle').textContent = options.title ?? (zh ? '使用 Pro 继续写作' : 'Keep writing with Pro');
        document.getElementById('modalDescription').textContent = options.description ?? (zh ? '免费试用已结束。你的 40 次写作记录仍可随时阅读与导出。' : 'Your free trial is over. Your 40 sessions\nstay yours to read and export anytime.');
        upgradeLabel.textContent = options.primaryLabel ?? (zh ? '升级到 Pro' : 'Upgrade to Pro');
        notNowBtn.textContent = options.secondaryLabel ?? (zh ? '暂时不用' : 'Not now');
        replayBtn.textContent = zh ? '重新播放弹窗' : 'Replay modal';
        surface.body.style.setProperty('--gbu-background', options.background ?? '#f1f1f1');
      }
      function markReady() {
        if (element.dataset.ready === 'true') return;
        element.dataset.ready = 'true';
        element.dispatchEvent(new browser.CustomEvent('leibox-motion-ready'));
      }
      applyCopy();
      const controller = {
        element, root: surface.root,
        update(next = {}) {
          if (destroyed) return;
          options = { ...options, ...next };
          surface.controller.update(next);
          applyCopy();
          if ('open' in next && Boolean(next.open) !== isModalOpen) {
            if (next.open) openModal(false); else dismissModal(false);
          }
          onSceneUpdate(next);
        },
        getState: () => ({ open: isModalOpen, paused: Boolean(options.paused), ready: element.dataset.ready === 'true', time: Number(element.dataset.time ?? 0), renderer: element.dataset.renderer ?? 'fallback' }),
        destroy() {
          if (destroyed) return;
          destroyed = true;
          clearPendingTimers();
          onSceneDestroy();
          surface.controller.destroy();
        },
      };
      schedule(() => {
        if (options.open !== false) openModal(false);
        else { replayBtn.hidden = false; replayBtn.classList.add('is-visible'); markReady(); }
      }, 100);

      let renderer;
      try {
        renderer = new THREE.WebGLRenderer({
          canvas, antialias: true, alpha: true, powerPreference: 'default'
        });
      } catch {
        heroWrap.classList.add('is-fallback');
        element.dataset.renderer = 'fallback';
        markReady();
        return controller;
      }
      element.dataset.renderer = 'webgl';
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.autoClear = false;
      renderer.outputEncoding = THREE.sRGBEncoding;

      let width = heroWrap.clientWidth || 440;
      let height = heroWrap.clientHeight || 248;
      renderer.setSize(width, height, false);

      // Keep composition constant as the card narrows, including the off-edge foreground badge.
      function verticalFov() {
        return THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(31) / 2) * (440 / 248) / (width / height)));
      }
      const camera = new THREE.PerspectiveCamera(verticalFov(), width / height, 0.1, 50);
      camera.position.set(0, 0, 8.6);
      camera.lookAt(0, 0, 0);

      // Dedicated scene per focal plane so each badge gets its own physically scaled CoC blur:
      // Tier 3 (deepest bg): bottom-left badge -> ~6.5px blur
      // Tier 2 (mid-deep bg): top-right badge  -> ~4.5px blur
      // Tier 1 (near-mid bg): top-left badge   -> ~1.7px subtle soft focus
      // Tier 0 (focal plane): hero badge       -> 0px razor sharp
      // Tier 4 (near lens fg): far-right badge -> ~16px creamy heavy bokeh
      const sceneTier3 = new THREE.Scene();
      const sceneTier2 = new THREE.Scene();
      const sceneTier1 = new THREE.Scene();
      const sceneHero  = new THREE.Scene();
      const sceneTier4 = new THREE.Scene();

      const postCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      const quadGeo = new THREE.PlaneGeometry(2, 2);

      const rtOpts = {
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        format: THREE.RGBAFormat,
        type: THREE.UnsignedByteType,
        depthBuffer: true,
        stencilBuffer: false
      };

      function createRT(scale) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = Math.max(2, Math.floor(width * dpr * scale));
        const h = Math.max(2, Math.floor(height * dpr * scale));
        return new THREE.WebGLRenderTarget(w, h, rtOpts);
      }

      // Separate ping-pong RTs tuned to each optical blur tier
      let rtT3A = createRT(0.55), rtT3B = createRT(0.55);
      let rtT2A = createRT(0.65), rtT2B = createRT(0.65);
      let rtT1A = createRT(0.90), rtT1B = createRT(0.90);
      let rtT4A = createRT(0.38), rtT4B = createRT(0.38);

      // ============================================================
      // 2. AIRY SKY BACKDROP & BOTTOM SEAMLESS WHITE MIST SHADERS
      // ============================================================
      const skyMaterial = new THREE.ShaderMaterial({
        depthTest: false,
        depthWrite: false,
        uniforms: {
          uHoverMix: { value: 0.0 },
          uTime: { value: 0.0 }
        },
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = vec4(position.xy, 0.0, 1.0);
          }
        `,
        fragmentShader: `
          varying vec2 vUv;
          uniform float uHoverMix;
          uniform float uTime;

          void main() {
            vec3 topLeft  = vec3(0.58, 0.79, 1.00);
            vec3 topMid   = vec3(0.81, 0.91, 1.00);
            vec3 topRight = vec3(0.66, 0.83, 1.00);
            vec3 midLeft  = vec3(0.75, 0.89, 1.00);
            vec3 midRight = vec3(0.87, 0.86, 1.00);

            vec3 topColor = mix(topLeft, topMid, smoothstep(0.0, 0.50, vUv.x));
            topColor = mix(topColor, topRight, smoothstep(0.50, 1.0, vUv.x));
            vec3 midColor = mix(midLeft, midRight, smoothstep(0.15, 0.95, vUv.x));

            float centerGlow = exp(-pow((vUv.x - 0.5) * 2.1, 2.0) - pow((vUv.y - 0.55) * 2.4, 2.0));
            midColor = mix(midColor, vec3(0.93, 0.87, 0.99), uHoverMix * 0.24 * centerGlow);

            vec3 col = mix(midColor, topColor, smoothstep(0.36, 1.0, vUv.y));
            float whiteFade = smoothstep(0.06, 0.42, vUv.y);
            col = mix(vec3(1.0), col, whiteFade);

            float cloud1 = exp(-pow((vUv.x - 0.46) * 2.5, 2.0) - pow((vUv.y - 0.57) * 2.9, 2.0));
            col = mix(col, vec3(0.975, 0.988, 1.0), cloud1 * 0.30);

            gl_FragColor = vec4(col, 1.0);
          }
        `
      });
      const skyScene = new THREE.Scene();
      skyScene.add(new THREE.Mesh(quadGeo, skyMaterial));

      const mistMaterial = new THREE.ShaderMaterial({
        transparent: true,
        depthTest: false,
        depthWrite: false,
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = vec4(position.xy, 0.0, 1.0);
          }
        `,
        fragmentShader: `
          varying vec2 vUv;
          void main() {
            float a = 1.0 - smoothstep(0.0, 0.16, vUv.y);
            gl_FragColor = vec4(1.0, 1.0, 1.0, a * a);
          }
        `
      });
      const mistScene = new THREE.Scene();
      mistScene.add(new THREE.Mesh(quadGeo, mistMaterial));

      // ============================================================
      // 3. SEPARABLE 9-TAP OPTICAL GAUSSIAN BLUR & COMPOSITE
      // ============================================================
      const blurMaterial = new THREE.ShaderMaterial({
        transparent: false,
        depthTest: false,
        depthWrite: false,
        uniforms: {
          tDiffuse: { value: null },
          uResolution: { value: new THREE.Vector2(1, 1) },
          uDirection: { value: new THREE.Vector2(1, 0) }
        },
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = vec4(position.xy, 0.0, 1.0);
          }
        `,
        fragmentShader: `
          uniform sampler2D tDiffuse;
          uniform vec2 uResolution;
          uniform vec2 uDirection;
          varying vec2 vUv;

          void main() {
            vec2 off1 = (vec2(1.3846153846) * uDirection) / uResolution;
            vec2 off2 = (vec2(3.2307692308) * uDirection) / uResolution;
            vec4 sum = texture2D(tDiffuse, vUv) * 0.2270270270;
            sum += texture2D(tDiffuse, vUv + off1) * 0.3162162162;
            sum += texture2D(tDiffuse, vUv - off1) * 0.3162162162;
            sum += texture2D(tDiffuse, vUv + off2) * 0.0702702703;
            sum += texture2D(tDiffuse, vUv - off2) * 0.0702702703;
            gl_FragColor = sum;
          }
        `
      });
      const blurScene = new THREE.Scene();
      blurScene.add(new THREE.Mesh(quadGeo, blurMaterial));

      // Premultiplied-alpha composite (eliminates dark/black halos on Gaussian-blurred FBO layers)
      const compositeMaterial = new THREE.ShaderMaterial({
        transparent: true,
        depthTest: false,
        depthWrite: false,
        blending: THREE.CustomBlending,
        blendEquation: THREE.AddEquation,
        blendSrc: THREE.OneFactor,
        blendDst: THREE.OneMinusSrcAlphaFactor,
        blendEquationAlpha: THREE.AddEquation,
        blendSrcAlpha: THREE.OneFactor,
        blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
        uniforms: {
          tDiffuse: { value: null },
          uOpacity: { value: 1.0 }
        },
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = vec4(position.xy, 0.0, 1.0);
          }
        `,
        fragmentShader: `
          uniform sampler2D tDiffuse;
          uniform float uOpacity;
          varying vec2 vUv;
          void main() {
            vec4 c = texture2D(tDiffuse, vUv);
            gl_FragColor = c * uOpacity;
          }
        `
      });
      const compositeScene = new THREE.Scene();
      compositeScene.add(new THREE.Mesh(quadGeo, compositeMaterial));

      // ============================================================
      // 4. EXACT 2-ROUNDED-SQUARES OCTAGRAM + RAISED GLASS LIP + CHECKMARK
      // ============================================================
      function sdRoundBox(px, py, b, r) {
        const qx = Math.abs(px) - (b - r);
        const qy = Math.abs(py) - (b - r);
        const out = Math.hypot(Math.max(qx, 0.0), Math.max(qy, 0.0));
        const inn = Math.min(Math.max(qx, qy), 0.0);
        return out + inn - r;
      }

      function smin(a, b, k) {
        const h = Math.max(k - Math.abs(a - b), 0.0) / k;
        return Math.min(a, b) - h * h * k * 0.25;
      }

      function sdOctagram(px, py, b, r, k) {
        const d1 = sdRoundBox(px, py, b, r);
        const c = Math.SQRT1_2;
        const rx = (px - py) * c;
        const ry = (px + py) * c;
        const d2 = sdRoundBox(rx, ry, b, r);
        return smin(d1, d2, k);
      }

      function sampleOctagramPoints(segments, scaleMul) {
        const pts = [];
        const b = 0.72 * scaleMul;
        const r = 0.178 * scaleMul;
        const k = 0.128 * scaleMul;
        for (let i = 0; i < segments; i++) {
          const th = (i / segments) * Math.PI * 2;
          const ct = Math.cos(th);
          const st = Math.sin(th);
          let lo = 0.15 * scaleMul;
          let hi = 1.45 * scaleMul;
          for (let it = 0; it < 20; it++) {
            const mid = 0.5 * (lo + hi);
            if (sdOctagram(mid * ct, mid * st, b, r, k) < 0) lo = mid;
            else hi = mid;
          }
          const rad = 0.5 * (lo + hi);
          pts.push(new THREE.Vector2(rad * ct, rad * st));
        }
        return pts;
      }

      function createOctagramBodyGeometry() {
        const pts = sampleOctagramPoints(128, 1.0);
        const shape = new THREE.Shape(pts);
        const geom = new THREE.ExtrudeGeometry(shape, {
          depth: 0.25,
          bevelEnabled: true,
          bevelThickness: 0.115,
          bevelSize: 0.088,
          bevelOffset: 0,
          bevelSegments: 8,
          curveSegments: 1
        });
        geom.translate(0, 0, -0.125);
        geom.computeVertexNormals();
        return geom;
      }

      // Sleek, delicate 3D crystal glass inner rim matching the thin translucent glass lip in reference
      function createRaisedGlassLipGeometry() {
        const outerPts = sampleOctagramPoints(128, 0.942);
        const innerPts = sampleOctagramPoints(128, 0.920).reverse();
        const shape = new THREE.Shape(outerPts);
        const hole = new THREE.Path(innerPts);
        shape.holes.push(hole);

        const geom = new THREE.ExtrudeGeometry(shape, {
          depth: 0.008,
          bevelEnabled: true,
          bevelThickness: 0.012,
          bevelSize: 0.010,
          bevelSegments: 4,
          curveSegments: 1
        });
        geom.translate(0, 0, -0.004);
        geom.computeVertexNormals();
        return geom;
      }

      // Clean deduplicated polygon checkmark (zero coincident vertices -> zero bevel artifacts)
      function createCheckmarkShape(radius) {
        const p0 = new THREE.Vector2(-0.245, 0.022);
        const p1 = new THREE.Vector2(-0.065, -0.158);
        const p2 = new THREE.Vector2(0.245, 0.152);

        const d1 = p1.clone().sub(p0).normalize();
        const n1 = new THREE.Vector2(-d1.y, d1.x);
        const d2 = p2.clone().sub(p1).normalize();
        const n2 = new THREE.Vector2(-d2.y, d2.x);

        const pts = [];
        const pushPt = (x, y) => {
          if (pts.length === 0 || Math.hypot(x - pts[pts.length - 1].x, y - pts[pts.length - 1].y) > 0.002) {
            pts.push(new THREE.Vector2(x, y));
          }
        };
        const pushArc = (center, a0, a1, steps) => {
          let end = a1;
          while (end <= a0) end += Math.PI * 2;
          for (let i = 0; i <= steps; i++) {
            const a = a0 + (end - a0) * (i / steps);
            pushPt(center.x + Math.cos(a) * radius, center.y + Math.sin(a) * radius);
          }
        };

        // 1. Top-left rounded end cap around p0
        const aN1 = Math.atan2(n1.y, n1.x);
        pushArc(p0, aN1, aN1 + Math.PI, 14);

        // 2. Bottom rounded elbow around p1
        const aMN1 = Math.atan2(-n1.y, -n1.x);
        const aMN2 = Math.atan2(-n2.y, -n2.x);
        pushArc(p1, aMN1, aMN2, 12);

        // 3. Top-right rounded end cap around p2
        pushArc(p2, aMN2, aMN2 + Math.PI, 14);

        // 4. Clean inner V corner with tiny bevel-safe chamfer
        const a1 = p0.clone().addScaledVector(n1, radius);
        const a2 = p1.clone().addScaledVector(n2, radius);
        const denom = d1.x * d2.y - d1.y * d2.x;
        const t = ((a2.x - a1.x) * d2.y - (a2.y - a1.y) * d2.x) / denom;
        const innerPt = a1.clone().addScaledVector(d1, t);
        const cIn = 0.014;
        pushPt(innerPt.x + d2.x * cIn, innerPt.y + d2.y * cIn);
        pushPt(innerPt.x - d1.x * cIn, innerPt.y - d1.y * cIn);

        if (pts.length > 2 && Math.hypot(pts[pts.length - 1].x - pts[0].x, pts[pts.length - 1].y - pts[0].y) < 0.002) {
          pts.pop();
        }
        return new THREE.Shape(pts);
      }

      function createCheckmarkGeometry() {
        const shape = createCheckmarkShape(0.056);
        const geom = new THREE.ExtrudeGeometry(shape, {
          depth: 0.036,
          bevelEnabled: true,
          bevelThickness: 0.018,
          bevelSize: 0.014,
          bevelSegments: 4,
          curveSegments: 1
        });
        geom.translate(0, 0, -0.018);
        geom.computeVertexNormals();
        return geom;
      }

      // Delicate tight recessed glass highlight rim hugging the checkmark base
      function createCheckBezelGeometry() {
        const shape = createCheckmarkShape(0.083);
        const geom = new THREE.ExtrudeGeometry(shape, {
          depth: 0.008,
          bevelEnabled: true,
          bevelThickness: 0.010,
          bevelSize: 0.008,
          bevelSegments: 4,
          curveSegments: 1
        });
        geom.translate(0, 0, -0.004);
        geom.computeVertexNormals();
        return geom;
      }

      const sharedBodyGeo = createOctagramBodyGeometry();
      const sharedLipGeo = createRaisedGlassLipGeometry();
      const sharedCheckGeo = createCheckmarkGeometry();
      const sharedCheckBezelGeo = createCheckBezelGeometry();

      // ============================================================
      // 5. STUDIO HDRI CRYSTAL GLASS + CHROMATIC DISPERSION SHADERS
      // ============================================================
      const commonVertexShader = `
        varying vec3 vWorldNormal;
        varying vec3 vLocalNormal;
        varying vec3 vViewPos;
        varying vec3 vLocalPos;

        void main() {
          vLocalNormal = normalize(normal);
          vLocalPos = position;
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vViewPos = -mvPos.xyz;
          vWorldNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * mvPos;
        }
      `;

      const badgeFragmentShader = `
        varying vec3 vWorldNormal;
        varying vec3 vLocalNormal;
        varying vec3 vViewPos;
        varying vec3 vLocalPos;

        uniform float uPinkMix;
        uniform float uWarmAccent;
        uniform float uPhase;
        uniform float uOpacity;

        // Procedural Studio HDRI Environment Sampler (softbox + cool sky + rose bounce)
        vec3 sampleStudioEnv(vec3 dir) {
          vec3 d = normalize(dir);
          // Base studio cyclorama: cool sky-blue left/top -> lavender/rose right/bottom
          vec3 skyTop    = vec3(0.76, 0.90, 1.00);
          vec3 leftWall  = vec3(0.45, 0.74, 1.00);
          vec3 rightWall = vec3(0.98, 0.72, 0.89);
          vec3 floorCol  = vec3(0.94, 0.95, 1.00);

          vec3 env = mix(leftWall, rightWall, smoothstep(-0.75, 0.75, d.x));
          env = mix(floorCol, env, smoothstep(-0.65, 0.25, d.y));
          env = mix(env, skyTop, smoothstep(0.15, 0.85, d.y));

          // Crisp overhead key softbox strip
          float softbox1 = smoothstep(0.62, 0.93, dot(d, normalize(vec3(-0.35, 0.78, 0.52))));
          // Secondary right-side rose-white rim strip
          float softbox2 = smoothstep(0.72, 0.96, dot(d, normalize(vec3(0.75, -0.35, 0.56))));
          // Deep refractive cobalt studio negative fill for glass contrast
          float negFill  = smoothstep(0.55, 0.92, dot(d, normalize(vec3(-0.82, -0.25, 0.45))));

          env += vec3(1.0, 1.0, 1.0) * softbox1 * 0.65;
          env += vec3(1.0, 0.85, 0.96) * softbox2 * 0.45;
          env = mix(env, vec3(0.18, 0.40, 0.86), negFill * 0.42);
          return env;
        }

        vec3 thinFilmColor(float t) {
          vec3 skyBlue  = vec3(0.47, 0.76, 1.00);
          vec3 iceCyan  = vec3(0.76, 0.92, 1.00);
          vec3 pearl    = vec3(0.96, 0.96, 1.00);
          vec3 rosePink = vec3(1.00, 0.67, 0.84);
          vec3 lavender = vec3(0.77, 0.64, 0.99);
          vec3 peach    = vec3(1.00, 0.77, 0.73);

          float p = fract(t);
          vec3 c = mix(skyBlue, iceCyan, smoothstep(0.0, 0.22, p));
          c = mix(c, pearl, smoothstep(0.18, 0.42, p));
          c = mix(c, rosePink, smoothstep(0.38, 0.68, p));
          c = mix(c, lavender, smoothstep(0.66, 0.88, p));
          c = mix(c, skyBlue, smoothstep(0.84, 1.0, p));

          c = mix(c, mix(lavender, peach, smoothstep(0.22, 0.82, p)), uWarmAccent * 0.58);
          return c;
        }

        void main() {
          vec3 N = normalize(vWorldNormal);
          vec3 V = normalize(vViewPos);
          float NdotV = clamp(dot(N, V), 0.0, 1.0);
          float fresnel = pow(1.0 - NdotV, 2.35);

          float zAbs = abs(vLocalNormal.z);
          float bevelFactor = 1.0 - smoothstep(0.42, 0.97, zAbs);
          float sideFactor = 1.0 - smoothstep(0.04, 0.28, zAbs);

          // View-dependent blue/rose reflection keeps the face legible without clipping to white.
          float diagGrad = clamp(0.48 + vLocalPos.x * 0.42 - vLocalPos.y * 0.48, 0.0, 1.0);
          float roseMask = smoothstep(0.26, 0.87, diagGrad + uPinkMix * 0.24);
          vec3 baseFace = mix(vec3(0.24, 0.58, 0.88), vec3(1.0, 0.60, 0.78), roseMask);
          float pearl = exp(-pow((diagGrad - 0.50) * 4.5, 2.0));
          baseFace = mix(baseFace, vec3(0.78, 0.91, 1.0), pearl * 0.46);
          float roseWash = smoothstep(0.35, 0.95, uPinkMix);
          baseFace = mix(baseFace, mix(vec3(0.88, 0.48, 0.73), vec3(1.0, 0.76, 0.81), diagGrad), roseWash * 0.64);
          float softReflection = exp(-pow((vLocalPos.y - 0.36 - vLocalPos.x * 0.32 + V.y * 0.5) * 6.0, 2.0));
          baseFace = mix(baseFace, vec3(0.83, 0.95, 1.0), softReflection * 0.35);
          float glassBand = exp(-pow((diagGrad - 0.46 + V.x * 0.12 - V.y * 0.45) * 13.0, 2.0));
          baseFace = mix(baseFace, vec3(0.94, 0.98, 1.0), glassBand * 0.36);
          vec3 sunset = mix(vec3(0.50, 0.31, 0.88), vec3(1.0, 0.69, 0.47), smoothstep(0.18, 0.84, diagGrad));
          baseFace = mix(baseFace, sunset, uWarmAccent * 0.72);

          // Chromatic dispersion studio HDRI reflection on bevels & sides
          vec3 R = reflect(-V, N);
          vec3 envR = sampleStudioEnv(R + N * 0.055);
          vec3 envG = sampleStudioEnv(R);
          vec3 envB = sampleStudioEnv(R - N * 0.055);
          vec3 dispEnv = vec3(envR.r, envG.g, envB.b);

          // Combine frosted pearlescent interior with crystal clearcoat reflections
          vec3 col = mix(baseFace, dispEnv, 0.08 + bevelFactor * 0.48 + sideFactor * 0.26);

          // Rich cobalt-blue & magenta-violet refractive glass edge absorption
          vec3 cobaltAbs = vec3(0.19, 0.44, 0.88);
          vec3 magentaAbs = vec3(0.84, 0.46, 0.82);
          vec3 absTint = mix(cobaltAbs, magentaAbs, smoothstep(-0.35, 0.55, vLocalNormal.x - vLocalNormal.y * 0.65));

          float edgeBand = smoothstep(0.14, 0.62, bevelFactor) * (1.0 - smoothstep(0.68, 0.96, fresnel));
          col = mix(col, absTint, edgeBand * 0.61);

          // Crisp icy-white & rose crystal Fresnel edge glint
          vec3 rimLight = mix(vec3(0.95, 0.985, 1.0), vec3(1.0, 0.86, 0.96), smoothstep(-0.2, 0.65, vLocalNormal.x - vLocalNormal.y));
          col = mix(col, rimLight, fresnel * 0.62);

          // Razor-sharp studio clearcoat specular highlights
          vec3 L1 = normalize(vec3(-0.55, 0.82, 0.88));
          vec3 L2 = normalize(vec3(0.75, -0.50, 0.68));
          float spec1 = pow(max(dot(N, normalize(L1 + V)), 0.0), 64.0);
          float spec2 = pow(max(dot(N, normalize(L2 + V)), 0.0), 28.0);
          col += vec3(1.0, 1.0, 1.0) * spec1 * (0.05 + 0.40 * bevelFactor);
          col += vec3(1.0, 0.84, 0.96) * spec2 * (0.03 + 0.27 * bevelFactor);

          // Clean refractive silhouette contour so crystal glass pops against light sky
          float contour = smoothstep(0.76, 0.97, 1.0 - NdotV);
          col = mix(col, absTint * 0.94, contour * 0.34);

          gl_FragColor = vec4(clamp(col, 0.0, 1.0), uOpacity);
        }
      `;

      // Dedicated crystal glass lip & checkmark bezel shader (ultra-bright glossy optical rim)
      const crystalRimFragmentShader = `
        varying vec3 vWorldNormal;
        varying vec3 vLocalNormal;
        varying vec3 vViewPos;
        varying vec3 vLocalPos;

        uniform float uPinkMix;
        uniform float uOpacity;

        void main() {
          vec3 N = normalize(vWorldNormal);
          vec3 V = normalize(vViewPos);
          float NdotV = clamp(dot(N, V), 0.0, 1.0);
          float fresnel = pow(1.0 - NdotV, 1.85);

          vec3 L1 = normalize(vec3(-0.55, 0.85, 0.85));
          vec3 L2 = normalize(vec3(0.72, -0.55, 0.65));
          float spec1 = pow(max(dot(N, normalize(L1 + V)), 0.0), 48.0);
          float spec2 = pow(max(dot(N, normalize(L2 + V)), 0.0), 22.0);

          vec3 coolGlass = vec3(0.78, 0.91, 1.00);
          vec3 roseGlass = vec3(1.00, 0.83, 0.94);
          vec3 base = mix(coolGlass, roseGlass, clamp(0.35 + vLocalPos.x * 0.55 - vLocalPos.y * 0.45 + uPinkMix * 0.32, 0.0, 1.0));

          // Crisp refractive dark-blue inner edge crease + pure white specular ridge
          vec3 edgeBlue = mix(vec3(0.28, 0.52, 0.90), vec3(0.80, 0.48, 0.82), smoothstep(-0.3, 0.5, vLocalPos.x - vLocalPos.y));
          vec3 col = mix(edgeBlue * 0.70, base, smoothstep(0.12, 0.95, abs(vLocalNormal.z)));
          col = mix(col, vec3(0.99, 0.995, 1.0), fresnel * 0.72);
          col += vec3(1.0) * spec1 * 0.78;
          col += vec3(1.0, 0.88, 0.97) * spec2 * 0.38;

          gl_FragColor = vec4(clamp(col, 0.0, 1.0), uOpacity);
        }
      `;

      const checkFragmentShader = `
        varying vec3 vWorldNormal;
        varying vec3 vLocalNormal;
        varying vec3 vViewPos;
        varying vec3 vLocalPos;

        uniform float uPinkMix;
        uniform float uOpacity;

        void main() {
          vec3 N = normalize(vWorldNormal);
          vec3 V = normalize(vViewPos);
          float NdotV = clamp(dot(N, V), 0.0, 1.0);
          float fresnel = pow(1.0 - NdotV, 2.3);

          vec3 L1 = normalize(vec3(-0.55, 0.82, 0.92));
          float spec = pow(max(dot(N, normalize(L1 + V)), 0.0), 48.0);

          vec3 cobalt = vec3(0.13, 0.24, 0.64);
          vec3 indigo = vec3(0.22, 0.20, 0.52);
          vec3 plum   = vec3(0.38, 0.17, 0.40);

          vec3 base = mix(cobalt, indigo, clamp(0.45 + vLocalPos.x * 1.3, 0.0, 1.0));
          base = mix(base, plum, uPinkMix * 0.52);

          float diff = 0.66 + 0.38 * clamp(dot(N, L1), 0.0, 1.0);
          vec3 col = base * diff;

          // Glossy sky-white rim and clearcoat highlight on the plump 3D checkmark
          col += vec3(0.80, 0.90, 1.0) * fresnel * 0.58;
          col += vec3(0.97, 0.99, 1.0) * spec * 0.20;

          gl_FragColor = vec4(clamp(col, 0.0, 1.0), uOpacity);
        }
      `;

      function createBadgeAssembly(opts) {
        const group = new THREE.Group();

        const bodyMat = new THREE.ShaderMaterial({
          vertexShader: commonVertexShader,
          fragmentShader: badgeFragmentShader,
          transparent: true,
          uniforms: {
            uPinkMix: { value: opts.pinkMix },
            uWarmAccent: { value: opts.warmAccent || 0.0 },
            uPhase: { value: opts.phase || 0.0 },
            uOpacity: { value: 1.0 }
          }
        });

        const lipMat = new THREE.ShaderMaterial({
          vertexShader: commonVertexShader,
          fragmentShader: crystalRimFragmentShader,
          transparent: true,
          uniforms: {
            uPinkMix: { value: opts.pinkMix },
            uOpacity: { value: 0.72 }
          }
        });

        const checkMat = new THREE.ShaderMaterial({
          vertexShader: commonVertexShader,
          fragmentShader: checkFragmentShader,
          transparent: true,
          uniforms: {
            uPinkMix: { value: opts.pinkMix },
            uOpacity: { value: 1.0 }
          }
        });

        // 1. Main crystal octagram body
        group.add(new THREE.Mesh(sharedBodyGeo, bodyMat));

        // 2. Sculpted 3D raised crystal glass lip on front & back
        const lipFront = new THREE.Mesh(sharedLipGeo, lipMat);
        lipFront.position.z = 0.258;
        group.add(lipFront);

        const lipBack = new THREE.Mesh(sharedLipGeo, lipMat);
        lipBack.position.z = -0.258;
        group.add(lipBack);

        // 3. Crystal glass bezel halo around checkmark (front & back)
        const bezelFront = new THREE.Mesh(sharedCheckBezelGeo, lipMat);
        bezelFront.position.z = 0.266;
        group.add(bezelFront);

        const bezelBack = new THREE.Mesh(sharedCheckBezelGeo, lipMat);
        bezelBack.position.z = -0.266;
        bezelBack.rotation.y = Math.PI;
        group.add(bezelBack);

        // 4. Plump glossy sapphire-cobalt 3D checkmark (front & back)
        const checkFront = new THREE.Mesh(sharedCheckGeo, checkMat);
        checkFront.position.z = 0.288;
        group.add(checkFront);

        const checkBack = new THREE.Mesh(sharedCheckGeo, checkMat);
        checkBack.position.z = -0.288;
        checkBack.rotation.y = Math.PI;
        group.add(checkBack);

        group.position.set(opts.x, opts.y, opts.z);
        group.scale.setScalar(0.0001);

        return {
          group,
          bodyMat,
          lipMat,
          checkMat,
          basePos: new THREE.Vector3(opts.x, opts.y, opts.z),
          baseRot: new THREE.Euler(opts.rx || 0, opts.ry || 0, opts.rz || 0),
          targetScale: opts.scale,
          basePinkMix: opts.pinkMix,
          // Spring physics state (scale, spin, flip, AND individual elastic bounce!)
          scale: 0.0,
          scaleVel: 0.0,
          spinY: 0.0,
          spinYVel: 0.0,
          spinYTarget: 0.0,
          flipX: 0.0,
          flipXVel: 0.0,
          flipXTarget: 0.0,
          bounceY: 0.0,
          bounceYVel: 0.0,
          wobbleZ: 0.0,
          wobbleZVel: 0.0,
          floatOffset: opts.floatOffset || 0.0,
          floatSpeed: opts.floatSpeed || 1.35,
          floatAmp: opts.floatAmp || 0.06,
          parallax: opts.parallax || 0.08,
          popDelay: opts.popDelay || 0.0,
          spinDelay: opts.spinDelay || 0.0,
          hoverBounceDelay: opts.hoverBounceDelay || 0.0,
          hoverBounceImpulse: opts.hoverBounceImpulse || 2.2,
          popped: false,
          spun: false
        };
      }

      // Soft ambient sky-blue floor shadow beneath hero badge
      const shadowMaterial = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { uOpacity: { value: 0.0 } },
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          varying vec2 vUv;
          uniform float uOpacity;
          void main() {
            vec2 p = (vUv - 0.5) * 2.0;
            float d = length(vec2(p.x * 1.0, p.y * 2.1));
            float a = exp(-d * d * 2.8) * uOpacity;
            gl_FragColor = vec4(0.42, 0.67, 0.96, a);
          }
        `
      });
      const shadowPlane = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.1), shadowMaterial);
      shadowPlane.position.set(0.0, -1.24, -0.4);
      sceneHero.add(shadowPlane);

      // Instantiate the 5 badges across 5 distinct focal planes:
      const heroBadge = createBadgeAssembly({
        x: 0.0, y: 0.15, z: 0.0,
        rx: 0.12, ry: -0.12, rz: -0.025,
        scale: 1.30,
        pinkMix: 0.10,
        warmAccent: 0.0,
        phase: 0.0,
        floatOffset: 0.0,
        floatSpeed: 1.5,
        floatAmp: 0.025,
        parallax: 0.04,
        popDelay: 0.34,
        spinDelay: 0.86,
        hoverBounceDelay: 0,
        hoverBounceImpulse: 2.8
      });
      sceneHero.add(heroBadge.group);

      // Tier 1: Near-midground (subtle ~1.7px soft focus, glass lip still legible)
      const topLeftBadge = createBadgeAssembly({
        x: -3.02, y: 0.98, z: -0.55,
        rx: 0.08, ry: 0.18, rz: 0.12,
        scale: 0.63,
        pinkMix: 0.90,
        warmAccent: 0.16,
        phase: 1.2,
        floatOffset: 1.4,
        floatSpeed: 1.28,
        floatAmp: 0.068,
        parallax: 0.11,
        popDelay: 0.42,
        spinDelay: 1.02,
        hoverBounceDelay: 55,
        hoverBounceImpulse: 2.85
      });
      sceneTier1.add(topLeftBadge.group);

      // Tier 2: Mid-deep background (~4.5px medium blur)
      const topRightBadge = createBadgeAssembly({
        x: 1.94, y: 1.46, z: -1.35,
        rx: 0.14, ry: -0.22, rz: -0.18,
        scale: 0.48,
        pinkMix: 0.72,
        warmAccent: 0.88,
        phase: 3.1,
        floatOffset: 4.1,
        floatSpeed: 1.22,
        floatAmp: 0.062,
        parallax: 0.14,
        popDelay: 0.46,
        spinDelay: 0.98,
        hoverBounceDelay: 95,
        hoverBounceImpulse: 2.55
      });
      sceneTier2.add(topRightBadge.group);

      // Tier 3: Deepest background (~6.5px deeper soft blur)
      const bottomLeftBadge = createBadgeAssembly({
        x: -2.10, y: -1.14, z: -1.15,
        rx: -0.06, ry: 0.18, rz: -0.14,
        scale: 0.43,
        pinkMix: 0.68,
        warmAccent: 0.12,
        phase: 2.3,
        floatOffset: 2.7,
        floatSpeed: 1.38,
        floatAmp: 0.058,
        parallax: 0.17,
        popDelay: 0.48,
        spinDelay: 0.94,
        hoverBounceDelay: 75,
        hoverBounceImpulse: 2.7
      });
      sceneTier3.add(bottomLeftBadge.group);

      // Tier 4: Near-lens foreground (~16px heavy creamy optical bokeh)
      const fgRightBadge = createBadgeAssembly({
        x: 3.60, y: 0.20, z: 1.05,
        rx: -0.08, ry: -0.24, rz: 0.16,
        scale: 1.18,
        pinkMix: 0.80,
        warmAccent: 0.76,
        phase: 4.5,
        floatOffset: 5.2,
        floatSpeed: 1.08,
        floatAmp: 0.082,
        parallax: -0.20,
        popDelay: 0.40,
        spinDelay: 1.08,
        hoverBounceDelay: 120,
        hoverBounceImpulse: 3.1
      });
      sceneTier4.add(fgRightBadge.group);

      const allBadges = [heroBadge, topLeftBadge, topRightBadge, bottomLeftBadge, fgRightBadge];

      // ============================================================
      // 6. SPRING PHYSICS & MULTI-BADGE BOUNCE STATE
      // ============================================================
      let elapsedSinceOpen = 0;
      let globalTime = 0;

      let isBtnHovered = false;
      let btnHoverMix = 0.0;
      let btnTargetX = 0.5;
      let btnCursorX = 0.5;
      let btnCursorXVel = 0.0;

      let pointerNormX = 0.0;
      let pointerNormY = 0.0;
      let smoothPointerX = 0.0;
      let smoothPointerY = 0.0;

      let heroPinkTarget = 0.10;
      let heroPinkCurrent = 0.10;
      let lastTriggerTime = -10;
      let frameId = 0;
      let contextLost = false;

      function stepSpring(val, vel, target, stiffness, damping, dt) {
        // Small fixed substeps keep the same spring stable on slower displays.
        const steps = Math.max(1, Math.ceil(dt * 120));
        const step = dt / steps;
        for (let i = 0; i < steps; i++) {
          vel += (target - val) * stiffness * step;
          vel *= Math.exp(-damping * step);
          val += vel * step;
        }
        return [val, vel];
      }

      function requestRender() {
        if (!destroyed && !frameId && isModalOpen && !document.hidden && inView && !contextLost) {
          frameId = requestAnimationFrame(animate);
        }
      }

      function renderBlurredScene(scene, rtA, rtB, passes, spread) {
        renderer.setRenderTarget(rtA);
        renderer.setClearColor(0x000000, 0);
        renderer.clear();
        renderer.render(scene, camera);

        blurMaterial.uniforms.uResolution.value.set(rtA.width, rtA.height);

        for (let i = 0; i < passes; i++) {
          const stepSpread = spread * (1 + i * 0.42);
          blurMaterial.uniforms.tDiffuse.value = rtA.texture;
          blurMaterial.uniforms.uDirection.value.set(stepSpread, 0);
          renderer.setRenderTarget(rtB);
          renderer.clear();
          renderer.render(blurScene, postCamera);

          blurMaterial.uniforms.tDiffuse.value = rtB.texture;
          blurMaterial.uniforms.uDirection.value.set(0, stepSpread);
          renderer.setRenderTarget(rtA);
          renderer.clear();
          renderer.render(blurScene, postCamera);
        }
      }

      function updateButtonShaderVisual() {
        upgradeShader.style.opacity = btnHoverMix.toFixed(4);
        if (btnHoverMix <= 0.002) return;

        upgradeShader.style.setProperty('--cursor-x', `${(btnCursorX * 100).toFixed(2)}%`);
      }

      // ============================================================
      // 7. MODAL LIFECYCLE & MULTI-BADGE ELASTIC BOUNCE WAVE
      // ============================================================
      onSceneOpen = () => {
        elapsedSinceOpen = motionPreference.matches || options.paused ? 2 : 0;
        globalTime = 0;
        isBtnHovered = false;
        btnHoverMix = 0;
        btnTargetX = btnCursorX = 0.5;
        btnCursorXVel = 0;
        pointerNormX = pointerNormY = smoothPointerX = smoothPointerY = 0;
        heroPinkTarget = heroPinkCurrent = 0.10;
        lastTriggerTime = -10;
        for (const b of allBadges) {
          b.scale = motionPreference.matches || options.paused ? b.targetScale : 0;
          b.scaleVel = b.spinY = b.spinYVel = b.spinYTarget = 0;
          b.flipX = b.flipXVel = b.flipXTarget = 0;
          b.bounceY = motionPreference.matches || options.paused ? 0 : -0.20;
          b.bounceYVel = b.wobbleZ = b.wobbleZVel = 0;
          b.popped = b.spun = motionPreference.matches || Boolean(options.paused);
          b.group.scale.setScalar(Math.max(0.0001, b.scale));
        }
        prevTime = performance.now();
        requestRender();
      };
      onSceneClose = () => {
        cancelAnimationFrame(frameId);
        frameId = 0;
        isBtnHovered = false;
      };

      // Trigger hero 360° backflip + staggered buoyant elastic bounce across ALL 5 badges!
      function triggerHoverBounceWave() {
        if (motionPreference.matches || options.paused) return;
        const now = performance.now() / 1000;
        if (now - lastTriggerTime < 0.52) return;
        lastTriggerTime = now;

        // Hero badge: 360° backflip + strong upward spring bounce + pink-pearl iridescence shift
        heroBadge.flipXTarget -= Math.PI * 2;
        heroBadge.bounceYVel += heroBadge.hoverBounceImpulse;
        heroPinkTarget = 0.86;
        requestRender();

        // Surrounding 4 badges: staggered radial elastic bounce & playful tilt ripple
        allBadges.slice(1).forEach((b, idx) => {
          schedule(() => {
            if (!isModalOpen) return;
            b.bounceYVel += b.hoverBounceImpulse;
            b.wobbleZVel += (idx % 2 === 0 ? 1 : -1) * 1.9;
            // Subtle celebratory micro-pitch nod
            b.flipXVel -= 2.2;
          }, b.hoverBounceDelay);
        });
      }

      // ============================================================
      // 8. POINTER & BUTTON EVENT LISTENERS
      // ============================================================
      on(upgradeBtn, 'pointerenter', (e) => {
        if (!isModalOpen) return;
        isBtnHovered = true;
        const rect = upgradeBtn.getBoundingClientRect();
        const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        btnTargetX = nx;
        if (btnHoverMix < 0.1) {
          btnCursorX = nx;
          btnCursorXVel = 0;
        }
        triggerHoverBounceWave();
        requestRender();
      });

      on(upgradeBtn, 'pointermove', (e) => {
        if (!isModalOpen) return;
        const rect = upgradeBtn.getBoundingClientRect();
        const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        btnTargetX = nx;
        pointerNormX = (nx - 0.5) * 2.0;
        pointerNormY = -0.35;
      });

      on(upgradeBtn, 'pointerleave', () => {
        isBtnHovered = false;
        heroPinkTarget = 0.10;
        requestRender();
        pointerNormX = 0.0;
        pointerNormY = 0.0;
      });

      on(upgradeBtn, 'focus', () => {
        if (!isModalOpen) return;
        isBtnHovered = true;
        triggerHoverBounceWave();
        if (motionPreference.matches) btnHoverMix = 1;
        requestRender();
      });
      on(upgradeBtn, 'blur', () => {
        isBtnHovered = false;
        heroPinkTarget = 0.10;
        if (motionPreference.matches) btnHoverMix = 0;
        requestRender();
      });
      on(upgradeBtn, 'click', () => {
        if (!isModalOpen) return;
        document.getElementById('previewStatus').textContent = options.locale === 'zh' ? '已播放徽章动画' : 'Animation preview replayed';
        triggerHoverBounceWave();
      });

      on(modalCard, 'pointermove', (e) => {
        if (!isModalOpen || isBtnHovered) return;
        const rect = modalCard.getBoundingClientRect();
        pointerNormX = ((e.clientX - rect.left) / rect.width - 0.5) * 1.4;
        pointerNormY = ((e.clientY - rect.top) / rect.height - 0.5) * 1.4;
      });

      on(modalCard, 'pointerleave', () => {
        if (!isBtnHovered) {
          pointerNormX = 0.0;
          pointerNormY = 0.0;
        }
      });

      function handleResize() {
        const w = heroWrap.clientWidth || 440;
        const h = heroWrap.clientHeight || 228;
        if (w === width && h === height) return;
        width = w;
        height = h;
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.fov = verticalFov();
        camera.updateProjectionMatrix();

        [rtT3A, rtT3B, rtT2A, rtT2B, rtT1A, rtT1B, rtT4A, rtT4B].forEach(rt => rt.dispose());
        rtT3A = createRT(0.55); rtT3B = createRT(0.55);
        rtT2A = createRT(0.65); rtT2B = createRT(0.65);
        rtT1A = createRT(0.90); rtT1B = createRT(0.90);
        rtT4A = createRT(0.38); rtT4B = createRT(0.38);
        requestRender();
      }
      new ResizeObserver(handleResize).observe(heroWrap);
      on(document, 'visibilitychange', () => {
        if (document.hidden) { cancelAnimationFrame(frameId); frameId = 0; }
        else { prevTime = performance.now(); requestRender(); }
      });
      on(media, 'change', () => {
        cancelAnimationFrame(frameId); frameId = 0;
        if (isModalOpen) { clearPendingTimers(); onSceneOpen(); }
      });
      on(canvas, 'webglcontextlost', event => {
        event.preventDefault(); contextLost = true;
        cancelAnimationFrame(frameId); frameId = 0;
        heroWrap.classList.add('is-fallback');
      });
      on(canvas, 'webglcontextrestored', () => {
        contextLost = false; heroWrap.classList.remove('is-fallback');
        prevTime = performance.now(); requestRender();
      });

      // ============================================================
      // 9. MAIN 60FPS PHYSICS & MULTI-TIER DOF RENDER LOOP
      // ============================================================
      let prevTime = performance.now();

      function animate(now) {
        frameId = 0;
        if (destroyed || !isModalOpen || document.hidden || !inView || contextLost) return;
        const dt = options.paused ? 0 : Math.max(0, Math.min((now - prevTime) / 1000, 0.05));
        prevTime = now;
        if (!motionPreference.matches && !options.paused) globalTime += dt;
        element.dataset.time = globalTime.toFixed(4);

        if (isModalOpen) {
          elapsedSinceOpen += dt;
        }

        // Smooth button hover fade & damped cursor wave
        const targetHover = isBtnHovered ? 1.0 : 0.0;
        if (motionPreference.matches) btnHoverMix = targetHover;
        const hoverRate = isBtnHovered ? 7.5 : 4.2;
        btnHoverMix += (targetHover - btnHoverMix) * (1 - Math.exp(-hoverRate * dt));
        [btnCursorX, btnCursorXVel] = stepSpring(btnCursorX, btnCursorXVel, btnTargetX, 110, 18, dt);
        updateButtonShaderVisual();

        smoothPointerX += (pointerNormX - smoothPointerX) * (1 - Math.exp(-6.5 * dt));
        smoothPointerY += (pointerNormY - smoothPointerY) * (1 - Math.exp(-6.5 * dt));
        heroPinkCurrent += (heroPinkTarget - heroPinkCurrent) * (1 - Math.exp(-2.8 * dt));

        // Update all 5 badges with spring-damper bounce & rotation
        for (let i = 0; i < allBadges.length; i++) {
          const b = allBadges[i];
          const isHero = (i === 0);

          if (isModalOpen && !b.popped && elapsedSinceOpen >= b.popDelay) {
            b.popped = true;
            // Elastic upward launch impulse on pop-in for every badge
            b.bounceYVel += (isHero ? 3.2 : 2.4);
          }
          if (isModalOpen && !b.spun && elapsedSinceOpen >= b.spinDelay) {
            b.spun = true;
            b.spinYTarget += Math.PI * 2;
            b.bounceYVel += (isHero ? 2.4 : 1.7);
          }

          const targetS = b.popped ? b.targetScale : 0.0;
          [b.scale, b.scaleVel] = stepSpring(b.scale, b.scaleVel, targetS, 165, 11.8, dt);
          [b.spinY, b.spinYVel] = stepSpring(b.spinY, b.spinYVel, b.spinYTarget, 58, 10.8, dt);
          [b.flipX, b.flipXVel] = stepSpring(b.flipX, b.flipXVel, b.flipXTarget, 56, 10.2, dt);
          // Bouncy vertical spring (underdamped so every badge has lively buoyant settle)
          [b.bounceY, b.bounceYVel] = stepSpring(b.bounceY, b.bounceYVel, 0.0, 92, 7.6, dt);
          [b.wobbleZ, b.wobbleZVel] = stepSpring(b.wobbleZ, b.wobbleZVel, 0.0, 85, 7.2, dt);

          const clampedScale = Math.max(0.0001, b.scale);
          b.group.scale.setScalar(clampedScale);

          const floatY = motionPreference.matches ? 0 : Math.sin(globalTime * b.floatSpeed + b.floatOffset) * b.floatAmp;
          const floatTiltX = motionPreference.matches ? 0 : Math.cos(globalTime * (b.floatSpeed * 0.72) + b.floatOffset) * 0.035;
          const floatTiltY = motionPreference.matches ? 0 : Math.sin(globalTime * (b.floatSpeed * 0.65) + b.floatOffset * 1.3) * 0.045;

          b.group.position.set(
            b.basePos.x + smoothPointerX * b.parallax,
            b.basePos.y + floatY + b.bounceY - smoothPointerY * b.parallax * 0.45,
            b.basePos.z
          );

          const steerY = isHero ? smoothPointerX * 0.22 : smoothPointerX * 0.09;
          const steerX = isHero ? smoothPointerY * 0.14 : smoothPointerY * 0.05;

          b.group.rotation.set(
            b.baseRot.x + b.flipX + floatTiltX + steerX,
            b.baseRot.y + b.spinY + floatTiltY + steerY,
            b.baseRot.z + b.wobbleZ + Math.sin(globalTime * 0.8 + b.floatOffset) * 0.03
          );

          if (isHero) {
            b.bodyMat.uniforms.uPinkMix.value = heroPinkCurrent;
            b.lipMat.uniforms.uPinkMix.value = heroPinkCurrent;
            b.checkMat.uniforms.uPinkMix.value = heroPinkCurrent;
            b.bodyMat.uniforms.uPhase.value = smoothPointerX * 0.15;
          } else {
            b.bodyMat.uniforms.uPhase.value = b.floatOffset + globalTime * 0.18;
          }
        }

        // Dynamic hero floor shadow responds to hero bounce height
        const heroLift = Math.max(0, heroBadge.bounceY);
        const sRatio = heroBadge.scale / heroBadge.targetScale;
        shadowPlane.scale.setScalar(Math.max(0.001, sRatio * (1.0 - heroLift * 0.34)));
        shadowMaterial.uniforms.uOpacity.value = Math.max(0, sRatio * (0.48 - heroLift * 0.30));

        skyMaterial.uniforms.uHoverMix.value = btnHoverMix;
        skyMaterial.uniforms.uTime.value = globalTime;

        // ============================================================
        // MULTI-TIER OPTICAL DOF COMPOSITE (Back-to-Front)
        // ============================================================
        // Tier 3: bottom-left; one low-resolution blur pair
        renderBlurredScene(sceneTier3, rtT3A, rtT3B, 1, 0.95);
        // Tier 2: top-right; one low-resolution blur pair
        renderBlurredScene(sceneTier2, rtT2A, rtT2B, 1, 0.80);
        // Tier 1: top-left; one subtle blur pair
        renderBlurredScene(sceneTier1, rtT1A, rtT1B, 1, 0.48);
        // Tier 4: foreground; two blur pairs preserve its silhouette
        renderBlurredScene(sceneTier4, rtT4A, rtT4B, 2, 0.88);

        renderer.setRenderTarget(null);
        renderer.setClearColor(0xffffff, 1);
        renderer.clear();

        // 1. Sky backdrop
        renderer.render(skyScene, postCamera);

        // 2. Tier 3: Deepest background badge (bottom-left)
        compositeMaterial.uniforms.tDiffuse.value = rtT3A.texture;
        compositeMaterial.uniforms.uOpacity.value = 1.0;
        renderer.render(compositeScene, postCamera);

        // 3. Tier 2: Mid-deep background badge (top-right)
        compositeMaterial.uniforms.tDiffuse.value = rtT2A.texture;
        compositeMaterial.uniforms.uOpacity.value = 1.0;
        renderer.render(compositeScene, postCamera);

        // 4. Tier 1: Near-midground soft-focus badge (top-left)
        compositeMaterial.uniforms.tDiffuse.value = rtT1A.texture;
        compositeMaterial.uniforms.uOpacity.value = 1.0;
        renderer.render(compositeScene, postCamera);

        // 5. Tier 0: Razor-sharp focal-plane hero badge & shadow
        renderer.clearDepth();
        renderer.render(sceneHero, camera);

        // 6. Tier 4: Heavy creamy foreground bokeh badge (far-right)
        compositeMaterial.uniforms.tDiffuse.value = rtT4A.texture;
        compositeMaterial.uniforms.uOpacity.value = 0.94;
        renderer.render(compositeScene, postCamera);

        // 7. Seamless bottom white mist fade
        renderer.render(mistScene, postCamera);
        markReady();
        if (!motionPreference.matches && !options.paused) requestRender();
      }



      onSceneUpdate = next => {
        cancelAnimationFrame(frameId); frameId = 0;
        if (next.paused && isModalOpen) clearPendingTimers();
        if ('reducedMotion' in next && isModalOpen) {
          clearPendingTimers(); onSceneOpen();
        } else { prevTime = performance.now(); requestRender(); }
      };
      const intersection = new surface.IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        if (!inView) { cancelAnimationFrame(frameId); frameId = 0; }
        else { prevTime = performance.now(); requestRender(); }
      });
      intersection.observe(element);
      onSceneDestroy = () => {
        cancelAnimationFrame(frameId); frameId = 0;
        const geometries = new Set(), materials = new Set();
        [sceneTier3, sceneTier2, sceneTier1, sceneHero, sceneTier4, skyScene, mistScene, blurScene, compositeScene].forEach(scene => scene.traverse(node => {
          if (node.geometry) geometries.add(node.geometry);
          if (node.material) (Array.isArray(node.material) ? node.material : [node.material]).forEach(material => materials.add(material));
        }));
        [rtT3A,rtT3B,rtT2A,rtT2B,rtT1A,rtT1B,rtT4A,rtT4B].forEach(target => target.dispose());
        geometries.forEach(geometry => geometry.dispose());
        materials.forEach(material => material.dispose());
        renderer.dispose();
        renderer.forceContextLoss();
      };
      return controller;
}
