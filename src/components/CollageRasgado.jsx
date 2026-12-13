import { useEffect, useMemo, useRef, useState } from 'react';

// ─────────────────────────────────────────────────────────────
//  Fondo de la bienvenida: collage de 6 videos en pedazos de papel rasgado.
//  Cada pedazo tiene su borde rasgado con la orilla blanca del papel y una sombrita.
// ─────────────────────────────────────────────────────────────

// Los 7 videos. En el celular van así:
// arriba: karts · picada · cabalgata — en el medio: Murad · Cielo y Sazón — abajo: brindis · Patio los Capachos.
// Son copias livianas (5 s, sin sonido) de los originales que están en public/videos de la bienvenida.
// "foto" es el primer cuadro: se ve mientras carga el video.
export const VIDEOS_BIENVENIDA = [
  { video: '/bienvenida/karts.mp4', foto: '/bienvenida/karts.jpg' },
  { video: '/bienvenida/picada.mp4', foto: '/bienvenida/picada.jpg' },
  { video: '/bienvenida/cabalgata.mp4', foto: '/bienvenida/cabalgata.jpg' },
  { video: '/bienvenida/murad.mp4', foto: '/bienvenida/murad.jpg' },
  { video: '/bienvenida/cielo-sazon.mp4', foto: '/bienvenida/cielo-sazon.jpg' },
  { video: '/bienvenida/coctel.mp4', foto: '/bienvenida/coctel.jpg' },
  { video: '/bienvenida/patio-capachos.mp4', foto: '/bienvenida/patio-capachos.jpg' },
];

// Forma de cada pedazo (uno por video, en el mismo orden), en % de la pantalla y en el sentido del reloj.
// Cubren la pantalla completa, también detrás de las barras del celular, sin huecos verdes
// (revisado en varios tamaños de celular y computador). Se montan un poco con su borde rasgado
// y se salen un poquito de la pantalla para que el rasgado solo se vea hacia adentro.
const FORMAS = {
  vertical: [
    [[-4, -4], [40, -4], [37, 8], [41, 18], [40, 29.5], [20, 30.5], [-4, 29]],
    [[31, -4], [72, -4], [69, 9], [73, 20], [71, 30.5], [50, 31.5], [32, 30], [29, 16], [32, 6]],
    [[63, -4], [104, -4], [104, 30], [86, 31.5], [70, 30.5], [61, 18], [64, 8]],
    [[-4, 25], [14, 23.5], [32, 27], [55, 26], [58, 37], [54, 49], [58, 61], [30, 63], [12, 60.5], [-4, 62]],
    [[49, 26.5], [70, 28], [88, 26], [104, 27.5], [104, 63], [86, 65.5], [66, 64], [47, 65.5], [44, 51], [48, 38]],
    [[-4, 60], [14, 58.5], [32, 61], [54, 58], [59, 67], [56, 81], [59, 104], [-4, 104]],
    [[104, 59], [104, 104], [47, 104], [50, 91], [46, 77], [50, 63], [70, 60.5], [86, 62]],
  ],
  // En pantallas anchas (computador): tiras altas rasgadas, que le quedan mejor a los videos verticales.
  // De izquierda a derecha: karts · Murad · picada · cabalgata · Cielo y Sazón · brindis · Patio.
  horizontal: [
    [[-4, -4], [16, -4], [14, 30], [17, 65], [15, 104], [-4, 104]],
    [[26, -4], [45, -4], [43, 28], [46, 66], [44, 104], [25, 104], [28, 70], [24, 34]],
    [[40, -4], [60, -4], [57, 35], [60, 70], [58, 104], [39, 104], [42, 62], [38, 28]],
    [[12, -4], [31, -4], [29, 38], [32, 72], [30, 104], [11, 104], [13, 60], [10, 25]],
    [[55, -4], [74, -4], [72, 30], [75, 64], [73, 104], [54, 104], [56, 68], [53, 36]],
    [[69, -4], [88, -4], [86, 36], [89, 70], [87, 104], [68, 104], [71, 62], [67, 26]],
    [[83, -4], [104, -4], [104, 104], [82, 104], [85, 58], [81, 24]],
  ],
};

// Cómo llega cada pedazo al entrar (desde su lado) y cuánto queda girado
const LLEGADA = [
  { x: -30, y: -50, giro: -0.5 },
  { x: 0, y: -60, giro: 0.6 },
  { x: 30, y: -50, giro: -0.7 },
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
