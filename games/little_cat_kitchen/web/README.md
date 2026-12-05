# Little Cat Kitchen — browser game

Prepare meals to match cat orders, mix and serve them, build friendships, and welcome new visitors across open-ended days. The visual style uses low-poly raster artwork rather than interactive 3D models.

## Run the latest game

Download the repository using **Code → Download ZIP** and extract it. Open **games/little_cat_kitchen/web/Play.html** in Chrome or Edge. Keep the entire **play-bundle/** folder beside it; Play.html alone is not the complete game. GitHub's file viewer displays source code rather than running the game.

Mouse play works offline. Optional hand controls require internet to load MediaPipe and its model, plus camera permission. Camera frames are processed locally.

For development, run this from the repository root:

```sh
python3 -m http.server 8000
```

Visit http://localhost:8000/games/little_cat_kitchen/web/ . On Windows, `py -m http.server 8000` also works. The root Python runner is an older hand-input demo and does not launch the browser game.

## Play and controls

- Wait for the cat to enter and settle at the counter, then read its order.
- Drag ingredient portions into the bowl with the mouse. Trays replenish; match both ingredient types and quantities.
- Use Undo before mixing to remove the last portion.
- Choose **Mix ingredients**, then follow the stirring control or move the held pointer around the bowl.
- The prepared meal is served automatically. Cats taste it and give a review. Reviews advance automatically; **Next guest** can continue sooner.
- With **Enable hand control**, show an open hand first, pinch to grab, release to drop, and circle to stir. Mouse controls remain an alternative.

Wrong-order reviews report missing and extra ingredients with exact quantities on separate lines.

## Days, XP and ingredient deliveries

Each day serves exactly **five cats**, including both cats in a friend introduction. After the daily summary, open the next day for fresh orders. There is no fixed ending or three-day finale.

Correct orders earn **10 XP**; other orders earn **5 XP** without a deduction. Start with six ingredients. Deliveries become available at **20, 50 and 90 XP**; opening each adds two ingredients, progressing through **6 → 8 → 10 → 12**. The box disappears after the ingredient animation lands. Locked ingredients keep a translucent reserved table position with the original small lock indicator.

## Friendship, journal and new friends

Correct orders add up to **20 friendship** to the served cat, capped at **100**. Incorrect orders do not subtract friendship. Friendship is separate from XP.

The game includes Mochi, Pepper, Maple, Cloud, Cocoa, Domino, Sesame and Latte. Journal entries open progressively as cats are met and show personality, preferences, friendship and recorded visits.

A regular at 100 friendship can introduce a friend on a later day. The pair enters in separate left/right lanes, sits together and receives one meal per cat. Their introduction counts within the five-cat daily total. Once introduced, the new friend can return alone.

Speech bubbles appear above the speaking cat. Greetings, food comments and reviews reflect each cat's personality; daily stories rotate across days rather than remaining identical every day. No departure animation is used.

## Saves and starting over

The main menu includes **Continue**, **New Game**, a saved-day preview, illustrated **How to Play**, and control settings.

Progress is saved in this browser: XP, deliveries, day, completed orders, friendship and visits. Continue retains that progress. Refresh resumes the unfinished order; ingredients in an unfinished bowl are not saved. Restarting an unfinished order retains completed rewards. New Game resets progress only after confirmation. Saves do not synchronize across browsers or devices.

## Current source files

- `game.js`: orders, input, meal flow, stirring and serving.
- `progression.js`: profiles, daily plans, friendship, XP and unlocks.
- `cat-journal.js`: journal interface.
- `cat-entrance.js` and `friends-runtime.js`: arrivals and character animation.
- `art-assets.js` and animation asset modules: sprite extraction and artwork.
- `style.css`, `ui.css` and `ui.js`: layout, main menu, controls and visual feedback.
- `hand.js`: hand tracking.
- `assets/`: browser images, sound effects and transition media.
- `Play.html` and `play-bundle/`: offline distribution.

After changing source files, rebuild with `python3 build_standalone.py`. Keep the generated launcher and bundle together. Artwork was generated with OpenAI image generation and assembled into the game. Team design documents and editable source images remain in the parent `design/` folder; the obsolete Python image pack has been removed.

## Team UI and audio integration

Chang Shu's v0.10 opening UI is integrated with the current gameplay, journal, friend visits and team audio. The game includes music, ingredient interaction effects, cat sounds, doorway ambience, morning transitions and daily summaries. Continue and New Game retain their confirmation and save behavior.

## Validation

Run the browser logic checks from this directory:

```sh
for test in tests/*.cjs; do node "$test" || exit 1; done
```

These cover saved progression, order quantities, daily limits, friend introductions, deliveries, dialogue, menu behavior and scene lifecycle. Animation alignment across screen sizes, sound playback and real-camera hand tracking still require browser playtesting. The older Python implementation in the parent directory remains reference code.
