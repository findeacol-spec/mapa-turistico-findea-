import SunCalc from 'suncalc';
import { HOTEL } from '../data/lugares.js';

// Hora del atardecer de hoy en Villavicencio, ej. "5:47 p. m."
export function horaAtardecer(fecha = new Date()) {
  const [lng, lat] = HOTEL.coords;
  const { sunset } = SunCalc.getTimes(fecha, lat, lng);
  return sunset.toLocaleTimeString('es-CO', {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'America/Bogota',
  });
}

export const formatoKm = (km) =>
  km == null ? '' : `${km.toLocaleString('es-CO', { maximumFractionDigits: 1 })} km`;

export const formatoMin = (min) => (min == null ? '' : `${Math.round(min)} min`);

export function distanciaTexto(lugar, ruta) {
  const km = lugar.km ?? ruta?.km;
  const min = lugar.min ?? ruta?.min;
  if (km == null && min == null) return 'Calculando…';
  return [formatoKm(km), formatoMin(min)].filter(Boolean).join(' · ');
}

// Sin "origin": Google Maps arranca la ruta desde donde esté la persona (su ubicación actual)
export const linkGoogleMaps = ([lng, lat]) =>
  `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&travelmode=driving`;

export const linkWaze = ([lng, lat]) => `https://waze.com/ul?ll=${lat},${lng}&navigate=yes`;

export const linkWhatsapp = (mensaje) =>
  `https://wa.me/${HOTEL.whatsapp}?text=${encodeURIComponent(mensaje)}`;

// Ruta real por carretera usando el servidor público de OSRM.
// Si falla, devuelve una línea recta para que el mapa siga funcionando.
const cacheRutas = new Map();
// origen: desde dónde sale la ruta (por defecto el punto de partida de Findea)
export async function obtenerRuta(destino, origen = HOTEL.coords) {
  const clave = `${origen.map((n) => n.toFixed(4)).join(',')}>${destino.join(',')}`;
  if (cacheRutas.has(clave)) return cacheRutas.get(clave);
  const [olng, olat] = origen;
  const [dlng, dlat] = destino;
  const recta = { geometry: { type: 'LineString', coordinates: [origen, destino] }, km: null, min: null };
  try {
    const url = `https://router.project-osrm.org/route/v1/driving/${olng},${olat};${dlng},${dlat}?overview=full&geometries=geojson`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('OSRM');
    const json = await res.json();
    const r = json.routes?.[0];
    if (!r) throw new Error('Sin ruta');
    const ruta = { geometry: r.geometry, km: r.distance / 1000, min: r.duration / 60 };
    cacheRutas.set(clave, ruta);
    return ruta;
  } catch {
    return recta;
  }
}

// Lugares guardados (favoritos) en el navegador del turista
export function leerGuardados() {
  try {
    return JSON.parse(localStorage.getItem('guardados') || '[]');
  } catch {
    return [];
  }
}
export function escribirGuardados(ids) {
  try {
    localStorage.setItem('guardados', JSON.stringify(ids));
  } catch {
    /* sin almacenamiento disponible */
  }
}

