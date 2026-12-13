---
title: "اسکرول روان با نرخ ۶۰ فریم در ثانیه با GSAP، Lenis و Three.js"
slug: "smooth-scroll-60fps-gsap-lenis-threejs"
description: "چطور حرکت صفحه را با Lenis نرم کنیم، انیمیشن‌ها را با GSAP هماهنگ کنیم و هزینهٔ رندر Three.js را پایین نگه داریم؟"
excerpt: "برای هر فریم فقط ۱۶٫۷ میلی‌ثانیه فرصت داریم. در این مقاله نشان می‌دهم چطور اسکرول، انیمیشن و رندر WebGL را با یک حلقه هماهنگ می‌کنم."
date: "2026-09-08"
updated: "2026-09-08"
category: "کارایی وب"
tags: ["Performance", "GSAP", "Lenis", "Three.js", "Next.js"]
featured: true
draft: false
faq:
  - q: "آیا اسکرول نرم به سئو یا شاخص‌های حیاتی وب آسیب می‌زند؟"
    a: "اگر بد پیاده شود، بله. محتوای DOM همچنان برای موتور جست‌وجو در دسترس است. خطر اصلی، تأخیر در پاسخ‌گویی و جابه‌جایی چیدمان است. زمان پردازش رویداد اسکرول را زیر ۴ میلی‌ثانیه نگه دارید، چیدمان را حین حرکت تغییر ندهید و جای عناصر متحرک را از قبل مشخص کنید."
  - q: "چه زمانی از Lenis و چه زمانی از CSS استفاده کنیم؟"
    a: "ویژگی scroll-behavior در CSS برای رفتن به لینک‌های داخلی و اسکرول برنامه‌ریزی‌شده کافی است. Lenis ورودی چرخ ماوس را به موقعیت پیوسته تبدیل می‌کند. وقتی انیمیشنی به اسکرول وابسته نیست نیازی به Lenis ندارید."
  - q: "روی دستگاه لمسی هم اسکرول نرم را فعال کنیم؟"
    a: "خیر. اندروید و iOS خودشان حرکت اینرسی را با شتاب سخت‌افزاری انجام می‌دهند. بازسازی آن با جاوااسکریپت بین حرکت انگشت و محتوا تأخیر می‌اندازد. فقط ورودی چرخ ماوس را نرم کنید."
  - q: "چطور جلوی پرش هنگام ثابت کردن یک بخش را بگیرم؟"
    a: "ثابت کردن بخش، یک عنصر فاصله‌گذار به صفحه اضافه می‌کند و چیدمان تغییر می‌کند. با مقدار ۱ برای anticipatePin به ScrollTrigger فرصت آماده‌سازی بدهید. ارتفاع بخش را تعیین کنید و بعد از بارگیری فونت‌ها و تصاویر، ScrollTrigger.refresh() را صدا بزنید."
  - q: "این روش با App Router در Next.js سازگار است؟"
    a: "بله. نمونهٔ اسکرول را در یک کامپوننت کلاینت بسازید و هنگام خروج آن را از بین ببرید. بعضی کامپوننت‌ها هنگام تغییر مسیر باقی می‌مانند و اگر پاک‌سازی را فراموش کنید، دو نمونهٔ Lenis هم‌زمان ورودی ماوس را می‌گیرند."
---

برای اسکرول روان باید سه کار را هماهنگ کنیم. ابتدا ورودی را نرم می‌کنیم، بعد زمان‌بندی انیمیشن را به موقعیت صفحه وصل می‌کنیم و در پایان تصویر را می‌کشیم. اگر دو بخش با حلقه‌های جداگانه اجرا شوند، حرکت می‌لرزد. اینجا نشان می‌دهم چطور هر سه را در یک حلقهٔ `requestAnimationFrame` و در محدودهٔ ۱۶٫۷ میلی‌ثانیه اجرا می‌کنم.

