# Vietnam 5–21 de febrero de 2027

Itinerario interactivo de quince noches por Vietnam (Ho Chi Minh, delta del Mekong, Đà Nẵng, Hội An, Huế, Hà Nội, Ninh Bình y bahía de Hạ Long), pensado para el Tết, el Año Nuevo lunar, y publicado como página estática en GitHub Pages.

**Web:** https://andreshere00.github.io/vietnam-trip/

## Vuelos

| Tramo | Salida | Llegada |
| --- | --- | --- |
| Madrid → Ciudad Ho Chi Minh (SGN) | viernes 5 feb · 00:40 | sábado 6 feb · 01:10 |
| Ciudad Ho Chi Minh (SGN) → Madrid | domingo 21 feb · 02:30 | domingo 21 feb · 20:30 |

Horas locales de cada ciudad (Vietnam va 6 h por delante de Madrid). La ida dura 18 h 30 min y la vuelta 24 h; se sale de casa la noche del jueves 4 y se aterriza en Vietnam ya en mùng 1, tras la medianoche del Tết. Entre medias hay tres vuelos internos: Ho Chi Minh → Đà Nẵng (8 feb), Huế → Hà Nội (13 feb) y Hà Nội → Ho Chi Minh (20 feb).

## Las dos webs

- **Web principal (`web/`)**: React, TypeScript, Vite, Tailwind y componentes shadcn/ui. No copia datos: `web/plugins/legacy-data.ts` lee `legacy/assets/js/` al compilar y reutiliza la misma lógica de reservas; las fotos salen de `legacy/assets/img/`.
- **Hoteles reservados** (Reservas > Alojamiento, web principal): arriba, el total y lo que paga cada persona; cada tramo con hotel aparece como hecho y muestra foto (enlazada desde Booking, `img`), nombre, dirección, total, precio por noche, por persona y noche, y enlaces a Booking.com y al mapa. Se definen en `HOTELS` (`legacy/assets/js/book.js`); `est: 1` marca un total calculado por noches y pendiente de comprobar en Booking. Cada hotel admite `alts`, una lista de alternativas que se muestran debajo del elegido.
- **Descargar el itinerario** (Itinerario > Descargar): PDF (diálogo de impresión), Word (`.docx`) y PowerPoint (`.pptx`), generados en el navegador con las alternativas elegidas y con los colores del tema activo, claro u oscuro (`web/src/lib/itinerary.ts`, `export-word.ts`, `export-slides.ts`).
- **Vuelos internos comprados**: definidos con `bought` (salida, llegada, duración) en `LEGS` (`legacy/assets/js/book.js`); cuentan como reserva hecha.
- **Web anterior (`legacy/`)**: queda publicada en `/legacy/`. La elección de alternativas y las casillas «Reservado» se comparten por `localStorage`.

```bash
cd web && npm install && npm run dev     # desarrollo
cd web && npm run build                  # web/dist, estático y válido bajo cualquier subruta
```

Las secciones «Qué incluye», «Estilo», «Estructura» y «Cómo está construida» describen la web anterior; sus rutas son relativas a `legacy/`.

## Qué incluye