// ─── Ubicación del turista (compartida por toda la página) ───
// Texto de desde dónde se miden las distancias: "tu ubicación" o "el centro"
export const textoOrigen = () => (miUbicacion ? 'tu ubicación' : HOTEL.referencia);
let miUbicacion = null;
// Estado: 'pendiente' | 'buscando' | 'ok' | 'denegada' (no dio permiso) | 'no-disponible' (sin señal/GPS) | 'sin-soporte'
let estadoUbicacion = 'pendiente';
let vigilando = null;
const escuchas = new Set();
const escuchasEstado = new Set();
export const ubicacionActual = () => miUbicacion;
export const estadoDeUbicacion = () => estadoUbicacion;
export function alCambiarUbicacion(cb) {
  escuchas.add(cb);
  return () => escuchas.delete(cb);
}
export function alCambiarEstadoUbicacion(cb) {
  escuchasEstado.add(cb);
  return () => escuchasEstado.delete(cb);
}
function cambiarEstado(estado) {
  if (estado === estadoUbicacion) return;
  estadoUbicacion = estado;
  escuchasEstado.forEach((cb) => cb(estado));
}
// Distancia en metros entre dos puntos [lng, lat]
function metrosEntre([lng1, lat1], [lng2, lat2]) {
  const r = Math.PI / 180;
  const a =
    Math.sin(((lat2 - lat1) * r) / 2) ** 2 +
    Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin(((lng2 - lng1) * r) / 2) ** 2;
  return 2 * 6371000 * Math.asin(Math.sqrt(a));
}
function guardarPosicion({ coords }) {
  const p = [coords.longitude, coords.latitude];
  cambiarEstado('ok');
  guardarRespuestaUbicacion('si');
  // Solo avisa la primera vez o si la persona se movió más de 150 m (así no se recalculan las rutas a cada rato)
  if (miUbicacion && metrosEntre(miUbicacion, p) < 150) return;
  miUbicacion = p;
  escuchas.forEach((cb) => cb(p));
}
function errorPosicion(err) {
  if (err?.code === 1) {
    cambiarEstado('denegada');
    if (vigilando !== null) navigator.geolocation.clearWatch(vigilando);
    vigilando = null;
  } else if (!miUbicacion) cambiarEstado('no-disponible');
}
// Sigue la ubicación mientras la página esté abierta: el GPS se va afinando y la persona se mueve
function vigilar() {
  if (vigilando !== null || !navigator.geolocation) return;
  vigilando = navigator.geolocation.watchPosition(guardarPosicion, errorPosicion, {
    enableHighAccuracy: true,
    maximumAge: 15000,
    timeout: 30000,
  });
}
// Pide la ubicación al celular (la primera vez el navegador pregunta si la puede usar).
// Primero una ubicación rápida (wifi y antenas) y después sigue con el GPS, que es más preciso.
export function pedirUbicacion() {
  return new Promise((resolve) => {
    if (!navigator.geolocation) {
      cambiarEstado('sin-soporte');
      return resolve(null);
    }
    if (estadoUbicacion !== 'ok') cambiarEstado('buscando');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        guardarPosicion(pos);
        vigilar();
        resolve(miUbicacion);
      },
      (err) => {
        errorPosicion(err);
        if (err?.code !== 1) vigilar(); // si fue demora o falta de señal, sigue intentando con el GPS
        resolve(miUbicacion);
      },
      { enableHighAccuracy: false, timeout: 12000, maximumAge: 300000 }
    );
  });
}
// Recuerda en este celular qué respondió la persona a "Activar ubicación": 'si' o 'no'.
// Así la ventana sale una sola vez y no cada vez que entra.
// (v2: la ventana vuelve a salir una vez para quienes respondieron en las pruebas)
const CLAVE_UBICACION = 'findea-ubicacion-v2';
export function respuestaUbicacion() {
  try {
    return localStorage.getItem(CLAVE_UBICACION);
  } catch {
    return null;
  }
}
export function guardarRespuestaUbicacion(valor) {
  try {
    localStorage.setItem(CLAVE_UBICACION, valor);
  } catch {
    /* sin almacenamiento disponible */
  }
}
// Si la persona ya dio permiso antes, toma la ubicación sin volver a preguntar.
// Si lo activa después desde los ajustes, la toma apenas el navegador avise.
export async function ubicacionSiYaHayPermiso() {
  try {
    const estado = await navigator.permissions?.query({ name: 'geolocation' });
    if (estado) {
      estado.onchange = () => {
        if (estado.state === 'granted') pedirUbicacion();
        else if (estado.state === 'denied') cambiarEstado('denegada');
      };
      if (estado.state === 'granted') return pedirUbicacion();
      if (estado.state === 'denied') cambiarEstado('denegada');
    }
  } catch {
    /* navegador sin esa función */
  }
  return null;
}
