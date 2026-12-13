---
title: "Smooth Scroll at 60fps with GSAP, Lenis and Three.js"
slug: "smooth-scroll-60fps-gsap-lenis-threejs"
description: "How to build buttery smooth scroll: Lenis for inertia, GSAP ScrollTrigger for choreography, and a Three.js layer that never drops a frame."
excerpt: "Three layers, one rAF loop, a 16.7ms budget. The exact wiring I use to keep scroll-driven WebGL at a locked 60fps."
date: "2026-09-08"
updated: "2026-09-08"
category: "Performance"
tags: ["Performance", "GSAP", "Lenis", "Three.js", "Next.js"]
featured: true
draft: false
faq:
  - q: "Does smooth scrolling hurt SEO or Core Web Vitals?"
    a: "It can, if you hijack scroll badly. Inertial scrolling libraries change how the page moves, not what is in the DOM, so content stays crawlable. The real risks are Interaction to Next Paint and layout shift: keep the scroll handler under 4ms, never mutate layout during scroll, and reserve space for anything that animates in."
  - q: "Is Lenis better than CSS scroll-behavior: smooth?"
    a: "They solve different problems. CSS scroll-behavior only smooths programmatic and anchor jumps. Lenis replaces wheel input with an eased virtual scroll position, which is what you need for scroll-linked animation. Use CSS for plain anchor links and skip Lenis entirely if your page has no scroll-driven motion."
  - q: "Should I enable smooth scrolling on touch devices?"
    a: "No. iOS and Android already have hardware-accelerated inertial scrolling that feels native because it is native. Overriding it produces lag between finger and content. Leave touch on the platform and only smooth wheel input on pointer devices."
  - q: "How do I stop jank when a scroll animation pins a section?"
    a: "Pinning inserts a spacer element, which reflows the document. Add anticipatePin: 1 so ScrollTrigger prepares one tick early, set explicit heights on pinned sections, and call ScrollTrigger.refresh() after webfonts and images finish loading."
  - q: "Can I use this with the Next.js App Router?"
    a: "Yes, but the scroll instance has to live in a client component with a cleanup that destroys it on unmount. App Router keeps components mounted across some navigations, so a forgotten destroy leaves two Lenis instances fighting over the same wheel events."
---

Smooth scrolling on the web is not one technique. It is three systems stacked on top of each other — input smoothing, animation choreography, and rendering — and the moment two of them run on separate frame loops, you get jitter. This article is the wiring I use to keep all three on a single `requestAnimationFrame` loop and inside a 16.7ms budget.

**The short version:** let Lenis own the scroll position, drive it from GSAP's ticker instead of its own rAF, feed every scroll update into `ScrollTrigger.update`, and render WebGL only when the scroll progress actually changed. Do that and a scroll-driven Three.js scene holds 60fps on a five-year-old laptop.

