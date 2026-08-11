const CHARACTERS = [
  { id: "vini", name: "Vini", body: 0x5cae63, dark: 0x387a41, hat: "cap_shades", hatColor: 0x1f5fd6, build: "classic", featured: true },
  { id: "vini_gold", name: "Vini Dourado", body: 0xe8c34a, dark: 0xa8842f, hat: "cap_shades", hatColor: 0xffd447, build: "classic", featured: true, requiresUnlock: "vini_gold" },
  { id: "spike", name: "Spike", body: 0x4f8a5b, dark: 0x356145, hat: "bandana", hatColor: 0xe95e83, build: "classic" },
  { id: "prickle", name: "Prickle", body: 0x6fae63, dark: 0x487a3f, hat: "sombrero", hatColor: 0xe8912a, build: "round" },
  { id: "thorne", name: "Thorne", body: 0x3f9b8c, dark: 0x256155, hat: "shades", hatColor: 0x222222, build: "tall" },
  { id: "blossom", name: "Blossom", body: 0x7ac97e, dark: 0x4f9153, hat: "flower", hatColor: 0xe95e83, build: "classic" },
  { id: "barrel", name: "Barrel", body: 0x5aa66b, dark: 0x3a7248, hat: "cap", hatColor: 0x4aa8ff, build: "round" },
  { id: "saguaro", name: "Saguaro", body: 0x8bd17e, dark: 0x5a9a52, hat: "crown", hatColor: 0xffd447, build: "twin" },
  { id: "needle", name: "Needle", body: 0x2f7a4a, dark: 0x1c5533, hat: "mohawk", hatColor: 0xe84f4f, build: "tall" },
  { id: "rosa", name: "Rosa", body: 0x8fd48a, dark: 0x5fae66, hat: "headband", hatColor: 0xd94f9e, build: "chubby" },
  { id: "spina", name: "Spina", body: 0x4a8f95, dark: 0x2d6167, hat: "goggles", hatColor: 0xc7e84f, build: "classic" },
  { id: "pico", name: "Pico", body: 0xa8d16b, dark: 0x769c3f, hat: "bowtie", hatColor: 0x9a6fe8, build: "twin" },
  { id: "dara", name: "Dara", body: 0x5fae7a, dark: 0x3a7a52, hat: "eyepatch", hatColor: 0x8a5a3f, build: "chubby" },
  { id: "mira", name: "Mira", body: 0x6fc98f, dark: 0x459466, hat: "flower", hatColor: 0x3fb0a8, build: "round" },
];

const BUILD_SCALE = {
  classic: [1, 1],
  round: [1.28, 0.8],
  tall: [0.8, 1.24],
  chubby: [1.14, 0.94],
  twin: [1, 1],
};

const BUILD_3D = {
  classic: { rTop: 1.1, rBot: 1.3, h: 2.6, armY: 2.4, armAngle: Math.PI / 5, armRaised: false },
  round: { rTop: 1.55, rBot: 1.75, h: 1.8, armY: 2, armAngle: Math.PI / 4.2, armRaised: false },
  tall: { rTop: 0.85, rBot: 0.95, h: 3.5, armY: 2.9, armAngle: Math.PI / 6.2, armRaised: false },
  chubby: { rTop: 1.4, rBot: 1.55, h: 2.2, armY: 2.2, armAngle: Math.PI / 4.5, armRaised: false },
  twin: { rTop: 1.1, rBot: 1.3, h: 2.6, armY: 2.7, armAngle: Math.PI / 2.3, armRaised: true },
};

// "Bill Bala" (bullet) removed by request — it only got in the way (locked
// steering/AI control on the holder with no real payoff) rather than adding
// fun. See Kart.bulletTimer removal further down for the matching cleanup.
const ITEM_TYPES = ["turbo", "trap", "banana", "lightning", "green_shell", "red_shell", "blue_shell", "star", "boo", "fake_box"];
const ITEM_LABELS = {
  turbo: "Turbo",
  trap: "Espinhos",
  banana: "Banana",
  lightning: "Raio",
  green_shell: "Casco Verde",
  red_shell: "Casco Vermelho",
  blue_shell: "Casco Azul",
  star: "Estrela",
  boo: "Fantasma",
  fake_box: "Caixa Falsa",
};
const ITEM_EMOJIS = {
  turbo: "🍄",
  trap: "🌵",
  banana: "🍌",
  lightning: "⚡",
  green_shell: "🟢",
  red_shell: "🔴",
  blue_shell: "🔵",
  star: "⭐",
  boo: "👻",
  fake_box: "📦",
};
const ITEM_WEIGHTS = {
  turbo: 10,
  trap: 10,
  banana: 10,
  lightning: 2,
  green_shell: 10,
  red_shell: 10,
  blue_shell: 10,
  star: 10,
  boo: 10,
  fake_box: 10,
};

function pickRandomItem() {
  const total = ITEM_TYPES.reduce((sum, type) => sum + ITEM_WEIGHTS[type], 0);
  let roll = Math.random() * total;
  for (const type of ITEM_TYPES) {
    roll -= ITEM_WEIGHTS[type];
    if (roll <= 0) return type;
  }
  return ITEM_TYPES[ITEM_TYPES.length - 1];
}

const DIFFICULTIES = {
  facil: { label: "Fácil", aiSpeed: 0.82, aiAccel: 0.95, aiTurn: 0.8, itemCooldown: 1.5 },
  medio: { label: "Médio", aiSpeed: 1, aiAccel: 1, aiTurn: 1, itemCooldown: 1 },
  dificil: { label: "Difícil", aiSpeed: 1.14, aiAccel: 1.06, aiTurn: 1.2, itemCooldown: 0.65 },
};

function hex(number) {
  return `#${number.toString(16).padStart(6, "0")}`;
}

function cactusSVG(character) {
  const body = hex(character.body);
  const dark = hex(character.dark);
  const hatColor = hex(character.hatColor);
  let hat = "";

  switch (character.hat) {
    case "bandana": hat = `<path d="M20 22h32l-6 10H26z" fill="${hatColor}"/>`; break;
    case "sombrero": hat = `<ellipse cx="36" cy="18" rx="24" ry="6" fill="${hatColor}"/><rect x="28" y="8" width="16" height="10" rx="4" fill="${hatColor}"/>`; break;
    case "shades": hat = `<rect x="20" y="30" width="14" height="7" rx="2" fill="${hatColor}"/><rect x="38" y="30" width="14" height="7" rx="2" fill="${hatColor}"/><path d="M34 33h4" stroke="${hatColor}" stroke-width="2"/>`; break;
    case "flower": hat = `<circle cx="36" cy="14" r="5" fill="${hatColor}"/><circle cx="30" cy="18" r="4" fill="${hatColor}"/><circle cx="42" cy="18" r="4" fill="${hatColor}"/><circle cx="36" cy="17" r="3" fill="#ffe27a"/>`; break;
    case "cap": hat = `<path d="M18 20Q36 4 54 20v4H18z" fill="${hatColor}"/><rect x="14" y="20" width="14" height="5" rx="2" fill="${hatColor}"/>`; break;
    case "crown": hat = `<path d="m20 22 4-12 6 8 6-10 6 10 6-8 4 12z" fill="${hatColor}"/>`; break;
    case "mohawk": hat = `<path d="m31 4 5 16L41 4l-5-6zm-6 6 4 10 4-10-4-5zm14 0 4 10 4-10-4-5z" fill="${hatColor}"/>`; break;
    case "headband": hat = `<rect x="19" y="25" width="34" height="6" rx="2" fill="${hatColor}"/><circle cx="19" cy="28" r="3" fill="${hatColor}"/>`; break;
    case "goggles": hat = `<circle cx="28" cy="34" r="7.5" fill="${hatColor}"/><circle cx="44" cy="34" r="7.5" fill="${hatColor}"/><path d="M34 34h4" stroke="${hatColor}" stroke-width="4"/><circle cx="28" cy="34" r="3.5" fill="#bfe9ff"/><circle cx="44" cy="34" r="3.5" fill="#bfe9ff"/>`; break;
    case "bowtie": hat = `<path d="m27 46 9-5v10zm18 0-9-5v10z" fill="${hatColor}"/><circle cx="36" cy="46" r="2.2" fill="#2a1a0a"/>`; break;
    case "eyepatch": hat = `<rect x="24" y="31" width="13" height="9" rx="2" fill="${hatColor}"/><path d="m18 29 34 9" stroke="${hatColor}" stroke-width="2.5"/>`; break;
    case "cap_shades": hat = `<path d="M18 20Q36 4 54 20v4H18z" fill="${hatColor}"/><rect x="14" y="20" width="14" height="5" rx="2" fill="${hatColor}"/><rect x="20" y="30" width="14" height="7" rx="2" fill="#222222"/><rect x="38" y="30" width="14" height="7" rx="2" fill="#222222"/><path d="M34 33h4" stroke="#222222" stroke-width="2"/>`; break;
  }

  const [scaleX, scaleY] = BUILD_SCALE[character.build] || [1, 1];
  const arms = character.build === "twin"
    ? `<path d="M20 30C8 26 6 14 12 10c4-2 8 2 8 10zm32 0c12-4 14-16 8-20-4-2-8 2-8 10z" fill="${body}"/>`
    : `<path d="M20 40c-10 0-12-10-8-16 3-4 8-2 8 4zm32 0c10 0 12-10 8-16-3-4-8-2-8 4z" fill="${body}"/>`;

  return `<svg viewBox="0 0 72 72" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <ellipse cx="36" cy="64" rx="16" ry="4" fill="rgba(0,0,0,.35)"/>
    <g transform="translate(36 38) scale(${scaleX} ${scaleY}) translate(-36 -38)">
      <path d="M36 62c-12 0-12-18-12-28 0-14 6-22 12-22s12 8 12 22c0 10 0 28-12 28z" fill="${body}"/>
      ${arms}
      <path d="M36 62c-12 0-12-18-12-28 0-14 6-22 12-22" fill="none" stroke="${dark}" stroke-width="2"/>
      ${hat}
      <circle cx="30" cy="36" r="2.4" fill="#1a1327"/><circle cx="42" cy="36" r="2.4" fill="#1a1327"/>
      <path d="M31 44q5 4 10 0" stroke="#1a1327" stroke-width="2" fill="none" stroke-linecap="round"/>
    </g>
  </svg>`;
}

function generateOval(radiusX, radiusZ, count) {
  return Array.from({ length: count + 1 }, (_, index) => {
    const angle = (index / count) * Math.PI * 2;
    return { x: Math.cos(angle) * radiusX, z: Math.sin(angle) * radiusZ };
  });
}

function generateFigureEight(size, count) {
  return Array.from({ length: count + 1 }, (_, index) => {
    const angle = (index / count) * Math.PI * 2;
    const denominator = 1 + Math.sin(angle) ** 2;
    return {
      x: (size * Math.cos(angle)) / denominator,
      z: (size * Math.sin(angle) * Math.cos(angle)) / denominator,
    };
  });
}

function generateWavyLoop(baseRadius, amplitude, frequency, count) {
  return Array.from({ length: count + 1 }, (_, index) => {
    const angle = (index / count) * Math.PI * 2;
    const radius = baseRadius + Math.sin(angle * frequency) * amplitude;
    return { x: Math.cos(angle) * radius, z: Math.sin(angle) * radius * 0.75 };
  });
}

function generateRoundedRect(halfWidth, halfHeight, radius, cornerSegments) {
  const points = [];
  const cornerX = halfWidth - radius;
  const cornerZ = halfHeight - radius;
  const segmentLength = ((Math.PI / 2) * radius) / cornerSegments;
  const addArc = (cx, cz, startAngle, endAngle) => {
    for (let index = 0; index <= cornerSegments; index += 1) {
      const t = index / cornerSegments;
      const angle = startAngle + (endAngle - startAngle) * t;
      points.push({ x: cx + Math.cos(angle) * radius, z: cz + Math.sin(angle) * radius });
    }
  };
  const addEdge = (x1, z1, x2, z2) => {
    const length = Math.hypot(x2 - x1, z2 - z1);
    const steps = Math.max(2, Math.round(length / segmentLength));
    for (let index = 1; index < steps; index += 1) {
      const t = index / steps;
      points.push({ x: x1 + (x2 - x1) * t, z: z1 + (z2 - z1) * t });
    }
  };
  addArc(cornerX, -cornerZ, -Math.PI / 2, 0);
  addEdge(halfWidth, -cornerZ, halfWidth, cornerZ);
  addArc(cornerX, cornerZ, 0, Math.PI / 2);
  addEdge(cornerX, halfHeight, -cornerX, halfHeight);
  addArc(-cornerX, cornerZ, Math.PI / 2, Math.PI);
  addEdge(-halfWidth, cornerZ, -halfWidth, -cornerZ);
  addArc(-cornerX, -cornerZ, Math.PI, Math.PI * 1.5);
  addEdge(-cornerX, -halfHeight, cornerX, -halfHeight);
  points.push({ ...points[0] });
  return points;
}

// Colors punched up toward a more saturated, "toy arcade kart" look (was
// leaning muted/pastel-desaturated) — same theme per map, just more vivid.
// All four tracks got the same "busy, landmark-filled circuit" treatment
// (inspired by the density of big real-world-city kart tracks — skyline
// landmarks visible from anywhere on the lap, dense scenery, never a bare
// stretch) via decorDensity (extra decor per lap) + landmarks (one or two
// big signature structures placed once, not scattered like regular decor).
const MAPS = [
  { id: "duna", name: "Duna Solar", desc: "Oval veloz no deserto ao pôr do sol, entre um obelisco de cacto gigante e um arco de pedra", skyTop: "#ff8a3d", skyBottom: "#ffdf8a", ground: 0xf0ab3a, road: 0x7a5738, fog: 0xffb35f, points: generateOval(340, 230, 36), width: 70, decor: "cactus", decorDensity: 1.7, landmarks: "desert" },
  { id: "canyon", name: "Canyon Espinho", desc: "Pista em oito cercada por rochas, sob duas agulhas de pedra gigantes", skyTop: "#f04a22", skyBottom: "#ffa060", ground: 0xd35a26, road: 0x5c3a26, fog: 0xff7a54, points: generateFigureEight(360, 38), width: 64, decor: "rock", decorDensity: 1.7, landmarks: "canyon" },
  { id: "oasis", name: "Oásis Verde", desc: "Curvas sinuosas entre palmeiras e uma grande lagoa refletindo o céu", skyTop: "#2f9fd4", skyBottom: "#a8e6f0", ground: 0x3fae5b, road: 0x5a4534, fog: 0x7fd1e0, points: generateWavyLoop(300, 90, 3, 42), width: 68, decor: "palm", decorDensity: 1.7, landmarks: "oasis" },
  { id: "angelo", name: "Rua Angelo Rossa", desc: "Volta pela cidade ao entardecer, entre prédios, roda-gigante e a torre do relógio", skyTop: "#ef7fc0", skyBottom: "#ffd08a", ground: 0x4fae57, road: 0x454b58, fog: 0xf3b8c8, points: generateRoundedRect(300, 190, 90, 10), width: 58, decor: "houses", decorDensity: 1.9, landmarks: "city" },
];

function mapThumbnail(map) {
  const extras = map.decor === "rock"
    ? `<path d="m15 78 18-35 23 35zm175 0 18-30 20 30z" fill="#6f3d32"/>`
    : map.decor === "palm"
      ? `<path d="M35 85V35m0 5-18-12m18 12 17-14m-17 9-25 4m25-4 24 5M205 85V44m0 4-17-13m17 13 18-11" stroke="#315f41" stroke-width="7" stroke-linecap="round"/>`
      : map.decor === "houses"
        ? `<g fill="#c9926a"><rect x="16" y="60" width="26" height="22"/><rect x="178" y="64" width="22" height="18"/></g><g fill="#7a4a3a"><path d="M12 60 29 46 46 60z"/><path d="M175 64 189 52 203 64z"/></g><rect x="24" y="70" width="6" height="8" fill="#4a3a2a"/><rect x="184" y="72" width="5" height="7" fill="#4a3a2a"/>`
        : `<path d="M31 84V42m0 13-12-9m12 22 13-10M211 84V48m0 13-12-9" stroke="#396a45" stroke-width="8" stroke-linecap="round"/>`;

  return `<svg viewBox="0 0 240 110" preserveAspectRatio="none" aria-hidden="true">
    <defs><linearGradient id="sky-${map.id}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${map.skyTop}"/><stop offset="1" stop-color="${map.skyBottom}"/></linearGradient></defs>
    <rect width="240" height="110" fill="url(#sky-${map.id})"/>
    <circle cx="190" cy="25" r="16" fill="#ffe59a" opacity=".85"/>
    <path d="M0 75Q45 53 85 72t80-2q38-17 75 4v36H0z" fill="${hex(map.ground)}"/>
    ${extras}
    <path d="M-20 108Q55 45 120 89t140-20" fill="none" stroke="${hex(map.road)}" stroke-width="22"/>
    <path d="M-20 108Q55 45 120 89t140-20" fill="none" stroke="#f3d58d" stroke-width="2" stroke-dasharray="8 8" opacity=".8"/>
  </svg>`;
}

