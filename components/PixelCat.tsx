"use client";

import { useEffect, useRef } from "react";

/* ============================================================
   PixelCat — a roaming mascot on the home page.

   Ported from kitty.html and turned loose on the real DOM:
   it wanders the viewport, hops onto cards / buttons / headings
   (`.fp__card`, `.pc-stat`, `article`, …), rides them while you
   scroll, tracks your cursor with its eyes, purrs when you hover
   it, and meows + jumps + throws hearts when you click it.

   The overlay is pointer-events:none — the cat never blocks a
   click; it only *borrows* the elements it sits on.
   ============================================================ */

type Mode = "idle" | "walk" | "jump" | "perch";

interface Jump {
  x0: number; f0: number;   // start x / floor line
  x1: number; f1: number;   // target x / floor line
  t0: number; dur: number; h: number;
  after: (() => void) | null;
}
interface Heart { x: number; y: number; vx: number; vy: number; life: number; }

/* ---------- sprite (16 x 15 grid) — tail / legs / eyes drawn dynamically ---------- */
const MAP = [
  ".......G.......G",
  ".......GG.....GG",
  ".......GGGGGGGGG",
  ".......GGGGGGGGG",
  ".......GGGGGGGGG",
  ".......GGGGGGGGG",
  ".GGGGGGGGGGGGGGG",
  "..GGGGGGGGGGGGG.",
  "..GGGGGGGGGGGGG.",
  "..GGGGGGGGGGGGG.",
  "..GGGGGGGGGGGGG.",
  "..GGGGGGGGGGGGG.",
  "................",
  "................",
  "................",
];
const LEGS = [
  { c: 2, d: false }, { c: 5, d: true }, { c: 9, d: false }, { c: 12, d: false },
];
const EYES = [9, 13], EYE_ROW = 4;
const HEART = [".G.G.", "GGGGG", "GGGGG", ".GGG.", "..G.."];

/* Canvas grid: sprite (16) + origin offset (2) + margin (1) wide,
   5 rows of headroom (hearts float up) + sprite (15) + margin (1) tall. */
const SW = 16;
const OX = 2, OY = 5;
const CELL_W = 19, CELL_H = 21;
const FEET_ROW = OY + 15;               // px-row (in cells) where the feet rest

const WALK_SPEED = 82;                  // px/s
const PERCH_SEL =
  "[data-cat-perch], .fp__card, .pc-stat, article, .btn, .icon-btn, button, h1, h2, h3, .topnav a";

const MEOWS = ["meow!", "mrow?", "mew!", "purr…", "blip.", "nya!"];
const PERCH_MEOWS = ["comfy.", "nice box.", "mine now.", "*sit*", "o7"];

