"use client";

import { useEffect, useRef } from "react";
import { gateTop } from "@/lib/scrollGate";

/* ---------------------------------------------------------------
   Content — copy lives here so the markup below stays declarative.
   --------------------------------------------------------------- */
function content(fa: boolean) {
  const STATS = [
    { value: 6, suffix: "", label: fa ? "پروژهٔ منتخب" : "Selected projects", copy: fa ? "از طراحی رابط تا توسعهٔ بک‌اند" : "From interface design to backend development" },
    { value: 3, suffix: "", label: fa ? "فروشگاه آنلاین" : "Online stores", copy: fa ? "مایا، طهروون وود و علی‌شاین" : "Maya, Tehroon Wood and AliShine" },
    { value: 2, suffix: "", label: fa ? "پروژهٔ سئو" : "SEO projects", copy: fa ? "فانتک و علی‌شاین" : "Funtec and AliShine" },
  ];

  const FOCUS = [
    { title: fa ? "طراحی تجربهٔ کاربر" : "User experience", copy: fa ? "اگر کاربر وسط خرید منصرف شود و فردا برگردد، چه چیزهایی باید در سبد خریدش باقی مانده باشد؟" : "If someone leaves halfway through checkout and comes back tomorrow, what should still be in their cart?" },
    { title: fa ? "بررسی منطق برنامه" : "Application logic", copy: fa ? "اگر مشتری دوبار روی دکمهٔ پرداخت بزند، چطور جلوی ثبت سفارش تکراری را بگیریم؟" : "If a customer taps the payment button twice, how can we prevent a duplicate order?" },
    { title: fa ? "آزمون نرم‌افزار" : "Testing", copy: fa ? "اگر اینترنت درست بعد از پرداخت قطع شود، برای اطمینان از ثبت سفارش چه حالت‌هایی را باید آزمایش کنیم؟" : "If the connection drops just after payment, what should we test to make sure the order still goes through?" },
  ];

  const JOURNEY = [
    { year: "2015", title: fa ? "مغازهٔ چاپ بنر پدرم" : "My dad’s banner print shop", copy: fa ? "هشت سالم بود که در مغازهٔ چاپ بنر پدرم طراحی گرافیک می‌کردم. آن روزها با حروف، رنگ و تصویر سروکار داشتم." : "At eight, I was doing graphic design in my dad’s banner print shop. My tools back then were type, color and images." },
    { year: "2019", title: fa ? "از چاپ به وب" : "From print to the web", copy: fa ? "با HTML و CSS یاد گرفتم طرح‌هایم را به صفحهٔ وب تبدیل کنم. جاوااسکریپت امکان تازه‌ای به من داد. حالا طرح می‌توانست به کاربر واکنش نشان بدهد." : "HTML and CSS let me bring my designs to the browser. With JavaScript, I could make them respond to the person on the other side of the screen." },
    { year: "2022", title: fa ? "پشت دکمهٔ ثبت سفارش" : "Behind the order button", copy: fa ? "قبلاً به این فکر می‌کردم که دکمهٔ ثبت سفارش کجای صفحه باشد. وقتی سراغ سرور و پایگاه داده رفتم، مسئولیت اتفاق‌های بعد از کلیک را هم به عهده گرفتم." : "I used to think about where the order button belonged. Learning to work with servers and databases made me responsible for what happened after the click, too." },
    { year: "2023", title: fa ? "کار با مشتری" : "Working with clients", copy: fa ? "با شروع پروژه‌های سفارشی، بخشی از کارم شد شناختن روال کار هر کسب‌وکار. برای ساخت یک صندوق کافه باید بدانم بعد از ثبت سفارش، چه کسی به چه اطلاعاتی نیاز دارد." : "Client work meant learning how each business operates. To build a café checkout system, I need to know who needs which details once an order comes in." },
    { year: "2024", title: fa ? "قبل از ورود به سایت" : "Before the first visit", copy: fa ? "کار روی سئو نگاهم را به نقطهٔ شروع یک سایت عوض کرد. برای خیلی از مشتری‌ها، اولین صفحه‌ای که می‌بینند صفحهٔ یک محصول است." : "Working on search changed how I think about a site’s front door. For many customers, the first page they see is a product page." },
    { year: fa ? "امروز" : "Now", title: fa ? "طراحی و توسعه کنار هم" : "Design and development", copy: fa ? "هنوز موقع طراحی یک صفحه به همان سؤال دوران چاپ فکر می‌کنم. نگاه آدم اول کجا می‌افتد؟ حالا یک سؤال دیگر هم دارم. قدم بعدی برایش روشن است؟" : "I still ask the same question I did in the print shop. Where does your eye go first? On the web, I have a second question. Is it clear what to do next?" },
  ];

  return { STATS, FOCUS, JOURNEY };
}

