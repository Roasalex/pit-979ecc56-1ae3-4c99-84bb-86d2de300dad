# Prompts library

Prompts, components and recipes the creator has shared for making Elevate's ads and videos. **Before planning any
ad or video, read every file here** and use what fits: these are the creator's standing instructions, not optional
reading.

- One file per prompt: `prompts/<short-name>.md`, holding the prompt exactly as shared, plus a short header:
  what it's for (video / ad / website / any), date added, and anything that didn't work or was adapted when used.
- Code shared with a prompt (a component, a script) goes next to it or into the place it's used
  (`src/shared/`, a skill's `references/`), and the prompt file says where.
- Newer prompts win when two disagree; ask if it isn't clear.
- When a prompt asks for something this setup can't do (a blocked site, a tool that isn't installed), say so
  rather than silently skipping it.

## Index

| File | For | Added | Notes |
|---|---|---|---|
| (skill) `.claude/skills/remotion-reel/` | video | 2026-10-28 | The Claude x Remotion editing workflow |
| (skill) `.claude/skills/lovable-component/` | website, video | 2026-11-23 | Pasted shadcn components → Lovable sites or video graphics; worked example AnimatedRoadmap |
| `tiger-tear-reveal.md` | website, video | 2026-11-23 | Poster tears open, tiger looks through; video port `src/shared/TigerTear.tsx` |
| `card-fan-carousel.md` | website, video | 2026-11-23 | Fanned cards; **paste was missing its CSS** (we wrote it); video port `src/shared/CardFan.tsx` |
| `dot-pattern-1.md` | website, video | 2026-11-23 | Dot texture + framed quote; **demo has 4 `<h1>`s** (fix on sites); video `QuoteFrame` |
| `orbiting-skills.md` | website, video | 2026-11-23 | **Use the fixed `orbiting-items.tsx`** (pasted one re-renders 60x/s, leaks its background, clips on phones); video `Orbit` |
| `elevator.md` | website, video | 2026-11-23 | **Paste can't build** (missing files): use npm `@lucasmarkes/hairline`; video via `scripts/capture-hairline.mjs` (any of its 33 figures) |
| `cpu-architecture.md` | website, video | 2026-11-23 | **Use the `.fixed` version** (pasted lines invisible on light sites, labels overflow); video `DataFlow` |
| `count-up.md` | website, video | 2026-11-23 | **Use the `.fixed` version** (pasted one doesn't finish on time, breaks decimals, hides the number from Google); video `StatCount` |
| `text-scroll-animation.md` | video, website | 2026-11-23 | **Use the fixed `scroll-assemble.tsx`** (pasted one takes over the whole site's scrolling via Lenis); video `AssembleText` |
| `works-wheel.md` | website, video | 2026-11-23 | **Use the `.fixed` version** (pasted one traps phone visitors: swipes don't scroll the page); video `WorksWheelVideo` |
| `3d-testimonials.md` | website, video | 2026-11-23 | **Real reviews only** (demo reviews are invented; FTC 2024 rule). Use fixed `testimonials-wall.tsx`; video `ReviewWall` |
| `energy-meter.md` | video, portal | 2026-11-23 | **Never paste its CSS** (replaces the site's theme). Use `.fixed` (pasted one shows a stale number); video `SegmentMeter` |
| `system-map-flowchart.md` | video | 2026-11-26 | One animated 9-box flowchart + virtual camera, voice-over only; gold/red/green palette is this video's own (not the Elevate red brand) |
| `motion-effect-prompts.md` | video | 2026-11-29 | 13 effect prompts for talking-head clips (setup, big word behind head, captions, punch-in, glass count card, checklist, receipt, old/new, stamp, freeze name tag, end card, whole reel, fix-it). Built as `src/shared/fx/` + skill `motion-fx`. **Their rules win for clips**: approval list before every render, nothing in the bottom 20% |
| `ad-prompts-3-reel-styles.md` | video, ad | 2026-12-04 | 6 videos x 2 versions in 3 looks: A loop (black + gold/lime glow), B client product explainer (real client clips only, never an AI car), C cream paper explainer with the creator as a sticker. Written for HyperFrames on the Mac; here build in Remotion. Each needs a vo.m4a first |