<figure class="diagram-figure">
  <svg viewBox="0 0 900 372" role="img" aria-labelledby="pipe-title pipe-desc" class="diagram">
    <title id="pipe-title">The four layers of a scroll pipeline</title>
    <desc id="pipe-desc">Wheel and touch input is normalised by Lenis into a single eased virtual scroll position. GSAP ScrollTrigger maps that position onto timelines, and the Three.js renderer draws only when the position changed. Every layer is driven from one requestAnimationFrame loop.</desc>
    <defs>
      <linearGradient id="pipe-accent" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#2bff70" stop-opacity="0.85" />
        <stop offset="100%" stop-color="#2bff70" stop-opacity="0.08" />
      </linearGradient>
      <marker id="pipe-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 1 L 9 5 L 0 9 z" fill="#2bff70" fill-opacity="0.7" />
      </marker>
    </defs>
    <g font-family="ui-monospace, SFMono-Regular, Menlo, monospace">
      <rect x="40" y="18" width="470" height="58" rx="10" fill="#ffffff" fill-opacity="0.03" stroke="#eafff2" stroke-opacity="0.14" />
      <rect x="40" y="18" width="5" height="58" rx="2.5" fill="url(#pipe-accent)" />
      <text x="66" y="44" fill="#eafff2" font-size="15" letter-spacing="1.6">INPUT — wheel / keyboard / touch</text>
      <text x="66" y="64" fill="#eafff2" fill-opacity="0.5" font-size="11.5" letter-spacing="0.8">raw deltas, unthrottled, device dependent</text>

      <line x1="275" y1="78" x2="275" y2="100" stroke="#2bff70" stroke-opacity="0.7" stroke-width="1.4" marker-end="url(#pipe-arrow)" />

      <rect x="40" y="102" width="470" height="58" rx="10" fill="#2bff70" fill-opacity="0.06" stroke="#2bff70" stroke-opacity="0.35" />
      <rect x="40" y="102" width="5" height="58" rx="2.5" fill="url(#pipe-accent)" />
      <text x="66" y="128" fill="#eafff2" font-size="15" letter-spacing="1.6">VIRTUAL SCROLL — Lenis</text>
      <text x="66" y="148" fill="#eafff2" fill-opacity="0.5" font-size="11.5" letter-spacing="0.8">eased position, one source of truth</text>

      <line x1="275" y1="162" x2="275" y2="184" stroke="#2bff70" stroke-opacity="0.7" stroke-width="1.4" marker-end="url(#pipe-arrow)" />

      <rect x="40" y="186" width="470" height="58" rx="10" fill="#ffffff" fill-opacity="0.03" stroke="#eafff2" stroke-opacity="0.14" />
      <rect x="40" y="186" width="5" height="58" rx="2.5" fill="url(#pipe-accent)" />
      <text x="66" y="212" fill="#eafff2" font-size="15" letter-spacing="1.6">CHOREOGRAPHY — GSAP ScrollTrigger</text>
      <text x="66" y="232" fill="#eafff2" fill-opacity="0.5" font-size="11.5" letter-spacing="0.8">progress 0 → 1 mapped onto timelines</text>

      <line x1="275" y1="246" x2="275" y2="268" stroke="#2bff70" stroke-opacity="0.7" stroke-width="1.4" marker-end="url(#pipe-arrow)" />

      <rect x="40" y="270" width="470" height="58" rx="10" fill="#ffffff" fill-opacity="0.03" stroke="#eafff2" stroke-opacity="0.14" />
      <rect x="40" y="270" width="5" height="58" rx="2.5" fill="url(#pipe-accent)" />
      <text x="66" y="296" fill="#eafff2" font-size="15" letter-spacing="1.6">RENDER — Three.js / DOM</text>
      <text x="66" y="316" fill="#eafff2" fill-opacity="0.5" font-size="11.5" letter-spacing="0.8">drawn only when progress changed</text>

      <text x="540" y="52" fill="#2bff70" fill-opacity="0.75" font-size="11" letter-spacing="1.2">1 LOOP</text>
      <text x="540" y="70" fill="#eafff2" fill-opacity="0.45" font-size="11" letter-spacing="0.6">gsap.ticker drives rAF</text>
      <text x="540" y="136" fill="#2bff70" fill-opacity="0.75" font-size="11" letter-spacing="1.2">1 VALUE</text>
      <text x="540" y="154" fill="#eafff2" fill-opacity="0.45" font-size="11" letter-spacing="0.6">lenis.scroll, never offsetTop</text>
      <text x="540" y="220" fill="#2bff70" fill-opacity="0.75" font-size="11" letter-spacing="1.2">1 UPDATE</text>
      <text x="540" y="238" fill="#eafff2" fill-opacity="0.45" font-size="11" letter-spacing="0.6">ScrollTrigger.update()</text>
      <text x="540" y="304" fill="#2bff70" fill-opacity="0.75" font-size="11" letter-spacing="1.2">1 PAINT</text>
      <text x="540" y="322" fill="#eafff2" fill-opacity="0.45" font-size="11" letter-spacing="0.6">renderer only if dirty</text>
    </g>
  </svg>
  <figcaption>One loop, one scroll value, one update, one paint. Every extra rAF loop is a source of jitter.</figcaption>
</figure>

## Why native scroll feels “cheap” in the first place

Native scrolling is not slow. On a compositor-driven page the browser scrolls on a thread that never touches your JavaScript, which is why a plain document feels instant. What feels cheap is the *stepping*: a mouse wheel emits discrete deltas, so the page moves in jumps, and a trackpad's momentum curve is whatever the OS decided it should be.

