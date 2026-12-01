# Cat entrance animation preview

Standalone work-in-progress preview for Mochi, Pepper, Maple and Cloud. This does not replace the production game.

## Open

Download this branch using Code → Download ZIP, extract it, then open `games/little_chef/design/cat-entrance-preview/index.html` in Chrome. Keep the `assets` folder next to the HTML file. GitHub's file viewer shows source code; it does not play the animation.

Choose a cat, use Replay, or drag the timeline to inspect a pose. No camera, installation or server is required.

## Included

- Eight-pose side walking cycles for all four cats.
- Side entry, moving turn, forward walk, counter occlusion and personality-specific reveal.
- Maple makes a short upward hop and rests both front paws on the counter; the torso stays behind it.
- The turning segment keeps moving into the room instead of holding a fixed position.

Assets are AI-generated raster sprites and the existing kitchen artwork, embedded in JavaScript data URLs so local canvas processing works without a server. Timing and poses remain subject to visual refinement. These are raster animations, not rigged 3D models.

Only this preview directory is added; production gameplay, save data and teammates' UI/audio/video files are untouched.
