# Style reference: "depth-ui"

**Not a brand.** An agency ad reel the creator sent as "this is the look I want" (Instagram, 29.4s, 1080x1920 @ 30fps),
measured 2026-12-01. Copy its pacing, depth, type motion and UI props; never the other agency's name, logo, purple
brand colour, numbers or CTA. Recoloured for Elevate in `theme.tsx` (`Stage`, `Kinetic`, `Card3D`, `Slot`).
Sample frames: composition `StyleSamples-DepthUI`. First use: Day 6 of the system-map series (the creator's call:
Day 5 ships in the map look, the new look starts on the next video).

All code, no AI footage: this look is motion graphics (the creator first expected it from Higgsfield; it isn't that).

## What it is

Premium "SaaS ad" motion graphics: glossy app-UI props floating in 3D on a dark stage, wide heavy kinetic headlines,
one accent colour per beat. No person on camera; a voice-over carries it.

## Colour (reel -> Elevate)

| Role | Reel | Elevate (`DU` in theme.tsx) |
|---|---|---|
| Ground | near-black, `#111015`-`#17181D`, navy top glow `#32355B` | `#07070A` -> `#121218`, neutral glow |
| Problem beat (glow + accent word) | red floor glow `#412326`, red-pink words | Elevate red `#F52F39` |
| Payoff / brand beat | periwinkle `#7D80E8` | gold `#CFA54E` (series accent; **not on the draft brand sheet**, confirm) |
| "Showed" slots | mint `#20D490` | green `#22C98A` |
| UI cards | `#1E1F25`-ish glass, 1px light edge | `#1A1B21` -> `#26272F`, `rgba(255,255,255,0.08)` edge |

The floor glow changes colour with the story: red while it's the problem, brand colour once it turns.

## Type

- Headlines: wide, heavy grotesk caps, tight leading, 2 lines max, top third (~y200-500). Best free match:
  **Archivo, width 125%, weight 850** (`@fontsource-variable/archivo`, self-hosted).
- One or two words in the accent colour ("**GHOST** YOUR MEETINGS?", "ONLY WHEN THEY **SHOW.**").
- UI text inside cards: a clean system sans (Inter here).
- No word-by-word captions: the headline *is* the caption, one short phrase per beat.

## Motion

- Words slam in: scale ~1.35 -> 1, motion blur clearing, small stagger; leave by blurring out / glitch-dissolving.
- Big moments: a word smears sideways with motion blur ("RETAINERS", "YOU JUST") before resolving.
- Props never sit flat: tilted 15-20 deg in X/Y, slow drift, depth-of-field blur on whatever is behind.
- Camera feel: slow push-ins and pans across the props; a perspective floor grid drifting under everything.
- Numbers count up (with a small caption under them).
- Pacing: a new headline or prop roughly every 1.0-1.5s; ~70 hard visual changes in 29s. Faster than the map series.

## Headline motion (creator's note, 2026-12-01: "move the words in and out of the screen")

`Kinetic enter="fly"`: line 1 shoots in from the left, line 2 from the right, with a slight overshoot, skew and motion
blur; at `out` the lines accelerate off the opposite side. The first line lands `FLY_LAND` (9) frames after `at`.

## Sound

Every visual event gets a sound, kept low and short (the voice-over stays on top):
whoosh-in as a headline or card enters, hit as a headline lands, whoosh-out as it leaves, tick per calendar slot that
flips, shimmer when the glow turns to the payoff colour. `scripts/make_sfx.py` synthesizes these into `public/sfx/`
(the creator's own sound pack isn't in git). Prefer real recordings: the sound pack on the editing machine, else the CC0
library in `public/sfx-library/` (short whooshes, Kenney impacts, ticks, glitch for a no-show). Fire each cue early by
`SFX_LEAD` so the peak lands on the frame. Higgsfield isn't used for this style (the creator's call).

## Props (the reel's, to rebuild in Elevate's world)

- Invoice cards stacked in depth ("Your old agency / Monthly retainer / $4,000").
- A week calendar whose slots flip state: No-show (red outline) / Booked (brand colour) / Showed (green tick).
- A trend line card falling in red.
- A phone mock-up: incoming call screen (avatar letter, name, "New lead 0:43"), then a green "Lead qualified" toast.
- A laptop with a dashboard ("Campaigns").
- Stat count-ups with a tiny label underneath.

## End card (their pattern; Elevate's own CTA)

Logo builds in from pixels / dissolve, a short question line ("WHAT ARE YOU WAITING FOR?"-style, our own wording),
a pill button with a cursor clicking it, the site in small type. For Elevate: the metallic Elevate mark (the creator
shared it 2026-12-01: `public/images/elevate-logo-original.png`; `scripts/make_logo_variants.py` makes the transparent, on-dark and pixel-step versions; `EndCardDU` in theme.tsx), "DM LEADS" / "Book a call" pill, elevate-mk-tg.com.

## Never copy

Their agency name and logo, their purple, their figures (21,000+ appointments, $100 per show, etc.), "no retainers"
offer claims, or their CTA. Every number on screen comes from the creator's own script or brand sheet.
