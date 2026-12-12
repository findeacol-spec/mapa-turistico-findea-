import { useEffect, useRef, useState } from 'react';
import Icono from './Icono.jsx';
import { ArteLugar } from './Ilustraciones.jsx';
import FondoCabecera from './FondoCabecera.jsx';
import { CATEGORIAS, LUGARES } from '../data/lugares.js';
import { distanciaTexto, formatoKm } from '../utils/helpers.js';
import { DEFS_HOJAS, RAMO_IZQUIERDO, RAMO_DERECHO } from './hojasAcuarela.js';
import { irAlHotel, irAMiUbicacion } from './Mapa.jsx';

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

export function ControlesMapa({ mapaRef, escritorio = false }) {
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
