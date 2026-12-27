/* Datos compartidos del viaje: los usan todas las páginas (app.js, book.js y linea.html). */
var VN = (function () {
  var NAMES = { vie5: 'Vie 5', sab6: 'Sáb 6', dom7: 'Dom 7', lun8: 'Lun 8', mar9: 'Mar 9', mie10: 'Mié 10', jue11: 'Jue 11', vie12: 'Vie 12', sab13: 'Sáb 13', dom14: 'Dom 14', lun15: 'Lun 15', mar16: 'Mar 16', mie17: 'Mié 17', jue18: 'Jue 18', vie19: 'Vie 19', sab20: 'Sáb 20', dom21: 'Dom 21' };

  var COST = {
    vie5: ['trans:5', 'note:El billete va en el presupuesto'],
    sab6: ['trans:8', '', 'food:10', 'trans:2', '', 'food:10'],
    dom7: ['act:20', 'note:Entrada incluida en la excursión', 'act:20,note:Balas aparte', 'food:10', 'note:Compras aparte; unos €30–60', 'food:3,trans:4', '', 'act:12', 'food:10'],
    lun8: ['trans:7', 'fly:30', 'trans:5', 'food:6', '', 'act:2,trans:4', 'trans:5', '', 'food:10'],
    mar9: ['trans:20', 'act:30', 'food:12', '', '', 'act:4', 'food:12'],
    mie10: ['trans:25', 'act:6', 'food:8', 'act:4', 'act:8,trans:4', 'food:15', 'food:12'],
    jue11: ['trans:30', '', 'food:12', '', 'food:10'],
    vie12: ['act:7', 'food:8', 'act:4,trans:3', '', 'food:15'],
    sab13: ['', '', 'act:5,trans:4', 'act:5,trans:6', 'food:8', '', 'trans:7', 'fly:30', 'trans:7,food:6', ''],
    dom14: ['act:2', 'act:3,trans:3', 'food:5', 'trans:3', 'food:3', 'act:7', 'food:9'],
    lun15: ['', 'trans:20', '', 'act:9', 'food:9', 'act:4', 'trans:2', 'food:8'],
    mar16: ['trans:42', 'note:Incluido en el crucero', 'note:Incluido en el crucero', 'note:Incluido en el crucero', ''],
    mie17: ['', 'note:Incluido en el crucero', 'trans:8', '', 'food:10'],
    jue18: ['act:2,trans:4', 'food:8,trans:3', 'act:4', 'food:3', 'food:10', 'food:18'],
    vie19: ['act:6,trans:6', 'food:6', 'note:Compras aparte', 'act:15', 'food:15'],
    sab20: ['', '', 'act:3', 'act:10', 'food:8', 'act:2,trans:2', '', 'trans:7'],
    dom21: ['note:El billete va en el presupuesto', 'trans:5']
  };

  var P = {
    sgn: { lon: 106.652, lat: 10.8188, l: 'Aeropuerto SGN', full: 'Aeropuerto de Tân Sơn Nhất (SGN)', t: 'hub' },
    hdn: { lon: 108.2462, lat: 16.0537, l: 'Hotel Đà Nẵng', full: 'Hotel en Đà Nẵng, junto a la playa de Mỹ Khê', t: 'hotel' },
    hsg: { lon: 106.694, lat: 10.7675, l: 'Hotel Ho Chi Minh', full: 'Hotel en el Distrito 1 (zona Bến Thành)', t: 'hotel' },
    nguyenhue: { lon: 106.7032, lat: 10.7743, l: 'Nguyễn Huệ', full: 'Calle Nguyễn Huệ (calle de las flores)', t: 'mkt' },
    ducba: { lon: 106.6995, lat: 10.7799, l: 'Notre-Dame', full: 'Catedral de Notre-Dame y Oficina de Correos', t: 'mon' },
    ngochoang: { lon: 106.6985, lat: 10.7922, l: 'Emperador de Jade', full: 'Pagoda del Emperador de Jade (Phước Hải)', t: 'mon' },
    thienhau: { lon: 106.6603, lat: 10.7527, l: 'Thiên Hậu', full: 'Templo de Thiên Hậu (Chợ Lớn)', t: 'mon' },
    benthanh: { lon: 106.698, lat: 10.7725, l: 'Bến Thành', full: 'Mercado de Bến Thành', t: 'mkt' },
    takashimaya: { lon: 106.7005, lat: 10.7733, l: 'Takashimaya', full: 'Centros comerciales Takashimaya y Saigon Centre', t: 'mkt' },
    opera: { lon: 106.7032, lat: 10.7767, l: 'Ópera', full: 'Teatro Municipal, Ayuntamiento y calle Đồng Khởi', t: 'mon' },
    bitexco: { lon: 106.7044, lat: 10.7717, l: 'Bitexco Skydeck', full: 'Torre Bitexco y su mirador (Skydeck)', t: 'mon' },
    chungtich: { lon: 106.6921, lat: 10.7795, l: 'Museo de la Guerra', full: 'Museo de los Vestigios de la Guerra', t: 'mus' },
    rio: { lon: 106.7065, lat: 10.77, l: 'Río Sài Gòn', full: 'Paseo junto al río Sài Gòn', t: 'nat' },
    sastre: { lon: 108.329, lat: 15.878, l: 'Sastrería', full: 'Sastrería de Hội An', t: 'mkt' },
    cocina: { lon: 108.3365, lat: 15.9095, l: 'Clase de cocina', full: 'Clase de cocina en Hội An', t: 'mkt' },
    mykhe: { lon: 108.248, lat: 16.04, l: 'Mỹ Khê', full: 'Playa de Mỹ Khê (Đà Nẵng)', t: 'nat' },
    huevo: { lon: 105.8528, lat: 21.0345, l: 'Café de huevo', full: 'Café de huevo en el Old Quarter', t: 'mkt' },
    tahien: { lon: 105.853, lat: 21.0348, l: 'Calle Tạ Hiện', full: 'Calle Tạ Hiện (Old Quarter)', t: 'mkt' },
    bunbo: { lon: 107.5885, lat: 16.4605, l: 'Bún bò Huế', full: 'Cena de cocina de Huế', t: 'mkt' },
    cuchi: { lon: 106.4617, lat: 11.1427, l: 'Túneles de Củ Chi', full: 'Túneles de Củ Chi (Bến Dược) y campo de tiro', t: 'mus' },
    myt: { lon: 106.36, lat: 10.358, l: 'Mỹ Tho', full: 'Mỹ Tho (puerta del delta del Mekong)', t: 'hub' },
    ton: { lon: 106.375, lat: 10.33, l: 'Isla Thới Sơn', full: 'Isla Thới Sơn en el río Tiền (punto aproximado)', t: 'nat' },
    bt: { lon: 106.375, lat: 10.243, l: 'Bến Tre', full: 'Bến Tre: huertos de cocoteros (punto aproximado)', t: 'nat' },
    dad: { lon: 108.1992, lat: 16.0439, l: 'Aeropuerto DAD', full: 'Aeropuerto de Đà Nẵng (DAD)', t: 'hub' },
    hh: { lon: 108.3305, lat: 15.8845, l: 'Hotel Hội An', full: 'Hotel en Hội An, cerca del casco antiguo', t: 'hotel' },
    hoian: { lon: 108.3285, lat: 15.8786, l: 'Casco antiguo', full: 'Casco antiguo de Hội An', t: 'mon' },
    chuacau: { lon: 108.3258, lat: 15.8776, l: 'Puente japonés', full: 'Puente Cubierto japonés (Chùa Cầu)', t: 'mon' },
    cho: { lon: 108.3318, lat: 15.877, l: 'Mercado', full: 'Mercado central de Hội An', t: 'mkt' },
    ben: { lon: 108.328, lat: 15.8761, l: 'Muelle', full: 'Muelle del río Hoài (barcas con farolillos)', t: 'hub' },
    myson: { lon: 108.1245, lat: 15.7645, l: 'Mỹ Sơn', full: 'Santuario de Mỹ Sơn (UNESCO)', t: 'mon' },
    nguhanhson: { lon: 108.2634, lat: 16.0042, l: 'Montañas de Mármol', full: 'Montañas de Mármol (Ngũ Hành Sơn)', t: 'nat' },
    traque: { lon: 108.337, lat: 15.9065, l: 'Trà Quế', full: 'Aldea de hortalizas de Trà Quế', t: 'nat' },
    anbang: { lon: 108.357, lat: 15.9, l: 'Playa An Bàng', full: 'Playa de An Bàng', t: 'nat' },
    thung: { lon: 108.3722, lat: 15.8767, l: 'Cẩm Thanh', full: 'Bosque de cocoteros de agua de Cẩm Thanh', t: 'nat' },
    haivan: { lon: 108.128, lat: 16.2005, l: 'Paso de Hải Vân', full: 'Paso de Hải Vân (cumbre, 496 m)', t: 'nat' },
    langco: { lon: 108.045, lat: 16.235, l: 'Lăng Cô', full: 'Playa y laguna de Lăng Cô', t: 'nat' },
    bana: { lon: 107.9886, lat: 15.9975, l: 'Bà Nà Hills', full: 'Bà Nà Hills y Puente Dorado', t: 'nat' },
    tuduc: { lon: 107.5604, lat: 16.4331, l: 'Tự Đức', full: 'Tumba de Tự Đức', t: 'mon' },
    hhue: { lon: 107.589, lat: 16.458, l: 'Hotel Huế', full: 'Hotel en Huế (orilla sur del río Perfume)', t: 'hotel' },
    thienmu: { lon: 107.5453, lat: 16.4531, l: 'Thiên Mụ', full: 'Pagoda de Thiên Mụ', t: 'mon' },
    daino: { lon: 107.5795, lat: 16.465, l: 'Ciudadela Imperial', full: 'Ciudadela Imperial de Huế (Đại Nội)', t: 'mon' },
    khaidinh: { lon: 107.5905, lat: 16.3995, l: 'Tumba de Khải Định', full: 'Tumba del emperador Khải Định', t: 'mon' },
    hui: { lon: 107.7033, lat: 16.4015, l: 'Aeropuerto HUI', full: 'Aeropuerto de Phú Bài (HUI)', t: 'hub' },
    hh2: { lon: 105.851, lat: 21.034, l: 'Hotel Hà Nội', full: 'Hotel en el Old Quarter de Hà Nội', t: 'hotel' },
    hoankiem: { lon: 105.8524, lat: 21.03, l: 'Lago Hoàn Kiếm', full: 'Lago Hoàn Kiếm y templo Ngọc Sơn', t: 'mon' },
    vanmieu: { lon: 105.8355, lat: 21.0275, l: 'Văn Miếu', full: 'Templo de la Literatura (Văn Miếu)', t: 'mon' },
    lang: { lon: 105.8347, lat: 21.0368, l: 'Mausoleo y Ba Đình', full: 'Mausoleo de Hồ Chí Minh y plaza Ba Đình', t: 'mon' },
    roi: { lon: 105.8543, lat: 21.0322, l: 'Marionetas', full: 'Teatro de marionetas sobre el agua Thăng Long', t: 'mus' },
    dantoc: { lon: 105.7992, lat: 21.0405, l: 'Etnología', full: 'Museo de Etnología de Vietnam', t: 'mus' },
    tranquoc: { lon: 105.8369, lat: 21.0484, l: 'Trấn Quốc', full: 'Pagoda de Trấn Quốc (lago del Oeste)', t: 'mon' },
    hoalo: { lon: 105.8467, lat: 21.0253, l: 'Hỏa Lò', full: 'Prisión de Hỏa Lò', t: 'mus' },
    battrang: { lon: 105.9125, lat: 20.9785, l: 'Bát Tràng', full: 'Pueblo de cerámica de Bát Tràng', t: 'mkt' },
    hnb: { lon: 105.93, lat: 20.223, l: 'Hotel Tam Cốc', full: 'Hotel en Tam Cốc, entre arrozales', t: 'hotel' },
    trangan: { lon: 105.9025, lat: 20.2545, l: 'Tràng An', full: 'Complejo paisajístico de Tràng An (UNESCO)', t: 'nat' },
    hangmua: { lon: 105.9237, lat: 20.2146, l: 'Hang Múa', full: 'Hang Múa (mirador del dragón)', t: 'nat' },
    bamu: { lon: 108.3268, lat: 15.878, l: 'Chùa Bà Mụ', full: 'Pagoda Bà Mụ (Hội An)', t: 'mon' },
    tanky: { lon: 108.3278, lat: 15.8765, l: 'Casa Tấn Ký', full: 'Casa antigua de Tấn Ký', t: 'mon' },
    fujian: { lon: 108.3306, lat: 15.8775, l: 'Salón de Fujian', full: 'Salón de asambleas de Fujian (Phúc Kiến)', t: 'mon' },
    choanhoi: { lon: 108.3262, lat: 15.8751, l: 'Mercado central', full: 'Mercado central de Hội An (An Hội)', t: 'mkt' },
    linhung: { lon: 108.2779, lat: 16.1003, l: 'Linh Ứng', full: 'Pagoda Linh Ứng (península de Sơn Trà)', t: 'mon' },
    hta: { lon: 105.9118, lat: 20.2711, l: 'Trang An Homestay', full: 'Trang An Luxury Homestay', t: 'hotel' },
    amtien: { lon: 105.9105, lat: 20.29, l: 'Tuyệt Tịnh Cốc', full: 'Tuyệt Tịnh Cốc (cueva Am Tiên)', t: 'nat' },
    bichdong: { lon: 105.9195, lat: 20.2172, l: 'Bích Động', full: 'Pagoda de Bích Động', t: 'mon' },
    pholu: { lon: 105.975, lat: 20.2545, l: 'Hoa Lư', full: 'Casco antiguo de Hoa Lư (Phố cổ), de noche', t: 'mon' },
    hp: { lon: 106.688, lat: 20.845, l: 'Hải Phòng', full: 'Hải Phòng', t: 'sm' },
    hl: { lon: 106.9886, lat: 20.9367, l: 'Tuần Châu', full: 'Puerto de Tuần Châu (embarque del crucero)', t: 'hub' },
    hsung: { lon: 107.0933, lat: 20.8939, l: 'Cueva Sửng Sốt', full: 'Cueva Sửng Sốt (punto aproximado)', t: 'nat' },
    titop: { lon: 107.083, lat: 20.87, l: 'Isla Ti Tốp', full: 'Isla de Ti Tốp (punto aproximado)', t: 'nat' },
    ancla: { lon: 107.17, lat: 20.81, l: 'Fondeo nocturno', full: 'Fondeo nocturno del crucero (punto aproximado)', t: 'hotel' }
  };

  var MAPS = {
    sab6: [{ title: 'Del aeropuerto al Distrito 1', box: [106.63, 106.725, 10.83, 10.76], mode: 'car',
      route: ['sgn', [106.662, 10.807], [106.677, 10.7925], [106.689, 10.7835], [106.696, 10.7765], 'hsg', 'nguyenhue'],
      lab: { sgn: [18, 6, 'start'], hsg: [-16, 18, 'end'], nguyenhue: [16, 5, 'start'] } }, { title: 'Templos, catedral y calle de las flores', box: [106.65, 106.722, 10.805, 10.745], mode: 'car',
      route: ['hsg', [106.685, 10.762], [106.67, 10.7545], 'thienhau', [106.67, 10.76], [106.686, 10.776], [106.693, 10.786], 'ngochoang', [106.699, 10.785], 'ducba', 'nguyenhue', 'hsg'],
      lab: { hsg: [-14, 24, 'end'], thienhau: [16, 24, 'start'], ngochoang: [-16, 5, 'end'], ducba: [-16, 20, 'end'], nguyenhue: [16, 5, 'start'] } }],
    dom7: [
      { title: 'Củ Chi', box: [106.38, 106.78, 11.2, 10.72], mode: 'car', speed: 40,
        route: ['hsg', [106.63, 10.85], [106.55, 10.98], 'cuchi', [106.56, 10.97], [106.64, 10.86], 'hsg'],
        lab: { hsg: [16, 5, 'start'], cuchi: [16, 5, 'start'] },
        note: 'Trazado aproximado; la excursión puede hacer el orden inverso.' },
      { title: 'Compras, Ópera y Skydeck', box: [106.682, 106.72, 10.786, 10.758], mode: 'walk',
        route: ['hsg', 'takashimaya', 'opera', 'bitexco', 'hsg'],
        lab: { hsg: [-16, 18, 'end'], takashimaya: [-16, 18, 'end'], opera: [-16, 5, 'end'], bitexco: [16, 18, 'start'] } }
    ],
    lun8: [
      { title: 'Del hotel al aeropuerto', box: [106.63, 106.725, 10.83, 10.76], mode: 'car',
        route: ['hsg', [106.69, 10.78], [106.67, 10.8], 'sgn'],
        lab: { hsg: [-16, 14, 'end'], sgn: [18, 6, 'start'] } },
      { title: 'Del aeropuerto de Đà Nẵng al hotel', box: [108.18, 108.27, 16.08, 16.035], mode: 'car',
        route: ['dad', [108.215, 16.03], 'hdn'],
        lab: { dad: [-16, 6, 'end'], hdn: [16, 5, 'start'] } },
      { title: 'Del hotel a las Montañas de Mármol', box: [108.23, 108.29, 16.07, 15.99], mode: 'car',
        route: ['hdn', 'nguhanhson'],
        lab: { hdn: [-16, 5, 'end'], nguhanhson: [16, 5, 'start'] } },
      { title: 'De las Montañas de Mármol a la pagoda Linh Ứng', box: [108.2, 108.31, 16.12, 15.99], mode: 'car',
        route: ['nguhanhson', [108.248, 16.06], 'linhung'],
        lab: { nguhanhson: [-16, 5, 'end'], linhung: [-16, 5, 'end'] } }
    ],
    mar9: [{ title: 'De Đà Nẵng a Bà Nà Hills y Hội An', box: [107.95, 108.4, 16.11, 15.83], mode: 'car',
      route: ['hdn', [108.17, 16.04], [108.07, 16.01], 'bana', [108.07, 16.01], [108.2, 15.97], 'hh'],
      lab: { hdn: [16, 5, 'start'], bana: [16, -8, 'start'], hh: [-16, 5, 'end'] } }],
    mie10: [{ title: 'De Hội An a Mỹ Sơn', box: [108.08, 108.4, 15.92, 15.74], mode: 'car',
      route: ['hh', [108.29, 15.84], [108.25, 15.81], [108.2, 15.79], [108.15, 15.77], 'myson'],
      lab: { hh: [-16, 5, 'end'], myson: [16, 5, 'start'] } },
      { title: 'Casco antiguo de Hội An', box: [108.3185, 108.3425, 15.8862, 15.8728], mode: 'walk',
      route: ['chuacau', 'bamu', 'tanky', 'fujian', 'choanhoi'],
      lab: { chuacau: [-16, 5, 'end'], bamu: [0, -18, 'middle'], tanky: [16, 22, 'start'], fujian: [16, -8, 'start'], choanhoi: [-16, 22, 'end'] } }],
    jue11: [{ title: 'De Hội An a Huế', box: [107.38, 108.45, 16.55, 15.82], mode: 'car', speed: 48,
      route: ['hh', [108.325, 15.895], [108.28, 15.97], [108.25, 16.03], [108.225, 16.065], [108.19, 16.1], [108.14, 16.115], [108.12, 16.15], [108.075, 16.215], [108.045, 16.245], [107.95, 16.3], [107.85, 16.375], [107.7, 16.4], [107.62, 16.445], 'hhue'],
      lab: { hh: [-14, 5, 'end'], hhue: [16, 26, 'start'] },
      note: 'Directo por el túnel de Hải Vân: unas 2,5–3 h.' }],
    vie12: [{ title: 'Ciudadela Imperial y pagoda de Thiên Mụ', box: [107.52, 107.62, 16.495, 16.435], mode: 'car',
      route: ['hhue', 'daino', 'thienmu', 'hhue'],
      lab: { hhue: [16, 22, 'start'], daino: [16, -8, 'start'], thienmu: [-16, 5, 'end'] } }],
    sab13: [{ title: 'Tumbas de Tự Đức y Khải Định, y aeropuerto', box: [107.52, 107.73, 16.48, 16.37], mode: 'car',
      route: ['hhue', 'tuduc', 'khaidinh', 'hui'],
      lab: { hhue: [16, -8, 'start'], tuduc: [-16, 5, 'end'], khaidinh: [-16, 20, 'end'], hui: [-16, 5, 'end'] } }],
    dom14: [{ title: 'Lago Hoàn Kiếm, Văn Miếu y Ba Đình', box: [105.828, 105.866, 21.043, 21.018], mode: 'walk',
      route: ['hh2', 'hoankiem', [105.848, 21.0285], [105.84, 21.0275], 'vanmieu', [105.836, 21.032], 'lang', [105.84, 21.035], [105.848, 21.033], 'roi', 'hh2'],
      lab: { hh2: [0, -20, 'middle'], hoankiem: [14, 24, 'start'], vanmieu: [16, 22, 'start'], lang: [16, -8, 'start'], roi: [14, 4, 'start'] } }],
    lun15: [
      { title: 'De Hà Nội a Ninh Bình', box: [105.45, 106.25, 21.08, 20.17], mode: 'car',
        route: ['hh2', [105.865, 20.97], [105.88, 20.85], [105.9, 20.72], [105.915, 20.55], [105.95, 20.4], [105.975, 20.275], 'hnb'],
        lab: { hh2: [-14, -8, 'end'], hnb: [-16, 22, 'end'] } },
      { title: 'Tràng An, Hang Múa y Tam Cốc', box: [105.86, 105.99, 20.3, 20.18], mode: 'car',
        route: ['trangan', [105.9, 20.23], 'hangmua', 'hnb'],
        lab: { trangan: [16, -10, 'start'], hangmua: [-16, 8, 'end'], hnb: [16, 5, 'start'] } }
    ],
    mar16: [
      { title: 'De Ninh Bình a la bahía de Hạ Long', box: [105.8, 107.3, 21.1, 20.15], mode: 'car', speed: 55,
        route: ['hnb', [105.975, 20.265], [106.1, 20.34], [106.17, 20.42], [106.34, 20.45], [106.52, 20.62], 'hp', [106.84, 20.89], 'hl'],
        lab: { hnb: [-14, 5, 'end'], hp: [-14, -10, 'end'], hl: [-14, -12, 'end'] } },
      { title: 'Crucero por la bahía de Hạ Long', box: [106.9, 107.35, 21.0, 20.7], mode: 'boat',
        route: ['hl', 'hsung', 'titop', 'ancla'],
        lab: { hl: [14, -10, 'start'], hsung: [16, -6, 'start'], titop: [-16, 20, 'end'], ancla: [-16, 5, 'end'] },
        note: 'La ruta de los cruceros cambia con el tiempo y el operador; los puntos son aproximados.' }
    ],
    mie17: [{ title: 'De Hạ Long a Hà Nội', box: [105.75, 107.1, 21.2, 20.75], mode: 'car', speed: 55,
      route: ['hl', [106.84, 20.89], 'hp', [106.3, 20.93], [106.0, 21.0], 'hh2'],
      lab: { hl: [-14, -12, 'end'], hp: [0, 22, 'middle'], hh2: [16, -8, 'start'] } }],
    jue18: [{ title: 'Museo de Etnología, lago del Oeste y Hỏa Lò', box: [105.78, 105.89, 21.07, 21.0], mode: 'car',
      route: ['hh2', [105.84, 21.03], [105.81, 21.037], 'dantoc', [105.82, 21.045], 'tranquoc', [105.845, 21.042], 'hoalo', 'hh2'],
      lab: { hh2: [16, -10, 'start'], dantoc: [16, 22, 'start'], tranquoc: [16, -8, 'start'], hoalo: [-14, 22, 'end'] } }],
    vie19: [{ title: 'Pueblo de cerámica de Bát Tràng', box: [105.8, 105.95, 21.06, 20.95], mode: 'car',
      route: ['hh2', [105.857, 21.02], [105.872, 21.005], [105.895, 20.99], 'battrang', [105.895, 20.99], [105.872, 21.005], [105.857, 21.02], 'hh2'],
      lab: { hh2: [-14, -10, 'end'], battrang: [-16, 24, 'end'] } }],
    sab20: [{ title: 'Última tarde en Ho Chi Minh', box: [106.63, 106.725, 10.83, 10.76], mode: 'car',
      route: ['sgn', [106.662, 10.807], [106.677, 10.7925], [106.689, 10.7835], 'benthanh', 'chungtich', [106.693, 10.785], 'ngochoang', [106.67, 10.805], 'sgn'],
      lab: { sgn: [18, 6, 'start'], benthanh: [16, 22, 'start'], chungtich: [-16, -10, 'end'], ngochoang: [16, 5, 'start'] } }]
  };

  var PLACE = {
    sgn: { img: null, why: 'Es la puerta de entrada: aterrizáis a la 1:10 de la madrugada de mùng 1. Con el efectivo y la eSIM resueltos, os vais directos al hotel a dormir.' },
    hsg: { img: null, why: 'El Distrito 1 reúne el centro histórico, el río y los restaurantes en un radio de 2 km. Es la base más cómoda para tres noches.' },
    nguyenhue: { img: 'nguyenhue', why: 'Paseo peatonal que cada Tết se convierte en un jardín temporal con flores, bonsáis y la mascota del año. Es el corazón de la fiesta en Ho Chi Minh.' },
    ducba: { img: 'ducba', why: 'Basílica de ladrillo rojo de 1880, junto a la Oficina Central de Correos (1891): dos joyas coloniales francesas a un paseo una de la otra.' },
    ngochoang: { img: 'ngochoang', why: 'Templo taoísta de 1909 lleno de humo de incienso y figuras de madera. Los primeros días de Tết se llena de fieles pidiendo suerte.' },
    thienhau: { img: 'thienhau', why: 'Templo chino de 1760 dedicado a la diosa del mar, con espirales de incienso que cuelgan del techo y un interior ornamentado, en el barrio de Chợ Lớn.' },
    takashimaya: { img: null, why: 'Dos centros comerciales unidos, de precio fijo y con aire acondicionado, que suelen abrir en Tết. Marcas, cosmética y regalos sin regateo.' },
    opera: { img: null, why: 'Teatro Municipal de 1900, el Ayuntamiento y la calle Đồng Khởi, el eje elegante de la ciudad colonial, con cafés y tiendas. No entró en el plan del día 6.' },
    bitexco: { img: null, why: 'Torre en forma de capullo de loto con un mirador a 178 m: la mejor vista del río y del Distrito 1 al atardecer.' },
    benthanh: { img: 'benthanh', why: 'Mercado de 1914, símbolo de la ciudad: souvenirs, café, especias y puestos de comida. Ideal para el regateo.' },
    chungtich: { img: 'chungtich', why: 'Museo sobre la guerra de Vietnam vista por los vietnamitas. Es uno de los más visitados del país y deja huella.' },
    cuchi: { img: 'cuchi', why: 'Unos 250 km de túneles excavados a mano durante la guerra, con cocinas, hospitales y trampas. Es la visita bélica más famosa del país, y junto al recinto hay un campo de tiro.' },
    myt: { img: 'mytho', why: 'Ciudad a orillas del río Tiền y puerta de entrada al delta: desde su muelle salen las lanchas hacia las islas.' },
    ton: { img: 'thoison', why: 'Isla frutal entre canales: talleres de caramelo de coco, miel y paseos en sampán bajo las palmeras.' },
    bt: { img: 'mekong', why: 'Provincia del coco, con huertos, canales y casas que cocinan para los visitantes. Una de las zonas más auténticas del delta.' },
    dad: { img: null, why: 'Aeropuerto de la ciudad de Đà Nẵng, a unos 30 km de Hội An. En unos 45 min llegáis al hotel.' },
    hh: { img: 'hoian', why: 'Dormir cerca del casco antiguo permite pasear de noche, cuando se encienden los farolillos, y volver a pie.' },
    hoian: { img: 'hoian', why: 'Antiguo puerto comercial (siglos XV–XIX), Patrimonio UNESCO, con casas de madera, farolillos de seda y calles peatonales. Es la parada más bonita del centro.' },
    chuacau: { img: 'chuacau', why: 'Puente cubierto del siglo XVII construido por la comunidad japonesa, el emblema de Hội An.' },
    cho: { img: 'hoaicho', why: 'Mercado cubierto con fruta, hierbas, comida de calle y puestos de café. Lo mejor es ir por la mañana.' },
    ben: { img: 'hoaiboat', why: 'Desde aquí salen las barcas con farolillos de papel: la imagen más típica de Hội An al caer la tarde.' },
    myson: { img: 'myson', why: 'Santuario hindú del reino de Champa (siglos IV–XIII), Patrimonio UNESCO, entre la selva. Es la mayor concentración de templos de la cultura Cham.' },
    nguhanhson: { img: 'nguhanhson', why: 'Cinco colinas de mármol y piedra caliza con cuevas-templo, pagodas y miradores sobre la costa de Đà Nẵng.' },
    traque: { img: 'traque', why: 'Aldea hortícola entre arrozales donde cultivan hierbas con algas del río. Se visita en bici y se aprende a plantar.' },
    thung: { img: null, why: 'Bosque de cocoteros de agua a 6 km de Hội An: se rema en barcas redondas de bambú por canales sombreados.' },
    anbang: { img: 'anbang', why: 'Playa tranquila a 5 km del casco antiguo, con chiringuitos, hamacas y buen ambiente de tarde.' },
    bana: { img: 'bana', why: 'Estación de montaña de época colonial convertida en parque, famosa por el Puente Dorado sostenido por dos manos gigantes.' },
    tuduc: { img: 'tuduc', why: 'Pabellones, estanques y pinos: el emperador Tự Đức la usó como retiro antes de ser enterrado en el recinto.' },
    hdn: { img: 'mykhe', why: 'La zona de Mỹ Khê tiene hoteles modernos junto a la playa, a 15 minutos del aeropuerto.' },
    haivan: { img: 'haivan', why: 'Puerto de montaña de 21 km, a 496 m, entre Đà Nẵng y Huế. Fue frontera entre dos reinos y ofrece unas vistas espectaculares de la bahía.' },
    langco: { img: 'langco', why: 'Playa larga y laguna al pie del paso, famosa por sus ostras y su marisco a la parrilla.' },
    hhue: { img: 'hueriver', why: 'La orilla sur del río Perfume concentra hoteles, cafés y restaurantes, a un corto paseo del puente Trường Tiền.' },
    thienmu: { img: 'thienmu', why: 'Pagoda de 1601 con una torre de siete pisos de 1844 sobre el río Perfume. Es el símbolo de la ciudad.' },
    daino: { img: 'daino', why: 'Recinto amurallado de los emperadores Nguyễn (1802–1945), Patrimonio UNESCO. Se entra por la puerta del Mediodía y se recorren salas, patios y jardines.' },
    khaidinh: { img: 'khaidinh', why: 'Mausoleo de 1920–1931 donde los mosaicos de porcelana y vidrio roto mezclan estilos vietnamita y europeo. Es el más original de los de Huế.' },
    hui: { img: null, why: 'Aeropuerto de Huế, a unos 15 km del centro. Los vuelos a Hà Nội salen cada día.' },
    hh2: { img: 'hanoi', why: 'El Old Quarter reúne las 36 calles de los gremios, cafés y restaurantes a pie. Es el mejor punto de partida para recorrer Hà Nội.' },
    hoankiem: { img: 'hoankiem', why: 'El corazón de Hà Nội: un lago con un templo en una isla (Ngọc Sơn) al que se llega por el puente rojo Thê Húc.' },
    vanmieu: { img: 'vanmieu', why: 'Templo confuciano y primera universidad de Vietnam (1076). Sus patios, estanques y estelas de doctores sobre tortugas de piedra son un oasis.' },
    lang: { img: 'lang', why: 'Plaza donde Hồ Chí Minh declaró la independencia en 1945. Junto al mausoleo están la Pagoda del Pilar Único y su casa sobre pilotes.' },
    roi: { img: 'roi', why: 'Teatro con una tradición de mil años: marionetas de madera lacada que se mueven sobre el agua con música tradicional en directo.' },
    dantoc: { img: 'dantoc', why: 'Museo con casas reales de las 54 etnias de Vietnam, desmontadas y reconstruidas en el jardín.' },
    tranquoc: { img: 'tranquoc', why: 'La pagoda más antigua de Hà Nội, de más de 1.400 años, en una isla del lago del Oeste.' },
    hoalo: { img: 'hoalo', why: 'Prisión colonial francesa y después el «Hanoi Hilton». Un museo sobre la lucha por la independencia y los presos políticos.' },
    battrang: { img: 'battrang', why: 'Pueblo de cerámica de más de 500 años a 13 km de Hà Nội: talleres, tiendas y la posibilidad de hacer vuestra propia pieza.' },
    hnb: { img: 'tamcoc', why: 'Dormir en Tam Cốc permite ver los arrozales y los karst al amanecer, lejos de los autobuses de excursión.' },
    trangan: { img: 'trangan', why: 'Paisaje de karst, ríos y grutas, Patrimonio UNESCO mixto. Se recorre en barca remada, a veces bajo cuevas bajas, durante 2–3 h.' },
    hangmua: { img: 'hangmua', why: 'Mirador al que se sube por 500 escalones y desde el que se ve el río, los arrozales y los karst de Tam Cốc.' },
    hp: { img: null, why: 'Gran puerto del norte; la autopista pasa a las afueras camino de Hạ Long.' },
    hl: { img: 'crucero', why: 'Puerto de embarque de los cruceros, a las afueras de la ciudad de Hạ Long. Desde aquí se entra en la bahía.' },
    hsung: { img: 'sungsot', why: 'Cueva enorme en la isla de Bồ Hòn, de las más visitadas de la bahía, con formaciones iluminadas.' },
    titop: { img: 'titop', why: 'Isla con una pequeña playa y un mirador de 400 escalones que domina toda la bahía.' },
    rio: { img: 'saigonriver', why: 'El río Sài Gòn al atardecer: rascacielos iluminados en la orilla y restaurantes con terraza. En Tết la ribera se llena de familias.' },
    sastre: { img: 'sastre', why: 'Hội An es famosa por sus sastres: en 24–48 h hacen camisas, vestidos o trajes a medida con seda y lino locales.' },
    cocina: { img: 'cocina', why: 'Se compra en el mercado, se cocina en una casa de campo y se come lo preparado: cao lầu, bánh xèo y rollitos frescos.' },
    mykhe: { img: 'mykhe', why: 'Larga playa de arena fina entre Đà Nẵng y Hội An, de las mejores del país, con olas suaves por la mañana.' },
    huevo: { img: 'huevo', why: 'Invento hanoiense de 1946: yema batida con azúcar y leche condensada sobre un café fuerte, casi un postre.' },
    tahien: { img: 'tahien', why: 'La calle de la cerveza fresca del Old Quarter: taburetes de plástico, bia hơi y vida nocturna hasta tarde.' },
    bunbo: { img: 'bunbo', why: 'Sopa de fideos picante con ternera y caña de limón, el plato más famoso de la cocina imperial de Huế.' },
    ancla: { img: 'halong', why: 'Noche a bordo, fondeados entre islotes kársticos: sin luces de ciudad y con bruma al amanecer.' }
  };

  /* Créditos de las fotos de assets/img (Wikimedia Commons); ver CREDITS.md */
  var PH = {
    nguyenhue: { by: 'Timback', lic: 'CC BY-SA 4.0' },
    ngochoang: { by: 'Gary Todd', lic: 'CC0' },
    thienhau: { by: 'Alexander Synaptic', lic: 'CC BY-SA 2.0' },
    cuchi: { by: 'Lars Curfs (Grashoofd)', lic: 'CC BY-SA 3.0 NL' },
    ducba: { by: 'Diego Delso', lic: 'CC BY-SA 3.0' },
    buudien: { by: 'Steffen Schmitz', lic: 'CC BY-SA 4.0' },
    opera: { by: 'Diego Delso', lic: 'CC BY-SA 3.0' },
    bitexco: { by: 'Diego Delso', lic: 'CC BY-SA 3.0' },
    vincom: { by: 'Steffen Schmitz', lic: 'CC BY-SA 4.0' },
    thung: { by: 'Chester Ho chesterho', lic: 'CC0' },
    benthanh: { by: 'Bahnfrend', lic: 'CC BY-SA 4.0' },
    chungtich: { by: 'Prenn', lic: 'CC BY-SA 3.0' },
    mekong: { by: 'Balon Greyjoy', lic: 'CC0' },
    hoian: { by: 'Steffen Schmitz', lic: 'CC BY-SA 4.0' },
    chuacau: { by: 'Steffen Schmitz', lic: 'CC BY-SA 4.0' },
    myson: { by: 'Philip Nalangan', lic: 'CC BY 4.0' },
    nguhanhson: { by: 'Kuroczynski', lic: 'CC BY-SA 4.0' },
    traque: { by: 'Andre Hospers', lic: 'CC BY 4.0' },
    haivan: { by: 'Steffen Schmitz', lic: 'CC BY-SA 4.0' },
    thienmu: { by: 'CEphoto, Uwe Aranas', lic: 'CC BY-SA 3.0' },
    daino: { by: 'Chainwit', lic: 'CC BY 4.0' },
    khaidinh: { by: 'Chainwit', lic: 'CC BY 4.0' },
    hanoi: { by: 'Jakub Hałun', lic: 'CC BY 4.0' },
    hoankiem: { by: 'Gary Todd', lic: 'CC0' },
    vanmieu: { by: 'Jakub Hałun', lic: 'CC BY 4.0' },
    lang: { by: 'CEphoto, Uwe Aranas', lic: 'CC BY-SA 3.0' },
    roi: { by: 'CEphoto, Uwe Aranas', lic: 'CC BY-SA 3.0' },
    hoalo: { by: 'David McKelvey', lic: 'CC BY 2.0' },
    battrang: { by: 'Steven C. Price', lic: 'CC BY-SA 4.0' },
    trangan: { by: 'Jakub Hałun', lic: 'CC BY 4.0' },
    hangmua: { by: 'Shyamal', lic: 'CC BY-SA 4.0' },
    halong: { by: 'Jakub Hałun', lic: 'CC BY 4.0' },
    mytho: { by: 'Yuqiao', lic: 'CC BY 4.0' },
    thoison: { by: 'Bùi Thụy Đào Nguyên', lic: 'CC BY-SA 3.0' },
    langco: { by: 'David McKelvey', lic: 'CC BY 2.0' },
    anbang: { by: 'Alexkom000', lic: 'CC BY 4.0' },
    mykhe: { by: 'Jpatokal', lic: 'CC BY-SA 4.0' },
    hoaicho: { by: 'Gary Todd', lic: 'CC0' },
    hoaiboat: { by: 'Kuroczynski', lic: 'CC BY-SA 4.0' },
    sastre: { by: 'Vuong Tri Binh', lic: 'CC BY-SA 4.0' },
    cocina: { by: 'Isabell Schulz', lic: 'CC BY-SA 2.0' },
    hueriver: { by: 'P. Hughes', lic: 'CC BY 4.0' },
    bunbo: { by: 'Baoothersks', lic: 'CC BY-SA 4.0' },
    saigonriver: { by: 'Radek Kucharski', lic: 'CC BY 2.0' },
    dantoc: { by: 'Daderot', lic: 'CC0' },
    tranquoc: { by: 'Jakub Hałun', lic: 'CC BY 4.0' },
    huevo: { by: 'David McKelvey', lic: 'CC BY 2.0' },
    tahien: { by: 'Christophe95', lic: 'CC BY-SA 4.0' },
    tamcoc: { by: 'Andre Hospers', lic: 'CC BY 4.0' },
    sungsot: { by: 'Jakub Hałun', lic: 'CC BY 4.0' },
    titop: { by: 'David Stanley', lic: 'CC BY 4.0' },
    crucero: { by: 'Arianos', lic: 'Dominio público' },
    sapa: { by: 'Eerin25', lic: 'CC0' },
    fansipan: { by: 'Christophe95', lic: 'CC BY-SA 4.0' },
    catcat: { by: 'Mickey Đại Phát', lic: 'CC BY-SA 4.0' },
    laochai: { by: 'Christophe95', lic: 'CC BY-SA 4.0' },
    hagiang: { by: 'Idan Robbins', lic: 'CC BY-SA 4.0' },
    mapileng: { by: 'Khánh Hmoong', lic: 'CC BY 2.0' },
    lungcu: { by: 'Vuong Tri Binh', lic: 'CC BY-SA 4.0' },
    duga: { by: 'NKSTTSSHNVN', lic: 'CC BY-SA 4.0' },
    catba: { by: 'Jakub Hałun', lic: 'CC BY 4.0' },
    lanha: { by: 'Velvet', lic: 'CC BY-SA 4.0' },
    maichau: { by: 'Shyamal', lic: 'CC BY-SA 4.0' },
    poom: { by: 'Shyamal', lic: 'CC BY-SA 4.0' },
    linhphuoc: { by: 'P. Hughes', lic: 'CC BY 4.0' },
    datanla: { by: 'thalling55', lic: 'CC BY 2.0' },
    dalat: { by: 'P. Hughes', lic: 'CC BY 4.0' },
    bana: { by: 'DvTor8303', lic: 'CC0' },
    culaocham: { by: 'Kok Leng Yeo', lic: 'CC BY 2.0' },
    cuadai: { by: 'Dragfyre', lic: 'CC BY-SA 3.0' },
    buivien: { by: 'Bahnfrend', lic: 'CC BY-SA 4.0' },
    baidinh: { by: 'Felix Nagel', lic: 'CC BY 2.0' },
    tuduc: { by: 'CEphoto, Uwe Aranas', lic: 'CC BY-SA 3.0' },
    hgroad: { by: 'Benjamin Smith', lic: 'CC BY-SA 4.0' }
  };

  /* Más fotos de cada lugar para la galería (clave de assets/img → [archivo, autor, licencia]); ver CREDITS.md */
  var GAL = {
    nguyenhue: [['nguyenhue-2', 'Steffen Schmitz', 'CC BY-SA 4.0'], ['nguyenhue-3', 'shankar s.', 'CC BY 2.0'], ['nguyenhue-4', 'Steffen Schmitz', 'CC BY-SA 4.0']],
    ngochoang: [['ngochoang-2', 'Kevin Decherf', 'CC BY-SA 2.0'], ['ngochoang-3', 'Gary Todd', 'CC0'], ['ngochoang-4', 'Gary Todd', 'CC0']],
    thienhau: [['thienhau-2', 'trungydang', 'CC BY 3.0'], ['thienhau-3', 'trungydang', 'CC BY 3.0'], ['thienhau-4', 'Christopher', 'CC BY 2.0']],
    cuchi: [['cuchi-2', 'Rudolph.A.Furtado', 'CC0'], ['cuchi-3', 'Andre Hospers', 'CC BY-SA 4.0']],
    ducba: [['ducba-2', 'son do', 'CC BY 2.0'], ['ducba-3', 'son do', 'CC BY 2.0'], ['ducba-4', '4512 Image Hosting', 'CC BY 2.0']],
    benthanh: [['benthanh-2', 'Diego Delso', 'CC BY-SA 3.0'], ['benthanh-3', 'Bahnfrend', 'CC BY-SA 4.0'], ['benthanh-4', 'Bahnfrend', 'CC BY-SA 4.0']],
    chungtich: [['chungtich-2', 'Sistak', 'CC BY-SA 2.0'], ['chungtich-3', 'Adam Jones Adam63', 'CC BY-SA 3.0']],
    hoian: [['hoian-2', 'Steffen Schmitz', 'CC BY-SA 4.0'], ['hoian-3', 'Steffen Schmitz', 'CC BY-SA 4.0'], ['hoian-4', 'Supanut Arunoprayote', 'CC BY 4.0']],
    chuacau: [['chuacau-2', 'Steffen Schmitz', 'CC BY-SA 4.0'], ['chuacau-3', 'katiebordner', 'CC BY 2.0'], ['chuacau-4', 'Chainwit', 'CC BY 4.0']],
    myson: [['myson-2', 'Chainwit', 'CC BY 4.0'], ['myson-3', 'Philip Nalangan', 'CC BY 4.0']],
    nguhanhson: [['nguhanhson-2', 'Muralikrishna m', 'CC BY-SA 4.0'], ['nguhanhson-3', 'Dominic Nelson', 'CC BY-SA 4.0']],
    traque: [['traque-2', 'Isabell Schulz', 'CC BY-SA 2.0'], ['traque-3', 'Isabell Schulz', 'CC BY-SA 2.0'], ['traque-4', 'Calmuziclover', 'CC BY 2.0']],
    haivan: [['haivan-2', 'Steffen Schmitz', 'CC BY-SA 4.0'], ['haivan-3', 'Steffen Schmitz', 'CC BY-SA 4.0'], ['haivan-4', 'Vyacheslav Argenberg', 'CC BY 4.0']],
    thienmu: [['thienmu-2', 'CEphoto, Uwe Aranas', 'CC BY-SA 3.0'], ['thienmu-3', 'Jean-Etienne Minh-Duy Poirrier', 'CC BY-SA 2.0']],
    daino: [['daino-2', 'Supanut Arunoprayote', 'CC BY 4.0'], ['daino-3', 'Suicasmo', 'CC BY-SA 4.0'], ['daino-4', 'P. Hughes', 'CC BY 4.0']],
    khaidinh: [['khaidinh-2', 'dronepicr', 'CC BY 2.0'], ['khaidinh-3', 'Mig Gilbert', 'CC BY-SA 2.0'], ['khaidinh-4', 'Mig Gilbert', 'CC BY-SA 2.0']],
    hanoi: [['hanoi-2', 'Jakub Hałun', 'CC BY 4.0'], ['hanoi-3', 'Richard Mortel', 'CC BY 2.0']],
    hoankiem: [['hoankiem-2', 'Turgidson', 'CC BY-SA 4.0'], ['hoankiem-3', 'Ltn12345', 'CC BY-SA 4.0'], ['hoankiem-4', 'Trung geo', 'CC BY-SA 4.0']],
    vanmieu: [['vanmieu-2', 'Daderot', 'CC0'], ['vanmieu-3', 'Jakub Hałun', 'CC BY 4.0'], ['vanmieu-4', 'Ltn12345', 'CC BY-SA 4.0']],
    lang: [['lang-2', 'Eric Pesik', 'CC BY-SA 2.0'], ['lang-3', 'thalling55', 'CC BY 2.0']],
    roi: [['roi-2', 'Gryffindor', 'CC BY-SA 3.0'], ['roi-3', 'Steven C. Price', 'CC BY-SA 4.0'], ['roi-4', 'She', 'Dominio público']],
    hoalo: [['hoalo-2', 'Clay Gilliland', 'CC BY-SA 2.0'], ['hoalo-3', 'Richard Mortel', 'CC BY 2.0'], ['hoalo-4', 'Richard Mortel', 'CC BY 2.0']],
    battrang: [['battrang-2', 'Steven C. Price', 'CC BY-SA 4.0'], ['battrang-3', 'Steven C. Price', 'CC BY-SA 4.0']],
    trangan: [['trangan-2', 'GieohatchoHaiLy', 'CC0'], ['trangan-3', 'Jakub Hałun', 'CC BY 4.0']],
    hangmua: [['hangmua-2', 'Shyamal', 'CC BY-SA 4.0'], ['hangmua-3', 'lumoplank', 'CC0']],
    halong: [['halong-2', 'Thomas Hirsch', 'CC BY-SA 3.0'], ['halong-3', 'Shyamal', 'CC BY-SA 4.0'], ['halong-4', 'Vyacheslav Argenberg', 'CC BY 4.0']],
    mytho: [['mytho-2', 'Esin Üstün', 'CC BY 2.0'], ['mytho-3', 'Martino pun', 'CC BY-SA 4.0']],
    thoison: [['thoison-2', 'Liliawuandpartners', 'CC BY-SA 4.0'], ['thoison-3', 'Yangyayut900317', 'CC BY-SA 4.0']],
    langco: [['langco-2', 'Vyacheslav Argenberg', 'CC BY 4.0'], ['langco-3', 'Steffen Schmitz', 'CC BY-SA 4.0'], ['langco-4', 'Khoitran1957', 'CC BY-SA 4.0']],
    anbang: [['anbang-2', 'Anton Zelenov', 'CC BY-SA 4.0'], ['anbang-3', 'Slyronit', 'CC BY-SA 4.0'], ['anbang-4', 'Slyronit', 'CC BY-SA 4.0']],
    mykhe: [['mykhe-2', 'Jpatokal', 'CC BY-SA 4.0'], ['mykhe-3', 'Christophe95', 'CC BY-SA 4.0']],
    hoaicho: [['hoaicho-2', 'Chainwit', 'CC BY 4.0'], ['hoaicho-3', 'Ekrem Canli', 'CC BY-SA 3.0'], ['hoaicho-4', 'Marc Osborn', 'CC BY 3.0']],
    hoaiboat: [['hoaiboat-2', 'Omar David Sandoval Sida', 'CC BY-SA 4.0'], ['hoaiboat-3', 'mishmoshimoshi', 'CC BY 2.0'], ['hoaiboat-4', 'Nguyen QuocTrung', 'CC BY-SA 4.0']],
    hueriver: [['hueriver-2', 'CEphoto, Uwe Aranas', 'CC BY-SA 3.0'], ['hueriver-3', 'CEphoto, Uwe Aranas', 'CC BY-SA 3.0']],
    bunbo: [['bunbo-2', 'Kham Tran', 'CC BY 3.0'], ['bunbo-3', 'TarnishedPath', 'CC BY-SA 4.0'], ['bunbo-4', 'pelican', 'CC BY-SA 2.0']],
    saigonriver: [['saigonriver-2', 'John Gremory', 'CC BY-SA 2.0'], ['saigonriver-3', 'Phi Phi Hoang', 'CC BY 2.0'], ['saigonriver-4', 'Diego Delso', 'CC BY-SA 3.0']],
    dantoc: [['dantoc-2', 'Nam Hy Hoàng Phong', 'CC BY 3.0'], ['dantoc-3', 'Daderot', 'CC0'], ['dantoc-4', 'Daderot', 'CC0']],
    tranquoc: [['tranquoc-2', 'Jakub Hałun', 'CC BY 4.0'], ['tranquoc-3', 'Jakub Hałun', 'CC BY 4.0']],
    huevo: [['huevo-2', 'travel oriented', 'CC BY-SA 2.0'], ['huevo-3', 'Newone', 'CC BY 4.0'], ['huevo-4', 'mmmmngai', 'CC BY-SA 2.0']],
    tahien: [['tahien-2', 'Ltn12345', 'CC BY-SA 4.0'], ['tahien-3', 'Ssuri', 'CC BY-SA 3.0']],
    tamcoc: [['tamcoc-2', 'travel oriented', 'CC BY-SA 2.0'], ['tamcoc-3', 'Vyacheslav Argenberg', 'CC BY 4.0'], ['tamcoc-4', 'Tuan Mai', 'CC BY 2.0']],
    sungsot: [['sungsot-2', 'Jakub Hałun', 'CC BY 4.0'], ['sungsot-3', 'Jakub Hałun', 'CC BY 4.0']],
    titop: [['titop-2', 'Steffen Schmitz', 'CC BY-SA 4.0'], ['titop-3', 'Mig Gilbert', 'CC BY-SA 2.0']],
    crucero: [['crucero-2', 'aschaf', 'CC BY 2.0'], ['crucero-3', 'Adam Jones Adam63', 'CC BY-SA 3.0'], ['crucero-4', 'David Tennent, Zeugma fr', 'Dominio público']],
    fansipan: [['fansipan-2', 'Vivu Vietnam', 'CC BY-SA 4.0'], ['fansipan-3', 'Vivu Vietnam', 'CC BY-SA 4.0'], ['fansipan-4', 'Vivu Vietnam', 'CC BY-SA 4.0']],
    sapa: [['sapa-2', 'Christophe95', 'CC BY-SA 4.0'], ['sapa-3', 'JakobHosp', 'CC BY 4.0'], ['sapa-4', 'JakobHosp', 'CC BY 4.0']],
    cocina: [['cocina-2', 'Isabell Schulz', 'CC BY-SA 2.0'], ['cocina-3', 'Isabell Schulz', 'CC BY-SA 2.0']],
    sastre: [['sastre-2', 'Fa2f', 'CC BY 3.0']],
    mekong: [['mekong-2', 'McKay Savage', 'CC BY 2.0'], ['mekong-3', 'Jim Bendon', 'CC BY-SA 2.0'], ['mekong-4', 'David Stanley', 'CC BY 4.0']],
    laochai: [['laochai-2', 'JakobHosp', 'CC BY 4.0'], ['laochai-3', 'JakobHosp', 'CC BY 4.0'], ['laochai-4', 'Andre Hospers', 'CC BY 4.0']],
    hagiang: [['hagiang-2', 'Velvet', 'CC BY-SA 4.0'], ['hagiang-3', 'Vuong Tri Binh', 'CC BY-SA 4.0']],
    mapileng: [['mapileng-2', 'Hoach Le Dinh', 'CC0'], ['mapileng-3', 'Khoitran1957', 'CC BY-SA 4.0'], ['mapileng-4', 'minhphuc_99kdd', 'CC0']],
    lungcu: [['lungcu-2', 'Leminhel', 'Dominio público'], ['lungcu-3', 'Bich Le', 'CC BY 3.0'], ['lungcu-4', 'trungydang', 'CC BY 3.0']],
    catba: [['catba-2', 'Jakub Hałun', 'CC BY 4.0'], ['catba-3', 'Shyamal', 'CC BY-SA 4.0']],
    lanha: [['lanha-2', 'Velvet', 'CC BY-SA 4.0'], ['lanha-3', 'Christophe95', 'CC BY-SA 4.0']],
    catcat: [['catcat-2', 'Jakub Hałun', 'CC BY 4.0'], ['catcat-3', 'Jakub Hałun', 'CC BY 4.0'], ['catcat-4', 'Dragfyre', 'CC BY-SA 3.0']],
    duga: [['duga-2', 'BacLuong', 'Dominio público']],
    maichau: [['maichau-2', 'Shyamal', 'CC BY-SA 4.0'], ['maichau-3', 'Viethavvh', 'Dominio público']],
    poom: [['poom-2', 'Steven C. Price', 'CC BY-SA 4.0'], ['poom-3', 'Franzfoto', 'CC BY-SA 3.0'], ['poom-4', 'RG72', 'CC BY-SA 4.0']],
    linhphuoc: [['linhphuoc-2', 'Diane Selwyn', 'Dominio público'], ['linhphuoc-3', 'Tran Anh Khoa (zorrotran)', 'CC BY-SA 2.0']],
    datanla: [['datanla-2', 'Du Tran', 'CC BY 2.0'], ['datanla-3', 'thalling55', 'CC BY 2.0']],
    dalat: [['dalat-2', 'Tuong Lam Photos', 'CC BY-SA 4.0'], ['dalat-3', 'EA', 'CC BY-SA 4.0'], ['dalat-4', 'Diane Selwyn', 'CC BY-SA 3.0']],
    bana: [['bana-2', 'Vivu Vietnam', 'CC BY-SA 4.0'], ['bana-3', 'Vivu Vietnam', 'CC BY-SA 4.0'], ['bana-4', 'lumoplank', 'CC0']],
    culaocham: [['culaocham-2', 'Lê Thy', 'Dominio público'], ['culaocham-3', 'Theguywithkpdomain', 'CC0'], ['culaocham-4', 'Bùi Đình Thiêm', 'CC BY-SA 3.0']],
    cuadai: [['cuadai-2', 'Dragfyre', 'CC BY-SA 3.0'], ['cuadai-3', 'marfis75', 'CC BY-SA 2.0']],
    buivien: [['buivien-2', 'Christophe95', 'CC BY-SA 4.0'], ['buivien-3', 'Vinnie Cartabiano', 'CC BY 2.0']],
    baidinh: [['baidinh-2', 'Kien1980v', 'Dominio público'], ['baidinh-3', 'Kien1980v', 'Dominio público'], ['baidinh-4', 'Kien1980v', 'Dominio público']],
    tuduc: [['tuduc-2', 'CEphoto, Uwe Aranas', 'CC BY-SA 3.0'], ['tuduc-3', 'CEphoto, Uwe Aranas', 'CC BY-SA 3.0'], ['tuduc-4', 'thalling55', 'CC BY 2.0']],
    hgroad: [['hgroad-2', 'Eshlee2019', 'CC BY-SA 4.0'], ['hgroad-3', 'trungydang', 'CC BY 3.0']]
  };

  /* Foto de los puntos que solo aparecen en las alternativas (clave del punto → archivo de assets/img) */
  var XIMG = {
    sapa: 'sapa',
    fansipan: 'fansipan',
    catcat: 'catcat',
    laochai: 'laochai',
    hg: 'hagiang',
    quanba: 'hgroad',
    yenminh: 'hgroad',
    dongvan: 'hgroad',
    lungcu: 'lungcu',
    meovac: 'mapileng',
    duga: 'duga',
    catba: 'catba',
    viethai: 'catba',
    lanha: 'lanha',
    mc: 'maichau',
    poom: 'poom',
    linhphuoc: 'linhphuoc',
    datanla: 'datanla',
    dalat: 'dalat',
    bana: 'bana',
    clc: 'culaocham',
    cuadai: 'cuadai',
    baidinh: 'baidinh',
    tuduc: 'tuduc',
    buivien: 'buivien'
  };

  var EVP = {
    vie5: [null, null],
    sab6: ['sgn', 'hsg', null, 'ducba', 'nguyenhue', null],
    dom7: [null, 'cuchi', 'cuchi', null, 'takashimaya', null, 'opera', 'bitexco', null],
    lun8: ['sgn', null, 'dad', null, 'hdn', 'nguhanhson', 'linhung', 'mykhe', 'hdn'],
    mar9: ['hdn', 'bana', 'bana', 'bana', 'hh', 'ben', null],
    mie10: [null, 'myson', null, 'hoian', 'thung', null, 'hoian'],
    jue11: [null, 'hhue', null, null, 'bunbo'],
    vie12: ['daino', null, 'thienmu', null, null],
    sab13: [null, null, 'tuduc', 'khaidinh', null, null, 'hui', null, 'hh2', null],
    dom14: ['hoankiem', 'vanmieu', null, 'lang', 'huevo', 'roi', null],
    lun15: [null, null, 'hnb', 'trangan', null, 'hangmua', 'hnb', null],
    mar16: [null, 'hl', 'hsung', 'ancla', null],
    mie17: [null, 'titop', null, 'hh2', null],
    jue18: ['dantoc', 'tranquoc', 'hoalo', null, 'tahien', 'tahien'],
    vie19: ['battrang', null, null, null, null],
    sab20: [null, null, null, null, 'benthanh', 'chungtich', 'ngochoang', 'sgn'],
    dom21: [null, null]
  };

  var ALTS = [
    { id: 'comp-hoian', kind: 'add', grp: 'Compras', title: 'Compras en Hội An', s: 'Linternas de seda, zapatos de cuero a medida y seda, en una tarde sin prisa.',
      days: { mie10: { ev: [['17:30', 'Compras en Hội An: linternas, cuero y seda', 'Linternas de seda plegables (€3–10), zapatos y bolsos de cuero a medida (€25–50), seda y cerámica. Regatead con una sonrisa: se baja un 20–30%. Se hace entre el sastre y el atardecer.', 'note:Compras aparte; unos €30–70']] } } },
    { id: 'comp-hn', img: ['hanoi', 'hoankiem'], kind: 'add', grp: 'Compras', title: 'Compras en el Old Quarter de Hà Nội', s: 'Seda, café, té y lacados en las calles de los gremios.',
      days: { mie17: { ev: [['16:30', 'Compras: Hàng Gai, Hàng Bông y Đồng Xuân', 'Hàng Gai es la calle de la seda y los bordados; Hàng Bông, de tejidos y ropa; Đồng Xuân, el mercado cubierto mayorista (cierra hacia las 18:00). Café en grano, té y lacados como regalo.', 'note:Compras aparte; unos €30–80']] } } },
    { id: 'comp-sgn', kind: 'add', grp: 'Compras', title: 'Compras en el Distrito 1 de Ho Chi Minh', s: 'Centros comerciales y mercados antes de volar.',
      days: { sab20: { ev: [['17:30', 'Compras: Takashimaya, Saigon Square y Đồng Khởi', 'Saigon Square es de regateo (ropa, bolsos, souvenirs); Takashimaya y Vincom, de precio fijo y con aire acondicionado. Las maletas se quedan en la habitación de día.', 'trans:3,note:Compras aparte; unos €30–80']] } } },

    { id: 'fiesta-sgn', kind: 'add', grp: 'Salir de fiesta', title: 'Última noche en Bùi Viện (Ho Chi Minh)', s: 'La calle de la fiesta de Ho Chi Minh antes del vuelo de madrugada.',
      days: { sab20: { ev: [['20:00', 'Copas y música en Bùi Viện y Phạm Ngũ Lão', 'Calle peatonal con bares, música en directo y comida callejera: la zona de fiesta más animada de la ciudad, con rooftops a 10 min. El vuelo a Madrid sale a las 2:30: salid de la calle hacia las 21:45 para el traslado de las 22:00.', 'food:12']] } } },

    { id: 'mekong-full', kind: 'swap', grp: 'Excursiones desde Ho Chi Minh', title: 'Solo el delta del Mekong (día completo)', s: 'Sin Củ Chi ni campo de tiro: día entero en el delta, con Thới Sơn, finca y huertos de cocoteros de Bến Tre.',
      days: { dom7: { ev: [
        ['7:30', 'Salida hacia Mỹ Tho', 'Excursión de día completo con recogida en el hotel; 70 km por autopista, unas 2 h.', 'act:30'],
        ['10:00', 'Barco por el río Tiền y la isla Thới Sơn', 'Lancha entre islas, talleres de caramelo de coco y miel, y paseo en sampán.', ''],
        ['12:30', 'Almuerzo en una finca', 'Pescado oreja de elefante frito, rollitos y fruta tropical.', 'note:Incluido en la excursión'],
        ['14:30', 'Huertos de cocoteros en Bến Tre', 'Carro de caballos, bici entre cocoteros y música tradicional.', ''],
        ['17:30', 'Regreso a Ho Chi Minh', 'Llegada hacia las 19:30.', ''],
        ['20:00', 'Cena en el Distrito 1', 'Cơm tấm o bún thịt nướng.', 'food:10']
      ], ex: { food: 6 }, room: 55, n: 'Distrito 1, Ho Chi Minh' } } },
    { id: 'dalat', kind: 'swap', grp: 'Excursiones desde Ho Chi Minh', title: 'Đà Lạt y la pagoda de las botellas', s: 'Excursión en avión para ver Linh Phước, la «pagoda de las botellas». Madrugón y dos vuelos, sin cambiar de hotel.',
      days: { dom7: { ev: [
        ['5:00', 'Salida al aeropuerto de Tân Sơn Nhất', 'El vuelo sale hacia las 7:00–7:30. Comprobad los horarios de Vietjet, Vietnam Airlines o Bamboo y comprad pronto: en Tết suben.', 'trans:7'],
        ['7:30', 'Vuelo Ho Chi Minh → Đà Lạt (Liên Khương)', 'Una hora de vuelo. El aeropuerto está a ~30 km de la ciudad: taxi o bus, unos 40 min.', 'fly:45'],
        ['9:30', 'Pagoda Linh Phước (la de las botellas)', 'También llamada Ve Chai: fachada y esculturas cubiertas de cristal, porcelana y botellas rotas, con un dragón hecho con unas 12.000 botellas. Está en Trại Mát, a las afueras de Đà Lạt. Dedicadle 1–2 h; abre hacia las 8:00–17:00.', 'trans:10'],
        ['12:00', 'Almuerzo en Đà Lạt', 'Bánh căn o lẩu gà lá é. La ciudad está a 1.500 m: fresco (12–22 °C).', 'food:8'],
        ['14:00', 'Cascada de Datanla y paseo por el centro', 'Cascada con toboganes y mirador; después el mercado de Đà Lạt y el lago Xuân Hương.', 'act:6'],
        ['17:30', 'Vuelo Đà Lạt → Ho Chi Minh', 'Reservad la vuelta para última hora de la tarde. Llegada hacia las 19:00.', 'fly:45'],
        ['20:30', 'Cena en el Distrito 1', 'Cenad cerca del hotel.', 'food:8']
      ], ex: { food: 4 }, room: 55, n: 'Distrito 1, Ho Chi Minh' } } },

    { id: 'catba', kind: 'swap', grp: 'Cruceros', title: 'Crucero eco en Lan Hạ y Cát Bà', s: 'En vez de Hạ Long: bahía de Lan Hạ, más tranquila y limpia, con un operador ecológico y kayak entre los karst.', noadd: true,
      days: {
        mar16: { ev: [
          ['7:30', 'Salida hacia Hải Phòng y Cát Bà', 'Coche con conductor ~2 h 45 min hasta el puerto de Đình Vũ y ferry rápido a Cát Bà (~45 min), o el shuttle del propio crucero.', 'trans:45'],
          ['12:30', 'Embarque en un crucero eco', 'Elegid un operador con política sin plásticos de un solo uso, agua tratada y flota moderna (Bhaya y su barco The Au Co se anuncian así; confirmadlo al reservar). Lan Hạ está menos masificada que Hạ Long.', 'note:Incluido en el crucero'],
          ['14:30', 'Kayak y aldea de Việt Hải', 'Kayak entre karst y paseo por la aldea de Việt Hải, en el parque nacional de Cát Bà.', 'note:Incluido en el crucero'],
          ['17:30', 'Atardecer y cena a bordo', 'Noche fondeados en Lan Hạ.', 'note:Incluido en el crucero']
        ], ex: { food: 5 }, room: 220, n: 'cabina doble en crucero eco de Lan Hạ' },
        mie17: { ev: [
          ['6:30', 'Tai chi y desayuno a bordo', 'En cubierta, con la bahía entre la bruma.', 'note:Incluido en el crucero'],
          ['9:30', 'Desembarco en Cát Bà', 'Último paseo en barco y regreso al puerto.', 'note:Incluido en el crucero'],
          ['11:30', 'Regreso a Hà Nội', 'Ferry y shuttle: ~4 h 30 min; llegada hacia las 16:00.', 'trans:12'],
          ['16:30', 'Check-in en el Old Quarter', '', ''],
          ['19:30', 'Cena en el Old Quarter', 'Bún chả o phở.', 'food:10']
        ], ex: { food: 4 }, room: 52, n: 'Old Quarter, Hà Nội' } } },

    { id: 'maichau', kind: 'swap', grp: 'Escapadas al norte', title: 'Valle de Mai Châu', s: 'Excursión de un día desde Hà Nội: arrozales, aldeas thái y bici por el valle.', noadd: true,
      days: { jue18: { ev: [
        ['7:30', 'Salida hacia Mai Châu', 'Coche con conductor, ~3 h (135 km). Parada en el paso de Thung Khe, con vistas al valle.', 'trans:45'],
        ['11:00', 'Aldeas thái de Poom Coong y Lác', 'Casas sobre pilotes, telares y arrozales verdes; tejidos de colores como souvenir.', 'act:3'],
        ['13:00', 'Almuerzo thái', 'Arroz glutinoso, pollo de la huerta y verduras de la zona.', 'food:8'],
        ['15:00', 'Bici entre arrozales', 'Alquiler de bici por los caminos del valle.', 'act:2'],
        ['16:30', 'Regreso a Hà Nội', 'Llegada hacia las 19:30.', ''],
        ['19:30', 'Cena en el Old Quarter', '', 'food:10']
      ], ex: { food: 4 }, room: 52, n: 'Old Quarter, Hà Nội' } } },
    { id: 'sapa', pref: true, kind: 'swap', grp: 'Escapadas al norte', title: 'Sa Pa y Fansipan (17–19)', s: 'Dos noches en Sa Pa: traslado directo tras el crucero, Fansipan el 18 y segunda oportunidad el 19 antes de regresar a Hà Nội.', noadd: true, 
      days: {
        mie17: { ev: [
          ['10:30', 'Desembarco en Hạ Long', 'Hora orientativa: confirmad con el crucero cuándo estaréis en tierra con equipaje y el puerto exacto.', 'note:Incluido en el crucero'],
          ['13:00', 'Autobús directo a Sa Pa', 'Salida orientativa, no confirmada para el 17: calculad 8–9 h. Confirmad el punto de recogida y la conexión antes de reservar; alternativa vía Hà Nội.', 'trans:45'],
          ['22:00', 'Llegada y descanso en Sa Pa', 'Avisad al hotel de la llegada tardía y confirmad calefacción.', 'food:10']
        ], ex: { food: 4 }, room: 40, n: 'hotel en Sa Pa' },
        jue18: { ev: [
          ['8:00', 'Fansipan en teleférico', 'Reservad varias horas. Confirmad horarios y mantenimiento; abrigo y margen por niebla o viento.', 'act:32'],
          ['13:00', 'Almuerzo y tarde flexible', 'Descanso o paseo corto por Sa Pa si el tiempo acompaña.', 'food:10'],
          ['19:30', 'Cena y segunda noche en Sa Pa', 'La mañana siguiente queda disponible como segunda oportunidad.', 'food:10']
        ], ex: { food: 4 }, room: 40, n: 'hotel en Sa Pa' },
        vie19: { ev: [
          ['8:00', 'Fansipan: segunda oportunidad', 'Si no pudisteis subir el 18, intentadlo por la mañana. Un cierre prolongado puede impedir llegar al autobús.', ''],
          ['14:00', 'Autobús Sa Pa → Hà Nội', 'Horario orientativo: confirmad salida del 19, equipaje y margen tras el teleférico. Contad unas 6–6,5 h.', 'trans:27'],
          ['21:00', 'Llegada y noche en Hà Nội', 'Descansad antes del vuelo interno del día 20.', 'food:10']
        ], ex: { food: 4 }, room: 52, n: 'Old Quarter, Hà Nội' } } },
    { id: 'hagiang', kind: 'swap', grp: 'Escapadas al norte', title: 'Hà Giang Loop (3 días en moto)', s: 'Sustituye el crucero de Hạ Long y los días en Hà Nội (16–19): montañas del extremo norte con easy rider. Es lo más duro del viaje.', noadd: true,
      days: {
        mar16: { ev: [
          ['7:30', 'Ninh Bình → Hà Nội', 'Coche con conductor, ~2 h.', 'trans:20'],
          ['10:30', 'Autobús limousine Hà Nội → Hà Giang', '~6 h por la autopista de Tuyên Quang. Se reserva con un día de antelación.', 'trans:10'],
          ['17:00', 'Check-in, permiso y reunión con el easy rider', 'El permiso de la zona ronda 260.000 ₫ (~€9) y suele gestionarlo el operador.', 'act:9'],
          ['19:30', 'Cena en Hà Giang', '', 'food:6']
        ], ex: { food: 3 }, room: 25, n: 'hotel en Hà Giang' },
        mie17: { ev: [
          ['8:00', 'Hà Giang → Quản Bạ (Montañas Gemelas) → Yên Minh', 'Primer día de ruta con un conductor (easy rider): bosque de pinos y curvas. El paquete de 3 días incluye moto con conductor, gasolina y seguro.', 'act:230'],
          ['12:30', 'Almuerzo en Yên Minh', '', 'food:6'],
          ['15:00', 'Llegada a Đồng Văn', 'Casco antiguo y mercado; si es Tết, mucho cierra.', ''],
          ['19:00', 'Cena y noche en un homestay', '', 'food:6']
        ], ex: { food: 3 }, room: 18, n: 'homestay en Đồng Văn' },
        jue18: { ev: [
          ['8:00', 'Đồng Văn → torre de la bandera de Lũng Cú', 'Extremo norte de Vietnam, frontera con China.', ''],
          ['11:00', 'Mèo Vạc y paso de Mã Pí Lèng', 'Una de las carreteras más espectaculares del país, sobre el cañón del río Nho Quế. Hay paseo en barco opcional.', 'act:8'],
          ['13:00', 'Almuerzo en Mèo Vạc', '', 'food:6'],
          ['16:00', 'Llegada a Du Già', 'Valle de arrozales y casas de piedra.', ''],
          ['19:00', 'Cena y noche en un homestay', '', 'food:6']
        ], ex: { food: 3 }, room: 18, n: 'homestay en Du Già' },
        vie19: { ev: [
          ['8:00', 'Du Già → Bắc Mê → Hà Giang', 'Último tramo en moto por carreteras de montaña.', ''],
          ['13:00', 'Almuerzo en Hà Giang', '', 'food:6'],
          ['14:30', 'Autobús limousine Hà Giang → Hà Nội', '~6 h; llegada hacia las 20:30. Mejor no apurar: al día siguiente se sale a las 6:45 hacia el aeropuerto.', 'trans:10'],
          ['21:00', 'Cena en el Old Quarter', '', 'food:8']
        ], ex: { food: 3 }, room: 52, n: 'Old Quarter, Hà Nội' } } },
    { id: 'vie5-esim', img: ['nguyenhue'], kind: 'add', grp: 'Antes y después del vuelo', title: 'Comprar la eSIM antes de salir', s: 'Datos nada más aterrizar, sin colas de madrugada.',
      days: { vie5: { ev: [['19:00', 'Comprar la eSIM de Vietnam', 'Se compra y se instala en casa (Airalo, Holafly u operadores locales); se activa al aterrizar. Os servirá para Grab y mapas a la 1:10 de la madrugada.', 'act:8']] } } },
    { id: 'dom21-sala', img: ['saigonriver', 'nguyenhue'], kind: 'add', grp: 'Antes y después del vuelo', title: 'Sala VIP o ducha en SGN', s: 'Descansar y ducharse antes de 24 h de viaje.',
      days: { dom21: { ev: [['0:30', 'Sala VIP o ducha en el aeropuerto de SGN', 'Muchas salas aceptan pase de día (~€20–30) con buffet, ducha y sillones. Útil tras la noche en Ho Chi Minh.', 'act:25']] } } },

    { id: 'sab6-masaje', img: ['nguyenhue', 'thienhau'], kind: 'add', grp: 'Ho Chi Minh', title: 'Masaje tras el viaje', s: 'Una hora de masaje para soltar el jet lag, en mùng 1.',
      days: { sab6: { ev: [['16:00', 'Masaje de una hora', 'Muchos spas abren en Tết (con recargo). Reservad por teléfono o por la app del hotel.', 'act:15']] } } },
    { id: 'sab6-relax', img: ['nguyenhue', 'saigonriver'], kind: 'swap', grp: 'Ho Chi Minh', title: 'Día de descanso por el jet lag', s: 'Plan tranquilo: desayuno tardío, spa y paseo, en vez de los templos de Chợ Lớn.',
      days: { sab6: { ev: [
        ['10:30', 'Desayuno tardío y café', 'Ya habéis dormido poco: phở o bánh mì sin prisa en el hotel o en un café abierto.', 'food:8'],
        ['12:30', 'Spa o masaje', 'Una hora de masaje o un baño en la piscina del hotel.', 'act:15'],
        ['15:30', 'Paseo por Nguyễn Huệ y la calle de las flores', 'Flores de mai amarilla y bonsáis; id al atardecer.', ''],
        ['19:30', 'Cena junto al río Sài Gòn', 'Muelle de Bạch Đằng y terrazas del Distrito 1.', 'food:15']
      ], ex: { food: 8 }, room: 55, n: 'Distrito 1, Ho Chi Minh' } } },

    { id: 'mie10-cocina', img: ['cocina', 'traque', 'thung'], kind: 'swap', grp: 'Hội An y Đà Nẵng', title: 'Trà Quế, clase de cocina y barcas de cesta', s: 'En vez de Mỹ Sơn: un día de campo y cocina sin salir de Hội An.', noadd: true,
      days: { mie10: { ev: [
        ['8:30', 'Bici entre arrozales hasta Trà Quế', 'Aldea de huertos a 4 km, con el agricultor.', 'act:3'],
        ['10:00', 'Clase de cocina', 'Mercado y clase de cao lầu, bánh xèo y rollitos. En Tết, confirmad que la escuela abre.', 'act:25'],
        ['14:00', 'Barca de cestas en Cẩm Thanh', 'Remad entre cocoteros de agua en una barca de bambú.', 'act:8,trans:4'],
        ['17:30', 'Compras de despedida', 'Linternas, seda y souvenirs, regateando.', 'note:Compras aparte'],
        ['19:30', 'Cena de despedida de Hội An', 'Terraza junto al río.', 'food:15'],
        ['21:30', 'Copas junto al río en Hội An', 'Mañana se sale a las 8:30.', 'food:12']
      ], ex: { food: 6 }, room: 55, n: 'Hội An' } } },
    { id: 'mie10-champan', kind: 'swap', grp: 'Hội An y Đà Nẵng', title: 'Isla Cù Lao Chàm: snorkel', s: 'Día de lancha y snorkel en una reserva marina frente a Hội An.',
      days: { mie10: { ev: [
        ['8:00', 'Lancha rápida a Cù Lao Chàm', 'Salida desde el muelle de Cửa Đại, ~30 min. Estado del mar variable en febrero: se cancela si hay oleaje.', 'act:30'],
        ['10:00', 'Snorkel y playa', 'Aguas claras en una reserva de la biosfera; equipo incluido.', 'note:Incluido en la excursión'],
        ['12:30', 'Almuerzo de marisco en la isla', '', 'food:10'],
        ['15:30', 'Regreso a Hội An', '', ''],
        ['19:30', 'Cena de despedida de Hội An', '', 'food:15']
      ], ex: { food: 5 }, room: 55, n: 'Hội An' } } },

    { id: 'jue11-tren', kind: 'swap', grp: 'Huế', title: 'Tren de Đà Nẵng a Huế', s: 'Cambia el coche directo por el tren panorámico, más barato.',
      days: { jue11: { ev: [
        ['8:30', 'Salida hacia la estación de Đà Nẵng', 'Taxi o Grab, ~45 min desde Hội An. Comprad el billete con antelación: en Tết hay menos plazas.', 'trans:8'],
        ['10:30', 'Tren Đà Nẵng → Huế', '2 h 30–3 h con vistas al mar y al paso de Hải Vân. Asiento blando, ~€6.', 'trans:6'],
        ['13:30', 'Almuerzo y check-in en Huế', '', 'food:10'],
        ['17:30', 'Paseo junto al río Perfume', 'Puente Trường Tiền al atardecer.', ''],
        ['19:00', 'Cena de cocina de Huế', 'Bún bò Huế, bánh bèo y nem lụi.', 'food:10']
      ], ex: { food: 5 }, room: 45, n: 'Huế' } } },

    { id: 'dom14-comida', img: ['huevo', 'hanoi'], kind: 'add', grp: 'Hà Nội', title: 'Tour de comida callejera', s: 'Probar bún chả, phở cuốn y bánh cuốn con un guía local.',
      days: { dom14: { ev: [['11:30', 'Tour de comida callejera por el Old Quarter', 'Tres horas con guía y 5–6 paradas: bún chả, phở cuốn, bánh cuốn y cà phê trứng. Sustituye al almuerzo.', 'act:25']] } } },
    { id: 'dom14-tranvia', img: ['hanoi', 'hoankiem'], kind: 'add', grp: 'Hà Nội', title: 'Paseo en ciclo por el Old Quarter', s: 'Recorrer las 36 calles en triciclo con conductor.',
      days: { dom14: { ev: [['15:30', 'Paseo en cyclo por el Old Quarter', '45–60 min en triciclo. Fijad el precio de antemano (€10–15 por vehículo).', 'trans:7']] } } },

    { id: 'lun15-tamcoc', kind: 'swap', grp: 'Ninh Bình', title: 'Tam Cốc en barca (en vez de Tràng An)', s: 'Barca remada con los pies entre arrozales y cuevas bajas.',
      days: { lun15: { ev: [
        ['8:00', 'Salida hacia Ninh Bình', 'Coche privado de puerta a puerta, ~2 h.', 'trans:20'],
        ['10:30', 'Check-in temprano en el hotel de Ninh Bình', 'Confirmad el acceso a las 10:30; si no está disponible, dejad las maletas y completad el check-in al volver.', ''],
        ['11:00', 'Tam Cốc en barca', '2 h entre arrozales y tres cuevas bajas; los barqueros reman con los pies.', 'act:9'],
        ['13:30', 'Almuerzo', 'Cabra de montaña o pescado de río.', 'food:9'],
        ['15:00', 'Hang Múa', '500 escalones hasta el mirador.', 'act:4'],
        ['17:30', 'Descanso y paseo en bici', 'Si la habitación no estaba lista por la mañana, completad el check-in ahora.', 'trans:2'],
        ['19:30', 'Cena casera', '', 'food:8']
      ], ex: { food: 5 }, room: 50, n: 'hotel en Tam Cốc, Ninh Bình' } } },
    { id: 'lun15-baidinh', kind: 'add', grp: 'Ninh Bình', title: 'Pagoda de Bái Đính', s: 'El complejo budista más grande del sudeste asiático.',
      days: { lun15: { ev: [['16:30', 'Pagoda de Bái Đính', 'Complejo con corredores de arhats y budas gigantes; a 10 min de Tràng An. Dedicadle 1–1,5 h.', 'act:3,trans:4']] } } }
,
    { id: 'sab6-tet', img: ['nguyenhue', 'ducba'], kind: 'swap', grp: 'Plan B por el Tết', title: 'Mùng 1 con los templos cerrados: miradores y centros comerciales', s: 'Si Chợ Lớn y las pagodas están cerrados o abarrotados: Ópera, Landmark 81 y centros comerciales abiertos, con la calle de las flores al atardecer.',
      days: { sab6: { ev: [
        ['10:30', 'Desayuno tardío en el hotel', 'Muchos cafés y restaurantes cierran en mùng 1: el desayuno del hotel es lo más seguro.', 'food:8'],
        ['12:00', 'Paseo exterior: Ópera, Ayuntamiento, Correos y Notre-Dame', 'Se ven por fuera aunque estén cerrados por dentro; con calles casi vacías, es el día ideal para pasear por el Distrito 1.', ''],
        ['14:00', 'Almuerzo en un centro comercial', 'Vincom y Saigon Centre suelen abrir; comprobadlo la víspera.', 'food:12'],
        ['15:30', 'Mirador del Landmark 81 (SkyView) o del Bitexco', 'Vistas de la ciudad y del río Sài Gòn; confirmad el horario de Tết antes de ir.', 'act:15,trans:5'],
        ['17:30', 'Calle de las flores de Nguyễn Huệ', 'Es la gran fiesta del Tết y está abierta al público.', ''],
        ['19:30', 'Cena en el hotel o en un restaurante reservado', 'Reservad desde ya: en mùng 1 casi todo está cerrado.', 'food:20']
      ], ex: { food: 8 }, room: 55, n: 'Distrito 1, Ho Chi Minh' } } },
    { id: 'sab6-cena', img: ['saigonriver', 'nguyenhue'], kind: 'add', grp: 'Plan B por el Tết', title: 'Cena reservada en el hotel', s: 'Cena segura en mùng 1, cuando casi todo cierra.',
      days: { sab6: { ev: [['20:00', 'Cena reservada en el restaurante del hotel', 'Reservad antes de viajar. Menús de Tết con bánh chưng, carne estofada y sopa de melón amargo.', 'food:20']] } } },
    { id: 'dom7-privado', kind: 'swap', grp: 'Plan B por el Tết', title: 'Delta del Mekong en coche privado', s: 'Si las excursiones en grupo no salen en mùng 2: coche con conductor a Mỹ Tho y Bến Tre, a vuestro ritmo.',
      days: { dom7: { ev: [
        ['7:30', 'Salida en coche privado hacia Mỹ Tho', 'Coche con conductor (€70–100 por coche; el precio sube en Tết). Reservad con antelación y confirmad que el barquero trabaja.', 'trans:40'],
        ['10:00', 'Barco por el río Tiền y la isla Thới Sơn', 'Pagad la lancha en el muelle: la excursión organizada no hace falta.', 'act:10'],
        ['12:30', 'Almuerzo en una finca', 'Si está cerrada, comida en Mỹ Tho; llevad efectivo.', 'food:10'],
        ['14:30', 'Huertos de cocoteros en Bến Tre', 'Paseo y canales; en Tết algunas casas están cerradas.', 'act:4'],
        ['17:30', 'Regreso a Ho Chi Minh', 'Llegada hacia las 19:30.', ''],
        ['20:00', 'Cena en el Distrito 1', 'Reservad: muchos locales siguen cerrados.', 'food:12']
      ], ex: { food: 6 }, room: 55, n: 'Distrito 1, Ho Chi Minh' } } },
    { id: 'dom7-ciudad', img: ['saigonriver', 'nguyenhue'], kind: 'swap', grp: 'Plan B por el Tết', title: 'Mùng 2 en la ciudad: Thảo Điền, spa y río', s: 'Si no hay excursiones al delta: día tranquilo en Ho Chi Minh, con spa y un paseo en barco por el río.',
      days: { dom7: { ev: [
        ['9:30', 'Desayuno y café en Thảo Điền', 'Barrio de cafés internacionales y tiendas, con más locales abiertos que el centro.', 'food:10,trans:4'],
        ['12:00', 'Spa o masaje', 'Una hora de masaje (€15–20); reservad.', 'act:18'],
        ['15:00', 'Paseo en barco por el río Sài Gòn', 'Barco turístico desde Bạch Đằng, 1 h 30 min.', 'act:12'],
        ['19:00', 'Cena en el Distrito 1', 'Reservada con antelación.', 'food:15']
      ], ex: { food: 5 }, room: 55, n: 'Distrito 1, Ho Chi Minh' } } },
    { id: 'mar9-tet', img: ['hoian', 'cuadai', 'chuacau'], kind: 'swap', grp: 'Plan B por el Tết', title: 'Sin Bà Nà: Hội An, bici y playa', s: 'Si no apetecen las colas del festivo: directos a Hội An, con bici, playa y atardecer.',
      days: { mar9: { ev: [
        ['8:30', 'Salida de Đà Nẵng', 'Check-out y coche con conductor, con las maletas.', 'trans:8'],
        ['10:00', 'Llegada a Hội An y check-in', '', ''],
        ['12:30', 'Almuerzo en un restaurante abierto', 'Mirad las valoraciones recientes: en Tết abren pocos.', 'food:10'],
        ['14:30', 'Bici hasta la playa de An Bàng', 'Paseo de 5 km entre arrozales y chiringuitos.', 'trans:2'],
        ['17:30', 'Atardecer en el río Hoài', 'Barcas con farolillos.', 'act:4'],
        ['19:30', 'Cena junto al río', '', 'food:12']
      ], ex: { food: 5 }, room: 55, n: 'Hội An' } } },
    { id: 'jue11-equipaje', img: ['hueriver'], kind: 'add', grp: 'Huế', title: 'Enviar las maletas por delante a Huế', s: 'Viajáis con mochila y las maletas llegan al hotel de Huế en otro vehículo.',
      days: { jue11: { ev: [['8:00', 'Maletas enviadas al hotel de Huế', 'Pedid al hotel de Hội An que las mande con un taxi o furgoneta (€10–20 en total) o contratad el servicio de envío de equipaje; llegan a Huế antes que vosotros. Confirmad nombre y dirección del hotel y pagad solo al recibirlas.', 'trans:8']] } } }
  ];

  /* Punto de cada evento de una alternativa, en el orden de sus eventos
     (claves de P o, si son aproximados, de XP en itinerario.html) */
  var AG = {
    'mekong-full': { dom7: ['myt', 'ton', null, 'bt', 'hsg', null] },
    dalat: { dom7: ['sgn', 'dlk', 'linhphuoc', 'dalat', 'datanla', 'dlk', 'hsg'] },
    catba: { mar16: ['hnb', 'catba', 'viethai', 'lanha'], mie17: ['lanha', 'catba', null, 'hh2', 'hh2'] },
    maichau: { jue18: ['hh2', 'poom', 'mc', 'mc', null, 'hh2'] },
    sapa: { mie17: ['hl', 'sapa', 'sapa'], jue18: ['fansipan', 'sapa', 'sapa'], vie19: ['fansipan', 'hh2', 'hh2'] },
    hagiang: { mar16: ['hnb', 'hh2', 'hg', 'hg'], mie17: ['quanba', 'yenminh', 'dongvan', 'dongvan'], jue18: ['lungcu', 'meovac', null, 'duga', 'duga'], vie19: ['duga', 'hg', 'hg', 'hh2'] },
    'mie10-cocina': { mie10: ['traque', 'cocina', 'thung', null, null, 'hoian'] },
    'mie10-champan': { mie10: ['cuadai', 'clc', 'clc', 'hh', 'hoian'] }, 'jue11-tren': { jue11: ['dnst', 'hst', 'hhue', null, 'bunbo'] },
    'lun15-tamcoc': { lun15: ['hh2', 'hnb', 'hnb', null, 'hangmua', 'hnb', null] }, 'lun15-baidinh': { lun15: ['baidinh'] },
    'dom7-privado': { dom7: ['myt', 'ton', null, 'bt', 'hsg', null] },
    'fiesta-sgn': { sab20: ['buivien'] },
    'comp-hoian': { mie10: ['hoian'] }, 'comp-hn': { mie17: ['hh2'] }, 'comp-sgn': { sab20: ['benthanh'] },
    'dom14-comida': { dom14: ['hh2'] }, 'dom14-tranvia': { dom14: ['hh2'] }
  };


  PH['fansipan-2'] = { by: 'Vivu Vietnam', lic: 'CC BY-SA 4.0' };
  PH['maichau-3'] = { by: 'Viethavvh', lic: 'Dominio público' };
  PH['halong-3'] = { by: 'Shyamal', lic: 'CC BY-SA 4.0' };

  /* Las tres rutas completas del norte se eligen como una sola unidad. */
  var northDays = ['lun15', 'mar16', 'mie17', 'jue18', 'vie19'];
  ALTS = ALTS.filter(function (a) { return !northDays.some(function (d) { return a.days[d]; }); });
  var north = function (id, title, summary, photos, days, recommended) {
    return { id: id, kind: 'swap', grp: 'Tres rutas por el norte', title: title, s: summary,
      img: photos, noadd: true, north: true, pref: !!recommended, days: days };
  };
  var day = function (place, room, hotel, events) { return { place: place, room: room, n: hotel, ex: { food: 8 }, ev: events }; };
  ALTS.unshift(
    north('norte-fansipan-bahia', '1 · Fansipan y Hạ Long', 'Sa Pa y Fansipan, Ninh Bình y excursión de día a la bahía. Dos jornadas de traslado largas.', ['fansipan-2', 'sapa', 'trangan', 'halong-3'], {
      lun15: day('Hà Nội → Sa Pa', 45, 'hotel en Sa Pa', [['7:00','Hà Nội → Sa Pa','Coche o minibús: unas 5–6 h; salida y disponibilidad pendientes de confirmar.','trans:45'],['14:00','Paseo por Sa Pa','Tiempo para el pueblo o un paseo corto por el valle; dejad las maletas en el hotel.','food:10']]),
      mar16: day('Fansipan y Sa Pa', 45, 'hotel en Sa Pa', [['8:00','Fansipan en teleférico','Confirmad horario, mantenimiento y visibilidad; en febrero puede hacer frío y haber niebla.','act:32'],['14:00','Sa Pa o aldeas cercanas','Paseo flexible y tiempo para descansar.','food:12']]),
      mie17: day('Sa Pa → Ninh Bình', 50, 'hotel en Tam Cốc, Ninh Bình', [['7:00','Coche privado hacia Ninh Bình','Calculad 7–8 h o más con paradas; confirmad espacio para piernas y equipaje.','trans:105'],['15:30','Llegada a Tam Cốc','Check-in y descanso; paseo corto si quedan fuerzas.','food:12']]),
      jue18: day('Ninh Bình', 50, 'hotel en Tam Cốc, Ninh Bình', [['9:00','Tràng An en barca','Ríos y cuevas entre montañas kársticas; paseo de unas 2–3 h.','act:12'],['15:00','Mirador de Hang Múa','Unos 500 escalones y vistas del valle; alternativa: Bích Động.','act:4'],['19:00','Cena en Tam Cốc','Noche en Ninh Bình.','food:12']]),
      vie19: day('Ninh Bình → Hạ Long → Ho Chi Minh', 55, 'hotel en Ho Chi Minh', [['6:00','Salida hacia la bahía','Coche al puerto, 3,5–4 h o más; confirmad puerto y embarque.','trans:85'],['11:00','Crucero de día por Hạ Long','Navegación entre islotes; duración y actividades dependen del operador.','act:45'],['16:30','Directo al aeropuerto de Nội Bài','Unas 3 h por carretera con las maletas. No apuréis el desembarco: el vuelo sale a las 22:45.','trans:55'],['22:45','Vuelo Hà Nội → Ho Chi Minh','2 h 10 min. Vuelo ya comprado.','fly:31'],['0:55','Llegada a Ho Chi Minh y traslado al hotel','Sábado 20 de madrugada; avisad al hotel de la hora de llegada.','trans:7']])
    }),
    north('norte-maichau-bahia', '2 · Mai Châu y Hạ Long', 'Valle rural, Ninh Bình y una noche en crucero.', ['maichau-3', 'trangan', 'hangmua', 'halong-3'], {
      lun15: day('Hà Nội → Mai Châu', 45, 'hotel en Mai Châu', [['8:00','Hà Nội → Mai Châu','Coche por el valle y el paso de Thung Khe, unas 3–4 h.','trans:50'],['13:00','Aldeas y bicicleta por el valle','Paseo entre aldeas y campos; el aspecto de los arrozales depende de la estación.','act:4']]),
      mar16: day('Mai Châu → Ninh Bình', 50, 'hotel en Tam Cốc, Ninh Bình', [['9:00','Mañana en Mai Châu','Desayuno y paseo tranquilo por el valle.','food:8'],['12:00','Coche directo a Ninh Bình','Aproximadamente 3–4 h; confirmad recogida, equipaje y precio.','trans:65'],['16:30','Llegada y descanso en Tam Cốc','Paseo corto si apetece.','food:10']]),
      mie17: day('Ninh Bình', 50, 'hotel en Tam Cốc, Ninh Bình', [['9:00','Tràng An en barca','Paseo de 2–3 h entre karst y cuevas.','act:12'],['15:00','Hang Múa y Tam Cốc','Mirador de unos 500 escalones o visita tranquila a Bích Động.','act:4'],['19:00','Cena en Tam Cốc','Descanso antes del crucero.','food:12']]),
      jue18: day('Ninh Bình → Hạ Long', 200, 'cabina de crucero Hạ Long', [['6:00','Salida al puerto','Calculad 3,5–4 h más margen. Confirmad puerto y hora límite de embarque.','trans:85'],['11:00','Embarque y crucero por la bahía','Almuerzo, paisaje kárstico y actividades según el barco.','note:Comidas según operador'],['19:00','Cena y noche a bordo','Confirmad itinerario, equipaje y política de cancelación.','note:Según crucero']]),
      vie19: day('Hạ Long → Hà Nội → Ho Chi Minh', 55, 'hotel en Ho Chi Minh', [['10:30','Desembarque','Hora orientativa; confirmadla con el crucero.',''],['12:00','Regreso a Hà Nội','Unas 2,5–3,5 h; tarde libre en el Old Quarter, con las maletas en consigna.','trans:55'],['18:30','Cena en Hà Nội','Temprana, antes de recoger las maletas.','food:12'],['20:15','Traslado al aeropuerto de Nội Bài','45–60 min con las maletas; llegad con 2 h de margen.','trans:7'],['22:45','Vuelo Hà Nội → Ho Chi Minh','2 h 10 min. Vuelo ya comprado.','fly:31'],['0:55','Llegada a Ho Chi Minh y traslado al hotel','Sábado 20 de madrugada; avisad al hotel de la hora de llegada.','trans:7']])
    }),
    north('norte-fansipan-ninh', '3 · Fansipan y Ninh Bình', 'Sin Hạ Long: Sa Pa y Fansipan, bus cama a Ninh Bình, un día entero allí y casi dos en Hà Nội.', ['fansipan-2', 'sapa', 'trangan', 'hangmua'], {
      lun15: day('Hà Nội → Sa Pa', 45, 'hotel en Sa Pa', [['7:00','Hà Nội → Sa Pa','Coche o minibús, aproximadamente 5–6 h.','trans:45'],['14:00','Paseo por Sa Pa','Aldeas, paisaje y descanso.','food:10']]),
      mar16: day('Sa Pa → Ninh Bình', 0, 'bus cama nocturno', [['8:00','Fansipan en teleférico','Haced el check-out antes y dejad las maletas en el hotel. Confirmad horarios y mantenimiento; flexibilidad por niebla o viento.','act:32'],['14:00','Paseo por el valle','Tarde flexible por Sa Pa o alguna aldea cercana.','food:12'],['19:00','Cena en Sa Pa y recoger maletas','Pedid al hotel una ducha antes del viaje.','food:10'],['21:00','Bus cama Sa Pa → Ninh Bình','Unas 9 h, con las maletas en la bodega. Hora orientativa: confirmadla al reservar, sobre todo en Tết.','trans:18']]),
      mie17: day('Ninh Bình', 50, 'hotel en Tràng An, Ninh Bình', [['6:00','Llegada a Ninh Bình','Traslado a Tràng An, dejad las maletas en el homestay y desayunad. Preguntad por la entrada temprana a la habitación.','food:5'],['7:30','Hang Múa (Mua Cave)','Unos 500 escalones hasta el mirador del dragón, sin colas a primera hora. Contratad un coche para todo el día.','act:4,trans:12'],['9:30','Tuyệt Tịnh Cốc','Lago entre paredes de karst junto a la cueva Am Tiên, en la antigua capital de Hoa Lư.','act:1'],['11:00','Tràng An en barca','Cuevas y ríos entre karst, 2–3 h.','act:12'],['14:00','Almuerzo, check-in y ducha','Cabra (dê) y arroz crujiente (cơm cháy); descansad de la noche del bus.','food:12'],['15:30','Pagoda de Bích Động','Tres pagodas escalonadas en la roca, entre arrozales. Entrada libre.',''],['18:00','Hoa Lư de noche','El casco antiguo (Phố cổ Hoa Lư) con farolillos junto al lago; cena allí.','food:10']]),
      jue18: day('Ninh Bình → Hà Nội', 52, 'hotel en el Old Quarter, Hà Nội', [['9:00','Desayuno y check-out','Mañana tranquila en el homestay antes de volver.',''],['11:00','Regreso a Hà Nội','Alrededor de 2 h en coche, con las maletas.','trans:40'],['13:00','Check-in en el Old Quarter y almuerzo','Dejad las maletas y comed cerca del hotel.','food:10'],['14:30','Pagoda de Trấn Quốc y lago del Oeste','La pagoda más antigua de la ciudad.','trans:3'],['16:00','Prisión de Hỏa Lò','Prisión colonial, luego el «Hanoi Hilton».','act:2'],['19:30','Cena y cerveza en Tạ Hiện','Bia hơi en taburetes de plástico.','food:12']]),
      vie19: day('Hà Nội → Ho Chi Minh', 55, 'hotel en Ho Chi Minh', [['9:00','Museo de Etnología','Las 54 etnias, con casas tradicionales en el jardín. Antes, check-out y maletas en recepción.','act:2'],['12:30','Almuerzo en Hà Nội','Bún chả o phở.','food:10'],['14:00','Ciudadela Imperial de Thăng Long','Puertas y restos de la antigua capital.','act:4'],['15:30','Mercado Đồng Xuân y compras','Café, té, seda y lacas.',''],['17:00','Masaje o spa','Una hora de descanso.','act:10'],['18:00','Cena temprana en el Old Quarter','Chả cá, y recoged las maletas.','food:12'],['20:00','Traslado al aeropuerto de Nội Bài','45–60 min con las maletas; llegad con 2 h de margen.','trans:7'],['22:45','Vuelo Hà Nội → Ho Chi Minh','2 h 10 min. Vuelo ya comprado.','fly:31'],['0:55','Llegada a Ho Chi Minh y traslado al hotel','Sábado 20 de madrugada; avisad al hotel de la hora de llegada.','trans:7']])
    }, true)
  );
  AG['norte-fansipan-bahia'] = {lun15:['hh2','sapa'],mar16:['fansipan','sapa'],mie17:['sapa','hnb'],jue18:['trangan','hangmua','hnb'],vie19:['hnb','hl',null,null,'sgn']};
  AG['norte-maichau-bahia'] = {lun15:['hh2','mc'],mar16:['mc','hnb','hnb'],mie17:['trangan','hangmua','hnb'],jue18:['hnb','hl','hl'],vie19:['hl','hh2','hh2',null,null,'sgn']};
  AG['norte-fansipan-ninh'] = {lun15:['hh2','sapa'],mar16:['fansipan','sapa',null,null],mie17:['hta','hangmua','amtien','trangan','hta','bichdong','pholu'],jue18:['hta',null,'hh2','tranquoc','hoalo','tahien'],vie19:['dantoc',null,null,null,null,null,null,null,'sgn']};

  /* Fotos de una alternativa: las de su campo img o, si no lo tiene, las de los lugares de sus eventos (AG),
     sin aeropuertos ni hoteles; devuelve claves de assets/img */
  var altImgs = function (a) {
    if (a.img) return a.img;
    var out = [];
    Object.keys(AG[a.id] || {}).forEach(function (d) {
      AG[a.id][d].forEach(function (k) {
        var ty = k && P[k] && P[k].t, im = k && ((PLACE[k] && PLACE[k].img) || XIMG[k]);
        if (im && ty !== 'hub' && ty !== 'hotel' && out.indexOf(im) < 0) out.push(im);
      });
    });
    return out;
  };

  return { NAMES: NAMES, COST: COST, P: P, MAPS: MAPS, PLACE: PLACE, PH: PH, GAL: GAL, XIMG: XIMG, EVP: EVP, AG: AG, ALTS: ALTS, altImgs: altImgs };
})();
