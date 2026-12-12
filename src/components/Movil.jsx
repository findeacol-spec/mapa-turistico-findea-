import { useEffect, useRef, useState } from 'react';
import Icono from './Icono.jsx';
import { ArteLugar } from './Ilustraciones.jsx';
import FondoCabecera from './FondoCabecera.jsx';
import { CATEGORIAS, LUGARES } from '../data/lugares.js';
import {
  distanciaTexto,
  formatoKm,
  estadoDeUbicacion,
  alCambiarEstadoUbicacion,
  pedirUbicacion,
  ubicacionActual,
  respuestaUbicacion,
  guardarRespuestaUbicacion,
} from '../utils/helpers.js';
import { DEFS_HOJAS, RAMO_IZQUIERDO, RAMO_DERECHO } from './hojasAcuarela.js';
import { irAlHotel, irAMiUbicacion, cambiarPerspectiva } from './Mapa.jsx';

const NOMBRE_CATEGORIA = Object.fromEntries(CATEGORIAS.map((c) => [c.id, c.nombre]));

export function CabeceraMovil({ atardecer }) {
  return (
    <header className="cab-movil">
      {/* Foto con el borde de abajo curvo (sube hacia la derecha); debajo queda la franja transparente de los filtros */}
      <div className="cab-movil__marco-foto">
        <div className="cab-movil__foto">
          <FondoCabecera className="cab-movil__cielo" alto={212} curva={false} />
        </div>
      </div>
      {/* Hojitas en las esquinas de abajo de la franja de filtros (usan el dibujo de hojasAcuarela.js) */}
      <svg className="cab-movil__hojas cab-movil__hojas--izq" viewBox="-32 44 94 104" aria-hidden="true" dangerouslySetInnerHTML={{ __html: RAMO_IZQUIERDO }} />
      <svg className="cab-movil__hojas cab-movil__hojas--der" viewBox="-32 44 94 104" aria-hidden="true" dangerouslySetInnerHTML={{ __html: RAMO_IZQUIERDO }} />
      <div className="cab-movil__fila">
        <span className="firma">
          <span className="firma__icono">
            <img src="/marca/flamenco-blanco.png" alt="" />
          </span>
          <span className="firma__pastilla">
            <span className="firma__raya" aria-hidden="true" />
            <span className="firma__texto">
              por <b className="firma__marca">FINDEA</b>
            </span>
          </span>
        </span>
        <span className="chip-vidrio">
          <Icono nombre="sol" size={16} color="#E2C98A" />
          Atardecer {atardecer}
        </span>
      </div>
      <div className="cab-movil__titulo">
        <span className="script">Descubre</span>
        <h1 className="titulo-anton">VILLAVICENCIO</h1>
      </div>
      <div className="cab-movil__puntos" aria-hidden="true"><i /><i /><i /></div>
    </header>
  );
}

export function BarraCategorias({ categoria, onCategoria, busqueda, onBusqueda, total }) {
  const [buscando, setBuscando] = useState(false);
  const input = useRef(null);
  useEffect(() => {
    if (buscando) input.current?.focus();
  }, [buscando]);

  if (buscando) {
    return (
      <div className="barra-cat">
        <label className="busqueda">
          <Icono nombre="buscar" size={20} color="#56625C" />
          <input
            ref={input}
            type="search"
            value={busqueda}
            onChange={(e) => onBusqueda(e.target.value)}
            placeholder="Busca un lugar"
            aria-label="Buscar un lugar"
          />
        </label>
        <button
          className="boton-redondo"
          aria-label="Cerrar búsqueda"
          onClick={() => {
            onBusqueda('');
            setBuscando(false);
          }}
        >
          <Icono nombre="cerrar" size={18} />
        </button>
      </div>
    );
  }

  return (
    <div className="barra-cat" role="toolbar" aria-label="Categorías">
      <button className="boton-redondo" aria-label="Buscar un lugar" onClick={() => setBuscando(true)}>
        <Icono nombre="buscar" size={20} grosor={2.2} />
      </button>
      {CATEGORIAS.filter((c) => c.id === 'todo' || LUGARES.some((l) => l.categoria === c.id)).map((c) => (
        <button
          key={c.id}
          className={`chip ${categoria === c.id ? 'chip--activo' : ''}`}
          aria-pressed={categoria === c.id}
          onClick={() => onCategoria(c.id)}
        >
          {c.id === 'todo' ? (
            <>
              Todo <span className="chip__numero">{total}</span>
            </>
          ) : (
            <>
              <Icono nombre={c.icono} size={17} grosor={2.2} />
              {c.nombre}
            </>
          )}
        </button>
      ))}
    </div>
  );
}

