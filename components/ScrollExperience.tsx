"use client";

import { useEffect, useId, useRef } from "react";
import { LanguageLink } from "./LanguageLink";
import { preload } from "react-dom";
import eclipse from "./intro/eclipse.webp";
import tunnel from "./intro/tunnel.webp";
import sunrise from "./intro/sunrise.webp";

// The three lockups have a fixed cap height and optical kerning, so the
// size and the arrival of web fonts can't move the vanishing point.
const letters = {
  C: [104, "M104 39H76C74 28 65 22 53 22C37 22 28 33 28 50C28 67 37 78 53 78C65 78 74 72 76 61H104C101 87 81 102 53 102C21 102 0 81 0 50C0 19 21 -2 53 -2C81 -2 101 13 104 39Z"],
  R: [96, "M0 0H55C80 0 94 13 94 35C94 50 87 60 74 66L98 100H65L45 70H27V100H0ZM27 23V48H53C62 48 66 44 66 35C66 27 61 23 53 23Z"],
  E: [84, "M0 0H83V23H27V39H78V60H27V77H84V100H0Z"],
  A: [111, "M0 100L40 0H71L111 100H82L76 83H34L28 100ZM42 62H68L55 26Z"],
  T: [94, "M0 0H94V24H61V100H33V24H0Z"],
  I: [28, "M0 0H28V100H0Z"],
  V: [108, "M0 0H30L54 69L78 0H108L70 100H38Z"],
  Y: [108, "M0 0H32L54 37L77 0H108L68 62V100H40V62Z"],
  B: [96, "M0 0H57C80 0 92 10 92 26C92 37 86 44 78 48C90 51 96 60 96 72C96 89 83 100 59 100H0ZM27 21V40H54C61 40 65 36 65 30C65 24 61 21 54 21ZM27 59V79H56C64 79 68 75 68 69C68 62 63 59 56 59Z"],
  O: [109, "M0 50C0 19 22 -2 54 -2C87 -2 109 19 109 50C109 81 87 102 54 102C22 102 0 81 0 50ZM28 50C28 67 38 78 54 78C70 78 81 67 81 50C81 33 70 22 54 22C38 22 28 33 28 50Z"],
  N: [101, "M0 0H26L74 57V0H101V100H75L27 43V100H0Z"],
  D: [102, "M0 0H48C82 0 102 19 102 50C102 81 82 100 48 100H0ZM28 24V76H47C65 76 74 67 74 50C74 33 65 24 47 24Z"],
  W: [150, "M0 0H29L45 62L63 0H87L105 62L121 0H150L120 100H92L75 42L58 100H30Z"],
  L: [80, "M0 0H28V76H80V100H0Z"],
} as const;

const spacing: Record<string, number> = {
  CR: 5, RE: 6, EA: 4, AT: -14, TI: 5, IV: 4, VI: 4, TY: 4,
  BE: 6, EY: 3, YO: -6, ON: 6, ND: 7, WO: -1, OR: 6, RL: 5, LD: 5,
};

function compose(word: string) {
  let width = 0;
  const paths = Array.from(word, (letter, i) => {
    const [advance, d] = letters[letter as keyof typeof letters];
    const x = width;
    width += advance + (spacing[word.slice(i, i + 2)] ?? 0);
    return { d, x, center: x + advance / 2 };
  });
  return { word, width, paths };
}
const titles = ["CREATIVITY", "BEYOND", "WORLD"].map(compose);

const intro = {
  fa: {
    chapters: ["خلاقیتی", "فراتر", "از این جهان"],
    next: ["بخش بعدی، فراتر", "بخش بعدی، از این جهان", "ورود به سایت"],
    scroll: "اسکرول کنید", pause: "توقف", play: "پخش",
    resumeMotion: "ادامهٔ حرکت", pauseMotion: "توقف حرکت",
  },
  en: {
    chapters: ["Creativity", "Beyond", "The world"],
    next: ["Continue to Beyond", "Continue to The World", "Enter portfolio"],
    scroll: "Scroll to explore", pause: "Pause", play: "Play",
    resumeMotion: "Resume motion", pauseMotion: "Pause motion",
  },
};

