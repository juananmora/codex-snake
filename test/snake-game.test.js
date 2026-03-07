import assert from "node:assert/strict";

import {
  createInitialState,
  placeFood,
  setDirection,
  step
} from "../src/snake-game.js";

const tests = [];

function test(name, run) {
  tests.push({ name, run });
}

test("moves snake in current direction", () => {
  const initial = createInitialState(() => 0);
  const next = step({ ...initial, status: "running" }, () => 0);

  assert.deepEqual(next.snake[0], { x: initial.snake[0].x + 1, y: initial.snake[0].y });
  assert.equal(next.score, 0);
});

test("grows and increments score when eating food", () => {
  const initial = createInitialState(() => 0);
  const targetFood = { x: initial.snake[0].x + 1, y: initial.snake[0].y };
  const next = step({ ...initial, food: targetFood, status: "running" }, () => 0);

  assert.equal(next.snake.length, initial.snake.length + 1);
  assert.equal(next.score, 1);
  assert.notDeepEqual(next.food, targetFood);
});

test("detects wall collisions", () => {
  const state = {
    gridSize: 4,
    snake: [{ x: 3, y: 1 }, { x: 2, y: 1 }, { x: 1, y: 1 }],
    direction: "right",
    nextDirection: "right",
    food: { x: 0, y: 0 },
    score: 0,
    status: "running"
  };

  const next = step(state, () => 0);
  assert.equal(next.status, "game-over");
});

test("prevents reversing into the snake body", () => {
  const initial = createInitialState(() => 0);
  const next = setDirection(initial, "left");

  assert.equal(next.nextDirection, "right");
});

test("places food only on open cells", () => {
  const snake = [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
    { x: 0, y: 1 }
  ];

  const food = placeFood(snake, 2, () => 0);
  assert.deepEqual(food, { x: 1, y: 1 });
});

let failures = 0;

for (const entry of tests) {
  try {
    entry.run();
    console.log(`PASS ${entry.name}`);
  } catch (error) {
    failures += 1;
    console.error(`FAIL ${entry.name}`);
    console.error(error);
  }
}

if (failures > 0) {
  process.exitCode = 1;
} else {
  console.log(`Passed ${tests.length} tests.`);
}