**خلاصهٔ روش** این است که Lenis موقعیت اسکرول را تعیین کند، زمان را از تیکر GSAP بگیرد و با هر تغییر، `ScrollTrigger.update` را فراخوانی کند. WebGL هم فقط وقتی تصویر تازه می‌کشد که پیشرفت اسکرول تغییر کرده باشد. با این روش روی لپ‌تاپی پنج‌ساله هم به ۶۰ فریم در ثانیه رسیده‌ام.

<figure class="diagram-figure">
  <svg viewBox="0 0 900 372" role="img" aria-labelledby="pipe-title pipe-desc" class="diagram">
    <title id="pipe-title">چهار مرحلهٔ پردازش اسکرول</title>
    <desc id="pipe-desc">ورودی به Lenis می‌رسد و به یک موقعیت پیوسته تبدیل می‌شود. ScrollTrigger زمان‌بندی را تنظیم می‌کند و Three.js فقط هنگام تغییر موقعیت تصویر را می‌کشد.</desc>
    <defs>
      <linearGradient id="pipe-accent" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#2bff70" stop-opacity="0.85" />
        <stop offset="100%" stop-color="#2bff70" stop-opacity="0.08" />
      </linearGradient>
      <marker id="pipe-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 1 L 9 5 L 0 9 z" fill="#2bff70" fill-opacity="0.7" />
      </marker>
    </defs>
    <g font-family="var(--font-body)" direction="rtl" text-anchor="end">
      <rect x="40" y="18" width="470" height="58" rx="10" fill="#ffffff" fill-opacity="0.03" stroke="#eafff2" stroke-opacity="0.14" />
      <rect x="40" y="18" width="5" height="58" rx="2.5" fill="url(#pipe-accent)" />
      <text x="66" y="44" fill="#eafff2" font-size="15" letter-spacing="1.6">ورودی ماوس، صفحه‌کلید و لمس</text>
      <text x="66" y="64" fill="#eafff2" fill-opacity="0.5" font-size="11.5" letter-spacing="0.8">مقدار خام، وابسته به دستگاه</text>

      <line x1="275" y1="78" x2="275" y2="100" stroke="#2bff70" stroke-opacity="0.7" stroke-width="1.4" marker-end="url(#pipe-arrow)" />

      <rect x="40" y="102" width="470" height="58" rx="10" fill="#2bff70" fill-opacity="0.06" stroke="#2bff70" stroke-opacity="0.35" />
      <rect x="40" y="102" width="5" height="58" rx="2.5" fill="url(#pipe-accent)" />
      <text x="66" y="128" fill="#eafff2" font-size="15" letter-spacing="1.6">موقعیت مجازی با Lenis</text>
      <text x="66" y="148" fill="#eafff2" fill-opacity="0.5" font-size="11.5" letter-spacing="0.8">موقعیت پیوسته و مشترک</text>

      <line x1="275" y1="162" x2="275" y2="184" stroke="#2bff70" stroke-opacity="0.7" stroke-width="1.4" marker-end="url(#pipe-arrow)" />

      <rect x="40" y="186" width="470" height="58" rx="10" fill="#ffffff" fill-opacity="0.03" stroke="#eafff2" stroke-opacity="0.14" />
      <rect x="40" y="186" width="5" height="58" rx="2.5" fill="url(#pipe-accent)" />
      <text x="66" y="212" fill="#eafff2" font-size="15" letter-spacing="1.6">زمان‌بندی با GSAP ScrollTrigger</text>
      <text x="66" y="232" fill="#eafff2" fill-opacity="0.5" font-size="11.5" letter-spacing="0.8">نگاشت پیشرفت از صفر تا یک روی خط زمان</text>

      <line x1="275" y1="246" x2="275" y2="268" stroke="#2bff70" stroke-opacity="0.7" stroke-width="1.4" marker-end="url(#pipe-arrow)" />

      <rect x="40" y="270" width="470" height="58" rx="10" fill="#ffffff" fill-opacity="0.03" stroke="#eafff2" stroke-opacity="0.14" />
      <rect x="40" y="270" width="5" height="58" rx="2.5" fill="url(#pipe-accent)" />
      <text x="66" y="296" fill="#eafff2" font-size="15" letter-spacing="1.6">رسم با Three.js و DOM</text>
      <text x="66" y="316" fill="#eafff2" fill-opacity="0.5" font-size="11.5" letter-spacing="0.8">فقط هنگام تغییر پیشرفت</text>

      <text x="540" y="52" fill="#2bff70" fill-opacity="0.75" font-size="11" letter-spacing="1.2">یک حلقه</text>
      <text x="540" y="70" fill="#eafff2" fill-opacity="0.45" font-size="11" letter-spacing="0.6">اجرای فریم با gsap.ticker</text>
      <text x="540" y="136" fill="#2bff70" fill-opacity="0.75" font-size="11" letter-spacing="1.2">یک مقدار</text>
      <text x="540" y="154" fill="#eafff2" fill-opacity="0.45" font-size="11" letter-spacing="0.6">خواندن lenis.scroll</text>
      <text x="540" y="220" fill="#2bff70" fill-opacity="0.75" font-size="11" letter-spacing="1.2">یک به‌روزرسانی</text>
      <text x="540" y="238" fill="#eafff2" fill-opacity="0.45" font-size="11" letter-spacing="0.6">ScrollTrigger.update()</text>
      <text x="540" y="304" fill="#2bff70" fill-opacity="0.75" font-size="11" letter-spacing="1.2">یک بار رسم</text>
      <text x="540" y="322" fill="#eafff2" fill-opacity="0.45" font-size="11" letter-spacing="0.6">فقط در صورت تغییر</text>
    </g>
  </svg>
  <figcaption>یک حلقه، یک موقعیت، یک به‌روزرسانی و یک بار رسم. هر حلقهٔ اضافی می‌تواند باعث لرزش شود.</figcaption>
