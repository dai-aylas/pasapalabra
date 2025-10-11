import React, { useState, useEffect, useRef } from 'react';
import './rosco.css';

// ─── Componente Rosco individual ─────────────────────────────
function RoscoBiblico({ preguntas, jugador, enJuego, onFinalizar, resultadosPrevios, tiempoFinal }) {
  const [index, setIndex] = useState(0);
  const [resultados, setResultados] = useState(resultadosPrevios || {});
  const [tiempoRestante, setTiempoRestante] = useState(180);
  const [finalizado, setFinalizado] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    if (enJuego && !finalizado) {
      timerRef.current = setInterval(() => {
        setTiempoRestante(prev => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            finalizarRosco();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [enJuego, finalizado]);

  const manejarRespuesta = (tipo) => {
    if (!enJuego || finalizado) return;

    const letraActual = preguntas[index].letra;
    const nuevoEstado = { ...resultados };

    if (tipo === 'correcta') nuevoEstado[letraActual] = 'correct';
    else if (tipo === 'incorrecta') nuevoEstado[letraActual] = 'wrong';
    else if (tipo === 'pasapalabra') nuevoEstado[letraActual] = 'passed';

    setResultados(nuevoEstado);

    // Buscar siguiente letra no respondida
    let nuevoIndex = index;
    for (let i = 0; i < preguntas.length; i++) {
      nuevoIndex = (nuevoIndex + 1) % preguntas.length;
      const letraSig = preguntas[nuevoIndex].letra;
      if (!nuevoEstado[letraSig] || nuevoEstado[letraSig] === 'passed') break;
    }
    setIndex(nuevoIndex);

    const respondidas = Object.values(nuevoEstado).filter(r => r === 'correct' || r === 'wrong').length;
    if (respondidas === preguntas.length) finalizarRosco(nuevoEstado);
  };

  const finalizarRosco = (estadoActual = resultados) => {
    clearInterval(timerRef.current);
    setFinalizado(true);
    const correctas = Object.values(estadoActual).filter(r => r === 'correct').length;
    const completadoCorrectamente = correctas === preguntas.length;
    onFinalizar({
      jugador,
      correctas,
      tiempo: 180 - tiempoRestante,
      completado: completadoCorrectamente,
      resultados: estadoActual
    });
  };

  return (
    <div className="rosco-panel">
      <h3>Jugador {jugador}</h3>
      <div className="rosco-container">
        {preguntas.map((p, i) => {
          const angulo = (360 / preguntas.length) * i;
          const estado = resultados[p.letra] || 'pending';
          return (
            <div
              key={p.letra}
              className={`letter ${estado}`}
              style={{
                transform: `translate(-50%, -50%) rotate(${angulo}deg) translate(10rem) rotate(-${angulo}deg)`
              }}
            >
              {p.letra}
            </div>
          );
        })}
        {!tiempoFinal && (
          <div className="player-center">
            ⏱ {Math.floor(tiempoRestante / 60)}:{(tiempoRestante % 60).toString().padStart(2, '0')}
          </div>
        )}
        {tiempoFinal && (
          <div className="player-center">
            ⏱ {tiempoFinal}s
          </div>
        )}
      </div>

      {!finalizado && enJuego && (
        <div className="panel">
          <div className="info-letter">Letra {preguntas[index].letra}</div>
          <div className="clue">{preguntas[index].pista}</div>
          <p className="respuesta-correcta">{preguntas[index].respuesta}</p>
          <div className="buttons">
            <button onClick={() => manejarRespuesta('correcta')}>✅ </button>
            <button onClick={() => manejarRespuesta('pasapalabra')}> Pasapalabra </button>
            <button onClick={() => manejarRespuesta('incorrecta')}>❌ </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Componente Principal ───────────────────────────────
export default function Rosco() {
  const [fase, setFase] = useState('inicio');
  const [resultados, setResultados] = useState({});
  const [ganador, setGanador] = useState(null);

const preguntasJugador1 = [ { letra: 'A', pista: 'Empieza con A: hermano de Moisés y su portavoz.', respuesta: 'Aarón' }, { letra: 'B', pista: 'Empieza con B: ciudad donde nació Jesús.', respuesta: 'Belén' }, { letra: 'C', pista: 'Empieza con C: Jesús murió en ella.', respuesta: 'Cruz' }, { letra: 'D', pista: 'Empieza con D: mujer juez en Israel.', respuesta: 'Débora' }, { letra: 'E', pista: 'Empieza con E: profeta que fue arrebatado al cielo en un carro de fuego.', respuesta: 'Elías' }, { letra: 'F', pista: 'Contiene F: protegió al pueblo de Israel del frío en el desierto', respuesta: 'Columna de Fuego' }, { letra: 'G', pista: 'Empieza con G: lugar donde Jesús fue arrestado.', respuesta: 'Getsemaní' }, { letra: 'I', pista: 'Contiene I: lugar donde José fue esclavo y luego gobernó', respuesta: 'Egipto' }, { letra: 'J', pista: 'Empieza con J: río donde fue bautizado Jesús.', respuesta: 'Jordán' }, { letra: 'L', pista: 'Empieza con L: fue resucitado por Jesús.', respuesta: 'Lázaro' }, { letra: 'M', pista: 'Empieza con M: madre de Jesús.', respuesta: 'María' }, { letra: 'N', pista: 'Empieza con N: general sirio curado de lepra.', respuesta: 'Naamán' }, { letra: 'O', pista: 'Contiene O: nombre del rey que reinó después de David.', respuesta: 'Salomón' }, { letra: 'P', pista: 'Empieza con P: fiesta judía que conmemora la liberación de Egipto.', respuesta: 'Pascua' }, { letra: 'R', pista: 'Empieza con R: madre de Jacob y Esaú.', respuesta: 'Rebeca' }, { letra: 'S', pista: 'Empieza con S: primer rey de Israel.', respuesta: 'Saúl ' }, { letra: 'T', pista: 'Empieza con T: joven discípulo de Pablo al que escribió dos cartas.', respuesta: 'Timoteo' }, { letra: 'U', pista: 'Contiene U: hombre sin pecado.', respuesta: 'Jesús' }, { letra: 'V', pista: 'Contiene V: ave que llevó pan y carne a un profeta en el desierto.', respuesta: 'Cuervo' }, { letra: 'Z', pista: 'Empieza con Z: cobrador de impuestos que se subió a un árbol.', respuesta: 'Zaqueo' }, ]; const preguntasJugador2 = [ { letra: 'A', pista: 'Empieza con A: nombre de un hombre que fue el primero en desobedecer a Dios', respuesta: 'Adán' }, { letra: 'B', pista: 'Empieza con B: torre que los hombres quisieron construir para llegar al cielo.', respuesta: 'Babel' }, { letra: 'C', pista: 'Empieza con C: primer asesino según la Biblia', respuesta: 'Caín' }, { letra: 'D', pista: 'Contiene D: lugar donde Adán y Eva vivían antes del pecado', respuesta: 'Edén' }, { letra: 'E', pista: 'Contiene E: fue lanzado a un foso con leones', respuesta: 'Daniel' }, { letra: 'F', pista: 'Empieza con F: la certeza de lo que se espera, la convicción de lo que no se ve según Hebreos 11:1', respuesta: 'Fe' }, { letra: 'G', pista: 'Empieza con G: nombre del gigante vencido por David', respuesta: 'Goliat' }, { letra: 'I', pista: 'Empieza con I: hijo de Abraham', respuesta: 'Isaac' }, { letra: 'J', pista: 'Contiene J: fue tragado por un gran animal acuatico', respuesta: 'Jonas' }, { letra: 'L', pista: 'Empieza con L: discípulo llamado también Mateo.', respuesta: 'Leví' }, { letra: 'M', pista: 'Empieza con M: abrió el Mar Rojo.', respuesta: 'Moisés' }, { letra: 'N', pista: 'Empieza con N: fue el constructor del arca.', respuesta: 'Noé' }, { letra: 'O', pista: 'Contiene O: lugar donde Jesús oró antes de ser arrestado.', respuesta: 'Monte de los Olivos' }, { letra: 'P', pista: 'Empieza con P: negó a Jesús tres veces.', respuesta: 'Pedro' }, { letra: 'R', pista: 'Empieza con R: mujer moabita, bisabuela del rey David.', respuesta: 'Rut' }, { letra: 'S', pista: 'Empieza con S: ciudad destruida junto con Gomorra.', respuesta: 'Sodoma' }, { letra: 'T', pista: 'Empieza con T: discípulo incrédulo, dudó acerca de la resurrección de Jesús', respuesta: 'Tomás' }, { letra: 'U', pista: 'Contiene U: apóstol traidor que entregó a Jesús.', respuesta: 'Júdas' }, { letra: 'V', pista: 'Empieza con V: palabra que representa la promesa de Dios.', respuesta: 'Verdad' }, { letra: 'Z', pista: 'Empieza con Z: padre de Juan el Bautista.', respuesta: 'Zacarías' }, ];

  const comenzarJuego = () => setFase('jugador1');

  const manejarFinalJugador = (datos) => {
    setResultados(prev => ({ ...prev, [datos.jugador]: datos }));

    if (datos.jugador === 1) setFase('jugador2');
    if (datos.jugador === 2) {
      const j1 = resultados[1];
      const j2 = datos;

      if (j1 && j2) {
        let ganadorFinal = '';

        // Caso 1: ambos completaron correctamente
        if (j1.completado && j2.completado) {
          ganadorFinal = j1.tiempo < j2.tiempo ? 'Jugador 1' : j1.tiempo > j2.tiempo ? 'Jugador 2' : 'Empate';
        }
        else if (j1.completado && j2.completado && j1.correctas == j2.correctas) {
          ganadorFinal = j1.tiempo < j2.tiempo ? 'Jugador 1' : j1.tiempo > j2.tiempo ? 'Jugador 2' : 'Empate'   ;     
        }
        //
        // Caso 2: ambos terminaron pero con errores o incompleto
        else if (!j1.completado && !j2.completado) {
          if (j1.correctas > j2.correctas) ganadorFinal = 'Jugador 1';
          else if (j1.correctas < j2.correctas) ganadorFinal = 'Jugador 2';
          else {
            // desempate por tiempo si tienen misma cantidad de correctas
            ganadorFinal = j1.tiempo < j2.tiempo ? 'Jugador 1' : j1.tiempo > j2.tiempo ? 'Jugador 2' : 'Empate';
          }
        }
        // Caso 3: uno terminó correctamente
        else if (j1.completado && !j2.completado) ganadorFinal = 'Jugador 1';
        else if (!j1.completado && j2.completado) ganadorFinal = 'Jugador 2';

        // Caso 4: ninguno termino 
          else if (!j1.completado && !j2.completado) {
              if (j1.correctas > j2.correctas) ganadorFinal = 'Jugador 1';
              else if (j2.correctas > j1.correctas) ganadorFinal = 'Jugador 2';
              else {
                  // desempate por tiempo si hicieron la misma cantidad de correctas
                  ganadorFinal = j1.tiempo < j2.tiempo ? 'Jugador 1' : j2.tiempo < j1.tiempo ? 'Jugador 2' : 'Empate';
              }
          }

        setGanador(ganadorFinal);
        setFase('resultado');
      }
    }
  };

  const reiniciar = () => {
    setFase('inicio');
    setResultados({});
    setGanador(null);
  };

  return (
    <div className="competencia-container">
      {fase === 'inicio' && (
        <div className="inicio-container">
          <h2>Pasapalabra Bíblico</h2>
          <button onClick={comenzarJuego} className="start-btn">▶️ Comenzar Juego</button>
        </div>
      )}

      {fase === 'jugador1' && (
        <RoscoBiblico
          preguntas={preguntasJugador1}
          jugador={1}
          enJuego={true}
          onFinalizar={manejarFinalJugador}
        />
      )}

      {fase === 'jugador2' && (
        <RoscoBiblico
          preguntas={preguntasJugador2}
          jugador={2}
          enJuego={true}
          onFinalizar={manejarFinalJugador}
        />
      )}

      {fase === 'resultado' && (
        <div className="resultado-final">
          <h2>🏆 Resultado Final 🏆</h2>
          {ganador === 'Empate' ? (
            <p>🤝 ¡Empate!</p>
          ) : (
            <p>🎉 ¡{ganador} ha ganado!</p>
          )}

          <div className="resumen-roscos">
            <RoscoBiblico
              preguntas={preguntasJugador1}
              jugador={1}
              enJuego={false}
              onFinalizar={() => {}}
              resultadosPrevios={resultados[1]?.resultados}
              tiempoFinal={resultados[1]?.tiempo}
            />
            <RoscoBiblico
              preguntas={preguntasJugador2}
              jugador={2}
              enJuego={false}
              onFinalizar={() => {}}
              resultadosPrevios={resultados[2]?.resultados}
              tiempoFinal={resultados[2]?.tiempo}
            />
          </div>

          <button onClick={reiniciar}>🔁 Volver a jugar</button>
        </div>
      )}
    </div>
  );
}