function ArrowUpRight() {
  return <svg className="pc-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" /></svg>;
}
function ArrowUp() {
  return <svg className="pc-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7" /></svg>;
}

function useCountUp(rootRef: React.RefObject<HTMLDivElement | null>, fa: boolean) {
  useEffect(() => {
    const row = rootRef.current?.querySelector(".pc-stats");
    if (!row) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches) return;
    const counter = new Intl.NumberFormat(fa ? "fa-IR" : "en");
    const values = Array.from(row.querySelectorAll<HTMLElement>("[data-count]"));
    let frame = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) {
        if (frame) {
          cancelAnimationFrame(frame);
          values.forEach(el => { el.textContent = counter.format(Number(el.dataset.count)); });
          observer.disconnect();
        }
        return;
      }
      const start = performance.now();
      const tick = (now: number) => {
        const t = motion.matches ? 1 : Math.min(1, (now-start)/1100);
        for (const el of values) {
          const next = counter.format(Math.round(Number(el.dataset.count) * (1-Math.pow(1-t,4))));
          if (el.textContent !== next) el.textContent = next;
        }
        if (t < 1) frame = requestAnimationFrame(tick);
        else observer.disconnect();
      };
      frame = requestAnimationFrame(tick);
    });
    observer.observe(row);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [rootRef, fa]);
}


/* The interactive cortex: a brain sampled as a point cloud,
   wired into a nearest-neighbour graph that fires signals along itself.
   The solid is built from soft-unioned ellipsoids (cerebrum, cerebellum,
   brain stem) with a midline fissure carved out and a ridged field cut
   into the surface for the folds; near the cursor the mesh lights up
   and a thought follows the brightest thread outward. Colours resolve
   from the --accent token so a theme switch retints the canvas instead
   of leaving it stuck on a hardcoded green. */