// Ventana "Activar ubicación": sale UNA sola vez, la primera vez que la persona entra en ese celular.
// Al tocar "Activar ubicación" el celular muestra su propia pregunta y la persona toca "Permitir".
// Si dice que no, no se vuelve a preguntar; el botón de ubicación del mapa la vuelve a abrir con los pasos.
const ES_IPHONE = /iPhone|iPad|iPod/i.test(navigator.userAgent);
const EN_APP = /Instagram|FBAN|FBAV|Line\//i.test(navigator.userAgent); // navegador dentro de Instagram/Facebook
export function PopupUbicacion() {
  // null (cerrada) | 'preguntar' | 'buscando' | 'listo' | 'pasos' | 'sin-senal'
  const [vista, setVista] = useState(null);
  useEffect(() => {
    let espera = 0;
    const alTerminarBienvenida = () => {
      if (ubicacionActual()) return;
      const respuesta = respuestaUbicacion();
      if (respuesta === 'si') {
        // Ya la activó antes: se toma sola. Si ahora no se puede (permiso quitado o sin señal), avisa cómo arreglarlo.
        pedirUbicacion().then((p) => {
          if (p) return;
          const e = estadoDeUbicacion();
          setVista(e === 'denegada' || e === 'sin-soporte' ? 'pasos' : 'sin-senal');
        });
      }
      // Espera a que entren las tarjetas para que se vea la animación antes de la ventana
      else if (respuesta !== 'no' && !['ok', 'buscando'].includes(estadoDeUbicacion()))
        espera = setTimeout(() => !ubicacionActual() && setVista('preguntar'), 1600);
    };
    window.addEventListener('findea:bienvenida-fin', alTerminarBienvenida);
    if (window.__findeaBienvenidaFin) alTerminarBienvenida();
    // El botón de ubicación del mapa no pudo ubicar: se abre con los pasos para activarla
    const ayuda = () =>
      setVista(EN_APP || ['denegada', 'sin-soporte'].includes(estadoDeUbicacion()) ? 'pasos' : 'sin-senal');
    window.addEventListener('findea:ayuda-ubicacion', ayuda);
    const quitar = alCambiarEstadoUbicacion((e) => {
      if (e === 'ok') setVista((v) => (v && v !== 'listo' ? 'listo' : v));
    });
    return () => {
      clearTimeout(espera);
      quitar();
      window.removeEventListener('findea:bienvenida-fin', alTerminarBienvenida);
      window.removeEventListener('findea:ayuda-ubicacion', ayuda);
    };
  }, []);
  useEffect(() => {
    if (vista !== 'listo') return undefined;
    const t = setTimeout(() => setVista(null), 1600);
    return () => clearTimeout(t);
  }, [vista]);

  if (!vista) return null;
  const activar = async () => {
    if (EN_APP) return setVista('pasos');
    setVista('buscando');
    const p = await pedirUbicacion();
    if (p) return setVista('listo');
    const estado = estadoDeUbicacion();
    if (estado === 'denegada' || estado === 'sin-soporte') {
      guardarRespuestaUbicacion('no');
      setVista('pasos');
    } else setVista('sin-senal');
  };
  const ahoraNo = () => {
    guardarRespuestaUbicacion('no');
    setVista(null);
  };

  return (
    <div className="popup-ubi" role="dialog" aria-modal="true" aria-labelledby="popup-ubi-titulo">
      <div className="popup-ubi__tarjeta">
        <div className={`popup-ubi__icono ${vista === 'buscando' ? 'popup-ubi__icono--buscando' : ''}`}>
          <span className="popup-ubi__onda" />
          <span className="popup-ubi__onda popup-ubi__onda--2" />
          <span className="popup-ubi__circulo">
            <Icono nombre="ubicacion" size={26} color="#fff" grosor={2.2} />
          </span>
        </div>

        {vista === 'preguntar' && (
          <>
            <h2 id="popup-ubi-titulo" className="popup-ubi__titulo">¿Activamos tu ubicación?</h2>
            <p className="popup-ubi__texto">
              Así te mostramos la ruta, los km y los minutos <b>desde donde estás</b> hasta cada lugar.
            </p>
            <button className="popup-ubi__boton" onClick={activar}>
              <Icono nombre="ubicacion" size={18} color="#b5d48c" grosor={2.2} /> Activar ubicación
            </button>
            <button className="popup-ubi__secundario" onClick={ahoraNo}>Ahora no</button>
            <p className="popup-ubi__nota">Solo te lo preguntamos esta vez.</p>
          </>
        )}

        {vista === 'buscando' && (
          <>
            <h2 id="popup-ubi-titulo" className="popup-ubi__titulo">Buscando tu ubicación…</h2>
            <p className="popup-ubi__texto">
              Si el celular te pregunta, toca <b>«Permitir»</b>.
            </p>
          </>
        )}

        {vista === 'listo' && (
          <h2 id="popup-ubi-titulo" className="popup-ubi__titulo">¡Listo! Ya sabemos dónde estás</h2>
        )}

        {vista === 'sin-senal' && (
          <>
            <h2 id="popup-ubi-titulo" className="popup-ubi__titulo">No pudimos encontrarte</h2>
            <p className="popup-ubi__texto">
              Revisa que la <b>ubicación del celular</b> esté prendida y vuelve a intentar. Mientras tanto, las
              distancias salen desde el centro de Villavicencio.
            </p>
            <button className="popup-ubi__boton" onClick={activar}>Intentar de nuevo</button>
            <button className="popup-ubi__secundario" onClick={() => setVista(null)}>Cerrar</button>
          </>
        )}

        {vista === 'pasos' && (
          <>
            <h2 id="popup-ubi-titulo" className="popup-ubi__titulo">Activa tu ubicación así</h2>
            <ol className="popup-ubi__pasos">
              {EN_APP ? (
                <>
                  <li>Toca los <b>tres puntos (⋯)</b> de arriba.</li>
                  <li>Escoge <b>«Abrir en el navegador»</b> y ahí toca <b>Permitir</b>.</li>
                </>
              ) : ES_IPHONE ? (
                <>
                  <li>
                    Tu iPhone tiene la ubicación <b>bloqueada para Safari</b>. Abre <b>Ajustes</b> →{' '}
                    <b>Privacidad y seguridad</b> → <b>Localización</b> → <b>Sitios web de Safari</b> →{' '}
                    <b>Al usar la app</b>.
                  </li>
                  <li>
                    Si sigue igual: <b>Ajustes</b> → <b>Apps</b> → <b>Safari</b> → <b>Ubicación</b> → <b>Preguntar</b>.
                  </li>
                  <li>Vuelve aquí y toca el botón de abajo.</li>
                </>
              ) : (
                <>
                  <li>Toca el ícono a la izquierda de la dirección (<b>candado</b> o <b>ajustes</b>).</li>
                  <li>Entra a <b>Permisos</b> → <b>Ubicación</b> → <b>Permitir</b>.</li>
                  <li>Revisa que la <b>ubicación del celular</b> esté prendida (menú de arriba).</li>
                </>
              )}
            </ol>
            <button className="popup-ubi__boton" onClick={activar}>Ya la activé, intentar</button>
            <button className="popup-ubi__secundario" onClick={() => setVista(null)}>Cerrar</button>
          </>
        )}
      </div>
    </div>
  );
}

