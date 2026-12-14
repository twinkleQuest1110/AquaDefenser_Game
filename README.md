# 🌊 Aqua Guardians

**Defend the Heart of the Ocean** — an underwater tower defense game that runs in your browser.

**[▶ Play Now](https://aquadefensergame.vercel.app/)** · [Source Code](https://github.com/twinkleQuest1110/AquaDefenser_Game)

## Overview

Protect the glowing **Ocean Core** (100 HP) from 10 waves of sea creatures. Place towers, earn coins by defeating enemies, and upgrade your defenses. Survive every wave to win. If the Core's HP reaches 0, the game is over.

All graphics are drawn in code on an HTML5 Canvas, so no external image assets are needed.

## Towers

| Tower | Cost | Role |
|---|---|---|
| 🪸 Coral Shooter | 75 | Fast-firing basic projectiles |
| 💧 Bubble Blaster | 110 | Area-of-effect splash damage |
| ⚡ Electric Turret | 150 | Chain lightning across multiple enemies |
| 🔱 Harpoon Launcher | 130 | Long range, high damage, slow fire |

Each tower has 3 upgrade levels and can be sold for 60% of your total investment.

## Enemies

| Enemy | Trait |
|---|---|
| Reef Crawler | Slow and weak, arrives in large numbers |
| Shadow Eel | Fast, low HP |
| Armored Crab | Tank: high HP, slow |
| Venom Jellyfish | Medium threat |
| Abyssal Leviathan | **Boss**: massive HP, heavy damage (waves 5, 8 and 10) |

## Controls

| Action | Control |
|---|---|
| Place tower | Select in panel, then click a valid cell |
| Cancel placement | Right-click or `Esc` |
| Select / upgrade / sell | Click a placed tower, then use the info panel |
| Pause | `P` or ⏸ button |
| Skip wave countdown | `Space` or Skip button |
| 2× speed | `2` or speed button |

## Features

- 10 waves, 5 enemy types, 4 tower types
- 60 FPS Canvas rendering with an animated underwater scene
- Splash damage, chain lightning and harpoon mechanics
- Tower upgrades and selling
- Score tracking with best score saved in LocalStorage
- Start, Pause, Game Over and Victory screens
- Keyboard shortcuts and a desktop/laptop responsive layout

## Tech Stack

React 19 · Vite 8 · HTML5 Canvas · CSS3 · JavaScript (ES6+) · Lucide React · LocalStorage

## Project Structure

```
src/
├── components/   # Menu, game screen, HUD, tower panel, overlays, settings
├── game/         # GameEngine, Enemy, Tower, Projectile, WaveManager, CollisionManager
├── hooks/        # useGame.js: bridges the engine and React state
├── utils/        # constants, helpers, LocalStorage persistence
├── styles/       # global.css
├── App.jsx       # Screen switcher
└── main.jsx      # Entry point
```

## Run Locally

Requires Node.js 18+ and npm 9+.

```bash
git clone https://github.com/twinkleQuest1110/AquaDefenser_Game.git
cd AquaDefenser_Game
npm install
npm run dev
```

For a production build: `npm run build && npm run preview`

## Author

Built by **Twinkle Soni** as a B.Tech Computer Science and Engineering project at Indore Institute of Science & Technology.
