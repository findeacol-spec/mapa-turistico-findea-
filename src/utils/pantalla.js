// ─── iPhone: la página de borde a borde, también detrás de la hora y de la barra de Safari ───
//
// Safari (iOS 26 en adelante) solo dibuja la página detrás de sus barras si:
//   1. la página está un poquito bajada (arriba del todo, la zona de la hora queda de un solo color), y
//   2. lo que se ve es contenido normal de la página: lo "fixed" lo corta y rellena las barras de un color.
//
// Por eso en el celular la página mide más que la pantalla y se deja bajada CORRIDA pixeles, sin que la
// persona la pueda mover. El mapa y la bienvenida ocupan TODA la página; los botones y tarjetas van en la
// parte que se ve (entre las dos barras). Los estilos están en src/pantalla.css y usan estas medidas:
//   --corrida       lo que queda escondido arriba
//   --alto-visible  alto entre las dos barras (donde van los botones)
//   --resto         lo que sigue hacia abajo, detrás de la barra de Safari
//   --alto-pagina   todo junto

const CORRIDA = 70; // un poco más que la franja de la hora más alta de los iPhone (62)
const CLASE = 'pantalla-completa';

// Para probar en el computador (solo en desarrollo): http://localhost:5173/?iphone
// dibuja lo que se vería en un iPhone, contando la franja de la hora (62) y la barra de Safari (86).
const SIMULAR = import.meta.env.DEV && new URLSearchParams(window.location.search).has('iphone');
const BARRAS = SIMULAR ? { hora: 62, safari: 86 } : { hora: 0, safari: 0 };
const ES_IOS = SIMULAR || Boolean(window.CSS?.supports?.('-webkit-touch-callout', 'none'));

const raiz = document.documentElement;
let activa = false;
let corrida = 0;
let resto = 0;

// Lo que el mapa tiene escondido arriba y abajo: para centrar las rutas en la parte que se ve
export const margenesPantalla = () => ({ arriba: corrida, abajo: resto });

function medir(bajada) {
  const ventana = window.innerHeight;
  const visible = ventana - BARRAS.hora - BARRAS.safari;
  const { width, height } = window.screen;
  const acostado = window.innerWidth > ventana;
  const pantalla = SIMULAR ? ventana : Math.max(ventana, acostado ? Math.min(width, height) : Math.max(width, height));
  const total = pantalla + CORRIDA;
  corrida = bajada;
  resto = total - bajada - visible;
  raiz.style.setProperty('--corrida', `${corrida}px`);
  raiz.style.setProperty('--alto-visible', `${visible}px`);
  raiz.style.setProperty('--resto', `${resto}px`);
  raiz.style.setProperty('--alto-pagina', `${total}px`);
}

const META = CORRIDA - BARRAS.hora;
const escribiendo = () => /^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName || '');
const conZoom = () => (window.visualViewport?.scale || 1) > 1.01;

function bajar() {
  if (!activa || escribiendo() || conZoom()) return;
  if (Math.abs(window.scrollY - META) > 0.5) window.scrollTo(0, META);
}
// Con el teclado abierto o con zoom la ventana mide distinto: se espera a que vuelva a lo normal
function acomodar() {
  if (!activa || escribiendo() || conZoom()) return;
  medir(corrida);
  bajar();
}
// Si algún navegador no deja bajar la página, todo se queda arriba como antes (sin nada cortado)
function revisar() {
  if (!activa || escribiendo() || conZoom()) return;
  bajar();
  const logrado = window.scrollY > META - 2 ? CORRIDA : Math.max(0, Math.round(window.scrollY)) + BARRAS.hora;
  if (logrado !== corrida) medir(logrado);
}

// La página no se mueve con el dedo: solo lo que tiene su propio deslizado (tarjetas, filtros, fichas)
let inicio = null;
const alTocar = (e) => {
  inicio = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
};
function puedeDeslizar(desde, dx, dy) {
  const horizontal = Math.abs(dx) > Math.abs(dy);
  for (let el = desde; el && el !== document.body && el !== raiz; el = el.parentElement) {
    const estilo = getComputedStyle(el);
    if (!/auto|scroll/.test(horizontal ? estilo.overflowX : estilo.overflowY)) continue;
    const sobra = horizontal ? el.scrollWidth - el.clientWidth : el.scrollHeight - el.clientHeight;
    if (sobra < 1) continue;
    const pos = horizontal ? el.scrollLeft : el.scrollTop;
    const mover = horizontal ? -dx : -dy;
    if (mover > 0 ? pos < sobra - 0.5 : pos > 0.5) return true;
  }
  return false;
}
const alMover = (e) => {
  if (!activa || !inicio || e.touches.length !== 1 || !e.cancelable || e.defaultPrevented) return;
  const origen = e.target instanceof Element ? e.target : e.target?.parentElement;
  if (origen?.closest('input, textarea')) return;
  if (!puedeDeslizar(origen, e.touches[0].clientX - inicio.x, e.touches[0].clientY - inicio.y)) e.preventDefault();
};

// Se llama una sola vez, antes de dibujar la página
export function iniciarPantallaCompleta() {
  if (!ES_IOS) return;
  // En pantallas grandes (iPad, celular muy ancho acostado) va el diseño de computador, que no lo necesita
  const chica = window.matchMedia('(max-width: 899px)');
  const cambiar = () => {
    if (chica.matches === activa) return;
    activa = chica.matches;
    raiz.classList.toggle(CLASE, activa);
    if (activa) {
      medir(CORRIDA);
      bajar();
    } else {
      corrida = 0;
      resto = 0;
      window.scrollTo(0, 0);
    }
  };
  if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
  cambiar();
  chica.addEventListener('change', cambiar);

  // Safari a veces vuelve arriba mientras carga: se insiste un par de veces
  requestAnimationFrame(bajar);
  [120, 400, 1000].forEach((ms) => setTimeout(bajar, ms));
  setTimeout(revisar, 1600);
  window.addEventListener('load', bajar);
  window.addEventListener('pageshow', acomodar);
  window.addEventListener('resize', acomodar);
  window.addEventListener('orientationchange', () => setTimeout(acomodar, 350));
  window.addEventListener('focusout', () => setTimeout(acomodar, 250)); // al cerrar el teclado
  document.addEventListener('visibilitychange', () => !document.hidden && acomodar());

  let espera = 0;
  window.addEventListener(
    'scroll',
    () => {
      clearTimeout(espera);
      espera = setTimeout(bajar, 90);
    },
    { passive: true }
  );
  document.addEventListener('touchstart', alTocar, { passive: true });
  document.addEventListener('touchmove', alMover, { passive: false });
}