That gap is what inertial scrolling libraries fill. They intercept wheel input, run it through an easing curve, and produce a continuous position that your animation can read. The trade is real though — you are opting out of the compositor thread and paying main-thread time for every frame. The whole job is making sure that payment stays small.

Worth saying plainly: if a page has no scroll-linked animation, do not add a scroll library. You would be adding main-thread work to recreate something the platform already does for free.

## Layer 1 — Lenis owns the scroll position

Lenis gives you one number, `lenis.scroll`, that is already eased. Everything downstream should read that number and nothing else. The moment a component starts calling `getBoundingClientRect()` in a scroll handler, you have introduced a forced synchronous layout and the frame budget is gone.

```ts
import Lenis from "lenis";

const lenis = new Lenis({
  duration: 1.05,
  // Exponential ease-out: fast start, long settle. Feels closer to iOS
  // than a linear lerp, which reads as "floaty".
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  orientation: "vertical",
  gestureOrientation: "vertical",
  smoothWheel: true,
  // Leave touch alone. The platform's inertial scrolling is better than
  // anything we can synthesise on the main thread.
  syncTouch: false,
});
```

Two options matter more than the easing curve. `syncTouch: false` keeps mobile on the native path, and `duration` above roughly 1.3s stops feeling responsive and starts feeling like lag — the content is visibly chasing the input.

## Layer 2 — one rAF loop, not two

This is the single most common mistake. Lenis ships with its own rAF loop, and so does GSAP's ticker. If you call `requestAnimationFrame(raf)` for Lenis *and* let ScrollTrigger run on its own ticker, the two loops are sampled at slightly different points in the frame and every scroll-linked tween gets a one-frame wobble. It is subtle and it is unmistakable once you have seen it.

Drive everything from GSAP's ticker instead:

```ts
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// Lenis publishes, ScrollTrigger subscribes. No polling.
lenis.on("scroll", ScrollTrigger.update);

gsap.ticker.add((time) => {
  lenis.raf(time * 1000); // GSAP gives seconds, Lenis wants ms
});

// Without this, GSAP assumes a dropped frame was a slow frame and
// silently rewinds time — which stutters during heavy scrolls.
gsap.ticker.lagSmoothing(0);
```

`lagSmoothing(0)` deserves the comment it gets. GSAP's default behaviour clamps large time deltas, which is right for a hero animation and wrong when your clock is being driven by real user input.

## Layer 3 — make ScrollTrigger cheap

ScrollTrigger is not the expensive part. What is expensive is what you ask it to do sixty times a second.

```ts
const tl = gsap.timeline({
  scrollTrigger: {
    trigger: ".showcase",
    start: "top top",
    end: "+=180%",
    // A number, not `true`, adds a little catch-up easing and removes
    // the harsh snap when the user stops mid-scroll.
    scrub: 0.6,
    pin: true,
    anticipatePin: 1,
    // Recalculate start/end when the viewport changes, so a rotated
    // phone does not leave a stale trigger range.
    invalidateOnRefresh: true,
  },
});

tl.to(".showcase__layer", { yPercent: -22, ease: "none" }, 0)
  .to(".showcase__glow", { opacity: 0.4, ease: "none" }, 0);
```

Three rules keep this cheap:

**Animate transform and opacity only.** `yPercent` and `opacity` stay on the compositor. `top`, `height`, `margin` and `filter` do not — every one of them re-runs layout or paint for the whole subtree.

**Use `ease: "none"` on scrubbed tweens.** Any ease other than linear applies a curve on top of a value the user is already controlling with their hand. It feels like the page is fighting them.

**Never read layout inside the loop.** Cache measurements once in `invalidateOnRefresh`, then write only.

And refresh after anything that changes document height:

```ts
// Webfonts and images both change layout after first paint.
document.fonts.ready.then(() => ScrollTrigger.refresh());
window.addEventListener("load", () => ScrollTrigger.refresh());
```

Skipping this is why pinned sections mysteriously overlap on the first visit and work fine on reload.

## Where the 16.7ms actually goes

On a 60Hz display you have 16.67ms per frame, and you do not get all of it — the browser reserves time for its own compositing work.