const TAU = Math.PI * 2;
const { abs, sin, cos, sqrt, exp, pow, max, min, log } = Math;
const clamp = (x: number) => min(1, max(0, x));
function ease(a: number, b: number, x: number) {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}

function randomStream(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

// Match the world-space units used by scripts/render-intro.mjs. Decoding
// a plate paints the same field at any aspect ratio, without a draft pass.
const scenes = [
  { source: eclipse.src, unit: 344 },
  { source: tunnel.src, unit: 640 },
  { source: sunrise.src, unit: 1200 },
];

type Plate = ImageBitmap | HTMLImageElement;
type Plates = (Plate | undefined)[];

// Decode directly to the surface the canvas will draw. This avoids a second
// synchronous image decode on the first scroll into Beyond or The World.
async function decodePlate(index: number, signal: AbortSignal): Promise<Plate> {
  const url = scenes[index].source;
  if (typeof createImageBitmap === "function") {
    const response = await fetch(url, { signal, priority: index === 0 ? "high" : "low" });
    if (!response.ok) throw new Error("Missing intro plate");
    return createImageBitmap(await response.blob());
  }
  const image = new Image();
  image.src = url;
  await image.decode();
  return image;
}

function loadPlates(signal: AbortSignal, onChange: (index: number) => void) {
  const plates: Plates = [];
  const requested = new Set<number>();
  function request(index: number) {
    if (signal.aborted || requested.has(index)) return;
    requested.add(index);
    decodePlate(index, signal).then(plate => {
      if (signal.aborted) {
        if ("close" in plate) plate.close();
        return;
      }
      plates[index] = plate;
      onChange(index);
    }, () => {
      // A missing plate leaves the matching CSS sky and all controls intact.
      if (!signal.aborted) onChange(index);
    });
  }
  signal.addEventListener("abort", () => {
    for (const plate of plates) {
      if (plate && "close" in plate) plate.close();
    }
    plates.length = 0;
  }, { once: true });
  return { plates, request };
}

function starSprite() {
  const star = document.createElement("canvas");
  star.width = star.height = 96;
  const g = star.getContext("2d");
  if (!g) return star;
  const halo = g.createRadialGradient(48, 48, 0, 48, 48, 48);
  halo.addColorStop(0, "#ffffff");
  halo.addColorStop(0.045, "#defffb");
  halo.addColorStop(0.12, "#81ffdfa6");
  halo.addColorStop(0.34, "#42ffbf31");
  halo.addColorStop(1, "#0b937000");
  g.fillStyle = halo;
  g.fillRect(0, 0, 96, 96);
  g.fillStyle = "#ecfffafb";
  g.translate(48, 48);
  for (let i=0; i<4; i++) {
    g.rotate(Math.PI/2);
    g.beginPath();
    g.moveTo(-1.6, 0);
    g.lineTo(0, i%2 ? 40 : 23);
    g.lineTo(1.6, 0);
    g.fill();
  }
  return star;
}

// Perspective stars, tangential particles and the sun are drawn separately
// from the background. Depth and scroll velocity both affect the trails.
function makeSky(g: CanvasRenderingContext2D) {
  const random = randomStream(415);
  const sprite = starSprite();
  const stars = Array.from({ length: 1550 }, () => ({
    angle: TAU * random(), z: random(), light: random(), phase: random() * TAU,
  }));
  function shine(x: number, y: number, size: number, amount: number) {
    g.globalAlpha = clamp(amount);
    g.drawImage(sprite, x - size/2, y - size/2, size, size);
  }

  return function paint(
    plates: Plates, w: number, h: number, t: number, p: number,
    travel: number, speed: number, mx: number, my: number, still: boolean,
  ) {
    const first = 1 - ease(0.30, 0.71, p);
    const third = ease(1.32, 1.75, p);
    const warp = 1 - first - third;
    const midX = w/2, midY = h/2;
    const size = min(w,h);
    const zoom = 1 + ease(0.10, 0.76, p) ** 2 * 3.2;
    const drift = still ? 0 : 1;
    const tilt = drift * (sin(t*0.21) * 0.018 + my*0.024);
    const dx = mx * size * 0.024;
    const dy = my * size * 0.017;
    const radius = min(h*0.26,w*0.345);
    const enter = (1-third)*0.22*drift;
    const globe = min(h, w*1.48);
    const endScale = 1.06 + (p-2)*0.12*drift + enter*2;
    const horizon = midY + globe*0.075*endScale + dy + enter*h;
    g.clearRect(0, 0, w, h);

    function layer(index: number, opacity: number, scale: number, angle: number, shiftY = 0) {
      const plate = plates[index];
      if (!plate || opacity < 0.002) return;
      g.save();
      g.globalAlpha = opacity;
      g.translate(midX + dx, midY + dy + shiftY);
      g.rotate(angle);
      g.scale(scale, scale);
      const unit = index === 0 ? radius : index === 1 ? min(h*.58, w*.74) : globe;
      const factor = max(unit / scenes[index].unit, w / plate.width, h / plate.height);
      const dw = plate.width * factor, dh = plate.height * factor;
      g.drawImage(plate, -dw/2, -dh/2, dw, dh);
      g.restore();
    }

    const overscan = 1.07 + abs(tilt)*max(w/h,h/w);
    const discScale = still ? 1 : overscan * zoom;
    const tunnelScale = still ? 1 : 1.09 + abs(tilt)*max(w/h,h/w)
      + 0.55*(1-warp) + ease(1.1, 1.72, p)*1.25;
    layer(0, first, discScale, tilt);
    layer(1, warp, tunnelScale, -tilt);
    layer(2, third, endScale, 0, enter*h);

    g.save();
    g.globalCompositeOperation = "lighter";
    g.fillStyle = "#e2fffd";
    g.strokeStyle = "#abfff3";
    const count = w < 600 ? 850 : stars.length;
    const flight = (p * 0.46 + travel) * drift;
    const stretch = drift * min(0.26, abs(speed)*0.042 + warp*0.054);
    const maxR = sqrt(w*w + h*h)*0.53;
    for (let i=0; i<count; i++) {
      const s = stars[i];
      const z = (s.z + flight + 1) % 1;
      const r = 0.055 + 1.08*z*z;
      const a = s.angle + 0.19*p*drift + warp*(0.6 - 0.33*log(r));
      const x = cos(a)*r*maxR, y = sin(a)*r*maxR;
      const px = midX + x + dx*(1+z*2);
      const py = midY + y + dy*(1+z*2);
      if (px<0 || px>w || py<0 || py>h) continue;
      const lens = ease(0.95, 1.25, r*maxR/(radius*discScale));
      const earth = (px-midX-dx) / (1.46 * globe * endScale);
      const limb = horizon + 1.46 * globe * endScale * (1-sqrt(max(0, 1-earth*earth)));
      const visible = (1-first + first*lens) * (1-third*ease(limb-10,limb,py));
      if (visible < 0.01) continue;
      const shineAt = 0.68 + 0.32*cos(s.phase + t*(0.8+s.light));
      const alpha = visible * shineAt * (0.15+0.84*s.light) * ease(0.02,0.44,z) * ease(1,0.94,z);
      const width = 0.53 + pow(s.light,4)*1.16;
      if (stretch > 0.005 && s.light > 0.24) {
        const span = stretch * (0.15 + s.light*s.light);
        g.globalAlpha = clamp(alpha*0.82);
        g.lineWidth = width*0.74;
        g.beginPath();
        g.moveTo(px,py);
        g.lineTo(px - (x + warp*y*0.41)*span, py - (y - warp*x*0.41)*span);
        g.stroke();
      } else {
        g.globalAlpha = clamp(alpha);
        g.fillRect(px,py,width,width);
      }
      if (s.light>0.981) shine(px,py,12+19*z,alpha*0.86);
    }

    // Particles follow projected elliptical orbits. Occlude the far half.
    if (first > 0) {
      g.save();
      g.translate(midX+dx, midY+dy);
      g.rotate(tilt - Math.PI*0.1);
      const unit = radius * discScale;
      for (let i=0; i<count/2; i++) {
        const s = stars[i];
        const radius3D = 1.03 + 3.52*s.z*s.z;
        const a = s.angle + (t*0.19+p*2.7)*drift / pow(radius3D,1.5);
        const x = cos(a)*radius3D;
        const y = 0.085 + 0.13*sin(a)*radius3D + sin(s.phase)*0.105;
        if (abs(x) < 1.02) continue;
        const b = first*(0.35+0.4*sin(s.phase+t))*s.light;
        g.globalAlpha = clamp(b);
        g.fillRect(x*unit,y*unit,0.55+s.light*1.2,0.8);
        if (s.light>0.974) shine(x*unit,y*unit,20,b);
      }
      shine(-unit*1.14, unit*0.12, size*0.127, first*(0.8+0.2*sin(t)));
      shine(unit*1.84, unit*0.166, size*0.215, first*(0.8+0.2*cos(t)));
      g.restore();
    }
    if (third > 0) shine(midX+dx,horizon,size*0.29,third*(0.6+0.12*sin(t)));
    if (!still && (mx || my)) shine(midX*(1+mx), midY*(1+my), 28, 0.86);
    g.restore();
  };
}

function setupScene(root: HTMLElement, copy: typeof intro.fa, go: (index: number) => void) {
  const view = root.querySelector<HTMLElement>(".se-screen")!;
  const canvas = view.querySelector("canvas")!;
  const ctx = canvas.getContext("2d");
  const paint = ctx && makeSky(ctx);
  const labels = Array.from(view.querySelectorAll<HTMLElement>(".se-title"));
  const glyphs = labels.map(label => Array.from(label.querySelectorAll("path")));
  const lifted = new Set<SVGPathElement>();
  const stops = Array.from(view.querySelectorAll<HTMLButtonElement>(".se-chapter"));
  const next = view.querySelector<HTMLButtonElement>(".se-next")!;
  const cue = next.querySelector("span")!;
  const toggle = view.querySelector<HTMLButtonElement>(".se-motion")!;
  const media = matchMedia("(prefers-reduced-motion: reduce)");
  const events = new AbortController();
  const { signal } = events;
  let still = media.matches;
  let width = 0, height = 0;
  let progress = 0, target = 0, active = -1;
  let frame = 0, last = 0, time = 0, travel = 0;
  let px = 0, py = 0, mx = 0, my = 0;
  let visible = true, dirty = true;
  let spans: number[] = [];
  let released = false;
  // The dev server can revalidate a cached URL. Remember only a successful
  // draw in this tab. The marker never substitutes for decoding the image.
  const visitKey = "tz-intro-plate";
  let returning = false;
  try { returning = sessionStorage.getItem(visitKey) === eclipse.src; } catch { /* storage disabled */ }
  let waiting = 0, deadline = 0;
  const backdrop = loadPlates(signal, index => {
    if (index === 0) {
      if (!backdrop.plates[0]) release(false);
      // Subsequent chapters never stand between the user and Creativity.
      backdrop.request(1);
      backdrop.request(2);
    }
    dirty = true;
    schedule();
  });

  function release(ready: boolean) {
    if (released || signal.aborted) return;
    released = true;
    clearTimeout(waiting);
    clearTimeout(deadline);
    if (ready) {
      try { sessionStorage.setItem(visitKey, eclipse.src); } catch { /* storage disabled */ }
    }
    if (!still && target === 0) root.dataset.enter = "true";
    const source = new URL(eclipse.src, location.href).href;
    const timing = performance.getEntriesByName(source)[0] as PerformanceResourceTiming | undefined;
    // Only a real first download or a visible wait merits the orbital flourish.
    if (ready && !still && target === 0 && (root.dataset.loading || (!returning && timing && timing.transferSize > 0))) {
      root.dataset.arrival = "true";
    }
    delete root.dataset.loading;
    root.dataset.scene = ready ? "ready" : "fallback";
  }


  function schedule() {
    if (!frame && !signal.aborted && visible && !document.hidden) {
      frame = requestAnimationFrame(draw);
    }
  }

  function updateTitles(p: number) {
    const current = min(2, Math.round(p));
    if (active !== current) {
      active = current;
      stops.forEach((button, i) => button.setAttribute("aria-current", String(i === active)));
      cue.textContent = current === 2 ? copy.next[2] : copy.scroll;
      next.setAttribute("aria-label", copy.next[current]);
      root.dataset.chapter = String(current);
    }

    labels.forEach((label, index) => {
      const delta = p - index;
      const incoming = delta < 0;
      const distance = abs(delta);
      const alpha = still ? Number(index === current) : 1 - ease(0.25,0.60,distance);
      label.style.opacity = String(alpha);
      if (!alpha) return;
      const flight = still ? 0 : ease(0.13,0.67,distance);
      const scale = incoming ? 1-flight*.42 : 1+flight*(index === 1 ? 1.42 : .75);
      label.style.transform = "translate(-50%, -50%) scale(" + scale + ")";
      const shape = titles[index];
      // Scroll moves a single composited word. Individual paths only need
      // work when the pointer actually passes over a letter.
      if (!lifted.size && !mx && !my) return;
      const span = spans[index];
      glyphs[index].forEach((glyph, i) => {
        const pos = shape.paths[i].center / shape.width * 2 - 1;
        const projected = pos * span;
        const y = index === 2 ? -0.24 : 0;
        const lift = still || (abs(mx) + abs(my) < 0.001) ? 0 : exp(-19*((mx-projected)**2 + (my-y)**2));
        if (lift < .005) {
          if (lifted.delete(glyph)) glyph.setAttribute("transform", "translate(" + shape.paths[i].x + " 0)");
          return;
        }
        lifted.add(glyph);
        glyph.setAttribute("transform", "translate(" + shape.paths[i].x +
          " " + (-lift*6.5).toFixed(2) + ") rotate(" + ((mx-projected)*lift*8).toFixed(2) + " 42 50)");
      });
    });
  }

  function draw(now: number) {
    frame = 0;
    if (!width || !height || !visible || document.hidden) return;
    const dt = last ? min(0.05, (now-last)/1000) : 1/60;
    last = now;
    const old = progress;
    const blend = still ? 1 : 1 - exp(-dt*18);
    progress += (target-progress)*blend;
    if (abs(target-progress) < 0.00025) progress = target;
    mx += (px-mx)*blend;
    my += (py-my)*blend;
    const speed = (progress-old) / max(dt,0.001);
    if (!still) {
      time += dt;
      travel += dt * (0.012 + 0.115 * ease(0.56,0,abs(progress-1)));
    }
    const titlesChanged = dirty || progress !== old || abs(px-mx)+abs(py-my)>0.0002;
    if (titlesChanged) {
      updateTitles(progress);
      dirty = false;
    }
    const plates = backdrop.plates;
    if (paint && plates[active]) {
      paint(plates, width, height, time, progress, travel, speed, mx, my, still);
      if (!canvas.classList.contains("se-ready")) canvas.classList.add("se-ready");
      if (!released) release(true);
    } else if (canvas.classList.contains("se-ready")) {
      canvas.classList.remove("se-ready");
    }
    if ((!still && paint && plates[active]) || progress !== target) schedule();
  }

  function resize() {
    const w = view.clientWidth, h = view.clientHeight;
    if (!w || !h || (w === width && h === height)) return;
    width = w;
    height = h;
    spans = labels.map(label => label.clientWidth / width);
    const ratio = min(devicePixelRatio || 1, 2, sqrt(2400000/(w*h)));
    canvas.width = Math.round(w*ratio);
    canvas.height = Math.round(h*ratio);
    ctx?.setTransform(ratio,0,0,ratio,0,0);
    dirty = true;
    schedule();
  }

  function setMotion(paused: boolean) {
    still = paused;
    if (paused) {
      delete root.dataset.arrival;
      delete root.dataset.enter;
    }
    root.dataset.still = String(still);
    toggle.setAttribute("aria-label", still ? copy.resumeMotion : copy.pauseMotion);
    toggle.querySelector("span")!.textContent = still ? copy.play : copy.pause;
    px = py = mx = my = 0;
    dirty = true;
    schedule();
  }

  function resetPointer() {
    px = py = 0;
    dirty = true;
    schedule();
  }
  view.addEventListener("pointermove", e => {
    if (still || e.pointerType === "touch") return;
    px = e.clientX/width * 2 - 1;
    const top = target === 2.15 ? view.getBoundingClientRect().top : 0;
    py = (e.clientY - top)/height * 2 - 1;
    dirty = true;
    schedule();
  }, { passive: true, signal });
  view.addEventListener("pointerleave", resetPointer, { signal });
  view.addEventListener("animationend", e => {
    if (e.animationName === "se-focus") {
      delete root.dataset.enter;
      delete root.dataset.arrival;
    }
  }, { signal });
  stops.forEach((button, index) => button.addEventListener("click", () => go(index), { signal }));
  next.addEventListener("click", () => go(active+1), { signal });
  toggle.addEventListener("click", () => setMotion(!still), { signal });
  media.addEventListener("change", () => setMotion(media.matches), { signal });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      cancelAnimationFrame(frame);
      frame = 0;
    } else {
      last = 0;
      schedule();
    }
  }, { signal });
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) schedule();
  });
  const sizing = new ResizeObserver(resize);
  visibility.observe(view);
  sizing.observe(view);
  root.dataset.live = "true";
  if (paint) {
    // Suppress a spinner for quick decodes. Neither timer delays a ready frame.
    waiting = window.setTimeout(() => { root.dataset.loading = "true"; }, returning ? 350 : 140);
    deadline = window.setTimeout(() => release(false), 1700);
    // Do not consume the preload in a mount that React immediately discards.
    queueMicrotask(() => backdrop.request(0));
  } else {
    release(false);
  }
  setMotion(still);
  resize();

  return {
    seek(position: number, instant = false) {
      target = min(2.15, max(0,position));
      if (instant) progress = target;
      if (target > .03) {
        if (!released) release(false);
        if (root.dataset.enter) delete root.dataset.enter;
        if (root.dataset.arrival) delete root.dataset.arrival;
        if (paint) {
          backdrop.request(1);
          if (target > .75) backdrop.request(2);
        }
      }
      dirty = true;
      schedule();
    },
    get paused() { return still; },
    destroy() {
      events.abort();
      visibility.disconnect();
      sizing.disconnect();
      cancelAnimationFrame(frame);
      clearTimeout(waiting);
      clearTimeout(deadline);
      delete root.dataset.loading;
      delete root.dataset.scene;
      delete root.dataset.enter;
      delete root.dataset.arrival;
      canvas.width = canvas.height = 0;
      canvas.classList.remove("se-ready");
      delete root.dataset.live;
    },
  };
}

