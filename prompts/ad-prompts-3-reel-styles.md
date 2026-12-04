<!--
For: video (Elevate organic: A, C) and ad (client ads: B)
Added: 2026-12-04, from the Google Doc "Ad prompts - 3 reel styles, 2 versions each (Dec 4)"
  https://docs.google.com/document/d/1NyEai33SCmNX2gOSk4KHtuMOAJvT_aac6ZeAfz2F09Q
Adapted when used here (cloud session, not the Mac):
- The prompts say "Using /hyperframes:hyperframes". In this project Remotion owns the reel (CLAUDE.md); build these as
  Remotion compositions (src/<video>/) unless a single asset really needs HyperFrames (skill: references/hyperframes-hybrid.md).
- Each needs the narration as public/recordings/<video>/vo.m4a (or a Higgsfield "Alex-R" voice-over, only on the creator's word).
- B1/B2 need the real client clips from Drive (Precision Tintz shoots 11/26 + 11/11; On-Site 11/27 minus clips 016/017/029,
  site media 11/29) copied into public/recordings/<video>/clips/. Never an AI car. No readable plates.
- C1/C2 need me.jpg (the creator, waist up) for the sticker; cut out with the motion-fx matte tool.
- Open facts before B runs: Jared (how many days windows up), Chapo (subfloor fix included or extra).
- C1 may only be posted after a client shoot is actually filmed 5 openings / 2 middles / 2 endings.
- Style A's gold/lime glow is these videos' own look (gold is the series accent, not on the draft brand sheet).
-->

# Ad prompts - 3 reel styles, 2 versions each (Dec 4)

Written by Claude, Fri 12/4, after watching the 3 reels Alex sent (Bruno's dopamine loop, Atomic Auto Care's ceramic explainer, Luke's Hormozi 750). Each prompt is pasted into Claude Code on the Mac (cd ~/claude-work, then claude). Read every word and number on screen before you say yes to a render.

## What I saw, and how we make it cheap

| Reel | What it really is | How we make it | Cost |
|---|---|---|---|
| Bruno (loop) | Black background, lime-green glow, glowing cards, dashed circles, a phone screen, a gauge, a simple rounded figure. Caption pill at the bottom, the key word lit up. | All of it in the editor (HyperFrames). The figure: skip it, or one ChatGPT picture. | $0 |
| Atomic (explainer) | A low-poly 3D car, then clean cross-section diagrams of paint layers, a 4-step checklist with a clock. Gray daylight look, captions in dark boxes. | The diagrams in the editor. The car = REAL footage of the client's jobs, not a made-up car (Precision Tintz rule: never an AI car). Narrator = your voice, or a Higgsfield voice. | $0, or a few Higgsfield credits for the voice (I quote before anything is made) |
| Luke (750) | Cream paper background, bold title with one word in a black box, dot grids, simple icons, rounded cards, a sticker of a person. | All of it in the editor. The sticker = YOU, cut out of a photo with your kit's person cut-out tool. | $0 |

**My call:** make all 6 below in the editor first. Higgsfield only for a narrator voice, and only if you don't want to record it yourself. Higgsfield video (moving characters, a car driving in the rain) only later, for a version that already proved it gets views or bookings.

**Where they go:** A and C are Elevate's own videos, organic first (your plan). B is client ads, built now, run PAUSED until you say go. On-Site's ads stay off until Chapo puts a card on his Meta account.

**Things these videos never say** (from the research on the 3 reels): "scientifically impossible to skip", anything about dopamine or casinos, hardness numbers like 9H or 10H, a heat percentage, a result we can't prove. Precision Tintz's numbers never go in Elevate's own videos (tint and detail shops watch them).

## Before every video: the voiceover

Record the narration as a voice memo on your phone (or I make it in Higgsfield on your word), AirDrop it to the Mac, and name it **vo.m4a** in the project folder. Every prompt below times the scenes and captions to that file.

# STYLE A - THE LOOP (Bruno) - Elevate, organic

How the loop works in plain words: (1) something the viewer cares about is at risk, in the first 3 seconds; (2) a question pops into their head, never written on screen; (3) the answer is NOT what they expected; (4) a new question opens right away.

### A1 - "The ads weren't the problem" (about 40 seconds, 2 loops)

**VOICEOVER:** You paid for 30 leads last month. You got 2 jobs. So you're about to turn the ads off. / Hold on. When we open a shop's lead list, this is what we usually find. / The leads were fine. They just waited. / A lead like this: in at 9:14 at night, first reply at 11:52 the next morning. / By then, she'd already booked someone else. / So the fix isn't a bigger budget. It's a text that goes out in seconds, and a person who calls within the hour. / That's what we build for local businesses. Month to month. Link in bio for a free 15-minute call.

**PASTE INTO CLAUDE CODE:**

Using /hyperframes:hyperframes, make a vertical video, 1080x1920, 30 fps, timed to the voiceover in vo.m4a (transcribe it first and time every scene and caption to the words). Look: near-black background (#070907) with a faint grid and slow floating dust; one glow color, gold (#CFA54E); white bold sans titles; every element is a rounded glowing card with a soft outer glow. Captions: bottom third, white bold text in a dark rounded pill, 2 to 4 words at a time, the key word in a gold pill. Scenes: (1) "30 LEADS" and "2 JOBS" as two glowing counters, the 2 pulses red; a big power switch slides toward OFF. (2) the switch freezes; a glowing list of 6 lead cards slides in, each with a name line and a time. (3) the head fake: the cards flip over one by one and each shows a red WAITED badge. (4) one phone screen: a form at 9:14 PM, then a reply bubble at 11:52 AM next day; a clock between them spins forward 14 hours. (5) the phone's lead card slides away to the right with a small "booked elsewhere" stamp. (6) the fix: a phone gets a reply bubble at 9:14:08 PM (8 seconds), then a call icon rings; both glow gold. (7) end card: ELEVATE in white, gold line draws under it, "Month to month" and "Free 15-min call - link in bio". No other words on screen. Render to a1-gold.mp4. Then render the same video with the glow color lime (#C6FF3D) instead of gold to a1-lime.mp4.

### A2 - "Three companies, one form" (about 40 seconds, 2 loops)

**VOICEOVER:** It's 9 PM. She needs new floors before her family comes for Christmas. She fills out three companies' forms. / Which one gets the job? / Not the cheapest. Not the one with the most reviews. / Most of the time, it's the first one that actually answers. / Company one texted her back in 8 seconds. Company two called the next afternoon. Company three never called. / She booked company one before company two even saw the lead. / We build company one. Month to month. Link in bio.

**PASTE INTO CLAUDE CODE:**

Using /hyperframes:hyperframes, make a vertical video, 1080x1920, 30 fps, timed to vo.m4a (transcribe first, time scenes and captions to the words). Same look as A1: near-black background, faint grid, gold glow (#CFA54E), rounded glowing cards, caption pill at the bottom with the key word in gold. Scenes: (1) a big clock reads 9:00 PM; a small house icon with a calendar showing Dec 25 circled. (2) three phone screens side by side, each a form being filled; labels COMPANY 1, 2, 3. (3) a glowing question mark over the three phones, no words. (4) the guesses get crossed out: a "$" tag and a "5 stars" tag each get a red line through them. (5) a stopwatch: phone 1 lights up at 0:08 with a reply bubble; phone 2 stays dark while the clock runs to "next day 2 PM", then shows a missed-call icon; phone 3 fades to gray with "no reply". (6) phone 1 grows to the center, a calendar card flips to BOOKED. (7) end card: ELEVATE, gold line, "Month to month", "Link in bio". Render to a2-gold.mp4, then a lime (#C6FF3D) version to a2-lime.mp4.

*Optional character (both A videos):* if you want the little figure from Bruno's reel, make one picture in ChatGPT: "A simple rounded 3D character, smooth matte light-gray body, no face details, standing, full body, plain transparent background, soft studio light, minimal, friendly, PNG." Put it in the folder as figure.png and add to the prompt: "Use figure.png as a character standing in scenes 1 and 6, with a slow float." It's free on your ChatGPT plan.

# STYLE B - THE PRODUCT STORY (Atomic) - client ads

The order: (1) the daily enemy hurting their stuff right now; (2) zoom in on what's really happening; (3) how the product works, explained so a 12-year-old gets it; (4) the benefits, one per line, each shown as something physical; (5) one honest catch; (6) the offer, flat, then the shop's name.

### B1 - Precision Tintz: "How ceramic tint keeps your car cool" (about 50 seconds)

**Footage:** real Precision Tintz clips only - Drive > Precision Tintz > 01 Raw Content > Our Shoots > "November 26th 2026" (the white K5) and the 11/11 Shelby clips. Never an AI-made car. No readable plates.

**VOICEOVER:** Every afternoon, the Colorado sun is cooking the inside of your car. And at this altitude, it hits harder. / Sunlight is three things. The light you see. UV, the part that fades your seats and burns your arm. And infrared, the part you feel as heat. / Ceramic tint is a film with tiny ceramic particles built in. They stop a big share of that heat and let the light through. So it doesn't have to be dark to keep you cooler. / And there's no metal in it, so your phone and GPS work like normal. / Cooler seats and steering wheel when you get in. Less glare at sunset. Protection for your skin and your dash. / It takes about two hours, and you keep the windows up for a few days while it sets. / Ceramic tint on all five side and back windows, $299 on cars and small SUVs. Trucks and big SUVs priced by size. Lifetime warranty on the film. Precision Tintz, 2200 Chambers Road, Aurora. Book online, link below.

**CHECK WITH JARED before it runs (not a price, just facts):** "a few days" with the windows up (how many does he tell customers?).

**PASTE INTO CLAUDE CODE:**

Using /hyperframes:hyperframes, make a vertical video, 1080x1920, 30 fps, timed to vo.m4a (transcribe first, time scenes and captions to the words). Use my real clips in ./clips for every car shot; never generate a car. Look: clean daylight explainer, light gray-blue background (#E9EEF2), dark navy text (#1B2430), one accent orange (#F28C28) for heat and one accent teal (#1FA3A3) for the tint. Captions: bottom, white text in a dark rounded box, 1 to 2 lines. Title top-left in small caps: HOW CERAMIC TINT WORKS. Scenes: (1) a real clip of a car in the sun, slow push-in; a sun icon top-right with orange heat waves drifting down into the car. (2) a clean diagram: one sunbeam splits into 3 colored bands labeled VISIBLE LIGHT, UV, INFRARED (HEAT). (3) cross-section of a window: glass, then a thin teal film layer with small dots inside it; the orange heat band hits the film and most of it bounces back, the light band passes through. Label the dots "ceramic particles". (4) a phone icon and a GPS pin pass straight through the film with a green check. (5) benefits, one per line, each with one icon animating: a steering wheel going from red to normal, a sun glare streak fading, a seat and dash with a shield. Cut between these and real clips of tinted cars. (6) a 2-step card: "about 2 hours" with a clock, "windows up a few days" with a window icon. (7) offer card over a real clip of a finished car: "$299 - all 5 side and back windows", small line "Cars + small SUVs. Trucks and big SUVs priced by size.", "Lifetime warranty on the film", then PRECISION TINTZ and "2200 Chambers Rd, Aurora". No percentages anywhere. Render to b1-pt.mp4. Then make a second version that starts with the steering-wheel scene first (the feeling) and the sun scene second, to b1-pt-v2.mp4.

### B2 - On-Site Flooring: "What your carpet is hiding" (about 50 seconds)

**Footage:** real clips only - the 11/27 shoot at Chapo's house (NOT clips 016, 017 or 029) and the site media from 11/29.

**VOICEOVER:** Every step on old carpet pushes dirt, pet hair and spills deeper in. / Here's what's under there. The fibers hold the dirt. The pad underneath soaks up every spill. That's the smell that never leaves. / Luxury vinyl plank is a stack of layers: a clear wear layer on top, a printed wood look under it, and a solid core. The boards click together and float over your subfloor. No glue, no nails. / Spills sit on top, so you wipe them up. Nothing for dust and pet hair to hide in. And it looks like wood. / The floor is only as flat as what's under it, so the first thing we check is your subfloor. A thousand square feet takes about two days. / Install from $2 a square foot, labor. Free in-home estimate. Over 2,400 homes since 2010. On-Site Flooring Exchange. Link below.

**CHECK WITH CHAPO before it runs:** is fixing an uneven subfloor part of the price or extra? (The video only says we check it.)

**PASTE INTO CLAUDE CODE:**

Using /hyperframes:hyperframes, make a vertical video, 1080x1920, 30 fps, timed to vo.m4a (transcribe first, time scenes and captions to the words). Use my real clips in ./clips for every room and floor shot. Look: clean daylight explainer, warm light background (#F3EFE8), dark brown-gray text (#2B2621), accent warm wood (#B07A45) and one accent green (#3BAA6E) for "good". Captions: bottom, white text in a dark rounded box. Title top-left in small caps: WHAT YOUR CARPET IS HIDING. Scenes: (1) a real clip of old carpet, slow push-in, small dust particles rising. (2) cross-section diagram: carpet fibers on top with dirt dots trapped between them, a thick sponge-like pad, then the subfloor; a blue drop falls and soaks down into the pad and spreads. (3) cross-section of a vinyl plank: 3 layers build up from the bottom, labeled CORE, WOOD LOOK, WEAR LAYER; two planks slide and click together (show a small click mark), then the floor floats over a subfloor line. (4) benefits, one per line with one icon each: a drop sitting on top and wiped away, a paw print with a green check, a dust cloud with nowhere to settle; cut to real clips of the finished floor. (5) a level tool on a subfloor line with a green check; a card "1,000 sq ft = about 2 days". (6) offer card over a real finished-floor clip: "Install from $2/sq ft (labor)", "Free in-home estimate", "2,400+ homes since 2010", then ON-SITE FLOORING EXCHANGE. Render to b2-onsite.mp4. Then a second version that opens on the spill-soaking-into-the-pad scene first, to b2-onsite-v2.mp4.

# STYLE C - THE PAPER EXPLAINER (Luke) - Elevate, organic

The sticker: pick one clear photo of you (waist up), put it in the folder as me.jpg. The prompt cuts you out with your kit's person cut-out tool and uses you as a small sticker, like Luke's clay figure.

### C1 - "Why your ads stop working" (about 45 seconds)

**Only post this after the next client shoot is filmed this way** (5 openings, 2 middles, 2 endings). It has to be true when it goes up.

**VOICEOVER:** Most local businesses run one ad. That's why it stops working. / Every ad is three parts: the first three seconds, the middle, and the ending. / So when we film a shop, we don't film one ad. We film five openings, two middles and two endings. Five times two times two: twenty ads from one visit. / But we don't turn on all twenty. We test three at a time, and we keep the ones that book jobs. Not the ones with cheap clicks. / That's how we run ads for local businesses. Month to month. Link in bio.

**PASTE INTO CLAUDE CODE:**

Using /hyperframes:hyperframes, make a vertical video, 1080x1920, 30 fps, timed to vo.m4a (transcribe first, time scenes and captions to the words). Look: cream paper background (#EFE6D6) with light paper grain; titles in a bold black sans, centered near the top, with ONE word in a black box with cream text; simple flat icons; rounded cards with a thin dark outline; small dot grids. Captions: white bold text with a dark outline, centered in the lower third, 2 to 4 words. Cut me out of me.jpg with the person cut-out tool and use me as a small sticker (white sticker border, slight shadow) that pops in at the bottom-left in scenes 1 and 6. Scenes: (1) title "Most businesses run just ONE ad" (ONE boxed); a single ad card fades and shrinks. (2) title "Every ad = 3 parts"; three cards labeled OPENING, MIDDLE, ENDING slide in. (3) title "One visit = 20 ads"; dot grids: 5 orange dots, 2 blue dots, 2 green dots, then the math "5 x 2 x 2 = 20" with 20 in a black box, and the dots multiply into a 20-dot grid. (4) title "Test 3 at a time"; 3 of the 20 dots light up, 2 fade, 1 gets a BOOKED stamp and grows. (5) a crossed-out "cheap clicks" tag next to a "booked jobs" tag with a check. (6) end card: ELEVATE in black, "Month to month", "Link in bio". Render to c1.mp4. Then a second version where the title in scene 1 reads "Why your ads stop working after 2 weeks" (2 weeks boxed), to c1-v2.mp4.

### C2 - "Your ad isn't bad. Your first 3 seconds are." (about 40 seconds)

**VOICEOVER:** Your ad isn't bad. Your first three seconds are. / If nobody stops scrolling, nobody hears the rest. / Here are three openings that work for almost any local business. / One: call out who it's for. If you own a home in Littleton with old carpet, watch this. / Two: the wrong way. Most people pick a roofer the wrong way. / Three: the town and the job. Parker, we have two install dates left this month. Only say that one if it's true. / We test openings like these every week for the businesses we work with. Link in bio.

**PASTE INTO CLAUDE CODE:**

Using /hyperframes:hyperframes, make a vertical video, 1080x1920, 30 fps, timed to vo.m4a (transcribe first, time scenes and captions to the words). Same paper look as C1 (cream #EFE6D6, bold black titles with one boxed word, flat icons, rounded outlined cards, white outlined captions in the lower third). Use me from me.jpg as the sticker, bottom-left, in scenes 1 and 5. Scenes: (1) title "Your ad isn't the problem" with "isn't" boxed; a phone with a feed scrolling fast. (2) a stopwatch at 0:03 with the feed still scrolling past. (3) title "3 openings that stop the scroll"; three numbered cards stack in. (4) each card opens in turn and shows its example line typed out: card 1 "If you own a home in Littleton with old carpet...", card 2 "Most people pick a roofer the wrong way", card 3 "Parker: 2 install dates left this month" with a small note under it "only if it's true". (5) end card: ELEVATE, "Link in bio". Render to c2.mp4. Then a second version with the cards in the order 2, 1, 3, to c2-v2.mp4.

## What to judge them on

- A and C (Elevate, organic): the posts that get saves, shares, profile taps and DMs. Not likes.
- B (client ads): booked jobs, same as every client ad. Run each version next to the client's current best ad (2 ads per ad set), judged by the twice-weekly optimizer.
- The 750 idea, honestly: it's a filming method, not a launch plan. At your clients' budgets, 3 to 6 openings a month is a fair test. Film many, run a few, keep what books.

*Board row: see "Ad prompts - 3 reel styles" in Alex's rows. Sources for the claims checks: the research notes in the reel study Alex sent 12/4.*