const state = {
  currentScreen: "titleScreen",
  selectedChar: null,
  selectedMap: null,
  difficulty: "medio",
  renderer: null,
  scene: null,
  camera: null,
  karts: [],
  itemBoxes: [],
  traps: [],
  projectiles: [],
  particles: [],
  skidMarks: [],
  emoteSprites: [],
  selectedEmotes: loadSelectedEmotes(),
  raceTime: 0,
  raceStarted: false,
  raceOver: false,
  paused: false,
  raceActive: false,
  rafId: null,
  countdownTimer: null,
  resultsTimer: null,
  mode: "solo",
  socket: null,
  playerId: null,
  roomCode: null,
  isHost: false,
  roomPlayers: [],
  remoteKarts: {},
  netSendAccum: 0,
  reconnectAttempts: 0,
  reconnectTimer: null,
  intentionalDisconnect: false,
  lastConnectPayload: null,
};

const MULTIPLAYER_SERVER_URL = "ws://localhost:8090";

const keys = { up: false, down: false, left: false, right: false, drift: false };

function selectCard(card, selector) {
  document.querySelectorAll(selector).forEach((element) => element.classList.remove("selected"));
  card.classList.add("selected");
}

function isCharacterUnlocked(character) {
  if (!character.requiresUnlock) return true;
  return localStorage.getItem(`kaktosUnlock_${character.requiresUnlock}`) === "1";
}

function buildMenus() {
  const characterGrid = document.getElementById("charGrid");
  CHARACTERS.forEach((character) => {
    const card = document.createElement("button");
    card.className = "char-card";
    card.type = "button";
    card.setAttribute("role", "option");
    card.setAttribute("aria-selected", "false");
    if (character.featured) card.classList.add("featured");
    const locked = !isCharacterUnlocked(character);
    if (locked) {
      card.classList.add("locked");
      card.setAttribute("aria-disabled", "true");
      card.innerHTML = `${cactusSVG(character)}<div class="lock-badge">🔒</div><div class="card-name">${character.name}</div><div class="lock-hint">Vença no Difícil</div>`;
    } else {
      card.innerHTML = `${cactusSVG(character)}<div class="card-name">${character.name}</div>`;
    }
    card.addEventListener("click", () => {
      if (card.classList.contains("locked")) return;
      selectCard(card, ".char-card");
      document.querySelectorAll(".char-card").forEach((element) => element.setAttribute("aria-selected", String(element === card)));
      state.selectedChar = character;
      document.getElementById("toMapBtn").disabled = false;
    });
    characterGrid.appendChild(card);
  });

  const mapGrid = document.getElementById("mapGrid");
  MAPS.forEach((map) => {
    const card = document.createElement("button");
    card.className = "map-card";
    card.type = "button";
    card.setAttribute("role", "option");
    card.setAttribute("aria-selected", "false");
    card.innerHTML = `<div class="map-thumb">${mapThumbnail(map)}</div><div class="map-copy"><div class="card-name">${map.name}</div><p class="map-description">${map.desc}</p></div>`;
    card.addEventListener("click", () => {
      selectCard(card, ".map-card");
      document.querySelectorAll(".map-card").forEach((element) => element.setAttribute("aria-selected", String(element === card)));
      state.selectedMap = map;
      document.getElementById("startBtn").disabled = false;
    });
    mapGrid.appendChild(card);
  });

  ["fc1", "fc2", "fc3", "fc4"].forEach((id, index) => {
    document.getElementById(id).innerHTML = cactusSVG(CHARACTERS[(index * 2) % CHARACTERS.length]);
  });
}

function showScreen(id) {
  document.querySelectorAll(".screen").forEach((screen) => screen.classList.remove("active"));
  document.getElementById(id).classList.add("active");
  state.currentScreen = id;
}

function goToCharacterSelect() {
  if (state.currentScreen === "titleScreen") showScreen("menuScreen");
}

function disposeMaterial(material) {
  // Materials/textures we intentionally cache and reuse across races (see
  // questionMarkTexture/guardrailStripeTexture) are flagged persistent so we
  // don't dispose them out from under the next race.
  if (material.userData?.persistent) return;
  Object.keys(material).forEach((key) => {
    const value = material[key];
    if (value && value.isTexture && !value.userData?.persistent) value.dispose();
  });
  material.dispose();
}

function disposeScene(scene) {
  if (!scene) return;
  scene.traverse((object) => {
    if (object.isMesh || object.isSprite) {
      object.geometry?.dispose();
      if (Array.isArray(object.material)) object.material.forEach(disposeMaterial);
      else if (object.material) disposeMaterial(object.material);
    }
  });
  if (scene.background?.isTexture && !scene.background.userData?.persistent) scene.background.dispose();
  scene.clear();
}

// Bug fix: restarting a race (menu -> race -> menu -> race, or "Correr de novo")
// used to throw away the previous THREE.Scene without releasing its geometries,
// materials or canvas textures. The old WebGLRenderer/canvas were also dropped
// without an explicit dispose, which can exhaust the browser's limited pool of
// live WebGL contexts after a handful of restarts (context loss => black/frozen
// track). We now dispose the whole scene graph before tearing down the renderer.
function stopRace() {
  state.raceActive = false;
  state.raceStarted = false;
  cancelAnimationFrame(state.rafId);
  clearInterval(state.countdownTimer);
  clearTimeout(state.resultsTimer);
  stopEngineSound();
  disposeScene(state.scene);
  state.scene = null;
  state.renderer?.dispose();
  state.renderer?.forceContextLoss?.();
  state.renderer = null;
  Object.keys(keys).forEach((key) => { keys[key] = false; });
  document.getElementById("fxOverlay")?.classList.remove("boosting", "drift-orange", "drift-purple");
}

function bindInterface() {
  document.getElementById("startPrompt").addEventListener("click", () => { state.mode = "solo"; goToCharacterSelect(); });
  document.getElementById("toMapBtn").addEventListener("click", () => showScreen(state.mode === "online" ? "onlineScreen" : "mapScreen"));
  document.getElementById("backCharBtn").addEventListener("click", () => showScreen("menuScreen"));
  document.getElementById("startBtn").addEventListener("click", () => { showScreen("raceScreen"); startRace(); });
  document.getElementById("pauseBtn").addEventListener("click", togglePause);
  document.getElementById("resumeBtn").addEventListener("click", togglePause);
  document.getElementById("restartBtn").addEventListener("click", () => { document.getElementById("pauseOverlay").classList.remove("show"); startRace(); });
  document.getElementById("quitBtn").addEventListener("click", () => { document.getElementById("pauseOverlay").classList.remove("show"); stopRace(); showScreen(state.mode === "online" ? "lobbyScreen" : "mapScreen"); });
  document.getElementById("againBtn").addEventListener("click", () => { document.getElementById("results").classList.remove("show"); startRace(); });
  document.getElementById("menuBtn").addEventListener("click", () => { document.getElementById("results").classList.remove("show"); stopRace(); showScreen(state.mode === "online" ? "lobbyScreen" : "mapScreen"); });
  document.getElementById("touchItem").addEventListener("pointerdown", (event) => { event.preventDefault(); if (state.raceStarted && !state.raceOver && !state.paused) triggerItemUse(state.karts[0]); });

  document.querySelectorAll(".diff-btn").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll(".diff-btn").forEach((element) => {
        element.classList.remove("selected");
        element.setAttribute("aria-checked", "false");
      });
      button.classList.add("selected");
      button.setAttribute("aria-checked", "true");
      state.difficulty = button.dataset.difficulty;
    });
  });

  document.querySelectorAll("[data-control]").forEach((button) => {
    const control = button.dataset.control;
    const press = (event) => { event.preventDefault(); keys[control] = true; button.classList.add("active"); button.setPointerCapture?.(event.pointerId); };
    const release = (event) => { event.preventDefault(); keys[control] = false; button.classList.remove("active"); };
    button.addEventListener("pointerdown", press);
    button.addEventListener("pointerup", release);
    button.addEventListener("pointercancel", release);
    button.addEventListener("lostpointercapture", release);
  });

  window.addEventListener("keydown", handleKeyDown);
  window.addEventListener("keyup", handleKeyUp);
  window.addEventListener("blur", () => Object.keys(keys).forEach((key) => { keys[key] = false; }));
  window.addEventListener("resize", resizeRenderer);

  document.getElementById("muteBtn").addEventListener("click", toggleMusicMute);
  updateMuteButton();
}

const MUSIC_BPM = 138;
const MUSIC_STEP_TIME = 60 / MUSIC_BPM / 4;
const MUSIC_STEP_COUNT = 16;
// Default drum pattern, used by any bar that doesn't specify its own —
// most of the "verse" bars below just reuse this.
const MUSIC_DEFAULT_KICK = [0, 3, 6, 8, 11, 14];
const MUSIC_DEFAULT_CLAP = [4, 12];
const MUSIC_DEFAULT_OPEN_HAT = [14];

// Music rework (was: 4 bars, identical drum pattern every bar, looping
// forever — read as very repetitive after a minute). Same chord loop
// (Em–C–G–D, the same one Mario Kart-style arcade tracks lean on constantly)
// but stretched into a proper 8-bar arrangement with real dynamics: a
// verse, a stripped-down breakdown, a rising buildup, and a dense "drop"
// with an extra arpeggio layer — so the loop is twice as long *and* the
// energy actually goes somewhere instead of sitting flat. Per-bar kick/clap
// /openHat let the drums vary instead of being a fixed global pattern.
const MUSIC_BARS = [
  { // 0 — verse (Em)
    bass: [41.2, 0, 41.2, 0, 61.74, 0, 41.2, 0, 49.0, 0, 41.2, 0, 61.74, 73.42, 0, 0],
    pad: [164.81, 196.0, 246.94],
    lead: { 1: 329.63, 3: 392.0, 5: 440.0, 7: 392.0, 9: 329.63, 11: 587.33, 13: 493.88, 15: 440.0 },
  },
  { // 1 — verse (C)
    bass: [32.7, 0, 32.7, 0, 49.0, 0, 32.7, 0, 41.2, 0, 32.7, 0, 49.0, 55.0, 0, 0],
    pad: [130.81, 164.81, 196.0],
    lead: { 1: 261.63, 3: 329.63, 5: 392.0, 7: 329.63, 9: 261.63, 11: 440.0, 13: 392.0, 15: 329.63 },
  },
  { // 2 — verse (G), a touch busier to lead into the fill
    bass: [49.0, 0, 49.0, 0, 73.42, 0, 49.0, 0, 61.74, 0, 49.0, 0, 73.42, 82.41, 0, 0],
    pad: [98.0, 123.47, 146.83],
    lead: { 1: 392.0, 3: 440.0, 5: 493.88, 7: 440.0, 9: 392.0, 11: 659.25, 13: 587.33, 15: 493.88 },
    kick: [0, 3, 6, 8, 10, 11, 14],
    openHat: [6, 14],
  },
  { // 3 — verse (D) with a small fill into the breakdown
    bass: [36.71, 0, 36.71, 0, 55.0, 0, 36.71, 0, 46.25, 0, 36.71, 0, 55.0, 61.74, 73.42, 82.41],
    pad: [146.83, 185.0, 220.0],
    lead: { 1: 293.66, 3: 369.99, 5: 440.0, 7: 369.99, 9: 293.66, 11: 493.88, 13: 440.0, 14: 369.99, 15: 440.0 },
    fill: true,
  },
  { // 4 — breakdown (Em): pull almost everything out so the drop lands hard
    bass: [41.2, 0, 0, 0, 0, 0, 0, 0, 41.2, 0, 0, 0, 0, 0, 0, 0],
    pad: [164.81, 196.0, 246.94],
    lead: {},
    kick: [0, 8],
    clap: [],
    openHat: [],
    breakdown: true,
  },
  { // 5 — buildup (C): hats creep back in, a rising arp teases the drop
    bass: [32.7, 0, 0, 0, 32.7, 0, 0, 0, 41.2, 0, 0, 0, 49.0, 0, 55.0, 0],
    pad: [130.81, 164.81, 196.0],
    lead: {},
    arp: { 2: 392.0, 6: 440.0, 10: 523.25, 12: 587.33, 13: 659.25, 14: 783.99, 15: 880.0 },
    kick: [0, 4, 8, 12],
    clap: [12],
    openHat: [2, 6, 10, 12, 13, 14, 15],
    buildup: true,
  },
  { // 6 — drop (G): the energetic peak — dense kick/clap, lead + arp together
    bass: [49.0, 49.0, 0, 49.0, 73.42, 0, 49.0, 49.0, 61.74, 0, 49.0, 49.0, 73.42, 0, 82.41, 0],
    pad: [98.0, 123.47, 146.83],
    lead: { 1: 392.0, 5: 493.88, 9: 392.0, 13: 587.33 },
    arp: { 3: 587.33, 7: 659.25, 11: 587.33, 15: 493.88 },
    kick: [0, 2, 3, 6, 8, 10, 11, 14],
    clap: [4, 8, 12],
    openHat: [6, 14],
    crashIn: true,
  },
  { // 7 — drop continues (D), big fill back into the loop
    bass: [36.71, 36.71, 0, 36.71, 55.0, 0, 36.71, 36.71, 46.25, 0, 36.71, 36.71, 55.0, 61.74, 73.42, 82.41],
    pad: [146.83, 185.0, 220.0],
    lead: { 1: 440.0, 5: 587.33, 9: 440.0 },
    arp: { 3: 659.25, 7: 739.99, 11: 659.25 },
    kick: [0, 2, 3, 6, 8, 10, 11, 12, 13, 14, 15],
    clap: [4, 12],
    openHat: [6, 12, 13, 14, 15],
    fill: true,
    bigFill: true,
  },
];
const MUSIC_BAR_COUNT = MUSIC_BARS.length;

let audioCtx = null;
let musicGain = null;
let sfxGain = null;
let musicTimer = null;
let musicStep = 0;
let musicMuted = localStorage.getItem("kaktosMuted") === "1";
let noiseBuffer = null;

function ensureAudio() {
  if (audioCtx) return;
  audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  musicGain = audioCtx.createGain();
  musicGain.gain.value = musicMuted ? 0 : 0.14;
  musicGain.connect(audioCtx.destination);
  sfxGain = audioCtx.createGain();
  sfxGain.gain.value = musicMuted ? 0 : 0.5;
  sfxGain.connect(audioCtx.destination);
  const bufferSize = audioCtx.sampleRate;
  noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const data = noiseBuffer.getChannelData(0);
  for (let index = 0; index < bufferSize; index += 1) data[index] = Math.random() * 2 - 1;
}

function playNoiseTo(destination, time, duration, filterFreq, filterType, level) {
  const source = audioCtx.createBufferSource();
  source.buffer = noiseBuffer;
  const filter = audioCtx.createBiquadFilter();
  filter.type = filterType;
  filter.frequency.value = filterFreq;
  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(level, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + duration);
  source.connect(filter);
  filter.connect(gain);
  gain.connect(destination);
  source.start(time);
  source.stop(time + duration + 0.02);
}

