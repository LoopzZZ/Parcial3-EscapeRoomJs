/* ══════════════════════════════════════════════════════
   ESCAPE ROOM — NEXUS//OS
   js/nivel4.js  —  El Núcleo de Procesamiento  (Worker)
══════════════════════════════════════════════════════

   REQUISITOS A IMPLEMENTAR:
   ─────────────────────────
   1. Simular 20,000 datos de 2 sensores virtuales
      (temperatura y humedad).                           (5%)
   2. Enviar los datos a un Web Worker.                  (5%)
   3. El Worker debe calcular:
        - Promedios, máximos y mínimos.                  (10%)
   4. Mientras el Worker trabaja:
        - La interfaz debe seguir funcionando.
        - Mostrar barra de progreso.                     (5%)
   5. Mostrar estadísticas completas en un card Bootstrap.

   ARCHIVO WORKER ASOCIADO:
   ─────────────────────────
   js/workers/worker-nivel4.js
   (crear aparte — los Workers no pueden ser inline en
    modo estricto con múltiples archivos)

   PARA MARCAR EL NIVEL COMO COMPLETADO:
   ──────────────────────────────────────
   state.statsReady = true;
   if (!state.levelsComplete.includes(4)) {
     state.levelsComplete.push(4);
     updateHUD();
     document.getElementById('btn-advance-4').disabled = false;
   }
══════════════════════════════════════════════════════ */

function initNivel4() {
  /* TODO: generar datos y configurar Worker */
}
