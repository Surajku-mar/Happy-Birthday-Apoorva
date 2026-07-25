const musicToggle = document.querySelector("#musicToggle");
const musicLabel = document.querySelector("#musicLabel");
const petalField = document.querySelector(".petal-field");
const revealButton = document.querySelector("#revealAnniversary");

let audioContext;
let melodyTimer;
let isMusicPlaying = false;

if (revealButton) {
  revealButton.addEventListener("click", () => {
    document.body.classList.remove("page-birthday");
    document.body.classList.add("page-anniversary");
    revealButton.hidden = true;
  });
}

const melody = [
  ["G4", 0.28],
  ["G4", 0.28],
  ["A4", 0.55],
  ["G4", 0.55],
  ["C5", 0.55],
  ["B4", 0.95],
  ["G4", 0.28],
  ["G4", 0.28],
  ["A4", 0.55],
  ["G4", 0.55],
  ["D5", 0.55],
  ["C5", 0.95],
  ["G4", 0.28],
  ["G4", 0.28],
  ["G5", 0.55],
  ["E5", 0.55],
  ["C5", 0.55],
  ["B4", 0.55],
  ["A4", 0.95],
  ["F5", 0.28],
  ["F5", 0.28],
  ["E5", 0.55],
  ["C5", 0.55],
  ["D5", 0.55],
  ["C5", 1.1],
];

const noteFrequencies = {
  F5: 698.46,
  E5: 659.25,
  D5: 587.33,
  C5: 523.25,
  B4: 493.88,
  A4: 440,
  G5: 783.99,
  G4: 392,
};

function ensureAudio() {
  if (!audioContext) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
  }
  return audioContext;
}

