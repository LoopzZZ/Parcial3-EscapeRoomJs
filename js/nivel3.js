/* ══════════════════════════════════════════════════════
   ESCAPE ROOM — NEXUS//OS
   js/nivel3.js — La Evidencia del Explorador
══════════════════════════════════════════════════════ */

let cameraStreamNivel3 = null;

function initNivel3() {
  desbloquearEncabezadoNivel3();

  const content = document.getElementById("nivel3-content");
  const advanceArea = document.getElementById("advance-area-3");

  content.className = "";
  content.innerHTML = `
    <div class="terminal-card">
      <p class="card-label">// CONTROL DE CÁMARA</p>

      <div id="camera-status" class="status-line idle">
        Cámara en espera. Inicia la transmisión para capturar evidencia.
      </div>

      <div class="action-row">
        <button class="btn-neon" id="btn-start-camera">
          ◉ INICIAR CÁMARA
        </button>

        <button class="btn-neon" id="btn-capture-photo" disabled>
          ◈ CAPTURAR FOTO
        </button>

        <button class="btn-neon btn-neon-red" id="btn-stop-camera" disabled>
          ✕ DETENER CÁMARA
        </button>
      </div>

      <div class="media-grid">
        <div>
          <p class="card-label">// VIDEO EN TIEMPO REAL</p>
          <video id="camera-video" class="camera-video" autoplay playsinline muted></video>
        </div>

        <div>
          <p class="card-label">// FOTO CAPTURADA</p>
          <div class="photo-box">
            <p id="photo-empty" class="locked-text">Sin evidencia capturada.</p>
            <img id="photo-preview" class="photo-preview" alt="Foto capturada del Nivel 3" />
          </div>
        </div>
      </div>

      <canvas id="photo-canvas" style="display:none;"></canvas>
    </div>

    <div class="terminal-card">
      <p class="card-label">// ALMACENAMIENTO LOCAL</p>

      <div class="coord-grid">
        <div class="coord-box">
          <div class="coord-key">DESTINO</div>
          <div class="coord-val">localStorage</div>
        </div>

        <div class="coord-box">
          <div class="coord-key">CLAVE</div>
          <div class="coord-val">fotoNivel3</div>
        </div>
      </div>
    </div>

    <div class="terminal-card">
      <p class="card-label">// LOG DE EVIDENCIA</p>
      <div class="log-box" id="camera-log">
        <p>» Módulo de cámara inicializado.</p>
        <p>» Esperando autorización del operador.</p>
      </div>
    </div>
  `;

  advanceArea.style.display = "flex";

  document.getElementById("btn-start-camera").onclick = startCameraNivel3;
  document.getElementById("btn-capture-photo").onclick = capturePhotoNivel3;
  document.getElementById("btn-stop-camera").onclick = stopCameraNivel3;

  const savedPhoto = localStorage.getItem("fotoNivel3");

  if (savedPhoto) {
    mostrarFotoGuardada(savedPhoto);
    completarNivel3("✓ Foto recuperada desde localStorage. Puedes avanzar.");
    addLog("camera-log", "» Foto previa recuperada desde localStorage.", "ok");
  }

  if (!cameraApiAvailable()) {
    setStatus(
      "camera-status",
      "error",
      "✕ MediaDevices API no está disponible en este navegador."
    );

    document.getElementById("btn-start-camera").disabled = true;
    addLog("camera-log", "» Error: MediaDevices API no disponible.", "err");
  }
}

function desbloquearEncabezadoNivel3() {
  const badge = document.querySelector("#panel-3 .panel-badge");
  const title = document.getElementById("title-3");

  if (badge) badge.classList.remove("locked");
  if (title) title.style.color = "var(--neon-green)";
}

function cameraApiAvailable() {
  return !!(
    navigator.mediaDevices &&
    typeof navigator.mediaDevices.getUserMedia === "function"
  );
}

async function startCameraNivel3() {
  if (!cameraApiAvailable()) {
    setStatus(
      "camera-status",
      "error",
      "✕ Cámara no disponible: el navegador no soporta MediaDevices API."
    );
    return;
  }

  const video = document.getElementById("camera-video");

  setStatus("camera-status", "loading", "⟳ Solicitando permiso de cámara...");
  addLog("camera-log", "» Solicitud de acceso a cámara enviada.");

  document.getElementById("btn-start-camera").disabled = true;

  try {
    cameraStreamNivel3 = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: false
    });

    video.srcObject = cameraStreamNivel3;
    await video.play();

    setStatus(
      "camera-status",
      "success",
      "✓ Cámara activa. Video en tiempo real disponible."
    );

    document.getElementById("btn-capture-photo").disabled = false;
    document.getElementById("btn-stop-camera").disabled = false;

    addLog("camera-log", "» Cámara iniciada correctamente.", "ok");
  } catch (error) {
    handleCameraError(error);
  }
}