</figure>

## چرا حرکت عادی صفحه گاهی پله‌پله است؟

مرورگر می‌تواند اسکرول را روی رشتهٔ ترکیب تصویر و مستقل از جاوااسکریپت اجرا کند. به همین دلیل حرکت در یک سند ساده فوری است. اما هر چرخش ماوس مقدار مجزایی تولید می‌کند و صفحه با پرش‌های کوتاه جابه‌جا می‌شود. روی ترک‌پد هم سیستم‌عامل منحنی کاهش سرعت را تعیین می‌کند.

کتابخانه‌های اسکرول اینرسی ورودی ماوس را از یک منحنی عبور می‌دهند و موقعیتی پیوسته در اختیار انیمیشن قرار می‌دهند. در عوض بخشی از کار به رشتهٔ اصلی منتقل می‌شود و در هر فریم باید زمان آن را حساب کنیم.

اگر انیمیشن وابسته به اسکرول ندارید، کتابخانه‌ای اضافه نکنید. مرورگر همین کار را بدون تحمیل بار به رشتهٔ اصلی انجام می‌دهد.

## لایهٔ اول، تعیین موقعیت با Lenis

مقدار `lenis.scroll` از قبل نرم شده است. همهٔ بخش‌ها باید همین مقدار را بخوانند. خواندن `getBoundingClientRect()` در رویداد اسکرول ممکن است مرورگر را مجبور به محاسبهٔ هم‌زمان چیدمان کند و زمان فریم را بگیرد.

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

دو تنظیم از شکل منحنی مهم‌ترند. با `syncTouch: false` حرکت لمسی را به سیستم‌عامل می‌سپاریم. اگر `duration` از حدود ۱٫۳ ثانیه بیشتر شود، محتوا از حرکت کاربر عقب می‌افتد.

## لایهٔ دوم، یک حلقهٔ مشترک

یک اشتباه رایج این است که برای Lenis حلقهٔ `requestAnimationFrame(raf)` را اجرا کنیم و هم‌زمان ScrollTrigger از تیکر GSAP استفاده کند. این دو در لحظه‌های متفاوتی از فریم نمونه می‌گیرند و انیمیشن به اندازهٔ یک فریم می‌لرزد. این اختلاف کوچک هنگام اسکرول پیوسته به چشم می‌آید.

