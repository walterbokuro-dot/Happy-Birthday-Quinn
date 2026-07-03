// ===== CONFIG =====
const FLOWER_COUNT = 18;

const openBtn = document.getElementById("openBtn");
const startScreen = document.getElementById("startScreen");
const letterScreen = document.getElementById("letterScreen");
const flowersLayer = document.getElementById("flowers");
const butterfliesLayer = document.getElementById("butterflies");
const bgMusic = document.getElementById("bgMusic");
const muteBtn = document.getElementById("muteBtn");

// ---- CHERRY BLOSSOM: 5 notched pink petals around a yellow stamen center ----
function buildPetal(cx, cy, angle, fill, stroke, notched) {
  const tip = notched
    ? `C 47 9, 48 8, 50 11 C 52 8, 53 9, 55 12`
    : `C 49 6, 51 6, 53 10`;
  return `<path transform="rotate(${angle} 50 50)"
    d="M50 50 C 42 40, 38 22, 44 12 ${tip} C 62 22, 58 40, 50 50 Z"
    fill="${fill}" stroke="${stroke}" stroke-width="1"/>`;
}

const CHERRY_BLOSSOM_SVG = `
<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
  <g>
    ${[0, 72, 144, 216, 288].map(a => buildPetal(50, 50, a, "#ffd7e6", "#f2a6c4", true)).join("")}
  </g>
  <circle cx="50" cy="50" r="6" fill="#ffd23f"/>
  ${[0, 60, 120, 180, 240, 300].map(a => `
    <line transform="rotate(${a} 50 50)" x1="50" y1="50" x2="50" y2="42"
      stroke="#e8892f" stroke-width="1.4" stroke-linecap="round"/>
    <circle transform="rotate(${a} 50 50)" cx="50" cy="42" r="1.3" fill="#e8892f"/>
  `).join("")}
</svg>`;

// ---- RED CROCUS: 6 upright deep-red petals with a purple base and orange stamens ----
function buildCrocusPetal(angle) {
  return `<path transform="rotate(${angle} 50 55)"
    d="M50 55 C 45 42, 42 22, 47 8 C 48 5, 52 5, 53 8 C 58 22, 55 42, 50 55 Z"
    fill="#b3122b" stroke="#7a0d1e" stroke-width="1"/>`;
}

const RED_CROCUS_SVG = `
<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
  <ellipse cx="50" cy="58" rx="10" ry="8" fill="#5c1030" opacity="0.6"/>
  <g>
    ${[-25, 25, 95, 145, 215, 265].map(a => buildCrocusPetal(a)).join("")}
  </g>
  ${[0, 90, 180, 270].map(a => `
    <line transform="rotate(${a} 50 55)" x1="50" y1="55" x2="50" y2="38"
      stroke="#f4a300" stroke-width="1.6" stroke-linecap="round"/>
  `).join("")}
  <circle cx="50" cy="55" r="3" fill="#f4a300"/>
</svg>`;

const FLOWER_SVGS = [CHERRY_BLOSSOM_SVG, RED_CROCUS_SVG];

// Spawn a single flower at a random position with a random delay (the "pop" burst)
function spawnFlower() {
  const flower = document.createElement("div");
  flower.className = "flower";
  flower.innerHTML = FLOWER_SVGS[Math.floor(Math.random() * FLOWER_SVGS.length)];
  const size = 34 + Math.random() * 18;
  flower.style.width = size + "px";
  flower.style.height = size + "px";
  flower.style.left = Math.random() * 100 + "vw";
  flower.style.top = Math.random() * 100 + "vh";
  flower.style.animationDelay = Math.random() * 0.8 + "s";
  flowersLayer.appendChild(flower);

  // clean up after animation finishes so DOM doesn't pile up
  setTimeout(() => flower.remove(), 3000);
}

// Spawn a single falling flower/petal that drifts down from the top
function spawnFallingFlower() {
  const flower = document.createElement("div");
  flower.className = "falling-flower";
  flower.innerHTML = FLOWER_SVGS[Math.floor(Math.random() * FLOWER_SVGS.length)];
  const size = 24 + Math.random() * 16;
  flower.style.width = size + "px";
  flower.style.height = size + "px";
  flower.style.left = Math.random() * 100 + "vw";

  const duration = 4 + Math.random() * 3; // seconds
  const drift = (Math.random() - 0.5) * 150; // px sideways drift
  flower.style.setProperty("--drift", drift + "px");
  flower.style.animationDuration = duration + "s";

  flowersLayer.appendChild(flower);
  setTimeout(() => flower.remove(), duration * 1000);
}

