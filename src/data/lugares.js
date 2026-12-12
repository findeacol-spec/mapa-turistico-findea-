// ─────────────────────────────────────────────────────────────
//  DATOS DEL MAPA FINDEA — edita aquí lugares, planes y datos de Findea
// ─────────────────────────────────────────────────────────────
//  IMPORTANTE: las coordenadas de abajo son APROXIMADAS.
//  Reemplázalas por las que ya tienen en el proyecto actual.
//  Formato: [longitud, latitud]  (primero la longitud)
//
//  Campos de cada lugar:
//    id, nombre, frase (subtítulo corto), categoria, icono, arte,
//    coords, km y min (opcionales: si no están, se calculan con la ruta),
//    foto (opcional: ruta en /public, ej. '/fotos/malocas.jpg'),
//    descripcion, actividades (lista corta), horario, precio, tip
//    fotoPin (foto en la bolita del mapa), galeria (fotos y videos: ver Galeria.jsx)
// ─────────────────────────────────────────────────────────────

// Punto de partida del mapa (pin del flamenco). Por ahora es el centro de Villavicencio
// (Plaza de los Libertadores). Las distancias y rutas salen de aquí, o de la ubicación
// del cliente si da permiso. Se llama HOTEL por dentro para no cambiar todo el código.
export const HOTEL = {
  nombre: 'Findea',
  subtitulo: 'Fincas y quintas · Tu punto de partida',
  coords: [-73.6383132, 4.1515453], // Plaza de los Libertadores, Villavicencio
  referencia: 'el centro', // se lee: "12 km desde el centro"
  // Número de WhatsApp con indicativo, sin + ni espacios (313 202 4306)
  whatsapp: '573132024306',
  instagram: 'https://www.instagram.com/findea.col/',
  web: 'https://findea.co', // TODO: confirmar el dominio de la web
};

export const CATEGORIAS = [
  { id: 'todo', nombre: 'Todo', icono: 'mapa' },
  { id: 'naturaleza', nombre: 'Naturaleza', icono: 'hoja' },
  { id: 'cultura', nombre: 'Cultura llanera', icono: 'musica' },
  { id: 'parques', nombre: 'Parques', icono: 'agua' },
  { id: 'atardeceres', nombre: 'Atardeceres', icono: 'sol' },
  { id: 'servicios', nombre: 'Servicios', icono: 'bus' },
  { id: 'restaurantes', nombre: 'Restaurantes', icono: 'comida' },
  { id: 'compras', nombre: 'Centros comerciales', icono: 'bolsa' },
  { id: 'diversion', nombre: 'Diversión', icono: 'bandera' },
  { id: 'noche', nombre: 'Vida nocturna', icono: 'musica' },
];

