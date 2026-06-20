self.onmessage = function (event) {
  try {
    const { accion, sensores } = event.data;

    if (accion !== 'procesarNivel4') return;

    const totalRegistros = sensores.length;
    const bloque = 1000;

    let sumaTemperatura = 0;
    let sumaHumedad = 0;

    let maxTemperatura = -Infinity;
    let minTemperatura = Infinity;

    let maxHumedad = -Infinity;
    let minHumedad = Infinity;

    for (let i = 0; i < totalRegistros; i++) {
      const temperatura = sensores[i].temperatura;
      const humedad = sensores[i].humedad;

      sumaTemperatura += temperatura;
      sumaHumedad += humedad;

      if (temperatura > maxTemperatura) maxTemperatura = temperatura;
      if (temperatura < minTemperatura) minTemperatura = temperatura;

      if (humedad > maxHumedad) maxHumedad = humedad;
      if (humedad < minHumedad) minHumedad = humedad;

      if (i % bloque === 0) {
        self.postMessage({
          tipo: 'progreso',
          progreso: (i / totalRegistros) * 100
        });
      }
    }

    const resultados = {
      totalRegistros: totalRegistros,
      temperatura: {
        promedio: Number((sumaTemperatura / totalRegistros).toFixed(2)),
        maximo: Number(maxTemperatura.toFixed(2)),
        minimo: Number(minTemperatura.toFixed(2))
      },
      humedad: {
        promedio: Number((sumaHumedad / totalRegistros).toFixed(2)),
        maximo: Number(maxHumedad.toFixed(2)),
        minimo: Number(minHumedad.toFixed(2))
      },
      fechaProcesamiento: new Date().toISOString()
    };

    self.postMessage({
      tipo: 'resultado',
      resultados: resultados
    });

  } catch (error) {
    self.postMessage({
      tipo: 'error',
      mensaje: error.message
    });
  }
};