من زمان همهٔ بخش‌ها را از تیکر GSAP می‌گیرم.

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

در حالت پیش‌فرض، GSAP فاصله‌های زمانی بزرگ را محدود می‌کند. این رفتار برای انیمیشن شروع صفحه مفید است اما وقتی ورودی واقعی کاربر زمان را تعیین می‌کند، با `lagSmoothing(0)` آن را خاموش می‌کنم.

## لایهٔ سوم، کاهش هزینهٔ ScrollTrigger

هزینهٔ اصلی به کاری بستگی دارد که از ScrollTrigger می‌خواهیم در هر ثانیه شصت بار انجام دهد.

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

برای پایین نگه داشتن هزینه سه نکته را رعایت می‌کنم.

**فقط تبدیل و شفافیت را متحرک کنید.** مرورگر می‌تواند `yPercent` و `opacity` را در مرحلهٔ ترکیب تصویر اعمال کند. تغییر `top`، `height`، `margin` و بعضی فیلترها ممکن است محاسبهٔ چیدمان یا نقاشی را تکرار کند.

**در انیمیشن وابسته به اسکرول، `ease: "none"` بگذارید.** افزودن یک منحنی دیگر به مقداری که کاربر با دست کنترل می‌کند باعث می‌شود صفحه با حرکت او هماهنگ نباشد.

**داخل حلقه ابعاد را نخوانید.** اندازه‌ها را هنگام بازآوری با `invalidateOnRefresh` ذخیره کنید و در حلقه فقط مقادیر جدید را بنویسید.

بعد از هر تغییری که ارتفاع سند را عوض می‌کند، اندازه‌ها را به‌روز کنید.

```ts
// Webfonts and images both change layout after first paint.
document.fonts.ready.then(() => ScrollTrigger.refresh());
window.addEventListener("load", () => ScrollTrigger.refresh());
```

نادیده گرفتن این مرحله گاهی باعث می‌شود بخش‌های ثابت در اولین بازدید روی هم بیفتند و با بارگیری مجدد درست شوند.

## ۱۶٫۷ میلی‌ثانیه کجا صرف می‌شود؟

روی نمایشگر ۶۰ هرتزی برای هر فریم ۱۶٫۶۷ میلی‌ثانیه زمان داریم. مرورگر بخشی از این زمان را برای ترکیب تصویر نیاز دارد.

| مرحله | زمان تقریبی | عوامل افزایش هزینه |
| --- | --- | --- |
| کار مرورگر | ۴ میلی‌ثانیه | ترکیب لایه‌های بزرگ یا تعداد زیاد لایه‌های مستقل |
| جاوااسکریپت | ۴ میلی‌ثانیه | خواندن ابعاد هنگام اسکرول و تخصیص حافظه در هر فریم |
| سبک و چیدمان | ۳ میلی‌ثانیه | متحرک کردن `width`، `height`، `top` و `left` |
| رسم و ترکیب | ۵ میلی‌ثانیه | محوشدگی زیاد، سایهٔ عناصر متحرک و نسبت پیکسل بالاتر از ۲ |

سطر آخر را جدی بگیرید. اجرای `filter: blur(40px)` روی عنصری که تمام عرض صفحه را می‌گیرد و در هر فریم جابه‌جا می‌شود، گاهی از مجموع بقیهٔ کارها گران‌تر است.

## بهینه‌سازی رندر Three.js

اگر صحنه فقط با تغییر موقعیت صفحه عوض می‌شود، کافی است همان موقع بوم WebGL را دوباره رسم کنید. در فاصلهٔ بین تغییرها پردازندهٔ گرافیکی آزاد می‌ماند.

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

در نسخهٔ نهایی چهار نکتهٔ دیگر هم مهم است.