function playPickupSound() {
  if (!audioCtx) return;
  const time = audioCtx.currentTime + 0.01;
  [523.25, 783.99].forEach((freq, index) => {
    const osc = audioCtx.createOscillator();
    osc.type = "square";
    osc.frequency.value = freq;
    const gain = audioCtx.createGain();
    const t = time + index * 0.07;
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(0.18, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
    osc.connect(gain);
    gain.connect(sfxGain);
    osc.start(t);
    osc.stop(t + 0.16);
  });
}

function playUseSound() {
  if (!audioCtx) return;
  const time = audioCtx.currentTime + 0.01;
  const osc = audioCtx.createOscillator();
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(220, time);
  osc.frequency.exponentialRampToValueAtTime(880, time + 0.14);
  const filter = audioCtx.createBiquadFilter();
  filter.type = "highpass";
  filter.frequency.value = 200;
  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(0.001, time);
  gain.gain.linearRampToValueAtTime(0.22, time + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.2);
  osc.connect(filter);
  filter.connect(gain);
  gain.connect(sfxGain);
  osc.start(time);
  osc.stop(time + 0.22);
}

function playHitSound() {
  if (!audioCtx) return;
  const time = audioCtx.currentTime + 0.01;
  playNoiseTo(sfxGain, time, 0.22, 900, "lowpass", 0.4);
  const osc = audioCtx.createOscillator();
  osc.type = "square";
  osc.frequency.setValueAtTime(180, time);
  osc.frequency.exponentialRampToValueAtTime(60, time + 0.18);
  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(0.3, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.2);
  osc.connect(gain);
  gain.connect(sfxGain);
  osc.start(time);
  osc.stop(time + 0.22);
}

// Engine hum for the player's own kart — the car used to be completely
// silent except for one-shot pickup/use/hit stingers.
//
// v1 of this (two sawtooths detuned against each other, filtered bright up
// to ~2.6kHz) read as a harsh, buzzy "kazoo" rather than an engine —
// reported as "muito estranho". Reworked with a more standard small-engine
// recipe instead:
//  - one sawtooth (the harmonic "buzz" body) + one square one octave below
//    it (adds low-end weight so it doesn't sound thin on its own)
//  - a lowpass filter kept much darker overall (tops out well below the old
//    version) so it stays a warm rumble instead of a nasal whine
//  - a slow sine LFO modulating the output gain — a simple "putt-putt"
//    idle chug, tapering off as speed rises so it smooths into a drone at
//    speed, closer to how a small combustion engine actually behaves
// Scoped to the player's own kart only (no per-AI/remote engine — that
// would need spatial audio to sound right and adds a lot of nodes for
// limited payoff in a casual game).
let engineOsc1 = null;
let engineOscSub = null;
let engineFilter = null;
let engineGain = null;
let engineLFO = null;
let engineLFOGain = null;

function ensureEngineSound() {
  ensureAudio();
  if (audioCtx.state === "suspended") audioCtx.resume();
  if (engineOsc1) return;

  engineOsc1 = audioCtx.createOscillator();
  engineOsc1.type = "sawtooth";
  engineOsc1.frequency.value = 50;

  engineOscSub = audioCtx.createOscillator();
  engineOscSub.type = "square";
  engineOscSub.frequency.value = 25;

  engineFilter = audioCtx.createBiquadFilter();
  engineFilter.type = "lowpass";
  engineFilter.frequency.value = 180;
  engineFilter.Q.value = 0.6;

  engineGain = audioCtx.createGain();
  engineGain.gain.value = 0;

  // Idle "putter": a slow sine wave added on top of the gain param's own
  // value (Web Audio sums AudioParam automation with any connected
  // signal), giving a rhythmic chug instead of a dead-flat tone.
  engineLFO = audioCtx.createOscillator();
  engineLFO.type = "sine";
  engineLFO.frequency.value = 10;
  engineLFOGain = audioCtx.createGain();
  engineLFOGain.gain.value = 0.03;
  engineLFO.connect(engineLFOGain);
  engineLFOGain.connect(engineGain.gain);

  engineOsc1.connect(engineFilter);
  engineOscSub.connect(engineFilter);
  engineFilter.connect(engineGain);
  engineGain.connect(sfxGain); // sfxGain already respects the mute toggle

  engineOsc1.start();
  engineOscSub.start();
  engineLFO.start();
}

function updateEngineSound(kart) {
  if (!audioCtx || !engineGain || !kart) return;
  const speedRatio = Math.min(1, Math.abs(kart.speed) / 55);
  const now = audioCtx.currentTime;
  const smoothing = 0.09;
  const baseFreq = 46 + speedRatio * 118;
  engineOsc1.frequency.setTargetAtTime(baseFreq, now, smoothing);
  engineOscSub.frequency.setTargetAtTime(baseFreq / 2, now, smoothing);
  engineFilter.frequency.setTargetAtTime(160 + speedRatio * 900, now, smoothing);
  engineGain.gain.setTargetAtTime(0.05 + speedRatio * 0.075, now, smoothing);
  // Putter is most noticeable at idle/low speed and smooths out once
  // you're actually moving, like a real engine settling into a drone.
  engineLFO.frequency.setTargetAtTime(9 + speedRatio * 16, now, smoothing);
  engineLFOGain.gain.setTargetAtTime(0.035 - speedRatio * 0.026, now, smoothing);
}

function fadeOutEngineSound() {
  if (!audioCtx || !engineGain) return;
  engineGain.gain.setTargetAtTime(0, audioCtx.currentTime, 0.25);
}

function stopEngineSound() {
  engineOsc1?.stop();
  engineOscSub?.stop();
  engineLFO?.stop();
  engineOsc1?.disconnect();
  engineOscSub?.disconnect();
  engineLFO?.disconnect();
  engineLFOGain?.disconnect();
  engineFilter?.disconnect();
  engineGain?.disconnect();
  engineOsc1 = null;
  engineOscSub = null;
  engineFilter = null;
  engineGain = null;
  engineLFO = null;
  engineLFOGain = null;
}

function playKick(time) {
  const osc = audioCtx.createOscillator();
  osc.type = "sine";
  osc.frequency.setValueAtTime(150, time);
  osc.frequency.exponentialRampToValueAtTime(38, time + 0.09);
  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(0.85, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.22);
  osc.connect(gain);
  gain.connect(musicGain);
  osc.start(time);
  osc.stop(time + 0.25);
}

function playBass(freq, time, duration) {
  const osc = audioCtx.createOscillator();
  osc.type = "sawtooth";
  osc.frequency.value = freq;
  const filter = audioCtx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 420;
  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(0, time);
  gain.gain.linearRampToValueAtTime(0.5, time + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, time + duration);
  osc.connect(filter);
  filter.connect(gain);
  gain.connect(musicGain);
  osc.start(time);
  osc.stop(time + duration + 0.03);
}

function playLead(freq, time, duration) {
  const osc = audioCtx.createOscillator();
  osc.type = "square";
  osc.frequency.value = freq;
  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(0, time);
  gain.gain.linearRampToValueAtTime(0.15, time + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.001, time + duration);
  osc.connect(gain);
  gain.connect(musicGain);
  osc.start(time);
  osc.stop(time + duration + 0.02);
}

function playPad(freqs, time, duration) {
  freqs.forEach((freq) => {
    const osc = audioCtx.createOscillator();
    osc.type = "triangle";
    osc.frequency.value = freq;
    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(0.05, time + 0.3);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);
    osc.connect(gain);
    gain.connect(musicGain);
    osc.start(time);
    osc.stop(time + duration + 0.05);
  });
}

function playHihat(time, open) {
  playNoiseTo(musicGain, time, open ? 0.16 : 0.045, 7500, "highpass", open ? 0.12 : 0.15);
}

function playClap(time) {
  playNoiseTo(musicGain, time, 0.18, 1700, "bandpass", 0.32);
}

// A softer, shorter-plucked cousin of playLead — layered alongside the lead
// on the high-energy "drop" bars so they read as one bigger, busier
// arrangement instead of just a louder version of the verse.
function playArp(freq, time, duration) {
  const osc = audioCtx.createOscillator();
  osc.type = "triangle";
  osc.frequency.value = freq;
  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(0, time);
  gain.gain.linearRampToValueAtTime(0.11, time + 0.006);
  gain.gain.exponentialRampToValueAtTime(0.001, time + duration);
  osc.connect(gain);
  gain.connect(musicGain);
  osc.start(time);
  osc.stop(time + duration + 0.02);
}

// Bright noise swell marking a section change (the drop hitting on bar 6).
function playCrash(time) {
  playNoiseTo(musicGain, time, 0.9, 5500, "highpass", 0.16);
}

function scheduleMusicStep() {
  if (!audioCtx) return;
  const now = audioCtx.currentTime + 0.02;
  const step = musicStep % MUSIC_STEP_COUNT;
  const barIndex = Math.floor(musicStep / MUSIC_STEP_COUNT) % MUSIC_BAR_COUNT;
  const bar = MUSIC_BARS[barIndex];
  const kickSteps = bar.kick || MUSIC_DEFAULT_KICK;
  const clapSteps = bar.clap || MUSIC_DEFAULT_CLAP;
  const openHatSteps = bar.openHat || MUSIC_DEFAULT_OPEN_HAT;
  const bigFillRoll = bar.bigFill && step >= 12; // steps 12-15: rapid kick roll into the loop restart

  if (step === 0) {
    playPad(bar.pad, now, MUSIC_STEP_TIME * 15);
    if (bar.crashIn) playCrash(now);
  }
  if (kickSteps.includes(step) || bigFillRoll) playKick(now);
  if (clapSteps.includes(step)) playClap(now);
  playHihat(now, openHatSteps.includes(step) || bigFillRoll);
  const bassFreq = bar.bass[step];
  if (bassFreq) playBass(bassFreq, now, MUSIC_STEP_TIME * 1.7);
  if (bar.lead[step]) playLead(bar.lead[step], now, MUSIC_STEP_TIME * 1.3);
  if (bar.arp && bar.arp[step]) playArp(bar.arp[step], now, MUSIC_STEP_TIME * 0.9);
  musicStep += 1;
}

function startMusic() {
  ensureAudio();
  if (audioCtx.state === "suspended") audioCtx.resume();
  if (musicTimer) return;
  scheduleMusicStep();
  musicTimer = setInterval(scheduleMusicStep, MUSIC_STEP_TIME * 1000);
}

function toggleMusicMute() {
  ensureAudio();
  musicMuted = !musicMuted;
  musicGain.gain.value = musicMuted ? 0 : 0.14;
  sfxGain.gain.value = musicMuted ? 0 : 0.5;
  localStorage.setItem("kaktosMuted", musicMuted ? "1" : "0");
  updateMuteButton();
}

function updateMuteButton() {
  const button = document.getElementById("muteBtn");
  if (button) button.textContent = musicMuted ? "🔇" : "🔊";
}

function unlockAudioOnce() {
  startMusic();
  document.removeEventListener("pointerdown", unlockAudioOnce);
  document.removeEventListener("keydown", unlockAudioOnce);
}

function handleKeyDown(event) {
  const key = event.key;
  if (["ArrowUp", "w", "W"].includes(key)) keys.up = true;
  if (["ArrowDown", "s", "S"].includes(key)) keys.down = true;
  if (["ArrowLeft", "a", "A"].includes(key)) keys.left = true;
  if (["ArrowRight", "d", "D"].includes(key)) keys.right = true;
  if (key === "Shift" || key === "c" || key === "C") keys.drift = true;
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(key)) event.preventDefault();

  if (key === " " && state.raceStarted && !state.raceOver && !state.paused) triggerItemUse(state.karts[0]);
  if (["1", "2", "3"].includes(key) && state.mode === "online" && state.raceStarted && !state.raceOver && !state.paused) {
    triggerLocalEmote(Number(key) - 1);
  }
  if (key === "Escape" || key === "p" || key === "P") togglePause();
  if (key === "Enter") {
    if (state.currentScreen === "titleScreen") goToCharacterSelect();
    else if (state.currentScreen === "menuScreen" && state.selectedChar) showScreen("mapScreen");
    else if (state.currentScreen === "mapScreen" && state.selectedMap) { showScreen("raceScreen"); startRace(); }
  }
}

function handleKeyUp(event) {
  const key = event.key;
  if (["ArrowUp", "w", "W"].includes(key)) keys.up = false;
  if (["ArrowDown", "s", "S"].includes(key)) keys.down = false;
  if (["ArrowLeft", "a", "A"].includes(key)) keys.left = false;
  if (["ArrowRight", "d", "D"].includes(key)) keys.right = false;
  if (key === "Shift" || key === "c" || key === "C") keys.drift = false;
}

function togglePause() {
  if (!state.raceStarted || state.raceOver) return;
  state.paused = !state.paused;
  document.getElementById("pauseOverlay").classList.toggle("show", state.paused);
  document.getElementById("pauseBtn").textContent = state.paused ? "▶" : "Ⅱ";
  if (state.paused) fadeOutEngineSound();
}

function closestPointInfo(points, pointX, pointZ) {
  let best = { dist: Infinity, seg: 0, t: 0 };
  for (let index = 0; index < points.length - 1; index += 1) {
    const start = points[index];
    const end = points[index + 1];
    const segmentX = end.x - start.x;
    const segmentZ = end.z - start.z;
    const lengthSquared = segmentX ** 2 + segmentZ ** 2;
    let position = lengthSquared > 0 ? ((pointX - start.x) * segmentX + (pointZ - start.z) * segmentZ) / lengthSquared : 0;
    position = Math.max(0, Math.min(1, position));
    const closestX = start.x + segmentX * position;
    const closestZ = start.z + segmentZ * position;
    const distance = Math.hypot(pointX - closestX, pointZ - closestZ);
    if (distance < best.dist) best = { dist: distance, seg: index, t: position };
  }
  return best;
}

function updateItemHUD(kart) {
  if (!kart?.isPlayer) return;
  const label = kart.item ? `${ITEM_EMOJIS[kart.item]} ${ITEM_LABELS[kart.item]}` : "—";
  document.getElementById("itemPill").textContent = `Item: ${label}`;
}

function buildShellMesh(kind) {
  const colors = { green: 0x3fae5b, red: 0xe0422f, blue: 0x2f7fd0 };
  const group = new THREE.Group();
  const material = new THREE.MeshStandardMaterial({ color: colors[kind], roughness: 0.35, metalness: 0.25 });
  const shell = new THREE.Mesh(new THREE.SphereGeometry(0.9, 12, 12), material);
  group.add(shell);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.12, 6, 16), new THREE.MeshStandardMaterial({ color: 0xf5edcf, roughness: 0.5 }));
  rim.rotation.x = Math.PI / 2;
  group.add(rim);
  if (kind === "blue") {
    const wingMaterial = new THREE.MeshStandardMaterial({ color: 0xbfe9ff, roughness: 0.3 });
    [-1, 1].forEach((side) => {
      const wing = new THREE.Mesh(new THREE.ConeGeometry(0.4, 1, 6), wingMaterial);
      wing.rotation.z = side * Math.PI / 2;
      wing.position.set(side * 0.9, 0, 0);
      group.add(wing);
    });
  }
  group.traverse((object) => { if (object.isMesh) object.castShadow = true; });
  return group;
}

// Multiplayer fix: item usage (turbo, shells, traps, banana, lightning,
// star, boo, bullet...) never left the local client before — only raw
// position/lap data was broadcast (see the "state" message below). That
// meant real players could never actually hit each other with items, which
// guts the core kart-battle experience online. We broadcast the item kind
// the moment the local player uses it; peers replay the exact same
// triggerItemUse() logic on their copy of that player's remote kart, so
// trap/shell meshes appear for everyone and can hit anyone (including bots
// and the receiving player), just like a local single-player race.
function triggerItemUse(kart) {
  if (!kart?.item || !state.scene) return;
  if (kart.isPlayer && state.mode === "online") {
    sendMessage({ type: "item", itemKind: kart.item });
  }
  if (kart.isPlayer) playUseSound();
  if (kart.item === "turbo") {
    kart.boostTimer = 1.3;
    kart.speed += 20;
  } else if (kart.item === "trap" || kart.item === "banana" || kart.item === "fake_box") {
    const distanceBehind = 6;
    const trapX = kart.x - Math.cos(kart.angle) * distanceBehind;
    const trapZ = kart.z - Math.sin(kart.angle) * distanceBehind;
    let mesh;
    if (kart.item === "banana") {
      const material = new THREE.MeshStandardMaterial({ color: 0xf2cf3a, roughness: 0.55 });
      mesh = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.32, 8, 12, Math.PI * 1.3), material);
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.set(trapX, 0.34, trapZ);
    } else if (kart.item === "fake_box") {
      const material = new THREE.MeshStandardMaterial({ map: questionMarkTexture(), emissive: 0x662222, emissiveIntensity: 0.35, roughness: 0.4 });
      mesh = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.6, 1.6), material);
      mesh.position.set(trapX, 1.6, trapZ);
    } else {
      const material = new THREE.MeshStandardMaterial({ color: 0x3fae5b, roughness: 0.7, flatShading: true });
      mesh = new THREE.Mesh(new THREE.IcosahedronGeometry(1.1, 0), material);
      mesh.position.set(trapX, 1.1, trapZ);
    }
    mesh.castShadow = true;
    state.scene.add(mesh);
    state.traps.push({ mesh, x: trapX, z: trapZ, life: 9, owner: kart, immune: 0.6 });
  } else if (kart.item === "lightning") {
    state.karts.forEach((other) => {
      if (other !== kart && !other.invincible) other.shrinkTimer = 4.5;
    });
  } else if (kart.item === "green_shell" || kart.item === "red_shell" || kart.item === "blue_shell") {
    const kind = kart.item === "green_shell" ? "green" : kart.item === "red_shell" ? "red" : "blue";
    const startDistance = 4;
    const startX = kart.x + Math.cos(kart.angle) * startDistance;
    const startZ = kart.z + Math.sin(kart.angle) * startDistance;
    const mesh = buildShellMesh(kind);
    mesh.position.set(startX, 1.1, startZ);
    state.scene.add(mesh);
    let target = null;
    const ranked = rankKarts();
    if (kind === "red") {
      const shooterIndex = ranked.indexOf(kart);
      target = shooterIndex > 0 ? ranked[shooterIndex - 1] : null;
    } else if (kind === "blue") {
      target = ranked[0] !== kart ? ranked[0] : ranked[1] || null;
    }
    state.projectiles.push({ mesh, x: startX, z: startZ, angle: kart.angle, speed: kind === "blue" ? 62 : 58, life: 8, owner: kart, kind, target, immune: 0.25 });
  } else if (kart.item === "star") {
    kart.starTimer = 7;
    kart.speed += 8;
  } else if (kart.item === "boo") {
    // Known limitation: which kart gets robbed is picked from this client's
    // own local view (each peer only knows other real players' positions,
    // not their held item), so the donor can differ slightly between
    // clients when used online. Fully fixing that needs a server-authoritative
    // item state, which is a bigger change than this pass covers.
    const donors = state.karts.filter((other) => other !== kart && other.item);
    if (donors.length > 0) {
      const donor = donors[Math.floor(Math.random() * donors.length)];
      kart.item = donor.item;
      donor.item = null;
      updateItemHUD(donor);
    } else {
      kart.item = null;
    }
    kart.ghostTimer = 3.5;
    updateItemHUD(kart);
    return;
  }
  kart.item = null;
  updateItemHUD(kart);
}

