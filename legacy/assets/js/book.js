/* Reservas del viaje: estancia, transporte, eventos y comida según el itinerario elegido, y descarga del itinerario.
   Lo usan todas las páginas (descarga y portada) y monta reservas.html (pestañas Estancia, Transporte, Entradas y Comida).
   Necesita assets/js/data.js (VN) y assets/js/days.js (VN.DAYS_HTML); reservas.html, además, assets/js/food.js. */
var VNB = (function () {
  'use strict';
  var NAMES = VN.NAMES, ALTS = VN.ALTS;
  var ORDER = Object.keys(NAMES);
  var SK = 'vn-alts2', BK = 'vn-buy', CK = 'vn-conf';
  var MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  var ALT_BY = {}; ALTS.forEach(function (a) { ALT_BY[a.id] = a; });
  var esc = function (t) { return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); };
  var eur = function (n) { return '€' + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); };

  /* ---------- Fechas ---------- */
  var dnum = function (d) { return 5 + ORDER.indexOf(d); };
  var iso = function (d) { var n = dnum(d); return '2027-02-' + (n < 10 ? '0' : '') + n; };
  var isoN = function (n) { return '2027-02-' + (n < 10 ? '0' : '') + n; };
  var short = function (d) { return NAMES[d] + ' feb'; };
  var longD = function (d) { return { vie: 'viernes', sab: 'sábado', dom: 'domingo', lun: 'lunes', mar: 'martes', mie: 'miércoles', jue: 'jueves' }[d.slice(0, 3)] + ' ' + dnum(d) + ' de febrero'; };
  var minus60 = function (d) { var t = new Date(Date.UTC(2027, 1, dnum(d)) - 60 * 864e5); return t.getUTCDate() + ' ' + MES[t.getUTCMonth()] + ' ' + t.getUTCFullYear(); };
  var daysTo60 = function (d) { var t = Date.UTC(2027, 1, dnum(d)) - 60 * 864e5, now = Date.now(); return Math.ceil((t - now) / 864e5); };

  /* ---------- Elección (compartida con la web principal) ---------- */
  var mode = 'mine', sel = {};
  var loadSel = function () {
    var s = {}; ALTS.forEach(function (a) { if (a.pref) s[a.id] = 1; });
    try { var raw = localStorage.getItem(SK); if (raw !== null) { s = {}; (JSON.parse(raw) || []).forEach(function (id) { if (ALT_BY[id]) s[id] = 1; }); } } catch (e) {}
    if (!ALTS.some(function (a) { return a.north && s[a.id]; })) s['norte-fansipan-ninh'] = 1;
    sel = s; return s;
  };
  loadSel();
  var has = function (id) { return mode === 'mine' && !!sel[id]; };
  var swapFor = function (d) {
    if (mode !== 'mine') return null;
    for (var i = 0; i < ALTS.length; i++) if (ALTS[i].kind === 'swap' && sel[ALTS[i].id] && ALTS[i].days[d]) return ALTS[i];
    return null;
  };
  var addsFor = function (d) { return mode === 'mine' ? ALTS.filter(function (a) { return a.kind === 'add' && sel[a.id] && a.days[d]; }) : []; };
  var chosen = function () { return mode === 'mine' ? ALTS.filter(function (a) { return sel[a.id]; }) : []; };

  /* ---------- Reservado: casillas guardadas ---------- */
  var done = {};
  try { (JSON.parse(localStorage.getItem(BK) || '[]') || []).forEach(function (k) { done[k] = 1; }); } catch (e) {}
  var saveDone = function () { try { localStorage.setItem(BK, JSON.stringify(Object.keys(done))); } catch (e) {} };
  /* Enlace de confirmación de cada reserva (correo, PDF o página del proveedor), guardado solo en este navegador */
  var conf = {};
  try { conf = JSON.parse(localStorage.getItem(CK) || '{}') || {}; } catch (e) {}
  var okUrl = function (u) { return /^https?:\/\/\S+$/i.test(u); };
  var saveConf = function () { try { localStorage.setItem(CK, JSON.stringify(conf)); } catch (e) {} };
  var confLink = function (id) { return okUrl(conf[id] || '') ? '<a class="btn mini" href="' + esc(conf[id]) + '" target="_blank" rel="noopener noreferrer">Abrir confirmación<span class="mi" aria-hidden="true">open_in_new</span></a>' : ''; };
  var addConf = function (root) {
    root.querySelectorAll('.card').forEach(function (card) {
      var cb = card.querySelector('input[data-done]'); if (!cb || card.querySelector('.conf')) return;
      var id = cb.dataset.done, d = document.createElement('div'); d.className = 'conf';
      d.innerHTML = '<label for="cf-' + esc(id) + '"><span class="mi" aria-hidden="true">link</span>Enlace de la confirmación</label><input id="cf-' + esc(id) + '" type="url" inputmode="url" data-conf="' + esc(id) + '" placeholder="Pegad aquí el enlace de la reserva o del correo" value="' + esc(conf[id] || '') + '" autocomplete="off"><span class="cl">' + confLink(id) + '</span>';
      card.appendChild(d);
    });
  };
  var toggle = function (id, on) { if (on) done[id] = 1; else delete done[id]; saveDone(); };

  /* ---------- Enlaces ---------- */
  var L = function (n, u, best) { return { n: n, u: u, best: !!best }; };
  var enc = encodeURIComponent;
  var U = {
    gfl: function (a, b, d) { return 'https://www.google.com/travel/flights?q=' + enc('Flights from ' + a + ' to ' + b + ' on ' + iso(d)); },
    sky: function (a, b, d) { var s = iso(d); return 'https://www.skyscanner.es/transport/flights/' + a.toLowerCase() + '/' + b.toLowerCase() + '/' + s.slice(2, 4) + s.slice(5, 7) + s.slice(8, 10) + '/?adultsv2=3'; },
    gyg: function (q) { return 'https://www.getyourguide.com/s/?q=' + enc(q); },
    via: function (q) { return 'https://www.viator.com/searchResults/all?text=' + enc(q); },
    klk: function (q) { return 'https://www.klook.com/en-US/search/result/?query=' + enc(q); },
    go12: function (a, b) { return 'https://12go.asia/en/travel/' + a + '/' + b; },
    bk: function (ss, i, o, min, max) {
      return 'https://www.booking.com/searchresults.html?ss=' + enc(ss) + '&checkin=' + i + '&checkout=' + o + '&group_adults=3&no_rooms=1&group_children=0&selected_currency=EUR&nflt=' + enc('price=EUR-' + min + '-' + max + '-1');
    },
    ggh: function (ss, i, o) { return 'https://www.google.com/travel/search?q=' + enc('hotels in ' + ss) + '&qs=' + enc(i + ' to ' + o); }
  };
  var VJ = L('Vietjet', 'https://www.vietjetair.com/en'), VNA = L('Vietnam Airlines', 'https://www.vietnamairlines.com/');
  var GRAB = L('Grab', 'https://www.grab.com/vn/en/'), XANH = L('Xanh SM', 'https://www.xanhsm.com/');
  var RAIL = L('Vietnam Railways (web oficial)', 'https://dsvn.vn/'), VXR = L('Vexere (agente autorizado)', 'https://vexere.com/');

  /* ================= ESTANCIA ================= */
  var CITY = {
    hcm: { ph: ['saigonriver', 'nguyenhue', 'ducba'], name: 'Ho Chi Minh', ss: 'District 1, Ho Chi Minh City, Vietnam', base: 55, c: '--sur', tip: 'Distrito 1 (zona Bến Thành): templos, río y restaurantes a pie.' },
    danang: { ph: ['mykhe', 'nguhanhson', 'bana'], name: 'Đà Nẵng', ss: 'My Khe Beach, Da Nang, Vietnam', base: 50, c: '--centro', tip: 'Junto a la playa de Mỹ Khê, a 15 min del aeropuerto. Con recepción donde dejar las maletas antes del check-in.' },
    hoian: { ph: ['hoian', 'chuacau', 'hoaiboat'], name: 'Hội An', ss: 'Hoi An, Vietnam', base: 55, c: '--centro', tip: 'Cerca del casco antiguo para volver a pie de noche; evitad la zona de playa si queréis farolillos.' },
    hue: { ph: ['hueriver', 'daino', 'khaidinh'], name: 'Huế', ss: 'Hue, Vietnam', base: 45, c: '--centro', tip: 'Orilla sur del río Perfume, cerca del puente Trường Tiền.' },
    hanoi: { ph: ['hanoi', 'hoankiem'], name: 'Hà Nội (Old Quarter)', ss: 'Old Quarter, Hanoi, Vietnam', base: 52, c: '--norte', tip: 'Old Quarter o lago Hoàn Kiếm: todo a pie, aunque con ruido de noche (pedid habitación interior).' },
    ninh: { ph: ['tamcoc', 'trangan', 'hangmua'], name: 'Ninh Bình (Tam Cốc)', ss: 'Tam Coc, Ninh Binh, Vietnam', base: 50, c: '--norte', tip: 'Un hotel o bungalow entre arrozales, con recepción donde dejar las maletas antes del check-in.' },
    maichau: { ph: ['maichau', 'poom'], name: 'Mai Châu', ss: 'Mai Chau, Vietnam', base: 45, c: '--norte', tip: 'Alojamiento en el valle, cerca de las aldeas y con calefacción si refresca.' },
    sapa: { ph: ['sapa', 'catcat', 'fansipan'], name: 'Sa Pa', ss: 'Sa Pa, Lao Cai, Vietnam', base: 40, c: '--norte', tip: 'Pedid calefacción y vistas a los valles; de febrero hace 3–12 °C.', picks: [['Pao’s Sapa Leisure Hotel', 'Medio, con piscina cubierta climatizada y spa; desde ~US$35 la habitación'], ['Pistachio Hotel Sapa', 'Medio, muy bien valorado; desde ~US$57'], ['Heart of Sapa Hotel', '3★ cerca del lago y del teleférico, con habitaciones con vistas a la montaña'], ['Hôtel de la Coupole (MGallery)', 'Superior, fuera del presupuesto; desde ~US$82']] },
    hagiang: { ph: ['hagiang', 'hgroad'], name: 'Hà Giang', ss: 'Ha Giang, Vietnam', base: 25, c: '--norte', home: 1, tip: 'El easy rider suele incluir o recomendar el alojamiento.' },
    dongvan: { ph: ['hgroad', 'lungcu', 'mapileng'], name: 'Đồng Văn', ss: 'Dong Van, Ha Giang, Vietnam', base: 18, c: '--norte', home: 1, tip: 'Homestays sencillos; frío por la noche.' },
    duga: { ph: ['duga'], name: 'Du Già', ss: 'Du Gia, Ha Giang, Vietnam', base: 18, c: '--norte', home: 1, tip: 'Homestays entre arrozales; oferta limitada, reservad pronto.' },
    cruise: { ph: ['crucero', 'halong', 'sungsot'], name: 'Crucero por la bahía', ss: '', base: 200, c: '--norte', cruise: 1, tip: 'Elegid un operador ecológico (sin plásticos de un solo uso, aguas tratadas) y, a ser posible, la bahía de Lan Hạ.' }
  };
  /* Hoteles reservados, por ciudad: total en euros de toda la estancia para `pax` personas. */
  var HOTELS = {
    hcm: [
      { name: 'M&H Lux Hotel', address: '26/13 Trương Định, Distrito 1, Ho Chi Minh', geo: '10.772089,106.696712', in: '2027-02-05', out: '2027-02-08', pax: 3, total: 181,
        url: 'https://www.booking.com/hotel/vn/m-amp-h-lux.es.html?checkin=2027-02-05&checkout=2027-02-08&group_adults=3&group_children=0&no_rooms=1&selected_currency=EUR&all_sr_blocks=1263983407_0_3_0_0&highlighted_blocks=1263983407_0_3_0_0',
        img: 'https://r-xx.bstatic.com/xdata/images/hotel/1200x630/690002412.jpg?k=ae5fdef2531586b5832f5324356ebe238ee46cf140fea77bab9cc88b8d33b1b2&o=' },
      { name: 'M&H Lux Hotel', address: '26/13 Trương Định, Distrito 1, Ho Chi Minh', geo: '10.772089,106.696712', in: '2027-02-19', out: '2027-02-20', pax: 4, total: 78,
        url: 'https://www.booking.com/hotel/vn/m-amp-h-lux.es.html?checkin=2027-02-19&checkout=2027-02-20&group_adults=4&group_children=0&no_rooms=1&selected_currency=EUR&all_sr_blocks=1263983412_414352824_2_0_0_1216240%2C1263983406_414352824_2_0_0_1216240&highlighted_blocks=1263983412_414352824_2_0_0_1216240%2C1263983406_414352824_2_0_0_1216240',
        img: 'https://r-xx.bstatic.com/xdata/images/hotel/1200x630/690002412.jpg?k=ae5fdef2531586b5832f5324356ebe238ee46cf140fea77bab9cc88b8d33b1b2&o=' }
    ],
    danang: [
      { name: 'Halina Hotel and Apartment', address: 'Lot 133-134 Trần Bạch Đằng, Ngũ Hành Sơn, Đà Nẵng', geo: '16.053721,108.246162', in: '2027-02-08', out: '2027-02-09', pax: 3, total: 109,
        url: 'https://www.booking.com/hotel/vn/halina-and-apartment.es.html?checkin=2027-02-08&checkout=2027-02-09&group_adults=3&group_children=0&no_rooms=1&selected_currency=EUR&all_sr_blocks=281755406_368483275_0_1_0&highlighted_blocks=281755406_368483275_0_1_0',
        img: 'https://q-xx.bstatic.com/xdata/images/hotel/1200x630/121130855.jpg?k=0b4c46e28857d81d5402882efede75d82c2525727b31f777d4d04152d02c0b0f&o=' }
    ],
    hoian: [
      { name: 'Hoi An Ivy Hotel', address: '01 Đào Duy Từ, Cẩm Phô, Hội An', geo: '15.877026,108.322425', in: '2027-02-09', out: '2027-02-11', pax: 3, total: 102,
        url: 'https://www.booking.com/hotel/vn/hoi-an-ivy.es.html?checkin=2027-02-09&checkout=2027-02-11&group_adults=3&group_children=0&no_rooms=1&selected_currency=EUR&all_sr_blocks=216211306_431854088_3_2_0&highlighted_blocks=216211306_431854088_3_2_0',
        img: 'https://q-xx.bstatic.com/xdata/images/hotel/1200x630/448412074.jpg?k=ba165fc08202d1959a7bc1c7f6ec4326ad7716c2be40838fa11d6468a679e179&o=' }
    ],
    hue: [
      { name: 'The Dreamers Homestay', address: '106 Hải Triều, Huế', geo: '16.454101,107.607288', in: '2027-02-11', out: '2027-02-13', pax: 3, total: 68,
        url: 'https://www.booking.com/hotel/vn/the-dreamers-homestay.es.html?checkin=2027-02-11&checkout=2027-02-13&group_adults=3&group_children=0&no_rooms=1&selected_currency=EUR&all_sr_blocks=772214806_373263765_4_1_0&highlighted_blocks=772214806_373263765_4_1_0',
        img: 'https://q-xx.bstatic.com/xdata/images/hotel/1200x630/935528408.jpg?k=ca4166eed5798b62ef114c65cee29f8733c86f40733bea63f9ad907b4d11e042&o=' }
    ],
    hanoi: [
      { name: 'Hanoi La Palm Premier Hotel & Spa', address: '35 Hàng Quạt, Hoàn Kiếm, Hà Nội', geo: '21.032571,105.849192', in: '2027-02-13', out: '2027-02-15', pax: 4, total: 171,
        url: 'https://www.booking.com/hotel/vn/golden-sun-suites.es.html?checkin=2027-02-13&checkout=2027-02-15&group_adults=4&group_children=0&no_rooms=1&selected_currency=EUR&all_sr_blocks=70677503_351171927_0_1_0_905052&highlighted_blocks=70677503_351171927_0_1_0_905052',
        img: 'https://r-xx.bstatic.com/xdata/images/hotel/1200x630/476939722.jpg?k=879acbdd831bbddd3d4c70f5297bad12d5adac38b003094a1c1f7d1289c665f9&o=' },
      { name: 'Hanoi La Palm Premier Hotel & Spa', address: '35 Hàng Quạt, Hoàn Kiếm, Hà Nội', geo: '21.032571,105.849192', in: '2027-02-18', out: '2027-02-19', pax: 4, total: 86,
        url: 'https://www.booking.com/hotel/vn/golden-sun-suites.es.html?checkin=2027-02-18&checkout=2027-02-19&group_adults=4&group_children=0&no_rooms=1&selected_currency=EUR&all_sr_blocks=70677503_351171927_0_1_0_905052&highlighted_blocks=70677503_351171927_0_1_0_905052',
        img: 'https://r-xx.bstatic.com/xdata/images/hotel/1200x630/476939722.jpg?k=879acbdd831bbddd3d4c70f5297bad12d5adac38b003094a1c1f7d1289c665f9&o=' }
    ],
    sapa: [
      { name: 'Mega View Homestay', address: '24 Ngõ Cầu Mây, Sa Pa, Lào Cai', geo: '22.332022,103.843358', in: '2027-02-15', out: '2027-02-16', pax: 4, total: 40,
        url: 'https://www.booking.com/hotel/vn/mega-view-homestay.es.html?checkin=2027-02-15&checkout=2027-02-16&group_adults=4&group_children=0&no_rooms=1&selected_currency=EUR&all_sr_blocks=672530204_348664050_4_42_0&highlighted_blocks=672530204_348664050_4_42_0',
        img: 'https://r-xx.bstatic.com/xdata/images/hotel/1200x630/274895660.jpg?k=131155b271338cc7ae6a1f40cb0820d9e2bec4e9eb986befe0f1e747413b80f8&o=' }
    ],
    ninh: [
      { name: 'Trang An Luxury Homestay', address: 'Tràng An, Ninh Bình', geo: '20.271087,105.911836', in: '2027-02-17', out: '2027-02-18', pax: 4, total: 35,
        url: 'https://www.booking.com/hotel/vn/trang-an-luxury-homestay.es.html?checkin=2027-02-17&checkout=2027-02-18&group_adults=4&group_children=0&no_rooms=1&selected_currency=EUR&all_sr_blocks=1192589502_445006802_0_1_0&highlighted_blocks=1192589502_445006802_0_1_0',
        img: 'https://r-xx.bstatic.com/xdata/images/hotel/1200x630/941196373.jpg?k=ff8f4d1ead3339512fb2948af1b8f77023037ecdac759c57cf4e9216c4e3388b&o=' }
    ]
  };
  var TIERS = [
    { k: 'eco', n: 'Económico', d: 'Hostal o guesthouse con habitación privada, aire acondicionado y baño propio.', min: 0, max: 45, typ: 32 },
    { k: 'mid', n: 'Medio (plan base)', d: 'Hotel de 3★ céntrico, con desayuno y buenas valoraciones. Es lo que cuenta el presupuesto.', min: 45, max: 85, typ: 68 },
    { k: 'com', n: 'Confort', d: 'Hotel de 4★, con piscina o desayuno amplio y mejor insonorización.', min: 85, max: 140, typ: 110 },
    { k: 'sup', n: 'Superior', d: 'Boutique de diseño, resort o 5★, con spa y habitaciones amplias.', min: 140, max: 9999, typ: 190 }
  ];
  var TIERS_HOME = [
    { k: 'eco', n: 'Homestay o dormitorio', d: 'Habitación sencilla o cama en un homestay familiar.', min: 0, max: 30, typ: 22 },
    { k: 'mid', n: 'Hotel local', d: 'Hotel de 2–3★ con baño privado y calefacción.', min: 30, max: 70, typ: 50 },
    { k: 'sup', n: 'Boutique', d: 'Alojamiento de diseño con vistas y desayuno.', min: 70, max: 9999, typ: 100 }
  ];
  var TIERS_CRUISE = [
    { k: 'eco', n: 'Estándar (3★)', d: 'Cabina básica, comidas incluidas, kayak y cueva. Barco más sencillo.', pp: [100, 140], typ: 120 },
    { k: 'mid', n: 'Medio (4★)', d: 'Cabina amplia con ventana, más actividades y mejor cocina.', pp: [145, 190], typ: 165 },
    { k: 'sup', n: 'Superior (5★)', d: 'Cabina con balcón, spa y menú de varios platos. Los de gama alta son los más tranquilos.', pp: [230, 320], typ: 275 }
  ];
  var BASE_CITY = { vie5: 'hcm', sab6: 'hcm', dom7: 'hcm', lun8: 'danang', mar9: 'hoian', mie10: 'hoian', jue11: 'hue', vie12: 'hue', sab13: 'hanoi', dom14: 'hanoi', lun15: 'ninh', mar16: 'cruise', mie17: 'hanoi', jue18: 'hanoi', vie19: 'hcm' };
  var NIGHTS = ORDER.slice(0, 15);
  var cityOfN = function (n) {
    var m = [[/crucero/i, 'cruise'], [/Sa Pa/, 'sapa'], [/Mai Châu/, 'maichau'], [/Hà Giang/, 'hagiang'], [/Đồng Văn/, 'dongvan'], [/Du Già/, 'duga'], [/Tam Cốc|Ninh/, 'ninh'], [/Đà Nẵng/, 'danang'], [/Hội An/, 'hoian'], [/Huế/, 'hue'], [/Hà Nội/, 'hanoi'], [/Ho Chi Minh/, 'hcm']];
    for (var i = 0; i < m.length; i++) if (m[i][0].test(n)) return m[i][1];
    return null;
  };
  var stays = function () {
    var out = [], cur = null;
    NIGHTS.forEach(function (d, i) {
      var sw = swapFor(d), key = BASE_CITY[d];
      if (sw && /bus cama/.test(sw.days[d].n)) { cur = null; return; }
      if (sw && sw.days[d].n) key = cityOfN(sw.days[d].n) || key;
      if (cur && cur.key === key && !CITY[key].home) cur.nights++;
      else { cur = { key: key, from: d, nights: 1, alt: sw || null }; out.push(cur); }
      cur.last = d;
      cur.nextN = dnum(d) + 1;
    });
    out.forEach(function (s) { s.c = CITY[s.key]; s.in = iso(s.from); s.hotel = (HOTELS[s.key] || []).filter(function (h) { return h.in === s.in && h.out === isoN(s.nextN); })[0] || null; s.out = isoN(s.nextN); s.id = 'stay-' + s.key + '-' + s.from; s.first = s.from === 'vie5'; });
    return out;
  };
  var bkLink = function (s, t) { return U.bk(s.c.ss, s.in, s.out, t.min, t.max); };

  /* ================= TRANSPORTE ================= */
  var FL = function (a, b, d) { return L('Google Flights (comparar)', U.gfl(a, b, d), 1); };
  var flightOpts = function (a, b, d, price, time, vj, vna) {
    return [
      { m: 'flight', n: 'Vietjet Air', p: price[0], t: time, note: vj || 'La más barata; la maleta facturada se paga aparte (~€10–25). Suben mucho en Tết.', buy: [VJ, L('Skyscanner', U.sky(a, b, d))] },
      { m: 'flight', n: 'Vietnam Airlines', p: price[1], t: time, note: vna || 'Equipaje facturado incluido y más puntualidad; mejor si hay maletas grandes.', buy: [VNA, L('Skyscanner', U.sky(a, b, d))] },
      { m: 'search', best: 1, n: 'Comparar antes de comprar', p: 'Gratis', t: '', note: 'Mirad los dos días de cada lado y comprad en la web de la aerolínea (sin comisión) con la tarjeta que cubra cancelaciones.', buy: [FL(a, b, d), L('Skyscanner', U.sky(a, b, d))] }
    ];
  };
  var LEGS = [
    { id: 'arr', ph: ['saigonriver', 'nguyenhue'], d: 'sab6', t: 'Aeropuerto SGN → hotel del Distrito 1', s: 'Aterrizáis a la 1:10 del sábado 6 (mùng 1).', ok: function () { return true; }, opts: [
      { m: 'taxi', n: 'Grab (coche)', p: '€7–10 por coche', t: '25–40 min', note: 'Con recargo nocturno y de Tết. Caben tres con maletas medianas; si no, pedid «Grab 7 plazas».', buy: [GRAB], best: 1 },
      { m: 'taxi', n: 'Taxi Vinasun o Mai Linh', p: '€8–12', t: '25–40 min', note: 'Cola oficial a la salida y taxímetro. Evitad a quien os aborda dentro.', buy: [L('Vinasun', 'https://www.vinasun.com.vn/')] },
      { m: 'car', n: 'Recogida reservada con cartel', p: '€12–20', t: '25–40 min', note: 'Os esperan con vuestro nombre aunque el vuelo se retrase. Cómodo a esa hora; pedidlo al hotel o en Klook.', buy: [L('Klook (traslados)', U.klk('Ho Chi Minh airport transfer'))] }
    ] },
    { id: 'sgn-dad', ph: ['mykhe', 'nguhanhson'], d: 'lun8', t: 'Vuelo Ho Chi Minh → Đà Nẵng', s: 'Lunes 8 de febrero, a las 8:00 (llegada a las 9:20).', ok: function () { return true; }, bought: { dep: '8:00', arr: '9:20', dur: '1 h 20 min' }, opts: [{ m: 'flight', best: 1, n: 'Vuelo ya comprado', p: '91 € p. p. los tres vuelos', t: '1 h 20 min', buy: [] }] },
    { id: 'dad-hoian', ph: ['hoian', 'cuadai'], d: 'lun8', t: 'Aeropuerto de Đà Nẵng → hotel', s: 'Unos 5 km hasta la playa de Mỹ Khê.', ok: function () { return true; }, opts: [
      { m: 'taxi', n: 'Grab (coche)', p: '€4–6', t: '15 min', note: 'El punto de recogida está fuera de llegadas.', buy: [GRAB], best: 1 }
    ] },
    { id: 'dad-hoi', ph: ['bana', 'hoian'], d: 'mar9', t: 'Đà Nẵng → Hội An', s: 'Martes 9, pasando el día en Bà Nà Hills.', ok: function () { return true; }, opts: [
      { m: 'car', n: 'Coche con conductor y espera en Bà Nà', p: '€45–65 el coche', t: '2 h + visita', note: 'Las maletas van en el maletero mientras estáis en el parque.', buy: [L('Klook', U.klk('Da Nang to Ba Na Hills to Hoi An private car')), L('GetYourGuide', U.gyg('Da Nang Ba Na Hills Hoi An private car'))], best: 1 }
    ] },
    { id: 'hoian-hue', ph: ['hueriver', 'daino'], d: 'jue11', t: 'Hội An → Huế', s: 'Jueves 11 de febrero, directo por el túnel (2,5–3 h).', ok: function () { return true; }, opts: [
      { m: 'car', n: 'Coche con conductor directo', p: '€50–70 el coche (~€17–23 p. p.)', t: '2,5–3 h', note: 'De puerta a puerta. Pedid presupuesto cerrado a 2–3 empresas por WhatsApp.', buy: [L('Klook', U.klk('Hoi An to Hue private car')), L('GetYourGuide', U.gyg('Hoi An to Hue private car'))], best: 1 },
      { m: 'train', n: 'Tren Đà Nẵng → Huế', alt: 'jue11-tren', p: '€5–15 p. p.', t: '2 h 30', note: 'Tramo panorámico de la costa; hay que llegar a la estación de Đà Nẵng (~45 min desde Hội An). Con Tết, comprad pronto.', buy: [RAIL, VXR, L('12Go', U.go12('da-nang', 'hue'))], rail: 'jue11' },
      { m: 'bus', n: 'Minibús o autobús turístico', p: '€7–12 p. p.', t: '4–5 h', note: 'Lo más barato, con recogida en el hotel; a veces con retrasos.', buy: [L('12Go', U.go12('hoi-an', 'hue')), VXR] }
    ] },
    { id: 'hue-han', ph: ['hoankiem', 'hanoi'], d: 'sab13', t: 'Vuelo Huế → Hà Nội', s: 'Sábado 13 de febrero, a las 21:55 (llegada a las 23:15).', ok: function () { return true; }, bought: { dep: '21:55', arr: '23:15', dur: '1 h 20 min' }, opts: [{ m: 'flight', best: 1, n: 'Vuelo ya comprado', p: '91 € p. p. los tres vuelos', t: '1 h 20 min', buy: [] }] },
    { id: 'han-ninh', ph: ['trangan', 'tamcoc'], d: 'lun15', t: 'Hà Nội → Ninh Bình', s: 'Lunes 15 de febrero, ~2 h.', ok: function () { return !swapFor('lun15'); }, opts: [
      { m: 'train', n: 'Tren Hà Nội → Ninh Bình', p: '€6–12 p. p.', t: '2 h – 2 h 30', note: 'Estación de Hà Nội, al oeste del Old Quarter. Sin atascos, pero con maletas hay que ir a la estación en los dos extremos.', buy: [RAIL, VXR, L('12Go', U.go12('hanoi', 'ninh-binh'))], rail: 'lun15' },
      { m: 'bus', n: 'Limousine (minibús)', p: '€8–15 p. p.', t: '2 h 30', note: 'Recogida en el hotel, pero puede dejaros lejos del hotel de Ninh Bình; confirmad la parada.', buy: [L('12Go', U.go12('hanoi', 'ninh-binh')), VXR] },
      { m: 'car', n: 'Coche privado', p: '€45–60 el coche (~€15–20 p. p.)', t: '2 h', note: 'De puerta a puerta con las maletas: recogida en el hotel de Hà Nội y parada en el de Ninh Bình antes de Tràng An. Para tres sale parecido al tren.', buy: [L('Klook', U.klk('Hanoi to Ninh Binh private car')), L('GetYourGuide', U.gyg('Hanoi to Ninh Binh private transfer'))], best: 1 }
    ] },
    { id: 'ninh-halong', ph: ['halong', 'crucero'], d: 'mar16', t: 'Ninh Bình → puerto del crucero', s: 'Martes 16: salida orientativa 6:00 si el check-in es a las 11:00.', ok: function () { return !swapFor('mar16'); }, opts: [
      { m: 'car', n: 'Coche privado directo', p: '1.650.000–2.200.000 VND por coche', t: '3 h 30 – 4 h 30', note: 'Confirmad el puerto y la hora límite con el crucero, y calculad al menos una hora de margen. Precio y disponibilidad del 16 pendientes de confirmar.', buy: [L('Old Quarter Travel', 'https://oldquartertravel.com/ninh-binh-to-halong-private-car.html'), L('DOP Service', 'https://dopservice.vn/ninh-binh-to-halong-bay-private-car/'), L('Ninh Binh Transfers', 'https://ninhbinhtransfers.com/ninh-binh-to-halong/')], best: 1 }
    ] },
    { id: 'halong-han', ph: ['halong', 'hoankiem'], d: 'mie17', t: 'Hạ Long → Hà Nội', s: 'Miércoles 17, ~3 h.', ok: function () { return !swapFor('mie17'); }, opts: [
      { m: 'bus', n: 'Shuttle del crucero', p: '€10–25 p. p. (a veces incluido)', t: '3 h', note: 'Preguntad al reservar el crucero si el regreso a Hà Nội va incluido, a qué hora llega y si os deja en la puerta del hotel; si no, mejor coche privado.', buy: [L('Operadores de crucero', 'https://www.halongbaytours.com/')], best: 1 },
      { m: 'bus', n: 'Limousine', p: '€10–15 p. p.', t: '3 h – 3 h 30', note: 'Desde el puerto de Bãi Cháy o del propio crucero, según el operador.', buy: [L('12Go', U.go12('ha-long', 'hanoi')), VXR] },
      { m: 'car', n: 'Coche privado', p: '€70–100 el coche', t: '2 h 30', note: 'El más cómodo para tres si queréis salir cuando os venga bien.', buy: [L('Klook', U.klk('Ha Long to Hanoi private car'))] }
    ] },
    { id: 'halong-sapa', ph: ['sapa', 'halong'], d: 'mie17', t: 'Hạ Long → Sa Pa directo', s: 'Miércoles 17, salida orientativa 13:00–14:00, sujeta a confirmación.', ok: function () { return has('sapa'); }, opts: [
      { m: 'car', n: 'Coche privado desde el puerto', p: '4.300.000 VND por SUV de 7 plazas, orientativo', t: '7–8 h o más con paradas', note: 'Salida al desembarcar, sin esperar al autobús; confirmad equipaje, hora, puerto y precio para el 17 de febrero.', buy: [L('Prestige Chauffeur', 'https://prestigechauffeur.vn/intercity-routes/halong-bay-to-sapa-private-car/'), L('Hai Phong Tours', 'https://haiphongtours.com/halong-to-sapa-transfer/'), L('A21 Tours', 'https://a21tours.com/ticket/halong-to-sapa-private-car-transfer')] },
      { m: 'bus', n: 'Autobús directo', p: '500.000–960.000 VND p. p. orientativo', t: '8–9 h', note: 'Ejemplos publicados para otra fecha; verificad plaza, horario del 17 y dirección exacta de recogida frente al puerto y hora real de desembarco.', buy: [L('Baolau: Hạ Long → Sa Pa', 'https://www.baolau.com/en/s/ha-long/sapa/bus/'), L('S Trip Vietnam', 'https://strip.vn/en/')], best: 1 }
    ] },
    { id: 'sapa-han', ph: ['fansipan', 'hanoi'], d: 'vie19', t: 'Sa Pa → Hà Nội', s: 'Viernes 19, salida orientativa 14:00–15:00.', ok: function () { return has('sapa'); }, opts: [
      { m: 'bus', n: 'Autobús de cabina', p: 'Desde 450.000 VND p. p. orientativo', t: '6 h 30', note: 'S Trip publica salidas a las 14:00 y 15:00: confirmad que operen el 19 y dejad margen tras Fansipan.', buy: [L('S Trip: Sa Pa → Hà Nội', 'https://strip.vn/en/book-a-ticket?route=29'), L('Vexere', 'https://vexere.com/en-US/s-trip-viet-nam-bus-ticket-booking-from-sapa-lao-cai-to-hanoi-2424t1241-57706.html')], best: 1 }
    ] },
    { id: 'han-maichau', ph: ['maichau', 'poom'], d: 'jue18', t: 'Hà Nội ↔ Mai Châu', s: 'Excursión de un día, ~3 h por trayecto.', ok: function () { return has('maichau'); }, opts: [
      { m: 'car', n: 'Coche con conductor, ida y vuelta', p: '€70–100 el coche', t: '3 h por trayecto', note: 'Permite parar en el paso de Thung Khe. Es lo más práctico para un solo día.', buy: [L('Klook', U.klk('Hanoi to Mai Chau private car')), L('GetYourGuide', U.gyg('Mai Chau day trip from Hanoi'))], best: 1 },
      { m: 'bus', n: 'Autobús público', p: '€4–8 p. p.', t: '3 h – 3 h 30', note: 'Sale de la estación de Mỹ Đình, con pocas salidas; el regreso se complica.', buy: [L('12Go', U.go12('hanoi', 'mai-chau')), VXR] }
    ] },
    { id: 'han-hg', ph: ['hgroad', 'hagiang'], d: 'mar16', t: 'Ninh Bình → Hà Nội → Hà Giang', s: 'Con el Hà Giang Loop: dos tramos el martes 16.', ok: function () { return has('hagiang'); }, opts: [
      { m: 'bus', n: 'Limousine Hà Nội → Hà Giang', p: '€13–20 p. p.', t: '5 h 30 – 6 h', note: 'Primero Ninh Bình → Hà Nội (limousine o tren). Muchos easy riders recogen en la estación de Hà Giang.', buy: [L('12Go', U.go12('hanoi', 'ha-giang')), VXR], best: 1 },
      { m: 'car', n: 'Coche privado a Hà Giang', p: '€110–150 el coche', t: '6 h', note: 'Solo si queréis salir de Ninh Bình a primera hora sin pasar por Hà Nội.', buy: [L('Klook', U.klk('Hanoi to Ha Giang private car'))] }
    ] },
    { id: 'hg-han', ph: ['duga', 'hgroad'], d: 'vie19', t: 'Hà Giang → Hà Nội', s: 'Viernes 19, tras el Loop.', ok: function () { return has('hagiang'); }, opts: [
      { m: 'bus', n: 'Limousine Hà Giang → Hà Nội', p: '€13–20 p. p.', t: '5 h 30 – 6 h', note: 'Reservad el billete de vuelta el mismo día que el de ida y preguntad al easy rider por la mejor hora.', buy: [L('12Go', U.go12('ha-giang', 'hanoi')), VXR], best: 1 },
      { m: 'car', n: 'Coche privado', p: '€110–150 el coche', t: '5 h 30', note: 'Más caro; os evita depender de la salida de las 14:30.', buy: [L('Klook', U.klk('Ha Giang to Hanoi private car'))] }
    ] },
    { id: 'catba', ph: ['catba', 'lanha'], d: 'mar16', t: 'Ninh Bình → Cát Bà (crucero eco)', s: 'Coche hasta el puerto de Đình Vũ y ferry rápido.', ok: function () { return has('catba'); }, opts: [
      { m: 'car', n: 'Coche + ferry rápido', p: '€45–60 p. p.', t: '~3 h 30', note: 'El ferry sale cada hora hacia las 8:00–17:00. Preguntad al operador si incluye el traslado.', buy: [L('Operadores de crucero', 'https://bhayacruises.com/'), L('Klook', U.klk('Cat Ba ferry transfer Hanoi'))], best: 1 },
      { m: 'bus', n: 'Autobús + ferry (12Go)', p: '€15–25 p. p.', t: '4–5 h', note: 'Más barato, con varios cambios. Dejad margen antes del embarque del crucero.', buy: [L('12Go', U.go12('hanoi', 'cat-ba')), VXR] }
    ] },
    { id: 'sgn-dlat', ph: ['dalat', 'datanla'], d: 'dom7', t: 'Vuelos Ho Chi Minh ↔ Đà Lạt', s: 'Excursión en el día, ida a las ~7:30 y vuelta a las ~17:30.', ok: function () { return has('dalat'); }, flightOpts: ['SGN', 'DLI', 'dom7', ['€25–55 p. p. por tramo', '€55–90 p. p. por tramo'], '1 h'] },
    { id: 'han-sgn', ph: ['saigonriver', 'benthanh'], d: 'vie19', t: 'Vuelo Hà Nội → Ho Chi Minh', s: 'Viernes 19 de febrero, a las 22:45 (llegada el sábado 20 a las 0:55).', ok: function () { return true; }, bought: { dep: '22:45', arr: '0:55', dur: '2 h 10 min' }, opts: [{ m: 'flight', best: 1, n: 'Vuelo ya comprado', p: '91 € p. p. los tres vuelos', t: '2 h 10 min', buy: [] }] },
    { id: 'dep', ph: ['nguyenhue', 'saigonriver'], d: 'sab20', t: 'Hotel → aeropuerto SGN para el vuelo a Madrid', s: 'Salida hacia las 22:00 (vuelo a las 2:30).', ok: function () { return true; }, opts: [
      { m: 'taxi', n: 'Grab (coche)', p: '€7–10', t: '25–40 min', note: 'Pedid a las 22:00 desde el hotel; con tráfico ligero a esa hora.', buy: [GRAB], best: 1 },
      { m: 'taxi', n: 'Taxi Vinasun o Mai Linh', p: '€8–12', t: '25–40 min', note: 'Pedidlo desde el hotel, que lo llama y confirma el precio.', buy: [L('Vinasun', 'https://www.vinasun.com.vn/')] }
    ] },
    { id: 'city', ph: ['hanoi', 'hoian', 'hueriver'], d: null, t: 'Moverse dentro de cada ciudad', s: 'Todo el viaje: Grab y taxis eléctricos.', ok: function () { return true; }, opts: [
      { m: 'taxi', n: 'Grab (coche y moto)', p: '€1,5–4 por trayecto', t: '', note: 'La app más completa. Pagad con tarjeta o en efectivo; en Tết hay recargo y menos coches.', buy: [GRAB], best: 1 },
      { m: 'taxi', n: 'Xanh SM (taxi eléctrico)', p: '€1,5–4 por trayecto', t: '', note: 'Taxis eléctricos con tarifa fija en la app; sin regateos y con coches nuevos.', buy: [XANH] },
      { m: 'walk', n: 'A pie y en bici', p: 'Gratis', t: '', note: 'Hội An, Old Quarter y Huế se ven mejor andando; en Hội An alquilad bici en el hotel (~€1–2).', buy: [] }
    ] }
  ];
  LEGS = LEGS.concat([
    { id:'north-start', ph:['sapa','maichau'], d:'lun15', t:'Hà Nội → Sa Pa o Mai Châu', s:'Lunes 15; según la ruta elegida.', ok:function(){ return !!swapFor('lun15'); }, opts:[{m:'car',n:'Coche privado o minibús',p:'Consultar tarifa',t:'Sa Pa: 5–6 h · Mai Châu: 3–4 h',note:'Confirmad destino, espacio para piernas y equipaje.',buy:[L('Comparar traslados', U.klk('Hanoi Sapa Mai Chau private transfer'))]}]},
    { id:'north-middle', ph:['trangan','sapa'], d:'mie17', t:'Hacia Ninh Bình', s:'Desde Sa Pa el 17 o desde Mai Châu el 16, según ruta.', ok:function(){return !!swapFor('mie17') && !has('norte-fansipan-ninh');}, opts:[{m:'car',n:'Coche privado de puerta a puerta',p:'Consultar tarifa por vehículo',t:'Desde Sa Pa: 7–8 h · Mai Châu: 3–4 h',note:'La fecha depende de la ruta elegida; confirmadla con el conductor.',buy:[L('Sa Pa a Ninh Bình', 'https://viettripvn.com/transfers/sapa-to-ninh-binh-private-car'),L('Mai Châu a Ninh Bình','https://hanoiecotour.com/ninh-binh-to-mai-chau/')]}]},
    { id:'sapa-ninh', ph:['sapa','trangan'], d:'mar16', t:'Sa Pa → Ninh Bình', s:'Martes 16 por la noche, en bus cama.', ok:function(){return has('norte-fansipan-ninh');}, opts:[{m:'bus',n:'Bus cama nocturno',p:'~13–32 $ p. p. orientativo',t:'~9 h',note:'Salida hacia las 21:00 y llegada hacia las 6:00. Confirmad hora, punto de recogida y que opere en Tết.',buy:[L('12Go', 'https://12go.asia/en/travel/sapa/ninh-binh')],best:1}]},
    { id:'north-bay', ph:['halong','trangan'], d:'jue18', t:'Ninh Bình → Hạ Long → Hà Nội', s:'El 18–19 en crucero nocturno o el 19 en excursión de día.', ok:function(){return has('norte-maichau-bahia') || has('norte-fansipan-bahia');}, opts:[{m:'car',n:'Coche al puerto y regreso a Hà Nội',p:'Consultar tarifa',t:'3,5–4 h + 2,5–3,5 h',note:'Confirmad puerto, horario y conexión con el barco según la ruta.',buy:[L('Traslado al puerto','https://vietnamvacation.com.vn/ninh-binh-to-halong-bay/')]}]},
    { id:'north-return', ph:['trangan','hanoi'], d:'jue18', t:'Ninh Bình → Hà Nội', s:'Jueves 18, tras el desayuno.', ok:function(){return has('norte-fansipan-ninh');}, opts:[{m:'car',n:'Coche privado',p:'Consultar tarifa',t:'~2 h',note:'Recogida en el hotel o punto de visita con equipaje.',buy:[L('Comparar traslados',U.klk('Ninh Binh Hanoi private car'))]}]}
  ]);
  /* Vuelos ya comprados: cuentan como reserva hecha. */
  LEGS.forEach(function (l) { if (l.bought) done['leg-' + l.id] = 1; });
  Object.keys(HOTELS).forEach(function (k) { HOTELS[k].forEach(function (h) { done['stay-' + k + '-' + ORDER[Number(h.in.slice(8)) - 5]] = 1; }); });
  var legs = function () {
    return LEGS.filter(function (l) { return l.ok(); }).map(function (l) {
      var o = {}; for (var k in l) o[k] = l[k];
      if (l.flightOpts) { var f = l.flightOpts; o.opts = flightOpts(f[0], f[1], f[2], f[3], f[4], f[5], f[6]); }
      o.opts = o.opts.map(function (x) { var y = {}; for (var kk in x) y[kk] = x[kk]; y.sel = !!(x.alt && has(x.alt)); return y; });
      o.stuff = 'leg-' + l.id;
      return o;
    }).sort(function (a, b) { return (a.d ? ORDER.indexOf(a.d) : 99) - (b.d ? ORDER.indexOf(b.d) : 99); });
  };

  /* ================= EVENTOS ================= */
  var SG = function (n, u, best) { return L(n, u, best); };
  var GYG = function (q, best) { return L('GetYourGuide', U.gyg(q), best); };
  var VIA = function (q) { return L('Viator', U.via(q)); };
  var KLK = function (q, best) { return L('Klook', U.klk(q), best); };
  var EV = [
    { id: 'esim', ph: ['nguyenhue'], d: 'vie5', alt: '*', t: 'eSIM de Vietnam', w: 'Datos desde que aterrizáis (Grab y mapas a la 1:10).', p: '€8–20 por eSIM', how: 'online', links: [SG('Airalo', 'https://www.airalo.com/vietnam-esim', 1), SG('Holafly', 'https://esim.holafly.com/esim-vietnam/')], tip: 'Se instala en casa y se activa al aterrizar. Una por persona o una compartida con punto de acceso.' },
    { id: 'seguro', d: 'vie5', alt: '*', t: 'Seguro de viaje', w: 'Cobertura médica y de cancelación para 17 días en Vietnam.', p: '€30–60 p. p.', how: 'online', links: [SG('IATI Seguros', 'https://www.iatiseguros.com/', 1), SG('Heymondo', 'https://www.heymondo.es/')], tip: 'No está en el presupuesto. Contratadlo antes de pagar vuelos internos y alojamientos: cubre cancelaciones.' },
    { id: 'sab6-barco', ph: ['saigonriver'], d: 'sab6', alt: null, t: 'Cena en barco por el río Sài Gòn', w: 'Buffet y música en directo, 1 h 30 desde el muelle de Bạch Đằng.', p: '€20–35 p. p.', how: 'tour', links: [GYG('Saigon river dinner cruise', 1), KLK('Saigon river dinner cruise'), VIA('Saigon dinner cruise')], tip: 'En Tết se llenan: reservad con antelación y elegid la salida de las 19:00. Si no hay salida en mùng 1, cenad en una terraza junto al río.' },
    { id: 'sab6-masaje', ph: ['nguyenhue', 'thienhau'], d: 'sab6', alt: 'sab6-masaje', t: 'Masaje de una hora', w: 'Spa tras el viaje, en mùng 1.', p: '€12–25 p. p.', how: 'tour', links: [KLK('Ho Chi Minh massage spa', 1), GYG('Ho Chi Minh massage')], tip: 'Muchos spas abren en Tết con recargo. Confirmad el horario por teléfono o la app del hotel.' },
    { id: 'cuchi-mekong', ph: ['cuchi'], d: 'dom7', alt: null, t: 'Túneles de Củ Chi y campo de tiro (media jornada)', w: 'Mañana de 4–5 h con recogida en el hotel y vuelta a la ciudad hacia las 12:30.', p: '€20–40 p. p.', how: 'tour', links: [GYG('Cu Chi tunnels half day tour', 1), KLK('Cu Chi tunnels half day tour'), VIA('Cu Chi tunnels half day')], tip: 'Salid temprano: a primera hora hay menos gente y menos calor. Comprobad que sale en mùng 2 y que el campo de tiro está abierto (las balas se pagan aparte, ~€2 cada una, en efectivo).' },
    { id: 'mekong-full', ph: ['mekong', 'thoison', 'mytho'], d: 'dom7', alt: 'mekong-full', t: 'Delta del Mekong de día completo', w: 'Mỹ Tho, Thới Sơn y Bến Tre con comida en finca.', p: '€30–55 p. p.', how: 'tour', links: [GYG('Mekong Delta full day tour from Ho Chi Minh', 1), KLK('Mekong Delta day tour'), VIA('Mekong Delta day tour')], tip: 'Mejor un grupo pequeño (máx. 12) para pasar más tiempo en las islas.' },
    { id: 'dom7-privado', ph: ['mytho', 'mekong'], d: 'dom7', alt: 'dom7-privado', t: 'Coche privado a Mỹ Tho y Bến Tre', w: 'Conductor con vehículo para vosotros tres, a vuestro ritmo.', p: '€70–110 el coche', how: 'tour', links: [KLK('Ho Chi Minh private car Mekong Delta', 1), GYG('Mekong Delta private tour from Ho Chi Minh')], tip: 'Pedid el precio cerrado y qué incluye (barco, entradas, comida).' },
    { id: 'warmuseum', ph: ['chungtich'], d: 'sab20', alt: null, t: 'Museo de los Vestigios de la Guerra', w: 'Uno de los museos más visitados del país.', p: '~€1,5 p. p.', how: 'taquilla', links: [], tip: 'Se paga en la entrada. Confirmad el horario de Tết y reservad 1,5 h.' },
    { id: 'skydeck', ph: ['saigonriver', 'nguyenhue'], d: 'dom7', alt: null, t: 'Bitexco Skydeck', w: 'Mirador a 178 m sobre el Distrito 1.', p: '€10–12 p. p.', how: 'online', links: [SG('Saigon Skydeck (web oficial)', 'https://saigonskydeck.com/', 1), KLK('Bitexco Skydeck')], tip: 'Se evitan colas comprando en línea. Mejor al atardecer.' },
    { id: 'hoianticket', ph: ['hoian', 'chuacau'], d: 'mie10', alt: null, t: 'Entrada al casco antiguo de Hội An', w: 'Un único billete da acceso a 5 de los monumentos del casco.', p: '~€4,5 p. p. (120.000 ₫)', how: 'taquilla', links: [], tip: 'Se compra en los puestos de venta repartidos por el casco. Conservad el billete: se pide en cada visita.' },
    { id: 'farolillos', ph: ['hoaiboat', 'hoaicho'], d: 'mar9', alt: null, t: 'Barca de farolillos en el río Hoài', w: 'Paseo de 15–20 min al anochecer soltando farolillos de papel con una vela sobre el agua (thả đèn hoa đăng).', p: '€2–5 p. p. (barca ~150.000 ₫ + farolillo ~10.000 ₫)', how: 'taquilla', links: [KLK('Hoi An lantern boat ride Hoai river', 1), GYG('Hoi An lantern boat')], tip: 'Se contrata en el muelle junto al Puente Cubierto; negociad el precio de la barca antes de subir. El festival de luna llena de Hội An (día 14 lunar) cae el 19 de febrero, cuando ya estaréis en Hà Nội, pero en Tết el casco ya está lleno de farolillos.' },
    { id: 'myson', ph: ['myson'], d: 'mie10', alt: null, t: 'Santuario de Mỹ Sơn', w: 'Templos cham, Patrimonio de la Humanidad.', p: '~€6 p. p.', how: 'taquilla', links: [], tip: 'Se paga en la entrada; salid antes de las 7:00 para evitar los autobuses de excursión.' },
    { id: 'banahills', ph: ['bana'], d: 'mar9', alt: null, t: 'Bà Nà Hills y el Puente Dorado', w: 'Teleférico, Puente Dorado y jardines franceses.', p: '€30–40 p. p.', how: 'online', links: [L('Sun World (guía de compra)', 'https://sunparadiseland.com/en/SunParadiseLandDaNang/tin-tuc/guide-detailed-how-to-buy-ba-na-hills-tickets-online-latest-18146', 1), L('Klook', 'https://www.klook.com/en-US/activity/13283'), L('Booking.com', 'https://booking.com/attractions/vn/pr9of7hahjy9-sun-world-ba-na-hills-ticket.html')], tip: 'Comparad el precio oficial con el de los revendedores y comprad para entrar antes de las 9:00.' },
    { id: 'thung', ph: ['hoaiboat', 'hoian'], d: 'mie10', alt: null, t: 'Barca de cestas en Cẩm Thanh', w: 'Remar entre cocoteros de agua.', p: '€8–15 p. p.', how: 'tour', links: [KLK('Hoi An basket boat coconut jungle', 1), GYG('Hoi An basket boat')], tip: 'Mejor por la tarde, cuando el calor afloja.' },
    { id: 'cocina', ph: ['cocina'], d: 'mie10', alt: 'mie10-cocina', t: 'Clase de cocina y mercado en Hội An', w: 'Mercado, cocina en una casa de campo y comida.', p: '€20–35 p. p.', how: 'tour', links: [GYG('Hoi An cooking class market tour', 1), KLK('Hoi An cooking class'), VIA('Hoi An cooking class')], tip: 'Elegid grupos pequeños y reservad con tiempo: se llenan en Tết.' },
    { id: 'champan', ph: ['culaocham', 'cuadai'], d: 'mie10', alt: 'mie10-champan', t: 'Isla Cù Lao Chàm: snorkel', w: 'Lancha rápida, snorkel y comida de marisco.', p: '€30–45 p. p.', how: 'tour', links: [GYG('Cu Lao Cham snorkeling day trip Hoi An', 1), KLK('Cu Lao Cham snorkeling'), VIA('Cu Lao Cham island tour')], tip: 'Las salidas dependen del mar: confirmad la víspera y tened un día de reserva.' },
    { id: 'dragon', ph: ['hueriver', 'thienmu'], d: 'vie12', alt: null, t: 'Barco dragón por el río Perfume', w: '1 h de paseo con música tradicional.', p: '€7–10 p. p.', how: 'taquilla', links: [], tip: 'Se contrata en el muelle de Tòa Khâm. Acordad el precio del barco entero antes de subir.' },
    { id: 'hue-citadel', ph: ['daino'], d: 'vie12', alt: null, t: 'Ciudadela Imperial de Huế', w: 'Ciudadela (Đại Nội) de los emperadores Nguyễn.', p: 'Ciudadela ~€7 · combo con dos tumbas ~€14 p. p.', how: 'online', links: [SG('Entradas oficiales de Huế (e-ticket)', 'https://eticket.hueworldheritage.org.vn/', 1)], tip: 'Comprad el combo de ciudadela y dos tumbas (420.000 ₫): sirve también para el día 13.' },
    { id: 'hue-tumbas', ph: ['tuduc', 'khaidinh'], d: 'sab13', alt: null, t: 'Tumbas de Tự Đức y Khải Định en Huế', w: 'Las dos tumbas imperiales del sábado.', p: 'Incluidas en el combo (sueltas ~€5 cada una)', how: 'online', links: [SG('Entradas oficiales de Huế (e-ticket)', 'https://eticket.hueworldheritage.org.vn/', 1)], tip: 'Si ya tenéis el combo de la Ciudadela, no hay que comprar nada más.' },
    { id: 'puppets', ph: ['roi'], d: 'dom14', alt: null, t: 'Teatro de marionetas sobre el agua Thăng Long', w: 'Una hora de marionetas con música en directo.', p: '€8–15 p. p.', how: 'online', links: [SG('Teatro Thăng Long (web oficial)', 'https://thanglongwaterpuppet.org/', 1), L('Klook', 'https://www.klook.com/en-US/activity/35653-thang-long-water-puppet-show-ticket-hanoi/'), L('Booking.com', 'https://www.booking.com/attractions/vn/priy47gam78x-thang-long-water-puppet-show.html')], tip: 'Reservad con antelación y elegid sección: hay aforo limitado y los revendedores suelen entregar un vale que se canjea en el teatro.' },
    { id: 'comida', ph: ['huevo', 'hanoi'], d: 'dom14', alt: 'dom14-comida', t: 'Tour de comida callejera por el Old Quarter', w: 'Tres horas y 5–6 paradas con guía local.', p: '€20–35 p. p.', how: 'tour', links: [GYG('Hanoi street food tour', 1), KLK('Hanoi street food tour'), VIA('Hanoi street food tour')], tip: 'Mejor de tarde-noche; avisad de alergias al reservar.' },
    { id: 'cyclo', ph: ['hanoi', 'hoankiem'], d: 'dom14', alt: 'dom14-tranvia', t: 'Paseo en ciclo por el Old Quarter', w: '45–60 min en triciclo.', p: '€10–15 por vehículo', how: 'taquilla', links: [], tip: 'Fijad el precio, el tiempo y la ruta antes de subir.' },
    { id: 'trangan', ph: ['trangan', 'hangmua'], d: 'mie17', alt: null, t: 'Tràng An en barca y Hang Múa', w: 'Paseo remado de 2–3 h y 500 escalones hasta el mirador.', p: '~€9 + ~€4 p. p.', how: 'taquilla', links: [], tip: 'Se pagan en la taquilla de cada sitio. Id temprano y con calzado cerrado.' },
    { id: 'tamcoc', ph: ['tamcoc'], d: 'lun15', alt: 'lun15-tamcoc', t: 'Barca de Tam Cốc', w: 'Barca remada con los pies entre arrozales.', p: '~€8 p. p.', how: 'taquilla', links: [], tip: 'Se compra en el embarcadero. Evitad el mediodía.' },
    { id: 'cruise-link', ph: ['crucero', 'halong', 'sungsot'], d: 'jue18', alt: null, t: 'Crucero por la bahía de Hạ Long', w: 'Se reserva como alojamiento: elegid la categoría y el operador.', p: '€100–300 p. p.', how: 'online', links: [L('Ir a Estancia', 'reservas.html#estancia', 1)], tip: 'En Tết se llenan los mejores barcos. Preguntad por el traslado desde Ninh Bình y el regreso a Hà Nội.' },
    { id: 'etnologia', ph: ['dantoc', 'hoalo'], d: 'jue18', alt: null, t: 'Museo de Etnología y prisión de Hỏa Lò', w: 'Dos museos de entrada barata.', p: '~€1,5 + ~€4 p. p.', how: 'taquilla', links: [], tip: 'Se pagan en la taquilla.' },
    { id: 'maichau', ph: ['maichau', 'poom'], d: 'lun15', alt: 'norte-maichau-bahia', t: 'Valle de Mai Châu: aldeas y bici', w: 'Noche en el valle entre Hà Nội y Ninh Bình.', p: '€35–60 p. p.', how: 'tour', links: [GYG('Mai Chau day trip from Hanoi', 1), KLK('Mai Chau day tour'), VIA('Mai Chau day trip')], tip: 'Si ya tenéis coche, solo necesitáis la bici y la comida.' },
    { id: 'fansipan', ph: ['fansipan'], d: 'mar16', alt: 'norte-fansipan-ninh', t: 'Teleférico del Fansipan', w: 'Teleférico de ida y vuelta; comprobad si el funicular está incluido o se paga aparte.', p: '€25–35 p. p.', how: 'online', links: [L('Sun World (guía de compra)', 'https://sunparadiseland.com/SunParadiseLandSaPa/tin-tuc/where-to-buy-fansipan-cable-car-tickets-complete-booking-guide-28376', 1), L('Headout', 'https://www.headout.com/tour/30781/vietnam/sa-pa/sun-world-fansipan-legend/'), L('Traveloka', 'https://traveloka.com/en-th/activities/vietnam/product/sun-world-fansipan-legend-cable-car-in-sapa-2000908873656')], tip: 'Se compra en línea o en taquilla. Si hay niebla fuerte, la cumbre puede quedar tapada: llevad abrigo y dejad margen.' },
    { id: 'hagiang', ph: ['hagiang', 'hgroad', 'lungcu', 'duga'], d: 'mar16', alt: 'hagiang', t: 'Hà Giang Loop con easy rider (3 días)', w: 'Moto con conductor, alojamiento en homestays y permisos de la zona fronteriza.', p: '€150–250 p. p.', how: 'tour', links: [GYG('Ha Giang Loop easy rider 3 days 2 nights', 1), VIA('Ha Giang Loop motorbike 3 days'), KLK('Ha Giang Loop')], tip: 'Mirad reseñas recientes y qué incluye (alojamiento, comidas, permiso). Pedid conductor con experiencia y casco para los tres.' },
    { id: 'dayuse', ph: ['saigonriver', 'nguyenhue'], d: 'sab20', alt: null, t: 'Habitación de día en Ho Chi Minh', w: 'Maletas a salvo, ducha y siesta de 1 h antes de las 24 h de viaje (12:30 a 22:00).', p: '~€30 la habitación (~€10 p. p.)', how: 'online', links: [KLK('Ho Chi Minh day use hotel room', 1), L('Google (hoteles «day use»)', 'https://www.google.com/search?q=' + enc('day use hotel District 1 Ho Chi Minh City')), L('Booking.com', U.bk('District 1, Ho Chi Minh City', '2027-02-20', '2027-02-21', 20, 60))], tip: 'Confirmad que admiten entrada a las 12:30 y salida a las 22:00 con 3 personas; si no, reservad la noche del 20 y cancelad con tarifa flexible. Si el hotel no acepta llegada anticipada, pedid al menos consigna y ducha.' },
    { id: 'vip', ph: ['saigonriver', 'nguyenhue'], d: 'dom21', alt: 'dom21-sala', t: 'Sala VIP o ducha en SGN', w: 'Descanso y ducha antes de 24 h de viaje.', p: '€20–30 p. p.', how: 'online', links: [SG('Priority Pass', 'https://www.prioritypass.com/', 1), KLK('Tan Son Nhat airport lounge')], tip: 'Comprobad que la sala abre a la hora del vuelo (2:30).' }
  ];
  EV.push({ id: 'bahia-dia', ph: ['halong', 'crucero'], d: 'vie19', alt: 'norte-fansipan-bahia', t: 'Excursión de día por Hạ Long', w: 'Navegación con traslado desde Ninh Bình y vuelta a Hà Nội el mismo día.', p: 'Consultar precio', how: 'tour', links: [GYG('Halong Bay day cruise', 1), KLK('Ha Long Bay day cruise')], tip: 'Confirmad el puerto, duración del crucero, traslado de equipaje y regreso a Hà Nội; no hay servicio confirmado.' });
  var events = function () {
    return EV.filter(function (e) {
      if (e.id === 'fansipan') return has('norte-fansipan-bahia') || has('norte-fansipan-ninh');
      if (e.id === 'maichau') return has('norte-maichau-bahia');
      if (e.id === 'trangan') return !!swapFor('mie17');
      if (e.id === 'cruise-link') return has('norte-maichau-bahia');
      if (e.alt === '*') return true;
      if (e.alt === null) return !swapFor(e.d);
      var a = ALT_BY[e.alt];
      if (!a || !has(e.alt)) return false;
      return a.kind === 'swap' ? swapFor(e.d) === a : true;
    });
  };

  /* ---------- Totales y por día ---------- */
  var counts = function () {
    var s = stays(), l = legs(), e = events().filter(function (x) { return x.how !== 'taquilla'; }), n = 0, d = 0;
    s.forEach(function (x) { n++; if (done[x.id]) d++; });
    l.forEach(function (x) { n++; if (done[x.stuff]) d++; });
    e.forEach(function (x) { if (x.id === 'seguro') return; n++; if (done[evKey(x)]) d++; });
    n++; if (done.seguro) d++;
    return { stays: s.length, legs: l.length, events: e.length, total: n, done: d };
  };
  /* Reservas pendientes por orden de urgencia: seguro, vuelos internos, alojamientos, resto de traslados y entradas */
  var pending = function () {
    var out = [], when = function (d) { return d ? longD(d) : 'Todo el viaje'; };
    if (!done.seguro) out.push({ id: 'seguro', t: 'Contratar el seguro de viaje', s: 'Cuanto antes: la cobertura de anulación suele exigir contratarlo pocos días después de reservar.', href: 'reservas.html#seguro', tab: 'transporte' });
    var ls = legs(), isFl = function (l) { return l.opts.some(function (o) { return o.m === 'flight' || o.m === 'search'; }); };
    ls.filter(isFl).forEach(function (l) { if (!done[l.stuff]) out.push({ id: l.stuff, t: l.t, s: when(l.d) + ' · en Tết los vuelos se llenan', href: 'reservas.html#' + l.stuff, tab: 'transporte' }); });
    stays().forEach(function (x) { if (!done[x.id]) out.push({ id: x.id, t: 'Alojamiento en ' + x.c.name, s: 'Entrada el ' + longD(x.from) + ' · ' + x.nights + (x.nights > 1 ? ' noches' : ' noche'), href: 'reservas.html#' + x.id, tab: 'estancia' }); });
    ls.filter(function (l) { return !isFl(l) && l.d; }).forEach(function (l) { if (!done[l.stuff]) out.push({ id: l.stuff, t: l.t, s: when(l.d), href: 'reservas.html#' + l.stuff, tab: 'transporte' }); });
    events().forEach(function (e) { if (e.how !== 'taquilla' && e.id !== 'seguro' && !done[evKey(e)]) out.push({ id: evKey(e), t: e.t, s: when(e.d) + ' · ' + e.p, href: 'reservas.html#ev-' + e.id, tab: 'entradas' }); });
    return out;
  };
  var forDay = function (d) {
    return {
      stays: stays().filter(function (s) { return s.from === d; }),
      legs: legs().filter(function (l) { return l.d === d; }),
      events: events().filter(function (e) { return e.d === d && e.how !== 'taquilla'; })
    };
  };
  var bestLink = function (links) { for (var i = 0; i < links.length; i++) if (links[i].best) return links[i]; return links[0] || null; };
  var linkA = function (l, cls) { return '<a class="' + (cls || 'lk') + (l.best ? ' best' : '') + '" href="' + esc(l.u) + '" target="' + (/^https?:/.test(l.u) ? '_blank" rel="noopener noreferrer' : '_self') + '">' + esc(l.n) + (/^https?:/.test(l.u) ? '<span class="mi" aria-hidden="true">open_in_new</span>' : '') + '</a>'; };
  /* El seguro sale en Eventos y en Transporte: las dos tarjetas comparten la casilla «Contratado» */
  var evKey = function (e) { return e.id === 'seguro' ? 'seguro' : 'ev-' + e.id; };
  var checkH = function (id, label) { return '<label class="done"><input type="checkbox" data-done="' + esc(id) + '"' + (done[id] ? ' checked' : '') + '><span>' + (label || 'Reservado') + '</span></label>'; };

  /* Reservas de un día, en formato compacto (página de la línea de tiempo) */
  var dayHtml = function (d) {
    var x = forDay(d), rows = [];
    x.stays.forEach(function (s) {
      var t = TIERS[1], l = s.c.cruise ? null : L('Buscar ' + s.c.name, bkLink(s, t), 1);
      rows.push({ i: 'hotel', t: 'Alojamiento en ' + s.c.name, s: s.nights + (s.nights > 1 ? ' noches' : ' noche') + ' · ' + short(s.from) + ' → ' + (NAMES[ORDER[ORDER.indexOf(s.last) + 1]] || ''), l: l || L('Elegir crucero', 'reservas.html#' + s.id, 1), id: s.id, page: 'reservas.html#' + s.id });
    });
    x.legs.forEach(function (l) { var o = l.opts.filter(function (q) { return q.best; })[0] || l.opts.filter(function (q) { return q.sel; })[0] || l.opts[0], b = bestLink(o.buy) || bestLink(l.opts[l.opts.length - 1].buy); rows.push({ i: o.m === 'flight' || o.m === 'search' ? 'flight' : o.m === 'train' ? 'train' : 'local_taxi', t: l.t, s: o.n + ' · ' + o.p, l: b, id: l.stuff, page: 'reservas.html#' + l.stuff }); });
    x.events.forEach(function (e) { var b = bestLink(e.links); rows.push({ i: e.how === 'tour' ? 'tour' : 'confirmation_number', t: e.t, s: e.p, l: b, id: evKey(e), page: 'reservas.html#ev-' + e.id }); });
    if (!rows.length) return '';
    return '<ul class="bklist">' + rows.map(function (r) {
      return '<li><span class="mi bi" aria-hidden="true">' + r.i + '</span><div><b>' + esc(r.t) + '</b><small>' + esc(r.s) + '</small></div>' + (r.l ? linkA(r.l, 'btn mini') : '') + '<a class="btn mini ghost" href="' + r.page + '">Detalles</a>' + checkH(r.id, '') + '</li>';
    }).join('') + '</ul>';
  };

  /* ================= DESCARGA ================= */
  var plan = null;
  var parse = function (html) {
    var doc = new DOMParser().parseFromString(html, 'text/html'), days = {};
    doc.querySelectorAll('section.day').forEach(function (s) {
      var evs = []; s.querySelectorAll('.events > .ev').forEach(function (li) { var h = li.querySelector('h3'), p = li.querySelector('p'); evs.push({ time: li.querySelector('.time').textContent.trim(), title: h ? h.textContent.trim() : '', text: p ? p.textContent.trim() : '' }); });
      days[s.id] = { place: s.querySelector('.place').textContent.trim(), ev: evs };
    });
    return days;
  };
  var load = function () {
    if (plan) return Promise.resolve(plan);
    try { plan = parse(VN.DAYS_HTML); return Promise.resolve(plan); } catch (e) { return Promise.reject(e); }
  };
  var mins = function (t) { var p = String(t).split(':'); return (+p[0]) * 60 + (+p[1] || 0); };
  var planDay = function (d) {
    var base = plan[d], sw = swapFor(d), items = [];
    if (sw) sw.days[d].ev.forEach(function (v) { items.push({ time: v[0], title: v[1], text: v[2], alt: sw }); });
    else base.ev.forEach(function (e) { items.push({ time: e.time, title: e.title, text: e.text }); });
    addsFor(d).forEach(function (a) {
      a.days[d].ev.forEach(function (v) {
        var m = mins(v[0]), at = items.length;
        for (var k = 0; k < items.length; k++) if (mins(items[k].time) > m) { at = k; break; }
        items.splice(at, 0, { time: v[0], title: v[1], text: v[2], alt: a });
      });
    });
    return { place: sw && sw.days[d].place || base.place, items: items, sw: sw, adds: addsFor(d) };
  };
  var saveFile = function (name, mime, text) {
    var b = new Blob([text], { type: mime + ';charset=utf-8' }), a = document.createElement('a');
    a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  };
  var txt = function () {
    var o = ['VIETNAM · 5–21 DE FEBRERO DE 2027', 'Itinerario seleccionado para tres viajeros', ''];
    var ch = chosen();
    o.push(ch.length ? 'Alternativas elegidas: ' + ch.map(function (a) { return a.title; }).join('; ') + '.' : 'Plan base, sin alternativas.');
    o.push('');
    ORDER.forEach(function (d) {
      var p = planDay(d);
      o.push('— ' + longD(d).toUpperCase() + ' · ' + p.place + (p.sw ? ' (' + p.sw.title + ')' : ''));
      p.items.forEach(function (i) { o.push('  ' + i.time + '  ' + i.title + (i.alt && !p.sw ? ' [extra]' : '')); if (i.text) o.push('        ' + i.text); });
      o.push('');
    });
    o.push('ALOJAMIENTO');
    stays().forEach(function (s) { o.push('  ' + s.c.name + ': ' + s.in + ' → ' + s.out + ' (' + s.nights + (s.nights > 1 ? ' noches' : ' noche') + ')'); });
    o.push('', 'Horas locales de cada lugar. Precios y horarios son estimaciones; confirmadlos al reservar.');
    return o.join('\r\n');
  };
  var ical = function () {
    var fold = function (s) { var r = []; while (s.length > 60) { r.push(s.slice(0, 60)); s = ' ' + s.slice(60); } r.push(s); return r.join('\r\n'); };
    var ic = function (s) { return String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n'); };
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    var stamp = (function () { var t = new Date(); return t.getUTCFullYear() + pad(t.getUTCMonth() + 1) + pad(t.getUTCDate()) + 'T' + pad(t.getUTCHours()) + pad(t.getUTCMinutes()) + pad(t.getUTCSeconds()) + 'Z'; })();
    var o = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Vietnam trip//ES', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:Vietnam 5-21 febrero 2027',
      'BEGIN:VTIMEZONE', 'TZID:Asia/Ho_Chi_Minh', 'BEGIN:STANDARD', 'DTSTART:19700101T000000', 'TZOFFSETFROM:+0700', 'TZOFFSETTO:+0700', 'TZNAME:ICT', 'END:STANDARD', 'END:VTIMEZONE',
      'BEGIN:VTIMEZONE', 'TZID:Europe/Madrid', 'BEGIN:STANDARD', 'DTSTART:19701025T030000', 'TZOFFSETFROM:+0200', 'TZOFFSETTO:+0100', 'TZNAME:CET', 'RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU', 'END:STANDARD', 'BEGIN:DAYLIGHT', 'DTSTART:19700329T020000', 'TZOFFSETFROM:+0100', 'TZOFFSETTO:+0200', 'TZNAME:CEST', 'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU', 'END:DAYLIGHT', 'END:VTIMEZONE'];
    var n = 0, push = function (l) { o.push(fold(l)); };
    ORDER.forEach(function (d) {
      var p = planDay(d), it = p.items;
      it.forEach(function (e, k) {
        var tz = 'Asia/Ho_Chi_Minh', dn = dnum(d);
        if (d === 'vie5') { tz = 'Europe/Madrid'; if (mins(e.time) >= 12 * 60) dn = 4; }
        if (d === 'dom21' && k === 1) tz = 'Europe/Madrid';
        var m = mins(e.time), end = (k + 1 < it.length && mins(it[k + 1].time) > m) ? mins(it[k + 1].time) : m + 60;
        if (end - m > 240) end = m + 120;
        var day = '202702' + pad(dn), s = day + 'T' + pad(Math.floor(m / 60)) + pad(m % 60) + '00', ee = end >= 1440 ? '202702' + pad(dn + 1) + 'T' + pad(Math.floor((end - 1440) / 60)) + pad((end - 1440) % 60) + '00' : day + 'T' + pad(Math.floor(end / 60)) + pad(end % 60) + '00';
        push('BEGIN:VEVENT'); push('UID:vn-' + d + '-' + (n++) + '@vietnam-trip'); push('DTSTAMP:' + stamp);
        push('DTSTART;TZID=' + tz + ':' + s); push('DTEND;TZID=' + tz + ':' + ee);
        push('SUMMARY:' + ic(e.title)); if (e.text) push('DESCRIPTION:' + ic(e.text)); push('LOCATION:' + ic(p.place)); push('END:VEVENT');
      });
    });
    stays().forEach(function (s) {
      push('BEGIN:VEVENT'); push('UID:vn-stay-' + s.id + '@vietnam-trip'); push('DTSTAMP:' + stamp);
      push('DTSTART;VALUE=DATE:' + s.in.replace(/-/g, '')); push('DTEND;VALUE=DATE:' + s.out.replace(/-/g, ''));
      push('SUMMARY:' + ic('Alojamiento: ' + s.c.name)); push('TRANSP:TRANSPARENT'); push('END:VEVENT');
    });
    o.push('END:VCALENDAR');
    return o.join('\r\n');
  };
  /* PDF: documento HTML con el estilo de la web (se imprime desde el navegador y se guarda como PDF) */
  var absU = function (u) { try { return new URL(u, location.href).href; } catch (e) { return u; } };
  var aTag = function (l, txt) { return '<a href="' + esc(absU(l.u)) + '">' + esc(txt || l.n) + '</a>'; };
  var PDF_CSS = ':root{--ink:#12161c;--muted:#4a5361;--line:#d3d8e0;--red:#c01c17;--yellow:#ffcd00;--gold:#8a5a00;--teal:#0b6a80;--indigo:#27439a;--jade:#1f7a45;--cream:#f5f6f8}' +
    '@page{size:A4;margin:14mm 13mm}*{box-sizing:border-box}html{-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
    'body{margin:0;font:10.5pt/1.45 Inter,system-ui,"Segoe UI",sans-serif;color:var(--ink);background:#fff}a{color:var(--indigo);text-decoration:underline;text-underline-offset:2px;overflow-wrap:anywhere}' +
    '.bar{position:sticky;top:0;background:var(--cream);border-bottom:1px solid var(--line);padding:10px 16px;display:flex;gap:12px;align-items:center;font-size:10pt}.bar button{font:inherit;font-weight:700;background:var(--red);color:#fff;border:0;border-radius:8px;padding:8px 14px;cursor:pointer}' +
    '.hero{background:linear-gradient(#dbe7f5,#f5f6f8);padding:22px 20px 16px;border-bottom:5px solid var(--red);box-shadow:0 3px 0 var(--yellow);margin-bottom:16px}' +
    '.eye{margin:0 0 4px;font-size:8.5pt;font-weight:700;letter-spacing:.2em;text-transform:uppercase;color:var(--red)}h1{margin:0 0 6px;font-size:25pt;font-weight:900;line-height:1.05}.hero p{margin:2px 0;color:var(--muted)}' +
    '.day{border:1px solid var(--line);border-left:5px solid var(--indigo);border-radius:10px;margin:0 0 12px;padding:10px 14px 8px;break-inside:auto}' +
    '.day>header{display:flex;align-items:baseline;gap:10px;margin-bottom:6px;break-after:avoid}.dn{background:var(--indigo);color:#fff;font-weight:800;border-radius:7px;padding:1px 9px;font-size:12pt}.day h2{margin:0;font-size:12.5pt;font-weight:800}.day h2::first-letter{text-transform:uppercase}.day h2 small{display:block;font-size:9.5pt;font-weight:500;color:var(--muted);text-transform:none}' +
    '.ev{list-style:none;margin:0;padding:0}.ev li{display:grid;grid-template-columns:48px 1fr;gap:8px;padding:3px 0;border-top:1px dashed var(--line);break-inside:avoid}.ev li:first-child{border-top:0}.t{font-weight:700;font-variant-numeric:tabular-nums;color:var(--red)}.ev h3{margin:0;font-size:10.5pt;font-weight:700}.ev p{margin:0;color:var(--muted);font-size:9.5pt}.ev h3 a.bl{color:var(--indigo)}.ev h3 a.ml{color:var(--ink);text-decoration-style:dotted;text-decoration-color:var(--muted)}.x{font-size:7.5pt;font-weight:700;border:1px solid var(--gold);color:var(--gold);border-radius:9px;padding:0 6px;margin-left:6px;vertical-align:1px}' +
    '.bk{margin-top:7px;padding:7px 10px;background:var(--cream);border-radius:8px;break-inside:avoid}.bk h4{margin:0 0 3px;font-size:8.5pt;letter-spacing:.14em;text-transform:uppercase;color:var(--teal)}.bk ul{margin:0;padding-left:16px}.bk li{margin:1px 0;font-size:9.5pt}.bk b a{font-weight:700}.bk small{color:var(--muted)}' +
    '.st{border:1px solid var(--line);border-radius:10px;padding:10px 14px;margin:14px 0;break-inside:avoid}.st h2{margin:0 0 4px;font-size:12.5pt}.st li{margin:2px 0}.fn{font-size:8.5pt;color:var(--muted);margin:14px 0 0}' +
    '@media print{.bar{display:none}.hero{margin-top:0}}@media screen{body{max-width:900px;margin:0 auto}.day,.st{margin-left:12px;margin-right:12px}}';
  /* Enlace de cada actividad: reserva (si la hay) o búsqueda en el mapa */
  var norm = function (t) { return String(t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd'); };
  var ITEM_RULES = [
    [/^Vuelo /, 'leg', ''], [/Aterrizaje/, 'leg', 'aeropuerto sgn'], [/Llegada a (Đà Nẵng|Hà Nội)|Traslado a Hội An/, 'leg', 'aeropuerto de'], [/Llegada a Huế/, 'stay', ''],
    [/Salida de Hội An|Paso de Hải Vân/, 'leg', 'hue'], [/Salida de Đà Nẵng/, 'leg', 'hoi an'], [/Salida hacia Ninh Bình/, 'leg', 'ninh binh'], [/^Bus cama/, 'leg', 'ninh binh'], [/Salida hacia Hạ Long/, 'leg', 'ha long'],
    [/Regreso a Hà Nội/, 'leg', 'hanoi', 1], [/Salida de Hà Nội hacia Sa Pa|Almuerzo y check-in en Sa Pa/, 'leg', 'sa pa', 1],
    [/Cena y traslado al aeropuerto/, 'leg', 'hotel'], [/^Check-in/, 'stay', ''], [/Embarque en el crucero|a bordo/, 'stay', ''],
    [/Củ Chi|río Tiền/, 'ev', 'cu chi'], [/Atardecer en el río Hoài/, 'ev', 'farolillos'], [/Clase de cocina/, 'ev', 'cocina'], [/Ciudadela|Tumba de (Khải Định|Tự Đức)/, 'ev', 'ciudadela'],
    [/Marionetas/, 'ev', 'marionetas'], [/Fansipan/, 'ev', 'fansipan']
  ];
  var NOMAP = /^(Almuerzo|Cena|Desayuno|Brunch|Salida|Regreso|Vuelo|Traslado|Llegada|Check-in|Recoger|Copas|Primer paseo|Embarque|Pesca|Tai chi|Atardecer y cena)/;
  var itemLink = function (d, i, place) {
    var t = i.title, hit = null;
    if (/^Casco antiguo de Hội An/.test(t)) return { u: 'https://maps.app.goo.gl/gfGg74jPh6HUuYcc7' };
    ITEM_RULES.some(function (r) {
      if (!r[0].test(t)) return false;
      var q = r[2];
      if (r[1] === 'leg') {
        var lg = legs().filter(function (l) { return l.d === d || (r[3] && l.d && ORDER.indexOf(l.d) === ORDER.indexOf(d)); });
        var m = lg.filter(function (l) { return r[2] === '' ? norm(l.t).indexOf(norm(t.replace(/^Vuelo /, ''))) >= 0 || norm(t).indexOf(norm(l.t.replace(/^Vuelo /, ''))) >= 0 : norm(l.t).indexOf(q) >= 0; })[0];
        if (m) { var o = m.opts.filter(function (z) { return z.best; })[0] || m.opts.filter(function (z) { return z.sel; })[0] || m.opts[0]; hit = bestLink(o.buy) || bestLink(m.opts[m.opts.length - 1].buy); }
      } else if (r[1] === 'stay') {
        var s = stays().filter(function (z) { return ORDER.indexOf(z.from) <= ORDER.indexOf(d) && ORDER.indexOf(d) <= ORDER.indexOf(z.last) + 1; }).pop();
        if (s) hit = s.c.cruise ? L('', 'reservas.html#' + s.id) : L('', bkLink(s, TIERS[1]));
      } else {
        var e = events().filter(function (z) { return z.d === d && norm(z.t + ' ' + z.id).indexOf(q) >= 0; })[0] || events().filter(function (z) { return z.d === d && z.links.length; })[0];
        if (r[2] === 'cu chi' || r[2] === 'ciudadela') e = events().filter(function (z) { return z.d === d && z.links.length && (r[2] === 'cu chi' ? /Củ Chi|Mekong/.test(z.t) : /Huế/.test(z.t)); })[0];
        if (r[2] === 'farolillos') e = events().filter(function (z) { return z.d === d && z.id === 'farolillos'; })[0];
        if (r[2] === 'marionetas') e = events().filter(function (z) { return z.d === d && z.id === 'puppets'; })[0];
        if (r[2] === 'cocina') e = events().filter(function (z) { return z.d === d && z.id === 'cocina'; })[0];
        if (r[2] === 'fansipan') e = events().filter(function (z) { return z.d === d && z.id === 'fansipan'; })[0];
        if (e && e.links.length) hit = bestLink(e.links);
      }
      return !!hit;
    });
    if (hit) return { u: absU(hit.u), book: 1 };
    if (NOMAP.test(t)) return null;
    return { u: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(t.replace(/\s*\(.*?\)/g, '') + ', ' + place.replace(/\s*\(.*?\)/g, '') + ', Vietnam') };
  };
  var cfPdf = function (id) { return done[id] && okUrl(conf[id] || '') ? ' <small>· <a href="' + esc(conf[id]) + '">✓ reserva confirmada</a></small>' : ''; };
  var bookingRows = function (d) {
    var x = forDay(d), rows = [];
    x.stays.forEach(function (s) {
      var l = s.c.cruise ? L('Elegir crucero', 'reservas.html#' + s.id) : L('Buscar ' + s.c.name, bkLink(s, TIERS[1]));
      rows.push('<li><b>' + aTag(l, 'Alojamiento en ' + s.c.name) + '</b> <small>· ' + s.nights + (s.nights > 1 ? ' noches' : ' noche') + ' (' + s.in + ' → ' + s.out + ')</small>' + cfPdf(s.id) + '</li>');
    });
    x.legs.forEach(function (l) {
      var o = l.opts.filter(function (q) { return q.best; })[0] || l.opts.filter(function (q) { return q.sel; })[0] || l.opts[0], b = bestLink(o.buy) || bestLink(l.opts[l.opts.length - 1].buy);
      rows.push('<li><b>' + (b ? aTag(b, l.t) : esc(l.t)) + '</b> <small>· ' + esc(o.n) + ' · ' + esc(o.p) + '</small>' + cfPdf(l.stuff) + '</li>');
    });
    x.events.forEach(function (e) {
      var b = bestLink(e.links), more = e.links.filter(function (q) { return q !== b; });
      rows.push('<li><b>' + (b ? aTag(b, e.t) : esc(e.t)) + '</b> <small>· ' + esc(e.p) + (more.length ? ' · también: ' : '') + '</small>' + more.map(function (q) { return aTag(q); }).join(', ') + cfPdf(evKey(e)) + '</li>');
    });
    return rows;
  };
  var pdfHtml = function () {
    var ch = chosen(), days = ORDER.map(function (d) {
      var p = planDay(d), bk = bookingRows(d);
      return '<section class="day"><header><span class="dn">' + dnum(d) + '</span><h2>' + esc(longD(d)) + '<small>' + esc(p.place) + (p.sw ? ' · ' + esc(p.sw.title) : '') + '</small></h2></header><ul class="ev">' +
        p.items.map(function (i) { var k = itemLink(d, i, p.place), tt = k ? '<a class="' + (k.book ? 'bl' : 'ml') + '" href="' + esc(k.u) + '">' + esc(i.title) + '</a>' : esc(i.title); return '<li><span class="t">' + esc(i.time) + '</span><div><h3>' + tt + (i.alt && !p.sw ? '<span class="x">extra</span>' : '') + '</h3>' + (i.text ? '<p>' + esc(i.text) + '</p>' : '') + '</div></li>'; }).join('') + '</ul>' +
        (bk.length ? '<div class="bk"><h4>Reservas y enlaces</h4><ul>' + bk.join('') + '</ul></div>' : '') + '</section>';
    }).join('');
    var st = stays().map(function (s) { var l = s.c.cruise ? L('', 'reservas.html#' + s.id) : L('', bkLink(s, TIERS[1])); return '<li><a href="' + esc(absU(l.u)) + '">' + esc(s.c.name) + '</a>: ' + s.in + ' → ' + s.out + ' (' + s.nights + (s.nights > 1 ? ' noches' : ' noche') + ')</li>'; }).join('');
    return '<!doctype html><html lang="es"><head><meta charset="utf-8"><base href="' + esc(location.href) + '"><title>Vietnam 5–21 febrero 2027</title><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap"><style>' + PDF_CSS + '</style></head><body>' +
      '<div class="bar"><button type="button" onclick="window.print()">Guardar como PDF / imprimir</button><span>En el diálogo de impresión elegid «Guardar como PDF». Azul: enlace de reserva · punteado: lugar en el mapa.</span></div>' +
      '<div class="hero"><p class="eye">Vietnam · Tết 2027</p><h1>5–21 de febrero de 2027</h1><p>Itinerario seleccionado para tres viajeros, con horas, actividades y enlaces de reserva.</p><p>' + (ch.length ? 'Alternativas elegidas: ' + esc(ch.map(function (a) { return a.title; }).join('; ')) + '.' : 'Plan base, sin alternativas.') + '</p></div>' +
      days + '<section class="st"><h2>Alojamiento</h2><ul>' + st + '</ul></section><p class="fn">Horas locales de cada lugar. Precios y horarios son estimaciones; confirmadlos al reservar. Los enlaces son de búsqueda o de la web de cada proveedor, sin comisiones.</p></body></html>';
  };
  var printPdf = function (win) {
    var html = pdfHtml(), go = function (w) { var ready = w.document.fonts && w.document.fonts.ready ? Promise.race([w.document.fonts.ready, new Promise(function (r) { setTimeout(r, 2500); })]) : Promise.resolve(); ready.then(function () { w.focus(); w.print(); }); };
    if (win && !win.closed) { win.document.open(); win.document.write(html); win.document.close(); win.addEventListener('load', function () { go(win); }); setTimeout(function () { if (!win.closed && win.document.readyState === 'complete' && !win.__p) { win.__p = 1; go(win); } }, 1200); return; }
    var f = document.createElement('iframe'); f.style.cssText = 'position:fixed;width:0;height:0;border:0;right:0;bottom:0'; document.body.appendChild(f);
    f.contentDocument.open(); f.contentDocument.write(html); f.contentDocument.close();
    setTimeout(function () { go(f.contentWindow); setTimeout(function () { f.remove(); }, 60000); }, 600);
  };
  /* DOCX: documento de Word generado en el navegador (ZIP sin compresión + WordprocessingML), sin librerías */
  var crcT = null;
  var crc32 = function (b) {
    if (!crcT) { crcT = []; for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; crcT[n] = c >>> 0; } }
    var r = 0xFFFFFFFF; for (var i = 0; i < b.length; i++) r = crcT[(r ^ b[i]) & 255] ^ (r >>> 8);
    return (r ^ 0xFFFFFFFF) >>> 0;
  };
  var zipStore = function (files) {
    var enc = new TextEncoder(), parts = [], cd = [], off = 0;
    var u16 = function (v) { return [v & 255, (v >>> 8) & 255]; }, u32 = function (v) { return [v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255]; };
    files.forEach(function (f) {
      var nm = enc.encode(f[0]), data = enc.encode(f[1]), crc = crc32(data);
      var common = [].concat(u16(20), u16(0x0800), u16(0), u16(0), u16(0x21), u32(crc), u32(data.length), u32(data.length), u16(nm.length), u16(0));
      parts.push(new Uint8Array([0x50, 0x4B, 3, 4].concat(common)), nm, data);
      cd.push(new Uint8Array([0x50, 0x4B, 1, 2, 20, 0].concat(common, u16(0), u16(0), u16(0), u32(0), u32(off))), nm);
      off += 30 + nm.length + data.length;
    });
    var cdLen = cd.reduce(function (a, x) { return a + x.length; }, 0);
    var end = new Uint8Array([0x50, 0x4B, 5, 6, 0, 0, 0, 0].concat(u16(files.length), u16(files.length), u32(cdLen), u32(off), u16(0)));
    return new Blob(parts.concat(cd, [end]), { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
  };
  var docx = function () {
    var rels = [], X = function (t) { return String(t == null ? '' : t).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
    var run = function (t, o) {
      o = o || {};
      return '<w:r><w:rPr>' + (o.link ? '<w:rStyle w:val="Hyperlink"/>' : '') + (o.b ? '<w:b/>' : '') + (o.i ? '<w:i/>' : '') + (o.color ? '<w:color w:val="' + o.color + '"/>' : '') + (o.sz ? '<w:sz w:val="' + o.sz + '"/>' : '') + '</w:rPr><w:t xml:space="preserve">' + X(t) + '</w:t></w:r>';
    };
    var link = function (t, u) { rels.push(absU(u)); return '<w:hyperlink r:id="rId' + (rels.length + 10) + '">' + run(t, { link: 1 }) + '</w:hyperlink>'; };
    var para = function (inner, o) {
      o = o || {};
      return '<w:p><w:pPr>' + (o.style ? '<w:pStyle w:val="' + o.style + '"/>' : '') + (o.keep ? '<w:keepNext/>' : '') + (o.after != null ? '<w:spacing w:after="' + o.after + '"/>' : '') + (o.ind ? '<w:ind w:left="' + o.ind + '"/>' : '') + '</w:pPr>' + inner + '</w:p>';
    };
    var body = [];
    body.push(para(run('Vietnam · 5–21 de febrero de 2027'), { style: 'Title' }));
    body.push(para(run('Itinerario seleccionado para tres viajeros, con horas, actividades y enlaces de reserva.', { i: 1 })));
    var ch = chosen();
    body.push(para(run(ch.length ? 'Alternativas elegidas: ' + ch.map(function (a) { return a.title; }).join('; ') + '.' : 'Plan base, sin alternativas.')));
    ORDER.forEach(function (d) {
      var p = planDay(d), bk = [], x = forDay(d);
      body.push(para(run(longD(d).replace(/^./, function (c) { return c.toUpperCase(); }) + ' · ' + p.place + (p.sw ? ' (' + p.sw.title + ')' : '')), { style: 'Heading1', keep: 1 }));
      p.items.forEach(function (i) {
        body.push(para(run(i.time + '  ', { b: 1, color: '27439A' }) + run(i.title, { b: 1 }) + (i.alt && !p.sw ? run('  (extra)', { i: 1, color: '8A5A00' }) : ''), { keep: !!i.text, after: i.text ? 20 : 80 }));
        if (i.text) body.push(para(run(i.text), { ind: 720, after: 80 }));
      });
      x.stays.forEach(function (st) {
        var l = st.c.cruise ? L('', 'reservas.html#' + st.id) : L('', bkLink(st, TIERS[1]));
        bk.push(link('Alojamiento en ' + st.c.name, l.u) + run(' · ' + st.nights + (st.nights > 1 ? ' noches' : ' noche') + ' (' + st.in + ' → ' + st.out + ')'));
      });
      x.legs.forEach(function (l) {
        var o = l.opts.filter(function (q) { return q.best; })[0] || l.opts.filter(function (q) { return q.sel; })[0] || l.opts[0], b = bestLink(o.buy) || bestLink(l.opts[l.opts.length - 1].buy);
        bk.push((b ? link(l.t, b.u) : run(l.t, { b: 1 })) + run(' · ' + o.n + ' · ' + o.p));
      });
      x.events.forEach(function (e) {
        var b = bestLink(e.links);
        bk.push((b ? link(e.t, b.u) : run(e.t, { b: 1 })) + run(' · ' + e.p));
      });
      if (bk.length) {
        body.push(para(run('Reservas y enlaces', { b: 1, color: '4A5361' }), { keep: 1, after: 40 }));
        bk.forEach(function (r) { body.push(para(run('•  ') + r, { ind: 360, after: 40 })); });
      }
    });
    body.push(para(run('Alojamiento'), { style: 'Heading1', keep: 1 }));
    stays().forEach(function (st) {
      var l = st.c.cruise ? L('', 'reservas.html#' + st.id) : L('', bkLink(st, TIERS[1]));
      body.push(para(run('•  ') + link(st.c.name, l.u) + run(': ' + st.in + ' → ' + st.out + ' (' + st.nights + (st.nights > 1 ? ' noches' : ' noche') + ')'), { ind: 360, after: 40 }));
    });
    body.push(para(run('Horas locales de cada lugar. Precios y horarios son estimaciones; confirmadlos al reservar. Los enlaces son de búsqueda o de la web de cada proveedor, sin comisiones.', { i: 1, sz: 18, color: '4A5361' })));
    var NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
    var HD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
    var doc = HD + '<w:document ' + NS + '><w:body>' + body.join('') + '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="567" w:footer="567" w:gutter="0"/></w:sectPr></w:body></w:document>';
    var styles = HD + '<w:styles ' + NS + '><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/><w:sz w:val="21"/><w:lang w:val="es-ES"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="264" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>' +
      '<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>' +
      '<w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:basedOn w:val="Normal"/><w:rPr><w:b/><w:color w:val="C01C17"/><w:sz w:val="44"/></w:rPr></w:style>' +
      '<w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:pPr><w:keepNext/><w:pBdr><w:bottom w:val="single" w:sz="8" w:space="2" w:color="FFCD00"/></w:pBdr><w:spacing w:before="360" w:after="120"/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:color w:val="12161C"/><w:sz w:val="30"/></w:rPr></w:style>' +
      '<w:style w:type="character" w:styleId="Hyperlink"><w:name w:val="Hyperlink"/><w:rPr><w:color w:val="27439A"/><w:u w:val="single"/></w:rPr></w:style></w:styles>';
    var docRels = HD + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>' +
      rels.map(function (u, k) { return '<Relationship Id="rId' + (k + 11) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="' + X(u).replace(/"/g, '&quot;') + '" TargetMode="External"/>'; }).join('') + '</Relationships>';
    return zipStore([
      ['[Content_Types].xml', HD + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>'],
      ['_rels/.rels', HD + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'],
      ['word/document.xml', doc], ['word/styles.xml', styles], ['word/_rels/document.xml.rels', docRels]
    ]);
  };
  var saveBlob = function (name, blob) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  };
  var download = function (fmt, win) {
    return load().then(function () {
      if (fmt === 'pdf') printPdf(win);
      else if (fmt === 'docx') saveBlob('vietnam-itinerario.docx', docx());
      else if (fmt === 'ics') saveFile('vietnam-itinerario.ics', 'text/calendar', ical());
      else saveFile('vietnam-itinerario.txt', 'text/plain', txt());
    });
  };
  /* Botón con menú de formatos; se monta en el elemento dado */
  var mountDownload = function (el, cls) {
    var ic = cls === 'ic';
    el.innerHTML = '<details class="dl ' + (ic ? 'dlic' : '') + '"><summary class="' + (ic ? 'ibtn theme-btn' : 'btn') + '" title="Descargar el itinerario seleccionado" aria-label="Descargar el itinerario seleccionado"><span class="mi" aria-hidden="true">download</span>' + (ic ? '' : '<span class="dlt">Descargar itinerario</span>') + '</summary><div class="dlm" role="menu"><button type="button" role="menuitem" data-fmt="pdf"><span class="mi" aria-hidden="true">picture_as_pdf</span><b>PDF</b><small>Con el estilo de la web y enlaces de reserva</small></button><button type="button" role="menuitem" data-fmt="docx"><span class="mi" aria-hidden="true">article</span><b>Word (.docx)</b><small>Editable, con horas y enlaces de reserva</small></button><button type="button" role="menuitem" data-fmt="txt"><span class="mi" aria-hidden="true">description</span><b>Texto (.txt)</b><small>Día a día, para leer o imprimir</small></button><button type="button" role="menuitem" data-fmt="ics"><span class="mi" aria-hidden="true">calendar_month</span><b>Calendario (.ics)</b><small>Para Google, Apple u Outlook</small></button></div></details>';
    var dt = el.querySelector('details');
    dt.addEventListener('click', function (e) {
      var b = e.target.closest('[data-fmt]'); if (!b) return;
      b.disabled = true;
      var win = b.dataset.fmt === 'pdf' ? window.open('', '_blank') : null;
      download(b.dataset.fmt, win).catch(function () { alert('No se ha podido preparar la descarga. Si abrís el archivo desde el disco, servid la carpeta o usad la web publicada.'); }).then(function () { b.disabled = false; dt.open = false; });
    });
    document.addEventListener('click', function (e) { if (!dt.contains(e.target)) dt.open = false; });
  };

  /* ================= RESERVAS (reservas.html) ================= */
  var mIcon = { flight: 'flight', search: 'travel_explore', train: 'train', bus: 'directions_bus', taxi: 'local_taxi', car: 'directions_car', walk: 'directions_walk' };
  var $ = function (id) { return document.getElementById(id); };
  var onChange = null;
  var summary = function () { if (onChange) onChange(); };
  var bind = function (root) {
    root.addEventListener('change', function (e) {
      var f = e.target.closest('[data-conf]');
      if (f) {
        var v = f.value.trim(); f.classList.toggle('bad', !!v && !okUrl(v));
        if (!v) delete conf[f.dataset.conf]; else if (okUrl(v)) conf[f.dataset.conf] = v; else return;
        saveConf(); f.parentNode.querySelector('.cl').innerHTML = confLink(f.dataset.conf); return;
      }
      var i = e.target.closest('[data-done]'); if (!i) return;
      toggle(i.dataset.done, i.checked); var c = i.closest('.card, li'); if (c) c.classList.toggle('isdone', i.checked); summary();
    });
    window.addEventListener('storage', function (e) { if (e.key === SK || e.key === BK || e.key === CK) location.reload(); });
  };

  /* Fotos de cada ficha: data-ph lleva las claves de assets/img y data-pt el título; addPhotos pone el carrusel de
     assets/js/gallery.js a la izquierda del texto (las opciones y categorías, debajo a todo el ancho) */
  var phA = function (ph, t) { return ph && ph.length ? ' data-ph="' + esc(ph.join(',')) + '" data-pt="' + esc(t) + '"' : ''; };
  var addPhotos = function (root) {
    if (!window.VNG || !root) return;
    root.querySelectorAll('[data-ph]').forEach(function (c) {
      var ps = VNG.mix(c.getAttribute('data-ph').split(',')); c.removeAttribute('data-ph');
      if (!ps.length) return;
      var m = document.createElement('div'), body = document.createElement('div'), wide = [];
      m.className = 'cph'; m.appendChild(VNG.carousel({ title: c.getAttribute('data-pt'), list: ps }));
      body.className = 'cbody';
      [].slice.call(c.childNodes).forEach(function (n) { if (n.nodeType === 1 && n.matches('.tiers, .opts')) wide.push(n); else body.appendChild(n); });
      c.appendChild(m); c.appendChild(body); wide.forEach(function (n) { c.appendChild(n); });
      c.classList.add('hasph');
    });
  };
  var grp = function (ic, t, sub, z) { return '<div class="grp" style="--z: var(' + (z || '--teal') + ')"><span class="gi" aria-hidden="true"><span class="mi">' + ic + '</span></span><div><b>' + esc(t) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</div></div>'; };
  var pageStay = function (root) {
    var ss = stays();
    root.innerHTML = '<div class="best"><span class="mi" aria-hidden="true">verified</span><div><b>Mejor sitio para reservar</b><p>Booking.com: la mayoría de las tarifas se cancelan gratis hasta unos días antes y se paga en el alojamiento, así que podéis reservar ya y ajustar después. Probad la misma búsqueda en Google Hoteles y comparad el precio final con impuestos. En Tết las habitaciones buenas se agotan.</p></div></div>' +
      '<p class="note">Los precios son por <b>habitación para tres personas</b> y noche, con impuestos. «P. p.» es por persona y refleja el coste típico de la categoría.</p>' +
      grp('bed', 'Noche a noche', ss.length + (ss.length === 1 ? ' alojamiento' : ' alojamientos') + ' según vuestro itinerario', '--teal') + ss.map(function (s) {
        var c = s.c, T = c.cruise ? TIERS_CRUISE : (c.home ? TIERS_HOME : TIERS), base = c.cruise ? c.base * 1.3 / 3 : c.base * 1.3 / 3 * s.nights;
        var tiers = T.map(function (t) {
          var pp = c.cruise ? t.typ : t.typ / 3, tot = c.cruise ? pp : pp * s.nights, dl = tot - base;
          var price = c.cruise ? '€' + t.pp[0] + '–' + t.pp[1] + ' p. p.' : (t.max > 9000 ? 'Desde ' + eur(t.min) : (t.min ? eur(t.min) + '–' + eur(t.max) : 'Hasta ' + eur(t.max))) + ' / noche';
          var links = c.cruise ? [L('Operadores en BestPrice', 'https://www.bestpricetravel.com/halong-bay-cruises/cruise-tours', t.k === 'mid'), L('Bhaya (eco)', 'https://bhayacruises.com/'), L('Halong Bay Tours', 'https://www.halongbaytours.com/')] : [L('Booking.com', bkLink(s, t), 1), L('Google Hoteles', U.ggh(c.ss, s.in, s.out))];
          return '<div class="tier' + (t.k === 'mid' ? ' base' : '') + '"><div class="th"><b>' + t.n + '</b>' + (t.k === 'mid' ? '<span class="pill">Plan base</span>' : '') + '</div><p class="price">' + price + '</p><p class="d">' + t.d + '</p><p class="pp">~' + eur(tot) + ' p. p. ' + (c.cruise ? 'la noche' : 'en ' + s.nights + (s.nights > 1 ? ' noches' : ' noche')) + ' <span class="' + (dl > 1 ? 'up' : dl < -1 ? 'down' : '') + '">(' + (dl >= 0 ? '+' : '−') + eur(Math.abs(dl)) + ' frente al presupuesto)</span></p><div class="lks">' + links.map(function (l) { return linkA(l, 'btn mini' + (l.best ? ' primary' : '')); }).join('') + '</div></div>';
        }).join('');
        var nb = s.nights + (s.nights > 1 ? ' noches' : ' noche');
        return '<section class="card' + (done[s.id] ? ' isdone' : '') + '" id="' + s.id + '"' + phA(c.ph, c.name) + ' style="--z: var(' + c.c + ')"><header class="ch"><div><h2>' + esc(c.name) + '</h2><p class="meta"><span class="mi" aria-hidden="true">calendar_month</span>Entrada <b>' + longD(s.from) + '</b> · salida <b>' + dnum(ORDER[ORDER.indexOf(s.last) + 1]) + ' de febrero</b> · ' + nb + '</p></div>' + checkH(s.id) + '</header>' +
          (s.alt ? '<p class="pillrow"><span class="pill ok">Por «' + esc(s.alt.title) + '»</span></p>' : '') +
          (s.first ? '<p class="warn"><span class="mi" aria-hidden="true">schedule</span>Reservad desde la noche del 5: aterrizáis a la 1:10 del sábado y así entráis directamente a la habitación.</p>' : '') +
          '<p class="note">' + esc(c.tip) + (c.cruise ? ' El presupuesto base cuenta ~€87 p. p. por la noche en cabina; los precios habituales de mercado son más altos.' : '') + '</p>' + (c.picks ? '<p class="note"><b>Sugerencias:</b> ' + c.picks.map(function (h) { return linkA(L(h[0], U.bk(h[0] + ', Sa Pa, Vietnam', s.in, s.out, 0, 9999))) + ' (' + esc(h[1]) + ')'; }).join(' · ') + '. Precios orientativos de verano de 2026 en tiket.com; confirmad calefacción y tarifa de Tết antes de reservar.</p>' : '') + '<div class="tiers t' + T.length + '">' + tiers + '</div></section>';
      }).join('');
    addPhotos(root); summary(); bind(root); addConf(root);
  };


  /* Seguro de viaje: tres niveles, con enlaces a la web de cada aseguradora (sin cotizar; los precios son orientativos) */
  var INS = [
    { k: 'esencial', n: 'Esencial', p: '~€20–45 p. p.', d: 'Solo asistencia médica en el extranjero, repatriación y accidentes. Sin cancelación ni equipaje amplio.',
      pts: ['Gastos médicos de al menos 100.000 €', 'Repatriación sanitaria', 'Urgencias, hospitalización y medicinas'],
      links: [L('IATI Seguros', 'https://www.iatiseguros.com/'), L('Intermundial', 'https://www.intermundial.es/')] },
    { k: 'completo', n: 'Completo', p: '~€55–110 p. p.', d: 'Asistencia médica alta, equipaje, retrasos y cancelación por causas justificadas (enfermedad, accidente, etc.). La opción equilibrada.', best: true,
      pts: ['Gastos médicos de 150.000 € o más', 'Anulación por causas cubiertas, hasta ~€1.500–3.000 p. p.', 'Equipaje, demoras y pérdida de conexiones'],
      links: [L('IATI Seguros', 'https://www.iatiseguros.com/', 1), L('Heymondo', 'https://www.heymondo.es/'), L('Mapfre', 'https://www.mapfre.es/particulares/seguros-viaje/')] },
    { k: 'premium', n: 'Premium', p: '~€110–200 p. p.', d: 'Como el completo, con mayor límite de anulación y más motivos cubiertos. Merece la pena si no queréis perder lo ya pagado por ninguna razón razonable.',
      pts: ['Gastos médicos muy altos (cientos de miles de euros o más)', 'Anulación con límites altos y motivos ampliados', 'Deportes de aventura y más equipaje'],
      links: [L('IATI Anulación Premium', 'https://www.iatiseguros.com/seguros-viaje/38897/iati-anulacion-premium/', 1), L('Allianz', 'https://www.allianz-assistance.es/'), L('Heymondo', 'https://www.heymondo.es/')] }
  ];
  var insHtml = function () {
    var warn = [];
    if (has('hagiang')) warn.push('<b>Hà Giang Loop en moto:</b> muchas pólizas excluyen la moto sin carnet adecuado, o el uso de motos de más de 125 cc. Comprobad la letra pequeña o escoged un conductor local.');
    if (has('norte-fansipan-bahia') || has('norte-fansipan-ninh')) warn.push('<b>Fansipan y trekking:</b> subir por sendero o a más de 3.000 m puede contar como deporte de aventura; confirmadlo en la póliza.');
    return '<section class="card' + (done.seguro ? ' isdone' : '') + '" id="seguro" style="--z: var(--red)"><header class="ch"><div><h2>Seguro de viaje</h2><p class="meta"><span class="mi" aria-hidden="true">health_and_safety</span>Para los tres, <b>5–21 de febrero</b> (17 días) · contratadlo antes de salir</p></div>' + checkH('seguro', 'Contratado') + '</header>' +
      '<p class="warn"><span class="mi" aria-hidden="true">schedule</span><span><b>Cuanto antes mejor:</b> los vuelos ya están comprados. Muchas aseguradoras dan la cobertura de cancelación completa si contratáis en las 24 h posteriores a la reserva o en pocos días; pasado ese plazo suele haber carencia (por ejemplo, 7 días). Mirad el plazo exacto de cada póliza antes de pagar.</span></p>' +
      '<p class="note">En Vietnam no sirve la tarjeta sanitaria europea: la sanidad privada es cara y la evacuación aún más, así que la asistencia médica es lo que más importa. Los precios son estimaciones para 17 días y no están en el presupuesto base.</p>' +
      warn.map(function (w) { return '<p class="warn"><span class="mi" aria-hidden="true">warning</span><span>' + w + '</span></p>'; }).join('') +
      '<div class="tiers t3">' + INS.map(function (t) {
        return '<div class="tier' + (t.best ? ' base' : '') + '"><div class="th"><b>' + t.n + '</b>' + (t.best ? '<span class="pill">Recomendado</span>' : '') + '</div><p class="price">' + t.p + '</p><p class="d">' + t.d + '</p><ul class="pts">' + t.pts.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul><div class="lks">' + t.links.map(function (l, i) { return linkA(l, 'btn mini' + (i === 0 ? ' primary' : '')); }).join('') + '</div></div>';
      }).join('') + '</div></section>';
  };

  var pageTransport = function (root) {
    var ls = legs();
    root.innerHTML = '<div class="best"><span class="mi" aria-hidden="true">verified</span><div><b>Mejor sitio para comprar</b><p><b>Vuelos:</b> comparad en Google Flights o Skyscanner y comprad en la web de la aerolínea. <b>Tren:</b> la web oficial de Vietnam Railways o un agente autorizado como Vexere (más fácil con tarjeta extranjera). <b>Autobús y traslados:</b> 12Go o Klook. <b>Ciudad:</b> Grab. <b>Seguro:</b> contratadlo ya, antes de nada más (ver abajo).</p></div></div>' + grp('health_and_safety', 'Antes de salir', 'Seguro de viaje', '--red') + insHtml() + grp('route', 'Traslados, día a día', ls.length + ' trayectos con dos o tres formas de hacerlos', '--indigo') +
      ls.map(function (l) {
        return '<section class="card' + (done[l.stuff] ? ' isdone' : '') + '" id="' + l.stuff + '"' + phA(l.ph, l.t) + ' style="--z: var(' + (l.d ? '--teal' : '--muted') + ')"><header class="ch"><div><h2>' + esc(l.t) + '</h2><p class="meta"><span class="mi" aria-hidden="true">calendar_month</span>' + (l.d ? '<b>' + longD(l.d) + '</b> · ' : '') + esc(l.s) + '</p></div>' + checkH(l.stuff) + '</header><div class="opts">' +
          l.opts.map(function (o) {
            var rail = '';
            if (o.rail) { var dd = daysTo60(o.rail); rail = '<p class="rail"><span class="mi" aria-hidden="true">event</span>La venta abre hacia el <b>' + minus60(o.rail) + '</b> (' + (dd > 0 ? 'faltan ' + dd + ' días' : 'debería estar ya abierta') + ').</p>'; }
            return '<div class="opt' + (o.best ? ' rec' : '') + (o.sel ? ' sel' : '') + '"><span class="mi mic" aria-hidden="true">' + (mIcon[o.m] || 'commute') + '</span><div class="ob"><div class="oh"><b>' + esc(o.n) + '</b>' + (o.best ? '<span class="pill ok">Recomendada</span>' : '') + (o.sel ? '<span class="pill pref"><span class="mi" aria-hidden="true">star</span>En tu itinerario</span>' : '') + '</div><p class="op"><span>' + esc(o.p) + '</span>' + (o.t ? '<span><span class="mi" aria-hidden="true">schedule</span>' + esc(o.t) + '</span>' : '') + '</p><p class="d">' + esc(o.note) + '</p>' + rail + (o.buy.length ? '<div class="lks">' + o.buy.map(function (b, i) { return linkA(i === 0 ? L(b.n, b.u, 1) : b, 'btn mini' + (i === 0 ? ' primary' : '')); }).join('') + '</div>' : '') + '</div></div>';
          }).join('') + '</div></section>';
      }).join('');
    addPhotos(root); summary(); bind(root); addConf(root);
  };

  var pageEvents = function (root) {
    var es = events(), f = 'all';
    var draw = function () {
      var byDay = {};
      es.forEach(function (e) { if (f === 'buy' && e.how === 'taquilla') return; if (f === 'door' && e.how !== 'taquilla') return; (byDay[e.d] = byDay[e.d] || []).push(e); });
      var days = Object.keys(byDay).sort(function (a, b) { return ORDER.indexOf(a) - ORDER.indexOf(b); });
      var HOW = { online: ['Comprar en línea', 'language'], tour: ['Reservar excursión', 'tour'], taquilla: ['En la entrada', 'storefront'] };
      root.querySelector('.evlist').innerHTML = days.length ? days.map(function (d) {
        return '<section class="dayg"><h2>' + longD(d) + '<small>' + esc((plan0[d] || '')) + '</small></h2>' + byDay[d].map(function (e) {
          var h = HOW[e.how];
          return '<article class="card ev' + (done[evKey(e)] ? ' isdone' : '') + '" id="ev-' + e.id + '"' + phA(e.ph || (ALT_BY[e.alt] && VN.altImgs(ALT_BY[e.alt])), e.t) + ' style="--z: var(--gold)"><header class="ch"><div><h3>' + esc(e.t) + (e.alt && e.alt !== '*' ? ' <span class="pill pref">Alternativa elegida</span>' : '') + '</h3><p class="meta"><span class="pill"><span class="mi" aria-hidden="true">' + h[1] + '</span>' + h[0] + '</span> <b>' + esc(e.p) + '</b></p></div>' + (e.links.length ? checkH(evKey(e), e.id === 'seguro' ? 'Contratado' : '') : '') + '</header><p class="d">' + esc(e.w) + '</p><p class="note">' + esc(e.tip) + '</p>' + (e.links.length ? '<div class="lks">' + e.links.map(function (b, i) { return linkA(i === 0 ? L(b.n, b.u, 1) : b, 'btn mini' + (i === 0 ? ' primary' : '')); }).join('') + '</div>' : '') + '</article>';
        }).join('') + '</section>';
      }).join('') : '<p class="msg">No hay nada en esta vista.</p>';
      addPhotos(root.querySelector('.evlist')); addConf(root.querySelector('.evlist'));
    };
    var plan0 = {};
    root.innerHTML = '<div class="best"><span class="mi" aria-hidden="true">verified</span><div><b>Mejor sitio para comprar</b><p>Cuando existe, la <b>web oficial</b> (sin comisión). Para excursiones con recogida, GetYourGuide, Viator o Klook: cancelación gratuita y reseñas. Las entradas de monumentos baratos se compran en la taquilla.</p></div></div><div class="seg" role="group" aria-label="Filtrar"><button type="button" data-f="all" aria-pressed="true">Todo</button><button type="button" data-f="buy" aria-pressed="false">Por reservar</button><button type="button" data-f="door" aria-pressed="false">En la entrada</button></div><div class="evlist"></div>';
    root.querySelector('.seg').addEventListener('click', function (e) { var b = e.target.closest('[data-f]'); if (!b) return; f = b.dataset.f; this.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); draw(); });
    try { if (!plan) plan = parse(VN.DAYS_HTML); Object.keys(plan).forEach(function (k) { plan0[k] = plan[k].place; }); } catch (e) {}
    draw();
    summary(); bind(root);
  };


  /* ================= COMIDA ================= */
  var FOOD_OK = {
    hcm: function () { return true; }, hoian: function () { return true; }, hue: function () { return true; }, hanoi: function () { return true; }, ninh: function () { return true; },
    mekong: function () { var w = swapFor('dom7'); return !!w && (w.id === 'mekong-full' || w.id === 'dom7-privado'); },
    halong: function () { return has('norte-maichau-bahia') || has('norte-fansipan-bahia'); },
    sapa: function () { return has('norte-fansipan-bahia') || has('norte-fansipan-ninh'); }, hagiang: function () { return has('hagiang'); }, maichau: function () { return has('norte-maichau-bahia'); },
    catba: function () { return has('catba'); }, dalat: function () { return has('dalat'); }
  };
  var NOMAP = /^(Puestos|Cena |Comida en|Tortita|Marisco del|Lẩu)/;
  var pageFood = function (root) {
    var F = VNFOOD, zs = F.ZONES.filter(function (z) { return FOOD_OK[z.id](); }), flt = 0;
    var mapA = function (sp, z) { return NOMAP.test(sp.n) ? '' : '<a class="btn mini" href="https://www.google.com/maps/search/?api=1&query=' + enc(sp.n + ' ' + z.city) + '" target="_blank" rel="noopener noreferrer"><span class="mi" aria-hidden="true">map</span>Ver en Google Maps<span class="mi" aria-hidden="true">open_in_new</span></a>'; };
    var spotH = function (sp, z) {
      return '<li class="spot"><div class="sh"><b>' + esc(sp.n) + '</b></div><p class="pillrow"><span class="pill">' + esc(sp.k) + '</span>' + (sp.tag ? '<span class="pill ok"><span class="mi" aria-hidden="true">verified</span>' + esc(sp.tag) + '</span>' : '') + '</p><p class="d">' + esc(sp.d) + '</p><p class="sm"><span><span class="mi" aria-hidden="true">payments</span>' + esc(sp.p) + ' p. p.</span>' + (sp.a ? '<span><span class="mi" aria-hidden="true">place</span>' + esc(sp.a) + '</span>' : '') + '</p>' + mapA(sp, z) + '</li>';
    };
    var zoneH = function (z) {
      var rows = Math.max.apply(null, F.TIERS.map(function (t) { return Math.max(1, z.spots.filter(function (x) { return x.t === t.t; }).length); }));
      var lanes = F.TIERS.map(function (t) {
        var ss = z.spots.filter(function (x) { return x.t === t.t; });
        return '<div class="lane" data-t="' + t.t + '" style="--tz: var(' + t.z + ')"><h3><span class="kb">' + t.k + '</span>' + t.n + '</h3>' + (ss.length ? '<ul class="spots">' + ss.map(function (x) { return spotH(x, z); }).join('') + '</ul>' : '<p class="note">Nada destacado en este tramo de precio.</p>') + '</div>';
      }).join('');
      return '<section class="zone" id="food-' + z.id + '" style="--z: var(' + z.c + ')"><header class="zh"><span class="zi" aria-hidden="true"><span class="mi">' + z.ic + '</span></span><div><h2>' + esc(z.n) + '</h2><p class="meta"><span class="mi" aria-hidden="true">calendar_month</span>' + esc(z.when) + (z.alt ? ' <span class="pill pref"><span class="mi" aria-hidden="true">star</span>Alternativa elegida</span>' : '') + (z.tet ? ' <span class="pill tet"><span class="mi" aria-hidden="true">celebration</span>Tết: comprobad que abre</span>' : '') + '</p></div></header>' +
        '<div class="zintro"' + phA(z.ph, z.n) + '><p class="dishes"><span class="dl"><span class="mi" aria-hidden="true">restaurant_menu</span>Qué probar</span>' + z.dishes.map(function (d) { return '<span class="dish">' + esc(d) + '</span>'; }).join('') + '</p><p class="note">' + esc(z.tip) + '</p></div><div class="lanes" style="--r: ' + (rows + 1) + '">' + lanes + '</div></section>';
    };
    var apply = function () {
      var app = root;
      app.querySelectorAll('.lane').forEach(function (l) { l.hidden = !!flt && +l.dataset.t !== flt; });
      app.querySelectorAll('.tierleg button').forEach(function (b) { b.setAttribute('aria-pressed', String(+b.dataset.f === flt)); });
      app.classList.toggle('one', !!flt);
    };
    root.innerHTML = '<div class="best"><span class="mi" aria-hidden="true">verified</span><div><b>Cómo usar esta página</b><p>Elegid el tramo de precio y bajad a la zona donde estéis cada día. En cada ficha, «Ver en Google Maps» abre la búsqueda del sitio para ver reseñas recientes, fotos y el horario de hoy.</p></div></div>' +
      '<p class="warn"><span class="mi" aria-hidden="true">celebration</span><span><b>Tết (5–10 de febrero):</b> muchos locales de barrio cierran entre 3 y 7 días porque sus dueños viajan a sus pueblos. Los puestos del centro, los sitios turísticos y los hoteles suelen seguir abiertos, pero comprobad siempre el horario antes de ir y tened un plan B (el restaurante del hotel o un supermercado).</span></p>' +
      '<div class="tierleg" role="group" aria-label="Filtrar por precio"><button type="button" data-f="0" aria-pressed="true" style="--tz: var(--red)"><span class="kb">Todo</span><b>Los tres tramos</b><small>Ver todo junto</small></button>' + F.TIERS.map(function (t) { return '<button type="button" data-f="' + t.t + '" aria-pressed="false" style="--tz: var(' + t.z + ')"><span class="kb">' + t.k + '</span><b>' + t.n + '</b><small>' + t.d + '</small></button>'; }).join('') + '</div>' +
      '<nav class="zchips" aria-label="Ir a una zona">' + zs.map(function (z) { return '<a href="#food-' + z.id + '" style="--z: var(' + z.c + ')"><span class="mi" aria-hidden="true">' + z.ic + '</span>' + esc(z.n) + '</a>'; }).join('') + '</nav>' +
      zs.map(zoneH).join('') + '<p class="note">Los precios son estimaciones para una comida por persona (1 € ≈ 30.000 ₫) y las direcciones se indican solo cuando constan en una fuente. Las menciones de Michelin son de las guías de 2023–2025: comprobad la edición vigente. Los locales abren, cierran y cambian: confirmad antes de ir.</p>';
    addPhotos(root);
    root.querySelector('.tierleg').addEventListener('click', function (e) { var b = e.target.closest('[data-f]'); if (!b) return; flt = +b.dataset.f; apply(); });
    window.addEventListener('storage', function (e) { if (e.key === SK) location.reload(); });
   
  };

  /* Pestañas de reservas.html: las cuatro se pintan a la vez (los enlaces #id de cualquier ficha funcionan) y se muestra una */
  var TABS = [['estancia', 'Estancia', 'hotel', pageStay], ['transporte', 'Transporte', 'directions_transit', pageTransport], ['entradas', 'Entradas', 'confirmation_number', pageEvents], ['comida', 'Comida', 'restaurant', pageFood]];
  var hub = function () {
    var app = $('app'), bar = $('rtabs'), TK = 'vn-rtab', cur = null;
    app.innerHTML = TABS.map(function (t) { return '<section class="rpanel" id="' + t[0] + '" role="tabpanel" aria-labelledby="t-' + t[0] + '" tabindex="-1" hidden></section>'; }).join('');
    TABS.forEach(function (t) { try { t[3]($(t[0])); } catch (e) { if (window.console) console.error(e); } });
    var pendOf = function () { var c = { estancia: 0, transporte: 0, entradas: 0 }; pending().forEach(function (x) { c[x.tab]++; }); return c; };
    bar.innerHTML = TABS.map(function (t) { return '<button type="button" role="tab" id="t-' + t[0] + '" aria-controls="' + t[0] + '"><span class="mi" aria-hidden="true">' + t[2] + '</span>' + t[1] + '<span class="cnt" hidden></span></button>'; }).join('');
    onChange = function () {
      var c = counts(), pc = pendOf(), pct = c.total ? Math.round(c.done / c.total * 100) : 0, ch = chosen();
      $('rsDone').textContent = c.done; $('rsTotal').textContent = c.total; $('rsBar').style.width = pct + '%';
      $('rsAlt').innerHTML = (ch.length ? '<b>' + ch.length + '</b> alternativas elegidas' : 'Plan base') + ' · <a href="eventos.html">cambiar</a>';
      TABS.forEach(function (t) {
        var n = pc[t[0]], el = $('t-' + t[0]).querySelector('.cnt');
        if (n === undefined) { el.hidden = true; return; }
        el.hidden = false; el.textContent = n || '✓'; el.className = 'cnt' + (n ? '' : ' ok');
        el.title = n ? n + ' por reservar' : 'Todo reservado';
      });
    };
    var show = function (k, push) {
      if (k === cur) return;
      var go = function () {
        TABS.forEach(function (t) { var on = t[0] === k; $(t[0]).hidden = !on; $('t-' + t[0]).setAttribute('aria-selected', String(on)); $('t-' + t[0]).tabIndex = on ? 0 : -1; });
        cur = k;
      };
      if (cur) VNS.swap(go); else go();
      try { localStorage.setItem(TK, k); } catch (e) {}
      if (push) history.replaceState(null, '', '#' + k);
    };
    bar.addEventListener('click', function (e) { var b = e.target.closest('[role="tab"]'); if (b) { show(b.getAttribute('aria-controls'), true); window.scrollTo({ top: Math.min(window.scrollY, bar.offsetTop - 80) }); } });
    bar.addEventListener('keydown', function (e) {
      var i = TABS.map(function (t) { return t[0]; }).indexOf(cur), n = TABS.length, k = e.key === 'ArrowRight' ? (i + 1) % n : e.key === 'ArrowLeft' ? (i + n - 1) % n : -1;
      if (k > -1) { e.preventDefault(); show(TABS[k][0], true); $('t-' + TABS[k][0]).focus(); }
    });
    /* #estancia abre la pestaña; #id de una ficha abre su pestaña y la resalta */
    var fromHash = function () {
      var h = location.hash.slice(1), el = h && $(h);
      if (el && el.classList.contains('rpanel')) { show(h); return true; }
      if (el) { var pn = el.closest('.rpanel'); if (pn) { show(pn.id); setTimeout(function () { el.scrollIntoView({ block: 'center' }); el.classList.add('flash'); }, 60); return true; } }
      return false;
    };
    window.addEventListener('hashchange', fromHash);
    if (!fromHash()) { var last = null; try { last = localStorage.getItem(TK); } catch (e) {} show(last && $(last) ? last : 'estancia'); }
    onChange();
    /* Índice: fichas de la pestaña visible, con su color y si ya están reservadas */
    VNS.toc = function () {
      var p = $(cur); if (!p) return [];
      return [].slice.call(p.querySelectorAll('.card[id], .zone[id]')).map(function (el) {
        var h = el.querySelector('h2, h3'), m = el.querySelector('.meta'), cb = el.querySelector('[data-done]');
        return { href: '#' + el.id, label: h ? (h.firstChild.textContent || h.textContent).trim() : el.id, sub: m ? m.textContent.trim() : '', z: getComputedStyle(el).getPropertyValue('--z').trim() || '', tag: cb ? (cb.checked ? 'Hecho' : 'Pendiente') : '', ok: !!(cb && cb.checked) };
      });
    };
  };
  return { hub: hub, pending: pending, counts: counts, foodZone: function (id) { return FOOD_OK[id](); }, dayHtml: dayHtml, mountDownload: mountDownload, download: download, bind: function (root) { root.addEventListener('change', function (e) { var i = e.target.closest('[data-done]'); if (i) toggle(i.dataset.done, i.checked); }); }, setMode: function (m) { mode = m; }, reload: loadSel, esc: esc };
})();