- **Noches de fiesta** en el plan base (copas en Hội An el miércoles 10 y Old Quarter de Hà Nội el jueves 18), **cena en barco por el río Sài Gòn** el sábado 6 y **Củ Chi + campo de tiro + compras y paseo por el Distrito 1** el domingo 7 (el delta del Mekong es una alternativa).
- **Junco navegando en la cabecera** de la portada: el barco de la escena cruza el río despacio (70 s por vuelta), vira en cada orilla y deja una pequeña estela, además de cabecear. Es solo CSS (`.voyage` y `.wake` en `assets/css/main.css`) y se detiene con «reducir movimiento».
- **Cinco páginas, una sola navegación** (ver la [auditoría UX](docs/auditoria-ux.md)): **Ruta** (`index.html`), **Eventos** (`eventos.html`), **Reservas** (`reservas.html`), **Itinerario** (`itinerario.html`, con la vista `linea.html`) y **Presupuesto y notas** (`presupuesto.html`). La barra es la misma en todas (`assets/js/shell.js` y `assets/css/shell.css`): en escritorio va arriba, fija, con las cinco secciones en pestañas; en el móvil las secciones pasan a una barra fija abajo, con icono y texto pequeño, y arriba quedan la marca, descargar, modo nocturno e «Índice».
- **Índice de cada página** (botón «Índice» arriba a la derecha): abre un panel lateral con las secciones del viaje y los apartados de la página (días, zonas, grupos de alternativas o fichas de reserva), cada uno con su color e icono, el estado («Hecho», «Pendiente») cuando lo hay y el apartado que se está leyendo marcado con «Estás aquí».
- **Lo esencial en la portada**: días que faltan para salir (o el día del viaje en el que estáis), reservas hechas con barra de progreso, presupuesto total y alternativas elegidas, y un único bloque destacado **«Siguiente paso»** con la reserva pendiente más urgente (seguro, vuelos internos, alojamientos, traslados y entradas, en ese orden; `VNB.pending()` en `assets/js/book.js`). Debajo, el aviso del Tết, los vuelos internacionales y la ruta.
- **Maletas y descanso en cada traslado**: los días con cambio de hotel o vuelo (6, 8, 9, 11, 13, 15, 16, 17 y 20) indican dónde quedan las maletas (consigna del hotel, maletero; en Ninh Bình y el crucero las maletas viajan con vosotros en coche de hotel a hotel) y reservan 30–45 min de ducha y descanso al llegar. El día 8 se adapta al vuelo de las 8:00 (Grab hacia las 5:00, maletas en el hotel de Đà Nẵng, siesta, Montañas de Mármol y playa de Mỹ Khê); el Museo de la Guerra pasa al día 20. El día 20 incluye una habitación de día en Ho Chi Minh (~€30, unos €10 por persona), que además aparece en Reservas > Entradas con enlaces de búsqueda (Klook, Google y Booking.com) y su casilla «Reservado».
- **Momentos clave del día**: en el itinerario, los vuelos, el aterrizaje, el embarque del crucero y la llegada a Madrid llevan la hora en una píldora rellena y la etiqueta «Clave».
- **Transiciones rápidas**: al cambiar de página el contenido entra en ~0,2 s desde el lado de la pestaña de destino y la barra se queda quieta (View Transitions entre documentos); las demás páginas se precargan al pasar el ratón o al pulsar (Speculation Rules). Las pestañas de Reservas y Eventos cambian con un fundido corto. Sin soporte, el contenido aparece con un fundido; con «reducir movimiento», sin animación.
- **Iconografía con Material Symbols** (Google Fonts) en eventos, costes, pestañas, opciones, flechas y secciones, para leer el itinerario de un vistazo. Se asignan por palabras clave del título en `assets/js/app.js` (bloque «Iconografía»).
- **Vista «Línea de tiempo»** del Itinerario (`linea.html`, con el selector «Días / Línea de tiempo»): cada día es un tramo de una línea de tiempo con sus paradas numeradas, y a la derecha un mapa fijo que sigue al día que se lee (o al pulsar su cabecera o un número). Muestra el plan con las alternativas que habéis elegido en Eventos o en cada día (la elección se comparte por `localStorage`). Cada día lleva «Otras opciones» con todas las alternativas y extras como ramas, con su minilínea de tiempo y un botón «Ver en el mapa» para previsualizar su recorrido (línea y pines discontinuos). Las paradas de las alternativas que no están en el plan base son aproximadas. Cada parada con lugar conocido lleva una **miniatura** con el número de fotos, que se agranda y muestra su autor y licencia al abrir el evento; al pasar el ratón por ella o por una parada del mapa sale la ficha con fotos, y al pulsarla se abre la galería; las alternativas (Sa Pa, Hà Giang, Cát Bà, Đà Lạt, Bà Nà, etc.) usan 22 fotos propias (`XIMG`). En móvil el mapa queda fijo arriba y se puede plegar.
- **Comida** (pestaña «Comida» de `reservas.html`): una guía de dónde comer en cada zona del itinerario elegido (Ho Chi Minh, Mekong, Hội An y Đà Nẵng, Huế, Hà Nội, Ninh Bình y Hạ Long, y Sa Pa, Hà Giang, Mai Châu, Cát Bà o Đà Lạt si elegís esas alternativas), con los platos típicos de cada zona y los sitios segmentados en tres tramos de precio por persona: **€ callejero** (hasta ~€5), **€€ medio** (~€5–15) y **€€€ especial** (desde ~€15). Los tres tramos de precio son también un filtro. Cada ficha lleva el tipo de sitio, qué pedir, precio orientativo, barrio y un enlace de búsqueda en Google Maps; las menciones de Michelin (Bib Gourmand, estrellas) proceden de las guías de 2023–2025. Avisa de que en Tết (5–10 feb) muchos locales de barrio cierran. Los datos están en `assets/js/food.js`; los nombres salen de guías públicas y los precios son estimaciones, así que hay que confirmar horarios y precios. Las direcciones solo se indican cuando constan en una fuente.
- **Reservar y descargar** (`reservas.html`): una página con cuatro pestañas (Estancia, Transporte, Entradas y Comida) que dependen de las alternativas elegidas; cada pestaña muestra cuántas reservas quedan pendientes y arriba va el progreso total. Los enlaces `reservas.html#estancia` abren una pestaña y `reservas.html#<id>` abre la de esa ficha y la resalta.
  - **Estancia**: cada tramo de alojamiento (con fechas de entrada y salida) con **4 categorías de precio** por habitación triple (económico, medio = plan base, confort, superior), 3 en homestays de montaña y en el crucero. Cada categoría abre una búsqueda en Booking.com con fechas, tres personas y rango de precio ya puestos, y otra en Google Hoteles. Muestra el coste por persona y la diferencia con el presupuesto.
  - **Transporte**: cada traslado del itinerario (vuelos internos, tren, autobús, coche, Grab) con **2–3 opciones**, precio, duración y enlaces de compra (Google Flights/Skyscanner y aerolínea, Vietnam Railways y Vexere, 12Go, Klook, Grab). Para los trenes indica cuándo se abre la venta (unos 60 días antes). Incluye una tarjeta de **seguro de viaje** con tres niveles (Esencial, Completo, Premium), enlaces a las webs de IATI, Intermundial, Heymondo, Mapfre y Allianz, avisos según las alternativas elegidas (moto en Hà Giang, trekking en Fansipan) y una casilla «Contratado» que cuenta como una reserva más.
  - **Entradas**: entradas y excursiones del itinerario elegido, con el mejor sitio para comprar cada una (web oficial cuando existe, o GetYourGuide, Viator y Klook), y lo que se paga en la taquilla. Filtro «Por reservar» / «En la entrada».
  - Cada ficha tiene una casilla «Reservado» (se guarda en `localStorage`; la del seguro, «Contratado», es la misma en Eventos y en Transporte y cuenta una sola vez). Al marcarla aparece un campo para pegar el enlace de la confirmación (correo, PDF o web del proveedor), también en `localStorage`, con un botón «Abrir confirmación»; el PDF del itinerario lo incluye como «reserva confirmada», y la línea de tiempo añade a cada día un bloque «Reservar para este día».
  - **Fotos en las fichas**: cada alojamiento, traslado y evento lleva a la izquierda el mismo carrusel de 2 a 4 fotos que la lista de actividades (en el móvil, encima), y en «Comida» cada zona junto a sus platos típicos. Son fotos de la ciudad, la ruta o el lugar, no de un hotel, transporte o restaurante concreto. Las claves están en el campo `ph` de `CITY`, `LEGS` y `EV` (`assets/js/book.js`) y de `ZONES` (`assets/js/food.js`); los eventos de alternativas sin `ph` usan las fotos de su alternativa. El seguro de viaje no lleva foto.
  - **Descargar itinerario**: icono de descarga (⬇) en la barra superior de todas las páginas. Ofrece calendario `.ics` (Google, Apple, Outlook; horas locales de cada lugar, y los alojamientos como eventos de día completo) , Word `.docx` (generado en el navegador, sin librerías: horas, actividades y enlaces de reserva de cada día), texto `.txt` y PDF (documento HTML con el estilo de la web que se abre para imprimir o guardar como PDF: horas, actividades y los enlaces principales de cada día: reserva en azul, mapa en punteado), todos con las alternativas elegidas.