**اندازه را با `ResizeObserver` دنبال کنید.** ابعاد ظرف ممکن است بدون رخ دادن `window.resize` تغییر کند.

**منابع را آزاد کنید.** هندسه‌ها، متریال‌ها و بافت‌ها در حافظهٔ پردازندهٔ گرافیکی می‌مانند. در مسیریابی سمت کاربر، فراموش کردن پاک‌سازی ممکن است با هر جابه‌جایی یک صحنهٔ کامل در حافظه باقی بگذارد.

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

**برای ذرات، `frustumCulled` و کره‌های محاط‌کنندهٔ دقیق تعیین کنید** تا بخش‌های بیرون از دید رسم نشوند.

**فقط برای نسبت پیکسل زیر ۲ از `antialias` استفاده کنید.** در تراکم‌های بالاتر معمولاً بهبود تصویر ارزش هزینهٔ اضافی MSAA را ندارد.

## دسترس‌پذیری هنگام اسکرول

کنترل نادرست اسکرول می‌تواند استفاده از سایت را ناممکن کند. ابتدا تنظیم کاهش حرکت کاربر را بخوانید و به تغییر آن در حین استفاده هم پاسخ دهید.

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

اسکرول با صفحه‌کلید را هم امتحان کنید. با Tab روی عنصری بیرون از دید بروید و ببینید حرکت خودکار مرورگر برای نمایش فوکوس با انیمیشن تداخل دارد یا نه. صفحهٔ بارگیری نباید جلوی صفحه‌خوان را بگیرد و همهٔ محتوا باید بدون اجرای انیمیشن هم در دسترس باشد.

## اندازه‌گیری کارایی

شمارندهٔ فریم در DevTools افت سرعت را نشان می‌دهد. برای پیدا کردن علت از این ابزارها کمک می‌گیرم.

- **پنل Performance با کند کردن چهاربرابری پردازنده.** کارهای طولانی و نوارهای بنفش محاسبهٔ چیدمان در زمان اسکرول را بررسی کنید.
- **ثبت `longtask` با `PerformanceObserver`.** در نسخهٔ منتشرشده می‌توانید عملکرد را روی دستگاه‌های واقعی کاربران بسنجید.
- **شاخص INP در گزارش تجربهٔ کاربران کروم.** این شاخص زمان پاسخ به تعامل را نشان می‌دهد و برای صفحه‌های پرانیمیشن ارزش بررسی دارد.
- **پنل Layers.** اگر با هر اسکرول تعداد لایه‌ها بالا می‌رود، احتمالاً لایه‌های قبلی آزاد نشده‌اند.

## اشتباه‌هایی که تکرار می‌کنم

- اجرای Lenis و GSAP در دو حلقهٔ جداگانه.
- خواندن `offsetTop` یا `getBoundingClientRect()` در رویداد اسکرول.
- ثابت کردن بخش بدون `anticipatePin` و روبه‌رو شدن با پرش فریم اول.
- فراموش کردن `ScrollTrigger.refresh()` پس از بارگیری تصاویر و فونت‌ها.
- فعال گذاشتن دائمی `will-change: transform` که می‌تواند لایه‌ها را در حافظه نگه دارد.
- پاک نکردن نمونه هنگام تغییر مسیر و پردازش هم‌زمان چرخ ماوس در دو حلقه.
- نرم کردن ورودی لمسی فقط به این دلیل که در شبیه‌ساز دسکتاپ خوب به نظر می‌رسید.

## جمع‌بندی

یک منبع مشترک برای موقعیت، یک حلقهٔ زمان‌بندی، حرکت با تبدیل‌های بصری و رسم فقط هنگام تغییر، چهار انتخابی‌اند که کمک می‌کنند زمان هر فریم در محدودهٔ مناسب بماند.

در صفحهٔ اصلی سایت، اسکرول را امتحان کنید و زمان فریم‌ها را در DevTools ببینید. اگر اندازه‌گیری شما با نتیجهٔ من فرق داشت خوشحال می‌شوم از آن باخبر شوم.
