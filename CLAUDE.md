# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Running the Game

Open `index.html` directly in any modern browser — no server, build step, or dependencies required.

To launch from the terminal:
```
start index.html          # Windows
open index.html           # macOS
xdg-open index.html       # Linux
```

## Git Workflow

Commit all meaningful changes with clean messages and push to `origin/master` after each milestone:
```
git add <specific files>
git commit -m "descriptive message"
git push
```

Never use `git add -A` or `git add .` — always stage files by name.

## Architecture

All game code lives in two files:

- **`index.html`** — HTML shell only: canvas element, CSS centering, `<script src="game.js">`
- **`game.js`** — Entire game, organized into 11 comment-delimited sections (read top-to-bottom in dependency order)

### Section Map (`game.js`)

| Section | Contents |
|---|---|
| 1 | Constants: canvas size (800×600), `PIXEL_SCALE = 3`, grid size |
| 2 | `SPRITES` object — all pixel art as palette + frame arrays; `drawSprite()` renderer |
| 3 | `Input` — global keyboard map + mouse state; `clearFrame()` called each tick |
| 4 | `Entity` base class + `circlesOverlap()` collision helper |
| 5 | `Player` — movement, aim angle, shoot, damage, animation |
| 6 | `BasicEnemy`, `FastEnemy`, `TankEnemy` extend `Enemy`; `spawnEnemy(type, level)` factory |
| 7 | `Bullet`, `Particle`, `spawnSparks()` |
| 8 | `LEVEL_DATA` (levels 1–5), `getProceduralLevel()`, `WaveManager` |
| 9 | `Game` — state machine (`MENU`→`PLAYING`→`LEVEL_COMPLETE`→`GAME_OVER`), update/render dispatch |
| 10 | Render pipeline inside `Game.render()` — also houses `renderHUD`, `renderMenu`, etc. |
| 11 | Game loop — `requestAnimationFrame`, delta time capped at 50ms |

### Sprite System

Sprites are defined as `{ palette: [null, '#hex', ...], frames: [[[colorIndex, ...], ...]] }`. Index `0` / `null` = transparent. `drawSprite(ctx, sprite, frameIdx, x, y, angle)` translates to the entity center, rotates, then fills `PIXEL_SCALE×PIXEL_SCALE` rectangles per logical pixel. To add a sprite, add an entry to `SPRITES` and reference it in the entity's `render()`.

### Game State Flow

```
MENU → PLAYING → LEVEL_COMPLETE → PLAYING (level++)
                ↘ GAME_OVER → MENU or PLAYING (retry, level=1)
```

`Game.transition(state)` resets the relevant data (clears arrays, spawns player, starts wave manager) and sets `Game.state`.

### Enemy / Wave System

`WaveManager.startLevel(n)` loads from `LEVEL_DATA[n-1]` for levels 1–5, or calls `getProceduralLevel(n)` for higher levels. Each wave is an array of spawn streams `{type, count, interval, timer}`. A wave is complete when all streams are exhausted and no enemies remain alive. Difficulty scaling is applied inside each enemy constructor via `level` parameter (health ×`1 + (level-1)*0.15`, speed ×`1 + (level-1)*0.08`).

### Collision

All collision is circle-circle (`circlesOverlap`). Player bullet radius = 4, player radius = 10, enemy radii = 7–14. No spatial partitioning — acceptable up to ~50 simultaneous enemies.

### High Score

Persisted to `localStorage` under key `deadzone_hs`.
