import { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { HOTEL, LUGARES } from '../data/lugares.js';
import { iconoSvg } from './Icono.jsx';
import { pedirUbicacion, alCambiarUbicacion, ubicacionActual } from '../utils/helpers.js';
import { margenesPantalla } from '../utils/pantalla.js';
import { renderToStaticMarkup } from 'react-dom/server';
import { ArteLugar } from './Ilustraciones.jsx';

// Mapa base gratuito (el mismo proveedor que ya usan). Lo recoloreamos al cargar.
const ESTILO = 'https://tiles.openfreemap.org/styles/positron';
// Mapa de respaldo (también gratis y sin cuenta) por si el principal no responde
const ESTILO_RESPALDO = 'https://tiles.versatiles.org/assets/styles/colorful/style.json';

// Inclinación del mapa (grados) al tocar el botón del ojito: 0 = visto desde arriba; 50 = en perspectiva, "acostado".
// Al entrar se ve desde arriba.
const INCLINACION = 50;

// Estilos del mapa. Para cambiar de estilo, cambia la letra de ESTILO_MAPA ('A', 'B' o 'G').
const ESTILO_MAPA = 'G';

const ESTILOS = {
  // A — Crema y salvia: elegante y sobrio
  A: {
    fondo: '#F3EEE3', agua: '#A9C4CF', rio: '#98B7C4', verde: '#CCD5BC', bosque: '#BCC8A8',
    urbano: '#EAE3D4', edificio: '#DED5C2', via: '#FFFFFF', borde: '#DCD2BF',
    viaPrincipal: '#FCF7EC', bordePrincipal: '#C7B796', limite: '#C9BDA6',
    texto: '#3B3832', textoAgua: '#5F7F8C', halo: '#F2F5F2',
    sombra: '#7E6E58', luz: '#FFFDF7', acento: '#8F7F66', relieve: 0.32,
  },
  // B — Atardecer suave: arena dorada, verde oliva, ríos verde azulado y vías crema
  B: {
    fondo: '#F2E6CC', agua: '#93BFBA', rio: '#82B1AC', verde: '#CFCB9F', bosque: '#BDBC8C',
    urbano: '#EBDDC1', edificio: '#E0CDAA', via: '#FFF9EC', borde: '#DAC69C',
    viaPrincipal: '#FFF3DA', bordePrincipal: '#C9A468', limite: '#CDB385',
    texto: '#4A3A28', textoAgua: '#4C7B77', halo: '#F8EFDC',
    sombra: '#7A5A3A', luz: '#FFF7E8', acento: '#8E6C47', relieve: 0.38,
  },
  // G — Como Google Maps (relieve): verde claro, ríos azul cielo, ciudad gris, vías principales gris azulado
  G: {
    fondo: '#D4EACD', agua: '#A9D0F5', rio: '#8EC2F0', verde: '#C6E3BD', bosque: '#BBDDB1',
    urbano: '#E3E5E8', edificio: '#D6D9DE', via: '#BFC5CC', borde: '#AEB4BC',
    viaPrincipal: '#9AA4B2', bordePrincipal: '#8893A2', limite: '#B5BBC3',
    texto: '#3C4043', textoAgua: '#3D78B4', halo: '#FFFFFF',
    sombra: '#5D7A5B', luz: '#FFFFFF', acento: '#6C8A69', relieve: 0, // sin relieve de montañas
  },
};
const COLORES = ESTILOS[ESTILO_MAPA];

// Color de las barras del navegador del celular (hora arriba y barra de Safari abajo).
// Safari las pinta con el fondo de la página: se pone el mismo color del mapa para que el mapa
// se sienta completo de borde a borde (la bienvenida sigue con su verde oscuro).
export const COLOR_FONDO_MAPA = COLORES.fondo;
export function pintarBarrasNavegador(color = COLOR_FONDO_MAPA) {
  document.documentElement.style.background = color;
  document.body.style.background = color;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', color);
}

// Relieve de la cordillera (modelo de elevación gratuito, sin cuenta)
const RELIEVE = {
  type: 'raster-dem',
  tiles: ['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'],
  encoding: 'terrarium',
  tileSize: 256,
  maxzoom: 14,
  attribution: 'Relieve: Mapzen / AWS Terrain Tiles',
};

function pintarLlanero(mapa) {
  const capas = mapa.getStyle()?.layers || [];
  let primeraLinea = null;
  for (const capa of capas) {
    const id = capa.id.toLowerCase();
    const pintar = (prop, valor) => {
      try {
        mapa.setPaintProperty(capa.id, prop, valor);
      } catch {
        /* esa capa no tiene esa propiedad */
      }
    };
    if (capa.type === 'background') pintar('background-color', COLORES.fondo);
    else if (capa.type === 'fill') {
      if (/water|ocean|lake|river/.test(id)) pintar('fill-color', COLORES.agua);
      else if (/wood|forest/.test(id)) pintar('fill-color', COLORES.bosque);
      else if (/park|grass|landcover|scrub|farm|meadow|wetland|nature/.test(id)) pintar('fill-color', COLORES.verde);
      else if (/building/.test(id)) pintar('fill-color', COLORES.edificio);
      else if (/residential|landuse|urban|industrial|commercial/.test(id)) pintar('fill-color', COLORES.urbano);
    } else if (capa.type === 'line') {
      if (!primeraLinea && !/water|river|stream|canal/.test(id)) primeraLinea = capa.id;
      const principal = /motorway|trunk|primary|major/.test(id);
      if (/water|river|stream|canal/.test(id)) pintar('line-color', COLORES.rio);
      else if (/casing|outline/.test(id)) pintar('line-color', principal ? COLORES.bordePrincipal : COLORES.borde);
      else if (/road|highway|street|motorway|trunk|primary|secondary|tertiary|minor|bridge|tunnel|path|track/.test(id))
        pintar('line-color', principal ? COLORES.viaPrincipal : COLORES.via);
      else if (/boundary|admin/.test(id)) pintar('line-color', COLORES.limite);
    } else if (capa.type === 'symbol') {
      if (/poi/.test(id)) {
        try {
          mapa.setLayoutProperty(capa.id, 'visibility', 'none');
        } catch {
          /* nada */
        }
        continue;
      }
      const agua = /water|ocean|lake|river/.test(id);
      pintar('text-color', agua ? COLORES.textoAgua : COLORES.texto);
      pintar('text-halo-color', COLORES.halo);
      pintar('text-halo-width', 1.4);
    }
  }

  // Relieve suave en tonos tierra, debajo de las vías y los nombres (solo si el estilo lo usa)
  if (!COLORES.relieve) return;
  try {
    if (!mapa.getSource('relieve')) mapa.addSource('relieve', RELIEVE);
    if (!mapa.getLayer('relieve')) {
      mapa.addLayer(
        {
          id: 'relieve',
          type: 'hillshade',
          source: 'relieve',
          paint: {
            'hillshade-exaggeration': COLORES.relieve,
            'hillshade-shadow-color': COLORES.sombra,
            'hillshade-highlight-color': COLORES.luz,
            'hillshade-accent-color': COLORES.acento,
            'hillshade-illumination-direction': 315,
          },
        },
        primeraLinea || undefined
      );
    }
  } catch {
    /* si el relieve no carga, el mapa sigue funcionando sin él */
  }
}

// Flamenco de Findea en el pin del punto de partida (está en /public/marca)
const FOTO_HOTEL = '/marca/pin-findea.jpg';
// Poner en true para volver a mostrar el pin del flamenco de Findea en el mapa
const MOSTRAR_PIN_FINDEA = false;

// Ruta animada: trazos que "caminan" hacia el destino
const PASOS_RUTA = [
  [0, 2, 1.5], [0.25, 2, 1.25], [0.5, 2, 1], [0.75, 2, 0.75], [1, 2, 0.5], [1.25, 2, 0.25], [1.5, 2, 0],
  [0, 0.25, 1.5, 1.75], [0, 0.5, 1.5, 1.5], [0, 0.75, 1.5, 1.25], [0, 1, 1.5, 1], [0, 1.25, 1.5, 0.75], [0, 1.5, 1.5, 0.5], [0, 1.75, 1.5, 0.25],
];

function crearPinHotel(alClic) {
  const el = document.createElement('button');
  el.type = 'button';
  el.className = 'pin-hotel pin-hotel--boton';
  el.setAttribute('aria-label', `${HOTEL.nombre}: fincas y quintas`);
  el.addEventListener('click', (e) => {
    e.stopPropagation();
    alClic?.('hotel');
  });
  el.innerHTML = `
    <span class="pin-hotel__pulso"></span>
    <span class="pin-hotel__pulso pin-hotel__pulso--2"></span>
    <span class="pin-hotel__circulo"><img src="${encodeURI(FOTO_HOTEL)}" alt="${HOTEL.nombre}" /></span>
    <span class="pin-hotel__insignia">${iconoSvg('casa', { size: 16, color: '#FFFFFF', grosor: 2.2 })}</span>
    <span class="pin-hotel__etiqueta"><strong>${HOTEL.nombre.toUpperCase()}</strong><em>${HOTEL.subtitulo}</em></span>`;
  return el;
}

function crearPinLugar(lugar, alClic) {
  const el = document.createElement('button');
  el.type = 'button';
  el.setAttribute('aria-label', lugar.nombre);
  // En el mapa solo va el nombre (la frase se ve al abrir el lugar)
  const etiqueta = `<span class="pin-hotel__etiqueta"><strong>${lugar.nombre.toUpperCase()}</strong></span>`;
  if (lugar.destacado) {
    // Lugar estrella: bolita grande con foto (o la ilustración) y bolita verde con el ícono
    const contenido = lugar.fotoPin
      ? `<img src="${encodeURI(lugar.fotoPin)}" alt="" />`
      : renderToStaticMarkup(<ArteLugar tipo={lugar.arte} alt="" className="pin-foto__arte" />);
    el.className = 'pin-hotel pin-foto';
    el.innerHTML = `
    <span class="pin-hotel__circulo">${contenido}</span>
    <span class="pin-hotel__insignia">${iconoSvg(lugar.icono, { size: 16, color: '#FFFFFF', grosor: 2.2 })}</span>
    ${etiqueta}`;
  } else {
    // Los demás: pin pequeño, solo con el ícono
    el.className = 'pin-hotel pin-foto pin-chico';
    el.innerHTML = `
    <span class="pin-hotel__circulo">${iconoSvg(lugar.icono, { size: 15, color: '#FFFFFF', grosor: 2.2 })}</span>
    ${etiqueta}`;
  }
  el.addEventListener('click', (e) => {
    e.stopPropagation();
    alClic(lugar.id);
  });
  return el;
}

// ─── Agrupar pines cercanos ───
// Cuando el mapa está alejado, los pines pequeños que quedan muy juntos se unen en una
// bolita con el número de lugares. Al tocarla, el mapa se acerca y se separan.
// Los lugares estrella, el hotel y el lugar seleccionado nunca se agrupan.
const DISTANCIA_GRUPO = 46; // px en pantalla
const ZOOM_SIN_GRUPOS = 15; // desde este zoom ya no se agrupa

function crearPinGrupo(cantidad, alClic) {
  const el = document.createElement('button');
  el.type = 'button';
  el.className = 'pin-grupo';
  el.setAttribute('aria-label', `${cantidad} lugares: acercar`);
  el.innerHTML = `<span class="pin-grupo__circulo">${cantidad}</span>`;
  el.addEventListener('click', (e) => {
    e.stopPropagation();
    alClic();
  });
  return el;
}

function limitesDe(puntos) {
  return puntos.reduce((b, p) => b.extend(p), new maplibregl.LngLatBounds(puntos[0], puntos[0]));
}

// Si la pantalla es baja (celular con barras del navegador), reduce el margen
// para que siempre quede espacio para el mapa y el encuadre no falle.
// En iPhone el mapa sigue por detrás de las barras de Safari: ese pedazo también cuenta como margen.
function paddingSeguro(m, p) {
  const { clientWidth: ancho, clientHeight } = m.getContainer();
  const oculto = margenesPantalla();
  const alto = clientHeight - oculto.arriba - oculto.abajo;
  const r = { ...p };
  const libreV = Math.max(alto - 90, 0);
  if (r.top + r.bottom > libreV) {
    const f = libreV / (r.top + r.bottom);
    r.top = Math.floor(r.top * f);
    r.bottom = Math.floor(r.bottom * f);
  }
  const libreH = Math.max(ancho - 90, 0);
  if (r.left + r.right > libreH) {
    const f = libreH / (r.left + r.right);
    r.left = Math.floor(r.left * f);
    r.right = Math.floor(r.right * f);
  }
  r.top += oculto.arriba;
  r.bottom += oculto.abajo;
  return r;
}
// Corrimiento para que un punto quede en el centro de la parte del mapa que se ve
const alCentroVisible = () => {
  const { arriba, abajo } = margenesPantalla();
  return [0, (arriba - abajo) / 2];
};

// El nombre va siempre a la derecha del pin (como el del hotel).
// Si choca con el nombre de otro pin, se corre un poco hacia arriba o hacia abajo
// para que los dos se lean. Orden: lugar seleccionado, luego el hotel, luego el resto.
const CIRCULO = '.pin-hotel__circulo, .pin-grupo__circulo';
const choca = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;

function acomodarEtiquetas(elementos, fijos = 0) {
  // fijos: cuántos de los primeros elementos (seleccionado, hotel) muestran su nombre siempre.
  // A los demás se les corre un poco el nombre si choca; si aun así choca, se esconde
  // (como en Google Maps) y aparece al acercar el mapa.
  const alto = document.documentElement.clientHeight;
  const circulos = elementos.map((el) => el.querySelector(CIRCULO)?.getBoundingClientRect()).filter(Boolean);
  const aceptadas = [];
  elementos.forEach((el, i) => {
    const etiqueta = el.querySelector('.pin-hotel__etiqueta');
    if (!etiqueta) return;
    etiqueta.classList.remove('etiqueta-oculta');
    etiqueta.classList.add('lado-der');
    etiqueta.style.setProperty('--dy', '0px');
    const base = etiqueta.getBoundingClientRect();
    const propio = el.querySelector('.pin-hotel__circulo')?.getBoundingClientRect();
    const mover = (dy) => ({ left: base.left, right: base.right, top: base.top + dy, bottom: base.bottom + dy });
    const tapa = (r) => aceptadas.find((o) => choca(r, o)) || circulos.find((c) => c !== propio && propio && c.left !== propio.left && choca(r, c));
    let dy = 0;
    for (let intento = 0; intento < 2; intento++) {
      const r = mover(dy);
      const otra = tapa(r);
      if (!otra) break;
      const abajo = otra.bottom + 4 - r.top;
      const arriba = otra.top - 4 - r.bottom;
      const puedeArriba = base.top + dy + arriba > 60;
      dy += Math.abs(arriba) < abajo && puedeArriba ? arriba : abajo;
      if (base.bottom + dy > alto - 10) break;
    }
    const final = mover(dy);
    if (i >= fijos && tapa(final)) {
      etiqueta.style.setProperty('--dy', '0px');
      etiqueta.classList.add('etiqueta-oculta');
      return;
    }
    etiqueta.style.setProperty('--dy', `${dy}px`);
    aceptadas.push(final);
  });
}

export default function Mapa({ lugares, seleccionado, onSeleccionar, ruta, padding, mapaRef }) {
  const contenedor = useRef(null);
  const mapa = useRef(null);
  const marcadores = useRef(new Map());
  const pinHotelRef = useRef(null);
  const grupos = useRef(new Map()); // bolitas de pines agrupados
  const paddingRef = useRef(padding);
  const seleccionadoRef = useRef(seleccionado);
  seleccionadoRef.current = seleccionado;
  paddingRef.current = padding;
  const seleccionRef = useRef(seleccionado);
  seleccionRef.current = seleccionado;
  const acomodar = useRef(() => {});
  const alClic = useRef(onSeleccionar);
  const [listo, setListo] = useState(false);
  alClic.current = onSeleccionar;

  // Crear el mapa una sola vez
  useEffect(() => {
    const m = new maplibregl.Map({
      container: contenedor.current,
      style: ESTILO,
      // Vista inicial: el hotel y todos los lugares
      center: HOTEL.coords,
      zoom: 11,
      maxPitch: 70,
      attributionControl: false,
      dragRotate: false,
      pitchWithRotate: false,
    });
    m.touchZoomRotate.disableRotation();
    // Encuadre inicial: un poco alejado, para hacer el vuelo de entrada cuando se va la bienvenida
    const todos = limitesDe([HOTEL.coords, ...LUGARES.map((l) => l.coords)]);
    let entro = false;
    const vistaLejana = () => {
      m.fitBounds(todos, { padding: paddingSeguro(m, paddingRef.current), duration: 0 });
      m.jumpTo({ zoom: m.getZoom() - 2.4, center: HOTEL.coords });
    };
    vistaLejana();
    const vueloEntrada = () => {
      if (entro) return;
      entro = true;
      contenedor.current?.classList.add('mapa--entrada');
      m.fitBounds(todos, { padding: paddingSeguro(m, paddingRef.current), duration: 2600, curve: 1.5, essential: true });
    };
    window.addEventListener('findea:bienvenida-fin', vueloEntrada);
    if (window.__findeaBienvenidaFin) setTimeout(vueloEntrada, 300); // la bienvenida se fue antes de que el mapa cargara
    m.addControl(new maplibregl.AttributionControl({ compact: true }), 'bottom-right');

    // Si el mapa principal falla o tarda demasiado, se usa el de respaldo
    let respaldo = false;
    let cargado = false;
    const usarRespaldo = () => {
      if (respaldo || cargado) return;
      respaldo = true;
      m.setStyle(ESTILO_RESPALDO);
    };
    m.on('error', () => usarRespaldo());
    const espera = setTimeout(usarRespaldo, 7000);

    m.on('load', () => {
      cargado = true;
      clearTimeout(espera);
      pintarLlanero(m);
      if (!entro) vistaLejana();
      m.addSource('ruta', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
      m.addLayer({
        id: 'ruta-sombra',
        type: 'line',
        source: 'ruta',
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': 'rgba(40, 30, 20, 0.18)',
          'line-width': ['interpolate', ['linear'], ['zoom'], 9, 5, 15, 9],
          'line-blur': 3,
          'line-translate': [0, 1.5],
        },
      });
      // Caminito: línea blanca fina con trazos cortos encima
      m.addLayer({
        id: 'ruta-halo',
        type: 'line',
        source: 'ruta',
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: { 'line-color': '#FFFFFF', 'line-width': ['interpolate', ['linear'], ['zoom'], 9, 5, 15, 9] },
      });
      m.addLayer({
        id: 'ruta',
        type: 'line',
        source: 'ruta',
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': '#1F8A8A',
          'line-width': ['interpolate', ['linear'], ['zoom'], 9, 2.4, 15, 4.2],
          'line-dasharray': PASOS_RUTA[0],
        },
      });
      setListo(true);
    });

    // Pin de Findea en el punto de partida: apagado (MOSTRAR_PIN_FINDEA). Las rutas siguen saliendo de ahí.
    const pinHotel = MOSTRAR_PIN_FINDEA ? crearPinHotel((id) => alClic.current?.(id)) : null;
    if (pinHotel) {
      new maplibregl.Marker({ element: pinHotel, anchor: 'center' }).setLngLat(HOTEL.coords).addTo(m);
      pinHotel.style.zIndex = '6';
    }
    pinHotelRef.current = pinHotel;

    // Une en una bolita los pines pequeños que quedan encima unos de otros
    const agrupar = () => {
      const sel = seleccionRef.current;
      const nuevos = new Map();
      const items = [];
      for (const [id, mk] of marcadores.current) {
        const el = mk.getElement();
        el.style.display = '';
        if (id === sel || !el.classList.contains('pin-chico')) continue;
        items.push({ id, mk, p: m.project(mk.getLngLat()) });
      }
      if (m.getZoom() < ZOOM_SIN_GRUPOS) {
        const usados = new Set();
        for (const a of items) {
          if (usados.has(a.id)) continue;
          usados.add(a.id);
          const grupo = [a];
          for (let k = 0; k < grupo.length; k++) {
            for (const b of items) {
              if (!usados.has(b.id) && Math.hypot(grupo[k].p.x - b.p.x, grupo[k].p.y - b.p.y) < DISTANCIA_GRUPO) {
                usados.add(b.id);
                grupo.push(b);
              }
            }
          }
          if (grupo.length < 2) continue;
          grupo.forEach((g) => (g.mk.getElement().style.display = 'none'));
          const clave = grupo.map((g) => g.id).sort().join('|');
          const coords = grupo.map((g) => g.mk.getLngLat().toArray());
          let mk = grupos.current.get(clave);
          if (!mk) {
            const el = crearPinGrupo(grupo.length, () =>
              m.fitBounds(limitesDe(coords), {
                padding: paddingSeguro(m, paddingRef.current),
                maxZoom: Math.min(16, m.getZoom() + 2.5), // acerca lo justo para separarlos
                duration: cargado ? 700 : 0,
              })
            );
            const centro = coords.reduce((c, p) => [c[0] + p[0] / coords.length, c[1] + p[1] / coords.length], [0, 0]);
            mk = new maplibregl.Marker({ element: el, anchor: 'center' }).setLngLat(centro).addTo(m);
          }
          nuevos.set(clave, mk);
        }
      }
      for (const [clave, mk] of grupos.current) if (!nuevos.has(clave)) mk.remove();
      grupos.current = nuevos;
    };

    // Reacomodar los nombres cada vez que el mapa se mueve o hace zoom
    let pendiente = false;
    let vivo = true;
    acomodar.current = () => {
      if (pendiente) return;
      pendiente = true;
      requestAnimationFrame(() => {
        pendiente = false;
        if (!vivo) return; // este mapa ya se cerró
        agrupar();
        const sel = seleccionRef.current;
        const lista = [];
        const marc = marcadores.current;
        if (sel && marc.get(sel)) lista.push(marc.get(sel).getElement());
        if (pinHotel) lista.push(pinHotel);
        const fijos = lista.length;
        // primero los lugares estrella, luego las bolitas agrupadas y los pines pequeños
        const otros = [...marc]
          .filter(([id]) => id !== sel)
          .map(([, mk]) => mk.getElement())
          .filter((el) => el.style.display !== 'none');
        otros.sort((a, b) => Number(a.classList.contains('pin-chico')) - Number(b.classList.contains('pin-chico')));
        const estrellas = otros.filter((el) => !el.classList.contains('pin-chico'));
        const chicos = otros.filter((el) => el.classList.contains('pin-chico'));
        lista.push(...estrellas, ...[...grupos.current.values()].map((mk) => mk.getElement()), ...chicos);
        acomodarEtiquetas(lista, fijos);
      });
    };
    m.on('move', () => acomodar.current());
    m.on('resize', () => acomodar.current());
    m.on('click', () => alClic.current?.(null));
    // Avisa al botón del ojito si el mapa quedó inclinado o desde arriba
    m.on('pitchend', () =>
      window.dispatchEvent(new CustomEvent('findea:perspectiva', { detail: m.getPitch() > 5 }))
    );

    mapa.current = m;
    // La primera vez que llega la ubicación, el mapa va hasta donde está la persona (si no está viendo un lugar)
    const dejarDeSeguir = seguirUbicacion(m, () => (seleccionadoRef.current ? null : paddingSeguro(m, paddingRef.current)));
    if (mapaRef) mapaRef.current = m;
    // Trazos de la ruta caminando
    let paso = -1;
    let cuadro = 0;
    const caminar = (t) => {
      cuadro = requestAnimationFrame(caminar);
      if (!m.getLayer('ruta')) return;
      const nuevo = Math.floor(t / 55) % PASOS_RUTA.length;
      if (nuevo === paso) return;
      paso = nuevo;
      m.setPaintProperty('ruta', 'line-dasharray', PASOS_RUTA[paso]);
    };
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) cuadro = requestAnimationFrame(caminar);

    return () => {
      vivo = false;
      cancelAnimationFrame(cuadro);
      window.removeEventListener('findea:bienvenida-fin', vueloEntrada);
      clearTimeout(espera);
      dejarDeSeguir();
      m.remove();
      marcadores.current.clear();
      grupos.current.clear();
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Pines de los lugares visibles según la categoría
  useEffect(() => {
    const m = mapa.current;
    if (!m) return;
    const visibles = new Set(lugares.map((l) => l.id));
    for (const [id, marcador] of marcadores.current) {
      if (!visibles.has(id)) {
        marcador.remove();
        marcadores.current.delete(id);
      }
    }
    let orden = 0;
    for (const lugar of lugares) {
      if (marcadores.current.has(lugar.id)) continue;
      const el = crearPinLugar(lugar, (id) => alClic.current?.(id));
      el.style.setProperty('--retraso', `${300 + orden++ * 90}ms`); // caen uno tras otro
      const marcador = new maplibregl.Marker({ element: el, anchor: 'center' }).setLngLat(lugar.coords).addTo(m);
      marcadores.current.set(lugar.id, marcador);
    }
    acomodar.current();
  }, [lugares]);

  // Resaltar el pin seleccionado
  useEffect(() => {
    for (const [id, marcador] of marcadores.current) {
      const el = marcador.getElement();
      const activo = id === seleccionado;
      el.classList.toggle('pin--activo', activo);
      el.style.zIndex = activo ? '7' : '';
    }
    acomodar.current();
  }, [seleccionado, lugares]);

  // Dibujar la ruta
  useEffect(() => {
    const m = mapa.current;
    if (!m || !listo) return;
    const fuente = m.getSource('ruta');
    if (!fuente) return;
    if (!ruta) {
      fuente.setData({ type: 'FeatureCollection', features: [] });
      return;
    }
    // La ruta se dibuja de a poquitos, del origen al destino
    const puntos = ruta.geometry.coordinates;
    const reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducido || puntos.length < 3) {
      fuente.setData({ type: 'Feature', properties: {}, geometry: ruta.geometry });
      return;
    }
    let cuadro = 0;
    const inicio = performance.now();
    const DURA = 1100;
    const dibujar = (t) => {
      const avance = Math.min(1, Math.max(0, (t - inicio) / DURA));
      const suave = 1 - Math.pow(1 - avance, 3);
      const n = Math.max(2, Math.ceil(puntos.length * suave));
      fuente.setData({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: puntos.slice(0, n) } });
      if (avance < 1) cuadro = requestAnimationFrame(dibujar);
    };
    cuadro = requestAnimationFrame(dibujar);
    return () => cancelAnimationFrame(cuadro);
  }, [ruta, listo]);

  // Encuadrar hotel + lugar seleccionado
  useEffect(() => {
    const m = mapa.current;
    if (!m || !seleccionado) return;
    const lugar = lugares.find((l) => l.id === seleccionado);
    if (!lugar) return;
    const puntos = ruta?.geometry?.coordinates?.length ? [lugar.coords, ...ruta.geometry.coordinates] : [HOTEL.coords, lugar.coords];
    m.fitBounds(limitesDe(puntos), { padding: paddingSeguro(m, padding), maxZoom: 14, duration: 900 });
  }, [seleccionado, ruta, padding]); // eslint-disable-line react-hooks/exhaustive-deps

  return <div ref={contenedor} className="mapa" />;
}

