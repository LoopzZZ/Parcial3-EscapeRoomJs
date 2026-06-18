/* ══════════════════════════════════════════════════════
   ESCAPE ROOM — NEXUS//OS
   js/app.js  —  Estado global · Boot · HUD · Navegación
══════════════════════════════════════════════════════ */

/* ─────────────────────────────────────────────────────
   STATE — fuente de verdad compartida entre todos los
   módulos de nivel. Cada nivel.js puede leer y escribir
   aquí según sus necesidades.
───────────────────────────────────────────────────── */
const state = {
  currentLevel  : 1,
  levelsComplete: [],   // e.g. [1, 2, 3 ...]

  /* Nivel 1 */
  location: null,       // { lat, lng, accuracy, timestamp }

  /* Nivel 2 — se llenará en nivel2.js */
  mapDrawn: false,

  /* Nivel 3 — se llenará en nivel3.js */
  photoTaken: false,

  /* Nivel 4 — se llenará en nivel4.js */
  statsReady: false,

  /* Nivel 5 — se llenará en nivel5.js */
  portalComplete: false,
};

/* ─────────────────────────────────────────────────────
   BOOT SEQUENCE
───────────────────────────────────────────────────── */
const bootLines = [
  { text: 'Iniciando NEXUS//OS...', cls: '', delay: 0 },
  { text: 'Cargando módulos del sistema...', cls: '', delay: 280 },
  { text: '[OK] Módulo de seguridad: ACTIVO', cls: 'ok', delay: 560 },
  { text: '[OK] Interfaz de usuario: LISTA', cls: 'ok', delay: 820 },
  { text: 'Verificando Geolocation API...', cls: '', delay: 1100 },
  { text: geoApiAvailable() ? '[OK] Geolocation API: DISPONIBLE' : '[WARN] Geolocation API: NO DISPONIBLE',
    cls: geoApiAvailable() ? 'ok' : 'warn', delay: 1400 },
  { text: '[OK] Canvas API: DISPONIBLE', cls: 'ok', delay: 1680 },
  { text: '[OK] MediaDevices API: DISPONIBLE', cls: 'ok', delay: 1920 },
  { text: '[OK] Web Workers: DISPONIBLES', cls: 'ok', delay: 2150 },
  { text: 'Desencriptando acceso a la cámara...', cls: '', delay: 2420 },
  { text: '████████████████ 100%', cls: '', delay: 2750 },
  { text: 'SISTEMA LISTO — DESAFÍO INICIADO', cls: 'ok', delay: 3050 },
];

function geoApiAvailable() {
  return 'geolocation' in navigator;
}

function runBoot() {
  const log = document.getElementById('boot-log');

  bootLines.forEach(({ text, cls, delay }) => {
    setTimeout(() => {
      const p = document.createElement('p');
      p.innerHTML = cls ? `<span class="${cls}">${text}</span>` : text;
      log.appendChild(p);
      log.scrollTop = log.scrollHeight;
    }, delay);
  });

  setTimeout(() => {
    document.getElementById('boot-screen').classList.add('hidden');
    initApp();
  }, 3600);
}

/* ─────────────────────────────────────────────────────
   APP INIT
───────────────────────────────────────────────────── */
function initApp() {
  updateHUD();
  /* Cada nivel.js expone su propia función init si la necesita.
     nivel1.js inicializa aquí porque es el primer nivel activo. */
  if (typeof initNivel1 === 'function') initNivel1();
}

/* ─────────────────────────────────────────────────────
   HUD UPDATE — refleja state.currentLevel y
   state.levelsComplete en la barra de nodos del header.
───────────────────────────────────────────────────── */
function updateHUD() {
  document.getElementById('hud-lvl-num').textContent =
    `0${state.currentLevel}`;

  document.getElementById('sys-status').textContent =
    state.levelsComplete.length === 5
      ? 'RECUPERADO ✓'
      : `${state.levelsComplete.length}/5 NIVELES`;

  for (let i = 1; i <= 5; i++) {
    const dot = document.getElementById(`dot-${i}`);
    const lbl = dot.nextElementSibling;

    dot.className = 'lvl-dot';
    lbl.className = 'lvl-label';

    if (state.levelsComplete.includes(i)) {
      dot.classList.add('complete');
      dot.textContent = '✓';
    } else if (i === state.currentLevel) {
      dot.classList.add('active');
      lbl.classList.add('active');
    } else {
      dot.classList.add('locked');
      lbl.classList.add('locked');
    }

    if (i < 5) {
      const conn = document.getElementById(`conn-${i}-${i + 1}`);
      conn.className =
        'lvl-connector' + (state.levelsComplete.includes(i) ? ' lit' : '');
    }
  }
}

/* ─────────────────────────────────────────────────────
   PANEL NAVIGATION
───────────────────────────────────────────────────── */
function showLevel(n) {
  document.querySelectorAll('.level-panel')
    .forEach(p => p.classList.remove('active'));

  document.getElementById(`panel-${n}`).classList.add('active');
  state.currentLevel = n;
  updateHUD();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function advanceToLevel(n) {
  if (!state.levelsComplete.includes(n - 1)) return;
  showLevel(n);

  /* Llamar al init del nivel destino si existe */
  const initFn = window[`initNivel${n}`];
  if (typeof initFn === 'function') initFn();
}

/* ─────────────────────────────────────────────────────
   HELPERS — UI compartidos entre todos los niveles
───────────────────────────────────────────────────── */
function setStatus(id, type, msg) {
  const el = document.getElementById(id);
  el.className = `status-line ${type}`;
  el.textContent = msg;
}

function addLog(containerId, msg, cls = '') {
  const box = document.getElementById(containerId);
  const p   = document.createElement('p');
  p.innerHTML = cls ? `<span class="${cls}">${msg}</span>` : msg;
  box.appendChild(p);
  box.scrollTop = box.scrollHeight;
}

/* ─────────────────────────────────────────────────────
   ENTRY POINT
───────────────────────────────────────────────────── */
runBoot();