export const LUGARES = [
  {
    id: 'tiuma',
    destacado: true, // lugar estrella: pin grande con foto
    nombre: 'Tiuma Park',
    frase: 'Parque temático del llano',
    categoria: 'parques',
    icono: 'agua',
    arte: 'agua',
    coords: [-73.49622, 4.05397], // ubicación real: km 15 vía Puerto López
    fotoPortada: '/Tiuma park/tiuma-portada.jpg', // foto en la tarjeta y arriba en la ficha
    fotoPin: '/Tiuma park/tiuma-pin.jpg', // foto en la bolita del mapa (de 'Entrada tropical al Parque Tiuma.png')
    // km y min se calculan solos con la ruta desde el hotel
    descripcion: 'Parque temático para pasar el día en familia, con agua, juegos y cultura del llano.',
    actividades: [
      { icono: 'agua', texto: 'Piscinas' },
      { icono: 'herradura', texto: 'Caballos' },
      { icono: 'musica', texto: 'Shows' },
      { icono: 'comida', texto: 'Comida' },
    ],
    horario: '[HORARIO]',
    precio: '[PRECIO]',
    tip: 'Lleva bloqueador y ropa de cambio.',
  },
  {
    id: 'ocarros',
    destacado: true, // lugar estrella: pin grande con foto
    nombre: 'Bioparque Los Ocarros',
    frase: 'Fauna de la Orinoquia',
    categoria: 'naturaleza',
    icono: 'ave',
    arte: 'garza',
    coords: [-73.608288, 4.186711], // ubicación real (Google Maps)
    fotoPortada: '/bioparque los ocarros/los ocarros.jpeg', // foto grande arriba en la ficha del lugar
    fotoPin: '/bioparque los ocarros/ocarros-logo-pin.jpg', // logo en la bolita del mapa (de 'portada logo.PNG')
    // Fotos y videos de la sección "Así se ve". Están en public/bioparque los ocarros/
    galeria: [
      { tipo: 'foto', src: '/bioparque los ocarros/los ocarros.jpeg', texto: 'Entrada al Bioparque' },
      { tipo: 'video', src: '/bioparque los ocarros/ocarros-video-1.mp4', poster: '/bioparque los ocarros/ocarros-video-1-portada.jpg', texto: 'Recorrido por el Bioparque' },
      { tipo: 'foto', src: '/bioparque los ocarros/puma.jpeg', texto: 'Jaguar' },
      { tipo: 'video', src: '/bioparque los ocarros/ocarros-video-2.mp4', poster: '/bioparque los ocarros/ocarros-video-2-portada.jpg' },
      { tipo: 'foto', src: '/bioparque los ocarros/persosos.jpeg' },
      { tipo: 'foto', src: '/bioparque los ocarros/imagen animal .PNG', texto: 'Nutria' },
      { tipo: 'foto', src: '/bioparque los ocarros/video 3 .PNG', texto: 'Bienparado' },
    ],
    // km y min se calculan solos con la ruta desde el hotel
    descripcion: 'Conoce de cerca los animales de la Orinoquia en un recorrido entre naturaleza.',
    actividades: [
      { icono: 'ave', texto: 'Aves' },
      { icono: 'hoja', texto: 'Senderos' },
      { icono: 'agua', texto: 'Lagos' },
      { icono: 'camara', texto: 'Fotos' },
    ],
    horario: '[HORARIO]',
    precio: '[PRECIO]',
    tip: 'Ve temprano: los animales están más activos.',
  },
  {
    id: 'piedra',
    destacado: true, // lugar estrella: pin grande con foto
    nombre: 'Piedra del Amor',
    frase: 'Mirador',
    categoria: 'atardeceres',
    icono: 'sol',
    arte: 'atardecer',
    coords: [-73.6788, 4.16991], // ubicación real: Buenavista, vía antigua a Bogotá km 7
    fotoPortada: '/mirador piedra del amor/imagen 4.PNG', // foto grande arriba en la ficha (la rana acostada)
    fotoPin: '/mirador piedra del amor/piedra-pin.jpg', // foto en la bolita del mapa (de 'imagen 4.PNG')
    // Fotos y videos de la sección "Así se ve". Están en public/mirador piedra del amor/
    galeria: [
      { tipo: 'foto', src: '/mirador piedra del amor/piedra-caballos.jpg' },
      { tipo: 'video', src: '/mirador piedra del amor/piedra-video.mp4', poster: '/mirador piedra del amor/piedra-video-portada.jpg' },
      { tipo: 'foto', src: '/mirador piedra del amor/imagen 1 .PNG' },
      { tipo: 'foto', src: '/mirador piedra del amor/imagen 4.PNG' },
    ],
    descripcion: 'Un mirador para ver caer el sol sobre el llano. El cierre perfecto del día.',
    actividades: [
      { icono: 'sol', texto: 'Atardecer' },
      { icono: 'camara', texto: 'Fotos' },
    ],
    horario: '[HORARIO]',
    precio: '[PRECIO]',
    tip: 'Llega 30 minutos antes del atardecer.',
  },
  // ─── Restaurantes ───
  {
    id: 'pachamama',
    destacado: true, // lugar estrella: pin grande con foto
    nombre: 'Pachamama Gastrobar',
    frase: 'Gastrobar campestre',
    categoria: 'restaurantes',
    icono: 'comida',
    arte: 'atardecer',
    coords: [-73.634926, 4.172007], // antigua vía Villavicencio - Restrepo
    instagram: 'https://www.instagram.com/pachamama_gastrobar/', // bolita de Instagram en la ficha
    fotoPin: '/pachamama/pachamama-pin.jpg', // logo en la bolita del mapa
    fotoPortada: '/pachamama/pachamama-portada.jpg', // foto grande arriba en la ficha
    posicionPortada: 'center 78%', // sube la foto para que el logo naranja quede arriba (más % = más arriba)
    // Fotos y videos de "Así se ve". Están en public/pachamama/
    galeria: [
      { tipo: 'foto', src: '/pachamama/pachamama-local.jpg' },
      { tipo: 'video', src: '/pachamama/pachamama-video-1.mp4', poster: '/pachamama/pachamama-video-1-portada.jpg' },
      { tipo: 'foto', src: '/pachamama/pachamama-comida.jpg' },
      { tipo: 'foto', src: '/pachamama/pachamama-brindis.jpg' },
      { tipo: 'video', src: '/pachamama/pachamama-video-2.mp4', poster: '/pachamama/pachamama-video-2-portada.jpg' },
      { tipo: 'foto', src: '/pachamama/pachamama-jardin.jpg' },
    ],
    descripcion: 'Gastrobar campestre en la antigua vía a Restrepo, con cerveza artesanal, cocina colombiana e internacional y vista a la ciudad.',
    actividades: [
      { icono: 'comida', texto: 'Comida' },
      { icono: 'musica', texto: 'Ambiente' },
      { icono: 'sol', texto: 'Vista' },
    ],
    horario: 'Mié a lun · desde 5 p. m.',
    precio: null,
    tip: 'Fines de semana abre hasta la 1 a. m.',
  },
  {
    id: 'avemaria',
    destacado: true, // lugar estrella: pin grande con foto
    nombre: 'Ave María',
    frase: 'Picadas y parrilla',
    categoria: 'restaurantes',
    icono: 'comida',
    arte: 'atardecer',
    coords: [-73.643121, 4.173567], // antigua vía Villavicencio - Restrepo
    instagram: 'https://www.instagram.com/avemaria_villavicencio/', // bolita de Instagram en la ficha
    fotoPin: '/ave maria/avemaria-pin.jpg', // logo en la bolita del mapa (de 'portada logo .PNG')
    fotoPortada: '/ave maria/avemaria-local.jpg', // foto grande arriba en la ficha
    // Fotos y videos de "Así se ve". Están en public/ave maria/
    galeria: [
      { tipo: 'foto', src: '/ave maria/avemaria-portada.jpg' },
      { tipo: 'video', src: '/ave maria/avemaria-video-1.mp4', poster: '/ave maria/avemaria-video-1-portada.jpg' },
      { tipo: 'foto', src: '/ave maria/avemaria-picada.jpg', texto: 'Picada' },
      { tipo: 'video', src: '/ave maria/avemaria-video-2.mp4', poster: '/ave maria/avemaria-video-2-portada.jpg' },
      { tipo: 'foto', src: '/ave maria/avemaria-local.jpg' },
      { tipo: 'video', src: '/ave maria/avemaria-video-3.mp4', poster: '/ave maria/avemaria-video-3-portada.jpg' },
      { tipo: 'video', src: '/ave maria/avemaria-video-4.mp4', poster: '/ave maria/avemaria-video-4-portada.jpg' },
    ],
    descripcion: 'Restaurante campestre de comida tradicional colombiana: picadas a tu gusto, carnes a la parrilla y música en vivo.',
    actividades: [
      { icono: 'comida', texto: 'Picadas' },
      { icono: 'musica', texto: 'Música en vivo' },
    ],
    horario: 'Mar a dom · desde las 4 p. m.',
    precio: null,
    tip: 'Pide la picada armada a tu gusto.',
  },
  // Kilombo (restaurante argentino): falta la ubicación exacta. Cuando la tengas, quita las // de este bloque.
  // {
  //   id: 'kilombo',
  //   nombre: 'Kilombo',
  //   frase: 'Restaurante argentino',
  //   categoria: 'restaurantes',
  //   icono: 'comida',
  //   arte: 'ciudad',
  //   coords: [-73.6290, 4.1420], // TODO: ubicación por confirmar (pásame el punto de Google Maps)
  //   descripcion: 'Cocina argentina: cortes a la parrilla y empanadas.',
  //   actividades: [{ icono: 'comida', texto: 'Parrilla' }],
  //   horario: '[HORARIO]',
  //   precio: null,
  //   tip: null,
  // },
  {
    id: 'vereda-carmen',
    nombre: 'Vereda El Carmen',
    frase: 'Caminata, arroyo y montaña',
    categoria: 'naturaleza',
    icono: 'hoja',
    arte: 'agua',
    coords: [-73.6760308, 4.1374415], // Arroyo Vereda El Carmen (Google Maps)
    descripcion: 'Vereda en el piedemonte, a pocos minutos de la ciudad: senderos, arroyos de agua fría y vista al llano.',
    actividades: [
      { icono: 'hoja', texto: 'Senderos' },
      { icono: 'agua', texto: 'Arroyo' },
      { icono: 'camara', texto: 'Fotos' },
    ],
    horario: '[HORARIO]',
    precio: '[PRECIO]',
    tip: 'Lleva ropa cómoda y algo para meterte al agua.',
  },
  {
    id: 'granja-floresta',
    nombre: 'Granja La Floresta',
    frase: 'Granja para ir en familia',
    categoria: 'naturaleza',
    icono: 'herradura',
    arte: 'garza',
    coords: [-73.3517854, 4.0372233], // Pompeya, Villavicencio (Google Maps)
    descripcion: 'Granja en la zona de Pompeya para conocer animales y pasar un día de campo llanero.',
    actividades: [
      { icono: 'herradura', texto: 'Animales' },
      { icono: 'hoja', texto: 'Campo' },
    ],
    horario: '[HORARIO]',
    precio: '[PRECIO]',
    tip: null,
  },
  {
    id: 'burrolandia',
    nombre: 'Burrolandia',
    frase: 'Granja de burritos',
    categoria: 'naturaleza',
    icono: 'herradura',
    arte: 'garza',
    coords: [-73.6001848, 4.1910317], // Km 6 vía Villavicencio - Restrepo (Google Maps)
    descripcion: 'Granja temática de burros a la salida hacia Restrepo, ideal para ir con niños.',
    actividades: [
      { icono: 'herradura', texto: 'Burritos' },
      { icono: 'camara', texto: 'Fotos' },
      { icono: 'hoja', texto: 'Naturaleza' },
    ],
    horario: '[HORARIO]',
    precio: '[PRECIO]',
    tip: 'Plan perfecto para ir con niños.',
  },
  {
    id: 'merecure',
    nombre: 'Merecure Beach',
    frase: 'Playa de río',
    categoria: 'parques',
    icono: 'agua',
    arte: 'agua',
    coords: [-73.2175002, 4.0666966], // Playa Merecure, La Porfía (Google Maps)
    descripcion: 'Playa de arena a la orilla del río, camino a Puerto López, para bañarse y pasar el día.',
    actividades: [
      { icono: 'agua', texto: 'Río' },
      { icono: 'sol', texto: 'Playa' },
    ],
    horario: '[HORARIO]',
    precio: '[PRECIO]',
    tip: 'Queda lejos: sal temprano y lleva bloqueador.',
  },
  {
    id: 'donyo',
    nombre: 'Mirador Don Yo',
    frase: 'Mirador y restaurante',
    categoria: 'atardeceres',
    icono: 'sol',
    arte: 'atardecer',
    coords: [-73.6805506, 4.166177], // Antigua vía a Bogotá, Buenavista (Google Maps)
    descripcion: 'Mirador en Buenavista con vista a todo Villavicencio y al llano. Muy bueno al atardecer.',
    actividades: [
      { icono: 'sol', texto: 'Atardecer' },
      { icono: 'comida', texto: 'Comida' },
      { icono: 'camara', texto: 'Fotos' },
    ],
    horario: '[HORARIO]',
    precio: '[PRECIO]',
    tip: 'Llega antes de las 5:30 p. m. para coger la mejor luz.',
  },
  {
    id: 'corculla',
    nombre: 'Corculla · Casa del Joropo',
    frase: 'Cultura llanera',
    categoria: 'cultura',
    icono: 'musica',
    arte: 'maloca',
    coords: [-73.6590735, 4.1558763], // Corporación Cultural Llanera (Google Maps)
    descripcion: 'Corporación Cultural Llanera: la casa del joropo, el arpa y las tradiciones del llano.',
    actividades: [
      { icono: 'musica', texto: 'Joropo' },
      { icono: 'camara', texto: 'Cultura' },
    ],
    horario: '[HORARIO]',
    precio: '[PRECIO]',
    tip: null,
  },
  {
    id: 'amarradero',
    nombre: 'El Amarradero del Mico',
    frase: 'Carne a la mamona · Sede principal',
    categoria: 'restaurantes',
    icono: 'comida',
    arte: 'atardecer',
    coords: [-73.6235892, 4.1659871], // Km 1 vía Restrepo (Google Maps)
    descripcion: 'Asadero tradicional de carne a la llanera y mamona. Esta es la sede principal.',
    actividades: [
      { icono: 'comida', texto: 'Mamona' },
      { icono: 'musica', texto: 'Ambiente llanero' },
    ],
    horario: '[HORARIO]',
    precio: '[PRECIO]',
    tip: 'Pide la mamona: es la especialidad de la casa.',
  },
  {
    id: 'amarradero-campestre',
    nombre: 'El Amarradero del Mico Campestre',
    frase: 'Carne a la mamona · Vía Puerto López',
    categoria: 'restaurantes',
    icono: 'comida',
    arte: 'atardecer',
    coords: [-73.5122568, 4.0603452], // Sede campestre, vía Puerto López (Google Maps)
    descripcion: 'La sede campestre del Amarradero sobre la vía a Puerto López: carne a la llanera en ambiente de campo.',
    actividades: [
      { icono: 'comida', texto: 'Mamona' },
      { icono: 'hoja', texto: 'Campestre' },
    ],
    horario: '[HORARIO]',
    precio: '[PRECIO]',
    tip: null,
  },
  {
    id: 'selvatico',
    nombre: 'Selvático',
    frase: 'Comida italiana en la naturaleza',
    categoria: 'restaurantes',
    icono: 'comida',
    arte: 'garza',
    coords: [-73.6567627, 4.1241008], // Vereda Buenos Aires Bajo (Google Maps)
    descripcion: 'Restaurante de comida italiana rodeado de naturaleza, a las afueras de la ciudad.',
    actividades: [
      { icono: 'comida', texto: 'Italiana' },
      { icono: 'hoja', texto: 'Naturaleza' },
    ],
    horario: '[HORARIO]',
    precio: '[PRECIO]',
    tip: null,
  },
  {
    id: 'siena',
    nombre: 'Siena',
    frase: 'Cafetería',
    categoria: 'restaurantes',
    icono: 'cafe',
    arte: 'ciudad',
    coords: [-73.6446935, 4.136762], // El Trapiche Plaza Gourmet, Calle 15 # 44-90 (TODO: confirmar que sea esta sede)
    descripcion: 'Cafetería para un buen café, postres y algo de comer en la ciudad.',
    actividades: [
      { icono: 'cafe', texto: 'Café' },
      { icono: 'comida', texto: 'Postres' },
    ],
    horario: '[HORARIO]',
    precio: '[PRECIO]',
    tip: null,
  },
  {
    id: 'murad',
    nombre: 'Murad Café',
    frase: 'Cafetería',
    categoria: 'restaurantes',
    icono: 'cafe',
    arte: 'ciudad',
    coords: [-73.6392955, 4.1527931], // Murad Café (Google Maps)
    descripcion: 'Cafetería con café de especialidad y repostería.',
    actividades: [
      { icono: 'cafe', texto: 'Café' },
      { icono: 'comida', texto: 'Repostería' },
    ],
    horario: '[HORARIO]',
    precio: '[PRECIO]',
    tip: null,
  },
  // ─── Centros comerciales ───
  {
    id: 'viva',
    nombre: 'Viva Villavicencio',
    frase: 'Centro comercial',
    categoria: 'compras',
    icono: 'bolsa',
    arte: 'ciudad',
    coords: [-73.6387639, 4.1247796], // Calle 7 # 45-185
    descripcion: 'Centro comercial con tiendas, Éxito, cine y plazoleta de comidas.',
    actividades: [
      { icono: 'bolsa', texto: 'Tiendas' },
      { icono: 'comida', texto: 'Comidas' },
    ],
    horario: 'Lun a sáb 10 a. m. – 9 p. m. · Dom 11 a. m. – 8 p. m.',
    precio: 'Gratis',
    tip: null,
  },
  {
    id: 'primavera',
    nombre: 'Primavera Urbana',
    frase: 'Centro comercial',
    categoria: 'compras',
    icono: 'bolsa',
    arte: 'ciudad',
    coords: [-73.64019, 4.13374], // Calle 15 # 40-01 (Av. Circunvalar)
    descripcion: 'El centro comercial más grande de la ciudad: tiendas, Cinemark, restaurantes y zonas verdes.',
    actividades: [
      { icono: 'bolsa', texto: 'Tiendas' },
      { icono: 'camara', texto: 'Cine' },
      { icono: 'comida', texto: 'Comidas' },
    ],
    horario: '10 a. m. – 8 p. m.',
    precio: 'Gratis',
    tip: null,
  },
  {
    id: 'unico',
    nombre: 'Único Outlet',
    frase: 'Centro comercial outlet',
    categoria: 'compras',
    icono: 'bolsa',
    arte: 'ciudad',
    coords: [-73.624838, 4.1287905], // Carrera 22 # 8C-67, Av. Puerto López
    descripcion: 'Centro comercial tipo outlet con marcas a buen precio, sobre la avenida Puerto López.',
    actividades: [{ icono: 'bolsa', texto: 'Outlet' }],
    horario: '10 a. m. – 8 p. m.',
    precio: 'Gratis',
    tip: null,
  },
  {
    id: 'unicentro',
    nombre: 'Unicentro Villavicencio',
    frase: 'Centro comercial',
    categoria: 'compras',
    icono: 'bolsa',
    arte: 'ciudad',
    coords: [-73.6339843, 4.1418503], // Avenida 40, Nuevo Maizaro
    descripcion: 'Centro comercial clásico de la ciudad sobre la Avenida 40: tiendas, cine y comidas.',
    actividades: [
      { icono: 'bolsa', texto: 'Tiendas' },
      { icono: 'camara', texto: 'Cine' },
      { icono: 'comida', texto: 'Comidas' },
    ],
    horario: '[HORARIO]',
    precio: 'Gratis',
    tip: null,
  },
  {
    id: 'villacentro',
    nombre: 'Villacentro',
    frase: 'Centro comercial',
    categoria: 'compras',
    icono: 'bolsa',
    arte: 'ciudad',
    coords: [-73.6377775, 4.1333076], // Avenida 40, La Esperanza
    descripcion: 'Centro comercial con almacén de cadena, tiendas y plazoleta de comidas.',
    actividades: [
      { icono: 'bolsa', texto: 'Tiendas' },
      { icono: 'comida', texto: 'Comidas' },
    ],
    horario: '[HORARIO]',
    precio: 'Gratis',
    tip: null,
  },
  // ─── Diversión ───
  {
    id: 'lagunaviva',
    nombre: 'Laguna Viva Karts',
    frase: 'Kartódromo',
    categoria: 'diversion',
    icono: 'bandera',
    arte: 'agua',
    coords: [-73.506031, 4.11486], // Kartódromo Laguna Viva, vía alterna a Puerto López
    descripcion: 'Pista de karts de más de 1 km para correr con amigos o en familia.',
    actividades: [{ icono: 'bandera', texto: 'Karts' }],
    horario: '[HORARIO]',
    precio: '[PRECIO]',
    tip: null,
  },
  {
    id: 'karts-cielo',
    nombre: 'Karts en el Cielo',
    frase: 'Karts en la montaña',
    categoria: 'diversion',
    icono: 'bandera',
    arte: 'atardecer',
    coords: [-73.6864963, 4.1593936], // Vía Samaria, finca El Cielo, Vereda Buenavista km 1 (Google Maps)
    descripcion: 'Pista de karts en la montaña, con vista a Villavicencio.',
    actividades: [
      { icono: 'bandera', texto: 'Karts' },
      { icono: 'sol', texto: 'Vista' },
    ],
    horario: 'Hasta las 6 p. m.',
    precio: '[PRECIO]',
    tip: null,
  },
  {
    id: 'cuatrimotos',
    nombre: 'Cuatrimotos Aventura',
    frase: 'Recorridos en cuatrimoto',
    categoria: 'diversion',
    icono: 'carro',
    arte: 'garza',
    coords: [-73.6390722, 4.1928376], // Cuatrimotos Aventura (Google Maps)
    descripcion: 'Recorridos en cuatrimoto por caminos y trochas del piedemonte.',
    actividades: [
      { icono: 'carro', texto: 'Cuatrimotos' },
      { icono: 'hoja', texto: 'Trochas' },
    ],
    horario: '[HORARIO]',
    precio: '[PRECIO]',
    tip: null,
  },
  // ─── Vida nocturna ───
  {
    id: 'capachos',
    destacado: true, // lugar estrella: pin grande con foto
    nombre: 'Los Capachos',
    frase: 'Rumba y comida llanera',
    categoria: 'noche',
    icono: 'musica',
    arte: 'atardecer',
    coords: [-73.65674, 4.10509], // Km 4 vía Acacías
    instagram: 'https://www.instagram.com/loscapachos/', // bolita de Instagram en la ficha
    fotoPin: '/capachos/capachos-pin.jpg', // logo en la bolita del mapa (de 'IMG_5590.PNG')
    fotoPortada: '/capachos/capachos-portada.jpg', // foto grande arriba en la ficha (sacada de un video)
    // Videos de "Así se ve". Están en public/capachos/
    galeria: [
      { tipo: 'video', src: '/capachos/capachos-video-1.mp4', poster: '/capachos/capachos-video-1-portada.jpg' },
      { tipo: 'video', src: '/capachos/capachos-video-2.mp4', poster: '/capachos/capachos-video-2-portada.jpg' },
      { tipo: 'video', src: '/capachos/capachos-video-3.mp4', poster: '/capachos/capachos-video-3-portada.jpg' },
    ],
    descripcion: 'La discoteca más tradicional de Villavicencio, con más de 20 años: música, picadas y mamona.',
    actividades: [
      { icono: 'musica', texto: 'Rumba' },
      { icono: 'comida', texto: 'Picadas' },
    ],
    horario: 'En la noche',
    precio: null,
    tip: 'Ideal para cerrar la noche llanera.',
  },
  {
    id: 'palosanto',
    nombre: 'Palo Santo',
    frase: 'Discoteca',
    categoria: 'noche',
    icono: 'musica',
    arte: 'ciudad',
    coords: [-73.6389021, 4.1394846], // Cra. 40 # 26B-47, zona de la Av. 40 (TODO: confirmar en Google Maps)
    descripcion: 'Discoteca para rumbear en la zona de la Avenida 40.',
    actividades: [
      { icono: 'musica', texto: 'Rumba' },
    ],
    horario: 'En la noche',
    precio: null,
    tip: null,
  },
  {
    id: 'perendengue',
    nombre: 'Perendengue',
    frase: 'Cantina bar',
    categoria: 'noche',
    icono: 'musica',
    arte: 'ciudad',
    coords: [-73.6379008, 4.1395745], // Cl. 26 # 38-124 (Google Maps)
    descripcion: 'Cantina bar con música popular y ambiente de despecho.',
    actividades: [
      { icono: 'musica', texto: 'Cantina' },
      { icono: 'comida', texto: 'Picadas' },
    ],
    horario: 'En la noche',
    precio: null,
    tip: null,
  },
];