export default function PixelCat({ fa }: { fa: boolean }) {
  const moverRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const bubbleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    /* Refs are attached by the time this effect runs (the layer renders
       unconditionally), so the non-null assertions are safe. */
    const mover = moverRef.current!;
    const cv = canvasRef.current!;
    const bubble = bubbleRef.current!;
    const ctx = cv.getContext("2d")!;

    const reduceMQ = matchMedia("(prefers-reduced-motion: reduce)");
    const RM = reduceMQ.matches;

    /* ---------- palette follows the site's data-theme ---------- */
    const theme = () =>
      document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
    const palette = () =>
      theme() === "light"
        ? { body: "#0f9b54", leg: "#0b7a40", eye: "#061b0f", heart: "#d9805f" }
        : { body: "#4fe391", leg: "#2fb96e", eye: "#04120a", heart: "#e08a63" };

    /* ---------- sizing ---------- */
    let scale = 6, cvW = 0, cvH = 0;
    function measure() {
      scale = window.innerWidth < 640 ? 2.5 : 4;
      cvW = CELL_W * scale;
      cvH = CELL_H * scale;
      cv.style.width = `${cvW}px`;
      cv.style.height = `${cvH}px`;
    }
    measure();

    const groundLine = () => window.innerHeight - 12;
    const clampX = (v: number) => Math.max(10, Math.min(window.innerWidth - cvW - 10, v));

    /* ---------- state ---------- */
    let t = 0, last = performance.now(), raf = 0;
    let mode: Mode = "idle";
    let x = clampX(window.innerWidth - cvW - 24);
    let floorY = groundLine();
    let facing = -1;
    let walkTarget = x, stepClock = 0, legFrame = 0;
    let jump: Jump | null = null;
    let perchEl: Element | null = null, perchOffX = 0, perchUntil = 0;
    let nextAct = 2;                      // first decision ~2s after load
    let purr = false;
    let ex = 0, ey = 0;
    let nextBlink = 1.5, blinkUntil = -1;
    const hearts: Heart[] = [];
    let bubbleTimer = 0;

    const rnd = (a: number, b: number) => a + Math.random() * (b - a);
    const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];

    const catTop = () => floorY - FEET_ROW * scale;
    const hitCat = (px: number, py: number) =>
      px >= x - 8 && px <= x + cvW + 8 && py >= catTop() - 8 && py <= floorY + 8;

    /* ---------- speech bubble + hearts ---------- */
    function meow(text?: string) {
      bubble.textContent = text ?? pick(fa ? ["میو!", "میو؟", "خرخر…"] : MEOWS);
      bubble.style.left = `${x + cvW / 2 + facing * 22}px`;
      bubble.style.top = `${catTop() + 10}px`;
      bubble.classList.add("show");
      window.clearTimeout(bubbleTimer);
      bubbleTimer = window.setTimeout(() => bubble.classList.remove("show"), 700);
      const hx = OX + (facing === 1 ? 11 : 4);
      for (let i = 0; i < 3; i++)
        hearts.push({
          x: hx + rnd(-2, 2), y: OY + 1 + rnd(-1, 1),
          vy: rnd(-2.6, -1.8), vx: rnd(-0.6, 0.6), life: rnd(0.9, 1.3),
        });
    }

    /* ---------- movement ---------- */
    function jumpTo(x1: number, f1: number, dur: number, after: (() => void) | null) {
      jump = {
        x0: x, f0: floorY, x1, f1, t0: t, dur,
        h: Math.max(40, floorY - f1 + 34, Math.abs(x1 - x) * 0.08),
        after,
      };
      facing = x1 > x ? 1 : -1;
      mode = "jump";
    }

    function wander() {
      walkTarget = clampX(x + (Math.random() < 0.5 ? -1 : 1) * rnd(120, 340));
      if (Math.abs(walkTarget - x) < 36) { nextAct = t + rnd(2, 4); return; }
      facing = walkTarget > x ? 1 : -1;
      mode = "walk";
    }

    function pickPerch() {
      const cands: { el: Element; r: DOMRect; d: number }[] = [];
      document.querySelectorAll(PERCH_SEL).forEach((el) => {
        if (el.closest(".pixel-cat-layer, .journal-preview")) return;
        if (el.getAttribute("data-cat-perch") === "off") return;
        const r = el.getBoundingClientRect();
        if (r.width < 72 || r.width > 720) return;
        if (r.top < 84 || r.top > window.innerHeight - 190) return;
        cands.push({ el, r, d: Math.abs(r.left + r.width / 2 - (x + cvW / 2)) });
      });
      if (!cands.length) return null;
      cands.sort((a, b) => a.d - b.d);
      return pick(cands.slice(0, Math.min(3, cands.length)));
    }

    function mountPerch() {
      const c = pickPerch();
      if (!c) { wander(); return; }
      const targetX = clampX(c.r.left + rnd(0.25, 0.75) * c.r.width - cvW / 2);
      const top = c.r.top;
      jumpTo(targetX, top, Math.min(0.85, 0.45 + Math.abs(targetX - x) / 900), () => {
        mode = "perch";
        perchEl = c.el;
        perchOffX = x - c.r.left;
        perchUntil = t + rnd(4, 8);
        if (Math.random() < 0.4) meow(pick(fa ? ["چه راحته!", "اینجا مال منه!"] : PERCH_MEOWS));
      });
    }

    function hopDown() {
      perchEl = null;
      jumpTo(clampX(x + facing * rnd(30, 70)), groundLine(), 0.5, () => {
        mode = "idle";
        nextAct = t + rnd(3, 6);
      });
    }

    function decide() {
      const roll = Math.random();
      if (roll < 0.34) mountPerch();
      else if (roll < 0.8) wander();
      else if (roll < 0.9) jumpTo(x, floorY, 0.5, () => { mode = "idle"; nextAct = t + rnd(3, 6); });
      else { meow(); nextAct = t + rnd(6, 10); }
      if (mode === "idle") nextAct = t + rnd(3, 6);
    }

    function interact() {
      meow();
      if (RM || mode === "jump") return;
      if (mode === "perch" && perchEl) {
        const el = perchEl, off = perchOffX;
        jumpTo(x, floorY, 0.5, () => {
          mode = "perch"; perchEl = el; perchOffX = off; perchUntil = t + rnd(3, 6);
        });
      } else {
        jumpTo(x, floorY, 0.5, () => { mode = "idle"; nextAct = t + rnd(3, 6); });
      }
    }

    /* ---------- input ---------- */
    const onMove = (e: PointerEvent) => {
      if (mover.hidden) return;
      const dx = e.clientX - (x + cvW / 2), dy = e.clientY - (catTop() + cvH / 2);
      ex = dx > 50 ? 1 : dx < -50 ? -1 : 0;
      ey = dy > 70 ? 1 : dy < -70 ? -1 : 0;
      const was = purr;
      purr = hitCat(e.clientX, e.clientY);
      if (purr !== was) cv.classList.toggle("purr", purr && !RM);
    };
    const onDown = (e: PointerEvent) => {
      if (mover.hidden || e.button !== 0) return;
      if (hitCat(e.clientX, e.clientY)) interact();
      else if (mode === "idle" || mode === "perch")
        facing = e.clientX > x + cvW / 2 ? 1 : -1;   // it notices clicks elsewhere
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); interact(); }
    };
    const onResize = () => {
      measure();
      x = clampX(x);
      if (mode !== "perch") floorY = groundLine();
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    cv.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);

    /* ---------- draw ---------- */
    function draw() {
      const P = palette();
      ctx.clearRect(0, 0, CELL_W, CELL_H);
      const mirror = (c: number) => (facing === 1 ? OX + c : OX + (SW - 1 - c));
      const px = (c: number, r: number, col: string) => {
        ctx.fillStyle = col;
        ctx.fillRect(mirror(c), OY + r, 1, 1);
      };

      for (let r = 0; r < MAP.length; r++)
        for (let c = 0; c < SW; c++)
          if (MAP[r][c] === "G") px(c, r, P.body);

      LEGS.forEach((L, i) => {
        const lifted = mode === "walk" && legFrame === 1 && (i === 0 || i === 3);
        for (let c = L.c; c < L.c + 2; c++)
          for (let r = 12; r <= (lifted ? 13 : 14); r++)
            px(c, r, L.d ? P.leg : P.body);
      });

      const off = Math.floor(t / (purr ? 0.22 : 0.55)) % 2;
      for (let r = 2; r <= 5; r++) { px(off, r, P.body); px(off + 1, r, P.body); }

      if (t > blinkUntil) {
        const ecx = ex * facing;
        EYES.forEach((c) => px(c + ecx, EYE_ROW + ey, P.eye));
      }

      for (let i = hearts.length - 1; i >= 0; i--) {
        const h = hearts[i];
        if (h.life <= 0) { hearts.splice(i, 1); continue; }
        if (h.life > 0.4 || Math.floor(t * 20) % 2 === 0) {
          ctx.fillStyle = P.heart;
          for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++)
            if (HEART[r][c] === "G")
              ctx.fillRect(Math.round(h.x) + c, Math.round(h.y) + r, 1, 1);
        }
      }
    }

    /* ---------- life loop ---------- */
    function tick(now: number) {
      const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt;

      if (t > nextBlink) {
        blinkUntil = t + 0.13;
        nextBlink = t + rnd(2.2, 5.2);
        if (Math.random() < 0.25) nextBlink = t + 0.28;
      }

      if (!RM) {
        if (mode === "walk") {
          const dir = walkTarget > x ? 1 : -1;
          facing = dir;
          x += dir * WALK_SPEED * dt;
          stepClock += dt;
          if (stepClock > 0.11) { stepClock = 0; legFrame ^= 1; }
          if ((dir === 1 && x >= walkTarget) || (dir === -1 && x <= walkTarget)) {
            x = walkTarget; legFrame = 0; mode = "idle"; nextAct = t + rnd(2.5, 6);
          }
        } else if (mode === "jump" && jump) {
          const p = Math.min(1, (t - jump.t0) / jump.dur);
          x = jump.x0 + (jump.x1 - jump.x0) * p;
          floorY = jump.f0 + (jump.f1 - jump.f0) * p;
          if (p >= 1) {
            const after = jump.after;
            jump = null; legFrame = 0;
            if (after) after(); else { mode = "idle"; nextAct = t + rnd(2, 5); }
          }
        } else if (mode === "perch" && perchEl) {
          const r = perchEl.getBoundingClientRect();
          if (!r || r.width === 0 || r.top < 72 || r.top > window.innerHeight - 60) hopDown();
          else {
            x = clampX(r.left + perchOffX);
            floorY = r.top;
            if (t > perchUntil) hopDown();
          }
        } else if (mode === "idle" && t >= nextAct) {
          decide();
        }
      }

      hearts.forEach((h) => { h.x += h.vx * dt; h.y += h.vy * dt; h.life -= dt; });

      let dy = 0;
      if (jump) dy = -Math.sin(Math.PI * Math.min(1, (t - jump.t0) / jump.dur)) * jump.h;
      mover.style.transform = `translate3d(${x}px, ${catTop() + dy}px, 0)`;

      draw();
      raf = requestAnimationFrame(tick);
    }
    // The fixed sprite would cover the intro's motion control. Start it
    // at the portfolio handoff and leave other routes unchanged.
    const intro = document.querySelector(".scroll-experience");
    const introView = new IntersectionObserver(([entry]) => {
      mover.hidden = entry.isIntersecting;
      cancelAnimationFrame(raf);
      if (!mover.hidden) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
        introView.disconnect();
      }
    });
    if (intro && !intro.hasAttribute("hidden")) {
      mover.hidden = true;
      introView.observe(intro);
    } else {
      mover.hidden = false;
      raf = requestAnimationFrame(tick);
    }

    /* ---------- bonus: sprite becomes the favicon ---------- */
    function setFavicon() {
      const f = document.createElement("canvas");
      f.width = 16; f.height = 15;
      const g = f.getContext("2d");
      if (!g) return;
      const P = palette();
      for (let r = 0; r < MAP.length; r++) for (let c = 0; c < SW; c++)
        if (MAP[r][c] === "G") { g.fillStyle = P.body; g.fillRect(c, r, 1, 1); }
      LEGS.forEach((L) => { g.fillStyle = L.d ? P.leg : P.body; g.fillRect(L.c, 12, 2, 3); });
      for (let r = 2; r <= 5; r++) { g.fillStyle = P.body; g.fillRect(0, r, 2, 1); }
      g.fillStyle = P.eye; g.fillRect(9, 4, 1, 1); g.fillRect(13, 4, 1, 1);
      let link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
      if (!link) { link = document.createElement("link"); link.rel = "icon"; document.head.appendChild(link); }
      link.href = f.toDataURL();
    }
    setFavicon();
    const themeObserver = new MutationObserver(setFavicon);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    return () => {
      introView.disconnect();
      cancelAnimationFrame(raf);
      window.clearTimeout(bubbleTimer);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("resize", onResize);
      cv.removeEventListener("keydown", onKey);
      themeObserver.disconnect();
    };
  }, []);

  return (
    <div className="pixel-cat-layer">
      <div className="pixel-cat" ref={moverRef}>
        <canvas
          ref={canvasRef}
          width={CELL_W}
          height={CELL_H}
          tabIndex={0}
          role="img"
          aria-label={fa ? "برای سلام به گربه کلید اینتر را بزنید" : "Pixel cat mascot. Press Enter to say hi."}
        />
      </div>
      <div className="pixel-cat-bubble" ref={bubbleRef} aria-hidden="true" />
    </div>
  );
}