function useCortexField(canvasRef: React.RefObject<HTMLCanvasElement | null>) {
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    /* ---- colour ------------------------------------------------------- */
    type RGB = { r: number; g: number; b: number };
    const parseAccent = (): RGB => {
      const raw = getComputedStyle(canvas).getPropertyValue("--accent").trim();
      const hex = raw.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
      if (hex) {
        let h = hex[1];
        if (h.length === 3) h = h.split("").map((c) => c + c).join("");
        return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16) };
      }
      const rgb = raw.match(/rgba?\(([^)]+)\)/);
      if (rgb) {
        const [r, g, b] = rgb[1].split(",").map((v) => parseFloat(v));
        return { r, g, b };
      }
      return { r: 43, g: 255, b: 112 };
    };
    const mix = (a: RGB, b: RGB, t: number): RGB => ({
      r: Math.round(a.r + (b.r - a.r) * t),
      g: Math.round(a.g + (b.g - a.g) * t),
      b: Math.round(a.b + (b.b - a.b) * t),
    });
    const rgba = (c: RGB, a: number) => `rgba(${c.r},${c.g},${c.b},${a})`;
    const TAU = Math.PI * 2;

    let accent = parseAccent();
    let bright = mix(accent, { r: 234, g: 255, b: 242 }, 0.55);
    let lightTheme = false;
    const readTokens = () => {
      accent = parseAccent();
      bright = mix(accent, { r: 234, g: 255, b: 242 }, 0.55);
      const dt = document.documentElement.getAttribute("data-theme");
      lightTheme = dt === "light";
    };
    readTokens();
    const themeWatcher = new MutationObserver(() => {
      readTokens();
      schedule();
    });
    themeWatcher.observe(document.documentElement, { attributes: true });
    themeWatcher.observe(document.body, { attributes: true });

    /* ---- brain as a signed distance field ---------------------------- */
    const smin = (a: number, b: number, k: number) => {
      const h = Math.max(k - Math.abs(a - b), 0) / k;
      return Math.min(a, b) - h * h * k * 0.25;
    };
    const smax = (a: number, b: number, k: number) => {
      const h = Math.max(k - Math.abs(a - b), 0) / k;
      return Math.max(a, b) + h * h * k * 0.25;
    };
    const ellipsoid = (x: number, y: number, z: number, rx: number, ry: number, rz: number) => {
      const k0 = Math.sqrt((x / rx) ** 2 + (y / ry) ** 2 + (z / rz) ** 2);
      const k1 = Math.sqrt((x / (rx * rx)) ** 2 + (y / (ry * ry)) ** 2 + (z / (rz * rz)) ** 2);
      return k1 > 0 ? (k0 * (k0 - 1)) / k1 : -1;
    };
    /* three interfering sine fields; where they cancel the surface stays
       put (a gyrus), where they peak it is cut inward (a sulcus) */
    const FOLD = [22.0, 9.0, 4.5, 24.0, 10.0, 4.0, 22.5, 12.0, 5.5] as const;
    const FOLD_AMP = 0.052;
    const folds = (x: number, y: number, z: number) => {
      const n =
        (Math.sin(x * FOLD[0] + Math.sin(y * FOLD[1]) * 1.3 + z * FOLD[2]) +
          Math.sin(y * FOLD[3] + Math.cos(z * FOLD[4]) * 1.5 + x * FOLD[5]) +
          Math.sin(z * FOLD[6] + Math.sin(x * FOLD[7]) * 1.2 + y * FOLD[8])) /
        3;
      const r = 1 - Math.abs(n);
      return r * r;
    };
    const brainSd = (x: number, y: number, z: number) => {
      // cerebrum only — no cerebellum, no stem. Centred on the origin so
      // the silhouette sits in the middle of the panel.
      let d = ellipsoid(x, y + 0.03, z + 0.02, 0.52, 0.4, 0.6);
      d = smax(d, -(y + 0.375), 0.16);                                            // gently flat base
      d = smax(d, -ellipsoid(x, y - 0.38, z + 0.02, 0.030, 0.30, 0.66), 0.05);     // midline fissure
      return d + FOLD_AMP * folds(x, y, z);
    };

    /* ---- deterministic RNG ------------------------------------------- */
    let seed = 20260719;
    const rnd = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    /* ---- brain data -------------------------------------------------- */
    type Node = { x: number; y: number; z: number };
    let nodes: Node[] = [];
    let pairA: number[] = [];
    let pairB: number[] = [];
    let adjacency: number[][] = [];
    let scatterX = new Float32Array(0);
    let scatterY = new Float32Array(0);
    let projX = new Float32Array(0);
    let projY = new Float32Array(0);
    let depth = new Float32Array(0);
    let lum = new Float32Array(0);
    let glow = new Float32Array(0);

    type Pulse = { a: number; b: number; t: number; speed: number; hops: number };
    const pulses: Pulse[] = [];
    let spawnTimer = 0;
    let pointerFireTimer = 0;

    let width = 0;
    let height = 0;
    let ccx = 0;
    let ccy = 0;
    let fitScale = 0;

    let yaw = -0.4;
    let pitchTarget = -0.16;
    let pitch = pitchTarget;
    let pointerYaw = 0;
    let pointerActive = false;
    let pointerX = 0;
    let pointerY = 0;
    let lastTime = 0;
    let waveTime = 0;
    let activation = 0;

    let visible = false;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduceMotion = motion.matches;
    let frame = 0;

    /* ---- construction ------------------------------------------------ */
    const build = () => {
      // The nearest-neighbor graph lives in model space. Resize the
      // projection without rebuilding every connection for a height change.
      const target = width < 560 ? 820 : width < 900 ? 1100 : 1400;
      if (target === nodes.length) return;
      seed = 20260719;
      const newNodes: Node[] = [];
      let tries = 0;
      while (newNodes.length < target && tries < target * 220) {
        tries += 1;
        const x = (rnd() * 2 - 1) * 0.62;
        const y = -0.45 + rnd() * 0.90;
        const z = (rnd() * 2 - 1) * 0.66;
        const d = brainSd(x, y, z);
        if (d > -0.004) continue;
        if (d < -0.030 && rnd() > 0.05) continue;
        newNodes.push({ x, y, z });
      }
      nodes = newNodes;
      const N = nodes.length;
      pairA = [];
      pairB = [];
      adjacency = Array.from({ length: N }, () => []);
      const seen = new Set<number>();
      const maxD2 = 0.095 * 0.095;
      for (let i = 0; i < N; i += 1) {
        const ni = nodes[i];
        let k0 = -1, k1 = -1, k2 = -1, k3 = -1;
        let d0 = Infinity, d1 = Infinity, d2 = Infinity, d3 = Infinity;
        for (let j = 0; j < N; j += 1) {
          if (j === i) continue;
          const dx = ni.x - nodes[j].x;
          const dy = ni.y - nodes[j].y;
          const dz = ni.z - nodes[j].z;
          const dd = dx * dx + dy * dy + dz * dz;
          if (dd >= d3) continue;
          if (dd < d0) { d3 = d2; k3 = k2; d2 = d1; k2 = k1; d1 = d0; k1 = k0; d0 = dd; k0 = j; }
          else if (dd < d1) { d3 = d2; k3 = k2; d2 = d1; k2 = k1; d1 = dd; k1 = j; }
          else if (dd < d2) { d3 = d2; k3 = k2; d2 = dd; k2 = j; }
          else { d3 = dd; k3 = j; }
        }
        for (const j of [k0, k1, k2, k3]) {
          if (j < 0) continue;
          const a = i < j ? i : j;
          const b = i < j ? j : i;
          const key = a * N + b;
          if (seen.has(key)) continue;
          seen.add(key);
          pairA.push(a);
          pairB.push(b);
          adjacency[a].push(b);
          adjacency[b].push(a);
        }
      }

      scatterX = new Float32Array(N);
      scatterY = new Float32Array(N);
      projX = new Float32Array(N);
      projY = new Float32Array(N);
      depth = new Float32Array(N);
      lum = new Float32Array(N);
      glow = new Float32Array(N);
      for (let i = 0; i < N; i += 1) {
        scatterX[i] = .5 + (rnd() - .5) * 1.25;
        scatterY[i] = .5 + (rnd() - .5) * 1.25;
      }
      pulses.length = 0;
    };

    const resize = () => {
      if (!visible) return;
      const rect = canvas.getBoundingClientRect();
      if (width === rect.width && height === rect.height && nodes.length) return;
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      ccx = width * 0.5;
      ccy = height * 0.5;
      fitScale = Math.min(width * .72, height * .82);
      build();
      schedule();
    };

    const onPointerMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointerX = event.clientX - rect.left;
      pointerY = event.clientY - rect.top;
      pointerActive = true;
    };
    const onPointerLeave = () => { pointerActive = false; };
    const findNearest = (px: number, py: number, maxDist: number) => {
      let best = -1;
      let bestD2 = maxDist * maxDist;
      for (let i = 0; i < nodes.length; i += 1) {
        const dx = projX[i] - px;
        const dy = projY[i] - py;
        const d2 = dx * dx + dy * dy;
        if (d2 < bestD2) { bestD2 = d2; best = i; }
      }
      return best;
    };
    const fire = (from: number, burst: number) => {
      const cap = 56;
      for (let s = 0; s < burst; s += 1) {
        if (pulses.length >= cap) break;
        const nbrs = adjacency[from];
        if (!nbrs.length) break;
        const to = nbrs[(rnd() * nbrs.length) | 0];
        pulses.push({ a: from, b: to, t: 0, speed: 3.0 + rnd() * 1.8, hops: 0 });
      }
    };
    function schedule() {
      if (visible && !frame) frame = requestAnimationFrame(draw);
    }

    const spark = (x: number, y: number) => {
      const hit = findNearest(x, y, 110);
      if (hit < 0) return;
      glow[hit] = 1;
      if (reduceMotion) {
        for (const i of adjacency[hit]) glow[i] = 1;
      } else {
        fire(hit, 6);
        for (const i of adjacency[hit]) fire(i, 3);
      }
      schedule();
    };
    const onPointerDown = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      spark(event.clientX - rect.left, event.clientY - rect.top);
    };
    const button = canvas.closest("figure")?.querySelector(".pc-fire");
    const onPulse = () => spark(ccx, ccy);
    const onMotion = () => {
      reduceMotion = motion.matches;
      schedule();
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) {
        resize();
        schedule();
      } else {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    });
    const resizer = new ResizeObserver(resize);
    observer.observe(canvas);
    resizer.observe(canvas);
    button?.addEventListener("click", onPulse);
    motion.addEventListener("change", onMotion);
    canvas.addEventListener("pointermove", onPointerMove, { passive: true });
    canvas.addEventListener("pointerleave", onPointerLeave, { passive: true });
    canvas.addEventListener("pointerdown", onPointerDown, { passive: true });

    /* ---- per-frame --------------------------------------------------- */
    const project = (time: number) => {
      const dt = Math.min(0.05, lastTime ? (time - lastTime) / 1000 : 0.016);
      lastTime = time;

      if (!reduceMotion) yaw += dt * 0.18;
      const targetYaw = pointerActive ? (pointerX / width - 0.5) * 0.55 : 0;
      const targetPitch = pointerActive ? (pointerY / height - 0.5) * 0.40 : 0;
      pointerYaw += (targetYaw - pointerYaw) * 0.06;
      pitch += (pitchTarget + targetPitch - pitch) * 0.06;

      const cosY = Math.cos(yaw + pointerYaw);
      const sinY = Math.sin(yaw + pointerYaw);
      const cosP = Math.cos(pitch);
      const sinP = Math.sin(pitch);
      const F = 3.6;
      const breathe = reduceMotion ? 1 : 1 + Math.sin(time * 0.0009) * 0.010;
      const s = fitScale * breathe;

      if (!reduceMotion) waveTime += dt * 0.42;
      const waveY = -1.0 + (waveTime % 1) * 2.2;

      activation = Math.min(1, activation + (reduceMotion ? 1 : dt * 1.3));
      const ease = activation * activation * (3 - 2 * activation);

      const N = nodes.length;
      for (let i = 0; i < N; i += 1) {
        const n = nodes[i];
        const x1 = n.x * cosY + n.z * sinY;
        const z1 = n.z * cosY - n.x * sinY;
        const y1 = n.y * cosP - z1 * sinP;
        const z2 = n.y * sinP + z1 * cosP;
        const persp = F / (F - z2);
        const px = ccx + x1 * s * persp;
        const py = ccy - y1 * s * persp;
        projX[i] = scatterX[i] * width * (1 - ease) + px * ease;
        projY[i] = scatterY[i] * height * (1 - ease) + py * ease;
        const dn = Math.max(0, Math.min(1, (z2 + 0.95) / 1.9));
        depth[i] = dn;
        const wy = n.y - waveY;
        const boost = Math.exp(-(wy * wy) / 0.028) * 0.35;
        lum[i] = Math.max(0, Math.min(1, dn + boost));
        if (pointerActive) {
          const pdx = projX[i] - pointerX;
          const pdy = projY[i] - pointerY;
          const pd2 = pdx * pdx + pdy * pdy;
          if (pd2 < 92 * 92) {
            const k = 1 - Math.sqrt(pd2) / 92;
            if (k * 0.9 > glow[i]) glow[i] = k * 0.9;
          }
        }
        glow[i] *= 0.93;
      }

      for (let k = pulses.length - 1; k >= 0; k -= 1) {
        const p = pulses[k];
        p.t += p.speed * dt;
        let died = false;
        while (p.t >= 1 && !died) {
          p.t -= 1;
          p.hops += 1;
          glow[p.b] = 1;
          const nbrs = adjacency[p.b];
          let next = -1;
          if (nbrs.length) {
            for (let s = 0; s < 4; s += 1) {
              const c = nbrs[(rnd() * nbrs.length) | 0];
              if (c !== p.a || nbrs.length === 1) { next = c; break; }
            }
            if (next < 0) next = nbrs[(rnd() * nbrs.length) | 0];
          }
          if (next < 0 || rnd() < 0.22 || p.hops >= 9) { died = true; break; }
          p.a = p.b;
          p.b = next;
        }
        if (died || p.hops >= 9) pulses.splice(k, 1);
      }

      if (!reduceMotion) {
        spawnTimer += dt;
        const interval = 0.13;
        if (spawnTimer > interval) {
          spawnTimer = 0;
          fire((rnd() * nodes.length) | 0, 1);
        }
      }
      pointerFireTimer -= dt;
      if (pointerFireTimer <= 0 && pointerActive) {
        const hit = findNearest(pointerX, pointerY, 78);
        if (hit >= 0) { fire(hit, 1); pointerFireTimer = 0.09; }
        else pointerFireTimer = 0.04;
      }
    };

    const draw = (time: number) => {
      frame = 0;
      if (!visible) return;
      if (!reduceMotion) schedule();
      project(time);

      context.clearRect(0, 0, width, height);
      const a = activation;
      const gain = lightTheme ? 1.85 : 1.15;

      /* edges, bucketed by depth alpha so each stroke is a single call */
      const EA = [0.058, 0.095, 0.135, 0.175, 0.215];
      context.lineWidth = lightTheme ? .9 : .72;
      const linkCount = pairA.length;
      for (let bIdx = 0; bIdx < 5; bIdx += 1) {
        context.strokeStyle = rgba(accent, EA[bIdx] * a * gain);
        context.beginPath();
        for (let k = 0; k < linkCount; k += 1) {
          const ai = pairA[k];
          const bi = pairB[k];
          const dn = ((depth[ai] + depth[bi]) * 0.5);
          if (Math.min(4, Math.floor(dn * 5)) !== bIdx) continue;
          context.moveTo(projX[ai], projY[ai]);
          context.lineTo(projX[bi], projY[bi]);
        }
        context.stroke();
      }

      /* nodes, bucketed by depth+brightness */
      const NA = [0.26, 0.44, 0.62, 0.78, 0.92];
      const N = nodes.length;
      for (let bIdx = 0; bIdx < 5; bIdx += 1) {
        context.fillStyle = rgba(accent, NA[bIdx] * a * gain);
        context.beginPath();
        for (let i = 0; i < N; i += 1) {
          if (Math.min(4, Math.floor(lum[i] * 5)) !== bIdx) continue;
          const r = 0.6 + lum[i] * 0.9 + glow[i] * 0.7;
          context.moveTo(projX[i] + r, projY[i]);
          context.arc(projX[i], projY[i], r, 0, TAU);
        }
        context.fill();
      }

      /* halos on the brightest nodes — pulses arriving and pointer heat */
      for (let i = 0; i < N; i += 1) {
        if (glow[i] < 0.05) continue;
        context.fillStyle = rgba(accent, 0.16 * glow[i] * a);
        context.beginPath();
        context.arc(projX[i], projY[i], 4 + glow[i] * 3.2, 0, TAU);
        context.fill();
        context.fillStyle = rgba(bright, 0.85 * glow[i] * a);
        context.beginPath();
        context.arc(projX[i], projY[i], 1.1 + glow[i] * 0.7, 0, TAU);
        context.fill();
      }

      /* travelling signals */
      for (const p of pulses) {
        const ax = projX[p.a];
        const ay = projY[p.a];
        const bx = projX[p.b];
        const by = projY[p.b];
        const cx = ax + (bx - ax) * p.t;
        const cy = ay + (by - ay) * p.t;
        for (let s = 0; s < 5; s += 1) {
          const tt = p.t - s * 0.07;
          if (tt < 0) break;
          const tx = ax + (bx - ax) * tt;
          const ty = ay + (by - ay) * tt;
          context.fillStyle = rgba(bright, (0.55 - s * 0.10) * a);
          context.beginPath();
          context.arc(tx, ty, 1.6 - s * 0.22, 0, TAU);
          context.fill();
        }
        context.fillStyle = rgba(accent, 0.22 * a);
        context.beginPath();
        context.arc(cx, cy, 4.6, 0, TAU);
        context.fill();
        context.fillStyle = rgba(accent, 0.55 * a);
        context.beginPath();
        context.arc(cx, cy, 2.4, 0, TAU);
        context.fill();
        context.fillStyle = rgba(bright, 0.95 * a);
        context.beginPath();
        context.arc(cx, cy, 1.4, 0, TAU);
        context.fill();
      }

    };

    return () => {
      window.cancelAnimationFrame(frame);
      themeWatcher.disconnect();
      button?.removeEventListener("click", onPulse);
      motion.removeEventListener("change", onMotion);
      observer.disconnect();
      resizer.disconnect();
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      canvas.removeEventListener("pointerdown", onPointerDown);
    };
  }, [canvasRef]);
}


