/* ══════════════════════════════════════════════════════
   ESCAPE ROOM — NEXUS//OS
   js/nivel2.js  —  El Cartógrafo Perdido  (Canvas)
══════════════════════════════════════════════════════

   REQUISITOS A IMPLEMENTAR:
   ─────────────────────────
   1. Dibujar un mapa simplificado con Canvas.            (5%)
   2. Marcar la posición obtenida en el Nivel 1.          (5%)
   3. Dibujar: círculo, línea y rectángulo.               (5%)
   4. Para pasar al siguiente nivel debe haberse dibujado
      el mapa Y marcado la posición.

   DATOS DISPONIBLES DE NIVEL 1:
   ──────────────────────────────
   state.location.lat        → latitud obtenida
   state.location.lng        → longitud obtenida
   state.location.accuracy   → precisión en metros
   state.location.timestamp  → objeto Date

   HELPERS GLOBALES (de app.js):
   ──────────────────────────────
   setStatus(id, type, msg)  → type: 'idle'|'loading'|'success'|'error'
   addLog(containerId, msg, cls) → cls: 'ok'|'warn'|'err'|''
   updateHUD()               → actualiza la barra de niveles
   advanceToLevel(n)         → navega al nivel n (si el anterior está completo)

   PARA MARCAR EL NIVEL COMO COMPLETADO:
   ──────────────────────────────────────
   state.mapDrawn = true;
   if (!state.levelsComplete.includes(2)) {
     state.levelsComplete.push(2);
     updateHUD();
     document.getElementById('btn-advance-2').disabled = false;
   }
══════════════════════════════════════════════════════ */

function initNivel2() {
  /* TODO: inicializar canvas y controles del mapa */
}