- **Tres rutas completas por el norte** (15–19 feb), que se eligen como una sola unidad: Fansipan y excursión de día a Hạ Long, Mai Châu y noche en crucero, o Fansipan con más tiempo en Ninh Bình. Siempre hay una elegida; el mapa general, el clima, las reservas, la comida y el presupuesto la siguen. Se definen en `ALTS` (`assets/js/data.js`) con `north: true`.
- **Elección predilecta por defecto**: la web se abre con **Fansipan y Ninh Bình** ya elegida, marcada con ★ «Predilecta». Se cambia en cualquier momento y el botón «Restaurar elección recomendada» vuelve a ella. Se define con `pref: true` en `ALTS`.
- **Clima por zona** (medias históricas de febrero, no una previsión): cada día lleva una insignia con el rango de temperatura y, al abrirlo, una ficha con el tipo de tiempo (calor seco, calor húmedo, fresco con lloviznas, frío con niebla…), temperatura, humedad, lluvia y qué ropa llevar. Cada caso tiene su icono y su color; las alternativas que cambian de zona (Sa Pa, Hà Giang, Mai Châu, Đà Lạt, Bà Nà) cambian también el clima. La ruta general muestra el rango de cada base. Los datos están en el bloque `WX` de `assets/js/app.js`.
- **Barra de días**: la rueda del ratón sobre la barra la desplaza en horizontal; en el resto de la página, en vertical.
- **Plegar y desplegar**: los días empiezan plegados con un resumen de horas y actividades; se despliegan pulsando la cabecera, desde la barra de días o con «Desplegar todos / Plegar todos». Hay vista «Detallado» o «Compacto» (solo hora y título). El estado se guarda en el navegador.
- **Itinerario día a día**, con horarios y notas de cada actividad y una etiqueta con el día del calendario lunar (Giao thừa, Mùng 1… Rằm tháng Giêng).
- **Ruta general** con un mapa de Vietnam, las bases con sus noches y la tabla de etapas (vuelos, coche y tiempo).
- **Cada día en dos columnas**: a un lado el mapa (más pequeño y fijo al hacer scroll) y al otro un panel «Opciones del día» (plan base o alternativas con botones de opción, y extras con casillas), el itinerario y la «Información práctica» plegable. En pantallas estrechas se apilan con el plan delante: tiempo, opciones y actividades (con la hora encima del título), después el mapa y al final la «Información práctica»; la cabecera también se compacta para que la barra de días se vea sin bajar.
- **Mapas reales** con Leaflet y teselas de OpenStreetMap: ruta del día, pines numerados por tipo de lugar con su nombre (cada rótulo busca un lado libre para no pisar otros pines ni rótulos, y se oculta si no cabe), distancias por tramo y botón «Abrir en Google Maps» con la ruta. Si Leaflet no carga (sin conexión), se dibujan los esquemas SVG de respaldo.
- **Leyenda y distancias**: kilómetros y tiempo aproximado de cada tramo, con el total del día y una escala.
- **Opciones de transporte, entradas, comida, alojamiento y Tết** para cada día, con precios estimados. La pestaña «Tết» explica cierres, tradiciones y reservas.
- **Lista de actividades** por zona —sur, centro y norte— (pestaña «Actividades» de Eventos): todas las visitas y entradas del plan, con checkbox para marcar las que queréis hacer y las alternativas, que se eligen desde la misma lista. Se guarda en el navegador. Cada tarjeta lleva un **carrusel de 2 a 4 fotos** con flechas, puntos de paginación, contador, teclado (← →) y deslizamiento en el móvil, y el autor y la licencia de la foto visible; al pulsar la foto se abre la galería en esa misma foto. Las actividades sin lugar propio (p. ej. «Salida hacia Củ Chi») usan las fotos del evento más cercano del día.
- **Alternativas y extras elegibles en cada uno de los 17 días** (panel «Opciones del día» del Itinerario y pestaña «Alternativas» de Eventos), por ejemplo: compras en Hội An, Hà Nội y Ho Chi Minh; fiesta en Hà Nội y Bùi Viện; solo el Mekong en el día 7 (el plan base ya hace Củ Chi, campo de tiro y tarde de compras), Đà Lạt con la pagoda de las botellas (Linh Phước); crucero eco en Lan Hạ y Cát Bà; las tres rutas del norte. Además hay extras y cambios para los demás días (masaje, Bà Nà Hills, Cù Lao Chàm, tren a Huế, Tam Cốc, Bái Đính…). Para evitar el traslado con maletas del 12, hay «Huế en un día desde Hội An» (sin cambiar de hotel; el 13 se vuela de Đà Nẵng) y «Enviar las maletas por delante». También hay un plan B por el Tết para los días 6, 7 y 9 (templos, museos y excursiones cerrados): miradores y centros comerciales, delta en coche privado, día de ciudad y Hội An sin tiendas. Cada una indica su efecto en el presupuesto, que se recalcula, y la elección se guarda en el navegador. Las tarjetas de «Alternativas» llevan el mismo carrusel de fotos que la lista de actividades: las de los lugares de sus eventos o, si no tienen, unas fijadas a mano de la ciudad o la zona.
- **Presupuesto** por día y total (entradas, transporte, vuelos internos, comida y alojamiento), por persona.
- **Fotos, fichas «por qué ir» y galería** de casi cada evento: cada lugar tiene de 2 a 4 fotos (unas 240 en total, Củ Chi incluido). En el itinerario se ve una miniatura grande con el número de fotos; al pasar el ratón (o enfocar) por un evento o un pin del mapa aparece una ficha con la foto principal, las demás en tira, el texto y el crédito. Al pulsar (o tocar en el móvil) se abre una galería a pantalla grande con flechas, miniaturas, teclado (← →, Esc) y deslizamiento, el crédito de cada foto, un enlace a Google Maps y, si se abre desde un pin, el botón «Ir al evento», que despliega el día, lleva hasta el evento y lo resalta. La lógica y los estilos están en `assets/js/gallery.js`, que comparten todas las páginas (incluido el carrusel `VNG.carousel` de las tarjetas).
- **Recorrido día a día**: la navegación fija marca el día visible, muestra el progreso del scroll y cada tarjeta enlaza con el día siguiente.
- **Modo nocturno** con botón en la barra superior de todas las páginas, que recuerda tu elección y respeta la preferencia del sistema.
- **Diseño adaptado al móvil**: mapas, tablas y fichas se adaptan a pantallas estrechas (la ficha se muestra como panel inferior).