export function ControlesMapa({ mapaRef, escritorio = false }) {
  // ¿El mapa está inclinado? (lo avisa el mapa, también si la persona lo inclina con dos dedos)
  const [inclinado, setInclinado] = useState(false);
  useEffect(() => {
    const alCambiar = (e) => setInclinado(e.detail);
    window.addEventListener('findea:perspectiva', alCambiar);
    return () => window.removeEventListener('findea:perspectiva', alCambiar);
  }, []);
  return (
    <div className={`controles ${escritorio ? 'controles--escritorio' : ''}`}>
      {escritorio && (
        <>
          <button className="boton-redondo" aria-label="Acercar" onClick={() => mapaRef.current?.zoomIn()}>
            <Icono nombre="mas" size={20} grosor={2.4} />
          </button>
          <button className="boton-redondo" aria-label="Alejar" onClick={() => mapaRef.current?.zoomOut()}>
            <Icono nombre="menos" size={20} grosor={2.4} />
          </button>
        </>
      )}
      <button className="boton-redondo boton-redondo--oscuro" aria-label="Volver al punto de partida" onClick={() => irAlHotel(mapaRef.current)}>
        <img className="controles__flamenco" src="/marca/flamenco-verde.png" alt="" />
      </button>
      <button className="boton-redondo" aria-label="Mi ubicación" onClick={() => irAMiUbicacion(mapaRef.current)}>
        <Icono nombre="ubicacion" size={20} />
      </button>
      <button
        className={`boton-redondo boton-perspectiva ${inclinado ? 'boton-perspectiva--activo' : ''}`}
        aria-label={inclinado ? 'Ver el mapa desde arriba' : 'Ver el mapa inclinado'}
        aria-pressed={inclinado}
        title={inclinado ? 'Ver desde arriba' : 'Ver inclinado'}
        onClick={() => cambiarPerspectiva(mapaRef.current)}
      >
        <Icono nombre="ojo" size={20} grosor={2} />
      </button>
    </div>
  );
}

