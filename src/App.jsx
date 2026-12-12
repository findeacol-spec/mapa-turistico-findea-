import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Mapa, { pintarBarrasNavegador } from './components/Mapa.jsx';
import { LUGARES, lugarPorId } from './data/lugares.js';
import {
  horaAtardecer,
  obtenerRuta,
  leerGuardados,
  escribirGuardados,
  pedirUbicacion,
  ubicacionActual,
  alCambiarUbicacion,
  ubicacionSiYaHayPermiso,
} from './utils/helpers.js';
import { CabeceraMovil, BarraCategorias, ControlesMapa, HojaLugares, PopupUbicacion } from './components/Movil.jsx';
import FichaLugar from './components/FichaLugar.jsx';
import { VistaPlanes, VistaGuardados, VistaHotel } from './components/Vistas.jsx';
import { PanelEscritorio, TarjetaSeleccion, ChipAtardecer } from './components/Escritorio.jsx';

function useEsEscritorio() {
  const consulta = '(min-width: 900px)';
  const [es, setEs] = useState(() => window.matchMedia(consulta).matches);
  useEffect(() => {
    const mq = window.matchMedia(consulta);
    const cambio = (e) => setEs(e.matches);
    mq.addEventListener('change', cambio);
    return () => mq.removeEventListener('change', cambio);
  }, []);
  return es;
}

