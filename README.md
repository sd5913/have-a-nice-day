# Little Cat Kitchen

## Final Playable Download / 最终版下载

**[Download the final playable game / 下载最终可玩版](https://github.com/sd5913/have-a-nice-day/archive/7558d589f56990ba66a77cb1cc1a23fba55fc67d.zip)**

For teachers and reviewers: download this package, extract the entire ZIP, and open **Play.html** in Chrome or Edge. Keep **play-bundle/** beside it. No Python setup is required. Mouse play works offline; hand controls need internet and camera permission.

老师及评审请使用上面的最终版下载链接。完整解压后直接打开 **Play.html**，保留旁边的 **play-bundle/** 文件夹。无需安装 Python。此下载固定到已打包的版本，不会混入旧原型或后续源码改动。

The source repository below is for development; it is not the review package.

## Source Repository Setup

1. [Download the project ZIP](https://github.com/sd5913/have-a-nice-day/archive/refs/heads/main.zip) and extract it.
2. Open `games/little_cat_kitchen/web/Play.html` in a current version of Chrome or Edge. Keep the `play-bundle` folder beside `Play.html`.
3. Play offline with a mouse, or choose **Enable hand control** with an internet connection and grant camera permission.

See the [browser game guide](games/little_cat_kitchen/web/README.md) for controls and local development instructions.

## Repository Layout

- `games/little_cat_kitchen/web/` — current browser game, offline launcher, images, audio, build scripts and browser checks.
- `games/little_cat_kitchen/design/` — original artwork, animation source sheets and team design documents.
- `games/little_cat_kitchen/` — earlier Python prototype, preserved for reference.
- `utils/`, `tests/` and root Python files — shared hand input, utilities and Python checks.

The repository ZIP includes all game files. Keep the extracted folders together so relative asset paths continue to work.

## Weekly Progress

The [GitHub Projects board](https://github.com/orgs/sd5913/projects/32) contains our weekly iterations and dated tutor review cards with progress, feedback, and next steps.

## Game Concept

Little Cat Kitchen is a gesture-based 3D cozy cooking game that combines natural hand interaction, virtual pet experiences, and casual cooking gameplay.

Players take on the role of a chef in a small cat restaurant, preparing personalized meals for different cat customers. Using real-time webcam-based hand tracking, players can select, grab, move, and mix ingredients to fulfill customer orders.

The game aims to create a warm, relaxing, and emotionally engaging experience through intuitive interaction, playful characters, and a cozy low-poly 3D environment.

## Core Gameplay

Players complete cooking orders through a continuous gameplay loop:

1. Welcome a cat customer as they walk in and settle at the counter.
2. Check the customer's food order and preferences.
3. Select and grab ingredients using hand gestures.
4. Place the ingredients into the cooking bowl.
5. Mix the ingredients and serve the meal.
6. Receive customer feedback, star ratings, and experience points.
7. Serve five cats in total, review the day, and open the next day. Friend pairs count as two of the five cats.

Days continue without a fixed ending or a three-day finale. Returning customers, new orders and friendships provide the ongoing progression.

## Key Features

### Gesture-Based Interaction

Real-time webcam-based hand tracking allows players to interact with virtual objects through natural hand movements without requiring additional physical controllers.

### Interactive Cooking System

Players select, grab, move, and combine different ingredients according to customer orders.

### Cat Character System

Different cat customers have unique appearances, personalities, food preferences, and reactions, creating a more personalized and emotionally engaging experience.

### Order and Feedback System

Visual order boards show ingredient types and portion counts. After tasting, cats give star ratings and personality-specific feedback. Incorrect orders list missing and extra ingredients with exact quantities on separate lines.

### Progression System

Experience and friendship are separate. Correct orders earn 10 XP and up to 20 friendship with the served cat (maximum 100); other orders earn 5 XP and do not reduce friendship. Ingredient deliveries become available at 20, 50 and 90 XP. Open each delivery to add two ingredients, expanding the available selection from 6 to 8, 10 and 12. Locked ingredients retain a translucent reserved position until unlocked.

### Cat Journal and Friend Visits

The game includes eight cats. The journal opens progressively as cats are met, showing personalities, food preferences, friendship and recorded visits. A regular at 100 friendship can introduce a new friend on a later day. They arrive in separate lanes, sit together and are served one at a time; later the new friend can visit alone. The daily total remains five cats. Dialogue varies by personality and rotates across days.

### Save and Continue

Progress is saved in the current browser, including the day, XP, claimed deliveries, completed orders, friendship and visits. Continue resumes saved progress. New Game clears progress only after confirmation. Ingredients in an unfinished bowl are not saved. Browser storage is local and is not synchronized between devices.

### Alternative Control System

The game supports both hand gesture interaction and traditional mouse controls to improve accessibility and flexibility.

## Interaction Design

| Interaction | Function |
| --- | --- |
| Hand Movement | Control the virtual cursor |
| Pinch | Grab an ingredient |
| Hold and Move | Move the selected ingredient |
| Release | Drop the ingredient into the bowl |
| Mix Ingredients | Combine the selected ingredients |
| Serve | Deliver the prepared meal to the customer |

## Visual & Art Direction

- Low-poly 3D visual style
- Warm and soft color palette
- Cozy kitchen environment
- Stylized cat characters
- Interactive food and ingredient assets
- Playful UI elements
- Character animations and visual feedback

The visual direction emphasizes comfort, warmth, simplicity, and emotional connection rather than competition or time pressure.

## Audio & Visual Experience

Sound effects, character reactions, animations, and visual feedback are designed to strengthen the connection between player actions and the virtual environment.

These elements contribute to an intuitive, responsive, and immersive cooking experience.

## Design Objectives

- Explore natural interaction through computer vision and hand tracking.
- Create an intuitive and accessible gesture-based gameplay experience.
- Encourage emotional engagement through virtual cat characters.
- Integrate game mechanics, UI/UX design, animation, and audiovisual feedback.
- Develop a cohesive and enjoyable cozy gaming experience.

## Development Status

- [x] Game concept and creative direction
- [x] Game cover design
- [x] Main menu visual design
- [x] Low-poly 3D environment
- [x] Cat character design
- [x] Food and ingredient assets
- [x] Core cooking mechanics
- [x] Real-time hand tracking
- [x] Customer order system
- [x] Customer feedback and rating system
- [x] Experience and ingredient progression
- [x] Alternative mouse controls
- [x] Sound effects
- [x] Illustrated How to Play and control settings
- [x] Save and resume with a saved-day preview
- [x] Cat journal for customer profiles
- [x] Customer entrance animations, dawn transitions, and end-of-day summaries

## Credits

- **Sound effects** — [Pixabay Audio](https://pixabay.com/sound-effects/)

## Team & Responsibilities

| Team Member | Roles & Responsibilities |
| --- | --- |
| **Chang Shu** | UI/UX Design, Game Interface Design & Animation Design |
| **Li Xinyang** | Gameplay & Game Mechanics Design, Game Art Design, Game Programming & Hand Gesture Tracking |
| **Lin Tianmiao** | Visual Effects (VFX), Sound Design (SFX) & Game Iteration Documentation |
| **Lindes** | Start Screen Animation Design |

## Academic Project

**Course:** SD5913

**Programme:** MSc in Innovative Multimedia Entertainment

**Institution:** The Hong Kong Polytechnic University

**Year:** 2026