function capturePhotoNivel3() {
  const video = document.getElementById("camera-video");
  const canvas = document.getElementById("photo-canvas");
  const ctx = canvas.getContext("2d");

  if (!cameraStreamNivel3 || video.videoWidth === 0) {
    setStatus(
      "camera-status",
      "error",
      "✕ No hay video disponible para capturar."
    );
    addLog("camera-log", "» Error: no existe transmisión activa.", "err");
    return;
  }

  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;

  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

  const photoData = canvas.toDataURL("image/png");

  try {
    localStorage.setItem("fotoNivel3", photoData);
    localStorage.setItem("fotoNivel3Fecha", new Date().toISOString());
  } catch (error) {
    setStatus(
      "camera-status",
      "error",
      "✕ No se pudo guardar la foto en localStorage."
    );
    addLog("camera-log", "» Error al guardar en localStorage.", "err");
    return;
  }

  mostrarFotoGuardada(photoData);

  addLog("camera-log", "» Fotografía capturada desde el video.", "ok");
  addLog("camera-log", "» Fotografía guardada en localStorage.", "ok");

  completarNivel3("✓ Foto capturada, mostrada y guardada correctamente.");
}

function mostrarFotoGuardada(photoData) {
  const preview = document.getElementById("photo-preview");
  const empty = document.getElementById("photo-empty");

  preview.src = photoData;
  preview.style.display = "block";

  if (empty) {
    empty.style.display = "none";
  }
}

function completarNivel3(message) {
  state.photoTaken = true;

  if (!state.levelsComplete.includes(3)) {
    state.levelsComplete.push(3);
  }

  updateHUD();

  document.getElementById("btn-advance-3").disabled = false;
  document.getElementById("advance-hint-3").textContent =
    "✓ Evidencia capturada y visible. Puedes avanzar.";
  document.getElementById("advance-hint-3").style.color = "var(--neon-green)";

  setStatus("camera-status", "success", message);
}

function stopCameraNivel3() {
  const video = document.getElementById("camera-video");

  if (cameraStreamNivel3) {
    cameraStreamNivel3.getTracks().forEach(track => track.stop());
    cameraStreamNivel3 = null;
  }

  if (video) {
    video.srcObject = null;
  }

  const startBtn = document.getElementById("btn-start-camera");
  const captureBtn = document.getElementById("btn-capture-photo");
  const stopBtn = document.getElementById("btn-stop-camera");

  if (startBtn) startBtn.disabled = false;
  if (captureBtn) captureBtn.disabled = true;
  if (stopBtn) stopBtn.disabled = true;

  if (document.getElementById("camera-status")) {
    setStatus(
      "camera-status",
      "idle",
      "Cámara detenida. Puedes iniciarla nuevamente si necesitas otra captura."
    );
  }

  if (document.getElementById("camera-log")) {
    addLog("camera-log", "» Cámara detenida por el operador.", "warn");
  }
}

function handleCameraError(error) {
  document.getElementById("btn-start-camera").disabled = false;
  document.getElementById("btn-capture-photo").disabled = true;
  document.getElementById("btn-stop-camera").disabled = true;

  let message = "";

  switch (error.name) {
    case "NotAllowedError":
    case "PermissionDeniedError":
    case "SecurityError":
      message = "✕ Permiso denegado — el usuario bloqueó el acceso a la cámara.";
      addLog("camera-log", "» Error: permiso de cámara denegado.", "err");
      break;

    case "NotFoundError":
    case "DevicesNotFoundError":
      message = "✕ Cámara no encontrada — no hay dispositivo de video disponible.";
      addLog("camera-log", "» Error: cámara no encontrada.", "err");
      break;

    case "NotReadableError":
      message = "✕ Cámara no disponible — puede estar siendo usada por otra aplicación.";
      addLog("camera-log", "» Error: cámara ocupada o no legible.", "err");
      break;

    default:
      message = `✕ Error al acceder a la cámara: ${error.name}`;
      addLog("camera-log", `» Error desconocido: ${error.name}`, "err");
      break;
  }

  setStatus("camera-status", "error", message);
}

window.addEventListener("beforeunload", stopCameraNivel3);