// Controles que usan el mapa desde fuera
// Botón del ojito: cambia entre ver el mapa desde arriba y verlo inclinado (en perspectiva)
export function cambiarPerspectiva(m) {
  if (!m) return;
  m.easeTo({ pitch: m.getPitch() > 5 ? 0 : INCLINACION, duration: 900 });
}
export function irAlHotel(m) {
  m?.flyTo({ center: HOTEL.coords, zoom: 13, offset: alCentroVisible(), duration: 900 });
}

let marcadorUsuario = null;
function ponerMarcadorUsuario(m, p) {
  if (!m || !p) return;
  if (!marcadorUsuario) {
    // Punto de "estás aquí" con su etiqueta encima
    const el = document.createElement('div');
    el.className = 'pin-usuario-marca';
    el.innerHTML = '<span class="pin-usuario__etiqueta">Estás aquí</span><span class="pin-usuario"></span>';
    marcadorUsuario = new maplibregl.Marker({ element: el });
  }
  marcadorUsuario.setLngLat(p).addTo(m);
}
// Lleva el mapa hasta la persona: si está cerca de Villavicencio la acerca a su punto;
// si está lejos (otra ciudad), muestra su punto y Villavicencio juntos.
function encuadrarUsuario(m, p, padding) {
  const [lng, lat] = p;
  const [hlng, hlat] = HOTEL.coords;
  const km = Math.hypot((lng - hlng) * 111 * Math.cos((lat * Math.PI) / 180), (lat - hlat) * 111);
  if (km > 600) return; // muy lejos (otro país): no se mueve el mapa del Llano
  // Con offset y no con padding: el padding se le queda pegado al mapa y después no puede encuadrar las rutas
  const offset = [(padding.left - padding.right) / 2, (padding.top - padding.bottom) / 2];
  if (km < 25) m.easeTo({ center: p, zoom: 13.5, offset, duration: 1200 });
  else m.fitBounds(limitesDe([p, HOTEL.coords]), { padding, maxZoom: 12, duration: 1400 });
}
// Muestra el punto azul de "estás aquí" cada vez que se conoce la ubicación.
// La primera vez que llega, lleva el mapa hasta ahí (alEncuadrar da el margen, o null para no moverlo).
let yaEncuadrado = false;
export function seguirUbicacion(m, alEncuadrar) {
  const mostrar = (p) => {
    ponerMarcadorUsuario(m, p);
    if (!p || yaEncuadrado) return;
    yaEncuadrado = true;
    const padding = alEncuadrar?.();
    if (padding) encuadrarUsuario(m, p, padding);
  };
  mostrar(ubicacionActual());
  return alCambiarUbicacion(mostrar);
}
// Botón "Mi ubicación": pide la ubicación y lleva el mapa hasta ahí
export async function irAMiUbicacion(m) {
  const p = await pedirUbicacion();
  // Si no se pudo, vuelve a mostrar el aviso con los pasos para activarla
  if (!p) window.dispatchEvent(new Event('findea:ayuda-ubicacion'));
  if (!m || !p) return;
  ponerMarcadorUsuario(m, p);
  m.flyTo({ center: p, zoom: 14, offset: alCentroVisible(), duration: 900 });
}
