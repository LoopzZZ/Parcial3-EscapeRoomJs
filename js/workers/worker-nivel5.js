self.onmessage = function (event) {
  try {
    const { accion, registros } = event.data;

    if (accion !== 'procesarNivel5') return;

    const totalRegistros = registros.length;
    const bloque = 5000;

    let registrosValidos = 0;
    let registrosInvalidos = 0;

    let sumaTemperatura = 0;
    let sumaHumedad = 0;
    let sumaPresion = 0;

    const top10Temperaturas = [];
    const top10Presiones = [];

    for (let i = 0; i < totalRegistros; i++) {
      const registro = registros[i];

      const temperatura = registro.temperatura;
      const humedad = registro.humedad;
      const presion = registro.presion;

      const registroValido =
        temperatura >= 0 &&
        humedad >= 0 &&
        presion >= 0;

      if (registroValido) {
        registrosValidos++;

        sumaTemperatura += temperatura;
        sumaHumedad += humedad;
        sumaPresion += presion;

        agregarTop10(top10Temperaturas, temperatura);
        agregarTop10(top10Presiones, presion);
      } else {
        registrosInvalidos++;
      }

      if (i % bloque === 0) {
        self.postMessage({
          tipo: 'progreso',
          progreso: (i / totalRegistros) * 100
        });
      }
    }

    const promedioTemperatura = registrosValidos > 0
      ? sumaTemperatura / registrosValidos
      : 0;

    const promedioHumedad = registrosValidos > 0
      ? sumaHumedad / registrosValidos
      : 0;

    const promedioPresion = registrosValidos > 0
      ? sumaPresion / registrosValidos
      : 0;

    const promedioGeneral = registrosValidos > 0
      ? (sumaTemperatura + sumaHumedad + sumaPresion) / (registrosValidos * 3)
      : 0;

    const resultados = {
      totalRegistros: totalRegistros,
      registrosValidos: registrosValidos,
      registrosInvalidos: registrosInvalidos,
      promedioGeneral: Number(promedioGeneral.toFixed(2)),
      promedios: {
        temperatura: Number(promedioTemperatura.toFixed(2)),
        humedad: Number(promedioHumedad.toFixed(2)),
        presion: Number(promedioPresion.toFixed(2))
      },
      top10Temperaturas: top10Temperaturas,
      top10Presiones: top10Presiones,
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

function agregarTop10(lista, valor) {
  lista.push(Number(valor.toFixed(2)));
  lista.sort((a, b) => b - a);

  if (lista.length > 10) {
    lista.pop();
  }
}