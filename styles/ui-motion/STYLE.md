# Style reference: "ui-motion"

**Not a brand.** A reel the creator sent on 2026-12-01 (another marketing agency's ad for pay-per-show appointment
setting; their logo reads "ENJ"), measured from a 29-frame contact sheet. Kept as an editing style to copy for Elevate's
ads. Borrow the pacing, type treatment, UI pop-ups and motion; **never** their name, logo, numbers ("21,000+", "$100 per
show", "$4,000 retainer"), offer or CTA wording. Colours below are recoloured into Elevate's brand
(`brand/elevate/BRAND.md`, still a draft). Theme code: `theme.tsx`; components: `src/shared/ui-motion/`;
sample frames: composition `StyleSamples-UiMotion`.

## What it looks like

- **No footage, no people.** Every shot is type or a UI mock-up floating on a dark background. A voice-over carries it.
- **Background:** near-black charcoal-navy (reference #19191F centre, #34375D at the top glow) with one big soft glow.
  The glow changes with the meaning of the line: **red glow under problem lines** ("BLOW THOUSANDS?", "GHOST YOUR
  MEETINGS?", the falling chart), **cool glow for the answer**. Soft vignette, a little film grain.
- **Type:** extra-wide heavy grotesk (Monument/Druk Wide family; we use **Unbounded 900**), ALL CAPS, 1-2 lines, tight
  leading (~0.95), tiny tracking. White, with **one word in the accent**: red for pain words, the "good" accent for the
  payoff word ("THEY **SHOW**.", "AND **QUALIFIES**"). Over a UI shot the headline sits in the top third (~y 330-480 of
  1920); alone, it's centred. 2-5 words per headline, a new one on nearly every sentence.
- **UI mock-ups, tilted in 3D** (rotateX ~18-25°, rotateY ~-12°, soft long shadow), dark cards #2B2C30 with small grey
  labels and white numbers:
  - a "your old agency" invoice card (big number, then a "0" result)
  - a line chart card with a red jagged line (pipeline up and down)
  - a **calendar grid**: 5 columns, cells change state: No-show (dark red cell, red label), Booked (accent cell),
    Showed (green cell with a tick); a glassy pop-over on one cell with the payoff
  - a **phone, incoming call**: avatar circle with an initial, name, "New lead 0:43" timer, call buttons, then a green
    "Lead qualified" chip pops in
  - a **laptop** with a campaigns dashboard (two creative cards, little bar rows)
- **Big glowing number** alone on the background (bloom glow in the accent).
- **Count-up stat**: big number counting to its value, a small grey label under it, a smaller second stat below.
- **Transitions:** whip / motion-blur streaks on text (a word smears sideways into the next), quick push-ins on the UI,
  pixel dissolve on the logo. Cuts every ~1-1.5 s.
- **End:** logo with a pixel/scatter build (Elevate: `EL_LOGO.onDark`, built from slices), "WHAT ARE YOU / WAITING FOR?" (second line in the accent), a glowing pill
  button with a cursor that clicks it, the URL tiny underneath.

## Elevate version (recoloured)

| Role | Reference | Elevate |
|---|---|---|
| Background | #19191F + indigo glow #34375D | `bg` #121216 + neutral cool glow #2A2D3A |
| Problem accent + glow | coral #F0525F, red-brown glow | Elevate red #F52F39, glow #3A1418 |
| Payoff accent | periwinkle #7B7CF5 | **green #3DCB8A** (the "booked / showed" colour, so the payoff and the calendar agree) |
| Cards | #2B2C30 | #222228, border #34343C |
| Booked cell | periwinkle | Elevate paper #F5F3F0, dark text (red is kept for pain only) |
| Showed cell | green #3DCB8A | green #3DCB8A |
| Type | Wide heavy grotesk, white | Unbounded 900 white; small UI text Inter |

Swap `good` in `theme.tsx` if the creator prefers another payoff colour.

## Rules when using it

- Every number on screen is one the creator said or typed (project rule). Mock-up names/figures that stand in for a
  client get an **EXAMPLE** label, like the system-map videos.
- One accent word per headline. Never two glows at once.
- It's a voice-over format: pair it with the creator's Alex voice (Higgsfield) or a recorded VO, captions optional (the
  headlines already carry the words).