// Trace the six stops on a single rail. Read geometry first and update the
// active markers together. Outside this section there is no scroll work.
function useJourney(rootRef: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const path = rootRef.current?.querySelector<HTMLElement>(".pc-path");
    if (!path) return;
    const stops = Array.from(path.querySelectorAll<HTMLElement>(".pc-stop"));
    let frame = 0;
    function draw() {
      frame = 0;
      if (!path) return;
      const box = path.getBoundingClientRect();
      const offset = Math.min(box.height, Math.max(0, window.innerHeight * .67 - box.top));
      const active = stops.map(stop => stop.offsetTop + 42 <= offset);
      path.style.setProperty("--progress", offset / Math.max(1,box.height) + "");
      stops.forEach((stop,i) => stop.toggleAttribute("data-active", active[i]));
    }
    function schedule() { if (!frame) frame = requestAnimationFrame(draw); }
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !motion.matches) {
        window.addEventListener("scroll", schedule, { passive: true });
        window.addEventListener("resize", schedule);
      } else {
        window.removeEventListener("scroll", schedule);
        window.removeEventListener("resize", schedule);
      }
      schedule();
    });
    function updateObserver() {
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (!motion.matches && path) observer.observe(path);
    }
    updateObserver();
    motion.addEventListener("change", updateObserver);
    return () => {
      motion.removeEventListener("change", updateObserver);
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
    };
  }, [rootRef]);
}