function updateProjectiles(deltaTime) {
  for (let index = state.projectiles.length - 1; index >= 0; index -= 1) {
    const projectile = state.projectiles[index];
    projectile.life -= deltaTime;
    if (projectile.immune > 0) projectile.immune -= deltaTime;

    if (projectile.target && !projectile.target.finished) {
      const desiredAngle = Math.atan2(projectile.target.z - projectile.z, projectile.target.x - projectile.x);
      let difference = desiredAngle - projectile.angle;
      while (difference > Math.PI) difference -= Math.PI * 2;
      while (difference < -Math.PI) difference += Math.PI * 2;
      projectile.angle += Math.max(-3.2 * deltaTime, Math.min(3.2 * deltaTime, difference * 3));
    }

    projectile.x += Math.cos(projectile.angle) * projectile.speed * deltaTime;
    projectile.z += Math.sin(projectile.angle) * projectile.speed * deltaTime;

    if (projectile.kind === "green" && state.selectedMap) {
      const boundary = trackBoundary(state.selectedMap.width);
      const info = closestPointInfo(state.selectedMap.points, projectile.x, projectile.z);
      if (info.dist > boundary) {
        const segStart = state.selectedMap.points[info.seg];
        const segEnd = state.selectedMap.points[Math.min(info.seg + 1, state.selectedMap.points.length - 1)];
        const segX = segEnd.x - segStart.x;
        const segZ = segEnd.z - segStart.z;
        const segLength = Math.hypot(segX, segZ) || 1;
        const perpendicularX = -segZ / segLength;
        const perpendicularZ = segX / segLength;
        const closestX = segStart.x + segX * info.t;
        const closestZ = segStart.z + segZ * info.t;
        const sign = (projectile.x - closestX) * perpendicularX + (projectile.z - closestZ) * perpendicularZ >= 0 ? 1 : -1;
        projectile.x = closestX + perpendicularX * sign * boundary;
        projectile.z = closestZ + perpendicularZ * sign * boundary;
        const normalX = perpendicularX * sign;
        const normalZ = perpendicularZ * sign;
        const velocityX = Math.cos(projectile.angle);
        const velocityZ = Math.sin(projectile.angle);
        const dot = velocityX * normalX + velocityZ * normalZ;
        projectile.angle = Math.atan2(velocityZ - 2 * dot * normalZ, velocityX - 2 * dot * normalX);
      }
    }

    projectile.mesh.position.set(projectile.x, 1.1, projectile.z);
    projectile.mesh.rotation.y += deltaTime * 6;
    projectile.mesh.rotation.x += deltaTime * 4;

    let hit = false;
    if (projectile.immune <= 0) {
      state.karts.forEach((kart) => {
        if (kart !== projectile.owner && !kart.invincible && Math.hypot(kart.x - projectile.x, kart.z - projectile.z) < 3) {
          const strong = projectile.kind === "blue";
          kart.slowTimer = strong ? 2.2 : 1.4;
          kart.speed *= strong ? 0.15 : 0.35;
          hit = true;
          if (kart.isPlayer) playHitSound();
        }
      });
    }

    if (hit || projectile.life <= 0) {
      state.scene.remove(projectile.mesh);
      state.projectiles.splice(index, 1);
    }
  }
}

function spawnTrailParticle(kart, color) {
  const material = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.8 });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.32, 6, 6), material);
  const behindDistance = 2.8 + Math.random() * 0.6;
  const spread = (Math.random() - 0.5) * 1.3;
  const perpAngle = kart.angle + Math.PI / 2;
  mesh.position.set(
    kart.x - Math.cos(kart.angle) * behindDistance + Math.cos(perpAngle) * spread,
    0.55 + Math.random() * 0.35,
    kart.z - Math.sin(kart.angle) * behindDistance + Math.sin(perpAngle) * spread
  );
  state.scene.add(mesh);
  state.particles.push({ mesh, life: 0.45, maxLife: 0.45 });
}

function updateParticles(deltaTime) {
  for (let index = state.particles.length - 1; index >= 0; index -= 1) {
    const particle = state.particles[index];
    particle.life -= deltaTime;
    particle.mesh.position.y += deltaTime * 0.7;
    const ratio = Math.max(0, particle.life / particle.maxLife);
    particle.mesh.scale.setScalar(Math.max(0.12, ratio));
    particle.mesh.material.opacity = ratio * 0.8;
    if (particle.life <= 0) {
      state.scene.remove(particle.mesh);
      particle.mesh.geometry.dispose();
      particle.mesh.material.dispose();
      state.particles.splice(index, 1);
    }
  }
}

function spawnSkidMark(kart) {
  const material = new THREE.MeshBasicMaterial({ color: 0x1a1327, transparent: true, opacity: 0.4 });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 1.6), material);
  mesh.rotation.x = -Math.PI / 2;
  mesh.rotation.z = -kart.angle;
  const backDistance = 2.1;
  const sideOffset = 1.1 * kart.driftDir;
  const perpAngle = kart.angle + Math.PI / 2;
  mesh.position.set(
    kart.x - Math.cos(kart.angle) * backDistance + Math.cos(perpAngle) * sideOffset,
    0.04,
    kart.z - Math.sin(kart.angle) * backDistance + Math.sin(perpAngle) * sideOffset
  );
  state.scene.add(mesh);
  state.skidMarks.push({ mesh, life: 4, maxLife: 4 });
}

function updateSkidMarks(deltaTime) {
  for (let index = state.skidMarks.length - 1; index >= 0; index -= 1) {
    const mark = state.skidMarks[index];
    mark.life -= deltaTime;
    mark.mesh.material.opacity = Math.max(0, mark.life / mark.maxLife) * 0.4;
    if (mark.life <= 0) {
      state.scene.remove(mark.mesh);
      mark.mesh.geometry.dispose();
      mark.mesh.material.dispose();
      state.skidMarks.splice(index, 1);
    }
  }
}

function buildEmoteSprite(emoji) {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const context = canvas.getContext("2d");
  context.font = "96px sans-serif";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(emoji, 64, 70);
  const texture = new THREE.CanvasTexture(canvas);
  const material = new THREE.SpriteMaterial({ map: texture, transparent: true });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(3.4, 3.4, 1);
  return sprite;
}

function showEmoteOverKart(kart, emoji) {
  if (!state.scene || !kart) return;
  const sprite = buildEmoteSprite(emoji);
  sprite.position.set(kart.x, 4.5, kart.z);
  state.scene.add(sprite);
  state.emoteSprites.push({ sprite, life: 2, maxLife: 2, kart });
}

function updateEmoteSprites(deltaTime) {
  for (let index = state.emoteSprites.length - 1; index >= 0; index -= 1) {
    const entry = state.emoteSprites[index];
    entry.life -= deltaTime;
    entry.sprite.position.set(entry.kart.x, 4.5 + (entry.maxLife - entry.life) * 1.2, entry.kart.z);
    entry.sprite.material.opacity = Math.max(0, entry.life / entry.maxLife);
    if (entry.life <= 0) {
      state.scene.remove(entry.sprite);
      entry.sprite.material.map.dispose();
      entry.sprite.material.dispose();
      state.emoteSprites.splice(index, 1);
    }
  }
}

const EMOTE_PALETTE = ["👍", "😂", "😱", "😢", "🔥", "💀", "🎉", "👀", "❤️", "😴"];

function loadSelectedEmotes() {
  try {
    const saved = JSON.parse(localStorage.getItem("kaktosEmotes"));
    if (Array.isArray(saved) && saved.length === 3) return saved;
  } catch (error) {
    // ignore malformed storage
  }
  return ["👍", "😂", "😱"];
}

function renderEmoteSlots() {
  state.selectedEmotes.forEach((emoji, index) => {
    const slot = document.getElementById(`emoteSlot${index}`);
    if (slot) slot.textContent = emoji;
  });
}

function cycleEmoteSlot(index) {
  const current = state.selectedEmotes[index];
  const paletteIndex = EMOTE_PALETTE.indexOf(current);
  state.selectedEmotes[index] = EMOTE_PALETTE[(paletteIndex + 1) % EMOTE_PALETTE.length];
  localStorage.setItem("kaktosEmotes", JSON.stringify(state.selectedEmotes));
  renderEmoteSlots();
}

function triggerLocalEmote(index) {
  const emoji = state.selectedEmotes[index];
  if (!emoji || !state.karts[0]) return;
  sendMessage({ type: "emote", emoji });
  showEmoteOverKart(state.karts[0], emoji);
}

class Kart {
  constructor(character, isPlayer, startOffset, points, group, isRemote) {
    this.character = character;
    this.isPlayer = isPlayer;
    this.isRemote = Boolean(isRemote);
    this.netTarget = null;
    this.points = points;
    const start = points[0];
    const next = points[1];
    const startingAngle = Math.atan2(next.z - start.z, next.x - start.x);
    const perpendicular = startingAngle + Math.PI / 2;
    this.x = start.x + Math.cos(perpendicular) * startOffset;
    this.z = start.z + Math.sin(perpendicular) * startOffset;
    this.angle = startingAngle;
    this.speed = 0;
    this.lap = 1;
    this.lastProgress = 0;
    this.totalProgress = 0;
    this.finished = false;
    this.finishTime = null;
    this.aiTargetSeg = 2;
    this.item = null;
    this.boostTimer = 0;
    this.slowTimer = 0;
    this.shrinkTimer = 0;
    this.starTimer = 0;
    this.ghostTimer = 0;
    this.isDrifting = false;
    this.driftDir = 0;
    this.driftCharge = 0;
    this.trailCooldown = 0;
    this.skidCooldown = 0;
    this.aiUseCooldown = (2 + Math.random() * 3) * DIFFICULTIES[state.difficulty].itemCooldown;
    this.bounceTime = Math.random() * 10;
    this.mesh = buildKartMesh(character);
    this.bodyMaterial = this.mesh.userData.bodyMaterial;
    group.add(this.mesh);
  }

  get invincible() {
    return this.starTimer > 0 || this.ghostTimer > 0;
  }

  autoSteer(deltaTime, turnSpeedValue) {
    const target = this.points[this.aiTargetSeg % (this.points.length - 1)];
    const distanceX = target.x - this.x;
    const distanceZ = target.z - this.z;
    if (Math.hypot(distanceX, distanceZ) < 40) this.aiTargetSeg = (this.aiTargetSeg + 1) % (this.points.length - 1);
    const desiredAngle = Math.atan2(distanceZ, distanceX);
    let difference = desiredAngle - this.angle;
    while (difference > Math.PI) difference -= Math.PI * 2;
    while (difference < -Math.PI) difference += Math.PI * 2;
    this.angle += Math.max(-turnSpeedValue * deltaTime, Math.min(turnSpeedValue * deltaTime, difference * 2.2));
  }

