# 🌊 Aqua Guardians
### *Defend the Heart of the Ocean*

A complete, playable browser-based Tower Defense game built as a B.Tech college project.

---

## 📸 Game Overview

Aqua Guardians is an underwater fantasy tower defense game. Protect the glowing **Ocean Core** at the center of the battlefield from 10 progressively difficult waves of hostile sea creatures. Place defensive towers on the battlefield, upgrade them, and earn coins by defeating enemies.

---

## 🎮 Gameplay

### Objective
Protect the Ocean Core (100 HP) for all 10 waves. If enemies reach the Core, they damage it. Survive all waves → Victory. Core HP drops to 0 → Game Over.

### Tower Types

| Tower | Cost | Description |
|-------|------|-------------|
| 🪸 Coral Shooter | 75 | Basic fast-firing projectile tower |
| 💧 Bubble Blaster | 110 | Explosive area-of-effect bubbles |
| ⚡ Electric Turret | 150 | Chain lightning hitting multiple enemies |
| 🔱 Harpoon Launcher | 130 | High-damage, long-range, slow fire |

All towers have **3 upgrade levels** and can be **sold** for 60% of total investment.

### Enemy Types

| Enemy | Description |
|-------|-------------|
| Reef Crawler | Slow and weak, high numbers |
| Shadow Eel | Fast-moving, low HP |
| Armored Crab | Tank — high HP, slow |
| Venom Jellyfish | Medium threat |
| Abyssal Leviathan | ⚠️ Boss — massive HP, devastating damage |

---

## 🛠 Technology Stack

- **React 19** — UI components, state management
- **Vite 8** — Build tooling & dev server
- **HTML5 Canvas API** — Game rendering loop (60 FPS)
- **CSS3** — Animated underwater UI, glassmorphism panels
- **Lucide React** — HUD icons
- **LocalStorage** — Persistent best score & settings
- **JavaScript ES6+** — All game logic (OOP classes)

---

## 📁 Project Structure

```
src/
  components/
    MainMenu.jsx       # Animated main menu with live canvas background
    GameScreen.jsx     # Canvas host + layout wrapper
    GameHUD.jsx        # Top HUD bar (HP, coins, wave, controls)
    TowerPanel.jsx     # Bottom tower shop + selected tower info
    GameOver.jsx       # Game over overlay
    VictoryScreen.jsx  # Victory overlay
    PauseScreen.jsx    # Pause overlay
    Instructions.jsx   # How-to-play screen
    SettingsScreen.jsx # Settings screen

  game/
    GameEngine.js      # Main game loop, rendering, state management
    Enemy.js           # Enemy class (5 types, path following, animations)
    Tower.js           # Defense tower class (4 types, upgrades)
    Projectile.js      # Projectile class (4 visual styles)
    WaveManager.js     # Wave spawning, countdown, progression
    CollisionManager.js# Hit detection, splash, chain lightning

  hooks/
    useGame.js         # React hook bridging engine ↔ UI state

  utils/
    constants.js       # All game constants (paths, tower/enemy defs, waves)
    helpers.js         # Math utilities
    storage.js         # LocalStorage persistence

  styles/
    global.css         # Full design system (1200+ lines)

  App.jsx              # Root router / screen switcher
  main.jsx             # React entry point
```

---

## 🚀 Setup & Running Locally

### Prerequisites
- Node.js ≥ 18
- npm ≥ 9

### Install & Run

```bash
# Clone or download the project
cd aqua-guardians

# Install dependencies
npm install

# Start development server
npm run dev
```

Open **http://localhost:5173** in your browser.

### Production Build

```bash
npm run build
npm run preview
```

---

## 🎯 Game Controls

| Action | Control |
|--------|---------|
| Place tower | Click tower in panel → click valid cell |
| Cancel placement | Right-click or Escape |
| Select tower | Click placed tower |
| Upgrade/Sell | Use buttons in tower info panel |
| Pause | P key or ⏸ button |
| Skip countdown | Spacebar or Skip button |
| 2× speed | 2 key or speed button |

---

## ✨ Features

- ✅ Full game loop — 10 waves, 5 enemy types, 4 tower types
- ✅ Procedural Canvas rendering at 60 FPS
- ✅ Animated underwater environment (bubbles, caustic light, coral)
- ✅ All 5 enemy types with unique drawn animations
- ✅ All 4 tower types with unique projectile visuals
- ✅ Splash damage, chain lightning, harpoon mechanics
- ✅ Tower upgrade (3 levels) and sell system
- ✅ Wave countdown with skip
- ✅ Boss enemies in waves 5, 8, and 10
- ✅ Score tracking with LocalStorage persistence
- ✅ Game Over / Victory / Pause screens
- ✅ Keyboard shortcuts
- ✅ Responsive layout for desktop/laptop

---

## 👨‍💻 Author

Built as a B.Tech college project. All game assets, enemy designs, tower designs, and artwork generated programmatically in HTML5 Canvas — no external image assets required.