// Planes armados. "hora: 'atardecer'" usa la hora real del atardecer de hoy.
export const PLANES = [
  {
    id: 'dia',
    nombre: 'Día completo',
    titulo: 'Un día de llano',
    resumen: 'Del Bioparque al atardecer',
    paradas: [
      { hora: '9:00 a. m.', lugar: 'ocarros' },
      { hora: '12:30 p. m.', titulo: 'Almuerzo llanero', frase: 'Mamona, carne a la llanera y jugo de arazá', icono: 'comida' },
      { hora: 'atardecer', lugar: 'piedra' },
    ],
  },
  {
    id: 'familia',
    nombre: 'En familia',
    titulo: 'Plan en familia',
    resumen: 'Animales, piscinas y compras',
    paradas: [
      { hora: '9:00 a. m.', lugar: 'ocarros' },
      { hora: '12:00 p. m.', lugar: 'tiuma' },
      { hora: '6:00 p. m.', lugar: 'primavera' },
    ],
  },
  {
    id: 'noche',
    nombre: 'Noche llanera',
    titulo: 'Noche llanera',
    resumen: 'Atardecer, cena y rumba',
    paradas: [
      { hora: 'atardecer', lugar: 'piedra' },
      { hora: '7:30 p. m.', lugar: 'avemaria' },
      { hora: '10:30 p. m.', lugar: 'capachos' },
    ],
  },
];

