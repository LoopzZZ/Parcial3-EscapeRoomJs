/* ══════════════════════════════════════════════════════
   ESCAPE ROOM — NEXUS//OS
   js/nivel5.js  —  El Portal Cuántico  (Worker + JSON)
══════════════════════════════════════════════════════*/
let nivel5Inicializado = false;
let resultadosNivel5 = null;
let workerNivel5 = null;
let contadorInterfazNivel5 = 0;

function initNivel5() {
  desbloquearEncabezadoNivel5();

  if (!nivel5Inicializado) {
    renderNivel5();
    configurarEventosNivel5();
    nivel5Inicializado = true;
  }
}

function desbloquearEncabezadoNivel5() {
  const badge = document.querySelector('#panel-5 .panel-badge');
  const title = document.getElementById('title-5');

  if (badge) {
    badge.classList.remove('locked');
    badge.textContent = 'NIVEL 05 — 25%';
  }

  if (title) {
    title.style.color = 'var(--neon-green)';
  }
}

function renderNivel5() {
  const content = document.getElementById('nivel5-content');

  content.className = '';
  content.innerHTML = `
    <div class="terminal-card">
      <p class="card-label">// CONTROL DEL PORTAL CUÁNTICO</p>

      <div id="portal-status" class="status-line idle">
        Esperando activación del portal...
      </div>

      <div class="action-row">
        <button class="btn-neon" id="btn-generar-nivel5">
          ▶ INICIAR PORTAL
        </button>

        <button class="btn-neon" id="btn-exportar-nivel5" disabled>
          ⬇ EXPORTAR JSON
        </button>

        <button class="btn-neon" id="btn-probar-nivel5">
          PROBAR INTERFAZ
        </button>
      </div>
    </div>

    <div class="terminal-card">
      <p class="card-label">// PARÁMETROS DE PROCESAMIENTO</p>

      <div class="coord-grid">
        <div class="coord-box">
          <div class="coord-key">REGISTROS</div>
          <div class="coord-val">250,000</div>
        </div>

        <div class="coord-box">
          <div class="coord-key">SENSORES</div>
          <div class="coord-val">3</div>
        </div>

        <div class="coord-box">
          <div class="coord-key">WORKER</div>
          <div class="coord-val">ACTIVO</div>
        </div>

        <div class="coord-box">
          <div class="coord-key">CLICS UI</div>
          <div class="coord-val" id="contador-ui-nivel5">0</div>
        </div>
      </div>
    </div>

    <div class="terminal-card">
      <p class="card-label">// BARRA DE CARGA</p>

      <div id="progress-status-nivel5" class="status-line idle">
        Esperando inicio del procesamiento...
      </div>

      <div class="progress" style="height:24px; background:var(--bg-panel); border:1px solid var(--border-dim);">
        <div
          id="barra-nivel5"
          class="progress-bar progress-bar-striped progress-bar-animated bg-success"
          role="progressbar"
          style="width:0%;"
          aria-valuenow="0"
          aria-valuemin="0"
          aria-valuemax="100">
          0%
        </div>
      </div>
    </div>

    <div class="terminal-card">
      <p class="card-label">// LOG DEL PORTAL</p>

      <div class="log-box" id="portal-log">
        <p>» Portal cuántico en espera.</p>
        <p>» Web Worker preparado.</p>
        <p>» Registros pendientes de generación.</p>
      </div>
    </div>

    <div id="resultados-nivel5"></div>
  `;

  if (state.portalComplete && resultadosNivel5) {
    mostrarResultadosNivel5(resultadosNivel5);
    document.getElementById('btn-exportar-nivel5').disabled = false;
    actualizarBarraNivel5(100);
  }
}

function configurarEventosNivel5() {
  document.getElementById('btn-generar-nivel5').addEventListener('click', iniciarNivel5);
  document.getElementById('btn-exportar-nivel5').addEventListener('click', exportarResultadosNivel5);
  document.getElementById('btn-probar-nivel5').addEventListener('click', probarInterfazNivel5);
}

