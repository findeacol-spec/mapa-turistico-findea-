import { useEffect } from 'react';
import Icono from './Icono.jsx';
import { ArteLugar } from './Ilustraciones.jsx';
import Galeria from './Galeria.jsx';
import { CATEGORIAS, HOTEL } from '../data/lugares.js';
import { textoOrigen, formatoKm, formatoMin, linkGoogleMaps, linkWaze, linkWhatsapp } from '../utils/helpers.js';

const NOMBRE_CATEGORIA = { ...Object.fromEntries(CATEGORIAS.map((c) => [c.id, c.nombre])), hotel: 'Findea' };

export default function FichaLugar({ lugar, ruta, guardado, onGuardar, onCerrar, onVerMapa, modal }) {
  const km = lugar.km ?? ruta?.km;
  const min = lugar.min ?? ruta?.min;

  useEffect(() => {
    const tecla = (e) => e.key === 'Escape' && onCerrar();
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, [onCerrar]);

  const compartir = async () => {
    const datos = { title: lugar.nombre, text: `${lugar.nombre} · ${lugar.frase}`, url: window.location.href };
    try {
      if (navigator.share) await navigator.share(datos);
      else await navigator.clipboard.writeText(`${datos.text} ${datos.url}`);
    } catch {
      /* cancelado */
    }
  };

  return (
    <div className={modal ? 'ficha-fondo' : ''} onClick={modal ? onCerrar : undefined}>
      <article
        className={`ficha ${modal ? 'ficha--modal' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label={lugar.nombre}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="ficha__scroll">
          <div className="ficha__hero">
            {lugar.videoPortada ? (
              <video className="ficha__arte" src={lugar.videoPortada} poster={lugar.fotoPortada && encodeURI(lugar.fotoPortada)} autoPlay muted loop playsInline aria-label={lugar.nombre} />
            ) : (
              <ArteLugar tipo={lugar.arte} foto={lugar.fotoPortada ? encodeURI(lugar.fotoPortada) : lugar.foto} alt={lugar.nombre} className="ficha__arte" style={lugar.posicionPortada ? { objectPosition: lugar.posicionPortada } : undefined} />
            )}
            <div className="ficha__sombra" />
            <div className="ficha__botones">
              <button className="boton-vidrio" aria-label="Volver" onClick={onCerrar}>
                <Icono nombre="atras" size={20} grosor={2.4} />
              </button>
              <div className="fila">
                {lugar.instagram && (
                  <a
                    className="boton-vidrio boton-instagram"
                    href={lugar.instagram}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Instagram de ${lugar.nombre}`}
                  >
                    <Icono nombre="instagram" size={20} grosor={2} />
                  </a>
                )}
                <button className="boton-vidrio" aria-label="Compartir" onClick={compartir}>
                  <Icono nombre="compartir" size={19} grosor={2.2} />
                </button>
                <button
                  className={`boton-vidrio ${guardado ? 'boton-vidrio--activo' : ''}`}
                  aria-label={guardado ? 'Quitar de guardados' : 'Guardar'}
                  aria-pressed={guardado}
                  onClick={onGuardar}
                >
                  <Icono nombre="corazon" size={19} relleno={guardado ? '#1F8A8A' : 'none'} color={guardado ? '#1F8A8A' : 'currentColor'} />
                </button>
              </div>
            </div>
            <div className="ficha__titulo">
              <span className="pastilla-dorada">{NOMBRE_CATEGORIA[lugar.categoria]}</span>
              <h2 className="titulo-anton">{lugar.nombre}</h2>
              <p>{lugar.frase}</p>
            </div>
          </div>

          <div className="ficha__cuerpo">
            {lugar.id !== 'hotel' && (
            <div className="datos">
              <div className="dato">
                <Icono nombre="carro" size={18} color="#1F8A8A" grosor={2.2} />
                <strong>{min != null ? formatoMin(min) : '…'}</strong>
                <span>en carro</span>
              </div>
              <div className="dato">
                <Icono nombre="pin" size={18} color="#1F8A8A" grosor={2.2} />
                <strong>{km != null ? formatoKm(km) : '…'}</strong>
                <span>desde {textoOrigen()}</span>
              </div>
              <div className="dato">
                <Icono nombre="reloj" size={18} color="#1F8A8A" grosor={2.2} />
                <strong className="dato__texto">{lugar.horario || '—'}</strong>
                <span>horario</span>
              </div>
            </div>
            )}

            {lugar.descripcion && <p className="ficha__descripcion">{lugar.descripcion}</p>}

            <Galeria items={lugar.galeria} nombre={lugar.nombre} />

            {lugar.actividades?.length > 0 && (
              <>
                <div className="sobretitulo">Qué vas a vivir</div>
                <div className="actividades">
                  {lugar.actividades.map((a) => (
                    <div className="actividad" key={a.texto}>
                      <Icono nombre={a.icono} size={24} color="#D4B062" />
                      {a.texto}
                    </div>
                  ))}
                </div>
              </>
            )}

            {lugar.id !== 'hotel' && (
            <div className="tarjeta-ruta">
              <svg className="tarjeta-ruta__mini" viewBox="0 0 104 88" aria-hidden="true">
                <rect width="104" height="88" fill="#E9EEEA" />
                <path d="M0 30 C30 34 50 50 104 46" stroke="#B8DCE4" strokeWidth="5" fill="none" />
                <path d="M0 66 C30 62 60 60 104 56" stroke="#FFFFFF" strokeWidth="6" fill="none" />
                <path d="M86 57 C66 58 46 62 24 64" stroke="#1F8A8A" strokeWidth="3.5" fill="none" strokeLinecap="round" strokeDasharray="1 6" />
                <circle cx="88" cy="57" r="8" fill="#0F231A" stroke="#F7F8F5" strokeWidth="2" />
                <circle cx="22" cy="64" r="8" fill="#1F8A8A" stroke="#F7F8F5" strokeWidth="2" />
              </svg>
              <div className="tarjeta-ruta__texto">
                <strong>{lugar.id === 'hotel' ? 'Villavicencio, Meta' : ruta?.desdeTi ? 'Ruta desde tu ubicación' : `Ruta desde ${HOTEL.referencia}`}</strong>
                <span>{lugar.id === 'hotel' && !ruta?.desdeTi ? 'Fincas y quintas en todo el Llano' : (ruta?.desdeTi ? ruta.min : min) != null ? `${formatoMin(ruta?.desdeTi ? ruta.min : min)} en carro` : 'Calculando ruta…'}</span>
                <div className="fila">
                  <a className="boton-suave" href={linkGoogleMaps(lugar.coords)} target="_blank" rel="noreferrer">Google Maps</a>
                  <a className="boton-suave" href={linkWaze(lugar.coords)} target="_blank" rel="noreferrer">Waze</a>
                </div>
              </div>
            </div>
            )}
            {!modal && lugar.id !== 'hotel' && (
              <button className="enlace" onClick={onVerMapa}>
                <Icono nombre="mapa" size={16} grosor={2.2} /> Ver la ruta en el mapa
              </button>
            )}

            {lugar.precio && (
              <div className="fila-info">
                <Icono nombre="boleto" size={18} color="#193626" />
                Entrada: <strong>{lugar.precio}</strong>
              </div>
            )}


            {lugar.tip && (
              <div className="tip">
                <span className="tip__icono">
                  <Icono nombre="sol" size={18} color="#0F231A" grosor={2.2} />
                </span>
                <div>
                  <div className="sobretitulo sobretitulo--cafe">Tip Findea</div>
                  <p>{lugar.tip}</p>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="ficha__acciones">
          {lugar.id === 'hotel' ? (
            <a className="boton-primario boton-primario--whatsapp" href={linkWhatsapp('Hola Findea, quiero reservar una finca en el Llano.')} target="_blank" rel="noreferrer">
              <Icono nombre="whatsapp" size={20} color="#FFFFFF" grosor={2.2} />
              Reservar finca por WhatsApp
            </a>
          ) : (
            <a className="boton-primario" href={linkGoogleMaps(lugar.coords)} target="_blank" rel="noreferrer">
              <Icono nombre="navegar" size={20} color="#FFFFFF" grosor={2.2} />
              Cómo llegar
            </a>
          )}
        </div>
      </article>
    </div>
  );
}
