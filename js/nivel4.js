let nivel4Inicializado = false;
let workerNivel4 = null;
let resultadosNivel4 = null;
let contadorInterfazNivel4 = 0;

function initNivel4() {
  desbloquearEncabezadoNivel4();

  if (!nivel4Inicializado) {
    renderNivel4();
    configurarEventosNivel4();
    nivel4Inicializado = true;
  }
}

function desbloquearEncabezadoNivel4() {
  const badge = document.querySelector('#panel-4 .panel-badge');
  const title = document.getElementById('title-4');

  if (badge) {
    badge.classList.remove('locked');
    badge.textContent = 'NIVEL 04 — 25%';
  }

  if (title) {
    title.style.color = 'var(--neon-green)';
  }
}

function renderNivel4() {
  const content = document.getElementById('nivel4-content');
  const advanceArea = document.getElementById('advance-area-4');
  const btnAdvance = document.getElementById('btn-advance-4');

  content.className = '';
  content.innerHTML = `
    <div class="terminal-card">
      <p class="card-label">// NÚCLEO DE PROCESAMIENTO</p>

      <div id="nivel4-status" class="status-line idle">
        Núcleo en espera. Inicia la simulación para procesar los sensores.
      </div>

      <div class="action-row">
        <button class="btn-neon" id="btn-generar-nivel4">
          ▶ INICIAR NÚCLEO
        </button>

        <button class="btn-neon" id="btn-probar-nivel4">
          PROBAR INTERFAZ
        </button>
      </div>
    </div>

    <div class="terminal-card">
      <p class="card-label">// PARÁMETROS DE PROCESAMIENTO</p>

      <div class="coord-grid">
        <div class="coord-box">
          <div class="coord-key">REGISTROS</div>
          <div class="coord-val">20,000</div>
        </div>

        <div class="coord-box">
          <div class="coord-key">SENSORES</div>
          <div class="coord-val">2</div>
        </div>

        <div class="coord-box">
          <div class="coord-key">WORKER</div>
          <div class="coord-val">ACTIVO</div>
        </div>

        <div class="coord-box">
          <div class="coord-key">CLICS UI</div>
          <div class="coord-val" id="contador-ui-nivel4">0</div>
        </div>
      </div>
    </div>

    <div class="terminal-card">
      <p class="card-label">// BARRA DE PROGRESO</p>

      <div id="progress-status-nivel4" class="status-line idle">
        Esperando inicio del procesamiento...
      </div>

      <div class="progress" style="height:24px; background:var(--bg-panel); border:1px solid var(--border-dim);">
        <div
          id="barra-nivel4"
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
      <p class="card-label">// LOG DEL NÚCLEO</p>

      <div class="log-box" id="nivel4-log">
        <p>» Núcleo de procesamiento en espera.</p>
        <p>» Web Worker preparado.</p>
        <p>» Datos pendientes de generación.</p>
      </div>
    </div>

    <div id="resultados-nivel4"></div>
  `;

  if (advanceArea) {
    advanceArea.style.display = 'flex';
  }

  if (state.statsReady && resultadosNivel4) {
    mostrarResultadosNivel4(resultadosNivel4);
    actualizarBarraNivel4(100);

    if (btnAdvance) {
      btnAdvance.disabled = false;
    }
  }
}

function configurarEventosNivel4() {
  document.getElementById('btn-generar-nivel4').addEventListener('click', iniciarNivel4);
  document.getElementById('btn-probar-nivel4').addEventListener('click', probarInterfazNivel4);
}

async function iniciarNivel4() {
  const btnGenerar = document.getElementById('btn-generar-nivel4');
  const btnAdvance = document.getElementById('btn-advance-4');
  const resultados = document.getElementById('resultados-nivel4');

  btnGenerar.disabled = true;

  if (btnAdvance) {
    btnAdvance.disabled = true;
  }

  resultados.innerHTML = '';
  resultadosNivel4 = null;

  setStatus('nivel4-status', 'loading', '⟳ Generando 20,000 datos de sensores...');
  setStatus('progress-status-nivel4', 'loading', '⟳ Generando temperatura y humedad...');
  addLog('nivel4-log', '» Generación de datos iniciada.', 'warn');

  actualizarBarraNivel4(0);

  const sensores = await generarDatosNivel4();

  addLog('nivel4-log', `» Datos generados: ${sensores.length.toLocaleString('es-SV')}`, 'ok');
  addLog('nivel4-log', '» Transfiriendo datos al Web Worker.', 'warn');

  setStatus('nivel4-status', 'loading', '⟳ Procesando datos con Web Worker...');
  setStatus('progress-status-nivel4', 'loading', '⟳ Worker calculando promedios, máximos y mínimos...');

  workerNivel4 = new Worker('js/workers/worker-nivel4.js');

  workerNivel4.postMessage({
    accion: 'procesarNivel4',
    sensores: sensores
  });

  workerNivel4.onmessage = function (event) {
    const data = event.data;

    if (data.tipo === 'progreso') {
      actualizarBarraNivel4(10 + data.progreso * 0.9);
    }

    if (data.tipo === 'resultado') {
      resultadosNivel4 = data.resultados;

      actualizarBarraNivel4(100);
      mostrarResultadosNivel4(resultadosNivel4);
      completarNivel4();

      btnGenerar.disabled = false;

      if (btnAdvance) {
        btnAdvance.disabled = false;
      }

      setStatus('nivel4-status', 'success', '✓ Núcleo de procesamiento completado correctamente.');
      setStatus('progress-status-nivel4', 'success', '✓ Procesamiento finalizado al 100%.');

      addLog('nivel4-log', '» Promedios calculados correctamente.', 'ok');
      addLog('nivel4-log', '» Máximos y mínimos calculados correctamente.', 'ok');
      addLog('nivel4-log', '» Nivel 4 completado.', 'ok');

      workerNivel4.terminate();
      workerNivel4 = null;
    }

    if (data.tipo === 'error') {
      setStatus('nivel4-status', 'error', `✕ Error en el Worker: ${data.mensaje}`);
      addLog('nivel4-log', `» Error: ${data.mensaje}`, 'err');

      btnGenerar.disabled = false;

      workerNivel4.terminate();
      workerNivel4 = null;
    }
  };

  workerNivel4.onerror = function (error) {
    setStatus('nivel4-status', 'error', `✕ Error crítico en el Worker: ${error.message || 'No se pudo ejecutar el worker'}`);
    addLog('nivel4-log', `» Error crítico: ${error.message || 'Revisa la ruta o sintaxis del worker'}`, 'err');

    btnGenerar.disabled = false;

    if (workerNivel4) {
      workerNivel4.terminate();
      workerNivel4 = null;
    }
  };
}