async function iniciarNivel5() {
  const btnGenerar = document.getElementById('btn-generar-nivel5');
  const btnExportar = document.getElementById('btn-exportar-nivel5');
  const resultados = document.getElementById('resultados-nivel5');

  btnGenerar.disabled = true;
  btnExportar.disabled = true;
  resultados.innerHTML = '';
  resultadosNivel5 = null;

  setStatus('portal-status', 'loading', '⟳ Generando 250,000 registros simulados...');
  setStatus('progress-status-nivel5', 'loading', '⟳ Generando datos de sensores...');
  addLog('portal-log', '» Generando temperatura, humedad y presión.', 'warn');

  actualizarBarraNivel5(0);

  const registros = await generarRegistrosNivel5();

  addLog('portal-log', `» Registros generados: ${registros.length.toLocaleString('es-SV')}`, 'ok');
  addLog('portal-log', '» Transfiriendo datos al Web Worker.', 'warn');

  setStatus('portal-status', 'loading', '⟳ Procesando datos con Web Worker...');
  setStatus('progress-status-nivel5', 'loading', '⟳ Worker filtrando valores negativos...');

  workerNivel5 = new Worker('js/workers/worker-nivel5.js');

  workerNivel5.postMessage({
    accion: 'procesarNivel5',
    registros: registros
  });

  workerNivel5.onmessage = function (event) {
    const data = event.data;

    if (data.tipo === 'progreso') {
      actualizarBarraNivel5(10 + data.progreso * 0.9);
    }

    if (data.tipo === 'resultado') {
      resultadosNivel5 = data.resultados;

      actualizarBarraNivel5(100);
      mostrarResultadosNivel5(resultadosNivel5);
      completarNivel5();

      btnGenerar.disabled = false;
      btnExportar.disabled = false;

      setStatus('portal-status', 'success', '✓ Portal cuántico completado correctamente.');
      setStatus('progress-status-nivel5', 'success', '✓ Procesamiento finalizado al 100%.');

      addLog('portal-log', '» Valores negativos filtrados correctamente.', 'ok');
      addLog('portal-log', '» Estadísticas generadas correctamente.', 'ok');
      addLog('portal-log', '» Nivel 5 completado.', 'ok');

      workerNivel5.terminate();
      workerNivel5 = null;
    }

    if (data.tipo === 'error') {
      setStatus('portal-status', 'error', `✕ Error en el Worker: ${data.mensaje}`);
      addLog('portal-log', `» Error: ${data.mensaje}`, 'err');

      btnGenerar.disabled = false;

      workerNivel5.terminate();
      workerNivel5 = null;
    }
  };

  workerNivel5.onerror = function (error) {
    setStatus('portal-status', 'error', `✕ Error crítico en el Worker: ${error.message || 'No se pudo ejecutar el worker'}`);
    addLog('portal-log', `» Error crítico: ${error.message || 'Revisa la ruta o sintaxis del worker'}`, 'err');

    btnGenerar.disabled = false;

    if (workerNivel5) {
      workerNivel5.terminate();
      workerNivel5 = null;
    }
  };
}

async function generarRegistrosNivel5() {
  const total = 250000;
  const bloque = 5000;
  const registros = [];

  for (let i = 0; i < total; i++) {
    registros.push({
      id: i + 1,
      temperatura: generarValorAleatorio(-30, 120),
      humedad: generarValorAleatorio(-20, 100),
      presion: generarValorAleatorio(-100, 1200)
    });

    if (i % bloque === 0) {
      actualizarBarraNivel5((i / total) * 10);
      await new Promise(resolve => setTimeout(resolve, 0));
    }
  }

  actualizarBarraNivel5(10);
  return registros;
}

function generarValorAleatorio(min, max) {
  return Number((Math.random() * (max - min) + min).toFixed(2));
}

