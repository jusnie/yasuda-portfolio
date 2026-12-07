# Portfolio (Next.js)

A one-page scroll portfolio. The site was swapped in from `portfolio.zip` on
2026-11-15; the previous pixel-room site is gone from this folder but still
recoverable in git at commit `773604b`.

## Run it

    cd portfolio
    npm install
    npm run dev          # http://localhost:3000

`npm run build && npm start` for a production build.

## What's on the page

| Section | Component | Driven by |
| --- | --- | --- |
| Hero lanyard ID card (3D, drag + click to turn) | `components/Lanyard3D.jsx` (React Bits) + `components/HeroCard.js` | `public/card/front.webp`, `public/card/back.webp` |
| Skills ticker line | `app/page.js` | `skills` |
| 01 About | `app/page.js` | `profile.about` |
| 02 What I do (spotlight cards) | `components/Spotlight.js` | `services` |
| 03 Selected work (sideways on scroll) | `app/page.js` | `projects` |
| 04 Skills chips | `app/page.js` | `skills` |
| 05 Journey (self-drawing timeline) | `app/page.js` | `journey` |
| 06 Get in touch + copy email | `components/CopyEmail.js` | `profile.email`, `profile.links` |

## Motion

GSAP + ScrollTrigger (`components/ScrollEffects.js`). One authored moment, then
quiet supporting states:

| What | How |
| --- | --- |
| Hero hold | pinned for 85 % of a viewport while the room pulls away (`.stage` rises and fades) |
| The card | its own engine: a Verlet strap, drag with pointer capture, and a click that turns it over (React Bits) |
| Work track | scrubbed sideways with the section, pinned by the CSS sticky it already had |
| Entrances | `ScrollTrigger.batch` — a capped 60 ms stagger when items arrive as a group, once |
| Journey line | `scaleY` on the accent rule, scrubbed to the list |
| Read-out bar | the 2 px accent line at the top, scrubbed to document progress |

`prefers-reduced-motion` skips all of it: no pin, no parallax, no scrub, and the
card changes sides instantly.

## Editing

- **Card faces:** the two textures in `public/card/` are drawn by
  `tools/card-art.py` (`/tmp/pixvenv/bin/python tools/card-art.py`, needs Pillow).
  Edit that script, not the images, so the art stays reproducible.
- **Content:** `app/data.js` — the only file you normally touch. `profile.tagline`
  and each project's `color` are no longer rendered (the cards are neutral
  surfaces); either fill them in or ignore them.
- **Photo:** the card face is a texture now, so a photo goes into
  `tools/card-art.py` (paste it over the placeholder box) and gets re-rendered.
  `profile.photo` is no longer read by anything.
- **Tab title / description:** `app/layout.js`, built from `profile.name` and
  `profile.role`.
- **Type:** Geist Sans and Geist Mono, self-hosted through the `geist` package
  (no runtime font requests). Swap the imports in `app/layout.js` to change them.
- **Colors:** the token block at the top of `app/globals.css` — `--bg`, `--surface`,
  `--text`, `--text-2`, `--text-3`, `--line`, `--accent`. Every pair currently
  clears WCAG AA on its surface.
- **Deploy:** push to GitHub and import the repo at vercel.com, or run
  `npm run build` and host the output anywhere Node runs.

## The lanyard

`components/Lanyard3D.jsx` is the Lanyard component from
[React Bits](https://github.com/DavidHDev/react-bits) by David Haz, vendored
unchanged apart from its stylesheet import path and a header comment. It draws
the strap and the card in three.js, so `three` is a dependency. Its licence is
MIT + Commons Clause: fine to ship inside this site, not to resell or
redistribute as a component. The notice lives in `THIRD-PARTY-NOTICES.md`, and
`HeroCard.js` code-splits it so three.js (~200 kB gzipped) loads after first
paint instead of blocking it.

## Design notes

The unslop direction: *a studio ID badge, hung in a dark room* — precise and
technical, one warm-red object on a graphite ramp, with the badge as the only
saturated thing on the page. Section numbers in mono (01–05) echo the badge's
serial print. Everything else is a hairline, a surface step, or type.
