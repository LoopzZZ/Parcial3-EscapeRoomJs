/* ══════════════════════════════════════════════════════
   ESCAPE ROOM — NEXUS//OS
   js/nivel2.js — El Cartógrafo Perdido
══════════════════════════════════════════════════════ */

function initNivel2() {
  desbloquearEncabezadoNivel2();

  const content = document.getElementById("nivel2-content");
  const advanceArea = document.getElementById("advance-area-2");

  if (!state.location) {
    content.className = "locked-panel";
    content.innerHTML = `
      <div class="locked-icon">⬡</div>
      <p class="locked-text">
        NO HAY COORDENADAS DISPONIBLES<br><br>
        Regresa al Nivel 01 y obtén la ubicación.
      </p>
    `;
    advanceArea.style.display = "none";
    return;
  }

  content.className = "";
  content.innerHTML = `
    <div class="terminal-card">
      <p class="card-label">// SISTEMA CARTOGRÁFICO CANVAS</p>

      <div id="map-status" class="status-line idle">
        Esperando generación del mapa simplificado...
      </div>

      <div class="action-row">
        <button class="btn-neon" id="btn-draw-map">
          ▣ DIBUJAR MAPA
        </button>

        <button class="btn-neon btn-neon-red" id="btn-clear-map" disabled>
          ✕ LIMPIAR MAPA
        </button>
      </div>

      <div class="canvas-wrapper">
        <canvas id="nexus-map" width="760" height="420" class="nexus-canvas">
          Tu navegador no soporta Canvas.
        </canvas>
      </div>
    </div>

    <div class="terminal-card">
      <p class="card-label">// COORDENADAS RECIBIDAS DEL NIVEL 01</p>

      <div class="coord-grid">
        <div class="coord-box">
          <div class="coord-key">LATITUD</div>
          <div class="coord-val">${state.location.lat.toFixed(6)}</div>
        </div>

        <div class="coord-box">
          <div class="coord-key">LONGITUD</div>
          <div class="coord-val">${state.location.lng.toFixed(6)}</div>
        </div>

        <div class="coord-box">
          <div class="coord-key">PRECISIÓN</div>
          <div class="coord-val">±${state.location.accuracy.toFixed(1)} m</div>
        </div>

        <div class="coord-box">
          <div class="coord-key">FUENTE</div>
          <div class="coord-val">Nivel 01</div>
        </div>
      </div>
    </div>

    <div class="terminal-card">
      <p class="card-label">// LOG DEL CARTÓGRAFO</p>
      <div class="log-box" id="map-log">
        <p>» Canvas listo para generar mapa.</p>
        <p>» Coordenadas heredadas desde Nivel 01.</p>
      </div>
    </div>
  `;

  advanceArea.style.display = "flex";

  document.getElementById("btn-draw-map").onclick = drawNivel2Map;
  document.getElementById("btn-clear-map").onclick = clearNivel2Map;

  if (state.mapDrawn) {
    drawNivel2Map();
  }
}

function desbloquearEncabezadoNivel2() {
  const badge = document.querySelector("#panel-2 .panel-badge");
  const title = document.getElementById("title-2");

  if (badge) badge.classList.remove("locked");
  if (title) title.style.color = "var(--neon-green)";
}

function drawNivel2Map() {
  const canvas = document.getElementById("nexus-map");
  const ctx = canvas.getContext("2d");

  const width = canvas.width;
  const height = canvas.height;

  ctx.clearRect(0, 0, width, height);

  drawMapBackground(ctx, width, height);
  drawMapGrid(ctx, width, height);
  drawMapZones(ctx);
  drawMapRoads(ctx, width, height);

  const position = getCanvasPositionFromLocation(
    state.location.lat,
    state.location.lng,
    width,
    height
  );

  drawUserPosition(ctx, position.x, position.y);
  drawMapLabels(ctx, position.x, position.y);

  document.getElementById("btn-clear-map").disabled = false;

  setStatus(
    "map-status",
    "success",
    "✓ Mapa simplificado generado. Posición marcada correctamente."
  );

  addLog("map-log", "» Mapa simplificado dibujado en Canvas.", "ok");
  addLog("map-log", "» Figura requerida: rectángulo dibujado.", "ok");
  addLog("map-log", "» Figura requerida: línea dibujada.", "ok");
  addLog("map-log", "» Figura requerida: círculo dibujado.", "ok");
  addLog("map-log", "» Posición obtenida del Nivel 01 marcada en el mapa.", "ok");

  completarNivel2();
}

function drawMapBackground(ctx, width, height) {
  ctx.fillStyle = "#07111f";
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = "rgba(0, 255, 136, 0.35)";
  ctx.lineWidth = 3;
  ctx.strokeRect(12, 12, width - 24, height - 24);
}

function drawMapGrid(ctx, width, height) {
  ctx.strokeStyle = "rgba(0, 255, 136, 0.08)";
  ctx.lineWidth = 1;

  for (let x = 40; x < width; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }

  for (let y = 40; y < height; y += 40) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
}