function OrbitDrawing() {
  return (
    <svg className="pc-orbits" viewBox="0 0 450 218" aria-hidden="true" fill="none">
      <defs>
        <linearGradient id="pc-trace" x2="1" y2=".8">
          <stop stopColor="currentColor" stopOpacity=".05" />
          <stop offset=".48" stopColor="currentColor" />
          <stop offset="1" stopColor="currentColor" stopOpacity=".18" />
        </linearGradient>
      </defs>
      {Array.from({length: 23}, (_, i) => (
        <ellipse key={i} cx={90 + i*11.4} cy="109" rx={74 + 1.1*i} ry="41"
          transform={`rotate(${i*6-70} ${90+i*11.4} 109)`} stroke="url(#pc-trace)" />
      ))}
      <path d="M20 140Q222 -52 399 136" stroke="currentColor" strokeDasharray="3 7" opacity=".7" />
      <path d="M387 78q3 23 25 25-22 3-25 27-3-24-25-27 22-2 25-25Z" fill="currentColor" />
    </svg>
  );
}

export default function PortfolioContinuation({ fa, children }: { fa: boolean; children: React.ReactNode }) {
  const { STATS, FOCUS, JOURNEY } = content(fa);
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useCortexField(canvasRef);
  useCountUp(rootRef, fa);
  useJourney(rootRef);

  const backToTop = () => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const top = document.getElementById("top");
    window.scrollTo({ top: top ? top.getBoundingClientRect().top + scrollY : gateTop(), behavior: reduced ? "instant" : "smooth" });
    top?.querySelector<HTMLElement>(".logo")?.focus({ preventScroll: true });
  };

  return (
    <div className="pc" ref={rootRef}>
      <section className="pc-impact" id="impact" aria-labelledby="impact-heading">
        <div className="pc-shell">
          <h2 id="impact-heading" className="sr-only">{fa ? "پروژه‌های منتخب در یک نگاه" : "Selected work at a glance"}</h2>
          <ul className="pc-stats">
            {STATS.map(stat => (
              <li className="pc-stat" data-cat-perch="off" key={stat.label}>
                <div aria-hidden="true"><span data-count={stat.value}>{stat.value.toLocaleString(fa ? "fa-IR" : "en")}</span>{stat.suffix}</div>
                <p><span className="sr-only">{stat.value.toLocaleString(fa ? "fa-IR" : "en")}{stat.suffix} </span>{stat.label}</p>
                <small>{stat.copy}</small>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="pc-evo pc-shell" id="intelligence" aria-labelledby="evo-heading">
        <div className="pc-evo__copy">
          <p className="pc-kicker">{fa ? "این روزها" : "Current focus"}</p>
          <h2 id="evo-heading" data-cat-perch="off">{fa ? "هوش مصنوعی" : "How I"}<br />{fa ? "در کار من" : "use AI"}<span className="pc-period" /></h2>
            <p className="pc-intro">{fa ? "در توسعهٔ نرم‌افزار از ابزارهای هوش مصنوعی کمک می‌گیرم. مثلاً برای بررسی یک فرایند خرید، می‌شود از همین سه سؤال شروع کرد و با کمک این ابزارها راه‌حل‌های مختلف را سنجید." : "I use AI tools in software development. When reviewing a checkout flow, for example, these are three questions I can use to explore different solutions with AI."}</p>
        </div>
        <figure className="pc-evo__field">
          <div className="pc-cortex">
            <canvas ref={canvasRef} id="pc-cortex" className="pc-field__canvas" aria-hidden="true" />
          </div>
          <figcaption>
            <span className="sr-only">{fa ? "مدل تعاملی مغز. با لمس مدل یا دکمهٔ زیر، گروهی از اتصال‌ها را فعال کنید." : "An interactive model of a brain. Activate a cluster of connections with a tap or the button below."}</span>
            <button type="button" data-cat-perch="off" className="pc-fire" aria-controls="pc-cortex">
              <svg viewBox="0 0 26 20" className="pc-ico" aria-hidden="true"><path d="M1 10h6l3-8 5 16 3-8h7" /></svg>
              {fa ? "یه پالس بفرست" : "Send a pulse"}
            </button>
          </figcaption>
        </figure>
        <ul className="pc-focus">
          {FOCUS.map((item,i) => (
            <li key={item.title}>
              <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                {i===0 ? <><circle cx="14" cy="14" r="4" /><path d="M14 1v7m0 12v7M1 14h7m12 0h7M5 5l5 5m8 8 5 5M5 23l5-5m8-8 5-5" /></>
                  : i===1 ? <path d="m2 8 12-6 12 6-12 6ZM2 14l12 6 12-6M2 20l12 6 12-6" />
                  : <><rect x="2" y="4" width="24" height="20" rx="4" /><path d="M2 10h24M9 10v14m4-7h8" /></>}
              </svg>
              <div><h3 data-cat-perch="off">{item.title}</h3><p>{item.copy}</p></div>
            </li>
          ))}
        </ul>
      </section>

      <section className="pc-trajectory pc-shell" id="journey" aria-labelledby="journey-heading">
        <header>
          <p className="pc-kicker">{fa ? "داستان من" : "My journey"}</p>
          <h2 id="journey-heading" data-cat-perch="off">{fa ? "از چاپ بنر" : "From banners"}<br />{fa ? "تا طراحی وب" : "to the web"}<span className="pc-period" /></h2>
          <OrbitDrawing />
        </header>
        <ol className="pc-path">
          {JOURNEY.map(item => (
            <li className="pc-stop" key={item.year}>
              <span className="pc-year">{fa && Number(item.year) ? Number(item.year).toLocaleString("fa-IR", { useGrouping: false }) : item.year}</span>
              <div><h3 data-cat-perch="off">{item.title}</h3><p>{item.copy}</p></div>
            </li>
          ))}
        </ol>
      </section>

      {children}

      <section className="pc-contact" id="contact" aria-labelledby="contact-heading">
        <div className="pc-shell pc-contact__inner">
          <div className="pc-contact__copy">
            <p className="pc-kicker"><i />{fa ? "برای پروژهٔ جدید وقت دارم" : "Available for new projects"}</p>
            <h2 id="contact-heading" data-cat-perch="off">{fa ? "بیا حرف بزنیم" : "Let’s talk"}<span className="pc-period" /></h2>
            <a className="pc-mail" href="mailto:tahazolfi01@gmail.com">
              tahazolfi01@gmail.com <ArrowUpRight />
            </a>
            <div className="pc-contact__links">
              <a href="tel:+989906648574">+98 990 664 8574<ArrowUpRight /></a>
              <a href="https://github.com/Taha-Zolfi" target="_blank" rel="noopener noreferrer">
                GitHub <span>@Taha-Zolfi</span><ArrowUpRight />
              </a>
            </div>
          </div>
          <div className="pc-return" aria-hidden="true">
            <svg className="pc-rings" viewBox="0 0 560 148" fill="none">
              {Array.from({length: 11}, (_,i) => (
                <ellipse key={i} cx="280" cy="75" rx={42+23*i} ry={10+5*i}
                  stroke="currentColor" opacity={.85-i*.075} />
              ))}
              <ellipse cx="280" cy="75" rx="48" ry="9" fill="currentColor" />
            </svg>
            <div data-entity-host=""><i /></div>
          </div>
        </div>
      </section>

      <footer className="pc-footer pc-shell">
        <p>© {new Date().getFullYear()} {fa ? "طاها زلفی. همهٔ حقوق محفوظ است." : "Taha Zolfi. All rights reserved."}</p>
        <p>{fa ? "با Next.js ساختمش" : "Designed & built with Next.js"}</p>
        <button type="button" data-cat-perch="off" onClick={backToTop}>{fa ? "بازگشت به بالا" : "Back to top"}<ArrowUp /></button>
      </footer>
    </div>
  );
}
