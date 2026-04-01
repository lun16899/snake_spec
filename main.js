const GRID_SIZE = 30;

const gameBoard = document.getElementById('gameBoard');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const scoreEl = document.getElementById('score');

let snake = [];
let direction;
let nextDirection;
let food;
let score = 0;
let speed = 200;
let gameInterval = null;
let isRunning = false;

function initBoard() {
  gameBoard.innerHTML = '';

  for (let y = 0; y < GRID_SIZE; y += 1) {
    for (let x = 0; x < GRID_SIZE; x += 1) {
      const cell = document.createElement('div');
      cell.className = 'cell';
      cell.dataset.x = String(x);
      cell.dataset.y = String(y);
      gameBoard.appendChild(cell);
    }
  }
}

function randomFood() {
  return {
    x: Math.floor(Math.random() * GRID_SIZE),
    y: Math.floor(Math.random() * GRID_SIZE)
  };
}

function wrapPosition(pos) {
  const wrapped = { ...pos };

  if (wrapped.x < 0) wrapped.x = GRID_SIZE - 1;
  if (wrapped.x >= GRID_SIZE) wrapped.x = 0;
  if (wrapped.y < 0) wrapped.y = GRID_SIZE - 1;
  if (wrapped.y >= GRID_SIZE) wrapped.y = 0;

  return wrapped;
}

function isCollision(head) {
  return snake.some((segment) => segment.x === head.x && segment.y === head.y);
}

function draw() {
  const cells = gameBoard.querySelectorAll('.cell');
  cells.forEach((cell) => {
    cell.classList.remove('snake', 'food');
  });

  const foodCell = gameBoard.querySelector(`.cell[data-x='${food.x}'][data-y='${food.y}']`);
  if (foodCell) {
    foodCell.classList.add('food');
  }

  snake.forEach((segment) => {
    const cell = gameBoard.querySelector(`.cell[data-x='${segment.x}'][data-y='${segment.y}']`);
    if (cell) {
      cell.classList.add('snake');
    }
  });
}

function update() {
  direction = { ...nextDirection };

  const currentHead = snake[0];
  const newHead = wrapPosition({
    x: currentHead.x + direction.x,
    y: currentHead.y + direction.y
  });

  if (isCollision(newHead)) {
    clearInterval(gameInterval);
    gameInterval = null;
    isRunning = false;
    alert('Game Over');
    return;
  }

  snake.unshift(newHead);

  if (newHead.x === food.x && newHead.y === food.y) {
    score += 1;
    scoreEl.textContent = `Score: ${score}`;

    food = randomFood();

    speed = Math.max(10, speed - 2);
    clearInterval(gameInterval);
    gameInterval = setInterval(gameLoop, speed);
  } else {
    snake.pop();
  }
}

function gameLoop() {
  if (!isRunning) {
    return;
  }

  update();
  draw();
}

function startGame() {
  clearInterval(gameInterval);
  gameInterval = null;

  initBoard();

  snake = [
    { x: 2, y: 0 },
    { x: 1, y: 0 },
    { x: 0, y: 0 }
  ];

  direction = { x: 1, y: 0 };
  nextDirection = { ...direction };

  food = randomFood();

  score = 0;
  scoreEl.textContent = 'Score: 0';

  speed = 200;
  isRunning = true;

  gameInterval = setInterval(gameLoop, speed);
  draw();
}

function handleDirectionKey(event) {
  const keyToDirection = {
    ArrowUp: { x: 0, y: -1 },
    ArrowDown: { x: 0, y: 1 },
    ArrowLeft: { x: -1, y: 0 },
    ArrowRight: { x: 1, y: 0 }
  };

  const inputDirection = keyToDirection[event.key];
  if (!inputDirection) {
    return;
  }

  if (inputDirection.x + direction.x === 0 && inputDirection.y + direction.y === 0) {
    return;
  }

  nextDirection = inputDirection;
}

function togglePause() {
  if (isRunning === false) {
    return;
  }

  if (gameInterval) {
    clearInterval(gameInterval);
    gameInterval = null;
    return;
  }

  gameInterval = setInterval(gameLoop, speed);
}

startBtn.addEventListener('click', startGame);
pauseBtn.addEventListener('click', togglePause);
document.addEventListener('keydown', handleDirectionKey);

initBoard();
