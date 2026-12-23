# Scilife

Cyberpunk pixel life simulator – mobile web, landscape only.

**Working title:** Scilife  
**Engine:** Phaser 4 + TypeScript + Vite  
**Target:** Mobile browsers (landscape orientation)

## Quick Start

```bash
npm install
npm run dev
```

Open the local URL on a phone or in Chrome DevTools device mode (landscape).

## Project Structure

```
scilife/
├── public/               # static assets (pipeline outputs will live here)
├── src/
│   ├── main.ts           # entry point
│   ├── game.ts           # Phaser game config
│   ├── scenes/
│   │   ├── BootScene.ts
│   │   ├── PreloadScene.ts
│   │   └── ApartmentScene.ts   # starting location
│   ├── objects/
│   │   └── Player.ts
│   ├── systems/
│   │   ├── TimeSystem.ts
│   │   ├── InventorySystem.ts
│   │   └── ActivitySystem.ts
│   ├── types/
│   │   └── index.ts
│   └── ui/               # future UI components
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## Current Features (v0.1)

- Landscape-only enforcement
- Time-of-day system (dawn → day → dusk → night → lateNight) with lighting
- Basic inventory + money
- Activity menu (Play Games, Watch Streams, Listen to Music, Cook, Rest)
- Placeholder apartment with furniture
- Keyboard (WASD / arrows) movement
- Clean, modular architecture ready for expansion

## Next Steps

1. Replace placeholder graphics with nb3-pixel-scene-craft / character-craft pipeline assets
2. Proper 64 px character sprite sheet + animations
3. Home customization (move / place furniture)
4. Additional maps (beach, town center, etc.)
5. Side hustles / business systems
6. GitHub Actions deploy workflow

## Notes

- All real pixel art will be generated via the open-source Pixel Scene Craft pipeline.
- No hand-drawn or purchased assets.
- Code is kept deliberately clean and organized for long-term maintainability.
