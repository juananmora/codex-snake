# CLAUDE.md — AI Assistant Guide for codex-snake

## Project Overview

**codex-snake** is a classic Snake arcade game implemented as a vanilla JavaScript web application. It runs entirely in the browser with a lightweight Node.js dev server. There are zero external dependencies — only Node.js built-ins and browser APIs are used.

## Repository Structure

```
codex-snake/
├── src/
│   ├── snake-game.js       # Core game logic (pure functions, no DOM)
│   └── main.js             # UI layer: rendering, input, game loop
├── test/
│   └── snake-game.test.js  # Unit tests using Node.js assert/strict
├── scripts/
│   └── dev-server.js       # Static file server for local development
├── index.html              # HTML entry point
├── styles.css              # All styles (single file, dark/neon theme)
├── fotocarnet.jpeg         # Image used as snake head texture
├── package.json
└── README.md
```

## Development Commands

```bash
npm start    # Start dev server at http://localhost:3000
npm test     # Run unit tests (exits 1 on failure, 0 on success)
```

No build step is needed. The project uses ES6 modules (`"type": "module"`) and runs directly in modern browsers.

## Architecture

### Separation of Concerns

The code follows a strict two-layer architecture:

- **`src/snake-game.js`** — Pure game logic. No DOM access. All functions take state and return new state (immutable updates). This layer is fully unit-testable.
- **`src/main.js`** — UI layer only. Reads state and renders to DOM. Manages the game loop, keyboard/button input, and calls into `snake-game.js`.

### State Model

A single state object flows through the entire application:

```js
{
  snake: [{ x, y }, ...],   // Array of positions, head first
  food: { x, y },            // Current food position
  direction: 'right',        // Active direction this tick
  nextDirection: 'right',    // Queued direction (set by input)
  score: 0,
  status: 'ready' | 'running' | 'paused' | 'game-over',
  gridSize: 16
}
```

State is never mutated in place — all transitions return new objects via spread copies.

### Exported API (`snake-game.js`)

| Function | Description |
|---|---|
| `createInitialState()` | Returns a fresh game state (snake at center, moving right) |
| `step(state)` | Advances one tick; returns updated state |
| `setDirection(state, dir)` | Queues a direction change; prevents reversals |
| `togglePause(state)` | Toggles between `running` and `paused` |
| `placeFood(state)` | Randomly places food on an empty cell |
| `positionsEqual(a, b)` | Utility: compares two `{x, y}` objects |

### Game Constants (`main.js`)

| Constant | Value | Purpose |
|---|---|---|
| `GRID_SIZE` | `16` | Board dimensions (16×16 cells) |
| `TICK_MS` | `140` | Game loop interval in milliseconds |

## Code Conventions

- **camelCase** for all functions and variables
- **SCREAMING_SNAKE_CASE** for module-level constants
- Pure functions preferred; side effects isolated to `main.js`
- No classes — plain functions and objects throughout
- ES6+ features used freely: destructuring, spread, arrow functions, template literals, `const`/`let`
- No TypeScript, no transpilation — run as-is in the browser

## Testing

Tests live in `test/snake-game.test.js` and use only `node:assert/strict` (no test framework). Tests cover:

1. Snake moves in the current direction each tick
2. Snake grows and score increments when food is eaten
3. Wall collision triggers `game-over` status
4. Direction reversal is prevented (cannot go directly opposite)
5. Food is only placed on empty cells

**Always run `npm test` after modifying `src/snake-game.js`.**

## Styling Notes

`styles.css` uses a single file for all styling with:
- CSS custom properties (variables) for the color scheme
- A dark theme with glowing cyan/blue neon accents
- 3D perspective transforms on the game board (`rotateX`/`rotateY`)
- Radial gradient for the food cell (watermelon design)
- The snake head cell uses `fotocarnet.jpeg` as a background image
- Mobile-responsive breakpoints

Avoid splitting `styles.css` into multiple files unless the project grows significantly.

## Common Tasks

### Adding a new game feature

1. If it involves game logic (movement, scoring, collision), add it to `src/snake-game.js` as a pure function that accepts and returns state.
2. If it involves rendering or input, add it to `src/main.js`.
3. Add corresponding tests in `test/snake-game.test.js`.
4. Run `npm test` to verify.

### Changing grid size or tick rate

Modify the constants at the top of `src/main.js`:
```js
const GRID_SIZE = 16;  // change grid dimensions
const TICK_MS = 140;   // change game speed (lower = faster)
```

### Changing visual appearance

All visual changes go in `styles.css`. The cell states applied by `render()` in `main.js` are:
- `.snake-head` — first segment of the snake
- `.snake-body` — remaining snake segments
- `.food` — current food cell

## Dependency Policy

This project intentionally has **zero external runtime or dev dependencies**. Do not add npm packages without strong justification. The built-in `node:assert/strict` is sufficient for testing; avoid introducing Jest, Mocha, or similar frameworks unless the test suite grows substantially.

## Git Workflow

- The main branch is `master`
- Feature work is done on `claude/` prefixed branches
- Run `npm test` before committing changes to game logic
