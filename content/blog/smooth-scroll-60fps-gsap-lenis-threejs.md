---
title: "Smooth Scroll at 60fps with GSAP, Lenis and Three.js"
slug: "smooth-scroll-60fps-gsap-lenis-threejs"
description: "How to build buttery smooth scroll: Lenis for inertia, GSAP ScrollTrigger for choreography, and a Three.js layer that never drops a frame."
excerpt: "Three layers, one rAF loop, a 16.7ms budget. The exact wiring I use to keep scroll-driven WebGL at a locked 60fps."
date: "2026-09-08"
updated: "2026-12-13T22:54:00Z"
category: "Performance"
tags: ["Performance", "GSAP", "Lenis", "Three.js", "Next.js"]
featured: false
cover: scroll
alt: "A ribbon of green light winding around a black glass sphere"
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

**The short version:** let Lenis own the scroll position, drive it from GSAP's ticker instead of its own rAF, feed every scroll update into `ScrollTrigger.update`, and render WebGL only when the scroll progress actually changed. Measure the cost of each stage to see whether the scene can hold 60fps on your device.

<figure class="diagram-figure">
  <ol class="scroll-flow">
    <li><strong>Input</strong>Wheel, keyboard or touch</li>
    <li><strong>Lenis</strong>Compute the scroll position for this frame</li>
    <li><strong>GSAP ScrollTrigger</strong>Map the position to animation progress</li>
    <li><strong>Three.js</strong>Redraw if the scene changed</li>
  </ol>
  <figcaption>One tick starts a frame. Each stage uses the same clock, from input to rendering.</figcaption>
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

For practice, record the animation on the [home page](/en/) in the Performance panel. Zoom in on the longest frame. Did the browser spend more time running JavaScript or painting pixels?
