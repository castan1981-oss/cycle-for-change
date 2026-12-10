# Brand read: the homepage hero as one take (`feat/hero-one-take`, `401e4b706`)

Read Wed Dec 9, 2026, by `brand-ambassador`, against CLAUDE.md §3 (the editorial homepage), §4 and §10, and my Oct 27
read of the hero (`2026-10-27-home-v9.md`).

Files gated (sha256, first 8): `hero-phone-13.mp4` `ab72a1d4`, `.webm` `ef99a7d4`, `.jpg` `a57e4341`;
`hero-wide-10.mp4` `2abdde91`, `.webm` `6477630b`, `.jpg` `29c833a6`, `.webp` `14b00189`, `.avif` `71ab09dd`.

What I looked at:
- All 156 frames of each film:
  - the horizon bands at full size, every second frame;
  - the left panel at half size, every second frame;
  - the right panel every fourth frame.
- A single-frame transient check on every frame of both films (it catches anything that shows for one frame only).
- 2x–6x zooms, frame by frame, on every shape I couldn't name at first look.
- The posters.
- The page shots at 390, 375, 1024 and 1440.

I didn't have his clips 001 and 029 (they're on the Mac), so the film files are the source here.

## BLOCK

1. **The wide film's first frame and its poster have an empty left panel.**
   - **What failed:** in `hero-wide-10` frame 0 (0.000–0.033 s), the whole 1134 × 960 left panel is solid tar: mean 20/255, std 2.2. From frame 1 on it's the road (mean about 130). The `.jpg`, `.webp` and `.avif` posters are frame 0, so all three carry it. The WebM does too.
   - **Why it blocks:**
     - The wide poster is the desktop LCP (it's preloaded).
     - Under reduced motion, Save-Data or a slow connection, it's all a desktop visitor ever sees: about 70% of the screen is a flat dark block with the mark and words on it, and the take is a strip on the right.
     - When the film plays, the left panel flashes tar for one frame on every loop. The seam's mean difference is 86.7, against a typical frame step of 8.
   - The page shots and the critic's read show the film playing, so neither caught it.
   - **Cause:** not his footage. Only the road leg's first frame is missing (the right panel is there in frame 0). That points to the road input's first frame arriving after t = 0 in the wide filter graph of `tools/hero-one-take.py`.
   - **What to cut:** frame 0 of the wide film (0.000–0.033 s), or re-render so frame 0 has the road. Then re-cut the three wide posters from the new frame 0.
   - **Re-check:** frame 0's left panel isn't tar, and the posters match it.

2. **No cars: not cleared. A pale oval on the far slope, in the wide film's left panel.**
   - **What failed:** a pale cap over a darker band, about 12 × 5 px, half behind brush, on the far hillside right of the rider.
     - It comes out from behind his helmet at frame 18 and drifts up to about x 550, y 428 by the end (from about x 530–575, y 455–465).
     - On screen from frame 18 to 156: 0.57 s to the end of the loop.
   - **Why I can't clear it:**
     - It doesn't grow over the 5.2 s while the camera rolls forward, so it's hundreds of metres off.
     - At that range its size fits a car parked at a house as well as it fits a roof or a pale rock.
     - In frames 120–156 it sits in a row of similar pale lozenges along that slope, which reads like rooftops. That's likely, not cleared.
   - **Precedent:** the Oct 27 read blocked a 14 × 9 px shape in an arched opening on the same grounds.
   - **On the page:** at 1440 it's under the scrim, between the caption line and the Give cards, about 11 CSS px wide.
   - **What to cut:** a time cut can't fix it, because it's there for all but the first 0.57 s.
   - **Ways out:**
     - Look at clip 001 (Apr 5, 2026) at camera resolution; the film scales it to 1707 wide.
     - Or Robert says what's on that slope.
     - Or another window or clip for the left panel.

## PASS

- **No cars, everywhere else: pass.**
  - **The take (phone film and right panel):**
    - Road, desert, saguaros and a rocky ridge.
    - The backs of road signs (plain grey, no text), frames 105–129.
    - At the left edge, frames 113–117: bare branches against a low cloud bank.
    - Nothing on the road behind him but the rider in the next line.
  - **The left panel:**
    - A house roofline on the horizon (x about 440–500, y 420–440). It stays about 30 px wide for all 5.2 s, so it's far off and building-sized.
    - A concrete mailbox pillar at the right kerb, frames 0–100. Its side marks can't be read, so no address shows.
    - Houses about a kilometre off in the valley, frames 96–120.
    - Birds in the sky, frames 76–80.
- **Faces: pass.** Only Robert is recognisable.
  - **Phone film, frames 3–21 (0.07–0.70 s):** a second rider in a white jersey is on the road behind him, right of his right hand (x about 450–560, y 500–600). The rider is about 30 × 60 px, face 8 px or less: far off, so fine under §10.
  - **Right panel:** the same rider, smaller, frames 5–21.
  - **Left panel:** the rider is seen from behind only, no face. The person filming is never in frame.
- **Logos: pass.**
  - GARMIN on his out-front mount is the one readable mark. At 390 × 844 it sits just under the plate's bottom-right corner (CSS x about 176–203, y 383–392), with a cap height of about 4 px.
  - The ASSOS mark on his chest is a logo with no word.
  - Both are his own gear, in frame, not typed. Neither reads as a partner lockup.
  - If the mark or caption ever moves, keep GARMIN from landing on or beside the plate.
- **Grade, filter, grain, slow motion, speed, vignette: pass.**
  - The tool uses fps 30, a Lanczos scale, a crop and the overlay, nothing else.
  - No held or doubled frames in either film.
  - His crank period is 22 frames, about 82 rpm, so it's real speed.
  - No vignette or grain.
  - The highest single-frame transients are his hand and passing rocks. No glitch frames.
  - The phone loop seam is about 3x a normal step: a jump within one take, like phone 8's.
- **Alt: pass.** "Robert riding at the camera in a yellow helmet and a teal jersey on a desert road, a big cloud sky behind him."
  - It's true of the phone poster (frame 0, mean difference 4.8 which is compression) and of the wide poster's right panel.
  - It says nothing about the left 70%. That's partial, as wide 9's alt was, not a block. Today that 70% is empty (block 1).
- **Words: pass.** The alt is the only new visible string. No banned or retired words.
- **Reads wrong at a glance: pass.**
  - At 390 and 375 his face is clear above the mark, and the mint kit reads as a jersey.
  - A large dark bird sits on the rocks at the left panel's right verge, frames about 84–136; its red head shows at 128–132. Under the scrim it reads as a dark lump. That's not a rule, so it's under For Robert.
- **Too polished: pass.** It's his selfie mount, his face, his kit, at real speed. One man's footage.
- **Lane Paint, the banned look, health, voice, two actions: pass.**
  - This commit changes only the film files, their paths, the alt, the cut tool and CLAUDE.md. No sheet or copy changed.
  - The first screen's five ways out are Robert's Nov 13 layout, not this change.

## For Robert

- A large dark bird, a vulture by its look, sits by the road in the left panel for about 1.7 s. Your call whether it stays.

## Wide 11: BLOCK

Read Wed Dec 9, 2026, at commit `5d0486ec4`. Files: `hero-wide-11.mp4` `42598496`, `.webm` `38304255`, `.jpg` `951f7047`, `.webp` `b4c5a4d6`, `.avif` `3467507c`.

What I looked at:
- All 156 frames of both encodes.
- Each panel mapped back, frame by frame: the left to `hero-wide-9`, the right to wide 10's right panel (the same take).
- All 88 left frames at half size, with zooms on the far road.

**BLOCK: the right panel judders, out 89–155 (2.97–5.20 s), in the MP4 and the WebM.**
- **What failed:**
  - Out 0–88 are take frames 0–88, each once.
  - From out 89, every third frame repeats the one before (a step of 0.2–0.7, against about 5 normally), and then a frame is skipped.
  - Held: out 89, 92, 95 … 155 (23 frames). Never shown: take frames 89, 92, 95 … 155.
- **What it looks like:** his face stutters for the back 2.2 s of every loop. That's the same hold-and-skip I blocked in v9 on Oct 27.
- **Cause:** not his footage. Wide 10's right panel and `hero-phone-13` move on every frame. It came in where wide 11 was assembled from wide 10's right panel; that's where the second pass of the left panel starts.
- **What to cut:** nothing. Re-assemble so out k shows take frame k for all 156 frames, then re-check that no right-panel step falls under about 1.5.

**PASS on everything you asked:**
- **Frame 0 is full on both panels.**
  - Left: mean 140, std 40. Right: mean 101.
  - The `.jpg`, `.webp` and `.avif` posters are frame 0: 2.5–2.6/255 from it on each panel, against 10.4 from frame 1.
  - The WebM matches the MP4 frame for frame: worst 3.6, where a one-frame offset would cost 7.4.
- **No blank or doubled frames at 87/88 or 155/0.**
  - Out 0–87 are wide 9's left frames 0–87, and out 88–155 are its frames 0–67, each once, in order.
  - The second pass matches the first within 2.8/255.
  - No left-panel frame is held anywhere.
- **The seams are cuts.**
  - 87→88 is wide 9's own loop cut (the wheel to the road). The right panel runs straight through it (a step of 7.9, against a median of 4.5).
  - 155→0 cuts the tunnel (wide 9 frame 67) to the road, on the same frame as the take's own loop jump (20.4). So the screen cuts once.
  - Both read as shot changes, not glitches.
- **Nothing new in the left panel against my Oct 27 read.**
  - The road: his shadow, the gate pillar with its call box, houses, posts, the road curving into trees.
  - The tunnel cropped low: bars, legs, the bright exit.
  - The wheel shot: his leg and shoe, the grass verge and kerb, a manhole cover.
  - No vehicle, and no face but his.
  - Clip 001 and the bird are gone.
  - `hero-wide-9.mp4` in git (`9ca67b2f`, since `aea7aac3a`) isn't the build I hashed on Oct 27 (`e0386b62`). So I re-read its 88 frames as they appear here rather than leaning on the hash.
- **Alt: pass.** It's unchanged and still true of the phone poster and the wide poster's right panel. It says nothing about the left panel, which is partial, as before.

## Wide 11, rebuilt: PASS

Read Wed Dec 9, 2026, at commit `3a04a7c56`. Files: `hero-wide-11.mp4` `10616ac5`, `.webm` `57747291`, `.jpg` `fe149d26`, `.webp` `fdbc7d60`, `.avif` `7dfc5adb`. Both are 156 frames at 30 fps, 1620 × 960.

- **The judder is gone (my block is cleared), in both encodes.**
  - The right panel maps out k to take frame k for all 156 frames, in the MP4 and the WebM. That's no hold and no skip. Worst match 3.4/255; the next-best is at least 1.35 worse.
  - The right panel's smallest frame step is 2.8 in the MP4 and 3.2 in the WebM, against a median of 4.7–5.2. The held frames stepped 0.2–0.7.
- **Left panel: the mapping holds.**
  - Out 0–87 are wide 9 frames 0–87, and out 88–155 are frames 0–67, each once, in order, in both encodes.
  - No left-panel frame is held: the smallest step is 2.8.
- **The seams are still cuts.**
  - 87→88 is wide 9's own cut, with the right panel running straight through it (a step of 8.0).
  - 155→0 cuts the left panel and the take's loop on the same frame (100.4 and 19.4).
  - No blank, doubled or blended frame. The gutter is tar.
- **Frame 0 and the posters.**
  - Frame 0 is full on both panels (left mean 139, std 40).
  - The `.jpg`, `.webp` and `.avif` posters are frame 0: 2.1–2.4/255 from it on each panel, against 10.1–10.3 from frame 1.
- **WebM against MP4:** frame for frame, worst 3.2, where a one-frame offset costs 7.2.
- **The rest of my Wide 11 pass stands.** The picture is the same as the read above (the same wide 9 frames, the same take), so the cars, faces, alt and seam findings carry over unchanged.
