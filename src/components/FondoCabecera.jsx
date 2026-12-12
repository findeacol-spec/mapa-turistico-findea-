import { useState } from 'react';
import { CieloAtardecer } from './Ilustraciones.jsx';

// Imagen de fondo de la cabecera (está en la carpeta /public).
// Si le cambias el nombre al archivo, cámbialo aquí también.
export const IMAGEN_FONDO = '/cabecera-finca.jpg'; // piscina de una finca Findea con vista al llano

// Si la imagen no carga, se muestra el atardecer ilustrado.
export default function FondoCabecera({ className, alto, curva = true }) {
  const [falla, setFalla] = useState(false);
  if (falla) return <CieloAtardecer className={className} alto={alto} curva={curva} />;
  return (
    <img
      src={encodeURI(IMAGEN_FONDO)}
      alt=""
      aria-hidden="true"
      className={className}
      onError={() => setFalla(true)}
      style={{
        objectFit: 'cover',
        objectPosition: 'center 55%',
        borderBottomLeftRadius: curva ? '50% 26px' : 0,
        borderBottomRightRadius: curva ? '50% 26px' : 0,
      }}
    />
  );
}
