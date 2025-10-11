import React, { useState, useEffect, useRef } from 'react';
import './rosco.css';

function RoscoBiblico({
  preguntas,
  jugador,
  enJuego,
  turnoActual,
  setTurnoActual,
  registrarResultadosFinales,
  mostrarFinal,
  resultadosGlobales,
}) {
  const [index, setIndex] = useState(0);
  const [resultados, setResultados] = useState({});
  const [tiempoRestante, setTiempoRestante] = useState(180);
  const [finalizado, setFinalizado] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    if (enJuego && turnoActual === jugador && !finalizado) {
      timerRef.current = setInterval(() => {
        setTiempoRestante((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            finalizarRosco();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [turnoActual, finalizado, enJuego]);

  const manejarRespuesta = (tipo) => {
    if (finalizado || turnoActual !== jugador) return;

    const letraActual = preguntas[index].letra;
    const nuevoEstado = { ...resultados };

    if (tipo === 'correcta') nuevoEstado[letraActual] = 'correct';
    else if (tipo === 'incorrecta') nuevoEstado[letraActual] = 'wrong';
    else if (tipo === 'pasapalabra') nuevoEstado[letraActual] = 'passed';

    setResultados(nuevoEstado);

    // Avanzar a siguiente letra disponible
    let nuevoIndex = index;
    for (let i = 0; i < preguntas.length; i++) {
      nuevoIndex = (nuevoIndex + 1) % preguntas.length;
      const letraSig = preguntas[nuevoIndex].letra;
      if (!nuevoEstado[letraSig] || nuevoEstado[letraSig] === 'passed') break;
    }
    setIndex(nuevoIndex);

    // Verificar si terminó
    const respondidas = Object.values(nuevoEstado).filter(
      (r) => r === 'correct' || r === 'wrong'
    ).length;
    if (respondidas === preguntas.length) finalizarRosco();

    registrarResultadosFinales(jugador, nuevoEstado, respondidas === preguntas.length, 180 - tiempoRestante);
  };

  const finalizarRosco = () => {
    clearInterval(timerRef.current);
    setFinalizado(true);
  };

  if (!enJuego && !mostrarFinal) return null;
  if (!mostrarFinal && turnoActual !== jugador && !finalizado) return null;

  const mostrarEstado =
    mostrarFinal && resultadosGlobales[jugador]
      ? resultadosGlobales[jugador].resultados
      : resultados;

  return (
    <div className={`rosco-panel player${jugador}`}>
      <h3>Jugador {jugador}</h3>
      <div className="rosco-container">
        {preguntas.map((p, i) => {
          const angulo = (360 / preguntas.length) * i;
          const estado = mostrarEstado[p.letra] || 'pending';
          return (
            <div
              key={p.letra}
              className={`letter ${estado}`}
              style={{
                transform: `translate(-50%, -50%) rotate(${angulo}deg) translate(10rem) rotate(-${angulo}deg)`,
                fontSize: '1.5rem',
              }}
            >
              {p.letra}
            </div>
          );
        })}
        {!mostrarFinal && (
          <div className="player-center">
            ⏱ {Math.floor(tiempoRestante / 60)}:
            {(tiempoRestante % 60).toString().padStart(2, '0')}
          </div>
        )}
      </div>

      {!mostrarFinal && !finalizado && (
        <div className="panel">
          <div className="info-letter">Letra {preguntas[index].letra}</div>
          <div className="clue">{preguntas[index].pista}</div>
          <p className="respuesta-correcta">{preguntas[index].respuesta}</p>
          <div className="buttons">
            <button onClick={() => manejarRespuesta('correcta')}>✅ Correcta</button>
            <button onClick={() => manejarRespuesta('incorrecta')}>❌ Incorrecta</button>
            <button onClick={() => manejarRespuesta('pasapalabra')}>⚡ Pasapalabra</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Rosco() {
  const [turnoActual, setTurnoActual] = useState(null);
  const [enJuego, setEnJuego] = useState(false);
  const [resultadosFinales, setResultadosFinales] = useState({ 1: null, 2: null });
  const [ganador, setGanador] = useState(null);

const preguntasJugador1 = [
    { letra: 'A', pista: 'Empieza con A: hermano de Moisés y su portavoz.', respuesta: 'Aarón' },
    { letra: 'B', pista: 'Empieza con B: ciudad donde nació Jesús.', respuesta: 'Belén' },
    { letra: 'C', pista: 'Empieza con C: Jesús murió en ella.', respuesta: 'Cruz' },
    { letra: 'D', pista: 'Empieza con D: mujer juez en Israel.', respuesta: 'Débora' },
    { letra: 'E', pista: 'Empieza con E: profeta que fue arrebatado al cielo en un carro de fuego.', respuesta: 'Elías' },
    { letra: 'F', pista: 'Contiene F: protegió al pueblo de Israel del frío en el desierto', respuesta: 'Columna de Fuego' },
    { letra: 'G', pista: 'Empieza con G: lugar donde Jesús fue arrestado.', respuesta: 'Getsemaní' },
    { letra: 'I', pista: 'Contiene I: lugar donde José fue esclavo y luego gobernó', respuesta: 'Egipto' },
    { letra: 'J', pista: 'Empieza con J: río donde fue bautizado Jesús.', respuesta: 'Jordán' },
    { letra: 'L', pista: 'Empieza con L: fue resucitado por Jesús.', respuesta: 'Lázaro' },
    { letra: 'M', pista: 'Empieza con M: madre de Jesús.', respuesta: 'María' },
    { letra: 'N', pista: 'Empieza con N: general sirio curado de lepra.', respuesta: 'Naamán' },
    { letra: 'O', pista: 'Contiene O: nombre del rey que reinó después de David.', respuesta: 'Salomón' },
    { letra: 'P', pista: 'Empieza con P: fiesta judía que conmemora la liberación de Egipto.', respuesta: 'Pascua' },
    { letra: 'R', pista: 'Empieza con R: madre de Jacob y Esaú.', respuesta: 'Rebeca' },
    { letra: 'S', pista: 'Empieza con S: primer rey de Israel.', respuesta: 'Saúl ' },
    { letra: 'T', pista: 'Empieza con T: joven discípulo de Pablo al que escribió dos cartas.', respuesta: 'Timoteo' },
    { letra: 'U', pista: 'Contiene U: hombre sin pecado.', respuesta: 'Jesús' },
    { letra: 'V', pista: 'Contiene V: ave que llevó pan y carne a un profeta en el desierto.', respuesta: 'Cuervo' },
    { letra: 'Z', pista: 'Empieza con Z: cobrador de impuestos que se subió a un árbol.', respuesta: 'Zaqueo' },
  ];

  const preguntasJugador2 = [
    { letra: 'A', pista: 'Empieza con A: nombre de un hombre que fue el primero en desobedecer a Dios', respuesta: 'Adán' },
    { letra: 'B', pista: 'Empieza con B: torre que los hombres quisieron construir para llegar al cielo.', respuesta: 'Babel' },
    { letra: 'C', pista: 'Empieza con C: primer asesino según la Biblia', respuesta: 'Caín' },
    { letra: 'D', pista: 'Contiene D: lugar donde Adán y Eva vivían antes del pecado', respuesta: 'Edén' },
    { letra: 'E', pista: 'Contiene E: fue lanzado a un foso con leones', respuesta: 'Daniel' },
    { letra: 'F', pista: 'Empieza con CF: la certeza de lo que se espera, la convicción de lo que no se ve según Hebreos 11:1', respuesta: 'Fe' },
    { letra: 'G', pista: 'Empieza con G: nombre del gigante vencido por David', respuesta: 'Goliat' },
    { letra: 'I', pista: 'Empieza con I: hijo de Abraham', respuesta: 'Isaac' },
    { letra: 'J', pista: 'Contiene J: fue tragado por un gran animal acuatico', respuesta: 'Jonas' },
    { letra: 'L', pista: 'Empieza con L: discípulo llamado también Mateo.', respuesta: 'Leví' },
    { letra: 'M', pista: 'Empieza con M: abrió el Mar Rojo.', respuesta: 'Moisés' },
    { letra: 'N', pista: 'Empieza con N: fue el constructor del arca.', respuesta: 'Noé' },
    { letra: 'O', pista: 'Contiene O: lugar donde Jesús oró antes de ser arrestado.', respuesta: 'Monte de los Olivos' },
    { letra: 'P', pista: 'Empieza con P: negó a Jesús tres veces.', respuesta: 'Pedro' },
    { letra: 'R', pista: 'Empieza con R: mujer moabita, bisabuela del rey David.', respuesta: 'Rut' },
    { letra: 'S', pista: 'Empieza con S: ciudad destruida junto con Gomorra.', respuesta: 'Sodoma' },
    { letra: 'T', pista: 'Empieza con T: discípulo incrédulo, dudó acerca de la resurrección de Jesús', respuesta: 'Tomás' },
    { letra: 'U', pista: 'Contiene U: apóstol traidor que entregó a Jesús.', respuesta: 'Júdas' },
    { letra: 'V', pista: 'Empieza con V: palabra que representa la promesa de Dios.', respuesta: 'Verdad' },
    { letra: 'Z', pista: 'Empieza con Z: padre de Juan el Bautista.', respuesta: 'Zacarías' },
  ];

  const iniciarJuego = () => {
    setTurnoActual(1);
    setEnJuego(true);
    setResultadosFinales({ 1: null, 2: null });
    setGanador(null);
  };

  const registrarResultadosFinales = (jugador, resultados, terminado, tiempo) => {
    setResultadosFinales((prev) => {
      const nuevos = { ...prev, [jugador]: { resultados, terminado, tiempo } };

      // Si ambos terminaron → calcular ganador
      if (nuevos[1]?.terminado && nuevos[2]?.terminado) {
        if (nuevos[1].tiempo < nuevos[2].tiempo) setGanador('Jugador 1');
        else if (nuevos[2].tiempo < nuevos[1].tiempo) setGanador('Jugador 2');
        else setGanador('Empate');
        setEnJuego(false);
      }

      // Si uno terminó primero → dar turno al otro
      if (jugador === 1 && terminado) setTurnoActual(2);
      if (jugador === 2 && terminado) setTurnoActual(null);

      return nuevos;
    });
  };

  const reiniciarJuego = () => {
    setEnJuego(false);
    setTurnoActual(null);
    setGanador(null);
    setResultadosFinales({ 1: null, 2: null });
  };

  return (
    <div className="competencia-container">
      {!enJuego && !ganador && (
        <div className="inicio-container">
          <h2>Pasapalabra Bíblico</h2>
          <button className="start-btn" onClick={iniciarJuego}>
            ▶️ Iniciar Juego
          </button>
        </div>
      )}

      {enJuego && (
        <div className="roscos-container">
          <RoscoBiblico
            preguntas={preguntasJugador1}
            jugador={1}
            turnoActual={turnoActual}
            setTurnoActual={setTurnoActual}
            enJuego={enJuego}
            registrarResultadosFinales={registrarResultadosFinales}
            mostrarFinal={false}
            resultadosGlobales={resultadosFinales}
          />
          <RoscoBiblico
            preguntas={preguntasJugador2}
            jugador={2}
            turnoActual={turnoActual}
            setTurnoActual={setTurnoActual}
            enJuego={enJuego}
            registrarResultadosFinales={registrarResultadosFinales}
            mostrarFinal={false}
            resultadosGlobales={resultadosFinales}
          />
        </div>
      )}

      {ganador && (
        <div className="resultado-final">
          <h2>🏆 Resultado Final 🏆</h2>
          <p>{ganador === 'Empate' ? '🤝 ¡Empate!' : `🎉 ¡${ganador} ha ganado!`}</p>

          <div className="roscos-final">
            <RoscoBiblico
              preguntas={preguntasJugador1}
              jugador={1}
              enJuego={false}
              turnoActual={null}
              setTurnoActual={() => {}}
              registrarResultadosFinales={() => {}}
              mostrarFinal={true}
              resultadosGlobales={resultadosFinales}
            />
            <RoscoBiblico
              preguntas={preguntasJugador2}
              jugador={2}
              enJuego={false}
              turnoActual={null}
              setTurnoActual={() => {}}
              registrarResultadosFinales={() => {}}
              mostrarFinal={true}
              resultadosGlobales={resultadosFinales}
            />
          </div>

          <button className="start-btn" onClick={reiniciarJuego}>
            🔁 Volver a jugar
          </button>
        </div>
      )}
    </div>
  );
}
