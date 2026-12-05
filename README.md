# Little Cat Kitchen

## Play the Game

1. [Download the project ZIP](https://github.com/sd5913/have-a-nice-day/archive/refs/heads/main.zip) and extract it.
2. Open `games/little_cat_kitchen/web/Play.html` in a current version of Chrome or Edge. Keep the `play-bundle` folder beside `Play.html`.
3. Play offline with a mouse, or choose **Enable hand control** with an internet connection and grant camera permission.

See the [browser game guide](games/little_cat_kitchen/web/README.md) for controls and local development instructions.

## Repository Layout

- `games/little_cat_kitchen/web/` — current browser game, offline launcher, images, audio, build scripts and browser checks.
- `games/little_cat_kitchen/design/` — original artwork, image asset pack and team design documents.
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

1. Welcome a cat customer.
2. Check the customer's food order and preferences.
3. Select and grab ingredients using hand gestures.
4. Place the ingredients into the cooking bowl.
5. Mix the ingredients and serve the meal.
6. Receive customer feedback, star ratings, and experience points.
7. Welcome the next customer and unlock new ingredients.

## Key Features

### Gesture-Based Interaction

Real-time webcam-based hand tracking allows players to interact with virtual objects through natural hand movements without requiring additional physical controllers.

### Interactive Cooking System

Players select, grab, move, and combine different ingredients according to customer orders.

### Cat Character System

Different cat customers have unique appearances, personalities, food preferences, and reactions, creating a more personalized and emotionally engaging experience.

### Order and Feedback System

Visual order boards communicate customer requirements. After serving a meal, players receive star ratings and personalized feedback from the cat customer.

### Progression System

Players earn experience points by completing orders, allowing them to unlock additional ingredients and expand their cooking possibilities.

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