  update(deltaTime, trackTime, roadWidth) {
    if (this.isRemote) {
      if (this.netTarget) {
        const lerpFactor = Math.min(1, deltaTime * 8);
        this.x += (this.netTarget.x - this.x) * lerpFactor;
        this.z += (this.netTarget.z - this.z) * lerpFactor;
        let angleDiff = this.netTarget.angle - this.angle;
        while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
        while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
        this.angle += angleDiff * lerpFactor;
        this.lap = this.netTarget.lap;
        this.totalProgress = this.netTarget.totalProgress;
        this.finished = this.netTarget.finished;
      }
      this.mesh.position.set(this.x, 0, this.z);
      this.mesh.rotation.y = -this.angle + Math.PI / 2;
      return;
    }
    const difficulty = DIFFICULTIES[state.difficulty];
    let maxSpeed = this.isPlayer ? 50 : (46 + Math.random() * 0.03) * difficulty.aiSpeed;
    let acceleration = this.isPlayer ? 42 : 42 * difficulty.aiAccel;
    const turnSpeed = 2.5;
    const aiTurnSpeed = turnSpeed * difficulty.aiTurn;
    const friction = 26;

    if (this.boostTimer > 0) {
      this.boostTimer -= deltaTime;
      maxSpeed *= 1.55;
      acceleration *= 1.4;
    }
    if (this.slowTimer > 0) {
      this.slowTimer -= deltaTime;
      this.speed *= 0.93;
    }
    if (this.shrinkTimer > 0) {
      this.shrinkTimer -= deltaTime;
      maxSpeed *= 0.55;
      acceleration *= 0.6;
    }
    if (this.starTimer > 0) {
      this.starTimer -= deltaTime;
      maxSpeed *= 1.3;
      acceleration *= 1.2;
    }
    if (this.ghostTimer > 0) this.ghostTimer -= deltaTime;

    if (this.finished) {
      this.speed *= 0.92;
    } else if (this.slowTimer <= 0 && this.isPlayer) {
      let throttle = 0;
      let steering = 0;
      if (keys.up) throttle = 1;
      if (keys.down) throttle = -0.6;
      if (keys.left) steering = -1;
      if (keys.right) steering = 1;
      this.speed += throttle * acceleration * deltaTime;

      const canDrift = keys.drift && steering !== 0 && this.speed > 15;
      if (canDrift) {
        if (!this.isDrifting) {
          this.isDrifting = true;
          this.driftDir = steering;
          this.driftCharge = 0;
        }
        if (steering === this.driftDir) this.driftCharge += deltaTime;
        this.angle += steering * turnSpeed * 1.6 * deltaTime * (0.4 + Math.min(1, Math.abs(this.speed) / 20));
      } else {
        if (this.isDrifting) {
          if (this.driftCharge > 1.7) { this.boostTimer = 1.3; this.speed += 26; }
          else if (this.driftCharge > 0.8) { this.boostTimer = 0.9; this.speed += 15; }
          this.isDrifting = false;
          this.driftCharge = 0;
        }
        this.angle += steering * turnSpeed * deltaTime * (0.4 + Math.min(1, Math.abs(this.speed) / 20));
      }
    } else if (this.slowTimer <= 0) {
      this.autoSteer(deltaTime, aiTurnSpeed);
      this.speed += acceleration * 0.8 * deltaTime;
      this.aiUseCooldown -= deltaTime;
      if (this.item && this.aiUseCooldown <= 0) {
        triggerItemUse(this);
        this.aiUseCooldown = (3 + Math.random() * 4) * difficulty.itemCooldown;
      }
    }

    const trackInfo = closestPointInfo(this.points, this.x, this.z);
    const offRoad = trackInfo.dist > roadWidth / 2;
    const surfaceMaxSpeed = offRoad ? maxSpeed * 0.45 : maxSpeed;
    if (this.speed > surfaceMaxSpeed) this.speed -= friction * (offRoad ? 2.2 : 2) * deltaTime;
    this.speed -= friction * deltaTime;
    this.speed = Math.max(0, Math.min(this.speed, maxSpeed * 1.1));

    this.x += Math.cos(this.angle) * this.speed * deltaTime;
    this.z += Math.sin(this.angle) * this.speed * deltaTime;

    const boundary = trackBoundary(roadWidth);
    const boundaryInfo = closestPointInfo(this.points, this.x, this.z);
    if (boundaryInfo.dist > boundary) {
      const segStart = this.points[boundaryInfo.seg];
      const segEnd = this.points[Math.min(boundaryInfo.seg + 1, this.points.length - 1)];
      const segX = segEnd.x - segStart.x;
      const segZ = segEnd.z - segStart.z;
      const segLength = Math.hypot(segX, segZ) || 1;
      const perpendicularX = -segZ / segLength;
      const perpendicularZ = segX / segLength;
      const closestX = segStart.x + segX * boundaryInfo.t;
      const closestZ = segStart.z + segZ * boundaryInfo.t;
      const sign = (this.x - closestX) * perpendicularX + (this.z - closestZ) * perpendicularZ >= 0 ? 1 : -1;
      const normalX = perpendicularX * sign;
      const normalZ = perpendicularZ * sign;
      this.x = closestX + normalX * boundary;
      this.z = closestZ + normalZ * boundary;

      let velocityX = Math.cos(this.angle) * this.speed;
      let velocityZ = Math.sin(this.angle) * this.speed;
      const inwardSpeed = velocityX * normalX + velocityZ * normalZ;
      if (inwardSpeed > 0) {
        velocityX -= inwardSpeed * normalX;
        velocityZ -= inwardSpeed * normalZ;
      }
      const slideSpeed = Math.hypot(velocityX, velocityZ) * 0.85;
      if (slideSpeed > 0.05) this.angle = Math.atan2(velocityZ, velocityX);
      this.speed = slideSpeed;
    }

    const progress = trackInfo.seg + trackInfo.t;
    let progressDelta = progress - this.lastProgress;
    const trackLength = this.points.length - 1;
    if (progressDelta < -trackLength / 2) progressDelta += trackLength;
    if (progressDelta > trackLength / 2) progressDelta -= trackLength;
    this.totalProgress += Math.max(progressDelta, -0.05);
    this.lastProgress = progress;

    const currentLap = Math.floor(this.totalProgress / trackLength) + 1;
    if (currentLap > this.lap) {
      this.lap = currentLap;
      if (this.lap > 3 && !this.finished) {
        this.finished = true;
        this.finishTime = trackTime;
      }
    }

    const speedRatio = Math.min(1, this.speed / 30);
    this.bounceTime += deltaTime * (2.4 + speedRatio * 5.5);
    const bounce = Math.sin(this.bounceTime) * 0.07 * speedRatio;
    this.mesh.position.set(this.x, Math.max(bounce, 0), this.z);
    this.mesh.rotation.y = -this.angle + Math.PI / 2;
    this.mesh.rotation.z += ((keys.left ? 0.06 : keys.right ? -0.06 : 0) - this.mesh.rotation.z) * 0.12;
    const shrink = this.shrinkTimer > 0 ? 0.55 : 1;
    this.mesh.scale.set(shrink, shrink, shrink);

    if (this.starTimer > 0 && this.bodyMaterial) {
      const hue = (trackTime * 2) % 1;
      this.bodyMaterial.emissive.setHSL(hue, 0.9, 0.5);
      this.bodyMaterial.emissiveIntensity = 0.8;
    } else if (this.isDrifting && this.bodyMaterial) {
      if (this.driftCharge > 1.7) this.bodyMaterial.emissive.setRGB(0.72, 0.25, 0.95);
      else if (this.driftCharge > 0.8) this.bodyMaterial.emissive.setRGB(1, 0.55, 0.1);
      else this.bodyMaterial.emissive.setRGB(0.25, 0.55, 1);
      this.bodyMaterial.emissiveIntensity = 0.6;
    } else if (this.bodyMaterial && this.bodyMaterial.emissiveIntensity !== 0) {
      this.bodyMaterial.emissive.setRGB(0, 0, 0);
      this.bodyMaterial.emissiveIntensity = 0;
    }

    const ghostActive = this.ghostTimer > 0;
    if (ghostActive || this.wasGhost) {
      this.mesh.traverse((object) => {
        if (object.isMesh) {
          object.material.transparent = true;
          object.material.opacity = ghostActive ? 0.4 : 1;
        }
      });
    }
    this.wasGhost = ghostActive;

    if ((this.boostTimer > 0 || this.starTimer > 0) && state.scene) {
      this.trailCooldown -= deltaTime;
      if (this.trailCooldown <= 0) {
        this.trailCooldown = 0.035;
        spawnTrailParticle(this, this.starTimer > 0 ? 0xffe27a : 0xff8c3f);
      }
    }

    if (this.isDrifting && state.scene) {
      this.skidCooldown -= deltaTime;
      if (this.skidCooldown <= 0) {
        this.skidCooldown = 0.05;
        spawnSkidMark(this);
      }
    }
  }
}

function bodyProfile(build) {
  const { rTop, rBot } = build;
  return [
    { t: 0, r: rBot * 0.62 },
    { t: 0.06, r: rBot * 0.98 },
    { t: 0.22, r: rBot * 1.04 },
    { t: 0.5, r: ((rBot + rTop) / 2) * 1.07 },
    { t: 0.74, r: rTop * 1.02 },
    { t: 0.92, r: rTop * 0.92 },
    { t: 1, r: rTop * 0.5 },
  ];
}

function buildBodyGeometry(build) {
  const profile = bodyProfile(build).map((point) => new THREE.Vector2(point.r, point.t * build.h));
  return new THREE.LatheGeometry(profile, 20);
}

function bodyRadiusAt(build, yFromCenter) {
  const t = Math.min(1, Math.max(0, (yFromCenter + build.h / 2) / build.h));
  const profile = bodyProfile(build);
  for (let index = 0; index < profile.length - 1; index += 1) {
    const start = profile[index];
    const end = profile[index + 1];
    if (t >= start.t && t <= end.t) {
      const localT = (t - start.t) / (end.t - start.t || 1);
      return start.r + (end.r - start.r) * localT;
    }
  }
  return profile[profile.length - 1].r;
}

function buildKartMesh(character) {
  const group = new THREE.Group();
  const build = BUILD_3D[character.build] || BUILD_3D.classic;
  const accentMaterial = new THREE.MeshStandardMaterial({ color: character.hatColor, roughness: 0.45, metalness: 0.4 });
  const darkMaterial = new THREE.MeshStandardMaterial({ color: 0x1a1327, roughness: 0.85 });
  const bodyMaterial = new THREE.MeshStandardMaterial({ color: character.body, roughness: 0.6, metalness: 0.05 });

  const chassis = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.85, 5.4), accentMaterial);
  chassis.position.y = 0.6;
  group.add(chassis);

  const bumper = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.6, 0.7), darkMaterial);
  bumper.position.set(0, 0.5, 2.8);
  group.add(bumper);

  [-1.2, 1.2].forEach((positionX) => {
    const stand = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.9, 0.25), darkMaterial);
    stand.position.set(positionX, 1.05, -2.6);
    group.add(stand);
  });
  const spoiler = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.22, 0.9), accentMaterial);
  spoiler.position.set(0, 1.5, -2.6);
  group.add(spoiler);

  const lightMaterial = new THREE.MeshStandardMaterial({ color: 0xfff2c0, emissive: 0xffe27a, emissiveIntensity: 0.8 });
  [-1.1, 1.1].forEach((positionX) => {
    const light = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), lightMaterial);
    light.position.set(positionX, 0.65, 3.1);
    group.add(light);
  });

  const wheelGeometry = new THREE.CylinderGeometry(0.72, 0.72, 0.6, 16);
  const rimGeometry = new THREE.TorusGeometry(0.4, 0.09, 8, 16);
  [[-1.65, 1.9], [1.65, 1.9], [-1.65, -1.9], [1.65, -1.9]].forEach(([positionX, positionZ]) => {
    const wheel = new THREE.Mesh(wheelGeometry, darkMaterial);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(positionX, 0.58, positionZ);
    group.add(wheel);
    const rim = new THREE.Mesh(rimGeometry, accentMaterial);
    rim.rotation.y = Math.PI / 2;
    rim.position.set(positionX + (positionX > 0 ? 0.32 : -0.32), 0.58, positionZ);
    group.add(rim);
  });

  const bodyY = 1 + build.h / 2;
  const body = new THREE.Mesh(buildBodyGeometry(build), bodyMaterial);
  body.position.y = bodyY - build.h / 2;
  group.add(body);
  const topY = bodyY + build.h / 2;
  const eyesY = bodyY + build.h * 0.18;

  const spikeMaterial = new THREE.MeshStandardMaterial({ color: 0xf5edcf, roughness: 0.5 });
  for (let index = 0; index < 9; index += 1) {
    const angle = (index / 9) * Math.PI * 2;
    const ringY = bodyY - build.h * 0.28 + (index % 3) * build.h * 0.22;
    const ringRadius = bodyRadiusAt(build, ringY - bodyY) * 0.95;
    const positionX = Math.cos(angle) * ringRadius;
    const positionZ = Math.sin(angle) * ringRadius;
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.36, 6), spikeMaterial);
    spike.position.set(positionX, ringY, positionZ);
    spike.lookAt(positionX * 2, ringY, positionZ * 2);
    spike.rotateX(Math.PI / 2);
    group.add(spike);
  }

  const armGeometry = new THREE.CylinderGeometry(0.38, 0.38, 1.5, 10);
  const armCapGeometry = new THREE.SphereGeometry(0.38, 10, 10);
  const armDistance = build.armRaised ? 1.3 : build.rTop + 0.35;
  [-1, 1].forEach((side) => {
    const arm = new THREE.Mesh(armGeometry, bodyMaterial);
    arm.position.set(side * armDistance, build.armY, 0);
    arm.rotation.z = side * -build.armAngle;
    group.add(arm);
    const capOffsetX = Math.sin(build.armAngle) * 0.75 * side;
    const capOffsetY = Math.cos(build.armAngle) * 0.75;
    const armCap = new THREE.Mesh(armCapGeometry, bodyMaterial);
    armCap.position.set(side * armDistance + capOffsetX, build.armY + capOffsetY, 0);
    group.add(armCap);
  });

  const eyesYFromCenter = eyesY - bodyY;
  const eyesSurfaceRadius = bodyRadiusAt(build, eyesYFromCenter);
  const eyeMaterial = new THREE.MeshBasicMaterial({ color: 0x1a1327 });
  const eyeGeometry = new THREE.SphereGeometry(0.14, 10, 10);
  const eyeHighlightMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const eyeHighlightGeometry = new THREE.SphereGeometry(0.05, 6, 6);
  [-0.4, 0.4].forEach((positionX) => {
    const eye = new THREE.Mesh(eyeGeometry, eyeMaterial);
    eye.position.set(positionX, eyesY, eyesSurfaceRadius * 0.95);
    group.add(eye);
    const highlight = new THREE.Mesh(eyeHighlightGeometry, eyeHighlightMaterial);
    highlight.position.set(positionX + 0.06, eyesY + 0.06, eyesSurfaceRadius * 0.95 + 0.09);
    group.add(highlight);
  });

  const mouthY = eyesY - 0.32;
  const mouthSurfaceRadius = bodyRadiusAt(build, mouthY - bodyY);
  const mouthMaterial = new THREE.MeshBasicMaterial({ color: 0x1a1327 });
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.05, 6, 10, Math.PI), mouthMaterial);
  mouth.rotation.z = Math.PI;
  mouth.position.set(0, mouthY, mouthSurfaceRadius + 0.02);
  group.add(mouth);

  addKartAccessory(group, character, build, topY, eyesY);
  group.traverse((object) => { if (object.isMesh) object.castShadow = true; });
  group.userData.bodyMaterial = bodyMaterial;
  return group;
}

function addKartAccessory(group, character, build, topY, eyesY) {
  const material = new THREE.MeshStandardMaterial({ color: character.hatColor, roughness: 0.5 });
  let accessory;
  switch (character.hat) {
    case "sombrero": accessory = new THREE.Mesh(new THREE.ConeGeometry(1.7, 0.5, 16), material); accessory.position.y = topY + 0.2; break;
    case "shades": accessory = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.32, 0.22), new THREE.MeshBasicMaterial({ color: 0x111111 })); accessory.position.set(0, eyesY, build.rTop * 1.02); break;
    case "goggles": {
      accessory = new THREE.Group();
      [-0.4, 0.4].forEach((positionX) => {
        const lens = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 10), material);
        lens.position.set(positionX, eyesY, build.rTop * 1.02);
        lens.scale.z = 0.6;
        accessory.add(lens);
      });
      break;
    }
    case "flower": accessory = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 12), material); accessory.position.y = topY + 0.35; break;
    case "cap": accessory = new THREE.Mesh(new THREE.ConeGeometry(0.95, 1, 12), material); accessory.position.y = topY + 0.4; break;
    case "crown": accessory = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.22, 8, 16), material); accessory.rotation.x = Math.PI / 2; accessory.position.y = topY + 0.1; break;
    case "mohawk": {
      accessory = new THREE.Group();
      [-1, 0, 1].forEach((index) => {
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.9, 6), material);
        spike.position.set(0, topY - 0.1, index * 0.5);
        accessory.add(spike);
      });
      break;
    }
    case "headband": accessory = new THREE.Mesh(new THREE.TorusGeometry(build.rTop * 0.98, 0.14, 8, 16), material); accessory.rotation.x = Math.PI / 2; accessory.position.y = eyesY + 0.15; break;
    case "bowtie": {
      accessory = new THREE.Group();
      [-1, 1].forEach((side) => {
        const wing = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.5, 4), material);
        wing.rotation.z = side * -Math.PI / 2;
        wing.position.set(side * 0.25, topY - build.h * 0.85, build.rTop * 0.9);
        accessory.add(wing);
      });
      break;
    }
    case "eyepatch": accessory = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.4, 0.15), material); accessory.position.set(-0.4, eyesY, build.rTop * 1.02); break;
    case "cap_shades": {
      accessory = new THREE.Group();
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.95, 1, 12), material);
      cap.position.y = topY + 0.4;
      accessory.add(cap);
      const shades = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.32, 0.22), new THREE.MeshBasicMaterial({ color: 0x111111 }));
      shades.position.set(0, eyesY, build.rTop * 1.02);
      accessory.add(shades);
      break;
    }
    default: accessory = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.4, 1.6), material); accessory.position.y = topY + 0.2;
  }
  group.add(accessory);
}

// Visual polish: the sky used to be a 2×512 gradient strip stretched across
// the screen — functional but flat. Same idea, bigger canvas, with a soft
// sun glow and a few hand-placed cloud blobs baked in for some atmosphere.
function createSkyTexture(top, bottom) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const context = canvas.getContext("2d");

  const gradient = context.createLinearGradient(0, 0, 0, 512);
  gradient.addColorStop(0, top);
  gradient.addColorStop(1, bottom);
  context.fillStyle = gradient;
  context.fillRect(0, 0, 512, 512);

  const sunX = 372;
  const sunY = 168;
  const glow = context.createRadialGradient(sunX, sunY, 0, sunX, sunY, 190);
  glow.addColorStop(0, "rgba(255,255,255,0.85)");
  glow.addColorStop(0.28, "rgba(255,235,190,0.5)");
  glow.addColorStop(1, "rgba(255,235,190,0)");
  context.fillStyle = glow;
  context.fillRect(0, 0, 512, 512);
  context.beginPath();
  context.fillStyle = "rgba(255,251,240,0.95)";
  context.arc(sunX, sunY, 32, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "rgba(255,255,255,0.32)";
  [[70, 96, 58], [168, 128, 42], [252, 84, 50], [430, 270, 68], [64, 308, 52], [312, 330, 46]].forEach(
    ([cx, cy, radius]) => {
      for (let lobe = -1; lobe <= 1; lobe += 1) {
        context.beginPath();
        context.ellipse(cx + lobe * radius * 0.62, cy, radius * 0.62, radius * 0.3, 0, 0, Math.PI * 2);
        context.fill();
      }
    }
  );

  return new THREE.CanvasTexture(canvas);
}

function buildRoadMesh(points, width, color) {
  const vertices = [];
  const uvs = [];
  for (let index = 0; index < points.length; index += 1) {
    const point = points[index];
    const next = points[Math.min(index + 1, points.length - 1)];
    const directionX = next.x - point.x;
    const directionZ = next.z - point.z;
    const length = Math.hypot(directionX, directionZ) || 1;
    const perpendicularX = -directionZ / length;
    const perpendicularZ = directionX / length;
    vertices.push(point.x + perpendicularX * width / 2, 0.02, point.z + perpendicularZ * width / 2);
    vertices.push(point.x - perpendicularX * width / 2, 0.02, point.z - perpendicularZ * width / 2);
    uvs.push(0, index, 1, index);
  }
  const indices = [];
  for (let index = 0; index < points.length - 1; index += 1) {
    const startLeft = index * 2;
    const startRight = index * 2 + 1;
    const endLeft = (index + 1) * 2;
    const endRight = (index + 1) * 2 + 1;
    indices.push(startLeft, endLeft, startRight, startRight, endLeft, endRight);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color, roughness: 0.8, metalness: 0.02 }));
  mesh.receiveShadow = true;
  return mesh;
}