## Estilo

La paleta sale de la bandera de Vietnam —rojo y amarillo de la estrella— sobre un fondo gris claro neutro de alto contraste. El viaje se divide en **tres zonas con un color cada una**: **sur** (Ho Chi Minh y Mekong, rojo, `--sur`), **centro** (Hội An y Huế, dorado, `--centro`) y **norte** (Hà Nội, Ninh Bình y Hạ Long, índigo, `--norte`); los tokens de color están solo en `assets/css/shell.css`. Verde jade, turquesa, loto y púrpura quedan para categorías (tipos de lugar en el mapa, partidas del presupuesto). Titulares y texto usan **Inter**, una tipografía sans-serif muy legible que cubre los signos diacríticos del vietnamita. Los farolillos, los karst y el junco de la cabecera son SVG propios.

## Estructura

```
.
├── index.html        # Ruta (portada): lo esencial, siguiente paso, vuelos y mapa de la ruta
├── eventos.html      # Eventos: alternativas y lista de actividades
├── reservas.html     # Reservas: pestañas Estancia, Transporte, Entradas y Comida
├── itinerario.html   # Itinerario: los 17 días con mapa, opciones, clima y costes
├── linea.html        # Itinerario, vista «Línea de tiempo» con las alternativas como ramas y un mapa
├── presupuesto.html  # Presupuesto y notas del viaje
├── assets/js/shell.js  # navegación común (barra, barra inferior en el móvil, índice, tema, transiciones)
├── assets/js/days.js   # texto de cada día (VN.DAYS_HTML): lo leen itinerario, presupuesto, línea de tiempo y descargas
├── assets/js/app.js    # mapas, días, alternativas, actividades, presupuesto y clima (cada bloque se monta si su página lo tiene)
├── assets/js/data.js   # datos compartidos del viaje (lugares, mapas, alternativas, costes)
├── assets/js/book.js   # reservas (alojamiento, traslados, entradas), comida, pendientes y descarga del itinerario
├── assets/js/food.js   # datos de comida: zonas, platos típicos y restaurantes por tramo de precio
├── assets/js/gallery.js  # fotos de cada lugar: ficha al pasar el ratón, galería al pulsar y carrusel de las tarjetas
├── assets/css/shell.css  # tokens de color, barra de navegación, índice, bloques de énfasis y transiciones
├── assets/css/main.css   # días, mapas, alternativas, actividades y presupuesto
├── assets/css/sub.css    # fichas de reservas.html
├── assets/img/  # fotos de los lugares (Wikimedia Commons): la principal (≤ 800 px) y las de la galería, `<clave>-N.jpg` (1000 px)
├── docs/auditoria-ux.md  # auditoría UX que motivó la reorganización
├── CREDITS.md   # autores y licencias de las fotos
├── .gitignore
└── README.md
```

