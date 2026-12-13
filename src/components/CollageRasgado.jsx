import { useEffect, useMemo, useRef, useState } from 'react';

// ─────────────────────────────────────────────────────────────
//  Fondo de la bienvenida: collage de 6 videos en pedazos de papel rasgado.
//  Cada pedazo tiene su borde rasgado con la orilla blanca del papel y una sombrita.
// ─────────────────────────────────────────────────────────────

// Los 6 videos, en el orden de los espacios:
// 1 arriba izquierda · 2 arriba derecha · 3 medio izquierda · 4 medio derecha · 5 abajo izquierda · 6 abajo derecha.
// Son copias livianas (5 s, sin sonido) de los originales que están en public/videos de la bienvenida.
// "foto" es el primer cuadro: se ve mientras carga el video.
export const VIDEOS_BIENVENIDA = [
  { video: '/bienvenida/karts.mp4', foto: '/bienvenida/karts.jpg' },
  { video: '/bienvenida/cabalgata.mp4', foto: '/bienvenida/cabalgata.jpg' },
  { video: '/bienvenida/murad.mp4', foto: '/bienvenida/murad.jpg' },
  { video: '/bienvenida/cielo-sazon.mp4', foto: '/bienvenida/cielo-sazon.jpg' },
  { video: '/bienvenida/coctel.mp4', foto: '/bienvenida/coctel.jpg' },
  { video: '/bienvenida/patio-capachos.mp4', foto: '/bienvenida/patio-capachos.jpg' },
];

// Forma de cada pedazo, en % de la pantalla y en el sentido del reloj.
// En el celular van en 2 columnas x 3 filas que se montan un poco con su borde rasgado:
// entre todos cubren la pantalla completa (sin huecos verdes) y cada video se ve casi entero.
// Se salen un poquito de la pantalla para que el borde rasgado solo se vea hacia adentro.
const FORMAS = {
  vertical: [
    [[-4, -4], [60, -4], [57, 7], [61, 17], [63, 27], [40, 28.5], [18, 25], [-4, 28]],
    [[50, -4], [104, -4], [104, 30], [86, 29], [70, 30], [58, 27], [54, 10]],
    [[-4, 23], [14, 21.5], [32, 25], [55, 24], [58, 36], [54, 48], [58, 60], [30, 62], [12, 59.5], [-4, 61]],
    [[49, 24.5], [70, 26], [88, 24], [104, 25.5], [104, 62], [86, 64.5], [66, 63], [47, 64.5], [44, 50], [48, 37]],
    [[-4, 59], [14, 57.5], [32, 60], [54, 57], [59, 66], [56, 80], [59, 104], [-4, 104]],
    [[104, 58], [104, 104], [47, 104], [50, 90], [46, 76], [50, 62], [70, 59.5], [86, 61]],
  ],
  // En pantallas anchas (computador): tiras altas rasgadas, que le quedan mejor a los videos verticales.
  // Orden de izquierda a derecha: karts · Murad · cabalgata · Cielo y Sazón · coctel · Patio.
  horizontal: [
    [[-4, -4], [21, -4], [18, 30], [22, 62], [19, 104], [-4, 104]],
    [[33, -4], [54, -4], [51, 35], [55, 70], [52, 104], [32, 104], [34, 60], [31, 25]],
    [[17, -4], [37, -4], [35, 40], [38, 75], [36, 104], [15, 104], [18, 62], [14, 30]],
    [[49, -4], [70, -4], [67, 30], [71, 66], [68, 104], [48, 104], [51, 72], [47, 38]],
    [[65, -4], [86, -4], [83, 40], [87, 70], [84, 104], [64, 104], [67, 64], [63, 28]],
    [[81, -4], [104, -4], [104, 104], [80, 104], [83, 60], [79, 22]],
  ],
};

// Cómo llega cada pedazo al entrar (desde su lado) y cuánto queda girado
const LLEGADA = [
  { x: -30, y: -50, giro: -0.5 },
  { x: 30, y: -50, giro: 0.8 },
  { x: -60, y: 0, giro: 0.9 },
  { x: 60, y: 0, giro: -0.8 },
  { x: -30, y: 50, giro: 0.6 },
  { x: 30, y: 50, giro: -0.7 },
];

// Pantallas de referencia: el rasgado mide lo mismo en px en celular y en computador
const REFERENCIA = { vertical: [390, 844], horizontal: [1440, 900] };
const MARGEN = 14; // px que cada capa se sale de su caja para que la orilla del papel no se corte