function actualizarBarraNivel5(valor) {
  const barra = document.getElementById('barra-nivel5');

  if (!barra) return;

  const porcentaje = Math.max(0, Math.min(100, Math.round(valor)));

  barra.style.width = `${porcentaje}%`;
  barra.textContent = `${porcentaje}%`;
  barra.setAttribute('aria-valuenow', porcentaje);
}

function probarInterfazNivel5() {
  contadorInterfazNivel5++;

  const contador = document.getElementById('contador-ui-nivel5');

  if (contador) {
    contador.textContent = contadorInterfazNivel5;
  }
}

function mostrarResultadosNivel5(resultados) {
  const contenedor = document.getElementById('resultados-nivel5');

  const topTemperaturas = resultados.top10Temperaturas
    .map(valor => `<li>${valor} °C</li>`)
    .join('');

  const topPresiones = resultados.top10Presiones
    .map(valor => `<li>${valor} hPa</li>`)
    .join('');

  contenedor.innerHTML = `
    <div class="card bg-dark border-success text-light shadow-lg mt-4">
      <div class="card-header border-success">
        <strong style="color:var(--neon-green);">ESTADÍSTICAS DEL PORTAL CUÁNTICO</strong>
      </div>

      <div class="card-body">
        <div class="row g-3">
          <div class="col-md-3">
            <div class="coord-box">
              <div class="coord-key">TOTAL</div>
              <div class="coord-val">${resultados.totalRegistros.toLocaleString('es-SV')}</div>
            </div>
          </div>

          <div class="col-md-3">
            <div class="coord-box">
              <div class="coord-key">VÁLIDOS</div>
              <div class="coord-val">${resultados.registrosValidos.toLocaleString('es-SV')}</div>
            </div>
          </div>

          <div class="col-md-3">
            <div class="coord-box">
              <div class="coord-key">DESCARTADOS</div>
              <div class="coord-val">${resultados.registrosInvalidos.toLocaleString('es-SV')}</div>
            </div>
          </div>

          <div class="col-md-3">
            <div class="coord-box">
              <div class="coord-key">PROMEDIO GENERAL</div>
              <div class="coord-val">${resultados.promedioGeneral}</div>
            </div>
          </div>
        </div>

        <hr class="border-success">

        <div class="row g-3">
          <div class="col-md-4">
            <div class="coord-box">
              <div class="coord-key">TEMP. PROMEDIO</div>
              <div class="coord-val">${resultados.promedios.temperatura} °C</div>
            </div>
          </div>

          <div class="col-md-4">
            <div class="coord-box">
              <div class="coord-key">HUMEDAD PROMEDIO</div>
              <div class="coord-val">${resultados.promedios.humedad} %</div>
            </div>
          </div>

          <div class="col-md-4">
            <div class="coord-box">
              <div class="coord-key">PRESIÓN PROMEDIO</div>
              <div class="coord-val">${resultados.promedios.presion} hPa</div>
            </div>
          </div>
        </div>

        <hr class="border-success">

        <div class="row">
          <div class="col-md-6">
            <p class="card-label">// TOP 10 TEMPERATURAS</p>
            <ol>${topTemperaturas}</ol>
          </div>

          <div class="col-md-6">
            <p class="card-label">// TOP 10 PRESIONES</p>
            <ol>${topPresiones}</ol>
          </div>
        </div>

        <div class="status-line success mt-3">
          ✓ Datos procesados por Web Worker sin congelar la interfaz.
        </div>
      </div>
    </div>
  `;
}

function completarNivel5() {
  state.portalComplete = true;

  if (!state.levelsComplete.includes(5)) {
    state.levelsComplete.push(5);
  }

  updateHUD();
}

function exportarResultadosNivel5() {
  if (!resultadosNivel5) {
    setStatus('portal-status', 'error', '✕ Primero debes procesar los datos antes de exportar.');
    return;
  }

  const json = JSON.stringify(resultadosNivel5, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);

  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = 'resultados_nivel5_portal_cuantico.json';
  enlace.click();

  URL.revokeObjectURL(url);

  addLog('portal-log', '» Archivo JSON exportado correctamente.', 'ok');
}