const WALL_OFFSET = 2.4;
const WALL_HALF_WIDTH = 1.6;

function trackBoundary(roadWidth) {
  return roadWidth / 2 + WALL_OFFSET - WALL_HALF_WIDTH;
}

let cachedGuardrailStripeTexture = null;
function guardrailStripeTexture() {
  if (cachedGuardrailStripeTexture) return cachedGuardrailStripeTexture;
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 16;
  const context = canvas.getContext("2d");
  context.fillStyle = "#f5f0e6";
  context.fillRect(0, 0, 64, 16);
  context.fillStyle = "#e23b3b";
  for (let x = -16; x < 80; x += 16) {
    context.beginPath();
    context.moveTo(x, 16);
    context.lineTo(x + 16, 0);
    context.lineTo(x + 24, 0);
    context.lineTo(x + 8, 16);
    context.closePath();
    context.fill();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  // Note: THREE.Texture doesn't come with a `userData` object out of the
  // box (unlike Object3D/Material) — create it ourselves before tagging.
  texture.userData = { persistent: true };
  cachedGuardrailStripeTexture = texture;
  return cachedGuardrailStripeTexture;
}

function buildGuardrailGeometry(points, width, side) {
  const wallOffset = width / 2 + WALL_OFFSET;
  const wallHeight = 1.3;
  const vertices = [];
  const uvs = [];
  let distanceAcc = 0;
  for (let index = 0; index < points.length; index += 1) {
    const point = points[index];
    const next = points[Math.min(index + 1, points.length - 1)];
    const prev = points[Math.max(index - 1, 0)];
    const directionX = next.x - prev.x;
    const directionZ = next.z - prev.z;
    const length = Math.hypot(directionX, directionZ) || 1;
    const perpendicularX = -directionZ / length;
    const perpendicularZ = directionX / length;
    const railX = point.x + perpendicularX * side * wallOffset;
    const railZ = point.z + perpendicularZ * side * wallOffset;
    if (index > 0) {
      const previousPoint = points[index - 1];
      distanceAcc += Math.hypot(point.x - previousPoint.x, point.z - previousPoint.z);
    }
    vertices.push(railX, 0, railZ, railX, wallHeight, railZ);
    uvs.push(distanceAcc / 6, 0, distanceAcc / 6, 1);
  }
  const indices = [];
  for (let index = 0; index < points.length - 1; index += 1) {
    const bottomA = index * 2;
    const topA = index * 2 + 1;
    const bottomB = (index + 1) * 2;
    const topB = (index + 1) * 2 + 1;
    indices.push(bottomA, bottomB, topA, topA, bottomB, topB);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

// Visual polish (Mario Kart-style scenery pass): a red/white checkered curb
// hugging both edges of the road, the kind of "kart track" visual shorthand
// that reads instantly — every segment alternates color so it's a genuine
// checker pattern, not a repeating texture that can drift out of sync with
// track curvature.
function buildCurbStrip(points, roadWidth, scene) {
  const group = new THREE.Group();
  const curbWidth = 3.2;
  const curbHeight = 0.14; // a real (if small) raised curb, not just a flat decal
  // Unlit on purpose: curbs read as flat "painted" graphic markers in every
  // real kart-racer (not physically shaded surfaces). MeshBasicMaterial
  // alone wasn't enough, though — the renderer's ACESFilmicToneMapping
  // applies to every material by default (toneMapped defaults to true even
  // on "unlit" materials), which was compressing the color to a pale pink
  // right along with everything else. `toneMapped = false` opts these two
  // out so they render as the exact bold color specified, like a HUD chip.
  const redMaterial = new THREE.MeshBasicMaterial({ color: 0xe2402f, toneMapped: false });
  const whiteMaterial = new THREE.MeshBasicMaterial({ color: 0xf5f0e6, toneMapped: false });

  for (let index = 0; index < points.length - 1; index += 1) {
    const start = points[index];
    const end = points[index + 1];
    const dx = end.x - start.x;
    const dz = end.z - start.z;
    const segLength = Math.hypot(dx, dz) || 1;
    const angle = Math.atan2(dz, dx);
    const perpX = -dz / segLength;
    const perpZ = dx / segLength;
    const midX = (start.x + end.x) / 2;
    const midZ = (start.z + end.z) / 2;
    const material = index % 2 === 0 ? redMaterial : whiteMaterial;

    [1, -1].forEach((side) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(curbWidth, curbHeight, segLength * 1.04), material);
      // Sit squarely on the paved surface, hugging the inside of the road
      // edge — like a real curb, not out in the runoff/sand where it'd
      // fight visually with the guardrail's own candy stripe right next to it.
      const offset = side * (roadWidth / 2 - curbWidth / 2 - 0.15);
      mesh.rotation.y = Math.PI / 2 - angle;
      mesh.position.set(midX + perpX * offset, curbHeight / 2 + 0.015, midZ + perpZ * offset);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);
    });
  }
  scene.add(group);
  return group;
}

// Festive triangular pennant bunting strung across the start/finish line,
// like the flag rows over a real karting track's starting grid.
function buildStartBanner(points, roadWidth, scene) {
  const start = points[0];
  const next = points[1];
  const angle = Math.atan2(next.z - start.z, next.x - start.x);
  const perpX = -Math.sin(angle);
  const perpZ = Math.cos(angle);
  const colors = [0xf8b84e, 0xe95e83, 0x5fae66, 0xf0cc8a, 0xc99752];
  const poleHeight = 9;
  const flagCount = 12;
  const group = new THREE.Group();

  [-1, 1].forEach((side) => {
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.25, 0.3, poleHeight, 8),
      new THREE.MeshStandardMaterial({ color: 0xe9e2d0, roughness: 0.6 })
    );
    const poleOffset = (roadWidth / 2 + 2.5) * side;
    pole.position.set(start.x + perpX * poleOffset, poleHeight / 2, start.z + perpZ * poleOffset);
    pole.castShadow = true;
    group.add(pole);
  });

  for (let index = 0; index < flagCount; index += 1) {
    const t = index / (flagCount - 1);
    const flag = new THREE.Mesh(
      new THREE.ConeGeometry(0.55, 0.9, 3),
      new THREE.MeshStandardMaterial({ color: colors[index % colors.length], roughness: 0.5, side: THREE.DoubleSide })
    );
    const lateral = (t - 0.5) * (roadWidth + 5);
    const sag = Math.sin(t * Math.PI) * 1.4; // simple catenary-ish droop between the two poles
    flag.position.set(start.x + perpX * lateral, poleHeight - 1 - sag, start.z + perpZ * lateral);
    flag.rotation.x = Math.PI;
    flag.rotation.z = angle;
    flag.castShadow = true;
    group.add(flag);
  }

  scene.add(group);
  return group;
}

function buildGuardrails(points, width, scene) {
  // toneMapped: false for the same reason as the curb material below — keeps
  // the red/white candy stripe reading as bold color instead of getting
  // compressed toward pastel pink by ACESFilmicToneMapping. Still a lit
  // MeshStandardMaterial (not Basic) so the wall keeps its sense of depth.
  const material = new THREE.MeshStandardMaterial({ map: guardrailStripeTexture(), roughness: 0.55, side: THREE.DoubleSide, toneMapped: false });
  [-1, 1].forEach((side) => {
    const mesh = new THREE.Mesh(buildGuardrailGeometry(points, width, side), material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    scene.add(mesh);
  });
}

function buildDecor(points, width, kind, scene, density) {
  const decorCount = Math.round(64 * (density || 1));
  for (let index = 0; index < decorCount; index += 1) {
    const pointIndex = Math.floor((index / decorCount) * (points.length - 1));
    const point = points[pointIndex];
    const next = points[Math.min(pointIndex + 1, points.length - 1)];
    const directionX = next.x - point.x;
    const directionZ = next.z - point.z;
    const length = Math.hypot(directionX, directionZ) || 1;
    const perpendicularX = -directionZ / length;
    const perpendicularZ = directionX / length;
    const side = index % 2 === 0 ? 1 : -1;
    const offset = width / 2 + 12 + Math.random() * 56;
    const object = buildDecorObject(kind);
    object.position.x = point.x + perpendicularX * offset * side;
    object.position.z = point.z + perpendicularZ * offset * side;
    object.rotation.y = Math.random() * Math.PI;
    object.scale.multiplyScalar(0.75 + Math.random() * 0.75);
    object.traverse((child) => { if (child.isMesh) { child.castShadow = true; child.receiveShadow = true; } });
    scene.add(object);
  }
}

function buildDecorObject(kind) {
  if (kind === "rock") {
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(1.4 + Math.random() * 1.6), new THREE.MeshStandardMaterial({ color: 0x8a5a3f, roughness: 0.9, flatShading: true }));
    rock.position.y = 1.2;
    return rock;
  }

  if (kind === "houses") {
    const group = new THREE.Group();
    if (Math.random() < 0.28) {
      const poleMaterial = new THREE.MeshStandardMaterial({ color: 0x2c2c34, roughness: 0.6, metalness: 0.3 });
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 6, 8), poleMaterial);
      pole.position.y = 3;
      group.add(pole);
      const lampMaterial = new THREE.MeshStandardMaterial({ color: 0xfff2c0, emissive: 0xffdf8a, emissiveIntensity: 0.9 });
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.5, 10, 10), lampMaterial);
      lamp.position.y = 6.1;
      group.add(lamp);
    } else {
      const wallColors = [0xe8c39e, 0xd9a06b, 0xc9d6c0, 0xe3b8a0, 0xcfd9e0];
      const roofColors = [0xa0453a, 0x6b4a3f, 0x8a5a4a, 0x5a6b7a];
      const wallColor = wallColors[Math.floor(Math.random() * wallColors.length)];
      const roofColor = roofColors[Math.floor(Math.random() * roofColors.length)];
      const body = new THREE.Mesh(new THREE.BoxGeometry(6, 5, 6), new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.85 }));
      body.position.y = 2.5;
      group.add(body);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(4.6, 3, 4), new THREE.MeshStandardMaterial({ color: roofColor, roughness: 0.7 }));
      roof.rotation.y = Math.PI / 4;
      roof.position.y = 6.5;
      group.add(roof);
      const door = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2, 0.2), new THREE.MeshStandardMaterial({ color: 0x3a2a1f, roughness: 0.8 }));
      door.position.set(0, 1, 3.05);
      group.add(door);
    }
    return group;
  }

  const group = new THREE.Group();
  if (kind === "cactus") {
    const material = new THREE.MeshStandardMaterial({ color: 0x4f8a5b, roughness: 0.7 });
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 1, 4, 10), material);
    trunk.position.y = 2;
    group.add(trunk);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 2, 10), material);
    arm.position.set(1.2, 2.6, 0);
    arm.rotation.z = Math.PI / 4;
    group.add(arm);
  } else {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.5, 5, 10), new THREE.MeshStandardMaterial({ color: 0x8a6a3f, roughness: 0.8 }));
    trunk.position.y = 2.5;
    group.add(trunk);
    const leafMaterial = new THREE.MeshStandardMaterial({ color: 0x3fae5b, roughness: 0.6 });
    for (let index = 0; index < 5; index += 1) {
      const leaf = new THREE.Mesh(new THREE.ConeGeometry(1.2, 2.2, 6), leafMaterial);
      leaf.position.set(Math.cos(index * 1.26) * 0.8, 5.2, Math.sin(index * 1.26) * 0.8);
      leaf.rotation.x = Math.PI / 2.4;
      leaf.rotation.y = index * 1.26;
      group.add(leaf);
    }
  }
  return group;
}

// --- Landmarks ---------------------------------------------------------
// One or two big, one-off signature structures per track (not scattered
// like regular decor) — the kind of skyline piece you can spot from
// anywhere on the lap. Inspired by how busy, landmark-filled real-world
// circuit tracks read in other kart games: a wheel/tower/arch you keep
// driving past, not just filler scenery.

function landmarkSpot(points, width, t, sideOffset, side) {
  const index = Math.max(0, Math.min(points.length - 2, Math.floor(t * (points.length - 1))));
  const point = points[index];
  const next = points[Math.min(index + 1, points.length - 1)];
  const dx = next.x - point.x;
  const dz = next.z - point.z;
  const len = Math.hypot(dx, dz) || 1;
  const perpX = (-dz / len) * side;
  const perpZ = (dx / len) * side;
  return { x: point.x + perpX * (width / 2 + sideOffset), z: point.z + perpZ * (width / 2 + sideOffset) };
}

function placeLandmark(object, spot, scene) {
  object.position.set(spot.x, 0, spot.z);
  object.traverse((child) => { if (child.isMesh) { child.castShadow = true; child.receiveShadow = true; } });
  scene.add(object);
}

function buildClockTower() {
  const group = new THREE.Group();
  const stone = new THREE.MeshStandardMaterial({ color: 0xcabf9e, roughness: 0.8 });
  const trim = new THREE.MeshStandardMaterial({ color: 0x8a7550, roughness: 0.7 });
  const base = new THREE.Mesh(new THREE.BoxGeometry(9, 8, 9), stone);
  base.position.y = 4;
  group.add(base);
  const shaft = new THREE.Mesh(new THREE.BoxGeometry(6.4, 34, 6.4), stone);
  shaft.position.y = 25;
  group.add(shaft);
  [8, 16, 24, 32].forEach((y) => {
    const band = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.6, 6.8), trim);
    band.position.y = y;
    group.add(band);
  });
  const clockHousing = new THREE.Mesh(new THREE.BoxGeometry(7.4, 7.4, 1.2), trim);
  clockHousing.position.set(0, 38, 3.3);
  group.add(clockHousing);
  const clockFace = new THREE.Mesh(
    new THREE.CircleGeometry(3, 24),
    new THREE.MeshStandardMaterial({ color: 0xfff6dd, roughness: 0.4, emissive: 0xffe9a8, emissiveIntensity: 0.35, toneMapped: false })
  );
  clockFace.position.set(0, 38, 3.95);
  group.add(clockFace);
  [[0, 1.6, 0.15], [1.1, 0, 0.1]].forEach(([hx, hy]) => {
    const hand = new THREE.Mesh(new THREE.BoxGeometry(0.35, hy || 1.6, 0.1), new THREE.MeshStandardMaterial({ color: 0x2a2018, toneMapped: false }));
    hand.position.set(0, 38, 4.05);
    hand.rotation.z = hx === 0 ? 0 : -Math.PI / 2;
    group.add(hand);
  });
  const roof = new THREE.Mesh(new THREE.ConeGeometry(6.6, 10, 4), new THREE.MeshStandardMaterial({ color: 0x3f7a68, roughness: 0.6 }));
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 47;
  group.add(roof);
  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.4, 4, 8), trim);
  spire.position.y = 54;
  group.add(spire);
  return group;
}

function buildFerrisWheel() {
  const group = new THREE.Group();
  const wheelRadius = 22;
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(wheelRadius, 0.7, 10, 28),
    new THREE.MeshStandardMaterial({ color: 0xe95e83, roughness: 0.4, metalness: 0.3, toneMapped: false })
  );
  rim.position.y = wheelRadius + 6;
  group.add(rim);
  const spokeMaterial = new THREE.MeshStandardMaterial({ color: 0xf5f0e6, roughness: 0.5, toneMapped: false });
  const cabinColors = [0xf8b84e, 0x5fae66, 0x4aa8ff, 0xe95e83, 0xc99752, 0xffe27a];
  const spokeCount = 12;
  for (let index = 0; index < spokeCount; index += 1) {
    const angle = (index / spokeCount) * Math.PI * 2;
    const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, wheelRadius, 6), spokeMaterial);
    // Cylinders point along local +Y by default; rotating around Z by
    // (angle - 90°) swings that axis to point at (cos(angle), sin(angle))
    // in the wheel's own XY plane, so each spoke actually radiates outward
    // at its own angle instead of all twelve landing in the same spot.
    spoke.rotation.z = angle - Math.PI / 2;
    spoke.position.set(Math.cos(angle) * (wheelRadius / 2), wheelRadius + 6 + Math.sin(angle) * (wheelRadius / 2), 0);
    group.add(spoke);
    const cabin = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 2.2, 2.2),
      new THREE.MeshStandardMaterial({ color: cabinColors[index % cabinColors.length], roughness: 0.4, toneMapped: false })
    );
    cabin.position.set(Math.cos(angle) * wheelRadius, wheelRadius + 6 + Math.sin(angle) * wheelRadius, 0);
    group.add(cabin);
  }
  const legMaterial = new THREE.MeshStandardMaterial({ color: 0xd9d2c0, roughness: 0.6 });
  [-1, 1].forEach((side) => {
    [-1, 1].forEach((depth) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.9, wheelRadius + 8, 8), legMaterial);
      leg.position.set(side * 6, (wheelRadius + 6) / 2, depth * 4);
      leg.rotation.z = side * 0.18;
      group.add(leg);
    });
  });
  return group;
}