// Números al azar pero siempre iguales (el collage se ve igual en cada visita)
function azar(semilla) {
  let s = semilla * 7919 + 13;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

// Calcula los 4 bordes de un pedazo: el de la foto, el del papel blanco, las fibras y la caja que lo contiene
function rasgar(puntos, [anchoRef, altoRef], semilla) {
  const xs = puntos.map((p) => p[0]);
  const ys = puntos.map((p) => p[1]);
  const caja = { x: Math.min(...xs), y: Math.min(...ys) };
  caja.w = Math.max(...xs) - caja.x;
  caja.h = Math.max(...ys) - caja.y;

  const r = azar(semilla);
  const foto = [];
  const papel = [];
  const fibra = [];
  puntos.forEach(([x1, y1], i) => {
    const [x2, y2] = puntos[(i + 1) % puntos.length];
    const dx = ((x2 - x1) / 100) * anchoRef;
    const dy = ((y2 - y1) / 100) * altoRef;
    const largo = Math.hypot(dx, dy) || 1;
    // Hacia afuera del pedazo (los puntos van en el sentido del reloj)
    const nx = dy / largo;
    const ny = -dx / largo;
    // Un borde que queda fuera de la pantalla no se rasga: no se ve
    const fuera = (x1 <= -3 && x2 <= -3) || (x1 >= 103 && x2 >= 103) || (y1 <= -3 && y2 <= -3) || (y1 >= 103 && y2 >= 103);
    const pasos = fuera ? 1 : Math.min(140, Math.max(3, Math.round(largo / 6)));
    const ola = 1 / (45 + r() * 55);
    const ondita = 1 / (11 + r() * 9);
    const blanco = 1 / (30 + r() * 50);
    const [fa, fb, fc] = [r() * 6.3, r() * 6.3, r() * 6.3];
    for (let k = 0; k < pasos; k++) {
      const t = k / pasos;
      const s = t * largo;
      const fx = (x1 + (x2 - x1) * t - caja.x) / caja.w;
      const fy = (y1 + (y2 - y1) * t - caja.y) / caja.h;
      let d = 0;
      let orilla = 0;
      let pelusa = 0;
      if (!fuera) {
        // Ondas grandes + dientes pequeños = papel rasgado a mano
        d = 3.4 * Math.sin(s * ola * 6.28 + fa) + 1.3 * Math.sin(s * ondita * 6.28 + fb) + (r() - 0.5) * 2.6;
        // La orilla blanca: a ratos ancha, a ratos casi nada
        orilla = 1.4 + 4.6 * Math.max(0, Math.sin(s * blanco * 6.28 + fc)) + r() * 1.3;
        pelusa = 0.6 + r() * 2.4;
      }
      foto.push([fx, fy, d]);
      papel.push([fx, fy, d + orilla]);
      fibra.push([fx, fy, d + orilla + pelusa]);
    }
    // Cada muestra guarda también la dirección hacia afuera
    [foto, papel, fibra].forEach((lista) => {
      for (let k = lista.length - pasos; k < lista.length; k++) lista[k].push(nx, ny);
    });
  });

  // De fracción de la caja + px de rasgado → coordenadas dentro de la capa (que se sale MARGEN px)
  const css = (lista) =>
    `polygon(${lista
      .map(([fx, fy, d, nx, ny]) => {
        const ox = MARGEN - 2 * MARGEN * fx + nx * d;
        const oy = MARGEN - 2 * MARGEN * fy + ny * d;
        return `calc(${(fx * 100).toFixed(2)}% + ${ox.toFixed(1)}px) calc(${(fy * 100).toFixed(2)}% + ${oy.toFixed(1)}px)`;
      })
      .join(',')})`;

  return { caja, foto: css(foto), papel: css(papel), fibra: css(fibra) };
}

function VideoPedazo({ video, foto }) {
  const ref = useRef(null);
  // En iPhone el video solo arranca solo si está en silencio: se asegura antes de darle play
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.defaultMuted = true;
    v.muted = true;
    v.play()?.catch?.(() => {});
  }, []);
  return (
    <video
      ref={ref}
      src={video}
      poster={foto}
      autoPlay
      muted
      loop
      playsInline
      preload="auto"
      disablePictureInPicture
      aria-hidden="true"
    />
  );
}

export default function CollageRasgado() {
  const [orientacion, setOrientacion] = useState(() => (window.innerWidth > window.innerHeight ? 'horizontal' : 'vertical'));
  useEffect(() => {
    const alCambiar = () => setOrientacion(window.innerWidth > window.innerHeight ? 'horizontal' : 'vertical');
    window.addEventListener('resize', alCambiar);
    return () => window.removeEventListener('resize', alCambiar);
  }, []);

  const pedazos = useMemo(
    () => FORMAS[orientacion].map((puntos, i) => rasgar(puntos, REFERENCIA[orientacion], i + 1)),
    [orientacion]
  );

  return (
    <div className="collage" aria-hidden="true">
      {pedazos.map(({ caja, foto, papel, fibra }, i) => {
        const llegada = LLEGADA[i];
        return (
          <div
            key={`${orientacion}-${i}`}
            className="pedazo"
            style={{
              left: `${caja.x}%`,
              top: `${caja.y}%`,
              width: `${caja.w}%`,
              height: `${caja.h}%`,
              '--giro': `${orientacion === 'horizontal' ? llegada.giro / 2 : llegada.giro}deg`,
              '--desde-x': `${llegada.x}px`,
              '--desde-y': `${llegada.y}px`,
              animationDelay: `${0.05 + i * 0.1}s`,
            }}
          >
            <div className="pedazo__sombra">
              <i style={{ clipPath: papel, WebkitClipPath: papel }} />
            </div>
            <div className="pedazo__fibra" style={{ clipPath: fibra, WebkitClipPath: fibra }} />
            <div className="pedazo__papel" style={{ clipPath: papel, WebkitClipPath: papel }} />
            <div className="pedazo__foto" style={{ clipPath: foto, WebkitClipPath: foto }}>
              <VideoPedazo {...VIDEOS_BIENVENIDA[i]} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
