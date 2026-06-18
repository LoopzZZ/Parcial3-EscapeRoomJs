/* ══════════════════════════════════════════════════════
   ESCAPE ROOM — NEXUS//OS
   js/nivel1.js  —  El Guardián de la Ubicación
══════════════════════════════════════════════════════ */

/* ─────────────────────────────────────────────────────
   CONSTANTES
───────────────────────────────────────────────────── */
const PRECISION_LABELS = { '1': 'BAJA', '2': 'ESTÁNDAR', '3': 'ALTA' };

let watchId = null;   /* ID del watchPosition activo */

/* ─────────────────────────────────────────────────────
   INIT — llamado por app.js al arrancar
───────────────────────────────────────────────────── */
function initNivel1() {
  checkGeoAPI();
}

/* ─────────────────────────────────────────────────────
   VERIFICAR API
───────────────────────────────────────────────────── */
function checkGeoAPI() {
  const el = document.getElementById('geo-api-status');

  if (geoApiAvailable()) {
    el.textContent = 'DISPONIBLE';
    el.style.color = 'var(--neon-green)';
  } else {
    el.textContent = 'NO DISPONIBLE — usa un navegador compatible';
    el.style.color = 'var(--neon-red)';
    setStatus('loc-status', 'error',
      '⚠ Geolocation API no soportada en este navegador.');
    document.getElementById('btn-get-loc').disabled = true;
  }
}

/* ─────────────────────────────────────────────────────
   SOLICITAR UBICACIÓN
───────────────────────────────────────────────────── */
function requestLocation() {
  if (!geoApiAvailable()) return;

  const precVal = parseInt(document.getElementById('precision-range').value);
  const highAcc = precVal === 3;
  const timeout = precVal === 1 ? 5000 : precVal === 2 ? 10000 : 20000;

  /* Limpiar watch previo */
  if (watchId !== null) {
    navigator.geolocation.clearWatch(watchId);
    watchId = null;
  }

  setStatus('loc-status', 'loading',
    '⟳ Solicitando permisos al dispositivo...');
  addLog('loc-log',
    `» Solicitud enviada (precisión: ${PRECISION_LABELS[precVal]})...`);

  document.getElementById('btn-get-loc').disabled = true;

  const options = { enableHighAccuracy: highAcc, timeout, maximumAge: 0 };

  watchId = navigator.geolocation.watchPosition(
    onLocationSuccess,
    onLocationError,
    options
  );
}

/* ─────────────────────────────────────────────────────
   CALLBACK — ÉXITO
───────────────────────────────────────────────────── */
function onLocationSuccess(pos) {
  const { latitude: lat, longitude: lng, accuracy } = pos.coords;
  const ts = new Date(pos.timestamp);

  /* Guardar en state global (compartido con nivel2.js) */
  state.location = { lat, lng, accuracy, timestamp: ts };

  /* Mostrar coordenadas */
  const decimals =
    parseInt(document.getElementById('precision-range').value) + 3;

  document.getElementById('disp-lat').textContent  = lat.toFixed(decimals);
  document.getElementById('disp-lng').textContent  = lng.toFixed(decimals);
  document.getElementById('disp-acc').textContent  = `±${accuracy.toFixed(1)}`;
  document.getElementById('disp-time').textContent =
    ts.toLocaleTimeString('es');

  /* Quitar clase pending */
  ['disp-lat', 'disp-lng', 'disp-acc', 'disp-time'].forEach(id =>
    document.getElementById(id).classList.remove('pending')
  );

  /* Barra de confiabilidad (inversamente proporcional a accuracy) */
  const confidence =
    Math.min(100, Math.max(10, 100 - Math.log10(accuracy) * 30));
  document.getElementById('acc-fill').style.width =
    `${confidence.toFixed(0)}%`;

  setStatus('loc-status', 'success',
    `✓ Ubicación obtenida — precisión ±${accuracy.toFixed(1)} m`);
  addLog('loc-log',
    `» Lat: ${lat.toFixed(6)} | Lng: ${lng.toFixed(6)}`, 'ok');
  addLog('loc-log',
    `» Precisión: ±${accuracy.toFixed(1)} m | ${ts.toLocaleTimeString('es')}`,
    'ok');

  document.getElementById('btn-get-loc').disabled  = false;
  document.getElementById('btn-clear-loc').disabled = false;

  /* Desbloquear avance */
  if (!state.levelsComplete.includes(1)) {
    state.levelsComplete.push(1);
    updateHUD();

    document.getElementById('btn-advance-1').disabled = false;
    document.getElementById('advance-hint-1').textContent =
      '✓ Ubicación verificada. Puedes avanzar.';
    document.getElementById('advance-hint-1').style.color =
      'var(--neon-green)';

    addLog('loc-log',
      '» ¡Nivel 1 completado! Avance habilitado.', 'ok');
  }
}

/* ─────────────────────────────────────────────────────
   CALLBACK — ERROR
───────────────────────────────────────────────────── */
function onLocationError(err) {
  document.getElementById('btn-get-loc').disabled = false;

  let msg = '';
  switch (err.code) {
    case err.PERMISSION_DENIED:
      msg = '✕ Permiso denegado — el usuario bloqueó el acceso a la ubicación.';
      addLog('loc-log',
        '» Error: Permiso de geolocalización denegado.', 'err');
      break;
    case err.POSITION_UNAVAILABLE:
      msg = '✕ Ubicación no disponible — el dispositivo no puede determinar la posición.';
      addLog('loc-log',
        '» Error: Posición no disponible (señal insuficiente).', 'err');
      break;
    case err.TIMEOUT:
      msg = '✕ Tiempo de espera agotado — intenta de nuevo o reduce la precisión.';
      addLog('loc-log',
        '» Error: Timeout al obtener la ubicación.', 'err');
      break;
    default:
      msg = '✕ Error desconocido al obtener la ubicación.';
      addLog('loc-log',
        `» Error desconocido (código ${err.code}).`, 'err');
  }

  setStatus('loc-status', 'error', msg);
}

/* ─────────────────────────────────────────────────────
   LIMPIAR UBICACIÓN
───────────────────────────────────────────────────── */
function clearLocation() {
  if (watchId !== null) {
    navigator.geolocation.clearWatch(watchId);
    watchId = null;
  }

  state.location = null;

  ['disp-lat', 'disp-lng', 'disp-acc', 'disp-time'].forEach(id => {
    const el = document.getElementById(id);
    el.classList.add('pending');
    el.textContent =
      id === 'disp-lat' || id === 'disp-lng' ? '----.------' : '—';
  });

  document.getElementById('acc-fill').style.width = '0%';
  setStatus('loc-status', 'idle',
    'Esperando autorización del operador...');
  document.getElementById('btn-clear-loc').disabled = true;
  addLog('loc-log', '» Datos de ubicación borrados.', 'warn');

  /* Revocar avance si aún no había pasado de nivel */
  const idx = state.levelsComplete.indexOf(1);
  if (idx !== -1) {
    state.levelsComplete.splice(idx, 1);
    document.getElementById('btn-advance-1').disabled = true;
    document.getElementById('advance-hint-1').textContent =
      '▸ Se requiere ubicación confirmada para desbloquear el siguiente nivel.';
    document.getElementById('advance-hint-1').style.color = '';
    updateHUD();
  }
}

/* ─────────────────────────────────────────────────────
   CONTROL PRECISIÓN
───────────────────────────────────────────────────── */
function updatePrecision(val) {
  document.getElementById('precision-label').textContent =
    PRECISION_LABELS[val];
}