function drawMapZones(ctx) {
  // Rectángulo obligatorio: zona/base urbana
  ctx.fillStyle = "rgba(56, 182, 255, 0.12)";
  ctx.strokeStyle = "#38b6ff";
  ctx.lineWidth = 2;
  ctx.fillRect(70, 70, 180, 110);
  ctx.strokeRect(70, 70, 180, 110);

  ctx.fillStyle = "#38b6ff";
  ctx.font = "12px Courier New";
  ctx.fillText("BASE NEXUS", 95, 130);

  // Otra zona decorativa
  ctx.fillStyle = "rgba(255, 182, 39, 0.12)";
  ctx.strokeStyle = "#ffb627";
  ctx.fillRect(520, 245, 150, 95);
  ctx.strokeRect(520, 245, 150, 95);

  ctx.fillStyle = "#ffb627";
  ctx.fillText("ZONA BLOQUEADA", 535, 295);
}

function drawMapRoads(ctx, width, height) {
  // Línea obligatoria: ruta principal
  ctx.strokeStyle = "#00ff88";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(40, 330);
  ctx.lineTo(210, 250);
  ctx.lineTo(390, 275);
  ctx.lineTo(570, 165);
  ctx.lineTo(width - 45, 185);
  ctx.stroke();

  // Calles secundarias
  ctx.strokeStyle = "rgba(205, 231, 212, 0.35)";
  ctx.lineWidth = 2;

  ctx.beginPath();
  ctx.moveTo(120, 40);
  ctx.lineTo(120, 370);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(330, 40);
  ctx.lineTo(330, 380);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(500, 40);
  ctx.lineTo(500, 380);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(50, 210);
  ctx.lineTo(710, 210);
  ctx.stroke();
}

function getCanvasPositionFromLocation(lat, lng, width, height) {
  /*
    Mapa simplificado usando un rango aproximado de El Salvador.
    Si la ubicación cae fuera del rango, se limita al borde del mapa.
  */
  const latMin = 13.0;
  const latMax = 14.6;
  const lngMin = -90.2;
  const lngMax = -87.6;

  let x = ((lng - lngMin) / (lngMax - lngMin)) * width;
  let y = height - ((lat - latMin) / (latMax - latMin)) * height;

  x = clamp(x, 55, width - 55);
  y = clamp(y, 55, height - 55);

  return { x, y };
}

function drawUserPosition(ctx, x, y) {
  // Círculo obligatorio: radio de detección
  ctx.setLineDash([8, 6]);
  ctx.strokeStyle = "#00ff88";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, 42, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Punto principal
  ctx.fillStyle = "#00ff88";
  ctx.beginPath();
  ctx.arc(x, y, 8, 0, Math.PI * 2);
  ctx.fill();

  // Cruz de posición
  ctx.strokeStyle = "#00ff88";
  ctx.lineWidth = 2;

  ctx.beginPath();
  ctx.moveTo(x - 22, y);
  ctx.lineTo(x + 22, y);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(x, y - 22);
  ctx.lineTo(x, y + 22);
  ctx.stroke();
}

function drawMapLabels(ctx, x, y) {
  ctx.fillStyle = "#00ff88";
  ctx.font = "13px Courier New";
  ctx.fillText("POSICIÓN VERIFICADA", x + 15, y - 15);

  ctx.fillStyle = "#cde7d4";
  ctx.font = "11px Courier New";
  ctx.fillText(`LAT: ${state.location.lat.toFixed(6)}`, 30, 392);
  ctx.fillText(`LNG: ${state.location.lng.toFixed(6)}`, 235, 392);
  ctx.fillText(`PRECISIÓN: ±${state.location.accuracy.toFixed(1)} m`, 445, 392);
}

function clearNivel2Map() {
  const canvas = document.getElementById("nexus-map");
  const ctx = canvas.getContext("2d");

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  state.mapDrawn = false;

  const idx = state.levelsComplete.indexOf(2);
  if (idx !== -1) {
    state.levelsComplete.splice(idx, 1);
  }

  document.getElementById("btn-advance-2").disabled = true;
  document.getElementById("btn-clear-map").disabled = true;

  document.getElementById("advance-hint-2").textContent =
    "▸ Dibuja el mapa y marca la posición para continuar.";
  document.getElementById("advance-hint-2").style.color = "";

  setStatus("map-status", "idle", "Mapa limpiado. Debes dibujarlo nuevamente.");

  addLog("map-log", "» Mapa eliminado por el operador.", "warn");

  updateHUD();
}

function completarNivel2() {
  state.mapDrawn = true;

  if (!state.levelsComplete.includes(2)) {
    state.levelsComplete.push(2);
  }

  updateHUD();

  document.getElementById("btn-advance-2").disabled = false;
  document.getElementById("advance-hint-2").textContent =
    "✓ Mapa generado y posición marcada. Puedes avanzar.";
  document.getElementById("advance-hint-2").style.color = "var(--neon-green)";
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}