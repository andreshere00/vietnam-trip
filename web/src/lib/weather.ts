import { legacy } from './trip';

/* Zone of each day in the base plan: the class of its section in the current site. */
const BASE = Object.fromEntries([...legacy.VN.DAYS_HTML.matchAll(/class="day (\w+)" id="(\w+)"/g)].map((m) => [m[2], m[1]]));

const NORTH: [RegExp, string][] = [
  [/Sa Pa|Fansipan/, 'sapa'],
  [/Mai Châu/, 'maichau'],
  [/Hạ Long/, 'halong'],
  [/Ninh Bình/, 'ninh'],
];

/** Where you will be that day; undefined on flight days. */
function zoneFor(day: string): string | undefined {
  const { VNB, ZONE, ALTWX } = legacy;
  const swap = VNB.swapFor(day);
  if (swap?.north) {
    const place = swap.days[day].place ?? '';
    return NORTH.find(([re]) => re.test(place))?.[1] ?? 'hanoi';
  }
  return (swap && ALTWX[swap.id]) || ZONE[BASE[day]];
}

/** February historical averages for that day's zone. Same rules as the current site. */
export const weatherFor = (day: string) => legacy.WX[zoneFor(day) ?? ''] ?? null;

export type Region = 'Norte' | 'Centro' | 'Sur';

const REGION: Record<string, Region> = {
  sgn: 'Sur', mekong: 'Sur',
  dalat: 'Centro', danang: 'Centro', hoian: 'Centro', hue: 'Centro', bana: 'Centro',
  hanoi: 'Norte', ninh: 'Norte', halong: 'Norte', sapa: 'Norte', hagiang: 'Norte', maichau: 'Norte',
};

export const regionFor = (day: string): Region | undefined => REGION[zoneFor(day) ?? ''];
