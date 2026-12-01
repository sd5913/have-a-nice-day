# Little Cat Kitchen — first browser prototype

Current group-project prototype: prepare meals for different cat customers, stir ingredients into puree, serve, and receive a review. Earn XP and unlock additional ingredients.

## Open the game

Download the repository using **Code → Download ZIP**, then unzip it. Open **games/little_chef/web/Play.html** in Chrome or Edge. GitHub's file viewer displays source code; download the file or repository before opening it.

The standalone Play.html contains the artwork and game code. Mouse controls work offline. Hand controls need internet to load MediaPipe and its hand model, plus camera permission. Camera frames are processed locally.

For editing the separate source files, start a server from the repository root:

```sh
python3 -m http.server 8000
```

Then visit http://localhost:8000/games/little_chef/web/ . On Windows, `py -m http.server 8000` also works.

## Controls

- Drag an ingredient portion into the bowl; trays stay on the table.
- Match the food icons and portion counts on the order board.
- Choose **Mix ingredients**, then hold the button or hold the pointer and draw circles around the bowl.
- The finished bowl slides to the cat automatically. Read its review, then choose **Next guest**.
- Optional **Enable hand control**: show an open hand to begin, pinch to grab and release to drop. Circle around the bowl to stir. Switch back to mouse if tracking is unreliable.

## Progress

Five orders per day, served to four cat characters with a returning customer. Six ingredients are initially available; ingredient deliveries unlock at 20, 50 and 90 XP. Perfect meals earn 10 XP; other meals earn 5 XP without a deduction. XP, claimed deliveries, day number, each cat’s friendship and completed orders are saved in this browser. Correct orders add 5 friendship to that cat (maximum 100); wrong orders never subtract friendship. Refreshing resumes at the next unfinished order; ingredients in an unfinished bowl are not saved. Restart order retries only the unfinished order and keeps completed rewards. After five meals, the daily summary shows earned XP, friendship gains and claimed ingredient deliveries. Open the next day to receive fresh orders and returning-customer greetings.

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

Each customer now enters through the doorway before their order becomes interactive. Mochi, Pepper and Cloud reach up onto the counter; Maple makes a short upward hop and rests both paws on the edge. The torso remains behind the counter. Use **Skip entrance** to begin cooking immediately. Help/menu pauses also pause the entrance; completed meals and existing saves are preserved.

Download the complete repository ZIP and keep `Play.html` beside the `play-bundle` folder to play offline in a current Chrome, Edge or Safari. The launcher reconstructs the embedded game locally; it makes no network request. Do not download `Play.html` alone. Video transitions still use the existing files under `assets/transition animations/`.

For development, serve this directory (for example `python3 -m http.server 8000`) and open `index.html`. Run `python3 build_standalone.py` to rebuild the offline launcher and its parts. `cat-entrance.js` owns the arrival renderer; gameplay starts and advances it using the existing paused game clock. Image data modules are under `entrance-assets/`; the artwork is AI-generated raster animation, not rigged 3D.


Day-transition videos play inside the kitchen scene, rather than in a fullscreen dialog. The customer entrance plays automatically without a Skip entrance button.
