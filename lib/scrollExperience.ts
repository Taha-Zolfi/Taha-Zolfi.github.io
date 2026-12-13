// @ts-nocheck

import * as THREE from "three";
import { scrollGate } from "./scrollGate";

/**
 * Resolves when the webfonts are actually usable, or when `timeout` elapses —
 * whichever comes first. Waiting on this is the single biggest fix for the
 * laggy opening: without it the hero swaps font mid-animation, forcing a
 * reflow plus a re-rasterisation of ten 11rem glyphs while they are moving.
 */
function fontsReady(timeout: number) {
  const fonts = (document as any).fonts;
  if (!fonts?.ready) return Promise.resolve();
  return Promise.race([
    fonts.ready,
    new Promise((resolve) => setTimeout(resolve, timeout)),
  ]);
}

const nextFrame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export function initScrollExperience(root: HTMLElement) {
  const cleanups: Array<() => void> = [];
  let cancelled = false;

  const libsReady = () =>
    Boolean((window as any).gsap && (window as any).ScrollTrigger && (window as any).Lenis);

  const start = () => {
    const gsap = (window as any).gsap;
    const ScrollTrigger = (window as any).ScrollTrigger;
    const Lenis = (window as any).Lenis;

    gsap.registerPlugin(ScrollTrigger);
    // Mobile browsers fire resize when the URL bar collapses; refreshing every
    // trigger on each one is a guaranteed stutter mid-scroll.
    ScrollTrigger.config({ ignoreMobileResize: true });

    const q = (selector: string) => root.querySelector(selector);
    const qa = (selector: string) => [...root.querySelectorAll(selector)];
    const isMobile = matchMedia("(max-width: 760px)").matches;
    const isCoarse = matchMedia("(pointer: coarse)").matches;
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

    const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
    const lerp = (start: number, end: number, ratio: number) => start + (end - start) * ratio;
    const smooth = (value: number) => value * value * (3 - 2 * value);
    const clampSegment = (value: number, start: number, end: number) =>
      smooth(clamp01((value - start) / (end - start)));

    /* -------------------------------------------------------------
       Always open from the top. A restored scroll position would drop
       the visitor into the middle of the experience with no intro.
       ------------------------------------------------------------- */
    const previousRestoration = history.scrollRestoration;
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    if (window.scrollY > 0) window.scrollTo(0, 0);
    cleanups.push(() => { if ("scrollRestoration" in history) history.scrollRestoration = previousRestoration; });

    // Nothing scrolls while the curtain is up.
    document.documentElement.classList.add("se-loading");
    cleanups.push(() => document.documentElement.classList.remove("se-loading"));

    const lenis = new Lenis({
      lerp: reducedMotion ? 1 : 0.09,
      smoothWheel: !reducedMotion,
      wheelMultiplier: 0.95,
    });
    lenis.stop();
    const lenisRaf = (time: number) => lenis.raf(time * 1000);
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(lenisRaf);
    cleanups.push(() => {
      gsap.ticker.remove(lenisRaf);
      lenis.destroy();
    });

    // The footer's "back to top" reaches for window.lenis; routing it through
    // Lenis keeps that jump as smooth as every other scroll on the page, and
    // lets it honour the gate below instead of fighting it.
    (window as any).lenis = lenis;
    // Console handle for checking the gate: `__scrollGate.locked` / `.top`.
    (window as any).__scrollGate = scrollGate;
    cleanups.push(() => {
      delete (window as any).lenis;
      delete (window as any).__scrollGate;
    });

    /* =============================================================
       1. LOADER
       ============================================================= */
    const loader = q(".se-loader") as HTMLElement;
    const loaderFill = q(".se-loader-track i") as HTMLElement;
    const loaderPct = q(".se-loader-pct") as HTMLElement;

    // Cancels the CSS no-JS failsafe; from here JS owns the loader's opacity.
    loader?.classList.add("is-live");

    let loaderValue = 0;
    let loaderTarget = 0;
    const tickLoader = () => {
      loaderValue += (loaderTarget - loaderValue) * .16;
      if (loaderFill) loaderFill.style.transform = `scaleX(${(loaderValue / 100).toFixed(4)})`;
      if (loaderPct) loaderPct.textContent = String(Math.round(loaderValue)).padStart(2, "0");
    };
    gsap.ticker.add(tickLoader);
    cleanups.push(() => gsap.ticker.remove(tickLoader));

    let progressFloor = 0;
    const setLoad = (value: number) => {
      if (value <= progressFloor) return;
      progressFloor = value;
      loaderTarget = value;
    };

    /* =============================================================
       2. SPLIT HERO WORDS
       Runs inside a layout effect, so this lands before first paint.
       ============================================================= */
    const splitWords = () => {
      qa("[data-split]").forEach((element: HTMLElement) => {
        const value = element.textContent || "";
        element.setAttribute("aria-label", value);
        element.textContent = "";

        [...value].forEach((character, index) => {
          const wrap = document.createElement("span");
          const motion = document.createElement("span");
          const face = document.createElement("span");
          wrap.className = "char-wrap";
          motion.className = "char";
          face.className = "char-face";
          wrap.setAttribute("aria-hidden", "true");
          face.dataset.char = character;
          face.style.setProperty("--char-index", String(index));
          face.innerHTML = character === " " ? "&nbsp;" : character;
          motion.appendChild(face);
          wrap.appendChild(motion);
          element.appendChild(wrap);
        });
      });
    };

    /* =============================================================
       3. POINTER WORD MOTION — desktop only. Touch devices have no
       hover, so paying for the listeners there is pure waste.
       ============================================================= */
    const setWordMotion = (word: HTMLElement, event: PointerEvent) => {
      const rect = word.getBoundingClientRect();
      const mx = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width) * 2 - 1));
      const my = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height) * 2 - 1));
      word.style.setProperty("--mx", mx.toFixed(3));
      word.style.setProperty("--my", my.toFixed(3));

      const faces = [...word.querySelectorAll(".char-face")];
      const isCreativity = word.dataset.word === "creativity";
      faces.forEach((face: HTMLElement, index) => {
        const normalizedIndex = faces.length === 1 ? 0 : index / (faces.length - 1) * 2 - 1;
        const energy = Math.max(0, 1 - Math.abs(normalizedIndex - mx) / .72);
        // CREATIVITY is driven by the continuous proximity field instead;
        // a per-letter transition delay would smear it.
        if (!isCreativity) face.style.setProperty("--delay", `${Math.abs(normalizedIndex - mx) * 22}ms`);

        if (word.dataset.word === "beyond") {
          face.style.setProperty("--shift-x", (mx * (index + 1)).toFixed(2));
          face.style.setProperty("--echo-energy", energy.toFixed(3));
          face.style.setProperty("--echo-distance", (energy * 8 + Math.max(0, mx) * 5).toFixed(2));
        }

        if (word.dataset.word === "the") {
          face.style.setProperty("--orbit-angle", (normalizedIndex * 5 + mx * 2).toFixed(2));
          face.style.setProperty("--orbit-y", ((index % 2 ? 1 : -1) * 4).toFixed(2));
        }

        if (word.dataset.word === "world") {
          const globeCurve = Math.sqrt(Math.max(0, 1 - normalizedIndex * normalizedIndex));
          face.style.setProperty("--arc", (globeCurve * 10 + my * 2).toFixed(2));
          face.style.setProperty("--yaw", (normalizedIndex * -3 + mx * 1.5).toFixed(2));
        }
      });
    };

    const wireWords = () => {
      if (isCoarse) return;
      qa(".word").forEach((word: HTMLElement) => {
        // The hero word is handled by the always-on proximity field.
        if (word.dataset.word === "creativity") return;
        let pointerFrame = 0;
        let latestEvent: PointerEvent | null = null;
        const activate = (event: PointerEvent) => {
          word.classList.add("is-hovered");
          setWordMotion(word, event);
        };
        const enter = (event: PointerEvent) => activate(event);
        const move = (event: PointerEvent) => {
          latestEvent = event;
          if (pointerFrame) return;
          pointerFrame = requestAnimationFrame(() => {
            pointerFrame = 0;
            if (latestEvent) activate(latestEvent);
          });
        };
        const leave = () => word.classList.remove("is-hovered");
        word.addEventListener("pointerenter", enter);
        word.addEventListener("pointermove", move);
        word.addEventListener("pointerleave", leave);
        cleanups.push(() => {
          word.removeEventListener("pointerenter", enter);
          word.removeEventListener("pointermove", move);
          word.removeEventListener("pointerleave", leave);
          cancelAnimationFrame(pointerFrame);
        });
      });
    };

    /* =============================================================
       3b. CREATIVITY PROXIMITY FIELD — every letter of the hero word
       lifts, twists and lights up based on real 2D distance from the
       cursor, for as long as the hero is on screen — not just while
       hovering the word. Distances are computed from offset* values
       (which ignore transforms) plus one rect read, so the per-frame
       style writes can never feed back into the measurements. The
       .3s CSS transition on the faces doubles as the smoothing lerp.
       ============================================================= */
    const wireCreativityField = () => {
      if (isCoarse || reducedMotion) return;
      const word = q(".word--creativity") as HTMLElement | null;
      if (!word) return;
      const faces = [...word.querySelectorAll(".char-face")] as HTMLElement[];
      if (!faces.length) return;

      const FIELD_RADIUS = 250;
      const fieldTick = () => {
        // Cheap bail: once the hero has scrolled away the field is
        // invisible, so stop measuring altogether.
        if (window.scrollY > innerHeight * 1.25) return;
        const rect = word.getBoundingClientRect();
        for (const face of faces) {
          const cx = rect.left + face.offsetLeft + face.offsetWidth / 2;
          const cy = rect.top + face.offsetTop + face.offsetHeight / 2;
          const distance = Math.hypot(cursor.cx - cx, cursor.cy - cy);
          const energy = clamp01(1 - distance / FIELD_RADIUS);
          face.style.setProperty("--energy", energy.toFixed(3));
          face.style.setProperty("--lift", (energy * 16).toFixed(2));
          face.style.setProperty("--twist", ((cx < cursor.cx ? -1 : 1) * energy * 5).toFixed(2));
        }
      };
      gsap.ticker.add(fieldTick);
      cleanups.push(() => gsap.ticker.remove(fieldTick));
    };

    /* =============================================================
       4. WEBGL — created and fully warmed BEHIND the loader.
       Building the renderer, uploading 6000 points and linking the
       atmosphere shader costs 150-400ms. Doing that during the
       entrance animation is what made the intro stutter.
       ============================================================= */
    const canvas = q("#webgl") as HTMLCanvasElement;
    const canvasWrap = q(".webgl-wrap") as HTMLElement;
    const scrollContent = q("main");
    const s1 = q(".s1");
    const s2 = q(".s2");
    const s3 = q(".s3");

    let webgl: any = null;
    let renderTicker: ((time: number, delta: number) => void) | null = null;
    let renderRunning = false;
    let inView = true;
    let s2Progress = 0; // stays 0 while CREATIVITY owns the screen

    const mouse = { x: 0, y: 0 };
    const mouseTarget = { x: 0, y: 0 };
    const cursor = { x: innerWidth / 2, y: innerHeight / 2, cx: innerWidth / 2, cy: innerHeight / 2 };

    const disposeWebGL = () => {
      // Must come first: the ticker holds a reference to the renderer, so
      // leaving it registered would keep rendering a disposed context.
      if (renderTicker) {
        gsap.ticker.remove(renderTicker);
        renderTicker = null;
        renderRunning = false;
      }
      if (!webgl) return;
      webgl.scene.traverse((object: any) => {
        object.geometry?.dispose?.();
        if (Array.isArray(object.material)) object.material.forEach((material: any) => material.dispose?.());
        else object.material?.dispose?.();
      });
      webgl.renderer.dispose();
      webgl = null;
    };
    cleanups.push(disposeWebGL);

    const buildWebGL = async () => {
      let renderer: any = null;
      let scene: any = null;
      let camera: any = null;

      try {
        renderer = new THREE.WebGLRenderer({
          canvas,
          antialias: !isMobile,
          // Opaque canvas: an alpha context forces the compositor to blend
          // the full-screen canvas with the page every single frame. The
          // page behind it is the same flat colour, so nothing is lost by
          // clearing to it instead.
          alpha: false,
          powerPreference: "high-performance",
        });
        renderer.setClearColor(0x010403, 1);
      } catch {
        return; // No WebGL — the experience works fine without the starfield.
      }

      renderer.setPixelRatio(Math.min(devicePixelRatio, isMobile ? 1.25 : 1.5));
      renderer.setSize(innerWidth, innerHeight);

      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, .1, 100);
      camera.position.set(0, 0, 6.2);

      const starCount = isMobile ? 650 : 1400;
      const starPositions = new Float32Array(starCount * 3);
      for (let index = 0; index < starCount; index++) {
        const radius = 9 + Math.random() * 14;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        starPositions[index * 3] = radius * Math.sin(phi) * Math.cos(theta);
        starPositions[index * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
        starPositions[index * 3 + 2] = radius * Math.cos(phi) - 6;
      }
      const starGeometry = new THREE.BufferGeometry();
      starGeometry.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
      // Material is hoisted so the render loop can grow the stars into
      // streaks during the BEYOND warp.
      const starsMat = new THREE.PointsMaterial({
        color: 0xbfffd9, size: .035, transparent: true, opacity: .75, depthWrite: false,
      });
      const stars = new THREE.Points(starGeometry, starsMat);
      scene.add(stars);
      const starBase = new THREE.Color(0xbfffd9);
      const starHot = new THREE.Color(0xffffff);
      let lastTickTime = 0;

      /* ---- WARP SYSTEMS: hyperspace streaks + gate rings ---------------
         Both live in a group that stays invisible until the BEYOND warp
         factor rises, so CREATIVITY and THE WORLD never pay for them. */
      const warpGroup = new THREE.Group();
      warpGroup.visible = false;
      scene.add(warpGroup);

      // Streaks are line segments aligned with the view axis; scrolling
      // through BEYOND streams them past the camera and stretches them
      // into speed lines.
      const streakCount = isMobile ? 160 : 380;
      const streakPositions = new Float32Array(streakCount * 6);
      const streaks: Array<{ x: number; y: number; z: number; speed: number }> = [];
      for (let i = 0; i < streakCount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const radius = 2.2 + Math.random() * 11;
        streaks.push({
          x: Math.cos(angle) * radius,
          y: Math.sin(angle) * radius,
          z: -34 + Math.random() * 40,
          speed: .55 + Math.random(),
        });
      }
      const streakGeometry = new THREE.BufferGeometry();
      streakGeometry.setAttribute("position", new THREE.BufferAttribute(streakPositions, 3));
      const streakMat = new THREE.LineBasicMaterial({
        color: 0xd9ffe9, transparent: true, opacity: 0,
        blending: THREE.AdditiveBlending, depthWrite: false,
      });
      warpGroup.add(new THREE.LineSegments(streakGeometry, streakMat));

      // Concentric gates strung along the flight path; the warp punches
      // the camera through them one after another. One shared geometry,
      // seven cheap materials so each ring can fade on approach.
      const gateRings: Array<{ mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial }> = [];
      const gateGeometry = new THREE.RingGeometry(3.1, 3.28, 72);
      for (let i = 0; i < 7; i++) {
        const mat = new THREE.MeshBasicMaterial({
          color: new THREE.Color(0x2bff70).lerp(new THREE.Color(0xbfffff), i / 6),
          transparent: true, opacity: 0, side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending, depthWrite: false,
        });
        const mesh = new THREE.Mesh(gateGeometry, mat);
        mesh.position.z = -4 - i * 4.6;
        warpGroup.add(mesh);
        gateRings.push({ mesh, mat });
      }

      /* ---- spark trail: cursor-emitted embers, hero-only ---------------
         A tiny Points pool recycled in place. Sparks only spawn while the
         CREATIVITY hero owns the viewport; the moment you scroll into
         BEYOND every live spark is killed so none haunt the warp. Dead
         sparks park at y = 9999 (clipped), so the draw call never
         changes size. */
      const sparkCount = isMobile ? 48 : 110;
      const sparkPositions = new Float32Array(sparkCount * 3).fill(9999);
      const sparkVelocities = new Float32Array(sparkCount * 3);
      const sparkLife = new Float32Array(sparkCount); // 0 = dead
      const sparkGeometry = new THREE.BufferGeometry();
      sparkGeometry.setAttribute("position", new THREE.BufferAttribute(sparkPositions, 3));
      const sparkMat = new THREE.PointsMaterial({
        color: 0x7dffa8, size: .09, transparent: true, opacity: .9,
        blending: THREE.AdditiveBlending, depthWrite: false,
      });
      const sparkCloud = new THREE.Points(sparkGeometry, sparkMat);
      sparkCloud.frustumCulled = false;
      scene.add(sparkCloud);
      let sparkCursor = 0;


      const globe = new THREE.Group();
      scene.add(globe);
      globe.add(new THREE.Mesh(
        new THREE.SphereGeometry(.97, 40, 40),
        new THREE.MeshBasicMaterial({ color: 0x02040c }),
      ));

      const pointCount = isMobile ? 2600 : 6000;
      const globePositions = new Float32Array(pointCount * 3);
      const globeColors = new Float32Array(pointCount * 3);
      const deep = new THREE.Color(0x07301a);
      const green = new THREE.Color(0x2bff70);
      const white = new THREE.Color(0xd9ffe8);
      const golden = Math.PI * (3 - Math.sqrt(5));
      for (let index = 0; index < pointCount; index++) {
        const y = 1 - index / (pointCount - 1) * 2;
        const radius = Math.sqrt(1 - y * y);
        const theta = golden * index;
        const jitter = 1 + (Math.random() - .5) * .025;
        globePositions[index * 3] = Math.cos(theta) * radius * jitter;
        globePositions[index * 3 + 1] = y * jitter;
        globePositions[index * 3 + 2] = Math.sin(theta) * radius * jitter;
        const mix = Math.random();
        const color = mix < .55 ? deep.clone().lerp(green, mix / .55) : green.clone().lerp(white, (mix - .55) / .45);
        globeColors[index * 3] = color.r;
        globeColors[index * 3 + 1] = color.g;
        globeColors[index * 3 + 2] = color.b;
      }
      const pointGeometry = new THREE.BufferGeometry();
      pointGeometry.setAttribute("position", new THREE.BufferAttribute(globePositions, 3));
      pointGeometry.setAttribute("color", new THREE.BufferAttribute(globeColors, 3));
      const pointsMat = new THREE.PointsMaterial({
        size: .016, vertexColors: true, transparent: true, opacity: .95,
        depthWrite: false, blending: THREE.AdditiveBlending,
      });
      globe.add(new THREE.Points(pointGeometry, pointsMat));

      const wireMat = new THREE.LineBasicMaterial({ color: 0x2bff70, transparent: true, opacity: .1 });
      globe.add(new THREE.LineSegments(
        new THREE.WireframeGeometry(new THREE.SphereGeometry(1.005, 24, 16)), wireMat,
      ));

      const haloMat = new THREE.ShaderMaterial({
        uniforms: { uReveal: { value: 0 } },
        vertexShader: `varying vec3 vNormal; void main(){ vNormal=normalize(normalMatrix*normal); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
        fragmentShader: `uniform float uReveal; varying vec3 vNormal; void main(){ float i=pow(0.62-dot(vNormal,vec3(0.,0.,1.)),3.5); gl_FragColor=vec4(.17,1.,.44,1.)*i*1.4*uReveal; }`,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        transparent: true,
        depthWrite: false,
      });
      // 24 segments instead of 40 and a slightly tighter radius: the halo
      // is a BackSide additive fill that covers most of the screen at close
      // camera range, so every rasterised fragment counts.
      globe.add(new THREE.Mesh(new THREE.SphereGeometry(1.22, 24, 24), haloMat));

      const ringGroup = new THREE.Group();
      ringGroup.rotation.set(1.25, 0, .45);
      globe.add(ringGroup);
      const ringPoints = Array.from({ length: 129 }, (_, index) => {
        const angle = index / 128 * Math.PI * 2;
        return new THREE.Vector3(Math.cos(angle) * 1.65, 0, Math.sin(angle) * 1.65);
      });
      const ringMat = new THREE.LineBasicMaterial({ color: 0x2bff70, transparent: true, opacity: .35 });
      ringGroup.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(ringPoints), ringMat));
      const satellite = new THREE.Mesh(
        new THREE.SphereGeometry(.03, 12, 12),
        new THREE.MeshBasicMaterial({ color: 0xffffff }),
      );
      ringGroup.add(satellite);

      // compile()/compileAsync() walk traverseVisible, so the globe has to be
      // visible during the warm-up or its programs get linked later — i.e.
      // exactly when it scrolls into frame and you least want a hitch.
      globe.visible = true;
      const compileAsync = (renderer as any).compileAsync;
      if (typeof compileAsync === "function") {
        try { await renderer.compileAsync(scene, camera); }
        catch { renderer.compile(scene, camera); }
      } else {
        renderer.compile(scene, camera);
      }
      if (cancelled) {
        // Unmounted mid-warm-up: nothing else will ever dispose this, so do
        // the full teardown here instead of leaking the GL context.
        scene.traverse((object: any) => {
          object.geometry?.dispose?.();
          if (Array.isArray(object.material)) object.material.forEach((material: any) => material.dispose?.());
          else object.material?.dispose?.();
        });
        renderer.dispose();
        return;
      }

      // One throwaway frame so the driver finishes linking before the curtain
      // lifts, then hide the globe again until CREATIVITY has left the screen.
      renderer.render(scene, camera);
      globe.visible = false;

      setLoad(86);

      const scroll = { progress: 0 };
      const sceneTrigger = ScrollTrigger.create({
        trigger: scrollContent,
        start: "top top",
        end: "bottom bottom",
        scrub: true,
        onUpdate: (self: any) => { scroll.progress = self.progress; },
      });

      let simTime = 0;
      renderTicker = (_time: number, delta: number) => {
        // Skip work entirely when the experience is off-screen or the tab is
        // hidden — the rest of the page is DOM-only and does not need the GPU.
        if (!inView || document.hidden) return;
        // Own clock, so a backgrounded tab does not resume with a huge jump.
        simTime += Math.min(delta, 50) / 1000;
        const time = reducedMotion ? 0 : simTime;

        const progress = scroll.progress;
        const rise = clampSegment(progress, .28, .6);
        const center = clampSegment(progress, .6, .92);

        // WARP — BEYOND is the journey, not the destination. The starfield
        // rushes past and the field of view stretches open through the
        // middle of the section, then everything settles back down as the
        // world comes into view. Reduced motion skips the rush entirely.
        const warp = reducedMotion
          ? 0
          : clampSegment(s2Progress, .04, .5) * (1 - clampSegment(s2Progress, .66, .95));

        stars.rotation.y = time * .008 + progress * .4 + warp * .35;
        // Compressing the star shell along the view axis sweeps the stars
        // past the camera — the cheapest "travelling" a Points cloud can do.
        stars.scale.z = 1 - warp * .62;
        starsMat.size = .035 * (1 + warp * 2.4);
        starsMat.opacity = .75 + warp * .25;
        // Stars burn white-hot at peak velocity.
        starsMat.color.copy(starBase).lerp(starHot, warp * .75);

        // Streaks + gates only exist while the warp is live; at rest the
        // whole group is invisible and costs nothing.
        const dt = Math.min(time - lastTickTime, .05);
        lastTickTime = time;
        if (warp > .003) {
          warpGroup.visible = true;
          const positions = streakGeometry.attributes.position.array as Float32Array;
          const stretch = .18 + warp * 1.6;
          for (let i = 0; i < streakCount; i++) {
            const s = streaks[i];
            s.z += warp * s.speed * 60 * dt;
            if (s.z > 7) s.z -= 41;
            const o = i * 6;
            positions[o] = s.x;
            positions[o + 1] = s.y;
            positions[o + 2] = s.z;
            positions[o + 3] = s.x;
            positions[o + 4] = s.y;
            positions[o + 5] = s.z + stretch * s.speed;
          }
          streakGeometry.attributes.position.needsUpdate = true;
          streakMat.opacity = warp * .8;

          for (const { mesh, mat } of gateRings) {
            mesh.position.z += warp * 34 * dt;
            if (mesh.position.z > 7) mesh.position.z -= 32.2;
            // Fade in from the deep, burn out right before the camera
            // passes through — no popping at either end.
            const d = camera.position.z - mesh.position.z;
            mat.opacity = warp * .6 * clamp01(d / 6) * clamp01((36 - d) / 12);
          }
        } else if (warpGroup.visible) {
          warpGroup.visible = false;
        }

        // SPARK TRAIL — cursor embers, CREATIVITY only.
        const heroActive = progress < .16 && !isCoarse;
        if (heroActive) {
          // Screen → world on the z = 0 plane the camera is looking at.
          const halfHeight = Math.tan(camera.fov * Math.PI / 360) * camera.position.z;
          const wx = mouse.x * halfHeight * camera.aspect + camera.position.x;
          const wy = mouse.y * halfHeight + camera.position.y;
          for (let e = 0; e < 2; e++) {
            const i = sparkCursor;
            sparkCursor = (sparkCursor + 1) % sparkCount;
            sparkLife[i] = 1;
            const o = i * 3;
            sparkPositions[o] = wx + (Math.random() - .5) * .12;
            sparkPositions[o + 1] = wy + (Math.random() - .5) * .12;
            sparkPositions[o + 2] = (Math.random() - .5) * .4;
            sparkVelocities[o] = (Math.random() - .5) * 1.4;
            sparkVelocities[o + 1] = .5 + Math.random() * 1.3;
            sparkVelocities[o + 2] = (Math.random() - .5) * .5;
          }
        }
        let sparkPeak = 0;
        for (let i = 0; i < sparkCount; i++) {
          if (sparkLife[i] <= 0) continue;
          const o = i * 3;
          if (!heroActive) {
            // Never let live embers drift into BEYOND's warp.
            sparkLife[i] = 0;
            sparkPositions[o + 1] = 9999;
            continue;
          }
          sparkLife[i] -= dt * .85;
          sparkPositions[o] += sparkVelocities[o] * dt;
          sparkPositions[o + 1] += sparkVelocities[o + 1] * dt;
          sparkPositions[o + 2] += sparkVelocities[o + 2] * dt;
          if (sparkLife[i] <= 0) {
            sparkLife[i] = 0;
            sparkPositions[o + 1] = 9999;
          } else if (sparkLife[i] > sparkPeak) {
            sparkPeak = sparkLife[i];
          }
        }
        sparkMat.opacity = sparkPeak * .9;
        sparkGeometry.attributes.position.needsUpdate = true;

        // GLOBE GATING — the earth belongs to THE WORLD. Through BEYOND the
        // starfield is the whole scene; the orb only surfaces in the last
        // stretch, rising up as you arrive instead of sitting on screen.
        const reveal = smooth(clamp01((s2Progress - .72) / .26));
        globe.visible = reveal > .002;
        if (globe.visible) {
          haloMat.uniforms.uReveal.value = reveal;
          pointsMat.opacity = (.3 + .7 * rise) * reveal;
          wireMat.opacity = (.05 + .09 * center) * reveal;
          ringMat.opacity = .35 * reveal;
          satellite.visible = reveal > .25;
          globe.position.y = lerp(-3.6, lerp(-2.6, -.9, rise) + .75 * center, reveal);
          globe.position.x = 2.8 * clampSegment(progress, .34, .52) * (1 - clampSegment(progress, .58, .8));
          globe.scale.setScalar((.85 + .35 * rise + .5 * center) * lerp(.82, 1, reveal));
          globe.rotation.y = time * .12 + progress * 4;
          globe.rotation.z = .12;
          satellite.position.set(Math.cos(time * .7) * 1.65, 0, Math.sin(time * .7) * 1.65);
        }

        mouse.x = lerp(mouse.x, mouseTarget.x, .05);
        mouse.y = lerp(mouse.y, mouseTarget.y, .05);
        camera.position.z = lerp(6.2, 3.6, clampSegment(progress, .55, .95)) - warp * .55;
        camera.position.x = mouse.x * .35;
        camera.position.y = mouse.y * .25;
        camera.lookAt(0, globe.position.y * .35, 0);
        // A whisper of roll sells the velocity without nausea.
        if (warp > 0) camera.rotateZ(warp * .05 * Math.sin(time * .55));

        // Stretching the FOV is what sells the speed; updateProjectionMatrix
        // is only worth paying when the value actually moved.
        const fov = 40 + warp * 24;
        if (Math.abs(fov - camera.fov) > .01) {
          camera.fov = fov;
          camera.updateProjectionMatrix();
        }

        renderer.render(scene, camera);
      };

      webgl = { renderer, scene, camera, stars, globe, pointsMat, wireMat, haloMat, ringMat, satellite };

      const resize = () => {
        camera.aspect = innerWidth / innerHeight;
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(Math.min(devicePixelRatio, isMobile ? 1.25 : 1.5));
        renderer.setSize(innerWidth, innerHeight);
      };
      window.addEventListener("resize", resize);
      cleanups.push(() => {
        window.removeEventListener("resize", resize);
        sceneTrigger.kill();
      });
    };

    const startRenderLoop = () => {
      if (!webgl || !renderTicker || renderRunning) return;
      renderRunning = true;
      gsap.ticker.add(renderTicker);
    };

    const observer = new IntersectionObserver(
      ([entry]) => { inView = entry.isIntersecting; },
      { threshold: 0 },
    );
    observer.observe(root);
    cleanups.push(() => observer.disconnect());

    // The orbit rings and dots would otherwise animate from page load.
    // Pausing their CSS animations while s3 is off-screen keeps them off
    // the compositor until they can actually be seen.
    if (s3) {
      const s3Observer = new IntersectionObserver(
        ([entry]) => (s3 as HTMLElement).classList.toggle("is-inview", entry.isIntersecting),
        { threshold: 0 },
      );
      s3Observer.observe(s3);
      cleanups.push(() => s3Observer.disconnect());
    }

    /* =============================================================
       5. CURSOR GLOW
       ============================================================= */
    const glow = q(".cursor-glow") as HTMLElement;
    if (!isCoarse) {
      const pointerMove = (event: PointerEvent) => {
        cursor.x = event.clientX;
        cursor.y = event.clientY;
        mouseTarget.x = event.clientX / innerWidth * 2 - 1;
        mouseTarget.y = -(event.clientY / innerHeight * 2 - 1);
      };
      const updateCursor = () => {
        cursor.cx += (cursor.x - cursor.cx) * .16;
        cursor.cy += (cursor.y - cursor.cy) * .16;
        // Sub-pixel movement is invisible — skip the style write and the
        // composite it would trigger.
        if (Math.abs(cursor.x - cursor.cx) < .1 && Math.abs(cursor.y - cursor.cy) < .1) return;
        glow.style.transform = `translate3d(${cursor.cx - 240}px,${cursor.cy - 240}px,0)`;
      };
      window.addEventListener("pointermove", pointerMove, { passive: true });
      gsap.ticker.add(updateCursor);
      cleanups.push(() => {
        window.removeEventListener("pointermove", pointerMove);
        gsap.ticker.remove(updateCursor);
      });
    } else {
      glow.style.display = "none";
    }

    /* =============================================================
       6. ONE-WAY GATE
       The experience is an entrance, not a chapter you can flip back
       to. The moment the handoff finishes playing the door shuts at
       that exact line: upward travel is refused, so the only way back
       into the intro is a reload — which restarts it from the top.
       ============================================================= */
    let gateShut = false;
    let gateY = 0;
    let gateClamping = false;
    let gateTouchY = 0;
    let gateTrigger: any = null;

    // Safety net. Runs on every Lenis frame and every native scroll, so
    // scrollbar drags, anchor jumps and programmatic scrollTo() calls
    // bounce off the door too — not just wheel and touch.
    const clampToGate = () => {
      if (!gateShut || gateClamping) return;
      if (window.scrollY >= gateY - 1) return;
      gateClamping = true;
      lenis.scrollTo(gateY, { immediate: true, force: true });
      gateClamping = false;
    };

    // Arms the door, then holds it. Driven straight off the scroll position
    // rather than off a ScrollTrigger callback, so a callback that never
    // fires — or fires with a stale value — cannot leave the door open.
    const syncGate = () => {
      if (gateShut) { clampToGate(); return; }
      const line = gateTrigger ? gateTrigger.start : 0;
      if (line > 0 && window.scrollY >= line) shutGate(line);
    };

    // Standing on the door. This is the whole point of the guard: upward
    // travel is normal everywhere below the line, and only the line itself
    // refuses. Without it the intro would take the site's scroll hostage.
    const atGate = () => gateShut && window.scrollY <= gateY + 1;

    // Refusing the gesture at the source is what makes the door read as a
    // wall. The clamp alone would let Lenis animate past the line and get
    // yanked back, which looks like a stutter rather than a boundary.
    const refuseUpward = (event: Event) => {
      if (!atGate()) return false;
      event.preventDefault();
      // Lenis binds its virtual-scroll handlers to window in the bubble
      // phase, so stopping propagation here means it never sees it.
      event.stopPropagation();
      return true;
    };

    const onGateWheel = (event: WheelEvent) => {
      if (event.deltaY < 0) refuseUpward(event);
    };

    const onGateTouchStart = (event: TouchEvent) => {
      gateTouchY = event.touches[0]?.clientY ?? 0;
    };

    const onGateTouchMove = (event: TouchEvent) => {
      const y = event.touches[0]?.clientY ?? 0;
      // A finger travelling down means the page travelling up.
      if (y > gateTouchY && refuseUpward(event)) return;
      gateTouchY = y;
    };

    const onGateKey = (event: KeyboardEvent) => {
      if (!gateShut) return;
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target?.isContentEditable) return;
      if (target && /^(input|textarea|select)$/i.test(target.tagName)) return;
      const key = event.key;
      const upward =
        key === "PageUp" || key === "ArrowUp" || key === "Home" ||
        ((key === " " || key === "Spacebar") && event.shiftKey);
      if (!upward) return;
      // Deeper in the site these keys behave normally; the clamp stops them
      // at the line. Home would jump straight to 0 though, so it gets
      // redirected to the door instead of fighting the clamp all the way up.
      if (key === "Home") {
        event.preventDefault();
        event.stopPropagation();
        lenis.scrollTo(gateY, { duration: 1.2 });
        return;
      }
      refuseUpward(event);
    };

    window.addEventListener("wheel", onGateWheel, { passive: false, capture: true });
    window.addEventListener("touchstart", onGateTouchStart, { passive: true, capture: true });
    window.addEventListener("touchmove", onGateTouchMove, { passive: false, capture: true });
    window.addEventListener("keydown", onGateKey, { capture: true });
    window.addEventListener("scroll", syncGate, { passive: true });
    lenis.on("scroll", syncGate);

    // A resize moves the top of the site, so the door has to move with it.
    const onGateRefresh = () => {
      if (!gateShut || !gateTrigger) return;
      gateY = gateTrigger.start;
      scrollGate.top = gateY;
      clampToGate();
    };
    ScrollTrigger.addEventListener("refresh", onGateRefresh);

    cleanups.push(() => {
      window.removeEventListener("wheel", onGateWheel, { capture: true });
      window.removeEventListener("touchstart", onGateTouchStart, { capture: true });
      window.removeEventListener("touchmove", onGateTouchMove, { capture: true });
      window.removeEventListener("keydown", onGateKey, { capture: true });
      window.removeEventListener("scroll", syncGate);
      ScrollTrigger.removeEventListener("refresh", onGateRefresh);
      document.documentElement.classList.remove("se-gate-shut");
      gateTrigger = null;
      scrollGate.locked = false;
      scrollGate.top = 0;
    });

    const shutGate = (at: number) => {
      gateY = at;
      scrollGate.top = at;
      if (gateShut) return;
      gateShut = true;
      scrollGate.locked = true;
      document.documentElement.classList.add("se-gate-shut");
      clampToGate();
    };

    // The door only ever shuts when the document really is at or past the
    // line. A callback firing out of order — a refresh, a revert, a stale
    // scrub — can therefore never strand the visitor above the fold.
    const maybeShut = (line: number) => {
      if (gateShut) return;
      // A zero or NaN line means the door never resolved — stay open rather
      // than silently locking the visitor at the top of the document.
      if (!Number.isFinite(line) || line <= 0) return;
      if (window.scrollY < line) return;
      shutGate(line);
    };

    /* =============================================================
       7. SCROLL SCENES
       Built only after the intro has settled, so their `.to()` tweens
       capture clean start values instead of measuring characters that
       are still mid-flight.
       ============================================================= */
    const ctx = gsap.context(() => {}, root);
    cleanups.push(() => ctx.revert());

    const buildScrollScenes = () => ctx.add(() => {
      gsap.timeline({
        scrollTrigger: { trigger: s1, start: "top top", end: "bottom top", scrub: 1 },
      })
        .to(qa(".s1 .char"), {
          y: (index: number) => -80 - (index % 3) * 45,
          x: (index: number) => (index - 4.5) * 24,
          rotation: (index: number) => (index - 4.5) * 7,
          opacity: 0,
          stagger: .02,
          ease: "none",
        }, 0)
        .to(qa(".s1 .hint, .s1 .hover-el"), { opacity: 0, y: -60, ease: "none" }, 0);

      const s2Tl = gsap.timeline({
        scrollTrigger: {
          trigger: s2,
          start: "top top",
          end: "+=180%",
          scrub: 1,
          pin: true,
          anticipatePin: 1,
          onUpdate: (self: any) => { s2Progress = self.progress; },
        },
      })
        .from(qa(".s2 .char"), { yPercent: 150, rotateX: -92, opacity: 0, stagger: .07, duration: 1, ease: "power3.out" })
        .from(qa(".s2 .hover-el"), { opacity: 0, x: -65, stagger: .06, duration: .55 }, .28)
        .to({}, { duration: .7 })
        // You don't scroll past BEYOND — you fly THROUGH it. As the warp
        // peaks, the whole lockup rushes at the camera while the letters
        // blur, fling outward from the middle, and dissolve.
        .to(qa(".word--beyond"), { scale: 3.2, duration: .9, ease: "power3.in" })
        .to(qa(".s2 .char"), {
          filter: "blur(16px)",
          opacity: 0,
          x: (index: number) => (index - 2.5) * 70,
          stagger: { each: .05, from: "center" },
          duration: .8,
          ease: "power3.in",
        }, "<.05")
        .to(qa(".s2 .hover-el"), { opacity: 0, x: 80, duration: .45 }, "<");

      // Punch-through flash at the exact moment the warp hands off to the
      // world reveal. Ends flush with the timeline so scrubbing back up
      // reverses it cleanly.
      const flash = q(".warp-flash");
      if (flash) {
        s2Tl.fromTo(flash, { opacity: 0 }, { opacity: .7, duration: .25, ease: "power2.in" }, 2.1)
          .to(flash, { opacity: 0, duration: .25, ease: "power2.out" }, 2.35);
      }

      gsap.timeline({
        // Lenis (lerp .09) already smooths the scroll itself; a full 1s
        // scrub on top double-smooths and reads as lag. .6 keeps the glide
        // without the rubber-band.
        scrollTrigger: { trigger: s3, start: "top 75%", end: "top 15%", scrub: .6 },
      })
        .from(qa(".s3 .char"), { yPercent: 130, rotateX: -70, opacity: 0, stagger: .045, ease: "power2.out" })
        .from(qa(".s3 .dot"), { opacity: 0, scale: 0, stagger: .08, ease: "back.out(2)" }, "<.3")
        .from(qa(".s3 .orbit-ring"), { opacity: 0, scale: .6, stagger: .1 }, "<");

      gsap.to(q(".s2 .marquee-inner"), {
        // Sweeps harder so the type wall keeps pace with the warp.
        xPercent: -45,
        ease: "none",
        force3D: true,
        scrollTrigger: { trigger: s2, start: "top bottom", end: "bottom top", scrub: 1 },
      });

      const bar = q(".progress .bar") as HTMLElement;
      ScrollTrigger.create({
        trigger: scrollContent,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self: any) => { if (bar) bar.style.transform = `scaleX(${self.progress})`; },
      });

      const dots = qa(".dots button");
      qa("section").forEach((section: HTMLElement, index) => {
        ScrollTrigger.create({
          trigger: section,
          start: "top 52%",
          end: "bottom 48%",
          onToggle: (self: any) => {
            if (!self.isActive) return;
            dots.forEach((dot, dotIndex) => dot.classList.toggle("active", dotIndex === index));
          },
        });
      });

      const handoff = q(".experience-handoff");
      const departing = qa("#webgl, .vignette, .cursor-glow, .dots, .progress, .orbit-ring, .s3 .field");
      gsap.timeline({
        scrollTrigger: {
          trigger: handoff,
          start: "top 92%",
          end: "bottom 12%",
          scrub: 1.25,
          onUpdate: (self: any) => departing.forEach((layer: HTMLElement) => { layer.style.visibility = self.progress > .995 ? "hidden" : "visible"; }),
        },
      })
        .to(departing, { opacity: 0, ease: "power2.inOut", stagger: .015 }, 0)
        .to(q(".s3 h2"), { opacity: 0, y: -70, ease: "power2.inOut" }, .08);

      // The door. Deliberately NOT tied to the handoff animation above:
      // that one finishes while 12vh of the intro is still on screen, which
      // left the ceiling that much too high. This sits exactly where the
      // site starts — the top of DigitalEntity, flush with the viewport top.
      //
      // The element is passed by reference, never as selector text:
      // gsap.context scopes selectors to the experience root, and #top is a
      // sibling of it, so "#top" resolves to nothing in here.
      const door = document.getElementById("top") || document.querySelector(".digital-entity");
      gateTrigger = door
        ? ScrollTrigger.create({
            trigger: door,
            start: "top top",
            end: "+=1",
            onEnter: (self: any) => maybeShut(self.start),
            // Covers a jump that lands past the line in a single frame.
            onLeave: (self: any) => maybeShut(self.start),
          })
        : null;
      if (!door && typeof console !== "undefined") {
        console.warn("[ScrollExperience] no #top found — the one-way gate stays open.");
      }

      ScrollTrigger.refresh();
    });

    /* =============================================================
       8. ENTRANCE
       ============================================================= */
    const finishIntro = () => {
      if (cancelled) return;
      gsap.set(qa(".s1 .char"), { clearProps: "willChange" });
      startRenderLoop();
      buildScrollScenes();
    };

    const runIntro = () => {
      const s1Chars = qa(".s1 .char");
      const s1Extras = qa(".s1 .hover-el, .s1 .hint");

      if (reducedMotion) {
        gsap.set([...s1Chars, ...s1Extras], { opacity: 1, clearProps: "transform" });
        finishIntro();
        return;
      }

      // Start state is set before paint, so nothing flashes.
      gsap.set(s1Chars, { yPercent: 118, rotateX: -58, opacity: 0, force3D: true, willChange: "transform, opacity" });
      gsap.set(s1Extras, { opacity: 0 });

      // Decode-in: while each letter rises, its face cycles through random
      // glyphs — ideas assembling out of noise — burning accent-green until
      // it locks into the final letter. Timed to match the rise stagger.
      const scrambleGlyphs = "!<>-_\\/[]{}=+*^?#";
      qa(".s1 .char-face").forEach((face: HTMLElement, index) => {
        const finalChar = face.textContent || "";
        const order = Math.abs(index - (s1Chars.length - 1) / 2);
        const startAt = .12 + order * .04;
        face.classList.add("is-scrambling");
        for (let step = 0; step < 6; step++) {
          const settle = step === 5;
          const call = gsap.delayedCall(startAt + step * .045, () => {
            face.textContent = settle ? finalChar : scrambleGlyphs[(Math.random() * scrambleGlyphs.length) | 0];
            if (settle) face.classList.remove("is-scrambling");
          });
          cleanups.push(() => call.kill());
        }
      });

      gsap.timeline({ defaults: { force3D: true }, onComplete: finishIntro })
        .to(s1Chars, {
          yPercent: 0,
          rotateX: 0,
          opacity: 1,
          duration: 1.15,
          ease: "expo.out",
          stagger: { each: .04, from: "center" },
        }, .12)
        .to(s1Extras, {
          opacity: 1,
          duration: .7,
          ease: "power2.out",
          stagger: .05,
        }, .7);
    };

    qa(".dots button").forEach((dot: HTMLElement) => {
      const click = () => lenis.scrollTo(q(dot.dataset.target), { duration: 1.6 });
      dot.addEventListener("click", click);
      cleanups.push(() => dot.removeEventListener("click", click));
    });

    /* =============================================================
       9. BOOT SEQUENCE — every expensive step happens while the
       loader is still covering the page.
       ============================================================= */
    const bootStart = performance.now();

    // Last-resort escape hatch: whatever happens above, the curtain must
    // come down and the content must be readable.
    const emergencyReveal = () => {
      document.documentElement.classList.remove("se-loading");
      if (loader) loader.style.display = "none";
      gsap.set([...qa(".s1 .char"), ...qa(".s1 .hover-el, .s1 .hint")], { opacity: 1, clearProps: "transform" });
      try { lenis.start(); } catch { /* already gone */ }
    };

    (async () => {
      setLoad(14);
      await nextFrame();

      // The hero is 11rem tall; a font swap mid-animation is the most
      // visible stutter of the whole page.
      setLoad(26);
      await fontsReady(reducedMotion ? 900 : 2400);
      if (cancelled) return;
      setLoad(44);

      splitWords();
      await nextFrame();
      if (cancelled) return;
      setLoad(56);

      wireWords();
      wireCreativityField();

      await buildWebGL();
      if (cancelled) return;
      setLoad(100);

      // Hold briefly so the counter is not a 40ms flicker, and so the
      // warmed GPU has a frame to settle before the curtain lifts.
      const elapsed = performance.now() - bootStart;
      const minimum = reducedMotion ? 120 : 620;
      if (elapsed < minimum) await wait(minimum - elapsed);
      if (cancelled) return;

      document.documentElement.classList.remove("se-loading");
      lenis.start();
      startRenderLoop();

      gsap.to(loader, {
        opacity: 0,
        duration: reducedMotion ? .01 : .55,
        ease: "power2.inOut",
        onComplete: () => {
          if (loader) loader.style.display = "none";
          // Stop writing to a hidden element every frame for the rest of
          // the session.
          gsap.ticker.remove(tickLoader);
        },
      });
      gsap.to(canvasWrap, { opacity: 1, duration: reducedMotion ? .01 : 1.2, ease: "power2.out" });

      runIntro();
    })().catch((error) => {
      console.error("[ScrollExperience] boot failed — revealing content anyway.", error);
      if (!cancelled) emergencyReveal();
    });
  };

  if (libsReady()) {
    start();
  } else {
    // beforeInteractive normally guarantees the CDN bundles, but a cold or
    // blocked request must not leave the words permanently unsplit.
    let frames = 0;
    let raf = 0;
    const poll = () => {
      if (cancelled) return;
      if (libsReady()) { start(); return; }
      if (++frames > 600) return;
      raf = requestAnimationFrame(poll);
    };
    raf = requestAnimationFrame(poll);
    cleanups.push(() => cancelAnimationFrame(raf));
  }

  return () => {
    cancelled = true;
    cleanups.forEach((cleanup) => cleanup());
  };
}
