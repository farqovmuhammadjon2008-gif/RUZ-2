const gameArea = document.getElementById('gameArea');
const player = document.getElementById('player');
const overlay = document.getElementById('overlay');
const startButton = document.getElementById('startButton');
const scoreEl = document.getElementById('score');

const lanes = [
  'calc(25% - 32px)',
  'calc(50% - 32px)',
  'calc(75% - 32px)',
];

let laneIndex = 1;
let score = 0;
let speed = 4;
let gameOver = true;
let obstacles = [];
let coins = [];
let lastSpawn = 0;
let lastCoinSpawn = 0;
let animationFrameId;

function randomBetween(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function startGame() {
  overlay.style.display = 'none';
  laneIndex = 1;
  player.style.left = lanes[laneIndex];
  score = 0;
  speed = 4;
  gameOver = false;
  obstacles = [];
  coins = [];
  lastSpawn = 0;
  lastCoinSpawn = 0;
  scoreEl.textContent = score;
  gameArea.querySelectorAll('.obstacle, .coin').forEach(el => el.remove());
  animationFrameId = requestAnimationFrame(gameLoop);
}

function endGame() {
  gameOver = true;
  overlay.style.display = 'grid';
  overlay.querySelector('h2').textContent = 'Game Over! Press Start to try again.';
  startButton.textContent = 'Restart';
  cancelAnimationFrame(animationFrameId);
}

function spawnObstacle() {
  const obstacle = document.createElement('div');
  obstacle.className = 'obstacle';
  obstacle.style.width = '70px';
  obstacle.style.height = '90px';
  obstacle.style.left = lanes[randomBetween(0, 2)];
  obstacle.style.top = '-120px';
  gameArea.appendChild(obstacle);
  obstacles.push(obstacle);
}

function spawnCoin() {
  const coin = document.createElement('div');
  coin.className = 'coin';
  coin.style.left = lanes[randomBetween(0, 2)];
  coin.style.top = '-90px';
  gameArea.appendChild(coin);
  coins.push(coin);
}

function collide(rect1, rect2) {
  const r1 = rect1.getBoundingClientRect();
  const r2 = rect2.getBoundingClientRect();
  return !(
    r1.bottom < r2.top ||
    r1.top > r2.bottom ||
    r1.right < r2.left ||
    r1.left > r2.right
  );
}

function updateEntities() {
  obstacles.forEach((obstacle, index) => {
    const top = parseFloat(obstacle.style.top);
    obstacle.style.top = `${top + speed}px`;
    if (top > gameArea.clientHeight) {
      obstacle.remove();
      obstacles.splice(index, 1);
    }
    if (!gameOver && collide(player, obstacle)) {
      endGame();
    }
  });

  coins.forEach((coin, index) => {
    const top = parseFloat(coin.style.top);
    coin.style.top = `${top + speed}px`;
    if (top > gameArea.clientHeight) {
      coin.remove();
      coins.splice(index, 1);
    }
    if (!gameOver && collide(player, coin)) {
      score += 10;
      scoreEl.textContent = score;
      coin.remove();
      coins.splice(index, 1);
      speed = Math.min(10, speed + 0.05);
    }
  });
}

function gameLoop(timestamp) {
  if (gameOver) return;

  if (!lastSpawn || timestamp - lastSpawn > 1200) {
    spawnObstacle();
    lastSpawn = timestamp;
  }

  if (!lastCoinSpawn || timestamp - lastCoinSpawn > 900) {
    spawnCoin();
    lastCoinSpawn = timestamp;
  }

  updateEntities();
  score += 1;
  scoreEl.textContent = score;

  animationFrameId = requestAnimationFrame(gameLoop);
}

function moveLeft() {
  laneIndex = Math.max(0, laneIndex - 1);
  player.style.left = lanes[laneIndex];
}

function moveRight() {
  laneIndex = Math.min(lanes.length - 1, laneIndex + 1);
  player.style.left = lanes[laneIndex];
}

window.addEventListener('keydown', event => {
  if (event.code === 'ArrowLeft') moveLeft();
  if (event.code === 'ArrowRight') moveRight();
  if (event.code === 'Space' || event.code === 'ArrowUp') {
    if (gameOver) {
      startGame();
      return;
    }
    player.style.transform = 'translateY(-6px)';
    setTimeout(() => (player.style.transform = ''), 120);
  }
});

startButton.addEventListener('click', startGame);
