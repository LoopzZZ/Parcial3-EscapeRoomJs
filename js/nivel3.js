/* ══════════════════════════════════════════════════════
   ESCAPE ROOM — NEXUS//OS
   js/nivel3.js  —  La Evidencia del Explorador  (Cámara)
══════════════════════════════════════════════════════

   REQUISITOS A IMPLEMENTAR:
   ─────────────────────────
   1. Acceder a la cámara del dispositivo.
   2. Mostrar video en tiempo real (MediaDevices API).    (5%)
   3. Capturar fotografía (Canvas snapshot).              (5%)
   4. Guardar la foto en LocalStorage.                   (5%)
   5. Manejo de errores:
        - Cámara no encontrada.                          (2.5%)
        - Permiso denegado.                              (2.5%)
   6. Para pasar: al menos una foto capturada y visible.

   PARA MARCAR EL NIVEL COMO COMPLETADO:
   ──────────────────────────────────────
   state.photoTaken = true;
   if (!state.levelsComplete.includes(3)) {
     state.levelsComplete.push(3);
     updateHUD();
     document.getElementById('btn-advance-3').disabled = false;
   }
══════════════════════════════════════════════════════ */

function initNivel3() {
  /* TODO: solicitar acceso a MediaDevices y configurar video */
}
