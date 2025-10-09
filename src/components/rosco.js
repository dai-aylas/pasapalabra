import React, { useState, useEffect, useRef } from 'react';
import './rosco.css';

// Componente individual de Rosco
function RoscoBiblico({ preguntas, jugador, turnoActual, setTurnoActual }) {
  const [index, setIndex] = useState(0);
  const [respuesta, setRespuesta] = useState('');
  const [resultados, setResultados] = useState({});
  const [tiempoRestante, setTiempoRestante] = useState(180); // 3 minutos
  const [finalizado, setFinalizado] = useState(false);
  const timerRef = useRef(null);

  // Timer
  useEffect(() => {
    if (turnoActual === jugador && !finalizado) {
      timerRef.current = setInterval(() => {
        setTiempoRestante((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            setFinalizado(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [turnoActual, finalizado]);

  const formatearTiempo = (segundos) => {
    const min = Math.floor(segundos / 60);
    const sec = segundos % 60;
    return `${min}:${sec.toString().padStart(2, '0')}`;
  };

const manejarRespuesta = (tipo) => {
  if (finalizado || turnoActual !== jugador) return;

  const letraActual = preguntas[index].letra;
  const respuestaUsuario = respuesta.trim().toLowerCase();
  const respuestaCorrecta = preguntas[index].respuesta.toLowerCase();

  const nuevoEstado = { ...resultados };

  if (tipo === 'pasapalabra') {
    nuevoEstado[letraActual] = 'passed';
    setTurnoActual(jugador === 1 ? 2 : 1); // cambia turno
  } else if (tipo === 'enviar' && respuestaUsuario === respuestaCorrecta) {
    nuevoEstado[letraActual] = 'correct';
    // jugador sigue en turno si acierta
  } else if (tipo === 'enviar' || tipo === 'wrong') {
    nuevoEstado[letraActual] = 'wrong';
    setTurnoActual(jugador === 1 ? 2 : 1); // cambia turno
  }

  setResultados(nuevoEstado);
  setRespuesta('');

  // Siguiente letra pendiente
  siguientePregunta(nuevoEstado);

  // Verificar fin de juego
  verificarFinDeJuego(nuevoEstado);
};

  const siguientePregunta = (estado) => {
    let nuevoIndex = (index + 1) % preguntas.length;
    for (let i = 0; i < preguntas.length; i++) {
      const letraSig = preguntas[nuevoIndex].letra;
      const estadoLetra = estado[letraSig];
      if (!estadoLetra || estadoLetra === 'passed') break;
      nuevoIndex = (nuevoIndex + 1) % preguntas.length;
    }
    setIndex(nuevoIndex);
  };

  const verificarFinDeJuego = (estado) => {
    const respondidas = Object.values(estado).filter(
      (r) => r === 'correct' || r === 'wrong'
    ).length;
    if (respondidas === preguntas.length) setFinalizado(true);
  };

  const correctas = Object.values(resultados).filter((r) => r === 'correct').length;
  const incorrectas = Object.values(resultados).filter((r) => r === 'wrong').length;
  const pendientes = preguntas.length - correctas - incorrectas;

  return (
    <div className={`rosco-panel player${jugador}`}>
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

        <div className="player-center">
          ⏱ {formatearTiempo(tiempoRestante)}
        </div>
      </div>

      {finalizado ? (
        <div className="panel-final">
          <p>✅ {correctas} — ❌ {incorrectas} — ⚡ {pendientes} pendientes</p>
          <p>{tiempoRestante === 0 ? '⏰ Tiempo agotado' : 'Juego completado'}</p>
        </div>
      ) : (
        <div className="panel">
          <div className="info-letter">Letra {preguntas[index].letra}</div>
          <div className="clue">{preguntas[index].pista}</div>
          <input
            type="text"
            value={respuesta}
            onChange={(e) => setRespuesta(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && manejarRespuesta('enviar')}
            disabled={turnoActual !== jugador}
            placeholder={turnoActual === jugador ? "Tu respuesta..." : "Esperando turno..."}
          />
          <div className="buttons">
            <button onClick={() => manejarRespuesta('enviar')} disabled={turnoActual !== jugador}>Responder</button>
            <button onClick={() => manejarRespuesta('pasapalabra')} disabled={turnoActual !== jugador}>Pasapalabra</button>
            <button onClick={() => manejarRespuesta('wrong')} disabled={turnoActual !== jugador}>Incorrecta</button>
          </div>
          <div className="stats">
            ✅ {correctas} — ❌ {incorrectas} — ⏳ {pendientes} restantes
          </div>
        </div>
      )}
    </div>
  );
}

// Componente principal de competencia
export default function Rosco() {
  const preguntasJugador1 = [
    { letra: 'A', pista: 'Lugar donde Adán y Eva vivieron antes del pecado.', respuesta: 'eden' },
    { letra: 'B', pista: 'Gran barco construido por Noé.', respuesta: 'arca' },
    { letra: 'C', pista: 'Mar que se abrió para que pasara Moisés.', respuesta: 'rojo' },
  ];

  const preguntasJugador2 = [
    { letra: 'D', pista: 'Profeta echado al foso de los leones.', respuesta: 'daniel' },
    { letra: 'E', pista: 'Primer hombre creado por Dios.', respuesta: 'adan' },
    { letra: 'F', pista: 'Libro que narra la creación.', respuesta: 'genesis' },
  ];

  const [turnoActual, setTurnoActual] = useState(1);

  return (
    <div className="competencia-container">
      <RoscoBiblico
        preguntas={preguntasJugador1}
        jugador={1}
        turnoActual={turnoActual}
        setTurnoActual={setTurnoActual}
      />
      <RoscoBiblico
        preguntas={preguntasJugador2}
        jugador={2}
        turnoActual={turnoActual}
        setTurnoActual={setTurnoActual}
      />
    </div>
  );
}
