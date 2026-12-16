import { useEffect, useMemo, useRef, useState } from 'react';
import CollageRasgado from './CollageRasgado.jsx';

// ─────────────────────────────────────────────────────────────
//  Bienvenida de Findea: "el mapa Findea se dibuja"
//  De fondo, un collage de 6 videos en papel rasgado (CollageRasgado.jsx); en el centro el verde
//  de Findea con líneas de relieve, y encima los pines dorados, las rutas turquesa y el flamenco en la brújula.
//  Sirve para cualquier destino donde esté Findea.
//  Al irse avisa al mapa ('findea:bienvenida-fin') para que haga el vuelo de entrada.
// ─────────────────────────────────────────────────────────────
const DURACION = 5200; // milisegundos que dura la carga
const LEMA = 'Descubre tu próximo destino';

// Mensajes que van cambiando mientras "carga"
const MENSAJES = ['Dibujando el mapa…', 'Marcando los mejores planes…', 'Trazando tus rutas…', '¡Listo para explorar!'];

// Pines del mapa ilustrado (en un lienzo de 1000 x 1000; el centro es la brújula).
// Están dentro de la zona que se ve tanto en celular como en computador.
const PINES = [
  [345, 225],
  [640, 255],
  [690, 560],
  [565, 805],
  [330, 740],
  [300, 470],
];

// Rutas curvas entre pines (cada una: desde, hasta, cuánto se curva)
const RUTAS = [
  [0, 1, -60],
  [1, 2, 70],
  [2, 3, 60],
  [3, 4, -50],
  [4, 5, 60],
  [5, 0, -40],
];

// Líneas de relieve: curvas de nivel alrededor de unos "cerros" imaginarios
const CERROS = [
  { x: 230, y: 300, anillos: 7, semilla: 1.3 },
  { x: 780, y: 690, anillos: 8, semilla: 4.1 },
  { x: 720, y: 150, anillos: 5, semilla: 2.7 },
  { x: 250, y: 900, anillos: 5, semilla: 5.9 },
];

// Curva cerrada y suave (Catmull-Rom → Bézier) con forma orgánica
function curvaDeNivel(cx, cy, r, semilla) {
  const n = 28;
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const f = 1 + 0.16 * Math.sin(3 * a + semilla) + 0.08 * Math.sin(5 * a + semilla * 2.1) + 0.05 * Math.cos(2 * a + r * 0.02);
    return [cx + Math.cos(a) * r * f, cy + Math.sin(a) * r * f * 0.82];
  });
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d + 'Z';
}

function rutaCurva([x1, y1], [x2, y2], curva) {
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const largo = Math.hypot(x2 - x1, y2 - y1) || 1;
  const cx = mx + (-(y2 - y1) / largo) * curva;
  const cy = my + ((x2 - x1) / largo) * curva;
  return `M${x1},${y1} Q${cx.toFixed(1)},${cy.toFixed(1)} ${x2},${y2}`;
}

// capa 'fondo': el verde con relieve (va debajo del collage) · capa 'encima': rutas y pines (van sobre los videos)
function MapaIlustrado({ capa }) {
  const relieve = useMemo(
    () =>
      CERROS.flatMap((c, ci) =>
        Array.from({ length: c.anillos }, (_, k) => ({
          d: curvaDeNivel(c.x, c.y, 26 + k * 34, c.semilla + k * 0.35),
          retraso: 0.1 + ci * 0.15 + k * 0.12,
          fuerte: k % 3 === 2, // cada tercera línea un poco más marcada, como en los mapas
        }))
      ),
    []
  );

  return (
    <svg className={`intro__mapa intro__mapa--${capa}`} viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {capa === 'fondo' ? (
        <>
          <defs>
            <radialGradient id="intro-luz" cx="50%" cy="48%" r="55%">
              <stop offset="0%" stopColor="#2b5a45" />
              <stop offset="60%" stopColor="#163526" />
              <stop offset="100%" stopColor="#0b1d14" />
            </radialGradient>
            <pattern id="intro-cuadricula" width="50" height="50" patternUnits="userSpaceOnUse">
              <path d="M50 0H0V50" fill="none" stroke="rgba(255,255,255,0.035)" strokeWidth="1" />
            </pattern>
          </defs>

          <rect width="1000" height="1000" fill="url(#intro-luz)" />
          <rect className="intro__cuadricula" width="1000" height="1000" fill="url(#intro-cuadricula)" />

          {/* Líneas de relieve que se dibujan solas */}
          <g fill="none" strokeLinecap="round">
            {relieve.map((l, i) => (
              <path
                key={i}
                className={`intro__relieve ${l.fuerte ? 'intro__relieve--fuerte' : ''}`}
                d={l.d}
                pathLength="1"
                style={{ animationDelay: `${l.retraso}s` }}
              />
            ))}
          </g>
        </>
      ) : (
        <>
          {/* Rutas punteadas: una línea sólida invisible hace de "máscara" que va descubriendo los puntos */}
          {RUTAS.map(([a, b, c], i) => {
            const d = rutaCurva(PINES[a], PINES[b], c);
            return (
              <g key={i}>
                <mask id={`intro-ruta-${i}`} maskUnits="userSpaceOnUse">
                  <path d={d} pathLength="1" className="intro__ruta-mascara" style={{ animationDelay: `${1.3 + i * 0.32}s` }} />
                </mask>
                <path d={d} className="intro__ruta-brillo" mask={`url(#intro-ruta-${i})`} />
                <path d={d} className="intro__ruta" mask={`url(#intro-ruta-${i})`} />
              </g>
            );
          })}

          {/* Pines dorados que caen uno a uno */}
          {PINES.map(([x, y], i) => (
            <g key={i} transform={`translate(${x} ${y})`}>
              <g className="intro__pin" style={{ animationDelay: `${0.9 + i * 0.28}s` }}>
                <ellipse className="intro__pin-sombra" cx="0" cy="2" rx="9" ry="3.5" />
                <circle className="intro__pin-onda" cx="0" cy="0" r="10" style={{ animationDelay: `${1.4 + i * 0.28}s` }} />
                <path d="M0 0 C-4 -9 -14 -16 -14 -27 A14 14 0 1 1 14 -27 C14 -16 4 -9 0 0Z" className="intro__pin-gota" />
                <circle cx="0" cy="-27" r="5.2" className="intro__pin-punto" />
              </g>
            </g>
          ))}
        </>
      )}
    </svg>
  );
}