function playTone(note, startTime, duration) {
  const context = ensureAudio();
  const oscillator = context.createOscillator();
  const gain = context.createGain();

  oscillator.type = "triangle";
  oscillator.frequency.value = noteFrequencies[note];
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.exponentialRampToValueAtTime(0.16, startTime + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  oscillator.connect(gain).connect(context.destination);
  oscillator.start(startTime);
  oscillator.stop(startTime + duration + 0.04);
}

function playMelody() {
  if (!isMusicPlaying) return;
  const context = ensureAudio();
  let cursor = context.currentTime + 0.05;

  melody.forEach(([note, duration]) => {
    playTone(note, cursor, duration * 0.82);
    cursor += duration;
  });

  const totalDuration = melody.reduce((sum, [, duration]) => sum + duration, 0);
  melodyTimer = window.setTimeout(playMelody, totalDuration * 1000 + 800);
}

async function toggleMusic(forcePlay = false) {
  if (!forcePlay && isMusicPlaying) {
    isMusicPlaying = false;
    window.clearTimeout(melodyTimer);
    musicToggle.setAttribute("aria-pressed", "false");
    musicLabel.textContent = "Play song";
    return;
  }

  const context = ensureAudio();
  if (context.state === "suspended") {
    await context.resume();
  }
  if (!isMusicPlaying) {
    isMusicPlaying = true;
    musicToggle.setAttribute("aria-pressed", "true");
    musicLabel.textContent = "Music on";
    playMelody();
  }
}

if (musicToggle && musicLabel) {
  musicToggle.addEventListener("click", () => toggleMusic());
  window.addEventListener(
    "pointerdown",
    (event) => {
      if (event.target.closest("#musicToggle")) return;
      toggleMusic(true);
    },
    { once: true }
  );
  window.addEventListener("load", () => {
    toggleMusic(true).catch(() => {
      musicLabel.textContent = "Tap for song";
    });
  });
}

function buildPlaceholder(label) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 1100">
      <defs>
        <linearGradient id="g" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stop-color="#ff8fbd"/>
          <stop offset="0.52" stop-color="#b89cff"/>
          <stop offset="1" stop-color="#9fe6dc"/>
        </linearGradient>
        <pattern id="p" width="72" height="72" patternUnits="userSpaceOnUse">
          <path d="M0 72 72 0" stroke="rgba(255,255,255,.28)" stroke-width="10"/>
        </pattern>
      </defs>
      <rect width="900" height="1100" fill="url(#g)"/>
      <rect width="900" height="1100" fill="url(#p)"/>
      <circle cx="710" cy="210" r="150" fill="rgba(255,255,255,.24)"/>
      <circle cx="190" cy="860" r="190" fill="rgba(255,255,255,.18)"/>
      <rect x="185" y="430" width="530" height="250" rx="38" fill="rgba(255,255,255,.28)" stroke="rgba(255,255,255,.65)" stroke-width="5"/>
      <path d="M310 604 426 500l92 82 58-48 112 70v56H310z" fill="rgba(255,255,255,.62)"/>
      <circle cx="590" cy="505" r="36" fill="rgba(255,255,255,.72)"/>
      <text x="450" y="760" text-anchor="middle" font-family="Arial, sans-serif" font-size="46" font-weight="700" fill="#fff">${label}</text>
    </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

document.querySelectorAll("img").forEach((image) => {
  const setPlaceholder = () => {
    image.src = buildPlaceholder(image.alt || "Add photo");
  };

  image.addEventListener("error", setPlaceholder, { once: true });

  if (image.complete && image.naturalWidth === 0) {
    setPlaceholder();
  }
});

function releasePetal() {
  if (!petalField) return;
  const petal = document.createElement("span");
  petal.className = "petal";
  petal.style.left = `${Math.random() * 100}%`;
  petal.style.setProperty("--drift", `${Math.random() * 160 - 80}px`);
  petal.style.animationDuration = `${8 + Math.random() * 7}s`;
  petal.style.opacity = `${0.34 + Math.random() * 0.46}`;
  petalField.appendChild(petal);
  window.setTimeout(() => petal.remove(), 16000);
}

setInterval(releasePetal, 520);

const catchGame = document.querySelector("#heartGame");
const startCatchGame = document.querySelector("#startCatchGame");
const catchScore = document.querySelector("#catchScore");
const catchTimer = document.querySelector("#catchTimer");
const memoryGame = document.querySelector("#memoryGame");
const resetMemory = document.querySelector("#resetMemory");
const matchMoves = document.querySelector("#matchMoves");
const symbols = ["B", "D", "A", "Y", "L", "V"];

let catchInterval;
let timerInterval;
let catchRunning = false;
let catchPoints = 0;
let catchSeconds = 20;
let flippedCards = [];
let lockBoard = false;
let moves = 0;

function updateWishCount() {
  const heartCount = document.querySelector("#heartCount");
  if (!heartCount) return;
  let wishesSent = Number(heartCount.textContent || 0);
  wishesSent += 1;
  heartCount.textContent = wishesSent;
}

function spawnHeart() {
  const heart = document.createElement("button");
  heart.className = "floating-heart";
  heart.type = "button";
  heart.setAttribute("aria-label", "Catch this heart");
  heart.style.left = `${8 + Math.random() * 84}%`;
  heart.style.top = `${18 + Math.random() * 70}%`;
  heart.addEventListener("click", () => {
    catchPoints += 1;
    catchScore.textContent = catchPoints;
    updateWishCount();
    heart.remove();
  });
  catchGame.appendChild(heart);
  window.setTimeout(() => heart.remove(), 1250);
}

function stopCatchGame() {
  catchRunning = false;
  window.clearInterval(catchInterval);
  window.clearInterval(timerInterval);
  catchTimer.textContent = "20s";
  startCatchGame.hidden = false;
  startCatchGame.textContent = "Play again";
  catchGame.querySelectorAll(".floating-heart").forEach((heart) => heart.remove());
}

if (catchGame && startCatchGame && catchScore && catchTimer) {
  startCatchGame.addEventListener("click", () => {
    if (catchRunning) return;
    catchRunning = true;
    catchPoints = 0;
    catchSeconds = 20;
    catchScore.textContent = catchPoints;
    catchTimer.textContent = `${catchSeconds}s`;
    startCatchGame.hidden = true;
    spawnHeart();
    catchInterval = window.setInterval(spawnHeart, 650);
    timerInterval = window.setInterval(() => {
      catchSeconds -= 1;
      catchTimer.textContent = `${catchSeconds}s`;
      if (catchSeconds <= 0) stopCatchGame();
    }, 1000);
  });
}

function shuffle(items) {
  return [...items].sort(() => Math.random() - 0.5);
}

function buildMemoryGame() {
  flippedCards = [];
  lockBoard = false;
  moves = 0;
  matchMoves.textContent = moves;
  memoryGame.innerHTML = "";

  shuffle([...symbols, ...symbols]).forEach((symbol) => {
    const card = document.createElement("button");
    card.className = "match-card";
    card.type = "button";
    card.dataset.symbol = symbol;
    card.textContent = "?";
    card.setAttribute("aria-label", "Hidden birthday card");
    card.addEventListener("click", () => flipCard(card));
    memoryGame.appendChild(card);
  });
}

function flipCard(card) {
  if (lockBoard || card.classList.contains("flipped") || card.classList.contains("matched")) return;

  card.classList.add("flipped");
  card.textContent = card.dataset.symbol;
  flippedCards.push(card);

  if (flippedCards.length !== 2) return;

  moves += 1;
  matchMoves.textContent = moves;
  const [first, second] = flippedCards;

  if (first.dataset.symbol === second.dataset.symbol) {
    first.classList.add("matched");
    second.classList.add("matched");
    flippedCards = [];
    updateWishCount();
    return;
  }

  lockBoard = true;
  window.setTimeout(() => {
    first.classList.remove("flipped");
    second.classList.remove("flipped");
    first.textContent = "?";
    second.textContent = "?";
    flippedCards = [];
    lockBoard = false;
  }, 720);
}

if (memoryGame && resetMemory && matchMoves) {
  buildMemoryGame();
  resetMemory.addEventListener("click", buildMemoryGame);
}

const wishes = [
  "Apuuu, you are not behind. You are becoming exactly who you were meant to become.",
  "The dreams in your heart are not too much, Apuuu. They are clues.",
  "Apuuu deserves rooms where her softness is safe and her ambition is celebrated.",
  "May this year make you braver, brighter, and even more impossible to ignore, Apuuu.",
  "Every small step you take still counts. Keep going, Apuuu.",
  "Apuuu, you are allowed to choose peace without explaining why it matters.",
  "Your future self is already proud of the courage you are practicing today, Apuuu.",
];

const wishText = document.querySelector("#wishText");
const newWish = document.querySelector("#newWish");
let lastWishIndex = -1;

if (newWish && wishText) {
  newWish.addEventListener("click", () => {
    let nextIndex = Math.floor(Math.random() * wishes.length);
    if (nextIndex === lastWishIndex) {
      nextIndex = (nextIndex + 1) % wishes.length;
    }
    lastWishIndex = nextIndex;
    wishText.textContent = wishes[nextIndex];
    updateWishCount();
  });
}
