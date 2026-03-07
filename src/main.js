import {
  GRID_SIZE,
  createInitialState,
  positionsEqual,
  setDirection,
  step,
  togglePause
} from "./snake-game.js";

const TICK_MS = 140;
const board = document.querySelector("#board");
const scoreValue = document.querySelector("#score");
const statusValue = document.querySelector("#status");
const restartButton = document.querySelector("#restart-button");
const controlButtons = [...document.querySelectorAll("[data-direction]")];

let state = createInitialState();
let timerId = null;

buildBoard();
render();
startLoop();

document.addEventListener("keydown", handleKeydown);
restartButton.addEventListener("click", restart);
controlButtons.forEach((button) => {
  button.addEventListener("click", () => {
    updateDirection(button.dataset.direction);
    board.focus();
  });
});

function buildBoard() {
  for (let index = 0; index < GRID_SIZE * GRID_SIZE; index += 1) {
    const cell = document.createElement("div");
    cell.className = "cell";
    board.appendChild(cell);
  }
}

function render() {
  const cells = board.children;
  const snake = state.snake;

  for (let y = 0; y < GRID_SIZE; y += 1) {
    for (let x = 0; x < GRID_SIZE; x += 1) {
      const cell = cells[y * GRID_SIZE + x];
      cell.className = "cell";

      if (positionsEqual(state.food, { x, y })) {
        cell.classList.add("cell--food");
      }

      const snakeIndex = snake.findIndex((segment) => segment.x === x && segment.y === y);
      if (snakeIndex !== -1) {
        cell.classList.add("cell--snake");
        if (snakeIndex === 0) {
          cell.classList.add("cell--head");
        }
      }
    }
  }

  scoreValue.textContent = String(state.score);
  statusValue.textContent = formatStatus(state.status);
}

function formatStatus(status) {
  switch (status) {
    case "ready":
      return "Ready";
    case "running":
      return "Running";
    case "paused":
      return "Paused";
    case "game-over":
      return "Game Over";
    default:
      return status;
  }
}

function startLoop() {
  stopLoop();
  timerId = window.setInterval(() => {
    state = step(state);
    render();
    if (state.status === "game-over") {
      stopLoop();
    }
  }, TICK_MS);
}

function stopLoop() {
  if (timerId !== null) {
    window.clearInterval(timerId);
    timerId = null;
  }
}

function restart() {
  state = createInitialState();
  render();
  startLoop();
  board.focus();
}

function updateDirection(direction) {
  state = setDirection(state, direction);
}

function handleKeydown(event) {
  const keymap = {
    ArrowUp: "up",
    w: "up",
    W: "up",
    ArrowDown: "down",
    s: "down",
    S: "down",
    ArrowLeft: "left",
    a: "left",
    A: "left",
    ArrowRight: "right",
    d: "right",
    D: "right"
  };

  if (event.key === " ") {
    if (state.status === "running" || state.status === "paused") {
      state = togglePause(state);
      render();
      if (state.status === "paused") {
        stopLoop();
      } else {
        startLoop();
      }
    }
    return;
  }

  const nextDirection = keymap[event.key];
  if (!nextDirection) {
    return;
  }

  event.preventDefault();

  if (state.status === "game-over") {
    return;
  }

  if (state.status === "ready") {
    state = {
      ...setDirection(state, nextDirection),
      status: "running"
    };
    return;
  }

  updateDirection(nextDirection);
}
