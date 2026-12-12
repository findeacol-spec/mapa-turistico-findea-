# Descubre Villavicencio · Mapa turístico de Findea

Mapa turístico del Llano para los clientes de **Findea** (fincas y quintas): qué hacer, dónde comer,
los mejores atardeceres y planes armados, todo cerca de su finca.
Hecho con **Vite + React + MapLibre** (mapa gratuito de OpenFreeMap, sin API key).
Basado en el mapa del Hotel Rosalinda, con la marca, colores y letras de Findea.

## Correrlo

```bash
npm install
npm run dev
```

Abre la dirección que sale en la terminal (normalmente http://localhost:5173).
Para verlo en el celular, conéctalo al mismo WiFi y abre la dirección "Network".

## Qué editar

Todo el contenido está en **`src/data/lugares.js`**:

- `HOTEL`: datos de Findea (nombre, WhatsApp, Instagram) y el **punto de partida** del mapa
  (`coords`, hoy la Plaza de los Libertadores). Las distancias y rutas salen de ahí,
  o de la ubicación del cliente si da permiso.
- `LUGARES`: cada lugar con nombre, frase, categoría, coordenadas `[longitud, latitud]`, horario, precio, tip,
  fotos y videos. Los textos entre corchetes como `[HORARIO]` o `[PRECIO]` son para poner el dato real.
- `PLANES`: los planes armados (Día completo, En familia, Noche llanera). `hora: 'atardecer'` usa la hora real.
- `EXPERIENCIA_HOTEL`: la experiencia de Findea que se muestra con video (la cabalgata).
- `HOTEL_FICHA`: la ficha que se abre al tocar el flamenco en el mapa.

Marca: `public/marca/` (logo y flamenco). Videos: `public/videos/`.
Colores, letras y animaciones de Findea: `src/findea.css` (manda sobre `src/styles.css`).

## Qué tiene

- Bienvenida "el mapa Findea se dibuja": relieve, pines dorados, rutas turquesa y el flamenco en una brújula (sin fotos de ningún lugar, sirve para cualquier destino). Se edita en `src/components/Bienvenida.jsx` y `src/bienvenida.css`.
- Vuelo de entrada al mapa y pines que caen en cascada.
- Ruta por carretera que se dibuja y "camina" hasta el lugar (servidor público de OSRM).
- Ficha de cada lugar con fotos, videos, "Cómo llegar" (Google Maps / Waze) y guardados.
- Planes armados y la experiencia Findea con reserva por WhatsApp.
- Versión celular (menos de 900 px) y versión computador.

## Publicar en Vercel

Sube la carpeta a GitHub e impórtala en Vercel (detecta Vite solo): build `npm run build`, salida `dist`.