No hay paso de compilación. Las peticiones externas son las fuentes de Google Fonts (Inter y los iconos Material Symbols), Leaflet 1.9.4 desde unpkg (con integridad SRI) y las teselas de OpenStreetMap; sin conexión, el navegador usa fuentes de respaldo y los mapas SVG.

Cada página declara cuál es con `<html data-page="…">`, carga `shell.css`, `shell.js` en `<head>` y llama a `VNS.bar()` justo tras `<body>` para pintar la barra antes del contenido. Al cambiar un CSS o JS, subid el `?v=` de los enlaces en los seis HTML.

## Cómo está construida

`assets/js/days.js` contiene el texto de cada día como HTML (`VN.DAYS_HTML`) y `assets/js/app.js` genera mapas, costes y presupuesto a partir de unos bloques de datos. En `itinerario.html` los días se pintan en `#dias`; en las demás páginas se cargan ocultos, solo para calcular costes y alternativas, sin mapas. Los bloques `NAMES`, `COST`, `P`, `MAPS`, `PLACE`, `PH`, `GAL`, `XIMG`, `EVP`, `AG` y `ALTS` viven en `assets/js/data.js` (`linea.html` guarda además en su propio `<script>` las coordenadas aproximadas `XP`); el resto, al inicio de `assets/js/app.js`:

