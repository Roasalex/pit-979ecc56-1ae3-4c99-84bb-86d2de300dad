# Choosing takes when the creator records a line more than once

_Adapted from github.com/kurbaitaev/ghost-editor `references/take-selection.md` (MIT), itself from
mariagorskikh/talking-head-reel (MIT). Their scripts (HyperFrames pipeline, Gemini audits, MediaPipe face scan) were not
taken; this is the method, run with our tools._

Where it fits: after `scripts/cut_silences.py` and `scripts/transcribe.mjs` (CLAUDE.md step 0), before anything is
anchored to words. `cut_silences.py` removes the pauses; it does not know a sentence was said twice. That's this step.

People record the way people record: say a line, dislike it, say it again, keep going when it lands, and sometimes
restart the whole script once they've warmed up. So the take is the script read two or three times over, with the
fluent versions towards the end.

## Procedure

1. **Get the script** the creator meant to say (they usually paste it; otherwise rebuild it from the fullest pass).
   Number its sentences.
2. **Tag the transcript.** Go down `<video>.words.json` and mark every stretch with the sentence number it is a take
   of, or `x` for restarts, mutters ("okay, again") and abandoned starts.
3. **Pick one take per sentence:**
   - it says what the script means (the live wording is often better than the written one);
   - fluent, no stumble inside the sentence, no filler the creator would cut;
   - **later beats earlier**, all else equal: people warm up;
   - **keep runs whole:** when sentences 5-8 came out in one good breath, take that run as one piece. One cut
     instead of four, and the delivery stays continuous.
4. A one-liner from a different pass (a hook, a CTA that landed only once) is fine if the framing matches. A punch-in
   on the cut hides small differences; a lighting change doesn't.
5. **Cut points from word times:** start = first word start minus 0.10-0.15 s, end = last word end plus 0.20-0.30 s,
   never past the start of the next spoken word. If whisper gives a word an impossible length (a "but" lasting 3 s),
   the real sound is somewhere inside it: find it with
   `ffmpeg -ss <t> -t <d> -i src -af silencedetect=noise=-32dB:d=0.25 -f null -` and start just before the last sound.
6. **Lines never said don't appear**, not as captions and not as graphics. If the script had a line the creator
   didn't deliver, say so when handing the edit over.
7. **Glances are part of talking.** Prefer the take with fewer real look-aways (eyes off the lens for over 0.5 s, head
   turned away), but never reject a take for blinks, quick glances or small nods.
8. **Hidden restarts.** Whisper often merges "so the — so the reminder" into one clean "so the reminder". Before
   anchoring, re-transcribe each chosen piece on its own (split at its silences) and compare the opening words: a
   repeated opening is a false start to cut. Our small model (`bin/whisper.cpp/models/ggml-small.bin`) catches more
   of these than base.

## Then

Tell the creator which takes you'd drop and why, in one short table (sentence, kept take's time, rejected takes and
the reason). Cut with ffmpeg into the cut take, never touching the originals, and **re-transcribe**: the file changed.

| # | kept (s) | why | dropped |
|---|---|---|---|
| 1-3 | 10.0-33.0, one run | fluent, numbers land | 0.9-9.2: line 1 said twice with a restart |
| 4-5 | 48.0-65.0, one run | complete close | 33.4-44.8: missing its last item, then "okay, again" |