// Rain flowers down for a set number of seconds, then stop naturally
function startFallingFlowers(durationMs = 3500, intervalMs = 180) {
  const endTime = Date.now() + durationMs;
  (function tick() {
    if (Date.now() >= endTime) return;
    spawnFallingFlower();
    setTimeout(tick, intervalMs);
  })();
}

// Fine line-art butterfly, drawn in code so it stays crisp black & white at any size
const BUTTERFLY_SVG = `
<svg viewBox="0 0 100 70" xmlns="http://www.w3.org/2000/svg">
  <g>
    <path class="wing-left" d="M50 35
      C 40 10, 10 5, 4 20
      C 0 32, 10 42, 28 40
      C 20 48, 12 60, 22 64
      C 32 67, 42 55, 50 40 Z"
      fill="rgba(255,255,255,0.14)" stroke="rgba(255,255,255,0.85)" stroke-width="1.2"/>
    <path class="wing-right" d="M50 35
      C 60 10, 90 5, 96 20
      C 100 32, 90 42, 72 40
      C 80 48, 88 60, 78 64
      C 68 67, 58 55, 50 40 Z"
      fill="rgba(255,255,255,0.14)" stroke="rgba(255,255,255,0.85)" stroke-width="1.2"/>
  </g>
  <ellipse cx="50" cy="38" rx="2" ry="14" fill="rgba(20,20,20,0.9)"/>
  <path d="M50 26 C 47 20, 44 16, 41 14 M50 26 C 53 20, 56 16, 59 14"
    stroke="rgba(255,255,255,0.7)" stroke-width="0.8" fill="none"/>
</svg>`;

// Spawn a butterfly with its own randomized flutter path
function spawnButterfly() {
  const butterfly = document.createElement("div");
  butterfly.className = "butterfly";
  butterfly.innerHTML = BUTTERFLY_SVG;

  const startX = Math.random() * 90;
  const startY = 100 + Math.random() * 10; // starts just below viewport
  butterfly.style.left = startX + "vw";
  butterfly.style.top = startY + "vh";

  butterfliesLayer.appendChild(butterfly);

  // build a wandering path with several waypoints so it drifts, not just floats straight
  const waypoints = [];
  const steps = 5 + Math.floor(Math.random() * 3);
  let x = 0, y = 0;
  for (let i = 1; i <= steps; i++) {
    x += (Math.random() - 0.5) * 220; // drift left/right in px
    y -= (100 + Math.random() * 60);  // always trend upward, off-screen
    const rotate = (Math.random() - 0.5) * 40;
    waypoints.push({
      transform: `translate(${x}px, ${y}px) rotate(${rotate}deg)`,
      offset: i / steps,
      opacity: i === steps ? 0 : 0.9
    });
  }
  waypoints.unshift({ transform: "translate(0,0) rotate(0deg)", offset: 0, opacity: 0 });
  waypoints[1] = { ...waypoints[1], opacity: 0.9 };

  const duration = 9000 + Math.random() * 7000;

  const anim = butterfly.animate(waypoints, {
    duration,
    easing: "ease-in-out",
    fill: "forwards"
  });

  anim.onfinish = () => butterfly.remove();
}

// keep spawning fresh butterflies for a continuous, non-repeating flutter
function startButterflyStream() {
  spawnButterfly();
  setTimeout(startButterflyStream, 1800 + Math.random() * 1500);
}

function openLetter() {
  // 1. try to play music (must happen inside the click handler to satisfy autoplay policies)
  bgMusic.volume = 0.7;
  bgMusic.play().catch(() => {
    // if autoplay is still blocked for some reason, show the mute button as "muted" state
    muteBtn.textContent = "🔇";
  });

  // 2. butterflies start fluttering in, continuously, on staggered timers
  startButterflyStream();

  // 3. transition from start screen to letter screen
  startScreen.classList.add("hidden");
  setTimeout(() => {
    letterScreen.classList.add("visible");

    // flowers pop immediately as the letter opens
    for (let i = 0; i < FLOWER_COUNT; i++) {
      setTimeout(spawnFlower, i * 60);
    }

    // then a few seconds of flowers gently falling
    startFallingFlowers(3500, 180);
  }, 500);
}

function toggleMute() {
  bgMusic.muted = !bgMusic.muted;
  muteBtn.textContent = bgMusic.muted ? "🔇" : "🔊";
}

openBtn.addEventListener("click", openLetter);
muteBtn.addEventListener("click", toggleMute);