const normalizar = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export default function App() {
  const esEscritorio = useEsEscritorio();
  const [categoria, setCategoria] = useState('todo');
  const [busqueda, setBusqueda] = useState('');
  const [seleccionado, setSeleccionado] = useState(null);
  const [ficha, setFicha] = useState(null);
  const [vista, setVista] = useState('mapa');
  const [ruta, setRuta] = useState(null);
  const [infoRutas, setInfoRutas] = useState({});
  const [guardados, setGuardados] = useState(leerGuardados);
  const mapaRef = useRef(null);
  const atardecer = useMemo(() => horaAtardecer(), []);

  const lugares = useMemo(() => {
    const q = normalizar(busqueda.trim());
    return LUGARES.filter(
      (l) =>
        (categoria === 'todo' || l.categoria === categoria) &&
        (!q || normalizar(`${l.nombre} ${l.frase}`).includes(q))
    ).sort((a, b) => (a.km ?? infoRutas[a.id]?.km ?? 99) - (b.km ?? infoRutas[b.id]?.km ?? 99));
  }, [categoria, busqueda, infoRutas]);

  // Ubicación de la persona: rutas, km y minutos salen de donde esté.
  // Si no da permiso (o el navegador no puede), salen del centro de Villavicencio.
  const [miUbicacion, setMiUbicacion] = useState(ubicacionActual);
  useEffect(() => {
    const quitar = alCambiarUbicacion(setMiUbicacion);
    ubicacionSiYaHayPermiso();
    // En el computador, apenas se va la bienvenida pide la ubicación.
    // En el celular lo hace la ventana "Activar ubicación" (sale una sola vez).
    const pedir = () => esEscritorio && !ubicacionActual() && pedirUbicacion();
    window.addEventListener('findea:bienvenida-fin', pedir);
    // Al terminar la bienvenida, las barras del celular toman el color del mapa
    const pintarBarras = () => pintarBarrasNavegador();
    window.addEventListener('findea:bienvenida-fin', pintarBarras);
    if (window.__findeaBienvenidaFin) {
      pedir();
      pintarBarras();
    }
    return () => {
      quitar();
      window.removeEventListener('findea:bienvenida-fin', pedir);
      window.removeEventListener('findea:bienvenida-fin', pintarBarras);
    };
  }, []);

  // Celular: las tarjetas entran con animación apenas se va la bienvenida
  const [entro, setEntro] = useState(() => Boolean(window.__findeaBienvenidaFin));
  useEffect(() => {
    if (entro) return undefined;
    const marcar = () => setEntro(true);
    window.addEventListener('findea:bienvenida-fin', marcar);
    return () => window.removeEventListener('findea:bienvenida-fin', marcar);
  }, [entro]);

  // Distancia y tiempo en carro a cada lugar, desde tu ubicación (o desde el centro)
  useEffect(() => {
    let vigente = true;
    LUGARES.filter((l) => l.km == null || l.min == null).forEach(async (l) => {
      const r = await obtenerRuta(l.coords, miUbicacion || undefined);
      if (vigente && r.km != null) setInfoRutas((prev) => ({ ...prev, [l.id]: { km: r.km, min: r.min } }));
    });
    return () => {
      vigente = false;
    };
  }, [miUbicacion]);

  // Ruta por carretera al lugar seleccionado: desde tu ubicación (si la tenemos) o desde el centro
  useEffect(() => {
    let vigente = true;
    if (!seleccionado) {
      setRuta(null);
      return;
    }
    const lugar = lugarPorId(seleccionado);
    obtenerRuta(lugar.coords, miUbicacion || undefined).then((r) => vigente && setRuta(r && { ...r, desdeTi: Boolean(miUbicacion) }));
    return () => {
      vigente = false;
    };
  }, [seleccionado, miUbicacion]);

  const alternarGuardado = useCallback((id) => {
    setGuardados((prev) => {
      const nuevo = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      escribirGuardados(nuevo);
      return nuevo;
    });
  }, []);

  const abrirLugar = useCallback((id) => {
    setSeleccionado(id);
    setFicha(id);
  }, []);

  const verEnMapa = useCallback((id) => {
    setVista('mapa');
    setFicha(null);
    setCategoria('todo');
    setSeleccionado(id);
  }, []);

  const padding = useMemo(
    () =>
      esEscritorio
        ? { top: 90, bottom: 380, left: 80, right: 120 }
        : { top: 205, bottom: 230, left: 40, right: 175 },
    [esEscritorio]
  );

  const info = (l) => (l ? { ...l, km: l.km ?? infoRutas[l.id]?.km, min: l.min ?? infoRutas[l.id]?.min } : null);
  const lugarFicha = info(ficha ? lugarPorId(ficha) : null);
  const lugarSel = info(seleccionado ? lugarPorId(seleccionado) : null);

  const ficha_ = lugarFicha && (
    <FichaLugar
      lugar={lugarFicha}
      ruta={ficha === seleccionado ? ruta : null}
      guardado={guardados.includes(lugarFicha.id)}
      onGuardar={() => alternarGuardado(lugarFicha.id)}
      onCerrar={() => setFicha(null)}
      onVerMapa={() => verEnMapa(lugarFicha.id)}
      modal={esEscritorio}
    />
  );

  if (esEscritorio) {
    return (
      <div className="escritorio">
        <PanelEscritorio
          lugares={lugares.map(info)}
          categoria={categoria}
          onCategoria={setCategoria}
          busqueda={busqueda}
          onBusqueda={setBusqueda}
          seleccionado={seleccionado}
          onSeleccionar={setSeleccionado}
          onVerLugar={abrirLugar}
          atardecer={atardecer}
        />
        <main className="escritorio__mapa">
          <Mapa
            lugares={lugares}
            seleccionado={seleccionado}
            onSeleccionar={setSeleccionado}
            ruta={ruta}
            padding={padding}
            mapaRef={mapaRef}
          />
          <ChipAtardecer hora={atardecer} />
          <ControlesMapa mapaRef={mapaRef} escritorio />
          {lugarSel && (
            <TarjetaSeleccion
              lugar={lugarSel}
              onCerrar={() => setSeleccionado(null)}
              onVerMas={() => setFicha(lugarSel.id)}
            />
          )}
        </main>
        {ficha_}
      </div>
    );
  }

  return (
    <div className={`movil ${entro ? 'movil--entro' : ''}`}>
      {/* Franjitas del color del mapa pegadas al borde de arriba y de abajo: Safari de iPhone
          toma de aquí el color para la zona de la hora y la barra de abajo */}
      <div className="movil__borde movil__borde--arriba" aria-hidden="true" />
      <div className="movil__borde movil__borde--abajo" aria-hidden="true" />
      <section className="movil__mapa">
        <Mapa
          lugares={lugares}
          seleccionado={seleccionado}
          onSeleccionar={(id) => (id === 'hotel' ? abrirLugar('hotel') : setSeleccionado(id))}
          ruta={ruta}
          padding={padding}
          mapaRef={mapaRef}
        />
        <CabeceraMovil atardecer={atardecer} />
        <BarraCategorias
          categoria={categoria}
          onCategoria={setCategoria}
          busqueda={busqueda}
          onBusqueda={setBusqueda}
          total={LUGARES.length}
        />
        <ControlesMapa mapaRef={mapaRef} />
        <PopupUbicacion />
        <HojaLugares
          lugares={lugares.map(info)}
          seleccionado={seleccionado}
          onSeleccionar={setSeleccionado}
          onAbrir={abrirLugar}
          total={LUGARES.length}
          onPlanes={() => setVista('planes')}
        />
      </section>

      {vista === 'planes' && <VistaPlanes atardecer={atardecer} onAbrirLugar={abrirLugar} onVerMapa={() => setVista('mapa')} />}
      {vista === 'guardados' && (
        <VistaGuardados lugares={guardados.map((id) => info(lugarPorId(id))).filter(Boolean)} onAbrirLugar={abrirLugar} />
      )}
      {vista === 'hotel' && <VistaHotel />}

      {ficha_}
    </div>
  );
}
