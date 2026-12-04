# The CC0 sound library (`public/sfx-library/`)

The creator's own `sound pack/` comes first. This library is the fallback when the pack isn't on the machine
(cloud sessions) or has nothing for a cue, and it replaces the synthesized `public/sfx/` sounds (`scripts/make_sfx.py`)
wherever a real recording sounds better, which is most of the time.

Source: the `sound-effects` skill of github.com/Barty-Bart/motion-graphics (MIT), added 2026-12-04. Only its bundled
CC0 sounds were taken: 103 files plus a 6-sound default kit (`kit/`), OGG Vorbis 48 kHz, 2.7 MB. They are committed
(a `.gitignore` exception), unlike the rest of `public/`. Its mixing script, music list and Mixkit downloads were not
taken: they mix outside Remotion and assume a video with no voice.

## Licence (ads included)

Every bundled file is **CC0 1.0**: commercial use and paid ads are fine, and credit is optional. `LICENSES.md` and
`manifest.json` list the author and source page of each file. The Kenney files (`kenney-*`) are the cleanest. A
Freesound file is CC0 because its uploader said so, and a few could be sampled from elsewhere (e.g.
`impact/fs-347561-micheal-bay-hit.ogg`); for a paid ad's hero sound, prefer Kenney. Never add a non-CC0 file here
(Mixkit included: its licence forbids redistribution).

## Categories and which cue they fit

| Visual event | Category | Notes |
|---|---|---|
| Word / card flies in, camera move, scene change | `whoosh` (short: `fs-683101`, `fs393811`, `fs810485`, `kit/whoosh`), `transition` | Peak a frame or two before the landing |
| Word or card pops on | `pop`, `ui-blip` | On the frame |
| Headline slams / reveal | `impact` (short Kenney ones for slams; `cinematic-impact` and the explosions only for the one big moment) | Whoosh leading into an impact = a text slam |
| Build-up before a reveal | `riser` | The riser **ends** on the next hit, it doesn't start on it |
| Cursor / button / toggle | `click` | On the frame |
| Calendar slot, checklist row, small UI | `tick`, `ui-blip` | Quiet; vary them |
| Success / payoff | `ding`, `pop` | Once, not on every row |
| Error, glitch dissolve, "no-show" | `glitch` | |
| Typing on screen | `typing` | Looped, quiet |
| Room tone under a graphic-only reel | `ambience` | 15+ dB under the voice |

## How to place them (Remotion)

Same cue pattern as `audio.md`, pointed at this folder. Measure the leads, don't guess:

```bash
python3 scripts/sfx_index.py whoosh impact     # length, onset and peak per file
python3 scripts/sfx_index.py --ts > /tmp/lead.ts  # a LEAD table in frames, paste the rows you use
```

Long files (`fs-264777-swoosh` peaks at 3.6 s, `cinematic-impact` at 1.3 s) need a big lead; `Sequence from` would go
negative near the start of the reel, so pick a short file there.

```tsx
<Audio src={staticFile("sfx-library/impact/kenney-impact-impactpunch-heavy-000.ogg")} volume={0.5} />
```

## Rules (from both upstream skills, kept where they agree with ours)

- **Density:** about 6-12 subtle sounds a minute on a talking-head reel. A motion-graphics reel like depth-ui runs
  denser (a sound per visual event), but two cues inside one second is still the first thing the creator cuts.
- **Vary within a category.** A row of five ticks or three whooshes with the same file sounds like a machine gun:
  rotate 2-3 files.
- **Level against the voice, not in absolute terms:** UI sounds about 14 dB under the voice peak, whooshes about 12,
  impacts about 8. The voice always wins.
- Not every jump cut gets a whoosh; cuts can stay dry.
- **Check the final file**, not the composition: `scripts/verify-audio.py` for each cue, then loudness and true
  peak on the mp4 in stereo and mono (phones often play mono):

```bash
ffmpeg -nostats -i out/<reel>.mp4 -af ebur128=peak=true -f null - 2>&1 | tail -12
ffmpeg -nostats -i out/<reel>.mp4 -ac 1 -af ebur128=peak=true -f null - 2>&1 | tail -12
```

  Aim for about -14 to -16 LUFS integrated and a true peak below -1 dBTP.
