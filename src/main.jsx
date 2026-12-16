import React from 'react';
import ReactDOM from 'react-dom/client';
// Tipografías de la marca Findea (las mismas de la web)
import '@fontsource/tenor-sans';
import '@fontsource-variable/instrument-sans';
import '@fontsource/cormorant-garamond/500.css';
import '@fontsource/cormorant-garamond/600.css';
import '@fontsource/cormorant-garamond/500-italic.css';
import '@fontsource/cormorant-garamond/600-italic.css';
// Encabezado de lugares: script de pincel (Norican) + script con remates (Mr Dafoe); la serif itálica es Cormorant
import '@fontsource/norican';
import '@fontsource/mr-dafoe';
// Encabezado principal: "Descubre" en Pinyon Script y "VILLAVICENCIO" en Cormorant Garamond 400
import '@fontsource/pinyon-script';
import '@fontsource/cormorant-garamond/400.css';
// Serif itálica del título (se lee mejor que Cormorant en tamaño chico)
import '@fontsource/playfair-display/400-italic.css';
import '@fontsource/playfair-display/500-italic.css';
import { lazy, Suspense } from 'react';
import Bienvenida from './components/Bienvenida.jsx';
import { iniciarPantallaCompleta } from './utils/pantalla.js';
// El mapa (pesado) carga aparte: así la bienvenida sale al instante
const App = lazy(() => import('./App.jsx'));
import './styles.css';
import './bienvenida.css'; // animaciones de la pantalla de bienvenida
import './findea.css'; // capa de marca Findea y animaciones extra
import './pantalla.css'; // iPhone: de borde a borde, detrás de las barras de Safari

iniciarPantallaCompleta();

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Suspense fallback={null}>
      <App />
    </Suspense>
    <Bienvenida />
  </React.StrictMode>
);
