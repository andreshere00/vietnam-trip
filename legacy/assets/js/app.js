/* Lógica de las páginas Ruta, Eventos, Itinerario y Presupuesto: mapas, días, alternativas, actividades y presupuesto.
   Cada bloque solo se monta si su contenedor existe en la página. */
(function () {
  var $id = function (i) { return document.getElementById(i); };
  /* Días: en Itinerario se pintan en #dias; en el resto de páginas se cargan ocultos solo para calcular costes y alternativas */
  var DAYS = $id('dias'), SHOW = !!DAYS;
  if (!DAYS) { DAYS = document.createElement('div'); DAYS.hidden = true; DAYS.id = 'dias-data'; document.body.appendChild(DAYS); }
  DAYS.insertAdjacentHTML('beforeend', VN.DAYS_HTML);
  var NS = 'http://www.w3.org/2000/svg';
  var LBL = { act: 'Entradas', trans: 'Transporte', fly: 'Vuelos int.', food: 'Comida', lodge: 'Alojamiento' };
  var CHIP = { act: 'Entradas', trans: 'Transporte', fly: 'Vuelo', food: 'Comida' };
  var KEYS = ['act', 'trans', 'fly', 'food', 'lodge'];
  /* Viajeros: con 3 personas el coche o taxi se reparte entre 3 (el transporte por persona baja a 2/3) y la habitación pasa a triple (+30 % sobre la doble). Poned PAX = 2 para volver a dos viajeros. */
  var PAX = 3, TRIPLE = 1.3;
  var pxv = function (k, v) { return k === 'trans' ? v * 2 / PAX : v; };
  var roomPP = function (room) { return PAX === 2 ? room / 2 : room * TRIPLE / PAX; };
  var roomTxt = function (room) { return PAX === 2 ? 'habitación doble a ~' + eur(room) : 'habitación triple a ~' + eur(room * TRIPLE) + ' (doble de ' + eur(room) + ' + 30 % por la tercera cama)'; };
  /* Habitación doble por noche (€), repartida entre las personas del grupo. El 20 y el 21 no hay noche: el vuelo a Madrid sale a las 2:30 del domingo 21. */
  var LODGE = {
    vie5: { room: 55, n: 'Distrito 1, Ho Chi Minh; noche del 5, con entrada de madrugada' }, sab6: { room: 55, n: 'Distrito 1, Ho Chi Minh' }, dom7: { room: 55, n: 'Distrito 1, Ho Chi Minh' },
    lun8: { room: 55, n: 'Hội An' }, mar9: { room: 55, n: 'Hội An' }, mie10: { room: 55, n: 'Hội An' }, jue11: { room: 55, n: 'Hội An' },
    vie12: { room: 45, n: 'Huế' }, sab13: { room: 52, n: 'Old Quarter, Hà Nội' }, dom14: { room: 52, n: 'Old Quarter, Hà Nội' },
    lun15: { room: 50, n: 'hotel en Tam Cốc, Ninh Bình' }, mar16: { room: 200, n: 'cabina doble de crucero con todas las comidas, Hạ Long' },
    mie17: { room: 52, n: 'Old Quarter, Hà Nội' }, jue18: { room: 52, n: 'Old Quarter, Hà Nội' }, vie19: { room: 52, n: 'Old Quarter, Hà Nội' }
  };
  var NOLODGE = { sab20: 'Sin alojamiento: el vuelo a Madrid sale a las 2:30 del domingo 21.', dom21: 'Sin alojamiento: de vuelta en casa.' };
  var eur = function (n) { return '€' + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); };
  var FLIGHT = 460; /* € por persona, ida y vuelta Madrid–Ho Chi Minh (billetes ya comprados) */

  /* ---------- Costes por evento (orden en cada día), € por persona ---------- */
  var COST = VN.COST;
  var EXTRA = {
    vie5: {}, sab6: { food: 8, n: 'desayuno y cafés' }, dom7: { food: 6, n: 'desayuno y bebidas' },
    lun8: { food: 6, n: 'desayuno y bebidas' }, mar9: { food: 6, n: 'cafés y bebidas' }, mie10: { food: 5, n: 'desayuno y bebidas' },
    jue11: { food: 6, n: 'desayuno y cafés' }, vie12: { food: 5, n: 'desayuno y café' }, sab13: { food: 5, n: 'desayuno y café' },
    dom14: { food: 5, n: 'desayuno y café' }, lun15: { food: 5, n: 'desayuno y café' }, mar16: { food: 5, n: 'desayuno y bebidas' },
    mie17: { food: 4, n: 'bebidas' }, jue18: { food: 5, n: 'desayuno y café' }, vie19: { food: 5, n: 'desayuno y café' },
    sab20: { food: 6, n: 'desayuno y café' }, dom21: {}
  };
  var NAMES = VN.NAMES;
  var DAYS_VN = 16;

  /* ---------- Opciones de transporte, entradas, comida, alojamiento y Tết por día ---------- */
  var OPTS = {
    vie5: {
      trans: [
        ['Metro o Cercanías al aeropuerto', '€2–5', 'Metro línea 8 a las terminales 1, 2 y 3 (con suplemento de aeropuerto) o Cercanías C-1 a la T4. Comprobad la terminal de vuestra aerolínea.'],
        ['Taxi o VTC', '€25–35', 'Tarifa fija desde el centro de Madrid. Útil si salís con equipaje pesado.']
      ],
      tick: [
        ['Pasaporte y exención de visado', 'Gratis (45 días)', 'Los españoles entran sin visado hasta 45 días (exención vigente hasta marzo de 2028). Pasaporte con 6 meses de validez y billete de salida. Confirmad en la web del Ministerio de Exteriores antes de volar.'],
        ['eSIM de Vietnam', '~€8', 'Comprarla antes de salir da datos al aterrizar para Grab y mapas.'],
        ['Seguro de viaje', '€30–60', 'No incluido en el presupuesto.']
      ],
      tet: [
        ['Qué es el Tết', '', 'El Año Nuevo lunar vietnamita, la fiesta más importante del año. En 2027 el día 1 es el sábado 6 de febrero, año de la Cabra (Đinh Mùi). La noche del viernes 5 al sábado 6 es Giao thừa, el fin de año: la pasáis en el avión.'],
        ['Vacaciones oficiales', '4–10 feb', 'Según el Ministerio del Interior, los funcionarios descansan del 4 al 10 de febrero. Muchas empresas y tiendas cierran entre 3 y 7 días.'],
        ['Reservas', '', 'Vuelos internos, trenes, hoteles y cruceros se llenan y suben de precio. Reservadlos cuanto antes.']
      ]
    },
    sab6: {
      trans: [
        ['Grab (coche)', '€7–10 por coche', 'Se pide en la app con tarjeta o efectivo; el punto de recogida está en la zona de llegadas. Unos 25–40 min al Distrito 1, con recargo nocturno y de Tết; a la 1:10 hay muchos taxis esperando.'],
        ['Taxi Vinasun o Mai Linh', '€8–12', 'Usad la cola oficial de la terminal y exigid el taxímetro.'],
        ['Autobús 109 o 152', '€0,5–1', 'Barato pero lento y con maletas, incómodo. Solo de día.'],
        ['Grab coche o moto', '€1,5–4 por trayecto', 'Los trayectos del Distrito 1 a Chợ Lớn y al Distrito 3 cuestan poco, aunque hay recargo y menos coches en Tết.'],
        ['Paseo a pie por el centro', 'Gratis', 'Notre-Dame, Correos y Nguyễn Huệ están a 10 min a pie entre sí.'],
        ['Autobús turístico hop-on hop-off', '€10–15', 'Alternativa si falta Grab; circuito de 1,5 h por el centro.']
      ],
      tick: [
        ['Sellado de entrada (exención de visado)', 'Gratis', '45 días para españoles. Si preferís el e-visa, cuesta unos US$25 en evisa.gov.vn.'],
        ['Efectivo en dongs', '—', 'Sacad 2–3 millones de ₫ en un cajero de la zona de llegadas (comisión ~€3–5). Guardad billetes pequeños para propinas y mercados.'],
        ['Templo de Thiên Hậu', 'Gratis', 'Se entra sin tarifa; donativo opcional.'],
        ['Pagoda del Emperador de Jade', '~€1', 'Gratis o con una entrada simbólica, según el día.'],
        ['Catedral de Notre-Dame', 'Gratis', 'Suele verse solo por fuera, y puede tener andamios por la restauración.'],
        ['Oficina Central de Correos', 'Gratis', 'Suele abrir en festivos; comprobad el horario de Tết.']
      ],
      food: [
        ['Phở o bánh mì', '€2–5', 'Locales abiertos casi 24 h en Phạm Ngũ Lão y Bùi Viện (zona de mochileros).'],
        ['Desayuno en el hotel', '€8–15', 'La opción más segura en mùng 1, cuando muchos restaurantes siguen cerrados.'],
        ['Cà phê sữa đá', '€1', 'Café con leche condensada y hielo. Probadlo desde la primera noche.'],
        ['Bánh mì de puesto callejero', '€2–3', 'Algunos locales famosos cierran en Tết: tirad de un puesto abierto.'],
        ['Hotel o centro comercial', '€8–15', 'En mùng 1 es lo más seguro: restaurantes de hotel o centros como Vincom o Saigon Centre.'],
        ['Café y trà sữa', '€1–2', 'Los cafés pequeños suelen abrir desde la tarde.']
      ],
      sleep: [
        ['Hotel 3–4* en el Distrito 1 (5, 6 y 7)', '€45–80 por habitación', 'Zona de Nguyễn Huệ, Bến Thành o Phạm Ngũ Lão. Con el Tết suben los precios entre un 20 y un 50%. Estimado: €55 la noche, 3 noches. Reservad desde la noche del 5, porque entráis de madrugada.'],
        ['Hotel boutique en el Distrito 3', '€40–70', 'Más tranquilo y local; a 10–15 min del centro en coche.'],
        ['Hotel de lujo junto al río', '€150 o más', 'Fuera de este presupuesto.']
      ],
      tet: [
        ['Giao thừa', '', 'La medianoche del 5 al 6 se celebra el cambio de año, y vosotros la pasáis en el aire, con la llegada a la 1:10. En Ho Chi Minh la gente se concentra en Nguyễn Huệ y junto al río; suele haber fuegos artificiales en algún punto, que se anuncian días antes.'],
        ['Mùng 1: el día más tranquilo', '', 'Las familias se quedan en casa o van a los templos. Poco tráfico y calles vacías, ideales para pasear.'],
        ['Templos llenos', '', 'Se reza por el año nuevo. Vestid con respeto y evitad fotografiar a los fieles.'],
        ['Flores y frutas', '', 'Mercadillos de mai amarilla y de melocotonero rosa (hoa đào), y bandejas de cinco frutas (mâm ngũ quả) por toda la ciudad.']
      ]
    },
    dom7: {
      trans: [
        ['Excursión de media jornada a Củ Chi', '€20–40 por persona', 'Minibús desde el hotel, guía en español o inglés y entrada a los túneles incluida. Salida a las 7:00 y vuelta hacia las 12:30. Reservad con antelación: en Tết hay menos salidas. Estimado: €20.'],
        ['Coche privado con conductor', '€45–70 por coche', 'Más flexible: salís cuando queráis y volvéis al hotel hacia las 12:30.'],
        ['Grab entre centros comerciales y la Ópera', '€2–4 por coche', 'Son trayectos de 5–10 min; con el tráfico de Tết suele ser más rápido que ir a pie.']
      ],
      tick: [
        ['Túneles de Củ Chi', 'Incluido', 'Entrada (~125.000 ₫) incluida en la excursión.'],
        ['Campo de tiro', '~€2 por bala', 'Se paga aparte, en efectivo y en paquetes de 10. Estimado: €20 por persona.'],
        ['Bitexco Skydeck', '~€12', 'Mirador a 178 m. Comprad la entrada en línea y confirmad el horario de Tết.']
      ],
      food: [
        ['Almuerzo cerca de Đồng Khởi', '€8–12', 'Muchos locales cierran en mùng 2; los centros comerciales tienen patio de comidas abierto.'],
        ['Cena en el Distrito 1', '€8–12', 'Bún thịt nướng, cơm tấm o hủ tiếu.'],
        ['Agua y fruta', '€1–2', 'Comprad agua fría y un coco recién abierto.']
      ],
      tet: [
        ['Menos salidas', '', 'Muchos operadores reducen o cierran las salidas en mùng 1–3. Reservad con días de antelación y confirmad por WhatsApp.'],
        ['Comercios cerrados', '', 'Saigon Square y la mayoría de las tiendas pequeñas cierran en mùng 2; Takashimaya y Vincom suelen abrir, con horario reducido.'],
        ['Operador abierto', '', 'Elegid uno con reseñas recientes de Tết.']
      ]
    },
    lun8: {
      trans: [
        ['Grab al aeropuerto', '€6–9 por coche', '25–35 min. Saliendo hacia las 5:00 llegáis con 2 h de margen para el vuelo de las 8:00. Reservadlo la víspera.'],
        ['Vuelo SGN → DAD', '€45–90 por persona', 'Vietnam Airlines y Vietjet salen varias veces al día; en Tết las tarifas suben, comprad ya. Equipaje facturado aparte en low-cost. Estimado: €60.'],
        ['Aeropuerto de Đà Nẵng → Hội An', '€12–16 por coche', 'Grab o taxi, unos 45 min. Que el hotel os organice el traslado evita buscar.']
      ],
      tick: [
        ['Entrada al casco antiguo de Hội An', '~€4', '120.000 ₫ por persona, con cupones para 5 sitios. Se compra en las taquillas de las entradas al casco antiguo.']
      ],
      food: [
        ['Cao lầu', '€2–4', 'El plato de Hội An: fideos gruesos con cerdo y hierbas. Probadlo la primera noche.'],
        ['Bánh mì Phượng', '€1,5–2', 'El bocadillo más famoso de la ciudad; abre hasta la noche.'],
        ['Cena junto al río', '€10–15', 'Terrazas en la calle Bạch Đằng.']
      ],
      sleep: [
        ['Hotel boutique en Hội An (8–11)', '€45–80 por habitación', 'Cerca del casco antiguo, con bici y desayuno incluidos. Estimado: €55 la noche, 4 noches.'],
        ['Homestay entre arrozales', '€30–50', 'Más tranquilo, a 10–15 min en bici del centro.'],
        ['Resort junto a la playa de An Bàng', '€90–150', 'Más caro; fuera de este presupuesto.']
      ],
      tet: [
        ['Vuelos y trenes llenos', '', 'El 8 es mùng 3: muchos vietnamitas viajan. Reservad con antelación y llegad con tiempo extra al aeropuerto.'],
        ['Hội An con farolillos', '', 'El casco antiguo sigue abierto en Tết y se decora con flores y farolillos; algunos comercios cierran los primeros días.'],
        ['Museos', '', 'Comprobad horarios de Tết: algunos cierran uno o dos días.']
      ]
    },
    mar9: {
      trans: [
        ['Bici del hotel', 'Gratis–€1', 'La bici es la mejor opción: el casco antiguo es peatonal en ciertas horas.'],
        ['A pie', 'Gratis', 'Todo el casco cabe en 2 km².'],
        ['Barca por el río', '€3–5', 'Barquero en el muelle; negociad antes de subir.']
      ],
      tick: [
        ['Entrada al casco antiguo', '~€4', '120.000 ₫; cupones para 5 sitios (casas, salas de asamblea, Puente Cubierto japonés, museo...).'],
        ['Barca de farolillos', '€3–5 por persona', 'Un clásico; en Tết hay más barcas y colas.'],
        ['Taller de linternas o caligrafía', '€5–10', 'Talleres cortos en el casco antiguo.']
      ],
      food: [
        ['Cao lầu y mì Quảng', '€2–4', 'Fideos locales; probad ambos.'],
        ['Bánh xèo y nem lụi', '€4–6', 'Crepes crujientes y brochetas de cerdo.'],
        ['Cena con vistas al río', '€10–15', 'Reservad mesa en terraza.'],
        ['Café de coco', '€1,5', 'Cà phê cốt dừa, helado y cremoso.']
      ],
      tet: [
        ['Faroles y flores', '', 'El casco antiguo se llena de farolillos rojos, ramas de melocotonero y mai amarilla.'],
        ['Tiendas con cola', '', 'Muchos locales cierran mùng 1–3 y reabren con cola.'],
        ['Horario reducido', '', 'Comprobad antes de ir a cenar: algunos locales cierran a las 20:00.']
      ]
    },
    mie10: {
      trans: [
        ['Coche con conductor (día completo)', '€45–55 por coche', 'Hội An–Mỹ Sơn–Montañas de Mármol–Hội An, unas 5 h con esperas. Lo organiza el hotel. Estimado: €50 por coche.'],
        ['Grab ida y vuelta', '€25–35 por coche', 'Más barato, pero a Mỹ Sơn cuesta encontrar vuelta: acordad la espera.'],
        ['Excursión organizada a Mỹ Sơn', '€10–20 por persona', 'Autobús compartido con salida a las 8:30 y vuelta antes de comer.']
      ],
      tick: [
        ['Santuario de Mỹ Sơn', '~€5', '150.000 ₫; incluye coche eléctrico y espectáculo de danza (varios pases).'],
        ['Montañas de Mármol', '~€2', '40.000 ₫ más ascensor, 15.000 ₫.'],
        ['Bà Nà Hills (opcional)', '~€30', 'Funicular, Puente Dorado y parque de atracciones; muy concurrido en Tết.']
      ],
      food: [
        ['Mì Quảng en Đà Nẵng', '€2–4', 'Fideos con cerdo, gambas y cacahuete; el plato de la región.'],
        ['Bánh tráng cuốn thịt heo', '€4–6', 'Rollitos de cerdo con hojas de arroz y hierbas.'],
        ['Café frente al mar', '€2–4', 'En Mỹ Khê o en la avenida Võ Nguyên Giáp.']
      ],
      tet: [
        ['Mỹ Sơn abierto', '', 'Suele abrir en Tết con menos visitas guiadas. Id temprano.'],
        ['Montañas de Mármol', '', 'Muchas familias suben a rezar a las pagodas; tráfico denso a última hora.'],
        ['Conductor', '', 'Confirmad el precio de Tết con el conductor antes de salir.']
      ]
    },
    jue11: {
      trans: [
        ['Bici del hotel', 'Gratis–€1', 'A Trà Quế hay 4 km por caminos entre arrozales.'],
        ['Grab a Cẩm Thanh', '€3–5', '15 min desde el casco antiguo; pedid también la vuelta.'],
        ['Moto-taxi', '€1–2', 'Para ir y volver de Trà Quế si no queréis pedalear.']
      ],
      tick: [
        ['Aldea de Trà Quế', 'Gratis–€2', 'Entrada libre; se paga el paseo con un agricultor (€2–4).'],
        ['Clase de cocina', '€20–30 por persona', 'Incluye visita al mercado; reservad con días de antelación.'],
        ['Barca de cestas en Cẩm Thanh', '€8–15', 'Barcas de bambú entre cocoteros de agua; fijad el precio antes de subir.']
      ],
      food: [
        ['Almuerzo de la clase', 'Incluido', 'Los platos que cocináis vosotros.'],
        ['Chiringuito en An Bàng', '€8–15', 'Cócteles, mariscos y pizza (muy turístico).'],
        ['Cena en Hội An', '€10–18', 'Elegid una casa de la calle Phan Chu Trinh o junto al río.']
      ],
      tet: [
        ['Clases de cocina', '', 'Algunas escuelas cierran mùng 1–5; confirmad la reserva.'],
        ['Playa con calma', '', 'La playa se llena de familias vietnamitas en Tết; reservad tumbonas en un chiringuito si queréis sitio.'],
        ['Última noche', '', 'Las tiendas reabren: buen día para compras.']
      ]
    },
    vie12: {
      trans: [
        ['Coche con conductor', '€55–75 por coche', 'Hội An → Huế con paradas en Hải Vân y Lăng Cô, unas 4 h. Lo organiza el hotel. Estimado: €60 por coche.'],
        ['Tren Đà Nẵng → Huế', '€4–8', 'Se sube en Đà Nẵng: 2,5–3 h con vistas al mar. Hay menos plazas en Tết.'],
        ['Autobús limusina', '€8–12', 'Directo; sale hacia las 8:00 del centro de Hội An.'],
        ['Grab en Huế', '€1–3', 'Trayectos cortos entre hotel, pagoda y cenas.']
      ],
      tick: [
        ['Pagoda de Thiên Mụ', 'Gratis', 'Abre todo el día; en Tết se llena de peregrinos.'],
        ['Paso de Hải Vân', 'Gratis', 'La cumbre tiene un puesto de souvenirs. En moto es lo clásico; en coche basta.'],
        ['Paseo en barco dragón por el río Perfume', '€5–10 por persona', 'Opcional; sale del muelle de Tòa Khâm al atardecer.']
      ],
      food: [
        ['Bún bò Huế', '€2–4', 'Sopa picante de ternera y cerdo, el plato de Huế.'],
        ['Bánh bèo, bánh nậm, bánh lọc', '€3–6', 'Pastelitos de arroz al vapor: las «tapas» de Huế.'],
        ['Cena imperial (opcional)', '€20–35', 'Menú de platos de la corte con música; reservad y confirmad que abre en Tết.']
      ],
      sleep: [
        ['Hotel 3–4* en Huế (12)', '€35–60 por habitación', 'Zona de Lê Lợi o junto al río. Estimado: €45 la noche.'],
        ['Boutique junto a la ciudadela', '€45–75', 'Más ambiente, menos transporte.'],
        ['Hotel clásico con jardín', '€80–120', 'Fuera de este presupuesto.']
      ],
      tet: [
        ['Coche con conductor', '', 'Confirmad disponibilidad y tarifa de Tết: los conductores locales tienen vacaciones.'],
        ['Huế en Tết', '', 'Hay canto de ca Huế en el río y ofrendas en pagodas; muchos restaurantes siguen cerrados.'],
        ['Mùng 7', '', 'Se retira el árbol de Tết (cây nêu) en muchas casas y los negocios empiezan a reabrir.']
      ]
    },
    sab13: {
      trans: [
        ['Vuelo Huế → Hà Nội', '€40–75 por persona', 'Vietnam Airlines y Vietjet; 1 h 15 min. En Tết las tarifas suben: reservad con meses de antelación. Estimado: €55.'],
        ['Tren nocturno Huế → Hà Nội', '€25–40', 'Cabina cama de 12–14 h; sale por la tarde. Poco práctico para este plan.'],
        ['Grab a Phú Bài', '€10–14 por coche', 'Unos 30 min desde el centro; reservad con tiempo.'],
        ['Nội Bài → Old Quarter', '€10–15 por coche', 'Grab o taxi, unos 45 min con tráfico. También el autobús 86 (€1,5) hasta el lago Hoàn Kiếm.']
      ],
      tick: [
        ['Ciudadela Imperial (Đại Nội)', '~€7', '200.000 ₫. El combo de 2 días con tres tumbas cuesta unos €18 (530.000 ₫).'],
        ['Tumba de Khải Định', '~€5', '150.000 ₫ (precio sin combo).'],
        ['Audioguía en español', '€3–5', 'Se alquila en la Ciudadela; vale la pena.']
      ],
      food: [
        ['Bún bò Huế o cơm hến', '€2–4', 'Desayuno o almuerzo en cualquier puesto local.'],
        ['Cà phê muối', '€1', 'Café con crema salada: especialidad de Huế.'],
        ['Cena tardía en Hà Nội', '€4–8', 'Bún chả o phở en el Old Quarter tras aterrizar.']
      ],
      sleep: [
        ['Hotel 3–4* en el Old Quarter (13 y 14)', '€40–70 por habitación', 'Calles Hàng Bạc o Tạ Hiện; hay ruido de noche. Estimado: €52 la noche.'],
        ['Hotel junto a la catedral de San José', '€45–75', 'Más tranquilo, con cafés y tiendas cerca.'],
        ['Boutique en Tây Hồ', '€60–90', 'Barrio de expatriados junto al lago; menos ambiente local.']
      ],
      tet: [
        ['Vuelos y aeropuertos', '', 'El sábado 13 es mùng 8: las familias regresan a las ciudades. Vuelos llenos; llegad con 2 h de margen.'],
        ['Ciudadela Imperial', '', 'Abre en Tết con fiesta tradicional (juegos, música de corte), con cola en las entradas.'],
        ['Llegada a Hà Nội', '', 'La ciudad seguirá tranquila: muchos restaurantes cerrados hasta mùng 10.']
      ]
    },
    dom14: {
      trans: [
        ['A pie por el Old Quarter y el lago', 'Gratis', 'El centro es compacto: del lago al Templo de la Literatura hay 2,5 km.'],
        ['Grab coche o moto', '€1–3 por trayecto', 'La mejor opción para el Templo de la Literatura y el mausoleo.'],
        ['Cyclo (triciclo)', '€10–15 por 1 h', 'Negociad precio y tiempo; es muy turístico.']
      ],
      tick: [
        ['Templo Ngọc Sơn', '~€2', '50.000 ₫; se cruza el puente Thê Húc.'],
        ['Templo de la Literatura', '~€2,5', '70.000 ₫.'],
        ['Mausoleo de Hồ Chí Minh', 'Gratis', 'Cola controlada; abierto por la mañana de martes a jueves y los fines de semana, y cerrado lunes y viernes. Revisad horarios de Tết y cierres por mantenimiento.'],
        ['Marionetas sobre el agua', '€5–10', '100.000–200.000 ₫ según el asiento; varias funciones al día (confirmad en Tết y reservad).']
      ],
      food: [
        ['Phở Thìn o Phở Bát Đàn', '€2–3', 'Phở de ternera; id temprano porque cierran al agotarse.'],
        ['Bún chả Hương Liên', '€3–5', 'Cerdo a la parrilla con fideos de arroz, el plato de Hà Nội.'],
        ['Cà phê trứng (Giảng o Đinh)', '€1,5–2', 'Café con crema de huevo.'],
        ['Cena en el Old Quarter', '€6–12', 'Chả cá Thăng Long o bia hơi en Tạ Hiện.']
      ],
      tet: [
        ['Calles tranquilas', '', 'El Old Quarter está muy tranquilo hasta mùng 10: muchas tiendas cerradas, pero el lago y los templos tienen vida.'],
        ['Văn Miếu', '', 'Hay feria de caligrafía de Tết (ông đồ): los vietnamitas piden deseos por escrito.'],
        ['Mausoleo', '', 'En Tết puede cambiar de horario o tener colas de más de 1 h.']
      ]
    },
    lun15: {
      trans: [
        ['Coche privado con conductor', '€40–70 por coche', 'Dos horas de puerta a puerta con las maletas en el maletero: recogida en el hotel de Hà Nội y parada en el hotel de Ninh Bình antes de Tràng An. Estimado: €40 por coche (€20 por persona).'],
        ['Limusina (van)', '€8–12 por persona', 'Sale de varias paradas del Old Quarter y puede dejaros lejos del hotel: con maletas, mejor coche privado. Confirmad que opere en Tết.'],
        ['Tren Hà Nội → Ninh Bình', '€5–10', 'Unas 2 h desde la estación de Hà Nội; hay que ir con las maletas a la estación en los dos extremos. En Tết puede estar completo.'],
        ['Bici o moto eléctrica local', '€1–3', 'Para moverse entre Tràng An, Hang Múa y el hotel.']
      ],
      tick: [
        ['Tràng An (barca)', '~€9', '250.000 ₫ por persona; 2–3 h. Elegid la ruta 1, 2 o 3.'],
        ['Hang Múa', '~€3,5', '100.000 ₫ por 500 escalones; no hay sombra, llevad agua.'],
        ['Tam Cốc (alternativa)', '~€10', 'Barca de 2 h por el río Ngô Đồng; más sencilla.'],
        ['Pagoda de Bái Đính (opcional)', '~€1', 'Gran complejo budista; se llega en tren eléctrico.']
      ],
      food: [
        ['Cơm cháy y dê núi', '€8–12', 'Arroz crujiente y cabra de montaña, el plato típico de Ninh Bình.'],
        ['Cena en el hotel', '€5–10', 'Platos caseros con huerta propia.'],
        ['Café con vistas', '€2–3', 'Cafés frente a los karst.']
      ],
      sleep: [
        ['Hotel o bungalow en Tam Cốc (15)', '€35–60 por habitación', 'Entre arrozales y karst, con desayuno y recepción para dejar las maletas. Estimado: €50.'],
        ['Hotel en la ciudad de Ninh Bình', '€25–40', 'Cómodo, sin ambiente.'],
        ['Boutique con piscina', '€80–130', 'Fuera de este presupuesto.']
      ],
      tet: [
        ['Peregrinación', '', 'Los primeros días del año se visita mucho Bái Đính: su festival de primavera llena el complejo de familias.'],
        ['Reservas', '', 'Reservad el hotel con días de antelación; en Tết algunos cierran.'],
        ['Tràng An', '', 'Hay colas para las barcas; llegad antes de las 9:00.']
      ]
    },
    mar16: {
      trans: [
        ['Coche privado Ninh Bình → Hạ Long', '€80–100 por coche', '3,5–4 h con paradas, del hotel de Ninh Bình al puerto sin pasar por Hà Nội. Id con las maletas y confirmad con el crucero el puerto exacto y el check-in; salid con margen. Estimado: €84 por coche (€42 por persona).'],
        ['Alternativa: volver a Hà Nội y salir con el shuttle del crucero', '€0–10 por persona', 'Suma 2 h; los shuttles de los cruceros salen de Hà Nội a las 8:00.'],
        ['Barco del crucero', 'Incluido', 'Tender de embarque y barco entre los fondeaderos.']
      ],
      tick: [
        ['Crucero de 2 días y 1 noche (4*)', '€90–120 por persona', 'Cabina doble con balcón, comidas, kayak, cuevas y clase de cocina. En Tết cuesta más. Estimado: €100 por persona (€200 por cabina).'],
        ['Entrada a la bahía y cuevas', '€7–10', 'Por persona; normalmente incluida en el precio del crucero.'],
        ['Bebidas aparte', '€3–6 por bebida', 'Se pagan a bordo al final.']
      ],
      food: [
        ['Almuerzo y cena a bordo', 'Incluido', 'Marisco, pescado, rollitos y fruta. Hay menús vegetarianos si se avisa.'],
        ['Desayuno o brunch', 'Incluido', 'Brunch al volver al puerto.'],
        ['Pesca de calamares', 'Opcional', 'Se cocinan en el momento.']
      ],
      sleep: [
        ['Elegid un crucero eco-friendly', 'Criterio', 'Preguntad por política sin plásticos de un solo uso, depuradora de aguas, motores modernos y respeto a las zonas de fondeo. Bhaya (y su barco The Au Co, en Lan Hạ) se anuncian así; confirmadlo con el operador. La bahía de Lan Hạ y Cát Bà están menos masificadas que la zona central de Hạ Long.'],
        ['Crucero 4–5* con cabina (16)', '€80–150 por persona', 'Bahía de Hạ Long o Lan Hạ (más tranquila). Estimado: €100 por persona.'],
        ['Junco tradicional (económico)', '€50–70', 'Menos lujo.'],
        ['Hotel en Hạ Long ciudad', '€35–60', 'Sin la experiencia en la bahía.']
      ],
      tet: [
        ['Tiempo en la bahía', '', 'En febrero hay bruma y de 15 a 20 °C; con niebla se cancelan salidas. Dejad un día de margen.'],
        ['Cruceros llenos', '', 'Reservad ya: en Tết suben el precio y el cupo.'],
        ['Cierre por temporal', '', 'Si cierran el puerto, el crucero se pospone o se sustituye por un día en Hà Nội.']
      ]
    },
    mie17: {
      trans: [
        ['Shuttle del crucero a Hà Nội', '€8–15 por persona', 'Suele ofrecerlo el crucero; 3 h con una parada, y a menudo deja en el Old Quarter y no en la puerta del hotel. Confirmadlo al reservar. Estimado: €8.'],
        ['Coche privado', '€70–90 por coche', 'Más flexible; sin paradas turísticas.'],
        ['Grab en Hà Nội', '€1–3', 'Para ir del hotel a la cena.']
      ],
      tick: [
        ['Entradas del día', 'Incluido', 'Cuevas y bahía incluidas en el crucero.']
      ],
      food: [
        ['Cena en el Old Quarter', '€6–12', 'Bún đậu mắm tôm, nem rán o chả cá.'],
        ['Phở cuốn', '€3–5', 'Rollitos frescos de phở con ternera.'],
        ['Cerveza fresca (bia hơi)', '€0,5–1', 'En la esquina de Tạ Hiện; ambiente animado de noche.']
      ],
      sleep: [
        ['Hotel 3–4* en el Old Quarter (17, 18 y 19)', '€40–70 por habitación', 'Mismo barrio u otro cerca del lago. Estimado: €52 la noche.'],
        ['Apartamento junto a Tây Hồ', '€50–80', 'Más tranquilo.'],
        ['Hotel de lujo histórico', '€150 o más', 'Fuera de este presupuesto.']
      ],
      tet: [
        ['Tiempo de vuelta', '', 'Si el crucero se retrasa por niebla, avisad al hotel de Hà Nội.'],
        ['Hà Nội reabierto', '', 'Desde mùng 10–12 los comercios reabren.'],
        ['Cena', '', 'Reservad mesa en los sitios populares.']
      ]
    },
    jue18: {
      trans: [
        ['Grab coche', '€2–4', 'El Museo de Etnología está a 8 km del centro; ida y vuelta en coche.'],
        ['Bici o bici eléctrica en Hồ Tây', '€2–3', 'Se puede rodear el lago (17 km) en bici eléctrica.'],
        ['A pie por el Old Quarter', 'Gratis', 'Las 36 calles de los gremios.']
      ],
      tick: [
        ['Museo de Etnología', '~€1,5', '40.000 ₫; cierra los lunes.'],
        ['Prisión de Hỏa Lò', '~€3,5', '100.000 ₫; abierto de 8:00 a 17:00.'],
        ['Pagoda de Trấn Quốc', 'Gratis', 'Entrada libre; ofrendas opcionales.']
      ],
      food: [
        ['Bánh tôm Hồ Tây', '€3–5', 'Buñuelos de gambas con batata, junto al lago.'],
        ['Bún đậu mắm tôm', '€4–6', 'Tofu frito con fideos y salsa de gambas fermentada (valiente).'],
        ['Cà phê trứng o cà phê sữa', '€1,5–2', 'Hà Nội es la ciudad del café.'],
        ['Cena', '€8–12', 'Bún chả o nem rán.']
      ],
      tet: [
        ['Museos', '', 'El Museo de Etnología y Hỏa Lò suelen abrir a partir de mùng 5; confirmad el horario de Tết.'],
        ['Pagodas', '', 'En mùng 13 hay colas más cortas que los primeros días.'],
        ['Frío', '', 'En febrero Hà Nội está entre 12 y 18 °C con llovizna: llevad impermeable.']
      ]
    },
    vie19: {
      trans: [
        ['Grab coche a Bát Tràng', '€5–7 por trayecto', 'Unos 30 min; pedid ida y vuelta.'],
        ['Autobús 47', '€0,5', 'Desde el lago Hoàn Kiếm; 45 min, a veces pasa lleno.'],
        ['Grab moto', '€2–4', 'Más rápido con el tráfico.']
      ],
      tick: [
        ['Bát Tràng', 'Gratis', 'El pueblo es libre; los talleres cobran €5–8.'],
        ['Taller de cerámica', '€5–8', 'Una hora moldeando una pieza propia.'],
        ['Masaje de 1 h', '€10–15', 'Sala con licencia y reseñas recientes.']
      ],
      food: [
        ['Almuerzo en el pueblo', '€5–8', 'Pollo de colina o bánh cuốn.'],
        ['Chả cá Lã Vọng', '€12–18', 'Pescado con eneldo y cúrcuma, un clásico de Hà Nội.'],
        ['Café en una azotea', '€2–4', 'Cafés del casco antiguo con vistas.']
      ],
      tet: [
        ['Compras', '', 'Muchas tiendas reabren; negociad.'],
        ['Pagodas', '', 'El 14 se prepara la Rằm del día siguiente: ofrendas de flores y frutas.'],
        ['Chùa Hương (opcional)', '', 'Su festival de primavera llena de peregrinos; se tarda un día entero.']
      ]
    },
    sab20: {
      trans: [
        ['Grab a Nội Bài', '€10–15 por coche', '45–60 min; reservad con un día de antelación.'],
        ['Vuelo HAN → SGN', '€50–90 por persona', 'Vietnam Airlines o Vietjet; los vuelos de mañana (7–10 h) dan margen. Equipaje facturado aparte en low-cost. Estimado: €65.'],
        ['Grab SGN → centro', '€7–10 por coche', '25–35 min; el tráfico de Tết sigue denso.'],
        ['Consigna de equipaje', '€3–5', 'En el aeropuerto o en un hotel del centro.']
      ],
      tick: [
        ['Museo de los Vestigios de la Guerra', '~€1,5', '40.000 ₫. Abre de 7:30 a 18:00; llegad antes de las 16:30.'],
        ['Pagoda del Emperador de Jade', '~€1', 'En Rằm hay muchas ofrendas.'],
        ['Mercado de Bến Thành', 'Gratis', 'Último regateo; abre de 6:00 a 18:00.']
      ],
      food: [
        ['Comida de despedida', '€6–12', 'Cơm tấm, bún thịt nướng o bò lá lốt.'],
        ['Café de Ho Chi Minh', '€1–2', 'Cà phê sữa đá con leche condensada.'],
        ['Cena en el aeropuerto', '€8–15', 'Más cara; mejor comer en la ciudad antes.']
      ],
      tet: [
        ['Rằm tháng Giêng', '', 'El 20 de febrero es el día 15 del año lunar, la primera luna llena: las pagodas se llenan de fieles.'],
        ['Margen de seguridad', '', 'Un vuelo interno el mismo día de la salida internacional es arriesgado: coged el más temprano.'],
        ['Fin de Tết', '', 'Las calles recuperan el ritmo normal.']
      ]
    },
    dom21: {
      trans: [
        ['Metro o Cercanías a casa', '€2–5', 'Desde la terminal de llegada.']
      ]
    }
  };

  /* ---------- Geografía (lon, lat) ---------- */
  var P = VN.P;

  /* Costa de sur a norte; el mar queda a la derecha del recorrido. */
  var COAST = [[104.72, 8.62], [104.9, 8.58], [105.1, 8.62], [105.35, 8.75], [105.55, 9.0], [105.8, 9.2], [106.05, 9.45], [106.35, 9.65], [106.6, 9.85], [106.78, 10.05], [106.85, 10.25], [106.95, 10.38], [107.05, 10.35], [107.08, 10.4], [107.2, 10.42], [107.45, 10.5], [107.8, 10.65], [108.1, 10.88], [108.3, 10.93], [108.55, 11.15], [108.85, 11.3], [109.0, 11.6], [109.2, 11.8], [109.22, 12.05], [109.3, 12.3], [109.42, 12.65], [109.45, 12.9], [109.3, 13.4], [109.25, 13.78], [109.2, 14.2], [108.95, 14.6], [108.9, 15.0], [108.78, 15.25], [108.65, 15.45], [108.5, 15.7], [108.4, 15.84], [108.38, 15.88], [108.355, 15.905], [108.31, 15.94], [108.285, 15.985], [108.265, 16.03], [108.28, 16.065], [108.34, 16.085], [108.36, 16.12], [108.33, 16.15], [108.27, 16.14], [108.22, 16.115], [108.19, 16.1], [108.14, 16.115], [108.14, 16.13], [108.17, 16.17], [108.16, 16.21], [108.11, 16.24], [108.05, 16.255], [107.99, 16.29], [107.9, 16.37], [107.78, 16.48], [107.66, 16.58], [107.45, 16.75], [107.2, 16.92], [106.95, 17.2], [106.7, 17.48], [106.52, 17.75], [106.4, 18.0], [106.25, 18.3], [105.95, 18.55], [105.75, 18.8], [105.7, 19.05], [105.72, 19.35], [105.8, 19.6], [105.9, 19.8], [105.98, 20.0], [106.12, 20.1], [106.3, 20.2], [106.5, 20.3], [106.65, 20.42], [106.8, 20.68], [106.82, 20.82], [106.9, 20.88], [106.99, 20.95], [107.1, 20.97], [107.3, 21.0], [107.45, 21.05], [107.7, 21.3], [107.97, 21.53], [115, 21.53], [115, 8.62]];
  /* Frontera terrestre aproximada, de norte a sur, hasta cerrar con la costa del golfo de Tailandia. */
  var BORDER = [[107.55, 21.62], [107.0, 21.95], [106.7, 22.45], [106.6, 22.85], [105.95, 22.95], [105.4, 23.25], [104.7, 22.85], [104.3, 22.78], [103.95, 22.52], [103.4, 22.7], [102.95, 22.55], [102.2, 22.4], [102.45, 21.85], [102.15, 21.45], [102.85, 21.15], [103.55, 20.7], [104.35, 20.35], [104.15, 19.8], [104.75, 19.25], [105.15, 18.65], [105.55, 18.05], [106.1, 17.55], [106.55, 17.0], [107.15, 16.45], [107.35, 16.1], [107.55, 15.65], [107.6, 15.15], [107.55, 14.7], [107.55, 14.4], [107.5, 13.9], [107.5, 13.35], [107.6, 12.85], [107.45, 12.35], [107.05, 11.95], [106.5, 11.5], [106.1, 11.3], [105.85, 11.1], [105.5, 10.95], [105.1, 10.9], [105.0, 10.7], [104.85, 10.55], [104.5, 10.38], [104.6, 10.12], [104.78, 9.8], [104.9, 9.45], [104.85, 9.0], [104.76, 8.75]];
  /* Ríos: w = ancho aproximado en km. */
  var RIVERS = [
    { n: 'Río Rojo', w: 1.2, minS: 3, p: [[105.3, 21.3], [105.45, 21.22], [105.6, 21.17], [105.72, 21.15], [105.79, 21.12], [105.825, 21.09], [105.845, 21.06], [105.862, 21.04], [105.868, 21.02], [105.88, 21.0], [105.89, 20.98], [105.91, 20.96], [105.94, 20.93], [105.97, 20.9], [106.05, 20.8], [106.15, 20.7], [106.28, 20.55], [106.45, 20.4], [106.58, 20.3]] },
    { n: 'Río Đáy', w: .25, minS: 6, p: [[105.76, 20.8], [105.82, 20.6], [105.88, 20.48], [105.92, 20.38], [105.95, 20.31], [105.98, 20.26], [106.05, 20.22], [106.15, 20.16], [106.25, 20.1]] },
    { n: 'Río Tiền', w: 2.2, minS: 3, maxS: 40, p: [[105.3, 10.6], [105.55, 10.45], [105.8, 10.39], [105.95, 10.37], [106.05, 10.36], [106.2, 10.345], [106.32, 10.335], [106.4, 10.32], [106.5, 10.27], [106.6, 10.21], [106.72, 10.14], [106.85, 10.05]] },
    { n: 'Río Sài Gòn', w: .35, minS: 6, p: [[106.745, 10.905], [106.74, 10.87], [106.735, 10.84], [106.7285, 10.822], [106.7225, 10.805], [106.7185, 10.793], [106.7105, 10.784], [106.706, 10.775], [106.7075, 10.762], [106.714, 10.748], [106.721, 10.735], [106.735, 10.715], [106.75, 10.69]] },
    { n: 'Canal Tàu Hũ', w: .07, minS: 30, p: [[106.7045, 10.7655], [106.696, 10.757], [106.683, 10.75], [106.67, 10.7455], [106.656, 10.742]] },
    { n: 'Río Perfume', w: .22, minS: 6, p: [[107.45, 16.38], [107.51, 16.4], [107.535, 16.42], [107.552, 16.445], [107.5555, 16.4525], [107.564, 16.456], [107.574, 16.458], [107.585, 16.46], [107.596, 16.465], [107.61, 16.473], [107.63, 16.49], [107.65, 16.508], [107.67, 16.53], [107.68, 16.545]] },
    { n: 'Río Thu Bồn', w: .2, minS: 10, p: [[108.2, 15.83], [108.26, 15.85], [108.3, 15.865], [108.315, 15.8738], [108.324, 15.8752], [108.33, 15.8755], [108.336, 15.875], [108.342, 15.8745], [108.355, 15.873], [108.379, 15.877], [108.395, 15.88]] },
    { n: 'Río Hàn', w: .25, minS: 12, p: [[108.225, 16.11], [108.223, 16.08], [108.218, 16.06], [108.208, 16.04], [108.19, 16.01]] }
  ];
  var LAKES = {
    westlake: [[105.812, 21.083], [105.828, 21.081], [105.838, 21.07], [105.84, 21.055], [105.832, 21.04], [105.815, 21.037], [105.805, 21.047], [105.8, 21.062], [105.803, 21.076]],
    hoankiem: [[105.8508, 21.0318], [105.8536, 21.0312], [105.8542, 21.0275], [105.8522, 21.0252], [105.8505, 21.0272]],
    catba: [[106.95, 20.76], [106.98, 20.81], [107.03, 20.82], [107.07, 20.8], [107.06, 20.75], [107.02, 20.72], [106.98, 20.72]]
  };
  /* Islotes kársticos de la bahía de Hạ Long: lon, lat y radio en km, generados con una semilla fija. */
  var ISL = [];
  (function () {
    var a = 7, r = function () { a = (a * 9301 + 49297) % 233280; return a / 233280; };
    for (var i = 0; i < 52; i++) ISL.push([107.0 + r() * .42, 20.7 + r() * .28, .35 + r() * .9]);
  })();
  /* t: hw autopista, main vía principal, st calle. */
  var ROADS = [
    { n: 'Autopista Hà Nội – Ninh Bình', t: 'hw', minS: 3, maxS: 40, p: [[105.855, 20.97], [105.88, 20.85], [105.9, 20.72], [105.915, 20.55], [105.95, 20.4], [105.975, 20.28]], lbl: [105.905, 20.62, 12, 0, 'start'] },
    { n: 'Autopista Hà Nội – Hải Phòng – Hạ Long', t: 'hw', minS: 3, maxS: 40, p: [[105.9, 21.0], [106.05, 21.0], [106.3, 20.93], [106.5, 20.9], [106.69, 20.84], [106.84, 20.89], [106.99, 20.94]], lbl: [106.3, 20.93, 0, 24] },
    { n: 'Carretera 10', t: 'main', minS: 3, maxS: 40, p: [[105.975, 20.25], [106.1, 20.34], [106.17, 20.42], [106.34, 20.45], [106.52, 20.62], [106.69, 20.84]], lbl: [106.17, 20.42, -10, 18, 'end'] },
    { n: 'Cao tốc Trung Lương', t: 'hw', minS: 5, maxS: 30, p: [[106.64, 10.75], [106.58, 10.7], [106.5, 10.62], [106.45, 10.53], [106.4, 10.42], [106.37, 10.38]], lbl: [106.5, 10.62, 12, -4, 'start'] },
    { n: 'QL1 (Hải Vân y Huế)', t: 'main', minS: 4, maxS: 20, p: [[108.14, 16.115], [108.1385, 16.15], [108.15, 16.18], [108.1285, 16.2005], [108.095, 16.225], [108.045, 16.235], [107.95, 16.3], [107.85, 16.375], [107.7, 16.4], [107.62, 16.445]], lbl: [107.78, 16.345, 0, 22] },
    { n: 'Costera Hội An – Đà Nẵng', t: 'main', minS: 8, maxS: 80, p: [[108.2275, 16.062], [108.248, 16.068], [108.264, 16.02], [108.274, 15.98], [108.295, 15.94], [108.32, 15.905], [108.333, 15.892]], lbl: [108.274, 15.98, 12, 0, 'start'] },
    { n: 'QL1A', t: 'hw', minS: 8, maxS: 30, p: [[108.19, 16.1], [108.18, 16.03], [108.2, 15.96], [108.233, 15.9], [108.26, 15.83]], lbl: [108.2, 15.96, -10, 0, 'end'] },
    { n: 'Carretera a Mỹ Sơn', t: 'main', minS: 8, maxS: 30, p: [[108.325, 15.875], [108.29, 15.84], [108.25, 15.81], [108.2, 15.79], [108.15, 15.77], [108.1245, 15.7645]], lbl: [108.2, 15.79, 0, 22] },
    { n: 'Hoàng Văn Thụ – Nam Kỳ Khởi Nghĩa', t: 'main', minS: 30, p: [[106.653, 10.813], [106.666, 10.799], [106.678, 10.7885], [106.69, 10.7815], [106.6975, 10.779]], lbl: [106.666, 10.799, -10, -8, 'end'] },
    { n: 'Nguyễn Trãi', t: 'main', minS: 30, p: [[106.6935, 10.7665], [106.68, 10.759], [106.668, 10.7535], [106.66, 10.7525]], lbl: [106.678, 10.7575, 0, 20] },
    { n: 'Võ Văn Kiệt', t: 'main', minS: 30, p: [[106.656, 10.745], [106.672, 10.748], [106.689, 10.755], [106.704, 10.764], [106.709, 10.7665]], lbl: [106.688, 10.7545, 0, 22] },
    { n: 'Cầu Sài Gòn – Xa lộ Hà Nội', t: 'hw', minS: 20, maxS: 80, p: [[106.716, 10.799], [106.73, 10.812], [106.76, 10.835]], lbl: null },
    { n: 'Hùng Vương – Điện Biên Phủ', t: 'main', minS: 60, p: [[105.832, 21.0345], [105.8385, 21.0335], [105.846, 21.033]], lbl: [105.8385, 21.0335, 0, 20] },
    { n: 'Bạch Đằng', t: 'st', minS: 120, p: [[108.3215, 15.876], [108.3262, 15.8765], [108.33, 15.8768], [108.3345, 15.8772]], lbl: [108.3345, 15.8772, 4, 22, 'end'] },
    { n: 'Trần Phú', t: 'st', minS: 120, p: [[108.3238, 15.8775], [108.3282, 15.8783], [108.3325, 15.879]], lbl: [108.3238, 15.8775, 0, -14, 'start'] },
    { n: 'Camino a An Bàng', t: 'main', minS: 20, maxS: 80, p: [[108.334, 15.88], [108.345, 15.892], [108.356, 15.8995]], lbl: null },
    { n: 'Camino a Trà Quế', t: 'main', minS: 20, maxS: 80, p: [[108.335, 15.886], [108.337, 15.9065]], lbl: null }
  ];
  var GEO = [
    { t: 'Mar de China', p: [109.8, 11.0], maxS: 2 },
    { t: 'Laos', p: [103.95, 18.9], maxS: 2, c: 'ctr' },
    { t: 'Camboya', p: [105.1, 11.9], maxS: 2, c: 'ctr' },
    { t: 'China', p: [105.6, 23.35], maxS: 2, c: 'ctr' },
    { t: 'Golfo de Tonkín', p: [107.1, 20.4], minS: 2, maxS: 12 },
    { t: 'Mar de China Meridional', p: [108.7, 16.05], minS: 2, maxS: 40 },
    { t: 'Río Tiền (Mekong)', p: [106.58, 10.235], minS: 3, maxS: 40 },
    { t: 'Río Rojo (Sông Hồng)', p: [105.915, 20.9], minS: 8, maxS: 40 },
    { t: 'Lago del Oeste', p: [105.82, 21.058], minS: 50 },
    { t: 'Río Perfume', p: [107.64, 16.47], minS: 18, maxS: 60 },
    { t: 'Río Thu Bồn', p: [108.372, 15.8695], minS: 20, maxS: 100 },
    { t: 'Isla de Cát Bà', p: [107.005, 20.765], minS: 8, maxS: 40 },
    { t: 'Bahía de Hạ Long', p: [107.24, 20.955], minS: 8, maxS: 40 }
  ];

  /* ---------- Mapas por día ---------- */
  var MAPS = VN.MAPS;

  /* ---------- Lugares: foto y por qué ir ---------- */
  var PLACE = VN.PLACE;
  var PH = VN.PH;
  var EVP = VN.EVP;

  /* ---------- Ruta general ---------- */
  var OV = {
    box: [103.5, 110.6, 23.6, 8.5], W: 450,
    stops: [
      { n: 'Ho Chi Minh', lon: 106.7, lat: 10.78, c: 'var(--sur)', lab: [14, 5, 'start'], sub: '6–8 feb · 3 noches' },
      { n: 'Hội An', lon: 108.33, lat: 15.88, c: 'var(--centro)', lab: [14, 5, 'start'], sub: '8–12 feb · 4 noches' },
      { n: 'Huế', lon: 107.58, lat: 16.46, c: 'var(--centro)', lab: [-14, 5, 'end'], sub: '12–13 feb · 1 noche' },
      { n: 'Hà Nội', lon: 105.85, lat: 21.03, c: 'var(--norte)', lab: [-14, 5, 'end'], sub: '13–15 feb · 2 noches, y 17–20 feb · 3 noches' },
      { n: 'Ninh Bình', lon: 105.97, lat: 20.25, c: 'var(--norte)', lab: [-14, 5, 'end'], sub: '15–16 feb · 1 noche' },
      { n: 'Bahía de Hạ Long', lon: 107.05, lat: 20.93, c: 'var(--norte)', lab: [12, 22, 'start'], sub: '16–17 feb · 1 noche en crucero' }
    ],
    legs: [[0, 1, 'air', 30], [1, 2, 'car', 0], [2, 3, 'air', 24], [3, 4, 'car', 0], [4, 5, 'car', 0], [5, 3, 'car', 0], [3, 0, 'air', 46]]
  };
  var STAGES = [
    ['5–6 feb', 'Madrid → Ho Chi Minh', 'intl', 'Vuelo', '18 h 30'],
    ['8 feb', 'Ho Chi Minh → Đà Nẵng → Hội An', 'air', 'Vuelo y coche', '1 h 20 + 45 min'],
    ['12 feb', 'Hội An → Huế por Hải Vân', 'car', 'Coche', '~4 h'],
    ['13 feb', 'Huế → Hà Nội', 'air', 'Vuelo', '1 h 15'],
    ['15 feb', 'Hà Nội → Ninh Bình', 'car', 'Coche', '~2 h'],
    ['16 feb', 'Ninh Bình → bahía de Hạ Long', 'car', 'Coche', '3,5–4,5 h'],
    ['17 feb', 'Hạ Long → Hà Nội', 'car', 'Shuttle', '~3 h'],
    ['20 feb', 'Hà Nội → Ho Chi Minh', 'air', 'Vuelo', '2 h 10'],
    ['21 feb', 'Ho Chi Minh → Madrid', 'intl', 'Vuelo', '24 h']
  ];

  /* ---------- Utilidades ---------- */
  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function hv(a, b) {
    var t = Math.PI / 180, dLa = (b[1] - a[1]) * t, dLo = (b[0] - a[0]) * t;
    var h = Math.pow(Math.sin(dLa / 2), 2) + Math.cos(a[1] * t) * Math.cos(b[1] * t) * Math.pow(Math.sin(dLo / 2), 2);
    return 2 * 6371 * Math.asin(Math.sqrt(h));
  }
  function fmtT(m) {
    m = Math.max(1, Math.round(m / 5) * 5 || 1);
    if (m < 60) return m + ' min';
    var h = Math.floor(m / 60), r = m % 60;
    return h + ' h' + (r ? ' ' + (r < 10 ? '0' : '') + r + ' min' : '');
  }
  function fmtK(k) { return k < 1 ? '~' + Math.round(k * 10) / 10 + ' km' : k < 10 ? '~' + (Math.round(k * 2) / 2) + ' km' : '~' + Math.round(k) + ' km'; }
  var MODE = { car: 'en coche', walk: 'a pie', bike: 'en bici', boat: 'en barco' };

  /* Proyección común de los mapas: caja [lon0, lon1, latSup, latInf] en un ancho de W unidades. */
  function proj(box, W) {
    var lon0 = box[0], lon1 = box[1], latT = box[2], latB = box[3];
    var cs = Math.cos(((latT + latB) / 2) * Math.PI / 180), kx = W / (lon1 - lon0), ky = kx / cs;
    var p = { W: W, H: Math.round((latT - latB) * ky), s: kx / (111.32 * cs) };
    p.X = function (lo) { return (lo - lon0) * kx; };
    p.Y = function (la) { return (latT - la) * ky; };
    p.D = function (pts, close) { return pts.map(function (q, i) { return (i ? 'L' : 'M') + p.X(q[0]).toFixed(1) + ' ' + p.Y(q[1]).toFixed(1); }).join('') + (close ? 'Z' : ''); };
    return p;
  }
  /* Base del mapa: tierra, mar y accidentes, comunes al mapa de ruta y a los de cada día. */
  function base(svg, pj, overview) {
    var s = pj.s;
    S('rect', { width: pj.W, height: pj.H, fill: overview ? 'var(--neighbor)' : 'var(--land)' }, svg);
    if (overview) S('path', { d: pj.D(COAST.slice(0, -2).concat(BORDER), true), fill: 'var(--land)' }, svg);
    S('path', { d: pj.D(COAST, true), fill: 'var(--water)', opacity: .55 }, svg);
    if (overview) S('path', { d: pj.D(BORDER), fill: 'none', stroke: 'var(--muted)', 'stroke-width': 1.2, 'stroke-dasharray': '4 4', opacity: .6 }, svg);
    if (s >= 8) {
      S('path', { d: pj.D(LAKES.catba, true), fill: 'var(--land)', stroke: 'var(--karst)', 'stroke-width': 2 }, svg);
      ISL.forEach(function (it) {
        var x = pj.X(it[0]), y = pj.Y(it[1]);
        if (x < -20 || x > pj.W + 20 || y < -20 || y > pj.H + 20) return;
        S('ellipse', { cx: x, cy: y, rx: Math.max(4, it[2] * s * .8), ry: Math.max(5, it[2] * s * 1.1), fill: 'var(--karst)', opacity: .75 }, svg);
      });
    }
    if (s >= 40) {
      S('path', { d: pj.D(LAKES.westlake, true), fill: 'var(--water)', opacity: .7 }, svg);
      S('path', { d: pj.D(LAKES.hoankiem, true), fill: 'var(--water)', opacity: .8 }, svg);
    }
    RIVERS.forEach(function (r) {
      if (s < (r.minS || 0) || s > (r.maxS || 1e9)) return;
      var wpx = Math.max(2.5, Math.min(60, r.w * s));
      S('path', { d: pj.D(r.p), fill: 'none', stroke: 'var(--water)', 'stroke-width': wpx, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: .9 }, svg);
    });
  }

  function drawMapSVG(cfg, day) {
    var pj = proj(cfg.box, 600), W = pj.W, H = pj.H, s = pj.s, X = pj.X, Y = pj.Y, D = pj.D;
    var fig = document.createElement('figure');
    var cap = document.createElement('figcaption'); cap.textContent = cfg.title; fig.appendChild(cap);
    var svg = S('svg', { viewBox: '0 0 ' + W + ' ' + H, 'class': 'msvg', role: 'img', 'aria-label': 'Mapa: ' + cfg.title }, fig);
    base(svg, pj, false);

    var vis = ROADS.filter(function (r) { return s >= (r.minS || 0) && s <= (r.maxS || 1e9); });
    var W3 = { hw: [9, 6], main: [7, 4.5], st: [5, 3] };
    ['st', 'main', 'hw'].forEach(function (t) {
      vis.filter(function (r) { return r.t === t; }).forEach(function (r) {
        S('path', { d: D(r.p), fill: 'none', stroke: 'var(--roadout)', 'stroke-width': W3[t][0], 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, svg);
        S('path', { d: D(r.p), fill: 'none', stroke: 'var(--roadin)', 'stroke-width': W3[t][1], 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, svg);
      });
    });
    function inside(x, y) { return x > 20 && x < W - 20 && y > 16 && y < H - 16; }
    function label(txt, lo, la, dx, dy, a, cls) {
      var x = X(lo) + (dx || 0), y = Y(la) + (dy || 0);
      if (!inside(x, y)) return;
      var t = S('text', { x: x, y: y, 'text-anchor': a || 'middle', 'class': cls }, svg); t.textContent = txt;
    }
    GEO.forEach(function (g) { if (s >= (g.minS || 0) && s <= (g.maxS || 1e9)) label(g.t, g.p[0], g.p[1], 0, 0, 'middle', g.c || 'geo'); });
    vis.forEach(function (r) { if (r.lbl) label(r.n, r.lbl[0], r.lbl[1], r.lbl[2], r.lbl[3], r.lbl[4], 'rl'); });

    /* Ruta, tramos y numeración */
    var path = [], pins = [], order = [];
    cfg.route.forEach(function (it) {
      if (typeof it === 'string') {
        var q = P[it]; path.push([q.lon, q.lat]); pins.push([path.length - 1, it]);
        if (order.indexOf(it) < 0) order.push(it);
      } else path.push(it);
    });
    S('path', { d: D(path), fill: 'none', stroke: 'currentColor', 'stroke-width': 4, 'stroke-dasharray': '11 7', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, svg);
    var legs = [], total = 0, totalMin = 0;
    for (var k = 0; k < pins.length - 1; k++) {
      var i0 = pins[k][0], i1 = pins[k + 1][0], len = 0;
      for (var j = i0; j < i1; j++) len += hv(path[j], path[j + 1]);
      var f = cfg.mode === 'walk' ? 1.25 : cfg.mode === 'bike' ? 1.2 : cfg.mode === 'boat' ? 1.2 : (i1 - i0 > 1 ? 1.15 : 1.35);
      var km = len * f;
      var sp = cfg.speed || (cfg.mode === 'walk' ? 4 : cfg.mode === 'bike' ? 12 : cfg.mode === 'boat' ? 14 : km < 8 ? 18 : km < 40 ? 32 : km < 100 ? 48 : 55);
      var min = km / sp * 60; total += km; totalMin += min;
      legs.push({ a: order.indexOf(pins[k][1]) + 1, b: order.indexOf(pins[k + 1][1]) + 1, km: km, min: min });
      /* etiqueta de distancia en el punto medio */
      var half = len / 2, acc = 0, mp = path[i0];
      for (var m = i0; m < i1; m++) { var sg = hv(path[m], path[m + 1]); if (acc + sg >= half) { var u = sg ? (half - acc) / sg : 0; mp = [path[m][0] + (path[m + 1][0] - path[m][0]) * u, path[m][1] + (path[m + 1][1] - path[m][1]) * u]; break; } acc += sg; }
      if (km >= 1.5) label(fmtK(km), mp[0], mp[1], 0, -9, 'middle', 'leg');
    }

    /* Pines */
    var COL = { nat: 'var(--jade)', mus: 'var(--indigo)', mon: 'var(--gold)', hotel: 'var(--teal)', hub: 'var(--fg)', mkt: 'var(--lotus)', sm: 'var(--muted)' };
    order.forEach(function (id, n) {
      var q = P[id], x = X(q.lon), y = Y(q.lat), c = COL[q.t] || 'var(--fg)', g = S('g', { 'class': 'pin', tabindex: 0, role: 'button', 'aria-label': 'Por qué ir: ' + q.full, 'data-place': id }, svg);
      var sh;
      if (q.t === 'nat') sh = S('polygon', { points: x + ',' + (y - 15) + ' ' + (x + 15) + ',' + (y + 11) + ' ' + (x - 15) + ',' + (y + 11) }, g);
      else if (q.t === 'mus') sh = S('rect', { x: x - 12, y: y - 12, width: 24, height: 24, rx: 3 }, g);
      else if (q.t === 'mon') sh = S('polygon', { points: x + ',' + (y - 15) + ' ' + (x + 15) + ',' + y + ' ' + x + ',' + (y + 15) + ' ' + (x - 15) + ',' + y }, g);
      else sh = S('circle', { cx: x, cy: y, r: q.t === 'sm' ? 8 : 12 }, g);
      sh.setAttribute('fill', c); sh.setAttribute('stroke', 'var(--bg)'); sh.setAttribute('stroke-width', 2.5);
      var num = S('text', { x: x, y: y + (q.t === 'nat' ? 8 : 5), 'class': 'num' }, g); num.textContent = n + 1;
      var lb = (cfg.lab && cfg.lab[id]) || [18, 5, 'start'];
      var tx = x + lb[0], anchor = lb[2], w = q.l.length * 8.2;
      if (anchor === 'start' && tx + w > W - 4) { anchor = 'end'; tx = x - Math.abs(lb[0]); }
      else if (anchor === 'end' && tx - w < 4) { anchor = 'start'; tx = x + Math.abs(lb[0]); }
      var t = S('text', { x: tx, y: y + lb[1], 'text-anchor': anchor }, g); t.textContent = q.l;
    });

    /* Escala y norte */
    var nice = [0.2, 0.5, 1, 2, 5, 10, 20, 50, 100], kmS = 5;
    for (var z = 0; z < nice.length; z++) if (nice[z] * s >= 70 && nice[z] * s <= 220) { kmS = nice[z]; break; }
    var bl = kmS * s, bx = W - 16 - bl, by = H - 14;
    S('path', { d: 'M' + bx + ' ' + (by - 6) + 'V' + by + 'H' + (bx + bl) + 'V' + (by - 6), fill: 'none', stroke: 'var(--fg)', 'stroke-width': 2 }, svg);
    var st = S('text', { x: bx + bl / 2, y: by - 9, 'text-anchor': 'middle', 'class': 'rl' }, svg); st.textContent = kmS + ' km';
    S('path', { d: 'M' + (W - 24) + ' 40V14M' + (W - 24) + ' 14l-6 10M' + (W - 24) + ' 14l6 10', fill: 'none', stroke: 'var(--fg)', 'stroke-width': 2 }, svg);
    var nt = S('text', { x: W - 24, y: 58, 'text-anchor': 'middle', 'class': 'rl' }, svg); nt.textContent = 'N';

    /* Leyenda */
    var leg = document.createElement('div'); leg.className = 'mleg';
    var ro = 'stroke="var(--roadout)"', ri = 'stroke="var(--roadin)"', sw = function (inner) { return '<svg viewBox="0 0 30 16" aria-hidden="true">' + inner + '</svg>'; };
    var roadSw = function (w1, w2) { return sw('<path d="M1 8H29" ' + ro + ' stroke-width="' + w1 + '" stroke-linecap="round"/><path d="M1 8H29" ' + ri + ' stroke-width="' + w2 + '" stroke-linecap="round"/>'); };
    var sym = '<div><h4>Leyenda</h4><ul class="sw">' +
      '<li>' + sw('<path d="M1 8H29" stroke="currentColor" stroke-width="4" stroke-dasharray="8 5"/>') + 'Ruta del día</li>' +
      '<li>' + roadSw(9, 6) + 'Autopista</li>' +
      '<li>' + roadSw(7, 4.5) + 'Vía principal</li>' +
      '<li>' + roadSw(5, 3) + 'Calle</li>' +
      '<li>' + sw('<path d="M1 8H29" stroke="var(--water)" stroke-width="6" stroke-linecap="round"/>') + 'Río o canal</li>' +
      '<li>' + sw('<polygon points="15,1 24,14 6,14" fill="var(--jade)"/>') + 'Naturaleza y paisajes</li>' +
      '<li>' + sw('<rect x="8" y="2" width="14" height="12" rx="2" fill="var(--indigo)"/>') + 'Museos y teatros</li>' +
      '<li>' + sw('<polygon points="15,0 23,8 15,16 7,8" fill="var(--gold)"/>') + 'Templos, pagodas y ciudadelas</li>' +
      '<li>' + sw('<circle cx="15" cy="8" r="6" fill="var(--lotus)"/>') + 'Mercados y calles</li>' +
      '<li>' + sw('<circle cx="15" cy="8" r="6" fill="var(--teal)"/>') + 'Hotel o fondeo</li>' +
      '<li>' + sw('<circle cx="15" cy="8" r="6" fill="var(--fg)"/>') + 'Aeropuerto, puerto y paradas</li></ul></div>';
    var rows = legs.map(function (l) {
      return '<tr><td><span class="nb">' + l.a + '</span>→<span class="nb">' + l.b + '</span> ' + P[order[l.a - 1]].l + ' → ' + P[order[l.b - 1]].l + '</td><td>' + fmtK(l.km) + '</td><td>' + fmtT(l.min) + '</td></tr>';
    }).join('');
    var names = order.map(function (id, n) { return '<span class="nb">' + (n + 1) + '</span> ' + P[id].full; }).join(' · ');
    var dist = '<div><h4>Distancias (' + MODE[cfg.mode] + ')</h4><table class="dist"><tbody>' + rows + '<tr class="tot"><td>Total</td><td>' + fmtK(total) + '</td><td>' + fmtT(totalMin) + '</td></tr></tbody></table></div>';
    leg.innerHTML = dist + '<details class="symleg"><summary>Leyenda de símbolos y calles</summary>' + sym + '</details><p class="mnote">' + names + '. Distancias por carretera aproximadas; el tiempo supone tráfico normal, en Tết puede variar.' + (cfg.note ? ' ' + cfg.note : '') + '</p>';
    fig.appendChild(leg);

    var box = document.createElement('div'); box.className = 'mapbox'; box.appendChild(fig);
    var tgt = day.querySelector('.dside'); if (tgt) tgt.appendChild(box); else day.insertBefore(box, day.querySelector('.events'));
  }

  /* Mapa de la ruta completa (esquema SVG de respaldo) */
  function drawOverviewSVG() {
    var fig = document.getElementById('ovMap');
    var pj = proj(OV.box, OV.W);
    var svg = S('svg', { viewBox: '0 0 ' + pj.W + ' ' + pj.H, 'class': 'msvg', role: 'img', 'aria-label': 'Mapa de Vietnam con la ruta del viaje de sur a norte' }, fig);
    fig.insertBefore(svg, null);
    base(svg, pj, true);
    var pt = OV.stops.map(function (q) { return [pj.X(q.lon), pj.Y(q.lat)]; });
    OV.legs.forEach(function (lg) {
      var a = pt[lg[0]], b = pt[lg[1]];
      if (lg[2] === 'air') {
        var dx = b[0] - a[0], dy = b[1] - a[1], len = Math.sqrt(dx * dx + dy * dy) || 1;
        var cx = (a[0] + b[0]) / 2 + (-dy / len) * lg[3], cy = (a[1] + b[1]) / 2 + (dx / len) * lg[3];
        S('path', { d: 'M' + a[0].toFixed(1) + ' ' + a[1].toFixed(1) + 'Q' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ' ' + b[0].toFixed(1) + ' ' + b[1].toFixed(1), fill: 'none', stroke: 'var(--hue)', 'stroke-width': 3, 'stroke-dasharray': '2 6', 'stroke-linecap': 'round' }, svg);
      } else {
        var key = lg[0] + '-' + lg[1];
        var pts = [[OV.stops[lg[0]].lon, OV.stops[lg[0]].lat]];
        if (key === '4-5') pts.push([106.17, 20.42], [106.69, 20.85]);
        if (key === '1-2') pts.push([108.13, 16.2]);
        pts.push([OV.stops[lg[1]].lon, OV.stops[lg[1]].lat]);
        S('path', { d: pj.D(pts), fill: 'none', stroke: 'var(--red)', 'stroke-width': 3.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, svg);
      }
    });
    OV.stops.forEach(function (q, i) {
      var x = pt[i][0], y = pt[i][1];
      var g = S('g', {}, svg);
      var c = S('circle', { cx: x, cy: y, r: 12, fill: q.c, stroke: 'var(--bg)', 'stroke-width': 2.5 }, g);
      var num = S('text', { x: x, y: y + 5, 'class': 'num' }, g); num.textContent = i + 1;
      var t = S('text', { x: x + q.lab[0], y: y + q.lab[1], 'text-anchor': q.lab[2], 'class': 'cty' }, g); t.textContent = q.n;
    });
    GEO.forEach(function (g) { if (pj.s >= (g.minS || 0) && pj.s <= (g.maxS || 1e9)) { var t = S('text', { x: pj.X(g.p[0]), y: pj.Y(g.p[1]), 'text-anchor': 'middle', 'class': g.c || 'geo' }, svg); t.textContent = g.t; } });
    var kmS = 200, bl = kmS * pj.s, bx = pj.W - 16 - bl, by = pj.H - 14;
    S('path', { d: 'M' + bx + ' ' + (by - 6) + 'V' + by + 'H' + (bx + bl) + 'V' + (by - 6), fill: 'none', stroke: 'var(--fg)', 'stroke-width': 2 }, svg);
    var st = S('text', { x: bx + bl / 2, y: by - 9, 'text-anchor': 'middle', 'class': 'rl' }, svg); st.textContent = kmS + ' km';
    S('path', { d: 'M' + (pj.W - 24) + ' 40V14M' + (pj.W - 24) + ' 14l-6 10M' + (pj.W - 24) + ' 14l6 10', fill: 'none', stroke: 'var(--fg)', 'stroke-width': 2 }, svg);
    var nt = S('text', { x: pj.W - 24, y: 58, 'text-anchor': 'middle', 'class': 'rl' }, svg); nt.textContent = 'N';
    var note = document.createElement('p'); note.className = 'mnote';
    note.innerHTML = '<span class="mode car">Carretera</span><span class="mode air">Vuelo</span> Esquema aproximado: las costas y fronteras no son exactas.';
    fig.appendChild(note);
    document.getElementById('ovStops').innerHTML = OV.stops.map(function (q, i) {
      return '<li style="--c:' + q.c + '"><span class="nb" style="--a:' + q.c + '">' + (i + 1) + '</span><div><b>' + q.n + '</b><small>' + q.sub + '</small></div></li>';
    }).join('');
    document.getElementById('ovStages').innerHTML = STAGES.map(function (r) {
      return '<tr><td>' + r[0] + '</td><td><span class="mode ' + r[2] + '">' + r[3] + '</span> ' + r[1] + '</td><td>' + r[4] + '</td></tr>';
    }).join('');
  }
  /* ---------- Mapas con teselas (Leaflet + OpenStreetMap/CARTO). Si Leaflet no carga, se dibujan los esquemas SVG. ---------- */
  var LMAPS = [];
  function isDark() {
    var t = document.documentElement.getAttribute('data-theme');
    if (t) return t === 'dark';
    return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  }
  function tiles() {
    return L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19, className: 'osm',
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    });
  }
  function newLMap(el) {
    var m = L.map(el, { scrollWheelZoom: false, dragging: !L.Browser.mobile, tap: false, zoomSnap: 0.25 });
    var rec = { m: m, tl: tiles().addTo(m) };
    LMAPS.push(rec);
    if (window.ResizeObserver) new ResizeObserver(function () { m.invalidateSize(); if (m.__fit && !m.__fitted && el.clientWidth) { m.__fitted = true; m.__fit(); } }).observe(el);
    return m;
  }
  function retile() { LMAPS.forEach(function (r) { r.m.removeLayer(r.tl); r.tl = tiles().addTo(r.m); }); }
  if (window.L) {
    new MutationObserver(retile).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    var mqd = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)');
    if (mqd && mqd.addEventListener) mqd.addEventListener('change', retile);
  }
  var PCOL = { nat: 'var(--jade)', mus: 'var(--indigo)', mon: 'var(--gold)', hotel: 'var(--teal)', hub: '#4b4b4b', mkt: 'var(--lotus)', sm: '#8a8a8a' };
  var esc = function (t) { return String(t).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); };
  function pinIcon(id, n) {
    var q = P[id];
    return L.divIcon({ className: 'lpinw', iconSize: [30, 30], iconAnchor: [15, 36], tooltipAnchor: [16, -20],
      html: '<div class="lpin pin" data-place="' + id + '" tabindex="0" role="button" aria-label="Por qué ir: ' + esc(q.full) + '" style="--c:' + (PCOL[q.t] || '#4b4b4b') + '"><span>' + n + '</span></div>' });
  }
  /* Rótulos de los pines sin solaparse ni salirse del mapa: cada uno prueba derecha, izquierda, arriba y abajo; si no cabe
     en ninguna, se oculta (el número sigue en el pin y el nombre, en «Distancias» y en la ficha). */
  function declutter(map, marks) {
    var DIRS = ['right', 'left', 'top', 'bottom'];
    /* Desplazamiento de cada dirección para no tapar su propio pin (ancla del icono: 16, −20) */
    var OFF = { right: [0, 0], left: [-32, 0], top: [-16, -18], bottom: [-16, 10] };
    var over = function (a, b) { return a.left < b.right - 1 && a.right > b.left + 1 && a.top < b.bottom - 1 && a.bottom > b.top + 1; };
    var run = function () {
      var taken = [], box = map.getContainer().getBoundingClientRect();
      var out = function (r) { return r.left < box.left + 2 || r.right > box.right - 2 || r.top < box.top + 2 || r.bottom > box.bottom - 2; };
      marks.forEach(function (m) { var e = m.getElement(); if (e) taken.push(e.getBoundingClientRect()); });
      marks.forEach(function (m) {
        var tt = m.getTooltip(), el = tt && tt.getElement(); if (!el) return;
        el.style.visibility = '';
        for (var i = 0; i < DIRS.length; i++) {
          tt.options.direction = DIRS[i]; tt.options.offset = OFF[DIRS[i]]; tt.update();
          var r = el.getBoundingClientRect();
          if (!r.width || (!out(r) && !taken.some(function (t) { return over(r, t); }))) { taken.push(r); return; }
        }
        el.style.visibility = 'hidden';
      });
    };
    var later = function () { requestAnimationFrame(run); };
    map.on('zoomend moveend resize', later);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(later);
  }
  function kmIcon(txt) { return L.divIcon({ className: 'lkmw', iconSize: [0, 0], html: '<span class="lkm">' + txt + '</span>' }); }
  function gmapsUrl(cfg, ids) {
    var seq = ids.filter(function (id, i) { return i === 0 || id !== ids[i - 1]; }).map(function (id) { return P[id].lat + ',' + P[id].lon; });
    var u = 'https://www.google.com/maps/dir/?api=1&origin=' + seq[0] + '&destination=' + seq[seq.length - 1];
    var mid = seq.slice(1, -1).slice(0, 9);
    if (mid.length) u += '&waypoints=' + mid.join('%7C');
    var tm = { car: 'driving', walk: 'walking', bike: 'bicycling' }[cfg.mode];
    return u + (tm ? '&travelmode=' + tm : '');
  }

  function drawMapL(cfg, day) {
    var path = [], pins = [], order = [];
    cfg.route.forEach(function (it) {
      if (typeof it === 'string') {
        var q = P[it]; path.push([q.lon, q.lat]); pins.push([path.length - 1, it]);
        if (order.indexOf(it) < 0) order.push(it);
      } else path.push(it);
    });
    var legs = [], total = 0, totalMin = 0, mids = [];
    for (var k = 0; k < pins.length - 1; k++) {
      var i0 = pins[k][0], i1 = pins[k + 1][0], len = 0;
      for (var j = i0; j < i1; j++) len += hv(path[j], path[j + 1]);
      var f = cfg.mode === 'walk' ? 1.25 : cfg.mode === 'bike' ? 1.2 : cfg.mode === 'boat' ? 1.2 : (i1 - i0 > 1 ? 1.15 : 1.35);
      var km = len * f;
      var sp = cfg.speed || (cfg.mode === 'walk' ? 4 : cfg.mode === 'bike' ? 12 : cfg.mode === 'boat' ? 14 : km < 8 ? 18 : km < 40 ? 32 : km < 100 ? 48 : 55);
      var min = km / sp * 60; total += km; totalMin += min;
      legs.push({ a: order.indexOf(pins[k][1]) + 1, b: order.indexOf(pins[k + 1][1]) + 1, km: km, min: min });
      var half = len / 2, acc = 0, mp = path[i0];
      for (var m = i0; m < i1; m++) { var sgm = hv(path[m], path[m + 1]); if (acc + sgm >= half) { var u = sgm ? (half - acc) / sgm : 0; mp = [path[m][0] + (path[m + 1][0] - path[m][0]) * u, path[m][1] + (path[m + 1][1] - path[m][1]) * u]; break; } acc += sgm; }
      if (km >= 1.5) mids.push([mp, km]);
    }
    var fig = document.createElement('figure');
    var cap = document.createElement('figcaption');
    cap.innerHTML = '<span>' + cfg.title + '</span><a class="gmaps" target="_blank" rel="noopener" href="' + gmapsUrl(cfg, pins.map(function (p) { return p[1]; })) + '">Abrir en Google Maps <span class="mi" aria-hidden="true">open_in_new</span></a>';
    fig.appendChild(cap);
    var el = document.createElement('div'); el.className = 'lmap'; el.setAttribute('role', 'region'); el.setAttribute('aria-label', 'Mapa: ' + cfg.title);
    fig.appendChild(el);
    var leg = document.createElement('div'); leg.className = 'mleg';
    var dot = function (c) { return '<svg viewBox="0 0 30 16" aria-hidden="true"><circle cx="15" cy="8" r="6.5" fill="' + c + '" stroke="#fff" stroke-width="1.5"/></svg>'; };
    var line = '<svg viewBox="0 0 30 16" aria-hidden="true"><path d="M1 8H29" stroke="#fff" stroke-width="8" stroke-linecap="round"/><path d="M1 8H29" stroke="currentColor" stroke-width="4.5" stroke-linecap="round"' + (cfg.mode === 'walk' ? ' stroke-dasharray="1 7"' : cfg.mode === 'boat' ? ' stroke-dasharray="9 6"' : '') + '/></svg>';
    var sym = '<div><h4>Leyenda</h4><ul class="sw">' +
      '<li>' + line + 'Ruta del día (' + MODE[cfg.mode] + ')</li>' +
      '<li>' + dot('var(--gold)') + 'Templos, pagodas y ciudadelas</li>' +
      '<li>' + dot('var(--jade)') + 'Naturaleza y paisajes</li>' +
      '<li>' + dot('var(--indigo)') + 'Museos y teatros</li>' +
      '<li>' + dot('var(--lotus)') + 'Mercados y calles</li>' +
      '<li>' + dot('var(--teal)') + 'Hotel o fondeo</li>' +
      '<li>' + dot('#4b4b4b') + 'Aeropuerto, puerto y paradas</li></ul></div>';
    var rows = legs.map(function (l) {
      return '<tr><td><span class="nb">' + l.a + '</span>→<span class="nb">' + l.b + '</span> ' + P[order[l.a - 1]].l + ' → ' + P[order[l.b - 1]].l + '</td><td>' + fmtK(l.km) + '</td><td>' + fmtT(l.min) + '</td></tr>';
    }).join('');
    var names = order.map(function (id, n) { return '<span class="nb">' + (n + 1) + '</span> ' + P[id].full; }).join(' · ');
    leg.innerHTML = '<details class="symleg mdist"><summary>Distancias <b>' + fmtK(total) + ' · ' + fmtT(totalMin) + '</b> <span>' + MODE[cfg.mode] + '</span></summary><table class="dist"><tbody>' + rows + '<tr class="tot"><td>Total</td><td>' + fmtK(total) + '</td><td>' + fmtT(totalMin) + '</td></tr></tbody></table><p class="mnote">' + names + '. Distancias por carretera estimadas; en Tết el tiempo puede variar.' + (cfg.note ? ' ' + cfg.note : '') + '</p></details>' +
      '<details class="symleg"><summary>Leyenda de colores</summary>' + sym + '</details>';
    fig.appendChild(leg);
    var box = document.createElement('div'); box.className = 'mapbox'; box.appendChild(fig);
    var tgt = day.querySelector('.dside'); if (tgt) tgt.appendChild(box); else day.insertBefore(box, day.querySelector('.events'));

    var map = newLMap(el), ll = path.map(function (p) { return [p[1], p[0]]; });
    var dash = cfg.mode === 'walk' ? '1 9' : cfg.mode === 'boat' ? '10 8' : null;
    L.polyline(ll, { className: 'lcase', weight: 9, opacity: 1, lineCap: 'round', lineJoin: 'round', interactive: false }).addTo(map);
    L.polyline(ll, { className: 'lroute', weight: 5, opacity: 1, dashArray: dash, lineCap: 'round', lineJoin: 'round', interactive: false }).addTo(map);
    mids.forEach(function (x) { L.marker([x[0][1], x[0][0]], { icon: kmIcon(fmtK(x[1])), interactive: false, keyboard: false }).addTo(map); });
    var marks = order.map(function (id, n) {
      var q = P[id];
      return L.marker([q.lat, q.lon], { icon: pinIcon(id, n + 1), keyboard: false, riseOnHover: true })
        .bindTooltip(q.l, { permanent: true, direction: 'auto', className: 'ltip', interactive: false })
        .addTo(map);
    });
    declutter(map, marks);
    map.__fit = function () { map.fitBounds(L.latLngBounds(ll), { paddingTopLeft: [60, 40], paddingBottomRight: [60, 30], maxZoom: 16 }); };
    if (el.clientWidth) { map.__fitted = true; map.__fit(); } else map.setView(ll[0], 12);
    L.control.scale({ imperial: false, position: 'bottomleft' }).addTo(map);
  }

  function drawOverviewL() {
    var fig = document.getElementById('ovMap');
    var el = document.createElement('div'); el.className = 'lmap ov'; el.setAttribute('role', 'region'); el.setAttribute('aria-label', 'Mapa de Vietnam con la ruta del viaje de sur a norte');
    fig.appendChild(el);
    var note = document.createElement('p'); note.className = 'mnote';
    note.innerHTML = '<span class="mode car">Carretera</span><span class="mode air">Vuelo</span> Pulsa + y − para acercarte. Trazados aproximados.';
    fig.appendChild(note);
    var map = newLMap(el), all = [];
    OV.legs.forEach(function (lg) {
      var a = OV.stops[lg[0]], b = OV.stops[lg[1]], pts;
      if (lg[2] === 'air') {
        var A = [a.lat, a.lon], B = [b.lat, b.lon], k = lg[3] / 160;
        var C = [(A[0] + B[0]) / 2 + (B[1] - A[1]) * k, (A[1] + B[1]) / 2 - (B[0] - A[0]) * k];
        pts = [];
        for (var t = 0; t <= 1.001; t += 0.05) pts.push([(1 - t) * (1 - t) * A[0] + 2 * (1 - t) * t * C[0] + t * t * B[0], (1 - t) * (1 - t) * A[1] + 2 * (1 - t) * t * C[1] + t * t * B[1]]);
        L.polyline(pts, { className: 'lair', weight: 3, dashArray: '2 8', lineCap: 'round', interactive: false }).addTo(map);
      } else {
        var key = lg[0] + '-' + lg[1];
        pts = [[a.lat, a.lon]];
        if (key === '4-5') pts.push([20.42, 106.17], [20.85, 106.69]);
        if (key === '1-2') pts.push([16.2, 108.13]);
        pts.push([b.lat, b.lon]);
        L.polyline(pts, { className: 'lcase', weight: 8, interactive: false, lineCap: 'round' }).addTo(map);
        L.polyline(pts, { className: 'lcar', weight: 4.5, interactive: false, lineCap: 'round', lineJoin: 'round' }).addTo(map);
      }
      all = all.concat(pts);
    });
    OV.stops.forEach(function (q, i) {
      all.push([q.lat, q.lon]);
      var left = q.lab[2] === 'end';
      L.marker([q.lat, q.lon], { keyboard: false, icon: L.divIcon({ className: 'lpinw', iconSize: [28, 28], iconAnchor: [14, 14], tooltipAnchor: [left ? -14 : 14, 0], html: '<div class="lstop" style="--c:' + q.c + '"><span>' + (i + 1) + '</span></div>' }) })
        .bindTooltip(q.n, { permanent: true, direction: left ? 'left' : 'right', className: 'ltip big', interactive: false })
        .addTo(map);
    });
    map.__fit = function () { map.fitBounds(L.latLngBounds(all), { padding: [30, 30] }); };
    if (el.clientWidth) { map.__fitted = true; map.__fit(); } else map.setView([16, 106], 5);
    L.control.scale({ imperial: false, position: 'bottomleft' }).addTo(map);
    document.getElementById('ovStops').innerHTML = OV.stops.map(function (q, i) {
      return '<li style="--c:' + q.c + '"><span class="nb" style="--a:' + q.c + '">' + (i + 1) + '</span><div><b>' + q.n + '</b><small>' + q.sub + '</small></div></li>';
    }).join('');
    document.getElementById('ovStages').innerHTML = STAGES.map(function (r) {
      return '<tr><td>' + r[0] + '</td><td><span class="mode ' + r[2] + '">' + r[3] + '</span> ' + r[1] + '</td><td>' + r[4] + '</td></tr>';
    }).join('');
  }
  function drawMap(cfg, day) {
    if (window.L) { try { return drawMapL(cfg, day); } catch (e) { if (window.console) console.error(e); } }
    return drawMapSVG(cfg, day);
  }
  function drawOverview() {
    if (window.L) { try { return drawOverviewL(); } catch (e) { if (window.console) console.error(e); } }
    return drawOverviewSVG();
  }

  /* El mapa general sigue la ruta del norte seleccionada. */
  var overviewBase = { stops: OV.stops.slice(), legs: OV.legs.slice(), stages: STAGES.slice() };
  var overviewChoice = null;
  function syncOverview() {
    var fig = $id('ovMap'); if (!fig) return;
    var id = sel['norte-fansipan-bahia'] ? 'norte-fansipan-bahia' : sel['norte-fansipan-ninh'] ? 'norte-fansipan-ninh' : 'norte-maichau-bahia';
    if (overviewChoice === id) return; overviewChoice = id;
    LMAPS = LMAPS.filter(function (rec) { if (!fig.contains(rec.m.getContainer())) return true; rec.m.remove(); return false; });
    fig.innerHTML = '<figcaption>Vietnam, de sur a norte · ' + ALT_BY[id].title + '</figcaption>';
    OV.stops = overviewBase.stops.slice(0, 6).map(function (x) { return Object.assign({}, x); });
    OV.stops[3].sub = '13–15 y 19–20 feb'; OV.stops[4].sub = id === 'norte-maichau-bahia' ? '16–18 feb · 2 noches' : '17–19 feb · 2 noches';
    var mai = id === 'norte-maichau-bahia', bay = id !== 'norte-fansipan-ninh';
    OV.stops[5].sub = mai ? '18–19 feb · noche en crucero' : '19 feb · crucero de día';
    OV.stops.push(mai ? { n:'Mai Châu', lon:105.07, lat:20.67, c:'var(--norte)', lab:[-14,5,'end'], sub:'15–16 feb · valle rural' } : { n:'Sa Pa', lon:103.8438, lat:22.3364, c:'var(--norte)', lab:[14,5,'start'], sub:'15–17 feb · Fansipan' });
    if (!bay) OV.stops.splice(5, 1);
    var extra = bay ? 6 : 5;
    OV.legs = [[0,1,'air',30],[1,2,'car',0],[2,3,'air',24],[3,extra,'car',0],[extra,4,'car',0]];
    if (bay) OV.legs.push([4,5,'car',0],[5,3,'car',0]); else OV.legs.push([4,3,'car',0]);
    OV.legs.push([3,0,'air',46]);
    STAGES = overviewBase.stages.slice(0,4).concat(mai ? [['15 feb','Hà Nội → Mai Châu','car','Coche','3–4 h'],['16 feb','Mai Châu → Ninh Bình','car','Coche','3–4 h']] : [['15 feb','Hà Nội → Sa Pa','car','Coche','5–6 h'],['17 feb','Sa Pa → Ninh Bình','car','Coche','7–8 h']]);
    if (bay) STAGES = STAGES.concat([[mai ? '18 feb' : '19 feb','Ninh Bình → Hạ Long','car','Coche','3,5–4 h'],[mai ? '19 feb' : '19 feb','Hạ Long → Hà Nội','car','Coche','2,5–3,5 h']]);
    else STAGES.push(['19 feb','Ninh Bình → Hà Nội','car','Coche','~2 h']);
    STAGES = STAGES.concat(overviewBase.stages.slice(-2));
    try { drawOverview(); } catch (e) { if (window.console) console.error(e); }
  }

  /* ---------- Montaje de cada día ---------- */
  var rows = [], grand = { act: 0, trans: 0, fly: 0, food: 0, lodge: 0 }, DAYREF = {}, ORDER = [];
  var KEYRX = /^(vuelo|aterrizaje|llegada a madrid|embarque|tren )|crucero: embarque/i;
  DAYS.querySelectorAll('.day').forEach(function (day) {
    /* Dos columnas: mapa a un lado, opciones e itinerario al otro */
    var grid = document.createElement('div'); grid.className = 'dgrid';
    grid.innerHTML = '<div class="dside"></div><div class="dmain"></div>';
    day.insertBefore(grid, day.querySelector('.events'));
    grid.lastChild.appendChild(day.querySelector('.events'));
    if (SHOW) (MAPS[day.id] || []).forEach(function (m) { try { drawMap(m, day); } catch (e) { if (window.console) console.error(e); } });
    var nmap = grid.firstChild.children.length;
    if (!nmap) grid.classList.add('nomap'); else if (nmap === 1) grid.firstChild.classList.add('one');

    var t = { act: 0, trans: 0, fly: 0, food: 0, lodge: 0 };
    var costs = COST[day.id] || [];
    day.querySelectorAll('.ev').forEach(function (ev, i) {
      var spec = costs[i];
      if (!spec) return;
      var box = document.createElement('div'); box.className = 'chips';
      spec.split(',').forEach(function (sp) {
        var p = sp.split(':'), chip = document.createElement('span');
        if (p[0] === 'note') { chip.className = 'chip note'; chip.textContent = p[1]; }
        else { t[p[0]] += pxv(p[0], +p[1]); chip.className = 'chip ' + p[0]; chip.textContent = CHIP[p[0]] + ' ~' + eur(pxv(p[0], +p[1])); }
        box.appendChild(chip);
      });
      ev.children[1].appendChild(box);
    });
    var ep = EVP[day.id] || [];
    day.querySelectorAll('.ev').forEach(function (ev, i) {
      var id = ep[i], pl = id && PLACE[id];
      if (!pl) return;
      ev.dataset.place = id;
      if (!SHOW) return;
      var body = ev.children[1], row = document.createElement('div');
      row.className = 'whyrow';
      row.innerHTML = '<button type="button" class="why" aria-label="Por qué ir: ' + P[id].full + '">¿Por qué ir?</button>';
      body.appendChild(row);
      if (pl.img) {
        var fig = document.createElement('span'), im = document.createElement('img'), np = VNG.photos(pl.img).length;
        fig.className = 'evph';
        im.className = 'evimg'; im.src = 'assets/img/' + pl.img + '.jpg'; im.alt = P[id].full;
        im.width = 160; im.height = 112; im.loading = 'lazy'; im.decoding = 'async';
        fig.appendChild(im);
        if (np > 1) fig.insertAdjacentHTML('beforeend', '<span class="evn" aria-hidden="true"><span class="mi">photo_library</span>' + np + '</span>');
        ev.appendChild(fig);
      }
    });

    var ex = EXTRA[day.id] || {};
    t.food += ex.food || 0; t.trans += pxv('trans', ex.trans || 0);
    var lg = LODGE[day.id];
    if (lg) t.lodge = roomPP(lg.room);
    var total = t.act + t.trans + t.fly + t.food + t.lodge;
    var sum = document.createElement('li'); sum.className = 'sum';
    sum.innerHTML = KEYS.map(function (k) {
      return '<div><small>' + LBL[k] + '</small><b>' + (k === 'lodge' && !lg ? 'Sin noche' : '~' + eur(t[k])) + '</b></div>';
    }).join('') + '<div class="tot"><small>Total día</small><b>~' + eur(total) + '</b></div>' +
      (ex.n ? '<p>Incluye ' + eur((ex.food || 0) + (ex.trans || 0)) + ' en ' + ex.n + ' que no figuran arriba.</p>' : '') +
      (lg ? '<p>Alojamiento: ' + roomTxt(lg.room) + ' la noche (' + lg.n + '), repartida entre ' + PAX + '.</p>' : '<p>' + (NOLODGE[day.id] || 'Sin alojamiento.') + '</p>');
    day.querySelector('.events').appendChild(sum);
    rows.push([NAMES[day.id], t, total]);
    KEYS.forEach(function (k) { grand[k] += t[k]; });

    var head = day.querySelector('.date'), dt = document.createElement('span');
    dt.className = 'daytotal'; dt.innerHTML = 'Día: <b>~' + eur(total) + '</b> por persona';
    head.appendChild(dt);
    DAYREF[day.id] = { day: day, t: t, dt: dt, base: day.querySelector('.events') }; ORDER.push(day.id);

    var o = SHOW && OPTS[day.id];
    if (o) {
      var wrap = document.createElement('div'); wrap.className = 'opts';
      var tabs = document.createElement('div'); tabs.className = 'tabs'; tabs.setAttribute('role', 'tablist');
      tabs.setAttribute('aria-label', 'Opciones del día');
      wrap.appendChild(tabs);
      var panels = [], btns = [];
      [['trans', 'Cómo moverse', o.trans], ['tick', 'Entradas', o.tick], ['food', 'Dónde comer', o.food], ['sleep', 'Dónde dormir', o.sleep], ['tet', 'Tết', o.tet]].forEach(function (g) {
        if (!g[2]) return;
        var key = day.id + '-' + g[0];
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'tab ' + g[0]; b.id = 'tab-' + key; b.textContent = g[1];
        b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', 'panel-' + key);
        tabs.appendChild(b); btns.push(b);
        var d = document.createElement('div'); d.className = 'opt ' + g[0]; d.id = 'panel-' + key;
        d.setAttribute('role', 'tabpanel'); d.setAttribute('aria-labelledby', b.id);
        d.innerHTML = '<ul>' + g[2].map(function (it) {
          return '<li><b>' + it[0] + '</b>' + (it[1] ? '<span class="pr">' + it[1] + '</span>' : '') + '<span class="t">' + it[2] + '</span></li>';
        }).join('') + '</ul>';
        wrap.appendChild(d); panels.push(d);
      });
      var show = function (i, focus) {
        btns.forEach(function (b, k) {
          b.setAttribute('aria-selected', k === i ? 'true' : 'false');
          b.tabIndex = k === i ? 0 : -1;
          panels[k].hidden = k !== i;
        });
        if (focus) btns[i].focus();
      };
      btns.forEach(function (b, i) {
        b.addEventListener('click', function () { show(i); });
        b.addEventListener('keydown', function (e) {
          var n = btns.length, k = e.key === 'ArrowRight' ? (i + 1) % n : e.key === 'ArrowLeft' ? (i + n - 1) % n : e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : -1;
          if (k > -1) { e.preventDefault(); show(k, true); }
        });
      });
      show(0);
      var info = document.createElement('details'); info.className = 'dinfo';
      info.innerHTML = '<summary><b>Información práctica</b><span>' + [o.trans && 'transporte', o.tick && 'entradas', o.food && 'comida', o.sleep && 'alojamiento', o.tet && 'Tết'].filter(Boolean).join(' · ') + '</span></summary>';
      info.appendChild(wrap);
      day.querySelector('.dmain').appendChild(info);
    }
    /* Momentos clave del día (vuelos, llegadas, embarques y trenes): se marcan para verlos de un vistazo */
    day.querySelectorAll('.ev').forEach(function (ev) {
      var h = ev.querySelector('h3'); if (h && KEYRX.test(h.textContent)) ev.classList.add('key');
    });
    if (!SHOW) return;
    var nx = day.nextElementSibling;
    var link = document.createElement('a');
    link.className = 'nextday';
    link.href = nx ? '#' + nx.id : 'presupuesto.html';
    link.innerHTML = '<span>' + (nx ? 'Siguiente día: ' + NAMES[nx.id] : 'Ver el presupuesto') + '</span><span class="mi" aria-hidden="true">arrow_downward</span>';
    day.appendChild(link);
  });

  /* ---------- Fotos de cada lugar: ficha al pasar el ratón y galería al pulsar (assets/js/gallery.js) ---------- */
  (function () {
    /* Evento del itinerario que corresponde a un pin: el del mismo día o, desde el mapa general, el primero del viaje */
    var findEv = function (t, id) {
      var day = t.closest('.day'), all = [].slice.call((day || document).querySelectorAll('.ev[data-place="' + id + '"]'));
      return all.filter(function (ev) { return !ev.closest('.is-off, [hidden]'); })[0] || null;
    };
    var goEv = function (ev) {
      var day = ev.closest('.day');
      if (day && day.classList.contains('collapsed')) day.querySelector('.date').click();
      setTimeout(function () { VNG.flash(ev); }, 30);
    };
    VNG.bind({
      hover: '[data-place]', click: '[data-place]', keys: '.pin',
      ignore: 'a, input, label, select, textarea, summary, button', force: '.why',
      resolve: function (t) {
        var id = t.getAttribute('data-place'), pl = PLACE[id], q = P[id];
        if (!pl || !q) return null;
        var ev = t.classList.contains('ev') ? null : findEv(t, id);
        return { title: q.full, why: pl.why, img: pl.img, lat: q.lat, lon: q.lon, go: ev ? function () { goEv(ev); } : null };
      }
    });
  })();

  /* ---------- Navegación: día activo y progreso ---------- */
  (function () {
    var list = document.getElementById('navList'), prog = document.getElementById('navProg');
    if (!list) return;
    var links = {}, ids = [];
    list.querySelectorAll('a[href^="#"]').forEach(function (a) { var id = a.getAttribute('href').slice(1); links[id] = a; ids.push(id); });
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    /* Rueda del ratón sobre la barra: desplaza en horizontal; en el resto de la página, en vertical */
    list.addEventListener('wheel', function (e) {
      if (list.scrollWidth <= list.clientWidth) return;
      var dx = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (!dx || e.ctrlKey) return;
      var max = list.scrollWidth - list.clientWidth, next = list.scrollLeft + dx;
      if ((dx < 0 && list.scrollLeft <= 0) || (dx > 0 && list.scrollLeft >= max - 1)) return;
      e.preventDefault();
      list.scrollLeft = Math.max(0, Math.min(max, next));
    }, { passive: false });
    var setActive = function (id) {
      Object.keys(links).forEach(function (k) { if (k === id) links[k].setAttribute('aria-current', 'true'); else links[k].removeAttribute('aria-current'); });
      var a = links[id];
      if (a) list.scrollTo({ left: a.offsetLeft - (list.clientWidth - a.offsetWidth) / 2, behavior: reduce ? 'auto' : 'smooth' });
    };
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) setActive(e.target.id); });
      }, { rootMargin: '-25% 0px -65% 0px' });
      ids.forEach(function (id) { var el = document.getElementById(id); if (el) io.observe(el); });
    }
    var tick = false;
    var upd = function () {
      tick = false;
      var h = document.documentElement.scrollHeight - window.innerHeight;
      prog.style.width = (h > 0 ? Math.min(100, Math.max(0, window.scrollY / h * 100)) : 0) + '%';
    };
    window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
    upd();
  })();

  /* ---------- Alternativas y extras (elegibles desde la web) ----------
     kind: 'swap' sustituye el plan base de esos días; 'add' añade actividades al día.
     days[día].ev: [hora, título, texto, coste]; ex: gastos sueltos; room: habitación doble por noche (solo en 'swap'). */
  var ALTS = VN.ALTS;

  /* ---------- Alternativas: estado, tarjetas y recálculo ---------- */
  var ZERO = function () { return { act: 0, trans: 0, fly: 0, food: 0, lodge: 0 }; };
  var cp = function (t) { var o = ZERO(); KEYS.forEach(function (k) { o[k] = t[k] || 0; }); return o; };
  var ALT_BY = {};
  ALTS.forEach(function (a) {
    ALT_BY[a.id] = a; a.c = {};
    Object.keys(a.days).forEach(function (d) {
      var e = a.days[d], t = ZERO();
      e.ev.forEach(function (v) {
        (v[3] || '').split(',').forEach(function (sp) {
          var p = sp.split(':'); if (p[0] && p[0] !== 'note' && t[p[0]] !== undefined) t[p[0]] += pxv(p[0], +p[1]);
        });
      });
      if (a.kind === 'swap') { t.food += (e.ex && e.ex.food) || 0; t.trans += pxv('trans', (e.ex && e.ex.trans) || 0); t.lodge = roomPP(e.room || 0); }
      a.c[d] = t;
    });
  });
  var sel = {}, SK = 'vn-alts2';
  var setDefaults = function () { sel = {}; ALTS.forEach(function (a) { if (a.pref) sel[a.id] = 1; }); };
  setDefaults();
  try { var raw = localStorage.getItem(SK); if (raw !== null) { sel = {}; (JSON.parse(raw) || []).forEach(function (id) { if (ALT_BY[id]) sel[id] = 1; }); } } catch (e) {}
  if (!ALTS.some(function (a) { return a.north && sel[a.id]; })) sel['norte-maichau-bahia'] = 1;
  var swapFor = function (d) {
    for (var i = 0; i < ALTS.length; i++) if (ALTS[i].kind === 'swap' && sel[ALTS[i].id] && ALTS[i].days[d]) return ALTS[i];
    return null;
  };
  var blocked = function (a) {
    if (a.kind !== 'add') return '';
    var d = Object.keys(a.days)[0], s = swapFor(d);
    if (s && s.noadd && !(s.okadd && s.okadd.indexOf(a.id) >= 0)) return 'No cabe con «' + s.title + '».';
    if (a.req && !a.req.some(function (r) { return sel[r]; })) return 'Elige antes: ' + a.req.map(function (r) { return ALT_BY[r].title; }).join(' o ') + '.';
    return '';
  };
  var normalize = function () { for (var n = 0; n < 3; n++) ALTS.forEach(function (a) { if (sel[a.id] && blocked(a)) delete sel[a.id]; }); };
  normalize();
  var finalT = function (d) {
    var sw = swapFor(d), t = cp(sw ? sw.c[d] : DAYREF[d].t);
    ALTS.forEach(function (a) { if (a.kind === 'add' && sel[a.id] && a.days[d]) KEYS.forEach(function (k) { t[k] += a.c[d][k]; }); });
    return t;
  };
  var sumT = function (t) { return t.act + t.trans + t.fly + t.food + t.lodge; };
  var delta = function (a) {
    var x = 0;
    Object.keys(a.days).forEach(function (d) {
      if (a.kind === 'swap') x += sumT(a.c[d]) - sumT(DAYREF[d].t); else x += sumT(a.c[d]);
    });
    return x;
  };
  var sg = function (x) { return (x >= 0 ? '+' : '−') + eur(Math.abs(x)); };
  var NDAYS = function (a) { var n = Object.keys(a.days).length; return a.kind === 'add' ? 'Añade al día' : (n > 1 ? 'Cambia ' + n + ' días' : 'Cambia el día'); };
  var cards = [];
  var setAlt = function (a, want) {
    if (!want && a.north) return;
    if (!want) delete sel[a.id];
    else {
      if (blocked(a)) return;
      if (a.kind === 'swap') ALTS.forEach(function (o) {
        if (o !== a && o.kind === 'swap' && sel[o.id] && Object.keys(o.days).some(function (d) { return a.days[d]; })) delete sel[o.id];
      });
      sel[a.id] = 1;
    }
    normalize();
    try { localStorage.setItem(SK, JSON.stringify(Object.keys(sel))); } catch (e) {}
    render();
  };
  var makeCard = function (a, dayId) {
    var c = document.createElement('div'); c.className = 'altcard k-' + a.kind;
    var dk = Object.keys(a.days), ds = dk.length > 1 ? NAMES[dk[0]] + ' – ' + NAMES[dk[dk.length - 1]] : NAMES[dk[0]];
    var showDays = !dayId || dk.length > 1;
    c.innerHTML = '<div class="ac-top"><span class="ac-k">' + NDAYS(a) + '</span>' + (a.pref ? '<span class="ac-pref"><span class="mi" aria-hidden="true">star</span>Predilecta</span>' : '') + (showDays ? '<span class="ac-days">' + ds + '</span>' : '') + '<span class="ac-ok" hidden><span class="mi" aria-hidden="true">check</span>Elegida</span></div>' +
      '<h4 class="ac-t">' + a.title + '</h4><p class="ac-s">' + a.s + '</p><p class="ac-w" hidden></p>' +
      '<div class="ac-f"><div class="ac-d"><b></b><small></small></div><button type="button" class="ac-b" aria-pressed="false"></button></div>';
    var ph = VNG.mix(VN.altImgs(a));
    if (ph.length) c.insertBefore(VNG.carousel({ title: a.title, why: a.s, list: ph }), c.firstChild);
    var b = c.querySelector('.ac-b');
    b.addEventListener('click', function () { setAlt(a, a.north ? true : !sel[a.id]); });
    cards.push({ a: a, el: c, btn: b });
    return c;
  };
  /* Panel «Opciones del día»: plan (radio) y extras (casillas) */
  var altDays = {}, dctl = [];
  ALTS.forEach(function (a) { Object.keys(a.days).forEach(function (d) { (altDays[d] = altDays[d] || []).push(a); }); });
  var spanTxt = function (a) { var k = Object.keys(a.days); return k.length > 1 ? NAMES[k[0]] + '–' + NAMES[k[k.length - 1]].replace(/^\D+/, '') : ''; };
  Object.keys(altDays).forEach(function (d) {
    var r = DAYREF[d], day = r.day, swaps = altDays[d].filter(function (a) { return a.kind === 'swap'; }), adds = altDays[d].filter(function (a) { return a.kind === 'add'; });
    var w = document.createElement('section'); w.className = 'dopts'; w.setAttribute('aria-label', 'Opciones del día');
    var h = '<h3><button type="button" class="dotog" aria-expanded="false"><span class="dot-t">Opciones del día</span><small class="dosum"></small><span class="dot-n">' + altDays[d].length + ' opciones</span><span class="mi chv" aria-hidden="true">expand_more</span></button></h3><div class="dobody" hidden>';
    var row = function (a, type) {
      var id = 'o-' + d + '-' + (a ? a.id : 'base'), sp = a ? spanTxt(a) : '';
      return '<label class="dopt" for="' + id + '"><input type="' + type + '" id="' + id + '" name="plan-' + d + '" value="' + (a ? a.id : '') + '">' +
        '<span class="dot"><b>' + (a && a.pref ? '<span class="mi dpref" aria-hidden="true" title="Predilecta">star</span>' : '') + (a ? a.title : 'Plan base') + (sp ? ' <i>' + sp + '</i>' : '') + '</b><small>' + (a ? a.s : 'El itinerario tal cual aparece abajo.') + '</small><em class="dwhy" hidden></em></span>' +
        '<span class="dpr"></span></label>';
    };
    if (swaps.length) h += '<fieldset><legend>Plan del día <span>elige uno</span></legend>' + (swaps.some(function (a) { return a.north; }) ? '' : row(null, 'radio')) + swaps.map(function (a) { return row(a, 'radio'); }).join('') + '</fieldset>';
    if (adds.length) h += '<fieldset><legend>Añadir al día <span>puedes marcar varios</span></legend>' + adds.map(function (a) { return row(a, 'checkbox'); }).join('') + '</fieldset>';
    w.innerHTML = h + '</div>';
    w.querySelectorAll('input').forEach(function (inp) {
      var a = ALT_BY[inp.value] || null;
      dctl.push({ d: d, a: a, inp: inp, row: inp.closest('.dopt') });
      inp.addEventListener('change', function () {
        if (!a) { swaps.forEach(function (o) { if (sel[o.id]) setAlt(o, false); }); return; }
        setAlt(a, a.kind === 'swap' ? true : inp.checked);
      });
    });
    var main = day.querySelector('.dmain');
    main.insertBefore(w, main.firstChild);
    var ul = document.createElement('ul'); ul.className = 'events altev'; ul.hidden = true;
    r.base.insertAdjacentElement('afterend', ul); r.alt = ul;
  });
  var chipH = function (spec) {
    if (!spec) return '';
    return '<div class="chips">' + spec.split(',').map(function (sp) {
      var p = sp.split(':');
      return p[0] === 'note' ? '<span class="chip note">' + p[1] + '</span>' : '<span class="chip ' + p[0] + '">' + CHIP[p[0]] + ' ~' + eur(pxv(p[0], +p[1])) + '</span>';
    }).join('') + '</div>';
  };
  var evH = function (v, tag) {
    return '<li class="ev alt"><span class="time">' + v[0] + '</span><div><h3>' + v[1] + (tag ? '<i class="altag">' + tag + '</i>' : '') + '</h3>' + (v[2] ? '<p>' + v[2] + '</p>' : '') + chipH(v[3]) + '</div></li>';
  };
  /* Central: tarjetas por grupo */
  var list = document.getElementById('altList'), groups = [];
  ALTS.forEach(function (a) { if (groups.indexOf(a.grp) < 0) groups.push(a.grp); });
  if (list) groups.forEach(function (g, gi) {
    var s = document.createElement('div'); s.className = 'altgrp'; s.id = 'grp-' + (gi + 1);
    s.setAttribute('data-toc', g); s.setAttribute('data-toc-z', 'var(--indigo)');
    s.innerHTML = '<h3>' + g + '</h3><div class="altcards"></div>';
    var box = s.querySelector('.altcards');
    ALTS.forEach(function (a) { if (a.grp === g) box.appendChild(makeCard(a, null)); });
    list.appendChild(s);
  });
  if ($id('altReset')) $id('altReset').addEventListener('click', function () {
    setDefaults(); try { localStorage.removeItem(SK); } catch (e) {} render();
  });


  /* ---------- Crear itinerario: asistente de preguntas que elige alternativas ---------- */
  (function () {
    var dlg = document.getElementById('wizDlg'), btn = document.getElementById('wizBtn');
    if (!btn) return;
    if (!dlg || !dlg.showModal) { btn.hidden = true; return; }
    var WK = 'vn-wiz', A = {}, step = 0;
    try { A = JSON.parse(localStorage.getItem(WK) || '{}') || {}; } catch (e) { A = {}; }
    var Q = [
      { k: 'age', t: '¿Qué edad tiene la persona mayor del grupo?', h: 'Ajustamos el ritmo: a más edad, menos madrugones, menos traslados largos y más comodidad.', o: [
        ['u30', 'Hasta 30 años', 'Aguanta madrugones y días largos', 'bolt'], ['30-50', '31–50 años', 'Ritmo normal', 'directions_walk'],
        ['51-65', '51–65 años', 'Más pausas y menos traslados', 'self_improvement'], ['65+', 'Más de 65 años', 'Plan tranquilo y cómodo', 'weekend']] },
      { k: 'pace', t: '¿Qué ritmo os apetece?', h: 'Se combina con la edad: el resultado puede ser tranquilo, equilibrado o intenso.', o: [
        ['calm', 'Tranquilo', 'Pocas cosas al día y tiempo libre', 'spa'], ['bal', 'Equilibrado', 'Lo importante, sin correr', 'balance'], ['full', 'A tope', 'Quiero verlo todo', 'rocket_launch']] },
      { k: 'party', t: 'Fiesta', h: 'Elegimos noches de copas según lo que os pida el cuerpo.', o: [
        ['full', 'Jangueo, jangueo', 'Salir todas las noches que se pueda', 'celebration'], ['some', 'Unas cervezas y lo que surja', 'Alguna noche, sin planearla mucho', 'sports_bar'], ['none', 'No me gusta la fiesta', 'Noches tranquilas', 'bedtime']] },
      { k: 'nature', t: 'Playa, montaña o ambos', h: 'Decide las escapadas: mar y snorkel, o Sa Pa, Mai Châu y los valles del norte.', o: [
        ['beach', 'Playa y mar', 'Snorkel, islas y bahías', 'beach_access'], ['mountain', 'Montaña', 'Terrazas, valles y aldeas', 'landscape'],
        ['both', 'Ambos', 'Un poco de cada', 'terrain'], ['city', 'Mejor ciudades y cultura', 'Sin escapadas extra', 'location_city']] },
      { k: 'extras', multi: 1, t: 'Eventos y planes extra', h: 'Marcad los que os gusten (podéis elegir varios o ninguno).', o: [
        ['food', 'Gastronomía', 'Tour de comida, desayuno local', 'ramen_dining'], ['culture', 'Historia y templos', 'Tumbas, pagodas y museos', 'temple_buddhist'],
        ['nature', 'Naturaleza y aventura', 'Snorkel y lancha', 'kayaking'], ['show', 'Espectáculos y paseos', 'Barco dragón, ciclo', 'theater_comedy'],
        ['well', 'Bienestar', 'Masaje y descanso', 'self_care']] },
      { k: 'shop', t: 'Compras', h: 'Añade tardes de compras en Hội An, Hà Nội y Ho Chi Minh.', o: [
        ['fan', 'Soy súper fan', 'Las tres ciudades', 'shopping_bag'], ['ok', 'Está bien', 'Una tarde en Hội An', 'local_mall'], ['none', 'No me gustan', 'Sin compras', 'do_not_disturb_on']] },
      { k: 'tet', t: 'El Tết (6–10 de febrero)', h: 'Muchos sitios cierran en los primeros días. ¿Queréis plan B?', o: [
        ['safe', 'Sí, asegurar', 'Miradores, cena reservada y excursiones en coche privado', 'shield'], ['base', 'Plan base y ya veremos', 'Sin cambios por el Tết', 'casino']] },
      { k: 'budget', t: 'Presupuesto para extras', h: 'Descartamos lo que se pase de coste por persona respecto al plan base.', o: [
        ['tight', 'Ajustado', 'Solo extras baratos (hasta ~€30)', 'savings'], ['normal', 'Normal', 'Hasta ~€120 por extra', 'payments'], ['free', 'Sin límite', 'Lo mejor, cueste lo que cueste', 'diamond']] }
    ];
    var PACE = {
      relax: ['self_improvement', 'Ritmo tranquilo', 'Pocas cosas por día, sin escapadas duras y con comodidades: maletas por delante, masaje y descanso.'],
      bal: ['balance', 'Ritmo equilibrado', 'Lo importante de cada zona, con margen para pasear y comer sin prisas.'],
      full: ['rocket_launch', 'Ritmo intenso', 'Días largos y escapadas ambiciosas. Aprovecha cada hora.']
    };
    var simulate = function () {
      var score = ({ u30: 1, '30-50': 0, '51-65': -1, '65+': -2 }[A.age] || 0) + ({ calm: -1, bal: 0, full: 1 }[A.pace] || 0);
      var lvl = score <= -1 ? 'relax' : score === 0 ? 'bal' : 'full';
      var cap = ({ tight: 30, normal: 120, free: 1e9 })[A.budget] || 120, maxDay = lvl === 'relax' ? 1 : lvl === 'bal' ? 2 : 3;
      var ex = A.extras || [], has = function (x) { return ex.indexOf(x) >= 0; }, want = [];
      var w = function (id) { if (ALT_BY[id] && want.indexOf(id) < 0) want.push(id); };
      if (A.tet === 'safe') { w('sab6-tet'); w('dom7-privado'); w('sab6-cena'); if (A.shop === 'none') w('mar9-tet'); }
      if (A.nature === 'beach' || A.nature === 'both') w('jue11-champan');
      if (A.nature === 'beach') w('catba');
      if (A.nature === 'mountain' || A.nature === 'both') {
        if (lvl === 'relax') w('maichau');
        else if (lvl === 'full' && A.nature === 'mountain') { w('hagiang'); w('sapa'); } else w('sapa');
        if (lvl === 'full') w('dalat');
      }
      if (A.party === 'full') { w('fiesta-hn'); w('fiesta-sgn'); } else if (A.party === 'some') { w('fiesta-hn'); }
      if (A.shop === 'fan') { w('comp-hoian'); w('comp-hn'); w('comp-sgn'); } else if (A.shop === 'ok') w('comp-hoian');
      if (has('well') || lvl === 'relax') { w('sab6-masaje'); w('dom21-sala'); }
      if (lvl === 'relax') { if (A.tet !== 'safe') w('sab6-relax'); w('vie12-equipaje'); }
      if (has('food')) { w('dom14-comida'); }
      if (has('culture')) { w('sab13-tuduc'); w('lun15-baidinh'); w('vie12-dragon'); }
      if (has('nature')) { w('jue11-champan'); }
      if (has('show')) { w('dom14-tranvia'); w('vie12-dragon'); }
      w('vie5-esim');
      var HARD = { hagiang: 1, dalat: 1, 'hue-diario': 1 };
      want.sort(function (a, b) { return (ALT_BY[a].kind === 'swap' ? 0 : 1) - (ALT_BY[b].kind === 'swap' ? 0 : 1); });
      var old = sel, res = { sel: null, lvl: lvl, picks: [], skipped: [], total: 0 }, perDay = {};
      sel = {};
      try {
        want.forEach(function (id) {
          var a = ALT_BY[id], days = Object.keys(a.days), why = '';
          if (lvl === 'relax' && HARD[id]) why = 'demasiado duro para un ritmo tranquilo';
          else if (delta(a) > cap) why = 'supera el presupuesto elegido (' + sg(delta(a)) + ')';
          else if (a.kind === 'swap' && ALTS.some(function (o) { return o.kind === 'swap' && sel[o.id] && Object.keys(o.days).some(function (d) { return a.days[d]; }); })) why = 'ya hay otra opción esos días';
          else if (a.kind === 'add' && blocked(a)) why = 'no cabe con la escapada elegida';
          else if (a.kind === 'add' && days.some(function (d) { return (perDay[d] || 0) >= maxDay; }) && id !== 'vie5-esim' && id !== 'dom21-sala' && id !== 'vie12-equipaje') why = 'ya hay otros planes ese día';
          if (why) { res.skipped.push({ a: a, why: why }); return; }
          sel[id] = 1; res.picks.push(a);
          if (a.kind === 'add') days.forEach(function (d) { perDay[d] = (perDay[d] || 0) + 1; });
        });
        normalize();
        res.picks = res.picks.filter(function (a) { return sel[a.id]; });
        res.sel = sel;
        res.picks.forEach(function (a) { res.total += delta(a); });
      } finally { sel = old; }
      return res;
    };
    var body = document.getElementById('wizBody'), bar = document.getElementById('wizBar'), back = document.getElementById('wizBack'), next = document.getElementById('wizNext'), result = null;
    var save = function () { try { localStorage.setItem(WK, JSON.stringify(A)); } catch (e) {} };
    var drawQ = function () {
      var q = Q[step];
      body.innerHTML = '<fieldset><p class="wz-n">Pregunta ' + (step + 1) + ' de ' + Q.length + '</p><legend>' + q.t + '</legend><p class="wz-h">' + q.h + '</p><div class="wz-opts">' + q.o.map(function (o) {
        var on = q.multi ? (A[q.k] || []).indexOf(o[0]) >= 0 : A[q.k] === o[0];
        return '<label class="wz-opt' + (on ? ' on' : '') + '"><input type="' + (q.multi ? 'checkbox' : 'radio') + '" name="' + q.k + '" value="' + o[0] + '"' + (on ? ' checked' : '') + '><span class="mi" aria-hidden="true">' + o[3] + '</span><b>' + o[1] + '</b><small>' + o[2] + '</small></label>';
      }).join('') + '</div></fieldset>';
      bar.style.width = (step / Q.length * 100) + '%';
      back.hidden = step === 0; next.hidden = false; next.disabled = !q.multi && !A[q.k];
      next.innerHTML = (step === Q.length - 1 ? 'Ver resultado' : 'Siguiente') + '<span class="mi" aria-hidden="true">arrow_forward</span>';
    };
    var drawRes = function () {
      result = simulate();
      var P = PACE[result.lvl], r = result;
      body.innerHTML = '<div class="wz-res"><p class="wz-n">Resultado</p><div class="wz-pace"><span class="mi" aria-hidden="true">' + P[0] + '</span><div><b>' + P[1] + '</b><p>' + P[2] + '</p></div></div>' +
        '<h3>Se elige para vuestro itinerario</h3>' + (r.picks.length ? '<ul class="wz-list">' + r.picks.map(function (a) {
          var dk = Object.keys(a.days), ds = dk.length > 1 ? NAMES[dk[0]] + ' – ' + NAMES[dk[dk.length - 1]] : NAMES[dk[0]], dl = delta(a), free = a.kind === 'add' && Math.round(dl) === 0;
          return '<li><span><b>' + a.title + '</b><small>' + (a.kind === 'add' ? 'Se añade' : 'Cambia') + ' · ' + ds + '</small></span><em>' + (free ? 'sin coste fijo' : sg(dl)) + '</em></li>';
        }).join('') + '</ul>' : '<p class="wz-note">Con estas respuestas, se queda el plan base.</p>') +
        '<p class="wz-tot">Coste de lo elegido: ' + sg(r.total) + ' por persona respecto al plan base.</p>' +
        (r.skipped.length ? '<h3>Descartado</h3><ul class="wz-list skip">' + r.skipped.map(function (x) { return '<li><span><b>' + x.a.title + '</b><small>' + x.why + '</small></span></li>'; }).join('') + '</ul>' : '') +
        '<p class="wz-note">Al aplicar, esta propuesta sustituye vuestra elección actual de alternativas. Después podéis ajustarla con las tarjetas de esta página o restaurar la elección recomendada.</p></div>';
      bar.style.width = '100%'; back.hidden = false; next.hidden = false; next.disabled = false;
      next.innerHTML = '<span class="mi" aria-hidden="true">check</span>Aplicar a mi itinerario';
    };
    var show = function () { if (step >= Q.length) drawRes(); else drawQ(); };
    body.addEventListener('change', function (e) {
      var q = Q[step], i = e.target; if (!q || !i || i.type === undefined) return;
      if (q.multi) { A[q.k] = [].map.call(body.querySelectorAll('input:checked'), function (x) { return x.value; }); }
      else A[q.k] = i.value;
      body.querySelectorAll('.wz-opt').forEach(function (l) { l.classList.toggle('on', l.querySelector('input').checked); });
      next.disabled = !q.multi && !A[q.k]; save();
    });
    back.addEventListener('click', function () { if (step > 0) { step--; show(); } });
    next.addEventListener('click', function () {
      if (step < Q.length) { step++; show(); body.scrollTop = 0; return; }
      sel = result.sel;
      try { localStorage.setItem(SK, JSON.stringify(Object.keys(sel))); } catch (e) {}
      render(); dlg.close();
      var alts = document.getElementById('altList'); if (alts) alts.scrollIntoView({ block: 'start' });
    });
    btn.addEventListener('click', function () { step = 0; show(); dlg.showModal(); });
    document.getElementById('wizClose').addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  })();

  var drawBudget = function () {
    var grand = ZERO(), rows = [];
    ORDER.forEach(function (d) { var t = finalT(d); rows.push([NAMES[d], t, d]); KEYS.forEach(function (k) { grand[k] += t[k]; }); });
    var gt = sumT(grand), all = gt + FLIGHT;
    var chosen = ALTS.filter(function (a) { return sel[a.id]; }), dsum = 0;
    chosen.forEach(function (a) { dsum += delta(a); });
    /* Cifras que otras páginas muestran (portada, barra de Eventos): data-bind="total|alts|altsdelta" */
    document.querySelectorAll('[data-bind]').forEach(function (el) {
      var k = el.getAttribute('data-bind');
      if (k === 'total') el.textContent = '~' + eur(all);
      else if (k === 'total3') el.textContent = '~' + eur(all * PAX);
      else if (k === 'alts') el.textContent = String(chosen.length);
      else if (k === 'altsdelta') el.textContent = chosen.length ? sg(dsum) + ' p. p.' : 'plan base';
    });
    var altBar = $id('altBar');
    if (altBar) altBar.innerHTML = chosen.length
      ? '<b>' + chosen.length + '</b> elegidas · efecto en el presupuesto: <b>' + sg(dsum) + '</b> por persona · total con vuelo: <b>~' + eur(all) + '</b>'
      : 'Plan base sin cambios · total con vuelo: <b>~' + eur(all) + '</b> por persona';
    if (!$id('budgetTiles')) return;
    var tiles = [
      ['main', 'Total con vuelo internacional', eur(all), 'por persona'],
      ['', 'Para ' + (PAX === 3 ? 'tres' : 'dos') + ' personas', eur(all * PAX), 'vuelo internacional incluido'],
      ['', 'Sin vuelo internacional', eur(gt), 'por persona, vuelos internos incluidos'],
      ['', 'Media diaria en Vietnam', eur(Math.round(gt / DAYS_VN)), DAYS_VN + ' días']
    ];
    document.getElementById('budgetTiles').innerHTML = tiles.map(function (t) {
      return '<div class="tile ' + t[0] + '"><small>' + t[1] + '</small><b>' + t[2] + '</b><span>' + t[3] + '</span></div>';
    }).join('');
    var CAT = [['act', 'Entradas', grand.act], ['trans', 'Transporte', grand.trans], ['fly', 'Vuelos internos', grand.fly], ['food', 'Comida', grand.food], ['lodge', 'Alojamiento', grand.lodge], ['flight', 'Vuelo internacional', FLIGHT]];
    var bar = document.getElementById('budgetBar'), leg = document.getElementById('budgetLeg');
    bar.innerHTML = ''; leg.innerHTML = '';
    CAT.forEach(function (c) {
      var pct = c[2] / all * 100, sp = document.createElement('span');
      sp.className = c[0]; sp.style.width = pct + '%'; sp.title = c[1] + ': ' + eur(c[2]);
      bar.appendChild(sp);
      var li = document.createElement('li');
      li.className = c[0];
      li.innerHTML = '<i></i>' + c[1] + '<b>' + eur(c[2]) + '</b><span>' + Math.round(pct) + '%</span>';
      leg.appendChild(li);
    });
    var mini = function (t, tot) {
      return '<div class="mini" aria-hidden="true">' + KEYS.map(function (k) {
        return t[k] ? '<span class="' + k + '" style="width:' + (t[k] / tot * 100) + '%"></span>' : '';
      }).join('') + '</div>';
    };
    var tb = document.getElementById('budgetRows'); tb.innerHTML = '';
    rows.forEach(function (r) {
      var t = r[1], tot = sumT(t), tr = document.createElement('tr');
      var chg = !!swapFor(r[2]) || ALTS.some(function (a) { return a.kind === 'add' && sel[a.id] && a.days[r[2]]; });
      tr.innerHTML = '<th scope="row">' + r[0] + (chg ? ' <abbr title="Con alternativas elegidas">*</abbr>' : '') + '</th><td>' + eur(t.act) + '</td><td>' + eur(t.trans) + '</td><td>' + (t.fly ? eur(t.fly) : '<span class="dim0">—</span>') + '</td><td>' + eur(t.food) + '</td><td>' + (t.lodge ? eur(t.lodge) : '<span class="dim0">Sin noche</span>') + '</td><td>' + mini(t, tot) + '</td><td>~' + eur(tot) + '</td>';
      tb.appendChild(tr);
    });
    document.getElementById('budgetFoot').innerHTML =
      '<tr class="sub"><th scope="row">Total sin vuelo internacional</th><td>' + eur(grand.act) + '</td><td>' + eur(grand.trans) + '</td><td>' + eur(grand.fly) + '</td><td>' + eur(grand.food) + '</td><td>' + eur(grand.lodge) + '</td><td>' + mini(grand, gt) + '</td><td>~' + eur(gt) + '</td></tr>' +
      '<tr class="fl2"><th scope="row">Vuelo internacional</th><td colspan="6">Madrid–Ho Chi Minh, ida y vuelta, por persona (ya comprado)</td><td>' + eur(FLIGHT) + '</td></tr>' +
      '<tr class="grand"><th scope="row" colspan="7">Total con vuelo internacional</th><td>~' + eur(all) + '</td></tr>';
    document.getElementById('budgetAlt').innerHTML = chosen.length
      ? '<b>Alternativas elegidas (' + chosen.length + '):</b> ' + chosen.map(function (a) { return a.title + ' (' + sg(delta(a)) + ')'; }).join(', ') + '. Efecto total: <b>' + sg(dsum) + '</b> por persona. Las filas marcadas con * cambian respecto al plan base.'
      : 'Ahora mismo se muestra el plan base. Podéis elegir alternativas y extras en <a href="eventos.html">Eventos</a> o en cada día del <a href="itinerario.html">Itinerario</a>.';
  };

  var afterRender = null;
  var render = function () {
    syncOverview();
    cards.forEach(function (c) {
      var a = c.a, on = !!sel[a.id], why = on ? '' : blocked(a), dl = delta(a);
      c.el.classList.toggle('on', on); c.el.classList.toggle('dis', !!why);
      c.btn.setAttribute('aria-pressed', on ? 'true' : 'false'); c.btn.disabled = !!why;
      c.btn.textContent = why ? 'No disponible' : on ? (a.north ? 'Elegida' : 'Quitar') : 'Elegir';
      c.btn.setAttribute('aria-label', (on && a.north ? 'Elegida: ' : on ? 'Quitar: ' : 'Elegir: ') + a.title);
      c.el.querySelector('.ac-ok').hidden = !on;
      var dd = c.el.querySelector('.ac-d'), free = a.kind === 'add' && Math.round(dl) === 0;
      dd.className = 'ac-d' + (free ? '' : dl > 0.5 ? ' pos' : dl < -0.5 ? ' neg' : '');
      dd.querySelector('b').textContent = free ? 'Sin coste fijo' : sg(dl);
      dd.querySelector('small').textContent = free ? 'el gasto lo decidís vosotros' : dl < -0.5 ? 'ahorro por persona' : 'por persona';
      var w = c.el.querySelector('.ac-w'); w.hidden = !why; w.textContent = why;
    });
    Object.keys(altDays).forEach(function (d) {
      var r = DAYREF[d], sw = swapFor(d), adds = altDays[d].filter(function (a) { return a.kind === 'add' && sel[a.id]; });
      var on = !!(sw || adds.length);
      var placeEl = r.day.querySelector('.date .place');
      if (placeEl) { if (!placeEl.dataset.basePlace) placeEl.dataset.basePlace = placeEl.textContent; placeEl.textContent = sw && sw.days[d].place || placeEl.dataset.basePlace; }
      r.base.classList.toggle('is-off', !!sw);
      r.day.classList.toggle('swapped', !!sw);
      var off = !!sw;
      r.day.querySelectorAll('.dinfo').forEach(function (el) { el.classList.toggle('is-off', off); });
      r.alt.hidden = !on;
      var t = finalT(d), base = sumT(r.t), now = sumT(t);
      if (on) {
        var h = '';
        if (sw) {
          h += '<li class="althead">Plan elegido: <b>' + sw.title + '</b><span>Sustituye al plan base de este día; el mapa y la información práctica del plan base se ocultan. Elige otra ruta del norte arriba para cambiarla.</span></li>';
          sw.days[d].ev.forEach(function (v) { h += evH(v); });
        }
        adds.forEach(function (a) {
          if (!sw) h += '';
          a.days[d].ev.forEach(function (v) { h += evH(v, 'extra'); });
        });
        if (!sw) h = '<li class="althead">Extras elegidos<span>Se suman al plan base de este día.</span></li>' + h;
        h += '<li class="sum altsum">' + KEYS.map(function (k) {
          return '<div><small>' + LBL[k] + '</small><b>' + (k === 'lodge' && !t.lodge ? 'Sin noche' : '~' + eur(t[k])) + '</b></div>';
        }).join('') + '<div class="tot"><small>Total día</small><b>~' + eur(now) + '</b></div><p>Plan base: ~' + eur(base) + ' · con lo elegido ' + sg(now - base) + '.' + (sw && sw.days[d].room ? ' Alojamiento: ' + roomTxt(sw.days[d].room) + ' (' + sw.days[d].n + '), repartida entre ' + PAX + '.' : '') + '</p></li>';
        r.alt.innerHTML = h;
        if (sw && sw.north) { var points = (VN.AG[sw.id] || {})[d] || [], keys = []; points.forEach(function (k) { var im = k && ((VN.PLACE[k] && VN.PLACE[k].img) || VN.XIMG[k]); if (im && keys.indexOf(im) < 0) keys.push(im); }); var photos = VNG.mix(keys); if (photos.length) { var photoRow = document.createElement('li'); photoRow.className = 'north-photos'; photoRow.appendChild(VNG.carousel({ title: sw.days[d].place, why: sw.title, list: photos })); r.alt.insertBefore(photoRow, r.alt.children[1] || null); } }
      } else r.alt.innerHTML = '';
      r.dt.innerHTML = 'Día: <b>~' + eur(now) + '</b> por persona' + (on ? ' <small>(con alternativas)</small>' : '');
    });
    dctl.forEach(function (c) {
      var a = c.a, on = a ? !!sel[a.id] : !swapFor(c.d), why = a && !on ? blocked(a) : '';
      c.inp.checked = on; c.inp.disabled = !!why;
      c.row.classList.toggle('on', on); c.row.classList.toggle('dis', !!why);
      var wy = c.row.querySelector('.dwhy'); wy.hidden = !why; wy.textContent = why;
      var pr = c.row.querySelector('.dpr');
      if (!a) pr.textContent = '';
      else { var dl = delta(a), free = a.kind === 'add' && Math.round(dl) === 0; pr.textContent = free ? 'sin coste fijo' : sg(dl); pr.className = 'dpr' + (free ? '' : dl > 0.5 ? ' pos' : dl < -0.5 ? ' neg' : ''); }
    });
    drawBudget();
    if (afterRender) afterRender();
  };
  render();
  /* ---------- Lista de actividades ---------- */
  (function () {
    /* Tres zonas: sur, centro y norte */
    var ZN = { sur: ['Sur · Ho Chi Minh y Mekong', 'var(--sur)'], centro: ['Centro · Hội An y Huế', 'var(--centro)'], norte: ['Norte · Hà Nội, Ninh Bình y Hạ Long', 'var(--norte)'] };
    var REG = { sgn: 'sur', mekong: 'sur', hoian: 'centro', hue: 'centro', hanoi: 'norte', ninh: 'norte', halong: 'norte' };
    if (!$id('actList')) return;
    var order = ['sur', 'centro', 'norte'], by = {};
    order.forEach(function (z) { by[z] = []; });
    var AK = 'vn-acts', done = {};
    try { (JSON.parse(localStorage.getItem(AK) || '[]') || []).forEach(function (k) { done[k] = 1; }); } catch (e) {}
    var save = function () { try { localStorage.setItem(AK, JSON.stringify(Object.keys(done))); } catch (e) {} };
    ORDER.forEach(function (d) {
      var day = DAYREF[d].day, z = REG[Object.keys(REG).filter(function (k) { return day.classList.contains(k); })[0]];
      if (!z) return;
      var costs = COST[d] || [], seen = {}, evs = [].slice.call(DAYREF[d].base.querySelectorAll('.ev'));
      /* Sin lugar propio (p. ej. «Salida hacia Củ Chi»): fotos del evento más cercano del día que las tenga */
      var imgAt = function (i) { var p = evs[i] && evs[i].dataset.place, ty = p && P[p] && P[p].t; return ty !== 'hub' && ty !== 'hotel' && p && PLACE[p] && PLACE[p].img ? p : null; };
      var near = function (i) { for (var k = 1; k < evs.length; k++) { var q = imgAt(i + k) || imgAt(i - k); if (q) return q; } return null; };
      evs.forEach(function (ev, i) {
        var pl = ev.dataset.place, ty = pl && P[pl] && P[pl].t, spec = costs[i] || '';
        var m = /(?:^|,)act:(\d+)/.exec(spec), isAct = (pl && ty !== 'hub' && ty !== 'hotel') || m;
        if (!isAct) return;
        var h = ev.querySelector('h3'), title = h.childNodes[0] ? h.childNodes[0].textContent : h.textContent;
        if (seen[title]) return; seen[title] = 1;
        by[z].push({ key: d + '-' + i, title: title, day: d, time: ev.querySelector('.time').textContent, price: m ? +m[1] : 0, pl: pl, img: (pl && PLACE[pl] && PLACE[pl].img) || ((pl = near(i)) && PLACE[pl].img) });
      });
    });
    var root = document.getElementById('actList'), rows = [];
    var row = function (o, c) {
      var li = document.createElement('li'); li.className = 'actrow' + (o.alt ? ' alt' : ''); li.style.setProperty('--c', c);
      var id = 'act-' + o.key.replace(/[^\w-]/g, '_');
      li.innerHTML = '<div class="actb"><input type="checkbox" id="' + id + '"><label for="' + id + '"><b></b><span class="am"></span></label></div>';
      var ph = o.alt ? VNG.mix(VN.altImgs(ALT_BY[o.alt])) : VNG.photos(o.img).slice(0, 4);
      if (ph.length) { var pq = o.pl && P[o.pl], pd = o.pl && PLACE[o.pl]; li.insertBefore(VNG.carousel({ title: o.title, why: o.alt ? ALT_BY[o.alt].s : pd && pd.why, list: ph, lat: pq && pq.lat, lon: pq && pq.lon }), li.firstChild); }
      li.querySelector('b').textContent = o.title;
      li.querySelector('.am').innerHTML = (o.when || '') + (o.price ? ' · ~' + eur(o.price) : '');
      var cb = li.querySelector('input');
      cb.addEventListener('change', function () {
        if (o.alt) { var cd = cards.filter(function (x) { return x.a.id === o.alt; })[0]; if (cd && !cd.btn.disabled || sel[o.alt]) cd.btn.click(); render(); return; }
        if (cb.checked) done[o.key] = 1; else delete done[o.key];
        save(); refresh();
      });
      rows.push({ o: o, li: li, cb: cb });
      return li;
    };
    order.forEach(function (z) {
      if (!by[z].length) return;
      var g = document.createElement('div'); g.className = 'actgrp'; g.style.setProperty('--c', ZN[z][1]);
      g.id = 'zona-' + z; g.setAttribute('data-toc', ZN[z][0]); g.setAttribute('data-toc-z', ZN[z][1]); g.setAttribute('data-toc-icon', 'explore');
      g.innerHTML = '<h3>' + ZN[z][0] + '<small></small></h3><ul></ul>';
      var ul = g.querySelector('ul');
      by[z].forEach(function (o) { o.when = '<a href="itinerario.html#' + o.day + '">' + NAMES[o.day] + '</a> · ' + o.time; ul.appendChild(row(o, ZN[z][1])); });
      root.appendChild(g);
    });
    var ag = document.createElement('div'); ag.className = 'actgrp'; ag.style.setProperty('--c', 'var(--muted)');
    ag.id = 'zona-alt'; ag.setAttribute('data-toc', 'Alternativas y extras'); ag.setAttribute('data-toc-icon', 'alt_route'); ag.setAttribute('data-toc-z', 'var(--muted)');
    ag.innerHTML = '<h3>Alternativas y extras<small>se eligen aquí y cambian el presupuesto</small></h3><ul></ul>';
    ALTS.forEach(function (a) {
      var days = Object.keys(a.days).map(function (d) { return '<a href="itinerario.html#' + d + '">' + NAMES[d] + '</a>'; }).join(', ');
      ag.querySelector('ul').appendChild(row({ key: 'alt:' + a.id, alt: a.id, title: a.title, when: days }, 'var(--muted)'));
    });
    root.appendChild(ag);
    var refresh = function () {
      var n = 0, tot = 0;
      rows.forEach(function (r) {
        var on = r.o.alt ? !!sel[r.o.alt] : !!done[r.o.key];
        r.cb.checked = on; r.li.classList.toggle('on', on);
        if (r.o.alt) { var why = on ? '' : blocked(ALT_BY[r.o.alt]); r.cb.disabled = !!why; r.li.classList.toggle('dis', !!why); r.li.title = why; }
        else { tot++; if (on) n++; }
      });
      root.querySelectorAll('.actgrp').forEach(function (g) {
        var cs = g.querySelectorAll('.actrow:not(.alt) input');
        if (cs.length) g.querySelector('small').textContent = [].filter.call(cs, function (c) { return c.checked; }).length + ' de ' + cs.length + ' marcadas';
      });
      document.getElementById('actBar').innerHTML = '<b>' + n + '</b> de <b>' + tot + '</b> actividades marcadas · <b>' + ALTS.filter(function (a) { return sel[a.id]; }).length + '</b> alternativas elegidas';
    };
    afterRender = refresh; refresh();
  })();

  /* ---------- Plegar y desplegar: días, opciones, secciones y nivel de detalle ---------- */
  (function () {
    var FK = 'vn-fold', st = {};
    try { st = JSON.parse(localStorage.getItem(FK) || '{}') || {}; } catch (e) {}
    var save = function () { try { localStorage.setItem(FK, JSON.stringify(st)); } catch (e) {} };
    if (!SHOW) return;
    var html = document.documentElement;
    /* Nivel de detalle */
    var setCompact = function (on) { html.classList.toggle('compact', on); st.compact = on; save(); bar.querySelectorAll('.seg button').forEach(function (b) { b.setAttribute('aria-pressed', String((b.dataset.v === 'c') === on)); }); };
    /* Barra sobre los días */
    var days = document.querySelector('.days');
    var bar = document.createElement('div'); bar.className = 'viewbar';
    bar.innerHTML = '<span class="vb-l">Itinerario</span><button type="button" data-a="open">Desplegar<span class="vb-x"> todos</span></button><button type="button" data-a="close">Plegar<span class="vb-x"> todos</span></button>' +
      '<span class="seg" role="group" aria-label="Nivel de detalle"><button type="button" data-v="f" aria-pressed="true">Detallado</button><button type="button" data-v="c" aria-pressed="false">Compacto</button></span>';
    days.insertBefore(bar, days.firstChild);
    /* Días */
    var setDay = function (d, open) {
      var r = DAYREF[d]; r.day.classList.toggle('collapsed', !open);
      r.tog.setAttribute('aria-expanded', String(open)); r.tog.setAttribute('aria-label', (open ? 'Plegar ' : 'Desplegar ') + NAMES[d]);
      (st.days = st.days || {})[d] = open ? 1 : 0;
    };
    ORDER.forEach(function (d) {
      var r = DAYREF[d], head = r.day.querySelector('.date');
      var b = document.createElement('button'); b.type = 'button'; b.className = 'dtog'; b.innerHTML = '<span class="mi chv" aria-hidden="true">expand_more</span>';
      head.appendChild(b); r.tog = b;
      var pv = document.createElement('p'); pv.className = 'dprev'; head.insertAdjacentElement('afterend', pv); r.prev = pv;
      head.addEventListener('click', function (e) { if (e.target.closest('a')) return; setDay(d, r.day.classList.contains('collapsed')); save(); });
      var open = st.days && st.days[d] !== undefined ? !!st.days[d] : false;
      setDay(d, open);
    });
    bar.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.a) { ORDER.forEach(function (d) { setDay(d, b.dataset.a === 'open'); }); save(); }
      if (b.dataset.v) setCompact(b.dataset.v === 'c');
    });
    setCompact(!!st.compact);
    /* Al navegar a un día, se despliega */
    var openFromHash = function (id) { if (DAYREF[id] && DAYREF[id].day.classList.contains('collapsed')) { setDay(id, true); save(); } };
    document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[href^="#"]'); if (a) openFromHash(a.getAttribute('href').slice(1)); }, true);
    window.addEventListener('hashchange', function () { openFromHash(location.hash.slice(1)); });
    if (location.hash) openFromHash(location.hash.slice(1));
    /* Panel de opciones de cada día */
    ORDER.forEach(function (d) {
      var r = DAYREF[d], w = r.day.querySelector('.dopts'); if (!w) return;
      var tg = w.querySelector('.dotog'), body = w.querySelector('.dobody');
      tg.addEventListener('click', function () { var o = body.hidden; body.hidden = !o; tg.setAttribute('aria-expanded', String(o)); });
      r.dosum = w.querySelector('.dosum');
    });
    /* Resumen de cada día plegado y del panel de opciones */
    var previews = function () {
      ORDER.forEach(function (d) {
        var r = DAYREF[d], sw = swapFor(d), list = sw ? sw.days[d].ev.map(function (v) { return [v[0], v[1]]; })
          : [].map.call(r.base.querySelectorAll('.ev'), function (ev) { var h = ev.querySelector('h3'); return [ev.querySelector('.time').textContent, h.childNodes[0].textContent]; });
        var adds = ALTS.filter(function (a) { return a.kind === 'add' && sel[a.id] && a.days[d]; });
        adds.forEach(function (a) { a.days[d].ev.forEach(function (v) { list.push([v[0], v[1] + ' (extra)']); }); });
        r.prev.innerHTML = (sw ? '<b>' + sw.title + ':</b> ' : '') + list.map(function (x) { return '<span><i>' + x[0] + '</i> ' + x[1] + '</span>'; }).join('');
        if (r.dosum) r.dosum.textContent = (sw ? sw.title : 'Plan base') + (adds.length ? ' + ' + adds.length + (adds.length > 1 ? ' extras' : ' extra') : '');
      });
    };
    var prevAR = afterRender;
    afterRender = function () { if (prevAR) prevAR(); previews(); };
    previews();
  })();

  /* ---------- Iconografía: símbolos en lugar de texto donde el significado se sobreentiende ---------- */
  (function () {
    var ICO = {
      act: 'confirmation_number', trans: 'directions_car', fly: 'flight', food: 'restaurant', lodge: 'hotel', tick: 'confirmation_number', sleep: 'hotel', tet: 'celebration',
      swap: 'swap_horiz', add: 'add_circle'
    };
    var RULES = [
      [/tiro/i, 'target'], [/t[uú]neles/i, 'terrain'], [/clase de cocina|cocina vietnamita/i, 'soup_kitchen'], [/tai chi/i, 'self_improvement'],
      [/masaje|spa\b/i, 'spa'], [/fiesta|copas|discoteca|rooftop|bia h/i, 'local_bar'], [/fuegos|giao th/i, 'celebration'],
      [/vuelo|aterrizaje|despegue|aeropuerto|llegada a madrid/i, 'flight'], [/tren /i, 'train'], [/ferry|barco|crucero|kayak|lancha|embarque|sampán|fondeo|desembarco/i, 'directions_boat'],
      [/caf[eé]|cà phê/i, 'local_cafe'], [/almuerzo|cena|desayuno|brunch|comida|phở|bún|pesca de calamares/i, 'restaurant'],
      [/templo|pagoda|catedral|mausoleo|ciudadela|tumba|santuario|bái đính|linh phư/i, 'temple_buddhist'],
      [/museo|prisión|vestigios|teatro|marionetas|ópera/i, 'museum'], [/compras|sastrer|mercado|bến thành|linternas/i, 'shopping_bag'],
      [/bici|ciclo/i, 'directions_bike'], [/playa|mỹ khê|an bàng|surf/i, 'beach_access'], [/cueva|gruta|karst|bahía|isla|hang m|tràng an|tam cốc|arrozales|lago|río|cascada|paso de|mirador|skydeck|landmark|bà nà|fansipan|sa pa|valle/i, 'landscape'],
      [/check-in|hotel|descanso|maletas|alojamiento|homestay/i, 'luggage'], [/salida|traslado|regreso|autobús|shuttle|coche|taxi|grab/i, 'directions_car'],
      [/flores|calle de las/i, 'local_florist'], [/paseo|centro|casco|old quarter|distrito/i, 'directions_walk']
    ];
    var iconFor = function (t) { for (var i = 0; i < RULES.length; i++) if (RULES[i][0].test(t)) return RULES[i][1]; return 'place'; };
    var pre = function (el, ico) {
      if (!el || el.getAttribute('data-ic')) return;
      el.setAttribute('data-ic', '1');
      if (!ico) return; var s = document.createElement('span'); s.className = 'ic mi'; s.setAttribute('aria-hidden', 'true'); s.textContent = ico;
      el.insertBefore(s, el.firstChild);
    };
    var decorate = function () {
      document.querySelectorAll('.ev h3').forEach(function (h) { pre(h, iconFor(h.textContent)); });
      document.querySelectorAll('.chip.act, .chip.trans, .chip.fly, .chip.food').forEach(function (c) { pre(c, ICO[c.className.split(' ')[1]]); });
      document.querySelectorAll('.sum small').forEach(function (sm) {
        var t = sm.textContent.toLowerCase();
        pre(sm, /entradas/.test(t) ? ICO.act : /transp/.test(t) ? ICO.trans : /vuelo/.test(t) ? ICO.fly : /comida/.test(t) ? ICO.food : /aloj/.test(t) ? ICO.lodge : 'functions');
      });
      document.querySelectorAll('.tab').forEach(function (b) { var k = b.className.split(' ')[1]; pre(b, ICO[k] || ''); });
      document.querySelectorAll('.dinfo > summary b').forEach(function (b) { pre(b, 'info'); });
      document.querySelectorAll('.dot-t').forEach(function (b) { pre(b, 'tune'); });
      document.querySelectorAll('.ac-k').forEach(function (b) { pre(b, /Añade/.test(b.textContent) ? ICO.add : ICO.swap); });
      document.querySelectorAll('.dopts legend').forEach(function (l) { pre(l, /Añadir/.test(l.textContent) ? ICO.add : ICO.swap); });
      document.querySelectorAll('.badge.lunar').forEach(function (b) { pre(b, 'dark_mode'); });
      document.querySelectorAll('.fl small').forEach(function (b) { pre(b, /Ida/.test(b.textContent) ? 'flight_takeoff' : 'flight_land'); });
      document.querySelectorAll('.daytotal').forEach(function (b) { pre(b, 'payments'); });
      document.querySelectorAll('.altbar, .actbar').forEach(function (b) { pre(b, 'bar_chart'); });
      document.querySelectorAll('.altgrp h3').forEach(function (h) {
        var t = h.textContent, m = [[/Compras/, 'shopping_bag'], [/fiesta/, 'local_bar'], [/Excursiones/, 'airport_shuttle'], [/Cruceros/, 'directions_boat'], [/norte/, 'landscape'], [/Antes/, 'luggage'], [/Plan B/, 'celebration'], [/Huế/, 'temple_buddhist'], [/Hội An/, 'festival'], [/Hà Nội/, 'location_city'], [/Ninh/, 'landscape'], [/Ho Chi Minh/, 'location_city']];
        for (var i = 0; i < m.length; i++) if (m[i][0].test(t)) { pre(h, m[i][1]); return; }
      });
    };
    var prev = afterRender;
    afterRender = function () { if (prev) prev(); decorate(); };
    decorate();
  })();

  /* ---------- Portada: reservas hechas y siguiente paso (assets/js/book.js) ---------- */
  (function () {
    if (!window.VNB || !$id('bkDone')) return;
    var upd = function () {
      VNB.reload();
      var c = VNB.counts(), pct = c.total ? Math.round(c.done / c.total * 100) : 0, nx = VNB.pending()[0];
      $id('bkDone').textContent = c.done + ' / ' + c.total;
      $id('bkBar').style.width = pct + '%';
      $id('bkSub').textContent = c.total - c.done ? (c.total - c.done) + ' pendientes' : '¡Todo reservado!';
      var box = $id('nextStep');
      if (!nx) { box.hidden = true; return; }
      box.hidden = false;
      $id('nsT').textContent = nx.t; $id('nsS').textContent = nx.s;
      $id('nsA').href = nx.href;
    };
    var prev = afterRender;
    afterRender = function () { if (prev) prev(); upd(); };
    upd();
  })();

  /* ---------- Clima: medias históricas de febrero por zona (aproximadas, no es una previsión) ---------- */
  (function () {
    var WX = {
      sgn:    { i: 'wb_sunny', ri: 'light_mode', l: 'Calor seco y soleado', t: [24, 34], h: 70, r: 'Casi sin lluvia (1–2 días)', tip: 'Ropa ligera, gorra, protector solar y agua. Aire acondicionado fuerte en interiores.' },
      mekong: { i: 'humidity_high', ri: 'light_mode', l: 'Calor húmedo', t: [23, 33], h: 75, r: 'Casi sin lluvia', tip: 'Ropa fresca, sombrero y repelente en los canales.' },
      hoian:  { i: 'partly_cloudy_day', ri: 'grain', l: 'Templado y húmedo, con lloviznas', t: [19, 26], h: 83, r: '~8 días de llovizna', tip: 'Capas ligeras y un chubasquero fino. El mar está a ~22 °C: baño solo para valientes.' },
      bana:   { i: 'cloud', ri: 'foggy', l: 'Fresco con niebla en altura', t: [12, 20], h: 88, r: 'Niebla y llovizna frecuentes', tip: 'Chaqueta: en la montaña hace 8–10 °C menos que en la costa.' },
      hue:    { i: 'rainy', ri: 'rainy', l: 'Fresco con lloviznas', t: [17, 23], h: 88, r: '12–14 días de llovizna', tip: 'Chubasquero y calzado cerrado. Hải Vân suele tener niebla y bastante viento.' },
      hanoi:  { i: 'cloud', ri: 'grain', l: 'Fresco y nublado, con llovizna', t: [14, 20], h: 83, r: '8–10 días de llovizna', tip: 'Jersey o chaqueta, capas y paraguas pequeño. Cielo gris muchos días.' },
      ninh:   { i: 'filter_drama', ri: 'grain', l: 'Fresco y nublado', t: [14, 20], h: 85, r: '8–10 días de llovizna', tip: 'Chaqueta ligera; en barca por la mañana refresca.' },
      halong: { i: 'foggy', ri: 'foggy', l: 'Fresco con niebla', t: [14, 19], h: 85, r: 'Niebla frecuente; puede cancelar salidas', tip: 'Chaqueta y cortavientos para cubierta. Dejad margen por si la niebla retrasa el crucero.' },
      sapa:   { i: 'ac_unit', ri: 'ac_unit', l: 'Frío con niebla', t: [3, 12], h: 85, r: 'Niebla y llovizna; posible escarcha', tip: 'Abrigo, gorro y guantes. El Fansipan puede quedar tapado por la niebla.' },
      hagiang:{ i: 'cloud', ri: 'cloud', l: 'Frío y nublado', t: [8, 16], h: 80, r: 'Nublado con lloviznas', tip: 'Ropa de abrigo y cortavientos para ir en moto: en las carreteras de altura hace más frío.' },
      maichau:{ i: 'partly_cloudy_day', ri: 'grain', l: 'Fresco y variable', t: [14, 21], h: 80, r: 'Alguna llovizna', tip: 'Capas ligeras y calzado cómodo para ir en bici.' },
      dalat:  { i: 'sunny', ri: 'light_mode', l: 'Templado seco, noches frescas', t: [14, 24], h: 75, r: 'Casi sin lluvia', tip: 'Chaqueta para la mañana y la noche (14 °C).' }
    };
    var ZONE = { sgn: 'sgn', mekong: 'mekong', hoian: 'hoian', hue: 'hue', hanoi: 'hanoi', ninh: 'ninh', halong: 'halong' };
    var ALTWX = { sapa: 'sapa', hagiang: 'hagiang', maichau: 'maichau', dalat: 'dalat', catba: 'halong', 'mie10-banahills': 'bana' };
    var tone = function (z) { var m = z.t[1]; return m >= 30 ? 'hot' : m >= 25 ? 'warm' : m >= 21 ? 'mild' : m >= 13 ? 'cool' : 'cold'; };
    var rng = function (z) { return z.t[0] + '–' + z.t[1] + ' °C'; };
    var ticon = function (z) { return z.t[1] >= 30 ? 'thermostat_arrow_up' : z.t[1] < 20 ? 'thermostat_arrow_down' : 'thermostat'; };
    var hicon = function (z) { return z.h >= 85 ? 'humidity_high' : z.h >= 75 ? 'humidity_mid' : 'humidity_low'; };
    var zoneOf = function (d) {
      var sw = swapFor(d); if (sw && sw.north) { var place = sw.days[d].place; if (/Sa Pa|Fansipan/.test(place)) return 'sapa'; if (/Mai Châu/.test(place)) return 'maichau'; if (/Hạ Long/.test(place)) return 'halong'; if (/Ninh Bình/.test(place)) return 'ninh'; return 'hanoi'; } if (sw && ALTWX[sw.id]) return ALTWX[sw.id];
      var day = DAYREF[d].day, k = Object.keys(ZONE).filter(function (c) { return day.classList.contains(c); })[0];
      return k ? ZONE[k] : null;
    };
    if (SHOW) ORDER.forEach(function (d) {
      var r = DAYREF[d]; if (!zoneOf(d)) return;
      var b = document.createElement('span'); b.className = 'dwxb';
      r.dt.insertAdjacentElement('beforebegin', b); r.wxb = b;
      var w = document.createElement('div'); w.className = 'dwx';
      var main = r.day.querySelector('.dmain'); main.insertBefore(w, main.firstChild); r.wx = w;
    });
    var paint = function () {
      ORDER.forEach(function (d) {
        var r = DAYREF[d]; if (!r.wx) return;
        var z = WX[zoneOf(d)];
        r.wxb.setAttribute('data-t', tone(z)); r.wxb.title = z.l + ' · ' + rng(z) + ' · ' + z.h + ' % de humedad';
        r.wxb.innerHTML = '<span class="mi" aria-hidden="true">' + z.i + '</span>' + z.t[0] + '–' + z.t[1] + '°';
        r.wx.setAttribute('data-t', tone(z));
        r.wx.innerHTML = '<span class="mi wxi" aria-hidden="true">' + z.i + '</span><div class="wxm"><b>' + z.l + '</b><span class="wxs">' +
          '<span><span class="mi" aria-hidden="true">' + ticon(z) + '</span>' + rng(z) + '</span>' +
          '<span><span class="mi" aria-hidden="true">' + hicon(z) + '</span>' + z.h + ' % humedad</span>' +
          '<span><span class="mi" aria-hidden="true">' + z.ri + '</span>' + z.r + '</span></span></div>' +
          '<p class="wxt"><span class="mi" aria-hidden="true">checkroom</span>' + z.tip + '</p><small class="wxn">Media histórica de febrero, no es una previsión.</small>';
      });
    };
    /* Zonas en la ruta general */
    var ovz = { 'Ho Chi Minh': 'sgn', 'Hội An': 'hoian', 'Huế': 'hue', 'Hà Nội': 'hanoi', 'Ninh Bình': 'ninh', 'Bahía de Hạ Long': 'halong', 'Sa Pa': 'sapa', 'Mai Châu': 'maichau' };
    document.querySelectorAll('#ovStops li').forEach(function (li) {
      var n = li.querySelector('b'), k = n && ovz[n.textContent]; if (!k) return;
      var z = WX[k], p = document.createElement('span'); p.className = 'wxl'; p.setAttribute('data-t', tone(z));
      p.innerHTML = '<span class="mi" aria-hidden="true">' + z.i + '</span>' + z.t[0] + '–' + z.t[1] + ' °C · ' + z.h + ' %';
      p.title = z.l; li.querySelector('div').appendChild(p);
    });
    var prev = afterRender;
    afterRender = function () { if (prev) prev(); paint(); };
    paint();
  })();
})();