| Stage | Budget | What blows it |
| --- | --- | --- |
| Browser overhead | ~4.0ms | Compositing large layers, too many promoted elements |
| Your JavaScript | ~4.0ms | Layout reads in the scroll handler, per-frame allocations |
| Style & layout | ~3.0ms | Animating `width`, `height`, `top`, `left` |
| Paint & composite | ~5.0ms | Large blurs, `box-shadow` on scrolling elements, DPR above 2 |

The practical takeaway is the last row. A `filter: blur(40px)` on a full-width element moving every frame will cost more than everything else combined.

## Layer 3b — Three.js that behaves

A WebGL canvas does not have to redraw on every frame. If the scene only changes when scroll progress changes, render on demand and the GPU spends most of the scroll idle.

```ts
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: window.devicePixelRatio < 2,
  powerPreference: "high-performance",
});

// Clamping DPR is the single biggest win on mobile. A 3x screen renders
// 9x the pixels for a difference almost nobody can see.
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(width, height, false);

let dirty = true;
const markDirty = () => { dirty = true; };

lenis.on("scroll", markDirty);

gsap.ticker.add(() => {
  if (!dirty) return;
  dirty = false;
  uniforms.uProgress.value = lenis.progress;
  renderer.render(scene, camera);
});
```

Four more things that matter in production:

**Resize with a `ResizeObserver`, not `window.resize`.** Container-driven layouts change without a window event.

**Dispose explicitly.** Geometries, materials and textures live on the GPU and are not garbage collected. In a client-rendered router you will leak an entire scene per navigation otherwise.

```ts
return () => {
  lenis.destroy();
  ScrollTrigger.getAll().forEach((t) => t.kill());
  geometry.dispose();
  material.dispose();
  texture?.dispose();
  renderer.dispose();
};
```

**Set `frustumCulled` and real bounding spheres** on particle systems, so off-screen chunks are skipped.

**`antialias` only below DPR 2.** Above that, the pixel density is already doing the antialiasing and MSAA is pure waste.

## Accessibility is not optional here

Hijacked scroll is one of the fastest ways to make a site unusable. Two obligations:

```ts
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

if (reduce.matches) {
  lenis.destroy();
  // Native scroll returns, animations resolve to their end state.
} else {
  enableSmoothScroll();
}

reduce.addEventListener("change", (e) => (e.matches ? disable() : enable()));
```

Beyond reduced motion: keyboard scrolling must still work (test Tab into an off-screen element and watch for the browser's focus scroll fighting your transform), screen readers should never be paused by a loading curtain, and every part of the page must be reachable without the animation ever firing.

## Measuring instead of guessing

The built-in DevTools FPS meter is a start, but it hides *why* a frame was slow. What actually helps:

- **Performance panel with 4x CPU throttle.** Look for long tasks inside the scroll handler and any purple layout bar appearing during scroll — layout during scroll always means something is reading geometry.
- **`PerformanceObserver` for `longtask`.** Ship it to production and you get real user data instead of your laptop's best case.
- **Interaction to Next Paint (INP)** in the Chrome UX Report. This is the Core Web Vital that scroll-heavy pages fail, and it is the one Google actually measures.
- **Layers panel.** If the layer count climbs every time you scroll, you are leaking promoted elements.

## The mistakes I keep making

- Running Lenis and GSAP on separate rAF loops.
- Reading `offsetTop` or `getBoundingClientRect()` inside a scroll callback.
- Pinning without `anticipatePin`, then wondering why the first frame jumps.
- Forgetting `ScrollTrigger.refresh()` after fonts and images settle.
- Leaving `will-change: transform` on permanently — it pins a GPU layer for every element forever.
- Not destroying the instance on route change, so two Lenis loops fight over the wheel.
- Smoothing touch input because it looked good on a desktop emulator.

## Wrapping up

Smooth scroll is an architecture problem, not a plugin problem. One source of truth for position, one rAF loop, transform-only animation, and a renderer that draws only when something moved. Get those four right and the frame budget stops being a constraint you fight and becomes one you simply stay inside.

The version of this pipeline running on the home page of this site is the same one described above — scroll it, open DevTools, and check the frame timing. If it holds 60fps on your machine and not on mine, I want to know about it.