async function generarDatosNivel4() {
  const total = 20000;
  const bloque = 1000;
  const sensores = [];

  for (let i = 0; i < total; i++) {
    sensores.push({
      id: i + 1,
      temperatura: generarValorAleatorioNivel4(15, 45),
      humedad: generarValorAleatorioNivel4(30, 95)
    });

    if (i % bloque === 0) {
      actualizarBarraNivel4((i / total) * 10);
      await new Promise(resolve => setTimeout(resolve, 0));
    }
  }

  actualizarBarraNivel4(10);
  return sensores;
}

function generarValorAleatorioNivel4(min, max) {
  return Number((Math.random() * (max - min) + min).toFixed(2));
}

function actualizarBarraNivel4(valor) {
  const barra = document.getElementById('barra-nivel4');

  if (!barra) return;

  const porcentaje = Math.max(0, Math.min(100, Math.round(valor)));

  barra.style.width = `${porcentaje}%`;
  barra.textContent = `${porcentaje}%`;
  barra.setAttribute('aria-valuenow', porcentaje);
}

function probarInterfazNivel4() {
  contadorInterfazNivel4++;

  const contador = document.getElementById('contador-ui-nivel4');

  if (contador) {
    contador.textContent = contadorInterfazNivel4;
  }
}

function mostrarResultadosNivel4(resultados) {
  const contenedor = document.getElementById('resultados-nivel4');

  contenedor.innerHTML = `
    <div class="card bg-dark border-success text-light shadow-lg mt-4">
      <div class="card-header border-success">
        <strong style="color:var(--neon-green);">ESTADÍSTICAS DEL NÚCLEO DE PROCESAMIENTO</strong>
      </div>

      <div class="card-body">
        <div class="row g-3">
          <div class="col-md-4">
            <div class="coord-box">
              <div class="coord-key">TOTAL DATOS</div>
              <div class="coord-val">${resultados.totalRegistros.toLocaleString('es-SV')}</div>
            </div>
          </div>

          <div class="col-md-4">
            <div class="coord-box">
              <div class="coord-key">SENSORES</div>
              <div class="coord-val">2</div>
            </div>
          </div>

          <div class="col-md-4">
            <div class="coord-box">
              <div class="coord-key">PROCESAMIENTO</div>
              <div class="coord-val">WORKER</div>
            </div>
          </div>
        </div>

        <hr class="border-success">

        <div class="row g-3">
          <div class="col-md-4">
            <div class="coord-box">
              <div class="coord-key">TEMP. PROMEDIO</div>
              <div class="coord-val">${resultados.temperatura.promedio} °C</div>
            </div>
          </div>

          <div class="col-md-4">
            <div class="coord-box">
              <div class="coord-key">TEMP. MÁXIMA</div>
              <div class="coord-val">${resultados.temperatura.maximo} °C</div>
            </div>
          </div>

          <div class="col-md-4">
            <div class="coord-box">
              <div class="coord-key">TEMP. MÍNIMA</div>
              <div class="coord-val">${resultados.temperatura.minimo} °C</div>
            </div>
          </div>
        </div>

        <hr class="border-success">

        <div class="row g-3">
          <div class="col-md-4">
            <div class="coord-box">
              <div class="coord-key">HUMEDAD PROMEDIO</div>
              <div class="coord-val">${resultados.humedad.promedio} %</div>
            </div>
          </div>

          <div class="col-md-4">
            <div class="coord-box">
              <div class="coord-key">HUMEDAD MÁXIMA</div>
              <div class="coord-val">${resultados.humedad.maximo} %</div>
            </div>
          </div>

          <div class="col-md-4">
            <div class="coord-box">
              <div class="coord-key">HUMEDAD MÍNIMA</div>
              <div class="coord-val">${resultados.humedad.minimo} %</div>
            </div>
          </div>
        </div>

        <div class="status-line success mt-3">
          ✓ Estadísticas completas generadas en card de Bootstrap.
        </div>
      </div>
    </div>
  `;
}

function completarNivel4() {
  state.statsReady = true;

  if (!state.levelsComplete.includes(4)) {
    state.levelsComplete.push(4);
  }

  updateHUD();
}