function buildGiantCactus() {
  const group = new THREE.Group();
  const material = new THREE.MeshStandardMaterial({ color: 0x3fae5b, roughness: 0.65 });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.2, 26, 12), material);
  trunk.position.y = 13;
  group.add(trunk);
  [
    { y: 12, side: 1 },
    { y: 17, side: -1 },
  ].forEach(({ y, side }) => {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.5, 10, 10), material);
    arm.position.set(side * 3.2, y + 4, 0);
    arm.rotation.z = side * (Math.PI / 5);
    group.add(arm);
    const tip = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 6, 10), material);
    tip.position.set(side * 6.4, y + 8.5, 0);
    group.add(tip);
  });
  return group;
}

function buildStoneArch() {
  const group = new THREE.Group();
  const material = new THREE.MeshStandardMaterial({ color: 0xc98a4f, roughness: 0.85, flatShading: true });
  [-1, 1].forEach((side) => {
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(3, 4, 24, 8), material);
    pillar.position.set(side * 11, 12, 0);
    group.add(pillar);
  });
  const arch = new THREE.Mesh(new THREE.TorusGeometry(11, 4, 8, 12, Math.PI), material);
  arch.position.y = 24;
  group.add(arch);
  return group;
}

function buildRockSpires() {
  const group = new THREE.Group();
  const material = new THREE.MeshStandardMaterial({ color: 0x8a4a32, roughness: 0.9, flatShading: true });
  [
    { x: 0, z: 0, base: 6, height: 34 },
    { x: 9, z: 4, base: 4, height: 22 },
  ].forEach(({ x, z, base, height }) => {
    let y = 0;
    let radius = base;
    while (y < height) {
      const segmentHeight = 6 + Math.random() * 3;
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(radius, 0), material);
      rock.position.set(x, y + segmentHeight / 2, z);
      rock.rotation.set(Math.random(), Math.random(), Math.random());
      group.add(rock);
      y += segmentHeight * 0.7;
      radius *= 0.82;
    }
  });
  return group;
}

function buildOasisPond() {
  const group = new THREE.Group();
  const water = new THREE.Mesh(
    new THREE.CircleGeometry(26, 32),
    new THREE.MeshStandardMaterial({ color: 0x2f9fd4, roughness: 0.15, metalness: 0.4, toneMapped: false })
  );
  water.rotation.x = -Math.PI / 2;
  water.position.y = 0.05;
  group.add(water);
  const bank = new THREE.Mesh(
    new THREE.RingGeometry(26, 29, 32),
    new THREE.MeshStandardMaterial({ color: 0xd9c88a, roughness: 0.9 })
  );
  bank.rotation.x = -Math.PI / 2;
  bank.position.y = 0.04;
  group.add(bank);
  for (let index = 0; index < 6; index += 1) {
    const angle = (index / 6) * Math.PI * 2;
    const palm = buildDecorObject("palm");
    palm.position.set(Math.cos(angle) * 22, 0, Math.sin(angle) * 22);
    palm.scale.multiplyScalar(1.1 + Math.random() * 0.4);
    group.add(palm);
  }
  return group;
}

function buildLandmarks(map, scene) {
  if (!map.landmarks) return;
  if (map.landmarks === "city") {
    placeLandmark(buildClockTower(), landmarkSpot(map.points, map.width, 0.06, 55, 1), scene);
    placeLandmark(buildFerrisWheel(), landmarkSpot(map.points, map.width, 0.55, 70, -1), scene);
  } else if (map.landmarks === "desert") {
    placeLandmark(buildGiantCactus(), landmarkSpot(map.points, map.width, 0.12, 45, 1), scene);
    placeLandmark(buildStoneArch(), landmarkSpot(map.points, map.width, 0.6, 50, -1), scene);
  } else if (map.landmarks === "canyon") {
    placeLandmark(buildRockSpires(), landmarkSpot(map.points, map.width, 0.15, 48, 1), scene);
    placeLandmark(buildRockSpires(), landmarkSpot(map.points, map.width, 0.68, 52, -1), scene);
  } else if (map.landmarks === "oasis") {
    placeLandmark(buildOasisPond(), landmarkSpot(map.points, map.width, 0.35, 70, 1), scene);
  }
}

// Bug fix: this used to build a brand new <canvas> + CanvasTexture every time
// it was called (every race start, and every time a "fake_box" trap was
// thrown), and none of those textures were ever disposed. Cache and reuse a
// single texture instance instead.
let cachedQuestionMarkTexture = null;
function questionMarkTexture() {
  if (cachedQuestionMarkTexture) return cachedQuestionMarkTexture;
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const context = canvas.getContext("2d");
  context.fillStyle = "#ffcc33";
  context.fillRect(0, 0, 128, 128);
  context.strokeStyle = "#aa6a00";
  context.lineWidth = 8;
  context.strokeRect(4, 4, 120, 120);
  context.fillStyle = "#3a2405";
  context.font = "900 90px sans-serif";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText("?", 64, 70);
  cachedQuestionMarkTexture = new THREE.CanvasTexture(canvas);
  cachedQuestionMarkTexture.userData = { persistent: true };
  return cachedQuestionMarkTexture;
}

function buildItemBoxes(points, scene) {
  const boxCount = 14;
  const material = new THREE.MeshStandardMaterial({ map: questionMarkTexture(), emissive: 0xaa6a00, emissiveIntensity: 0.35, roughness: 0.35, metalness: 0.35 });
  return Array.from({ length: boxCount }, (_, index) => {
    const point = points[Math.floor((index / boxCount) * (points.length - 1))];
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.7, 1.7), material);
    mesh.position.set(point.x, 2, point.z);
    mesh.castShadow = true;
    scene.add(mesh);
    return { mesh, x: point.x, z: point.z, active: true, cooldown: 0 };
  });
}

function resizeRenderer() {
  if (!state.renderer || !state.camera) return;
  const container = document.getElementById("threeContainer");
  const width = container.clientWidth;
  const height = container.clientHeight;
  state.camera.aspect = width / height;
  state.camera.updateProjectionMatrix();
  state.renderer.setSize(width, height, false);
}

function startRace() {
  stopRace();
  state.raceActive = true;
  const container = document.getElementById("threeContainer");
  container.innerHTML = "";
  document.getElementById("webglError").classList.remove("show");

  try {
    state.scene = new THREE.Scene();
    state.scene.background = createSkyTexture(state.selectedMap.skyTop, state.selectedMap.skyBottom);
    state.scene.fog = new THREE.Fog(state.selectedMap.fog, 300, 950);
    state.camera = new THREE.PerspectiveCamera(62, 1, 0.5, 2000);
    state.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  } catch (error) {
    state.raceActive = false;
    document.getElementById("webglError").classList.add("show");
    return;
  }

  state.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  state.renderer.shadowMap.enabled = true;
  state.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  state.renderer.outputEncoding = THREE.sRGBEncoding;
  state.renderer.toneMapping = THREE.ACESFilmicToneMapping;
  // Note: higher exposure does NOT mean more vivid colors under this
  // light rig — it pushes highlights closer to clipping/white, which
  // *desaturates* mid-tones under ACESFilmicToneMapping. Went slightly
  // below the original 1.1 instead, which reads more saturated in practice.
  state.renderer.toneMappingExposure = 1.02;
  container.appendChild(state.renderer.domElement);
  resizeRenderer();

  // Slightly dimmer than before (was 0.85/1.1) — the old values pushed
  // material colors close enough to overexposed that they read as pale
  // pastel instead of vivid, especially on saturated track markings.
  state.scene.add(new THREE.HemisphereLight(0xffffff, 0x554433, 0.72));
  const sun = new THREE.DirectionalLight(0xffffff, 0.95);
  sun.position.set(220, 320, 120);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -520;
  sun.shadow.camera.right = 520;
  sun.shadow.camera.top = 520;
  sun.shadow.camera.bottom = -520;
  sun.shadow.camera.near = 50;
  sun.shadow.camera.far = 1000;
  sun.shadow.bias = -0.0015;
  state.scene.add(sun);

  // Visual polish: a dim, cool-toned bounce light from the opposite side of
  // the sun. Cheap (no shadow map) but it keeps the shadow side of karts
  // and decor from going flat black, which reads much richer on screen.
  const bounce = new THREE.DirectionalLight(0x89a6ff, 0.28);
  bounce.position.set(-180, 90, -140);
  state.scene.add(bounce);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), new THREE.MeshStandardMaterial({ color: state.selectedMap.ground, roughness: 0.88 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  state.scene.add(ground);
  state.scene.add(buildRoadMesh(state.selectedMap.points, state.selectedMap.width, state.selectedMap.road));
  buildCurbStrip(state.selectedMap.points, state.selectedMap.width, state.scene);
  buildDecor(state.selectedMap.points, state.selectedMap.width, state.selectedMap.decor, state.scene, state.selectedMap.decorDensity);
  buildLandmarks(state.selectedMap, state.scene);
  buildGuardrails(state.selectedMap.points, state.selectedMap.width, state.scene);
  buildStartBanner(state.selectedMap.points, state.selectedMap.width, state.scene);
  state.itemBoxes = buildItemBoxes(state.selectedMap.points, state.scene);
  state.traps = [];
  state.projectiles = [];
  state.particles = [];
  state.skidMarks = [];
  state.emoteSprites = [];

  const start = state.selectedMap.points[0];
  const next = state.selectedMap.points[1];
  const startAngle = Math.atan2(next.z - start.z, next.x - start.x);
  const stripe = new THREE.Mesh(new THREE.PlaneGeometry(state.selectedMap.width, 4), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  stripe.rotation.x = -Math.PI / 2;
  stripe.rotation.z = -startAngle - Math.PI / 2;
  stripe.position.set(start.x, 0.03, start.z);
  state.scene.add(stripe);

  const kartGroup = new THREE.Group();
  state.scene.add(kartGroup);
  const startOffsets = [0, -14, 14, -26];
  const karts = [new Kart(state.selectedChar, true, startOffsets[0], state.selectedMap.points, kartGroup)];

  if (state.mode === "online") {
    const others = state.roomPlayers.filter((player) => player.id !== state.playerId);
    state.remoteKarts = {};
    others.forEach((player, index) => {
      const character = CHARACTERS.find((entry) => entry.id === player.characterId) || CHARACTERS[0];
      const kart = new Kart(character, false, startOffsets[(index + 1) % startOffsets.length], state.selectedMap.points, kartGroup, true);
      kart.remotePlayerId = player.id;
      state.remoteKarts[player.id] = kart;
      karts.push(kart);
    });
    const usedIds = new Set([state.selectedChar.id, ...others.map((player) => player.characterId)]);
    const remainingSlots = Math.max(0, 4 - karts.length);
    const botSeed = hashString(`${state.roomCode || "kaktos"}:${state.selectedMap.id}`);
    const bots = seededShuffle(CHARACTERS.filter((character) => !usedIds.has(character.id)), botSeed).slice(0, remainingSlots);
    bots.forEach((character) => {
      karts.push(new Kart(character, false, startOffsets[karts.length % startOffsets.length], state.selectedMap.points, kartGroup));
    });
  } else {
    const opponents = CHARACTERS.filter((character) => character.id !== state.selectedChar.id).sort(() => Math.random() - 0.5).slice(0, 3);
    karts.push(new Kart(opponents[0], false, -14, state.selectedMap.points, kartGroup));
    karts.push(new Kart(opponents[1], false, 14, state.selectedMap.points, kartGroup));
    karts.push(new Kart(opponents[2], false, -26, state.selectedMap.points, kartGroup));
  }
  state.karts = karts;

  state.raceTime = 0;
  state.raceStarted = false;
  state.raceOver = false;
  state.paused = false;
  document.getElementById("results").classList.remove("show");
  document.getElementById("pauseOverlay").classList.remove("show");
  document.getElementById("pauseBtn").textContent = "Ⅱ";
  updateItemHUD(state.karts[0]);
  startCountdown();
  updateCamera(true);
  ensureEngineSound();

  let lastFrame = performance.now();
  function loop(now) {
    if (!state.raceActive) return;
    const deltaTime = Math.min(0.033, (now - lastFrame) / 1000);
    lastFrame = now;
    if (state.raceStarted && !state.raceOver && !state.paused) {
      state.raceTime += deltaTime;
      state.karts.forEach((kart) => kart.update(deltaTime, state.raceTime, state.selectedMap.width));
      updateItems(deltaTime);
      updateTraps(deltaTime);
      updateProjectiles(deltaTime);
      updateParticles(deltaTime);
      updateSkidMarks(deltaTime);
      updateEmoteSprites(deltaTime);
      checkRaceEnd();
      updateCamera(false);
      drawSpeedometer();
      updateSpeedFX(state.karts[0]);
      updateEngineSound(state.karts[0]);
      if (state.mode === "online") {
        state.netSendAccum = (state.netSendAccum || 0) + deltaTime;
        if (state.netSendAccum > 0.08) {
          state.netSendAccum = 0;
          const player = state.karts[0];
          sendMessage({ type: "state", data: { x: player.x, z: player.z, angle: player.angle, lap: player.lap, totalProgress: player.totalProgress, finished: player.finished } });
        }
      }
    }
    updateHUD();
    state.renderer.render(state.scene, state.camera);
    state.rafId = requestAnimationFrame(loop);
  }
  state.rafId = requestAnimationFrame(loop);
}

function startCountdown() {
  clearInterval(state.countdownTimer);
  const countdown = document.getElementById("countdown");
  let count = 3;
  const display = (value) => {
    countdown.textContent = value;
    countdown.classList.remove("count-pop");
    void countdown.offsetWidth;
    countdown.classList.add("count-pop");
  };
  display(count);
  state.countdownTimer = setInterval(() => {
    count -= 1;
    if (count > 0) display(count);
    else if (count === 0) display("VAI!");
    else {
      clearInterval(state.countdownTimer);
      countdown.textContent = "";
      state.raceStarted = true;
    }
  }, 700);
}

function updateItems(deltaTime) {
  // Visual polish: pulse the shared item-box material's glow instead of
  // leaving it at a flat emissiveIntensity — gives the boxes an arcade-y
  // "pick me up" shimmer. Cheap: one shared material, no extra lights.
  const boxMaterial = state.itemBoxes[0]?.mesh.material;
  if (boxMaterial) {
    boxMaterial.emissiveIntensity = 0.35 + Math.sin(performance.now() * 0.004) * 0.18;
  }
  state.itemBoxes.forEach((box) => {
    if (box.active) {
      box.mesh.rotation.y += deltaTime * 1.6;
      box.mesh.rotation.x += deltaTime * 0.9;
      box.mesh.position.y = 2 + Math.sin(performance.now() * 0.003 + box.x) * 0.3;
      state.karts.forEach((kart) => {
        if (!kart.item && Math.hypot(kart.x - box.x, kart.z - box.z) < 6) {
          kart.item = pickRandomItem();
          updateItemHUD(kart);
          if (kart.isPlayer) playPickupSound();
          box.active = false;
          box.mesh.visible = false;
          box.cooldown = 6;
        }
      });
    } else {
      box.cooldown -= deltaTime;
      if (box.cooldown <= 0) { box.active = true; box.mesh.visible = true; }
    }
  });
}

function updateTraps(deltaTime) {
  for (let index = state.traps.length - 1; index >= 0; index -= 1) {
    const trap = state.traps[index];
    trap.life -= deltaTime;
    if (trap.immune > 0) trap.immune -= deltaTime;
    let hit = false;
    if (trap.immune <= 0) {
      state.karts.forEach((kart) => {
        if (kart !== trap.owner && kart.slowTimer <= 0 && !kart.invincible && Math.hypot(kart.x - trap.x, kart.z - trap.z) < 3) {
          kart.slowTimer = 1.4;
          kart.speed *= 0.3;
          hit = true;
          if (kart.isPlayer) playHitSound();
        }
      });
    }
    if (hit || trap.life <= 0) {
      state.scene.remove(trap.mesh);
      state.traps.splice(index, 1);
    }
  }
}

// Visual polish: reflects the player kart's boost/drift state as a
// screen-space glow (see #fxOverlay in styles.css) — same color language as
// the kart's own emissive tint in Kart.update(), so the feedback reads
// consistently whether you're looking at the kart or the edges of the screen.
function updateSpeedFX(player) {
  const overlay = document.getElementById("fxOverlay");
  if (!overlay || !player) return;
  const boosting = player.boostTimer > 0 || player.starTimer > 0;
  const driftTier = !boosting && player.isDrifting
    ? (player.driftCharge > 1.7 ? "purple" : player.driftCharge > 0.8 ? "orange" : null)
    : null;
  overlay.classList.toggle("boosting", boosting);
  overlay.classList.toggle("drift-purple", driftTier === "purple");
  overlay.classList.toggle("drift-orange", driftTier === "orange");
}

function drawSpeedometer() {
  const canvas = document.getElementById("speedometer");
  const player = state.karts[0];
  if (!canvas || !player) return;
  const ctx = canvas.getContext("2d");
  const size = canvas.width;
  const cx = size / 2;
  const cy = size / 2;
  const radius = size / 2 - 16;
  ctx.clearRect(0, 0, size, size);

  const startAngle = Math.PI * 0.75;
  const endAngle = Math.PI * 2.25;
  const gaugeMax = 70;
  const speedRatio = Math.min(1, Math.max(0, player.speed / gaugeMax));

  ctx.beginPath();
  ctx.arc(cx, cy, radius, startAngle, endAngle);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.18)";
  ctx.lineWidth = 10;
  ctx.lineCap = "round";
  ctx.stroke();

  const valueAngle = startAngle + (endAngle - startAngle) * speedRatio;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, startAngle, valueAngle);
  const gradient = ctx.createLinearGradient(0, 0, size, size);
  gradient.addColorStop(0, "#5f9c67");
  gradient.addColorStop(0.6, "#f8b84e");
  gradient.addColorStop(1, "#e95e83");
  ctx.strokeStyle = gradient;
  ctx.lineWidth = 10;
  ctx.lineCap = "round";
  ctx.stroke();

  for (let index = 0; index <= 8; index += 1) {
    const angle = startAngle + (endAngle - startAngle) * (index / 8);
    const inner = radius - 12;
    const outer = radius - 4;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner);
    ctx.lineTo(cx + Math.cos(angle) * outer, cy + Math.sin(angle) * outer);
    ctx.strokeStyle = "rgba(255, 245, 220, 0.5)";
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(valueAngle) * (radius - 16), cy + Math.sin(valueAngle) * (radius - 16));
  ctx.strokeStyle = "#f0cc8a";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, 5, 0, Math.PI * 2);
  ctx.fillStyle = "#f0cc8a";
  ctx.fill();

  ctx.fillStyle = "#fff5dc";
  ctx.font = "bold 22px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(String(Math.round(player.speed * 3)), cx, cy + radius * 0.48);
  ctx.font = "9px sans-serif";
  ctx.fillStyle = "rgba(255, 245, 220, 0.6)";
  ctx.fillText("km/h", cx, cy + radius * 0.48 + 15);
}

