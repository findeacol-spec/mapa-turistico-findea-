import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Icono from './Icono.jsx';

// ─────────────────────────────────────────────────────────────
//  Galería "Así se ve": fotos y videos de un lugar.
//  Se llena desde lugares.js con el campo `galeria`:
//    { tipo: 'foto',    src: '/lugares/ocarros/1.jpg', texto: 'Opcional' }
//    { tipo: 'video',   src: '/lugares/ocarros/recorrido.mp4', poster: '/lugares/ocarros/portada.jpg' }
//    { tipo: 'youtube', id: 'ID_DEL_VIDEO' }   (lo que va después de v= en el link)
//    { tipo: 'instagram', id: 'DSw943dgrFF' }  (lo que va después de /reel/ o /p/ en el link)
// ─────────────────────────────────────────────────────────────

const url = (src) => encodeURI(src);
const miniaturaYoutube = (id) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;

function Miniatura({ item }) {
  if (item.tipo === 'instagram') {
    return item.poster ? (
      <img src={url(item.poster)} alt="" loading="lazy" />
    ) : (
      <span className="galeria__insta">
        <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="0.6" fill="#FFFFFF" />
        </svg>
        <span>Reel</span>
      </span>
    );
  }
  if (item.tipo === 'youtube') return <img src={miniaturaYoutube(item.id)} alt="" loading="lazy" />;
  if (item.tipo === 'video') {
    return item.poster ? (
      <img src={url(item.poster)} alt="" loading="lazy" />
    ) : (
      // Sin portada: muestra un cuadro del video
      <video src={`${url(item.src)}#t=0.5`} preload="metadata" muted playsInline />
    );
  }
  return <img src={url(item.src)} alt={item.texto || ''} loading="lazy" />;
}

function Visor({ items, inicio, onCerrar, nombre }) {
  const pista = useRef(null);
  const [actual, setActual] = useState(inicio);

  // Abrir en la foto o video que tocaron
  useEffect(() => {
    const p = pista.current;
    if (p) p.scrollLeft = inicio * p.clientWidth;
  }, [inicio]);

  // Teclado: Escape cierra solo el visor; flechas pasan
  useEffect(() => {
    const tecla = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onCerrar();
      } else if (e.key === 'ArrowRight') ir(actual + 1);
      else if (e.key === 'ArrowLeft') ir(actual - 1);
    };
    window.addEventListener('keydown', tecla, true);
    return () => window.removeEventListener('keydown', tecla, true);
  });

  // Que no se mueva la página de fondo
  useEffect(() => {
    const antes = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = antes;
    };
  }, []);

  const ir = (i) => {
    const p = pista.current;
    if (!p) return;
    const n = Math.max(0, Math.min(items.length - 1, i));
    p.scrollTo({ left: n * p.clientWidth, behavior: 'smooth' });
  };

  // Al deslizar: actualizar el contador y pausar los videos que ya no se ven
  const alDeslizar = () => {
    const p = pista.current;
    const i = Math.round(p.scrollLeft / p.clientWidth);
    if (i !== actual) {
      setActual(i);
      p.querySelectorAll('video').forEach((v) => v.pause());
      p.querySelectorAll('iframe').forEach((f) => f.contentWindow?.postMessage('{"event":"command","func":"pauseVideo","args":""}', '*'));
    }
  };

  // Va directo en la página (no dentro de la ficha) para que tape toda la pantalla
  return createPortal(
    <div className="visor" role="dialog" aria-modal="true" aria-label={`Fotos y videos de ${nombre}`}>
      <div className="visor__barra">
        <button className="visor__cerrar" aria-label="Cerrar" onClick={onCerrar}>
          <Icono nombre="cerrar" size={22} color="#FFFFFF" grosor={2.4} />
        </button>
      </div>

      <div className="visor__pista" ref={pista} onScroll={alDeslizar}>
        {items.map((item, i) => (
          <figure className="visor__slide" key={i}>
            {item.tipo === 'instagram' ? (
              <iframe
                className="visor__insta"
                src={`https://www.instagram.com/reel/${item.id}/embed/`}
                title={item.texto || `Reel de ${nombre}`}
                allow="autoplay; encrypted-media; fullscreen"
                allowFullScreen
                loading="lazy"
              />
            ) : item.tipo === 'youtube' ? (
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${item.id}?enablejsapi=1&playsinline=1&rel=0`}
                title={item.texto || `Video de ${nombre}`}
                allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                allowFullScreen
                loading="lazy"
              />
            ) : item.tipo === 'video' ? (
              <video src={url(item.src)} poster={item.poster ? url(item.poster) : undefined} controls playsInline preload="metadata" />
            ) : (
              <img src={url(item.src)} alt={item.texto || nombre} loading={Math.abs(i - inicio) <= 1 ? 'eager' : 'lazy'} />
            )}
            {item.texto && <figcaption>{item.texto}</figcaption>}
          </figure>
        ))}
      </div>

      {items.length > 1 && (
        <>
          <button className="visor__flecha visor__flecha--izq" aria-label="Anterior" onClick={() => ir(actual - 1)} disabled={actual === 0}>
            <Icono nombre="atras" size={34} color="#FFFFFF" grosor={1.8} />
          </button>
          <button
            className="visor__flecha visor__flecha--der"
            aria-label="Siguiente"
            onClick={() => ir(actual + 1)}
            disabled={actual === items.length - 1}
          >
            <Icono nombre="atras" size={34} color="#FFFFFF" grosor={1.8} />
          </button>
        </>
      )}

      <span className="visor__contador" aria-live="polite">
        {actual + 1} / {items.length}
      </span>
    </div>,
    document.body
  );
}

export default function Galeria({ items, nombre }) {
  const [abierto, setAbierto] = useState(null);
  if (!items?.length) return null;
  const videos = items.filter((i) => i.tipo !== 'foto').length;
  const fotos = items.length - videos;

  return (
    <section className="galeria">
      <div className="galeria__cabecera">
        <div className="sobretitulo">Así se ve</div>
        <span className="galeria__cuenta">
          {[fotos && `${fotos} ${fotos === 1 ? 'foto' : 'fotos'}`, videos && `${videos} ${videos === 1 ? 'video' : 'videos'}`]
            .filter(Boolean)
            .join(' · ')}
        </span>
      </div>
      <div className="galeria__fila">
        {items.map((item, i) => (
          <button
            key={i}
            className={`galeria__mini ${i === 0 ? 'galeria__mini--grande' : ''} ${item.tipo !== 'foto' ? 'galeria__mini--video' : ''}`}
            onClick={() => setAbierto(i)}
            aria-label={`${item.tipo === 'foto' ? 'Ver foto' : 'Ver video'} ${i + 1} de ${nombre}`}
          >
            <Miniatura item={item} />
            {item.tipo !== 'foto' && (
              <span className="galeria__play" aria-hidden="true">
                <span className="galeria__play-vidrio" />
                <svg width="36" height="36" viewBox="0 0 24 24">
                  <path
                    d="M7 4.5v15a1 1 0 0 0 1.52.85l12-7.5a1 1 0 0 0 0-1.7l-12-7.5A1 1 0 0 0 7 4.5z"
                    fill="rgba(255, 255, 255, 0.22)"
                    stroke="rgba(230, 240, 234, 0.8)"
                    strokeWidth="1"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            )}
          </button>
        ))}
      </div>
      {abierto !== null && <Visor items={items} inicio={abierto} nombre={nombre} onCerrar={() => setAbierto(null)} />}
    </section>
  );
}
