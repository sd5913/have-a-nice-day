# Little Cat Kitchen — first browser prototype

Current group-project prototype: prepare meals for different cat customers, stir ingredients into puree, serve, and receive a review. Earn XP and unlock additional ingredients.

## Open the game

Download the repository using **Code → Download ZIP**, then unzip it. Open **games/little_cat_kitchen/web/Play.html** in Chrome or Edge. GitHub's file viewer displays source code; download the file or repository before opening it.

The standalone Play.html contains the artwork and game code. Mouse controls work offline. Hand controls need internet to load MediaPipe and its hand model, plus camera permission. Camera frames are processed locally.

For editing the separate source files, start a server from the repository root:

```sh
python3 -m http.server 8000
```

Then visit http://localhost:8000/games/little_cat_kitchen/web/ . On Windows, `py -m http.server 8000` also works.

## Controls

- Drag an ingredient portion into the bowl; trays stay on the table.
- Match the food icons and portion counts on the order board.
- Choose **Mix ingredients**, then hold the button or hold the pointer and draw circles around the bowl.
- The finished bowl slides to the cat automatically. Read its review, then choose **Next guest**.
- Optional **Enable hand control**: show an open hand to begin, pinch to grab and release to drop. Circle around the bowl to stir. Switch back to mouse if tracking is unreliable.

## Progress

Five orders per day, served to four cat characters with a returning customer. Six ingredients are initially available; ingredient deliveries unlock at 20, 50 and 90 XP. Perfect meals earn 10 XP; other meals earn 5 XP without a deduction. XP, claimed deliveries, day number, each cat’s friendship and completed orders are saved in this browser. Correct orders add 20 friendship to that cat (maximum 100); wrong orders never subtract friendship. Refreshing resumes at the next unfinished order; ingredients in an unfinished bowl are not saved. Restart order retries only the unfinished order and keeps completed rewards. After five meals, the daily summary shows earned XP, friendship gains and claimed ingredient deliveries. Open the next day to receive fresh orders and returning-customer greetings.

## Files to edit

- `game.js`: orders, input, meal flow, stirring and serving positions.
- `progression.js`: cat profiles, preferences, XP and ingredient unlocks.
- `art-assets.js`: sprite extraction, expressions and small character motions.
- `style.css`: layout, bowl masking, visual layers and responsive sizing.
- `hand.js`: browser hand tracking and mouse-compatible input events.
- `assets/`: generated raster background, cat poses and ingredient sprites.
- `Play.html`: generated standalone copy; rebuild it with `python3 build_standalone.py` after changing source files.

The low-poly look uses raster artwork, not an interactive 3D model. Artwork was generated with OpenAI image generation and assembled into this prototype.

## Still to improve

- Cat eating alignment, animation continuity and bowl/food occlusion across all customers and screen sizes.
- Hand tracking reliability and onboarding.
- More polished character expressions and game pacing.
- Sound effects and background music.
- A designed opening/start screen.

This is a first prototype. The older Python implementation remains in the parent folder; root main.py does not launch this browser version.

## Checks

Run `node tests/regression.cjs` for order flow, quantities, saved XP, and hand-tracking recovery checks. Visual alignment and real-camera behavior still need browser testing.


## Customer entrance animations

Each customer now enters through the doorway before their order becomes interactive. Mochi, Pepper and Cloud reach up onto the counter; Maple makes a short upward hop and rests both paws on the edge. The torso remains behind the counter. Help/menu pauses also pause the entrance; completed meals and existing saves are preserved.

Download the complete repository ZIP and keep `Play.html` beside the `play-bundle` folder to play offline in a current Chrome, Edge or Safari. The launcher reconstructs the embedded game locally; it makes no network request. Do not download `Play.html` alone.

For development, serve this directory (for example `python3 -m http.server 8000`) and open `index.html`. Run `python3 build_standalone.py` to rebuild the offline launcher and its parts. `cat-entrance.js` owns the arrival renderer; gameplay starts and advances it using the existing paused game clock. Image data modules are under `entrance-assets/`; the artwork is AI-generated raster animation, not rigged 3D.


The animated day transitions run inside the live kitchen scene. The morning transition and each customer entrance play automatically.


## Cat journal and friend visits

Only met cats appear in the journal. A regular at 100 friendship can introduce a new friend on a later day. Introduction days still have exactly five different customers: three guests, the regular, then their friend. The pair enters with separate left/right lanes, sits together and receives one meal each. After their introduction, the new cat can return alone. Existing XP, friendship and visits are retained when migrating older six-order introduction saves.

Cat speech and reviews use cream speech bubbles above the speaking cat. All eight cats have personality-specific food comments and five rotating daily stories. Reviews remain for 4.5 seconds before automatically continuing; Next guest can continue sooner. No departure animation is used.

Delivery boxes animate their two new ingredients onto the table and disappear after landing. Ingredient availability advances from 6 to 8, 10 and 12 after the three deliveries. Correct meals award 20 friendship (capped at 100); XP rewards remain 10 for a correct order and 5 otherwise.

The offline launcher includes the team's music, sound effects, automatic dawn and daily summary transitions, plus the new character artwork. Keep all play-bundle parts with Play.html. Test-only QA pages and personal browser saves are not distributed.

Run all checks with:

```sh
node tests/regression.cjs
node tests/team-audio.cjs
node tests/inline-transitions.cjs
node tests/day-progression.cjs
node tests/friends.cjs
node tests/delivery.cjs
node tests/scene-lifecycle.cjs
```


## Opening UI and save controls — Chang Shu v0.10 integration

The main menu includes the v0.10 adaptive design, Continue, New Game with a confirmation dialog, a saved-day preview, illustrated How to Play, control settings and gameplay feedback effects. Continue resumes the existing progress without clearing it. Starting a new game only resets progress after confirmation. This UI is merged with the current five-guest days, cat journal, new friend visits, personality dialogue and team audio; the older generated bundle on the UI branch is replaced by a fresh build of the combined sources.