// Brújula con el flamenco: gira y se acomoda apuntando al norte
function Brujula() {
  const marcas = Array.from({ length: 48 }, (_, i) => i);
  return (
    <div className="intro__brujula">
      <span className="intro__halo" aria-hidden="true" />
      <svg className="intro__aro" viewBox="0 0 200 200" aria-hidden="true">
        <circle cx="100" cy="100" r="94" className="intro__aro-linea" />
        <circle cx="100" cy="100" r="80" className="intro__aro-linea intro__aro-linea--fina" />
        {marcas.map((i) => {
          const larga = i % 12 === 0;
          const media = i % 4 === 0;
          const a = (i / marcas.length) * Math.PI * 2;
          const r1 = 94;
          const r2 = larga ? 80 : media ? 86 : 89;
          return (
            <line
              key={i}
              x1={100 + Math.sin(a) * r1}
              y1={100 - Math.cos(a) * r1}
              x2={100 + Math.sin(a) * r2}
              y2={100 - Math.cos(a) * r2}
              className={larga ? 'intro__tick intro__tick--larga' : 'intro__tick'}
            />
          );
        })}
        <path d="M100 2 L106 16 L100 12 L94 16Z" className="intro__norte" />
        {['N', 'E', 'S', 'O'].map((letra, i) => {
          const a = (i / 4) * Math.PI * 2;
          return (
            <text key={letra} x={100 + Math.sin(a) * 68} y={100 - Math.cos(a) * 68 + 4} className="intro__punto-cardinal">
              {letra}
            </text>
          );
        })}
      </svg>
      <span className="intro__disco">
        <img src="/marca/flamenco-verde.png" alt="Findea" />
      </span>
    </div>
  );
}

// Avisa al mapa que ya se fue la bienvenida. Queda marcado por si el mapa termina de cargar después.
export const avisarFinBienvenida = () => {
  window.__findeaBienvenidaFin = true;
  window.dispatchEvent(new Event('findea:bienvenida-fin'));
};

export default function Bienvenida() {
  const [visible, setVisible] = useState(true);
  const [saliendo, setSaliendo] = useState(false);
  const [mensaje, setMensaje] = useState(0);

  const salio = useRef(false);
  const cerrar = () => {
    if (salio.current) return;
    salio.current = true;
    setSaliendo(true);
    avisarFinBienvenida();
    setTimeout(() => setVisible(false), 1000);
  };

  // Mientras está la bienvenida: la página no se mueve y las barras del celular van oscuras
  // (al terminar, el mapa les vuelve a poner su color verde claro)
  useEffect(() => {
    if (!visible) return undefined;
    document.documentElement.classList.add('con-bienvenida');
    document.documentElement.style.background = '#0b1d14';
    document.body.style.background = '#0b1d14';
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', '#0b1d14');
    return () => document.documentElement.classList.remove('con-bienvenida');
  }, [visible]);

  useEffect(() => {
    if (!visible) return;
    const inicio = 900; // los mensajes empiezan cuando ya se ve el mapa
    const paso = (DURACION - inicio - 300) / MENSAJES.length;
    const cambios = MENSAJES.map((_, i) => setTimeout(() => setMensaje(i), inicio + i * paso));
    const fin = setTimeout(cerrar, DURACION);
    return () => {
      cambios.forEach(clearTimeout);
      clearTimeout(fin);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (!visible) return null;

  return (
    <div
      className={`intro ${saliendo ? 'intro--saliendo' : ''}`}
      onClick={cerrar}
      role="dialog"
      aria-label="Bienvenida de Findea"
      style={{ '--duracion': `${DURACION - 2200}ms` }}
    >
      <div className="intro__escena">
        <MapaIlustrado capa="fondo" />
        <CollageRasgado />
        <div className="intro__vineta" aria-hidden="true" />
        <MapaIlustrado capa="encima" />
      </div>

      <div className="intro__contenido">
        <Brujula />
        <h1 className="intro__marca" aria-label="Findea">
          {'FINDEA'.split('').map((letra, i) => (
            <span key={i} style={{ animationDelay: `${1.7 + i * 0.07}s` }} aria-hidden="true">
              {letra}
            </span>
          ))}
        </h1>
        <p className="intro__lema">{LEMA}</p>

        <div className="intro__carga" role="progressbar" aria-label="Cargando el mapa">
          <p className="intro__mensaje" key={mensaje}>
            {MENSAJES[mensaje]}
          </p>
          <div className="intro__barra">
            <span className="intro__relleno" />
          </div>
        </div>
      </div>

      <button
        className="intro__entrar"
        onClick={(e) => {
          e.stopPropagation();
          cerrar();
        }}
      >
        Entrar al mapa
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      </button>
    </div>
  );
}
