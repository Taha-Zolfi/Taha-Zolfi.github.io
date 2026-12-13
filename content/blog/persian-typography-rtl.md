---
title: "Persian typography in CSS: fluid type and mixed RTL text"
slug: "persian-typography-rtl"
category: "Interface design"
description: "Build a readable Persian type scale and handle RTL layouts, English order IDs, phone numbers and user names with CSS logical properties and bdi."
excerpt: "A short Persian order confirmation with a Latin ID is a better stress test than a full page of placeholder copy."
cover: "type"
alt: "A sculpted Persian letter fe on a blue drafting grid"
tags: ["CSS","RTL","Typography","Accessibility"]
date: "2026-12-13T22:29:00Z"
featured: false
faq: [{"q":"What font size should Persian body copy use?","a":"Start with 1rem and a unitless line height near 1.9. Test your actual font with a dense paragraph and browser zoom before settling on a scale."}]
---

Put this string in a narrow card and resize it: «پشتیبانی سفارش A-204 تا پنج‌شنبه، ساعت ۱۸ پاسخ‌گوست.» It contains dots above and below the baseline, a zero-width non-joiner, digits and a left-to-right identifier. Each tests a different part of the layout.

## Set the body before sizing the headings

Two fonts at 16 pixels can have very different apparent sizes. Check the counters and the space around dots. Here is a starting point for Yekan Bakh that respects the browser’s default text size.

~~~css
:lang(fa) { letter-spacing: normal; }
.story {
  font-size: clamp(1rem, .95rem + .25vw, 1.125rem);
  line-height: 1.95;
  max-inline-size: 38em;
  margin-inline: auto;
}
.story h2 {
  font-size: clamp(1.5rem, 1.15rem + 1.5vw, 2.25rem);
  line-height: 1.45;
  margin-block: 2em .65em;
}
~~~

With a 16 px root, the body computes to about 16.1 px at 360 px and caps at 18 px at 1440 px. Unitless line heights scale with each element’s own type. Check a two-line heading as well as a paragraph.

## Isolate mixed-direction values

Text alignment leaves the document’s base direction unchanged. Declare language and direction together and isolate values surrounded by punctuation.

~~~html
<html lang="fa" dir="rtl">
  <body>
    <p>کد پیگیری <bdi dir="ltr">A-204/7</bdi> ثبت شد.</p>
    <a href="tel:+982112345678" dir="ltr">+98 21 1234 5678</a>
    <p>نویسنده <bdi>Sam رضایی</bdi></p>
  </body>
</html>
~~~

For an unknown name, [bdi](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/bdi) uses automatic direction by default. Try copying the number into a dialer to verify its underlying order.

## Decide what should mirror

Use `border-inline-start` for a quotation rule and `margin-inline-end` for the gap after an icon. A next-page arrow follows reading order. Playback icons and logos usually keep their original orientation.

Format display counts with `Intl.NumberFormat("fa-IR")`. Preserve order IDs and strings that people paste into other systems.

## Three small regression tests

1. Try 320 px and 200% zoom. If text hits a button, inspect fixed heights and nowrap first.
2. Block the font in DevTools. If the fallback needs an extra line, allow the container to grow. Check the shift when the font arrives.
3. Compare «می‌خواهم», «میخواهم» and «می خواهم». Check the non-joiner in the source. Global tracking cannot repair a missing character.