| Bloque | Qué define |
| --- | --- |
| `COST` | Costes por evento de cada día (`act`, `trans`, `fly`, `food`), en euros por persona. Se asocian por orden de aparición. |
| `EXTRA` | Gastos del día que no pertenecen a un evento (desayunos, cafés, taxis). |
| `LODGE` y `NOLODGE` | Precio de la habitación doble por noche y días sin noche. Con `PAX = 3` se cobra como triple (+30 %, `TRIPLE`) y se reparte entre tres. |
| `FLIGHT` | Precio del billete Madrid–Ho Chi Minh por persona, ida y vuelta (€460, ya comprado). |
| `OPTS` | Opciones de transporte, entradas, comida, alojamiento y Tết de cada día. |
| `P` | Puntos del mapa con longitud y latitud. |
| `PLACE`, `PH`, `GAL`, `XIMG`, `EVP` | Foto y texto «por qué ir» de cada lugar, créditos de las fotos, fotos extra de la galería de cada lugar (`[archivo, autor, licencia]`), fotos de los puntos que solo salen en alternativas y lugar asociado a cada evento. |
| `COAST`, `BORDER`, `RIVERS`, `LAKES`, `ISL`, `ROADS`, `GEO` | Geografía del mapa: costa, frontera, ríos, lagos, islotes de Hạ Long, carreteras y rótulos. |
| `MAPS` | Mapa de cada día: encuadre, ruta, etiquetas y modo de transporte (`car`, `walk`, `bike`, `boat`). |
| `OV`, `STAGES` | Mapa y tabla de la ruta general. |
| `AG` | Punto de cada evento de las alternativas, en orden; con él se sitúan en el mapa de la línea de tiempo y se eligen sus fotos (`altImgs`). |
| `ALTS` | Alternativas y extras: `kind` (`swap` sustituye el plan base de esos días, `add` añade actividades), eventos con hora y coste, gastos sueltos y precio de la habitación. `noadd` impide combinarlas con extras y `req` exige elegir otra antes. `img` fija sus fotos (claves de `assets/img`) cuando sus eventos no tienen un lugar con foto (eSIM, masaje, planes B del Tết…). |

Las distancias se calculan con la fórmula de Haversine sobre la ruta, multiplicadas por un factor para aproximar el trazado por carretera. Se puede fijar una velocidad media por mapa con `speed` (por ejemplo, en el paso de Hải Vân).

### Editar el itinerario

1. Cambia el texto del evento en la sección del día (`<section class="day" id="...">`) dentro de `assets/js/days.js`.
2. Ajusta su coste en `COST` (el orden del array es el de los eventos) y su lugar en `EVP`.
3. Si cambia una parada, edita su punto en `P`, la ruta del día en `MAPS` y, si tiene foto, su entrada en `PLACE` (y, para la galería, sus fotos extra en `GAL` y su crédito en `CREDITS.md`).
4. Sirve la carpeta y abre `itinerario.html` y `presupuesto.html` para comprobar el mapa, la leyenda y el presupuesto.

## Probar en local

Abre `legacy/index.html` directamente en el navegador, o sirve la carpeta:

```bash
python3 -m http.server 8000 --directory legacy
```

