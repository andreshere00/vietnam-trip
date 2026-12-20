import { legacy } from './trip';

/* Zone of each day in the base plan: the class of its section in the current site. */
const BASE = Object.fromEntries([...legacy.VN.DAYS_HTML.matchAll(/class="day (\w+)" id="(\w+)"/g)].map((m) => [m[2], m[1]]));

const NORTH: [RegExp, string][] = [
  [/Sa Pa|Fansipan/, 'sapa'],
  [/Mai Châu/, 'maichau'],
  [/Hạ Long/, 'halong'],
  [/Ninh Bình/, 'ninh'],
];

/** February historical averages where you will be that day; null on flight days. Same rules as the current site. */
export function weatherFor(day: string) {
  const { VNB, WX, ZONE, ALTWX } = legacy;
  const swap = VNB.swapFor(day);
  if (swap?.north) {
    const place = swap.days[day].place ?? '';
    return WX[NORTH.find(([re]) => re.test(place))?.[1] ?? 'hanoi'];
  }
  return WX[(swap && ALTWX[swap.id]) || ZONE[BASE[day]]] ?? null;
}