// Ramos de hojas de acuarela en las esquinas de arriba del panel (decorativos, no se pueden tocar):
// el izquierdo se sale del panel y el derecho queda dentro del recuadro, recostado al borde.
function HojasTropicales() {
  return (
    <>
      <svg className="hoja__defs" width="0" height="0" aria-hidden="true" dangerouslySetInnerHTML={{ __html: DEFS_HOJAS }} />
      <svg className="hoja__ramillete hoja__ramillete--izq" viewBox="0 0 130 150" aria-hidden="true" dangerouslySetInnerHTML={{ __html: RAMO_IZQUIERDO }} />
      <div className="hoja__marco-der" aria-hidden="true">
        <svg className="hoja__ramillete hoja__ramillete--der" viewBox="0 0 120 120" dangerouslySetInnerHTML={{ __html: RAMO_DERECHO }} />
      </div>
    </>
  );
}

// Ícono que va antes del nombre en la tarjeta (por defecto el del lugar)
const ICONO_TARJETA = { compras: 'pin' };

function TarjetaCarrusel({ lugar, activa, onAbrir, indice = 0 }) {
  // Tarjeta con foto: ícono + nombre en blanco, categoría y kilómetros, y flechita en círculo blanco
  const distancia = distanciaTexto(lugar);
  const km = lugar.km != null ? formatoKm(lugar.km) : 'Calculando…';
  return (
    <button
      className={`tarjeta tarjeta--foto tarjeta--guia ${activa ? 'tarjeta--activa' : ''}`}
      onClick={() => onAbrir(lugar.id)}
      data-id={lugar.id}
      style={{ '--i': indice }}
      aria-label={`${lugar.nombre}, ${lugar.frase}, ${distancia}`}
    >
      <ArteLugar
        tipo={lugar.arte}
        foto={lugar.fotoPortada ? encodeURI(lugar.fotoPortada) : lugar.foto}
        alt=""
        className="tarjeta__fondo"
      />
      <span className="tarjeta__velo" aria-hidden="true" />
      <span className="tarjeta__texto">
        <span className="tarjeta__titulo">
          <Icono nombre={ICONO_TARJETA[lugar.categoria] || lugar.icono} size={22} color="#FFFFFF" grosor={2.4} />
          <span className="tarjeta__nombre-texto">{lugar.nombre}</span>
        </span>
        <span className="tarjeta__meta">
          {NOMBRE_CATEGORIA[lugar.categoria]}
          <span className="tarjeta__punto" aria-hidden="true">•</span>
          {km}
        </span>
      </span>
      <span className="tarjeta__ir-circulo" aria-hidden="true">
        <Icono nombre="atras" size={18} color="#1C2420" grosor={2.6} />
      </span>
    </button>
  );
}