Después visita http://localhost:8000.

## Despliegue

La web se publica con GitHub Actions (`.github/workflows/pages.yml`): cada `git push` a `main` compila `web/`, añade `legacy/` y despliega. En los ajustes del repositorio, Pages → Source debe ser «GitHub Actions».

## Supuestos y límites

- Precios en euros por persona, suponiendo tres viajeros (`PAX = 3`) que comparten taxi, coche y habitación triple (la doble +30 %); el transporte en coche o taxi sale a un tercio por persona (2/3 de lo previsto para dos), y un cambio de 1 € ≈ 30.000 ₫. Son estimaciones y conviene confirmarlos en las webs oficiales antes de viajar.
- El billete de avión a Vietnam (€460 por persona, ya comprado) va aparte del total diario. El presupuesto incluye además tres vuelos internos y 15 noches de alojamiento, con recargo por el Tết.
- No incluye eSIM, seguro (los precios de la tarjeta de seguro son rangos orientativos para 17 días, sin cotizar), propinas ni compras personales.
- El Tết Đinh Mùi cae el sábado 6 de febrero de 2027 y el 20 de febrero es Rằm tháng Giêng. Según el aviso del Ministerio del Interior vietnamita ([Bộ Nội vụ, 2027](https://cafef.vn/bo-noi-vu-thong-bao-chi-tiet-lich-nghi-tet-am-lich-quoc-khanh-2027-188261010120450778.chn)), el descanso oficial va del 4 al 10 de febrero; los horarios reales de museos y restaurantes cambian, así que conviene comprobarlos unos días antes.
- Los españoles pueden entrar en Vietnam sin visado hasta 45 días (exención vigente hasta marzo de 2028, según [Tuoi Tre News](https://news.tuoitre.vn/vietnam-to-extend-visa-exemption-for-citizens-of-12-countries-until-2028-10385082.htm)). Confírmalo en la web del Ministerio de Exteriores antes de volar.
- Los precios de las alternativas son estimaciones. El campo de tiro de Củ Chi cobra la bala aparte (unos 60.000 ₫) y la edad mínima varía según el operador; el paquete de Hà Giang con easy rider ronda los US$150–425 según grupo y alojamiento; Bhaya/The Au Co se anuncian como ecológicos, pero conviene confirmarlo con el operador. Fuentes: [Cu Chi Tunnels, shooting range price list](https://www.thisboundlessworld.com/?p=2850), [Bhaya Cruises](https://vietnam.travel/things-to-do/sustainable-cruising-bhaya-cruises), [Linh Phuoc Pagoda](https://vietnamdiscovery.com/dalat/attractions/linh-phuoc-pagoda/).
- El clima son medias históricas aproximadas de febrero (temperatura, humedad y días de lluvia por zona) y puede variar mucho de un año a otro; consulta la previsión unos días antes de salir.
- Los mapas son esquemas con trazados aproximados. Sirven para orientarse, no para navegar, y la posición de algunos puntos (el delta, la bahía de Hạ Long y el aeropuerto) es aproximada.
- Reservas: los enlaces son de búsqueda o de la web de cada proveedor, sin comisiones ni afiliación. Se comprobó que existen la web de entradas de Huế (`eticket.hueworldheritage.org.vn`), la de Vietnam Railways (`dsvn.vn`) y las fichas de Klook, Booking.com y Headout enlazadas; las demás (Teatro Thăng Long, Skydeck, 12Go, Vexere, Grab, Xanh SM, eSIM y las aseguradoras) son direcciones habituales que conviene comprobar; las coberturas, los precios y el plazo para contratar la anulación (a menudo 24 h–7 días tras reservar) dependen de cada póliza. Las entradas del Fansipan y de Bà Nà enlazan a la guía de compra de Sun World (Sun Paradise Land), cuyo carácter oficial no se pudo confirmar. Los precios de alojamiento, transporte y excursiones son rangos orientativos; las categorías de hotel usan umbrales de precio de la habitación triple. Los billetes de tren se abren «unos 60 días» antes según las fuentes consultadas ([Seat61](https://seat61.com/Vietnam.htm), 12Go). Los precios típicos de los cruceros de Hạ Long (US$110–320 por persona y noche según categoría) son más altos que los ~€87 por persona que cuenta el presupuesto base.
- Las fotos son de Wikimedia Commons y se acreditan en [CREDITS.md](CREDITS.md).