// Experiencia de Findea que aparece en Planes y en la pestaña Findea
export const EXPERIENCIA_HOTEL = {
  etiqueta: 'Experiencias Findea',
  titulo: 'Cabalgata llanera',
  texto: 'Atraviesa caños y sabana a caballo, como un llanero de verdad.',
  video: '/videos/cabalgatas.mp4',
  poster: '/videos/cabalgatas-poster.jpg',
  mensajeWhatsapp: 'Hola Findea, quiero reservar la cabalgata llanera.',
};

// Ficha de Findea (se abre al tocar el pin del flamenco en el mapa)
export const HOTEL_FICHA = {
  id: 'hotel',
  nombre: 'Findea',
  frase: 'Fincas y quintas en el Llano',
  categoria: 'hotel',
  icono: 'casa',
  arte: 'atardecer',
  coords: HOTEL.coords,
  videoPortada: '/videos/portada.mp4', // video que se ve arriba en la ficha
  fotoPortada: '/videos/portada-poster.jpg',
  instagram: HOTEL.instagram,
  galeria: [
    { tipo: 'video', src: '/videos/portada.mp4', poster: '/videos/portada-poster.jpg', texto: 'Fincas Findea' },
    { tipo: 'video', src: '/videos/cabalgatas.mp4', poster: '/videos/cabalgatas-poster.jpg', texto: 'Cabalgata llanera' },
    { tipo: 'video', src: '/videos/cultura.mp4', poster: '/videos/cultura-poster.jpg', texto: 'Cultura llanera' },
  ],
  descripcion: 'Fincas y quintas con piscina, zonas verdes y espacio para toda la familia. Desde tu finca, todo el Llano queda a pocos minutos: este mapa es tu guía.',
  actividades: [
    { icono: 'agua', texto: 'Piscina' },
    { icono: 'herradura', texto: 'Cabalgatas' },
    { icono: 'sol', texto: 'Atardeceres' },
    { icono: 'casa', texto: 'Fincas' },
  ],
  horario: null,
  precio: null,
  tip: null,
};

export const lugarPorId = (id) => (id === 'hotel' ? HOTEL_FICHA : LUGARES.find((l) => l.id === id));