// Keep the original one-way handoff. Removing the spent scroll distance
// puts #top at document zero, including for the footer's gateTop() fallback.
// This needs no wheel interception, focus trap or permanent scroll listener.
function mountIntro(root: HTMLElement, copy: typeof intro.fa) {
  const view = root.querySelector<HTMLElement>(".se-screen")!;
  const destination = document.getElementById("top") ??
    document.querySelector<HTMLElement>(".digital-entity");
  const events = new AbortController();
  const { signal } = events;
  const anchor = location.hash && document.getElementById(location.hash.slice(1));
  if (anchor && !root.contains(anchor)) {
    root.hidden = true;
    anchor.scrollIntoView({ behavior: "instant" });
    return () => { root.hidden = false; };
  }
  const previous = history.scrollRestoration;
  if (!location.hash) history.scrollRestoration = "manual";
  root.hidden = false;
  const scene = setupScene(root, copy, go);
  let closed = false;
  let start = 0, distance = 1, end = 0;
  const measure = new ResizeObserver(measureRange);

  function finish(skipAhead: boolean) {
    if (!destination || closed) return;
    closed = true;
    const before = destination.getBoundingClientRect().top;
    const transferFocus = skipAhead || root.contains(document.activeElement);
    events.abort();
    measure.disconnect();
    root.hidden = true;
    scene.destroy();
    const after = destination.getBoundingClientRect().top;
    window.scrollBy({ top: after - (skipAhead ? 0 : before), behavior: "instant" });
    if (transferFocus) {
      const firstLink = destination.querySelector<HTMLElement>("a[href],button");
      firstLink?.focus({ preventScroll: true });
    }
  }

  // Do the layout reads on resize, never on the continuous scroll path.
  function measureRange() {
    if (closed) return;
    start = scrollY + root.getBoundingClientRect().top;
    end = start + root.offsetHeight;
    distance = max(1, root.offsetHeight - view.offsetHeight);
    sync(true);
  }
  function sync(snap = false) {
    if (closed) return;
    const y = scrollY;
    if (destination && y >= end - .5) {
      finish(false);
      return;
    }
    scene.seek((y - start) / distance * 2.15, snap);
  }
  function go(chapter: number) {
    if (chapter > 2 && destination && scene.paused) {
      finish(true);
      return;
    }
    window.scrollTo({
      top: chapter > 2 && destination ? end : start + (chapter % 3) * distance / 2.15,
      behavior: scene.paused ? "instant" : "smooth",
    });
  }

  window.addEventListener("scroll", () => sync(), { passive: true, signal });
  window.addEventListener("pageshow", () => sync(true), { signal });
  measure.observe(root);
  measure.observe(view);
  measureRange();
  return () => {
    events.abort();
    measure.disconnect();
    history.scrollRestoration = previous;
    if (!closed) scene.destroy();
    root.hidden = false;
  };
}

