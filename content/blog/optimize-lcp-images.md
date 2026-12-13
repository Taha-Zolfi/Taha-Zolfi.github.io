---
title: "How to improve LCP when the hero image loads late"
slug: "optimize-lcp-images"
category: "Performance"
description: "Diagnose slow Largest Contentful Paint in DevTools, identify image discovery delays, choose responsive sources and test a faster product page."
excerpt: "The photo is down to 160 KB and the page still looks empty for two seconds. Find out where that time went before reaching for another encoder."
cover: "lcp"
alt: "A glass landscape tile trailing luminous green pixels"
tags: ["LCP","Core Web Vitals","HTML","Next.js"]
date: "2026-12-13T22:30:00Z"
featured: true
faq: [{"q":"Should every photo get high priority?","a":"Reserve high priority for the likely LCP image. Promoting every slide makes them compete for the same bandwidth."}]
---

A coffee shop shows the price and the buy button while a big empty space waits for the bag photo. Before compressing the photo again, check when the browser learned its address.

## Confirm the LCP element

Open Chrome DevTools, record a reload in Performance and select the LCP marker. Inspect the related node. Repeat at a phone width. A desktop photograph can lose its place to a three-line heading when the layout changes. If text wins, investigate [font loading and line breaks](/en/blog/persian-typography-rtl/) first.

## Split three seconds into four parts

Consider this illustrative cold load. Read the initial document response, image start and image finish from Network and the paint marker from Performance.

| Phase | Example | Investigate |
| --- | --- | --- |
| Time to first byte | 400 ms | redirects and origin |
| Resource load delay | 1,400 ms | initiator and initial HTML |
| Transfer | 300 ms | file size and format |
| Render delay | 900 ms | main thread and visibility |

Halving transfer time saves 150 ms if everything else stays constant. The 1,400 ms wait deserves attention first. A gallery script in the Initiator column often means the client had to build the carousel before the browser could discover the photo.

## Ship the first slide in HTML

The image occupies the full viewport width on phones and a 560 px column on desktop. Ship the first slide with the document and enhance it with zoom and navigation later.

~~~html
<img src="/coffee-1120.webp"
  srcset="/coffee-480.webp 480w,
          /coffee-800.webp 800w,
          /coffee-1120.webp 1120w"
  sizes="(max-width: 760px) 100vw, 560px"
  width="1120" height="840"
  fetchpriority="high"
  alt="250 g bag of Ethiopian coffee">
~~~

Supply the three files at their declared widths with matching proportions. Size the image to its column and set height to auto. A 390 px viewport at 2x density needs about 780 pixels. Select the image in Elements and inspect `$0.currentSrc` to see whether the browser chose the 800 px candidate.

In JSX, spell the property `fetchPriority`. With Next.js Image, consider `loading="eager"` for the initial visible photo and set sizes to the actual column width. Keep below-the-fold images lazy.

## Close the gap after download

Zoom in between the image response and the LCP marker. If the gallery hides every slide until all photos decode, temporarily show only the first one. An earlier paint tells you to decouple that slide from the gallery readiness check.

Run five cold loads under the same network and viewport settings and compare medians. Then check field data separately for phones and desktops. [Google’s LCP guide](https://web.dev/articles/optimize-lcp) recommends 2.5 seconds or less at the 75th percentile. A single Lighthouse run cannot establish that percentile.