function updateCamera(immediate) {
  const player = state.karts[0];
  const cameraX = player.x - Math.cos(player.angle) * 17;
  const cameraZ = player.z - Math.sin(player.angle) * 17;
  const targetPosition = new THREE.Vector3(cameraX, 8.5, cameraZ);
  if (immediate) state.camera.position.copy(targetPosition);
  else state.camera.position.lerp(targetPosition, 0.12);
  state.camera.lookAt(new THREE.Vector3(player.x + Math.cos(player.angle) * 10, 2, player.z + Math.sin(player.angle) * 10));
}

// Deterministic PRNG (mulberry32) + seeded shuffle, used so every client in
// the same online room fills empty grid slots with the *same* filler bots
// in the *same* order. `.sort(() => Math.random() - 0.5)` was previously
// called independently on each client, so players in the same race would
// each see a different, unsynced set of filler bots — a confusing
// multiplayer bug since those bots are never network-synced.
function mulberry32(seed) {
  let a = seed | 0;
  return function generate() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashString(text) {
  let hash = 0;
  for (let index = 0; index < text.length; index += 1) {
    hash = (Math.imul(31, hash) + text.charCodeAt(index)) | 0;
  }
  return hash;
}

function seededShuffle(list, seed) {
  const random = mulberry32(seed);
  const copy = [...list];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
  }
  return copy;
}

function rankKarts() {
  return [...state.karts].sort((first, second) => second.totalProgress - first.totalProgress);
}

function updateHUD() {
  const player = state.karts[0];
  if (!player) return;
  document.getElementById("lapPill").textContent = `Volta ${Math.min(player.lap, 3)}/3`;
  const position = rankKarts().indexOf(player) + 1;
  document.getElementById("posPill").textContent = `${position}º lugar`;
  document.getElementById("timePill").textContent = `${state.raceTime.toFixed(1)}s`;
}

function checkRaceEnd() {
  if (state.karts[0].finished && !state.raceOver) {
    state.raceOver = true;
    fadeOutEngineSound();
    state.resultsTimer = window.setTimeout(showResults, 900);
  }
}

const RESULT_MEDALS = ["🥇", "🥈", "🥉"];

function spawnConfetti() {
  const container = document.getElementById("confetti");
  container.innerHTML = "";
  const colors = ["#f8b84e", "#e95e83", "#5f9c67", "#f0cc8a", "#fff5dc", "#c99752"];
  for (let index = 0; index < 60; index += 1) {
    const piece = document.createElement("div");
    piece.className = "confetti-piece";
    const color = colors[index % colors.length];
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.background = color;
    piece.style.animationDuration = `${1.6 + Math.random() * 1.6}s`;
    piece.style.animationDelay = `${Math.random() * 0.6}s`;
    piece.style.borderRadius = Math.random() > 0.5 ? "50%" : "2px";
    container.appendChild(piece);
  }
}

function showResults() {
  if (!state.raceActive) return;
  const ranked = rankKarts();
  const playerWon = ranked[0]?.isPlayer;

  const title = document.getElementById("resultsTitle");
  title.textContent = playerWon ? "Vitória!" : "Chegada!";
  title.classList.toggle("victory", Boolean(playerWon));
  document.getElementById("resultsEyebrow").textContent = playerWon ? "Você é o campeão" : "Bandeirada";

  const list = document.getElementById("resultsList");
  list.innerHTML = "";
  ranked.forEach((kart, index) => {
    const item = document.createElement("li");
    item.style.animationDelay = `${index * 90}ms`;
    if (index === 0) item.classList.add("rank-first");
    const medal = RESULT_MEDALS[index] || `${index + 1}º`;
    const time = kart.finishTime ? `${kart.finishTime.toFixed(1)}s` : "na pista";
    item.innerHTML = `${medal} <b>${kart.character.name}</b>${kart.isPlayer ? " (você)" : ""} — ${time}`;
    list.appendChild(item);
  });

  const unlockBanner = document.getElementById("unlockBanner");
  const justUnlocked = playerWon && state.difficulty === "dificil" && localStorage.getItem("kaktosUnlock_vini_gold") !== "1";
  if (justUnlocked) {
    localStorage.setItem("kaktosUnlock_vini_gold", "1");
    unlockBanner.hidden = false;
  } else {
    unlockBanner.hidden = true;
  }

  spawnConfetti();
  document.getElementById("results").classList.add("show");
}

function sendMessage(payload) {
  if (state.socket && state.socket.readyState === WebSocket.OPEN) {
    state.socket.send(JSON.stringify(payload));
  }
}

function setOnlineStatus(text) {
  const element = document.getElementById("onlineStatus");
  if (element) element.textContent = text;
}

function setConnPill(text) {
  const pill = document.getElementById("connPill");
  if (!pill) return;
  if (text) {
    pill.textContent = text;
    pill.hidden = false;
  } else {
    pill.hidden = true;
  }
}

const RECONNECT_DELAYS = [1000, 2000, 4000, 8000, 8000];

// Multiplayer fix: previously a dropped WebSocket (wifi hiccup, server
// restart, phone locking mid-tab-switch) just sat there — `state.socket`
// stayed non-null but CLOSED, `sendMessage` silently swallowed every future
// send, and the player only found out something was wrong when nothing
// worked anymore. We now tell connectSocket whether this close was
// something *we* asked for (leaving the room on purpose) vs. an unexpected
// drop, and retry with backoff in the latter case.
function connectSocket(onOpenPayload, isReconnect) {
  setOnlineStatus(isReconnect ? "Reconectando..." : "Conectando...");
  if (isReconnect) setConnPill("📶 Conexão perdida — reconectando...");
  let socket;
  try {
    socket = new WebSocket(MULTIPLAYER_SERVER_URL);
  } catch (error) {
    setOnlineStatus("Não foi possível conectar ao servidor.");
    return;
  }
  state.socket = socket;
  state.lastConnectPayload = onOpenPayload;
  state.intentionalDisconnect = false;
  socket.addEventListener("open", () => {
    state.reconnectAttempts = 0;
    socket.send(JSON.stringify(onOpenPayload));
  });
  socket.addEventListener("message", (event) => {
    let message;
    try { message = JSON.parse(event.data); } catch { return; }
    handleServerMessage(message);
  });
  socket.addEventListener("close", () => {
    if (state.socket !== socket) return; // superseded by a newer connection
    state.socket = null;
    if (state.intentionalDisconnect) return;

    if (state.currentScreen === "lobbyScreen" || state.currentScreen === "onlineScreen") {
      setOnlineStatus("Conexão perdida com o servidor.");
    }
    if (state.raceActive && !state.paused) togglePause();
    scheduleReconnect();
  });
  socket.addEventListener("error", () => {
    setOnlineStatus("Não foi possível conectar. Verifique se o servidor multiplayer está rodando.");
  });
}

function scheduleReconnect() {
  if (!state.roomCode || !state.selectedChar) return; // never actually joined a room
  if (state.reconnectAttempts >= RECONNECT_DELAYS.length) {
    setConnPill(null);
    setOnlineStatus("Não foi possível reconectar. Verifique sua internet e tente de novo.");
    return;
  }
  const delay = RECONNECT_DELAYS[state.reconnectAttempts];
  state.reconnectAttempts += 1;
  setConnPill(`📶 Conexão perdida — tentando de novo (${state.reconnectAttempts}/${RECONNECT_DELAYS.length})...`);
  clearTimeout(state.reconnectTimer);
  state.reconnectTimer = setTimeout(() => {
    connectSocket({ type: "join", code: state.roomCode, characterId: state.selectedChar.id, name: state.selectedChar.name }, true);
  }, delay);
}

function handleServerMessage(message) {
  if (message.type === "joined") {
    const wasMidRace = state.raceActive;
    state.playerId = message.playerId;
    state.roomCode = message.code;
    state.isHost = message.isHost;
    state.reconnectAttempts = 0;
    setConnPill(null);
    document.getElementById("lobbyCode").textContent = message.code;
    setOnlineStatus("");
    // Bug fix: a reconnect mid-race used to always jump back to the lobby
    // screen (showScreen("lobbyScreen") ran unconditionally here), yanking
    // the player out of a race they were still actively playing the moment
    // their connection recovered. Only send them to the lobby if they
    // weren't already racing.
    if (!wasMidRace) showScreen("lobbyScreen");
  } else if (message.type === "error") {
    setOnlineStatus(message.message);
  } else if (message.type === "roomState") {
    state.roomPlayers = message.players;
    state.isHost = message.hostId === state.playerId;
    renderLobby(message);
  } else if (message.type === "raceStart") {
    const map = MAPS.find((entry) => entry.id === message.mapId) || MAPS[0];
    state.selectedMap = map;
    const delay = Math.max(0, message.startAt - Date.now());
    setTimeout(() => {
      showScreen("raceScreen");
      startRace();
    }, delay);
  } else if (message.type === "state") {
    const kart = state.remoteKarts[message.playerId];
    if (kart) {
      kart.netTarget = { x: message.x, z: message.z, angle: message.angle, lap: message.lap, totalProgress: message.totalProgress, finished: message.finished };
    }
  } else if (message.type === "emote") {
    const kart = state.remoteKarts[message.playerId];
    if (kart) showEmoteOverKart(kart, message.emoji);
  } else if (message.type === "item") {
    const kart = state.remoteKarts[message.playerId];
    if (kart && ITEM_TYPES.includes(message.itemKind)) {
      kart.item = message.itemKind;
      triggerItemUse(kart);
    }
  }
}

function renderLobby(roomState) {
  const list = document.getElementById("lobbyPlayers");
  list.innerHTML = "";
  roomState.players.forEach((player) => {
    const character = CHARACTERS.find((entry) => entry.id === player.characterId) || CHARACTERS[0];
    const card = document.createElement("div");
    card.className = "lobby-player-card";
    card.innerHTML = `${cactusSVG(character)}<div class="card-name">${character.name}${player.id === state.playerId ? " (você)" : ""}</div>${player.id === roomState.hostId ? '<div class="host-badge">Anfitrião</div>' : ""}`;
    list.appendChild(card);
  });

  const hostControls = document.getElementById("lobbyHostControls");
  const waiting = document.getElementById("lobbyWaiting");
  if (state.isHost) {
    hostControls.hidden = false;
    waiting.hidden = true;
    const select = document.getElementById("lobbyMapSelect");
    if (!select.dataset.filled) {
      select.innerHTML = MAPS.map((map) => `<option value="${map.id}">${map.name}</option>`).join("");
      select.dataset.filled = "true";
      select.addEventListener("change", () => sendMessage({ type: "selectMap", mapId: select.value }));
    }
    select.value = roomState.mapId;
  } else {
    hostControls.hidden = true;
    waiting.hidden = false;
    const map = MAPS.find((entry) => entry.id === roomState.mapId);
    waiting.textContent = `O anfitrião vai escolher a pista e iniciar. Pista atual: ${map ? map.name : "—"}`;
  }
}

function leaveRoom() {
  state.intentionalDisconnect = true;
  clearTimeout(state.reconnectTimer);
  state.reconnectAttempts = 0;
  setConnPill(null);
  if (state.socket) {
    state.socket.close();
    state.socket = null;
  }
  state.mode = "solo";
  state.roomCode = null;
  state.isHost = false;
  state.roomPlayers = [];
  state.remoteKarts = {};
}

function bindMultiplayerInterface() {
  document.getElementById("onlinePrompt").addEventListener("click", () => {
    state.mode = "online";
    goToCharacterSelect();
  });

  document.getElementById("createRoomBtn").addEventListener("click", () => {
    if (!state.selectedChar) { setOnlineStatus("Escolha um piloto primeiro."); return; }
    connectSocket({ type: "create", characterId: state.selectedChar.id, name: state.selectedChar.name });
  });

  document.getElementById("showJoinBtn").addEventListener("click", () => {
    document.getElementById("joinForm").hidden = false;
    document.getElementById("codeInput").focus();
  });

  document.getElementById("joinRoomBtn").addEventListener("click", () => {
    const code = document.getElementById("codeInput").value.trim().toUpperCase();
    if (!code) { setOnlineStatus("Digite o código da sala."); return; }
    if (!state.selectedChar) { setOnlineStatus("Escolha um piloto primeiro."); return; }
    connectSocket({ type: "join", code, characterId: state.selectedChar.id, name: state.selectedChar.name });
  });

  document.getElementById("codeInput").addEventListener("keydown", (event) => {
    if (event.key === "Enter") document.getElementById("joinRoomBtn").click();
  });

  document.getElementById("backOnlineBtn").addEventListener("click", () => {
    state.mode = "solo";
    showScreen("menuScreen");
  });

  document.getElementById("copyCodeBtn").addEventListener("click", () => {
    if (!state.roomCode) return;
    navigator.clipboard?.writeText(state.roomCode).catch(() => {});
    const button = document.getElementById("copyCodeBtn");
    const original = button.textContent;
    button.textContent = "Copiado!";
    setTimeout(() => { button.textContent = original; }, 1400);
  });

  document.getElementById("lobbyStartBtn").addEventListener("click", () => sendMessage({ type: "start" }));

  document.getElementById("leaveLobbyBtn").addEventListener("click", () => {
    leaveRoom();
    showScreen("titleScreen");
  });

  document.querySelectorAll(".emote-slot").forEach((button) => {
    button.addEventListener("click", () => cycleEmoteSlot(Number(button.dataset.slot)));
  });
  renderEmoteSlots();
}

function playIntro() {
  const intro = document.getElementById("introScreen");
  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    showScreen("titleScreen");
  };
  const timer = setTimeout(finish, 2200);
  intro.addEventListener("click", () => { clearTimeout(timer); finish(); }, { once: true });
}

buildMenus();
bindInterface();
bindMultiplayerInterface();
playIntro();
document.addEventListener("pointerdown", unlockAudioOnce, { once: true });
document.addEventListener("keydown", unlockAudioOnce, { once: true });