export default function ScrollExperience({ fa }: { fa: boolean }) {
  const copy = fa ? intro.fa : intro.en;
  const root = useRef<HTMLElement>(null);
  const ink = useId();
  preload(eclipse.src, { as: "fetch", crossOrigin: "anonymous", fetchPriority: "high" });
  useEffect(() => {
    if (root.current) return mountIntro(root.current, copy);
  }, [copy]);

  return (
    <section className="scroll-experience" ref={root} aria-label={fa ? "معرفی" : "Portfolio introduction"}>
      <div className="se-screen">
        <div className="se-art" aria-hidden="true">
          <canvas />
        </div>

        <div className="se-beacon" aria-hidden="true">
          <div className="se-track"><i /></div>
          <svg viewBox="0 0 60 32" fill="currentColor">
            <path d="M1 3h25v6h-9v20h-7V9H1zM29 3h23v5L37.5 23H52v6H28v-5L42.5 9H29z" />
            <path d="M54 23h6v6h-6z" fill="var(--se-mint)" />
          </svg>
        </div>

        <div className="se-head">
          <div className="se-brand">
            <svg viewBox="0 0 60 32" width="44" height="24" fill="currentColor" aria-hidden="true">
              <path d="M1 3h25v6h-9v20h-7V9H1zM29 3h23v5L37.5 23H52v6H28v-5L42.5 9H29z" />
              <path d="M54 23h6v6h-6z" fill="var(--se-mint)" />
            </svg>
            <span>{fa ? "طاها زلفی" : "Taha Zolfi"}</span>
          </div>
          <LanguageLink fa={fa} />
        </div>

        <div className="se-caption" role="img" aria-label={copy.chapters.join(" ")}>
          {fa ? (
            <>
              <span className="se-title" aria-hidden="true">خلاقیتی</span>
              <span className="se-title" aria-hidden="true">فراتر</span>
              <span className="se-title" aria-hidden="true"><small>از این</small>جهان</span>
            </>
          ) : titles.map(({ word, width, paths }, index) => (
            <span className="se-title" key={word} aria-hidden="true">
              {index === 2 && <span className="se-the">The</span>}
              <svg viewBox={`0 -2 ${width} 104`} fillRule="evenodd" preserveAspectRatio="none">
                <defs>
                  <linearGradient id={ink + index} x1="0" x2="0" y1="0" y2="1">
                    <stop stopColor="#ffffff" />
                    <stop offset=".52" stopColor="#f4fcfa" />
                    <stop offset="1" stopColor="#c1dad6" />
                  </linearGradient>
                </defs>
                {paths.map(({ x, d }, i) => (
                  <path key={i} d={d} transform={`translate(${x} 0)`} fill={`url(#${ink + index})`} />
                ))}
              </svg>
            </span>
          ))}
        </div>

        <div className="se-foot">
          <nav className="se-chapters" aria-label={fa ? "بخش‌های مقدمه" : "Intro chapters"}>
            {copy.chapters.map((name, i) => (
              <button type="button" className="se-chapter" key={name}
                aria-label={name} aria-current={i === 0}>
                0{i + 1}
              </button>
            ))}
          </nav>
          <button type="button" className="se-next" aria-label={copy.next[0]}>
            <span>{copy.scroll}</span><i aria-hidden="true" />
          </button>
          <button type="button" className="se-motion" aria-label={copy.pauseMotion}>
            <span>{copy.pause}</span><i aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
