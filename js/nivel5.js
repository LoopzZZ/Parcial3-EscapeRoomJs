/* ══════════════════════════════════════════════════════
   ESCAPE ROOM — NEXUS//OS
   js/nivel5.js  —  El Portal Cuántico  (Worker + JSON)
══════════════════════════════════════════════════════

   REQUISITOS A IMPLEMENTAR:
   ─────────────────────────
   1. Generar 250,000 registros simulados con valores
      negativos aleatorios (temperatura, humedad, presión). (5%)
   2. Transferir los datos al Worker.                     (5%)
   3. El Worker debe:
        - Filtrar valores negativos.
        - Calcular promedio general.
        - Top 10 temperaturas.
        - Top 10 medidas de presión.
        - Cantidad de registros válidos procesados.
        - Barra de carga mientras trabaja.                (10%)
   4. Exportar resultados a JSON descargable (botón).
      Mostrar estadísticas en un card Bootstrap.          (5%)
   5. La interfaz NO debe congelarse mientras el Worker
      procesa los datos.

   ARCHIVO WORKER ASOCIADO:
   ─────────────────────────
   js/workers/worker-nivel5.js

   PARA MARCAR EL NIVEL COMO COMPLETADO:
   ──────────────────────────────────────
   state.portalComplete = true;
   if (!state.levelsComplete.includes(5)) {
     state.levelsComplete.push(5);
     updateHUD();
     // Mostrar pantalla de victoria / sistema recuperado
   }
══════════════════════════════════════════════════════ */

function initNivel5() {
  /* TODO: generar 250k registros y configurar Worker */
}
