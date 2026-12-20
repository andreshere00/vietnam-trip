/** One photo per day, chosen for what the day is about: [image key, description]. */
type Shot = [key: string, alt: string];

const BASE: Record<string, Shot> = {
  vie5: ['saigonriver', 'Ho Chi Minh de noche desde el río Sài Gòn, destino del vuelo'],
  sab6: ['nguyenhue', 'Calle de las flores de Nguyễn Huệ en el Tết'],
  dom7: ['cuchi-2', 'Interior de los túneles de Củ Chi'],
  lun8: ['hoian', 'Calle del casco antiguo de Hội An con farolillos'],
  mar9: ['chuacau', 'Puente Cubierto japonés de Hội An'],
  mie10: ['myson', 'Templos cham del santuario de Mỹ Sơn'],
  jue11: ['traque', 'Huertos de la aldea de Trà Quế'],
  vie12: ['haivan', 'Carretera del paso de Hải Vân'],
  sab13: ['daino', 'Ciudadela Imperial de Huế'],
  dom14: ['vanmieu', 'Templo de la Literatura de Hà Nội'],
  lun15: ['trangan', 'Barcas en Tràng An, Ninh Bình'],
  mar16: ['halong', 'Cruceros en la bahía de Hạ Long'],
  mie17: ['titop', 'Isla de Ti Tốp en la bahía de Hạ Long'],
  jue18: ['dantoc', 'Casa tradicional en el Museo de Etnología'],
  vie19: ['battrang-3', 'Taller de cerámica de Bát Tràng'],
  sab20: ['thienhau', 'Pagoda de Thiên Hậu en Ho Chi Minh'],
  dom21: ['saigonriver', 'Ho Chi Minh de noche, antes del vuelo de vuelta'],
};

const SAPA: Shot = ['sapa', 'Terrazas de arroz en el valle de Sa Pa'];
const FANSIPAN: Shot = ['fansipan', 'Teleférico del Fansipan entre nubes'];
const TAMCOC: Shot = ['tamcoc', 'Camino entre karst en Tam Cốc'];
const HALONG: Shot = ['halong', 'Cruceros en la bahía de Hạ Long'];
const MEKONG: Shot = ['thoison', 'Embarcadero de la isla Thới Sơn, delta del Mekong'];
const FLOWERS = BASE.sab6;

/** Days that a chosen swap turns into a different plan, by alternative id. */
const SWAPS: Record<string, Record<string, Shot>> = {
  'norte-fansipan-bahia': { lun15: SAPA, mar16: FANSIPAN, mie17: TAMCOC, jue18: BASE.lun15, vie19: HALONG },
  'norte-maichau-bahia': {
    lun15: ['maichau', 'Arrozales del valle de Mai Châu'],
    mar16: TAMCOC,
    mie17: BASE.lun15,
    jue18: HALONG,
    vie19: ['crucero-3', 'Barco de crucero entre los islotes de Hạ Long'],
  },
  'norte-fansipan-ninh': {
    lun15: SAPA,
    mar16: FANSIPAN,
    mie17: TAMCOC,
    jue18: ['hangmua', 'Vista de Ninh Bình desde el mirador de Hang Múa'],
    vie19: TAMCOC,
  },
  'mekong-full': { dom7: MEKONG },
  'dom7-privado': { dom7: MEKONG },
  'dom7-ciudad': { dom7: ['saigonriver', 'El río Sài Gòn al anochecer'] },
  dalat: { dom7: ['linhphuoc', 'Pagoda Linh Phước en Đà Lạt'] },
  'sab6-relax': { sab6: FLOWERS },
  'sab6-tet': { sab6: FLOWERS },
  'mie10-banahills': { mie10: ['bana', 'Puente Dorado de Bà Nà Hills'] },
  'jue11-champan': { jue11: ['culaocham', 'Islas Cù Lao Chàm'] },
  'vie12-tren': { vie12: ['thienmu', 'Pagoda de Thiên Mụ en Huế'] },
  'hue-diario': { vie12: BASE.sab13, sab13: ['hoian-4', 'Barcas en el río de Hội An'] },
};

export const dayShot = (day: string, swapId?: string): Shot => (swapId && SWAPS[swapId]?.[day]) || BASE[day];
