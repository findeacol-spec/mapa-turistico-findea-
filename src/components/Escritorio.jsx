import { useState } from 'react';
import Icono from './Icono.jsx';
import { ArteLugar } from './Ilustraciones.jsx';
import FondoCabecera from './FondoCabecera.jsx';
import { LineaPlan, TarjetaExperiencia } from './Vistas.jsx';
import { CATEGORIAS, PLANES, LUGARES, HOTEL } from '../data/lugares.js';
import { textoOrigen, distanciaTexto, formatoKm, formatoMin, linkGoogleMaps, linkWhatsapp } from '../utils/helpers.js';

const NOMBRE_CATEGORIA = { ...Object.fromEntries(CATEGORIAS.map((c) => [c.id, c.nombre])), hotel: 'Findea' };

// Foto del lugar (portada o la de la bolita del mapa)
const fotoDe = (l) => (l.fotoPortada ? encodeURI(l.fotoPortada) : l.fotoPin ? encodeURI(l.fotoPin) : l.foto);

export function PanelEscritorio({
  lugares,
  categoria,
  onCategoria,
  busqueda,
  onBusqueda,
  seleccionado,
  onSeleccionar,
  onVerLugar,
  atardecer,
}) {
  const [modo, setModo] = useState('lugares');
  const plan = PLANES[0];

  return (
    <aside className="panel">
      <div className="panel__cabecera">
        <FondoCabecera className="panel__cielo" alto={230} curva={false} />
        <span className="panel__logo panel__logo--findea">
          <img src="/marca/flamenco-blanco.png" alt="" />
          <span>FINDEA</span>
        </span>
        <div className="panel__titulo">
          <span className="script">Descubre</span>
          <h1 className="titulo-anton">VILLAVICENCIO</h1>
        </div>
      </div>

      <div className="panel__cuerpo">
        {modo === 'plan' ? (
          <>
            <button className="enlace enlace--claro" onClick={() => setModo('lugares')}>
              <Icono nombre="atras" size={16} grosor={2.4} /> Volver a los lugares
            </button>
            <h2 className="titulo-anton panel__subtitulo">{plan.titulo}</h2>
            <LineaPlan plan={plan} atardecer={atardecer} onAbrirLugar={onVerLugar} oscuro />
            <TarjetaExperiencia />
          </>
        ) : (
          <>
            <div className="panel__encabezado">
              <div className="sobretitulo hoja__eyebrow">Cerca de tu finca</div>
              <h2 className="panel__h2">
                {LUGARES.length} lugares para vivir <em>el Llano</em>
              </h2>
            </div>

            <label className="busqueda busqueda--panel">
              <Icono nombre="buscar" size={18} color="#7B8780" grosor={2} />
              <input
                type="search"
                value={busqueda}
                onChange={(e) => onBusqueda(e.target.value)}
                placeholder="Busca un lugar"
                aria-label="Buscar un lugar"
              />
            </label>

            <div className="chips-panel">
              {CATEGORIAS.filter((c) => c.id === 'todo' || LUGARES.some((l) => l.categoria === c.id)).map((c) => (
                <button
                  key={c.id}
                  className={`chip-panel ${categoria === c.id ? 'chip-panel--activo' : ''}`}
                  aria-pressed={categoria === c.id}
                  onClick={() => onCategoria(c.id)}
                >
                  {c.id === 'todo' ? `Todo · ${LUGARES.length}` : c.nombre}
                </button>
              ))}
            </div>

            <div className="lista-panel">
              {lugares.map((l) => (
                <button
                  key={l.id}
                  className={`fila-lugar ${l.id === seleccionado ? 'fila-lugar--activa' : ''}`}
                  aria-current={l.id === seleccionado ? 'true' : undefined}
                  onClick={() => onSeleccionar(l.id)}
                  onDoubleClick={() => onVerLugar(l.id)}
                >
                  <ArteLugar tipo={l.arte} foto={fotoDe(l)} alt="" className="fila-lugar__foto" />
                  <span className="fila-lugar__texto">
                    <strong>{l.nombre}</strong>
                    <small>
                      {NOMBRE_CATEGORIA[l.categoria]} · {l.min != null ? `${formatoMin(l.min)} · ${formatoKm(l.km)}` : 'Calculando…'}
                    </small>
                  </span>
                  <Icono nombre="flecha" size={16} color="#AAB5AE" grosor={2} />
                </button>
              ))}
              {lugares.length === 0 && <p className="vacio">No encontramos lugares con esa búsqueda.</p>}
            </div>

            <button className="plan-hoy" onClick={() => setModo('plan')}>
              <span className="plan-hoy__texto">
                <small>Plan para hoy</small>
                <strong>{plan.titulo}</strong>
                <span>{plan.paradas.length} paradas · {plan.resumen}</span>
              </span>
              <Icono nombre="flecha" size={18} color="#1C2420" grosor={2} />
            </button>
          </>
        )}
      </div>
    </aside>
  );
}

export function TarjetaSeleccion({ lugar, onCerrar, onVerMas }) {
  return (
    <div className="seleccion" role="region" aria-label={`Lugar seleccionado: ${lugar.nombre}`}>
      <div className="seleccion__arte">
        <ArteLugar tipo={lugar.arte} foto={fotoDe(lugar)} alt={lugar.nombre} className="seleccion__img" />
        <span className="seleccion__velo" aria-hidden="true" />
        <button className="seleccion__cerrar" aria-label="Cerrar" onClick={onCerrar}>
          <Icono nombre="cerrar" size={14} color="#FFFFFF" grosor={2.4} />
        </button>
        <div className="seleccion__sobre">
          <span className="seleccion__categoria">{NOMBRE_CATEGORIA[lugar.categoria]}</span>
          <h2 className="seleccion__titulo">{lugar.nombre}</h2>
        </div>
      </div>
      <div className="seleccion__cuerpo">
        <p className="seleccion__frase">{lugar.frase}</p>
        <span className="seleccion__dist">
          <Icono nombre="carro" size={15} grosor={2} color="#7B8780" />
          {distanciaTexto(lugar)} desde {textoOrigen()}
        </span>
        <div className="seleccion__acciones">
          <a className="sel-boton sel-boton--lleno" href={linkGoogleMaps(lugar.coords)} target="_blank" rel="noreferrer">
            <Icono nombre="navegar" size={16} color="#FFFFFF" grosor={2} />
            Cómo llegar
          </a>
          <button className="sel-boton" onClick={onVerMas}>
            Ver más
          </button>
        </div>
      </div>
    </div>
  );
}

export function ChipAtardecer({ hora }) {
  return (
    <div className="chip-flotante">
      <Icono nombre="sol" size={16} color="#B8963E" grosor={2} />
      Atardecer hoy · {hora}
    </div>
  );
}

export function BotonWhatsappFlotante() {
  return (
    <a
      className="boton-whatsapp boton-whatsapp--flotante"
      href={linkWhatsapp('Hola Findea, quiero ayuda para armar mi plan en el Llano.')}
      target="_blank"
      rel="noreferrer"
    >
      <Icono nombre="whatsapp" size={20} color="#0B2E17" grosor={2.2} />
      ¿Te llevamos? Escríbenos
    </a>
  );
}