export function HojaLugares({ lugares, seleccionado, onSeleccionar, onAbrir, total, onPlanes }) {
  const carrusel = useRef(null);
  const programado = useRef(false);
  const espera = useRef(null);

  // Si tocan un pin, el carrusel va hasta esa tarjeta
  useEffect(() => {
    if (!seleccionado || !carrusel.current) return;
    const el = carrusel.current.querySelector(`[data-id="${seleccionado}"]`);
    if (!el) return;
    programado.current = true;
    carrusel.current.scrollTo({ left: el.offsetLeft - 16, behavior: 'smooth' });
  }, [seleccionado]);

  // Cuando la lista se reordena (al calcular distancias), el carrusel vuelve al inicio
  // si no hay nada seleccionado; si no, el "snap" seguiría a la tarjeta que se movió.
  const orden = lugares.map((l) => l.id).join('|');
  useEffect(() => {
    const c = carrusel.current;
    if (!c || seleccionado || c.scrollLeft === 0) return;
    programado.current = true;
    c.scrollTo({ left: 0 });
  }, [orden]); // eslint-disable-line react-hooks/exhaustive-deps

  // Si deslizan el carrusel, el mapa sigue a la tarjeta del centro
  const alDeslizar = () => {
    clearTimeout(espera.current);
    espera.current = setTimeout(() => {
      if (programado.current) {
        programado.current = false;
        return;
      }
      const c = carrusel.current;
      const tarjetas = [...c.querySelectorAll('[data-id]')];
      const centro = c.scrollLeft + c.clientWidth / 2;
      const cercana = tarjetas.reduce((a, b) =>
        Math.abs(b.offsetLeft + b.offsetWidth / 2 - centro) < Math.abs(a.offsetLeft + a.offsetWidth / 2 - centro) ? b : a
      );
      if (cercana && cercana.dataset.id !== seleccionado) onSeleccionar(cercana.dataset.id);
    }, 180);
  };

  return (
    <section className="hoja" aria-label="Lugares cerca de tu finca">
      <div className="hoja__agarre" />
      <HojasTropicales />
      <div className="hoja__cabecera">
        <div>
          <div className="sobretitulo hoja__eyebrow">Cerca de tu finca</div>
          <h2 className="hoja__titulo">
            {lugares.length === total ? (
              <>
                {total} lugares para vivir <em>el Llano</em>
              </>
            ) : (
              `${lugares.length} de ${total} lugares`
            )}
          </h2>
        </div>
        {onPlanes && (
          <button className="hoja__planes" onClick={onPlanes}>
            <Icono nombre="letrero" size={20} grosor={2} />
            Planes
          </button>
        )}
      </div>
      {lugares.length === 0 ? (
        <p className="vacio">No encontramos lugares con esa búsqueda.</p>
      ) : (
        <div className="carrusel" ref={carrusel} onScroll={alDeslizar}>
          {lugares.map((l, i) => (
            <TarjetaCarrusel key={l.id} lugar={l} indice={i} activa={l.id === seleccionado} onAbrir={onAbrir} />
          ))}
        </div>
      )}
    </section>
  );
}

const PESTANAS = [
  { id: 'mapa', nombre: 'Mapa', icono: 'mapa' },
  { id: 'planes', nombre: 'Planes', icono: 'ruta' },
  { id: 'guardados', nombre: 'Guardados', icono: 'corazon' },
  { id: 'hotel', nombre: 'Findea', icono: 'casa' },
];

export function BarraNavegacion({ vista, onVista }) {
  return (
    <nav className="nav" aria-label="Principal">
      {PESTANAS.map((p) => (
        <button
          key={p.id}
          className={`nav__item ${vista === p.id ? 'nav__item--activo' : ''}`}
          aria-current={vista === p.id ? 'page' : undefined}
          onClick={() => onVista(p.id)}
        >
          <Icono nombre={p.icono} size={22} />
          {p.nombre}
        </button>
      ))}
    </nav>
  );
}
