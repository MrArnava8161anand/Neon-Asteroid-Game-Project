# Neon Asteroids — Eagle Protocol

A high-performance, 60 FPS retro-futuristic **Asteroids** arcade game built directly for the browser using the native **HTML5 Canvas API** and **Web Audio API**—with zero external game engines or audio assets.

Pilot the swept-wing **Eagle Interceptor** through non-Euclidean wrap-around space, shatter procedurally generated mineral-veined asteroids, battle alien saucers, and climb the persistent local Hall of Fame.

---- 

## Project Overview

**Neon Asteroids** modernizes the classic 1979 arcade shooter with smooth 60 FPS vector-and-gradient rendering, momentum-based 360° flight physics, procedural geological asteroids, and a real-time synthesized chiptune soundtrack. Every visual element (from the Eagle starfighter and deep-space nebula to craters, explosions, and radar) and every sound effect (lasers, thruster rumble, UFO warbles, and looping music) is generated programmatically at runtime.

This game is made with the help of Google AIStudio & my knowledge . Learned about the surface knowledge of the tech used in building of the game .
Deployment is done through VERCEL app .

This game can be played on laptop / desktop only . 

---

## Key Features

- **Eagle-Class Interceptor Ship**: Custom-drawn swept-wing starfighter featuring metallic hull shading, gold wing crests, an illuminated glass cockpit canopy, twin wing cannons, muzzle flashes, and multi-layered plasma afterburners.
- **Unique Procedural Space Rocks**: Every asteroid is uniquely generated with multi-octave craggy silhouettes, 3D directional lighting, recessed impact craters, and geological veins across four distinct compositions:
  - **Basalt (`standard`)** — Slate rocky meteorites with cyan highlights
  - **Iron-Nickel (`metallic`)** — High-density titanium/steel ore rocks
  - **Aether Geode (`crystal`)** — Golden crystal-veined bonus asteroids
  - **Volcanic Core (`plasma`)** — Fast-splitting magenta magma asteroids
- **Continuous Wrap-Around Boundaries**: Crossing any screen edge (top, bottom, left, or right) seamlessly teleports the ship, asteroids, bullets, and power-ups to the opposite side—with edge ghost rendering so transitions never pop.
- **Progressive Sector Difficulty**: Waves scale in asteroid count, drift speed, rock composition, and hostile **Alien Saucers** (large saucers and precision-sniping small interceptors).
- **Real-Time Procedural Audio Engine**:
  - Two looping music modes: **Chiptune Synth** (16-step arpeggio + bassline + drums) and **Classic Heartbeat** (dynamic two-tone pulse whose tempo rises as threat increases).
  - Synthesized SFX for normal/spread/rapid lasers, explosions, thruster rumble, hyperdrive warp, shields, and extra lives.
- **Pilot Callsign & Persistent Leaderboard**: Enter your pilot name before launch, track combat stats (sector reached, accuracy, asteroids shattered, time survived), and automatically log qualifying top-10 scores to `localStorage`.
- **Combat Power-Ups & Tactical Systems**:
  - **Shield `[S]`**, **Triple Spread Cannon `[3]`**, **Rapid Laser `[R]`**, **EMP Nuke**, and **Extra Reserve `[1UP]`**.
  - **Hyperdrive Warp** (`Shift` / `H`) for emergency teleportation, combo multipliers (`x1`–`x4`), killstreak bonuses, and a live **Tactical Radar Minimap**.
- **Retro CRT Mode & Cross-Device Controls**: Toggleable CRT scanlines/vignette, full keyboard support, and an automatic on-screen touch controller for mobile/tablet devices.

---

## Tech Stack & What Each Technology Is Used For

| Technology | Purpose in This Project |
| :--- | :--- |
| **React 19** | Manages high-level UI state (`MENU`, `PLAYING`, `PAUSED`, `GAMEOVER`), overlays, modals, and synchronization with the game engine via hooks and callbacks. |
| **TypeScript** | Provides strict static typing across game entities (`Asteroid`, `Ship`, `Bullet`, `UFO`, `PowerUp`, `GameStats`), engine callbacks, and React components. |
| **HTML5 Canvas API (`2D`)** | Drives the 60 FPS `requestAnimationFrame` render loop—drawing the Eagle ship, procedural cratered asteroids, nebula gradients, starfield warp streaks, particles, and tactical radar with HiDPI (`devicePixelRatio`) scaling. |
| **Web Audio API** | Synthesizes all sound effects and looping chiptune/heartbeat background tracks in real time using oscillators, gain envelopes, biquad filters, and noise buffers—requiring zero external `.mp3`/`.wav` files. |
| **Tailwind CSS v4** | Powers responsive styling for the HUD, Start Screen, Pause Menu, Game Over summary, Leaderboard, and Touch Controls. |
| **Vite** | Handles fast local development bundling, TypeScript transpilation, and optimized production builds. |
| **Lucide React** | Supplies crisp vector icons for the HUD controls, modals, and mobile touch pads. |
| **Browser `localStorage` API** | Persists the player's Pilot Callsign and Top-10 Hall of Fame records locally across browser sessions. |
| **Google Fonts (`Orbitron`, `Audiowide`, `Chakra Petch`)** | Delivers high-contrast sci-fi display typography with `tabular-nums` alignment for live HUD scores and telemetry. |

---

## Controls

| Action | Keyboard | Touch (Mobile) |
| :--- | :--- | :--- |
| **Rotate 360°** | `A` / `D` or `←` / `→` | Left / Right buttons |
| **Momentum Thrust** | `W` or `↑` | Thrust button |
| **Reverse Airbrakes** | `S` or `↓` | Brake button |
| **Fire Plasma Cannon** | `Spacebar` | Target fire button |
| **Hyperdrive Warp** | `Shift` / `H` / `E` | Lightning warp button |
| **Pause / Resume** | `P` or `Esc` | HUD Pause button |
| **Mute / Unmute Audio** | `M` | HUD Speaker button |

---

## Project Structure

```text
├── index.html                    # Entry HTML & Google Fonts setup
├── src/
│   ├── App.tsx                   # Main app state, engine lifecycle & modal orchestration
│   ├── index.css                 # Tailwind CSS v4 imports, custom fonts & glow/CRT styles
│   ├── game/
│   │   ├── AsteroidsEngine.ts    # Core 60fps physics, wrap-around, AI & Canvas 2D renderer
│   │   ├── audio.ts              # Web Audio API sound effects & looping chiptune engine
│   │   ├── leaderboard.ts        # localStorage persistence for top pilot scores
│   │   └── types.ts              # TypeScript interfaces for entities, stats & inputs
│   └── components/
│       ├── StartScreen.tsx       # Pilot callsign input, audio toggle & mission launch
│       ├── ArcadeHUD.tsx         # Live score, combo multiplier, reserves, sector & toggles
│       ├── GameOverModal.tsx     # Mission summary, auto-recorded rank & instant Play Again
│       ├── LeaderboardModal.tsx  # Persistent Hall of Fame rankings
│       ├── PauseOverlay.tsx      # Pause menu (Resume, Restart, Controls, Main Hangar)
│       ├── HelpModal.tsx         # Flight manual & power-up reference
│       └── TouchControls.tsx     # On-screen controls for touch devices
└── packa
ge.json

--

## AUTHOR 

**ARNAVA ANAND**

