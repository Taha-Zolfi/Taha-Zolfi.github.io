# Taha Zolfi — Personal Website

A Next.js port of the two supplied experiences, split into TSX components, CSS files, and client-side animation modules.

## Run locally

```bash
npm install
npm run dev
```

Then open `http://localhost:3000`.

## Main content files

- `app/page.tsx` — sequential page shell
- `components/ScrollExperience.tsx` — JSX structure for the scroll experience
- `components/DigitalEntity.tsx` — JSX structure for the digital entity page
- `components/*.css` — source styles split by experience
- `lib/scrollExperience.ts` — GSAP / Lenis / Three.js choreography
- `lib/digitalEntity.ts` — digital entity particle renderer and page chrome
