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
const escuchas = new Set();
export const ubicacionActual = () => miUbicacion;
export function alCambiarUbicacion(cb) {
  escuchas.add(cb);
  return () => escuchas.delete(cb);
}
// Pide la ubicación al celular (la primera vez el navegador pregunta si la puede usar)
export function pedirUbicacion() {
  return new Promise((resolve) => {
    if (!navigator.geolocation) return resolve(null);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        miUbicacion = [coords.longitude, coords.latitude];
        escuchas.forEach((cb) => cb(miUbicacion));
        resolve(miUbicacion);
      },
      () => resolve(null),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  });
}
// Si la persona ya dio permiso antes, toma la ubicación sin volver a preguntar
export async function ubicacionSiYaHayPermiso() {
  try {
    const estado = await navigator.permissions?.query({ name: 'geolocation' });
    if (estado?.state === 'granted') return pedirUbicacion();
  } catch {
    /* navegador sin esa función */
  }
  return null;
}
