import { legacy } from '@/lib/trip';
import { plural } from '@/lib/format';
import { LAND } from './land';

/* [lon, lat, label offset x, label offset y, anchor] */
type Spot = [number, number, number, number, 'start' | 'end' | 'middle'];
const CITY: Record<string, Spot> = {
  hcm: [106.7, 10.78, -16, -8, 'end'],
  dalat: [108.44, 11.94, 16, 5, 'start'],
  hoian: [108.33, 15.88, -13, 29, 'end'],
  hue: [107.59, 16.47, -15, -4, 'end'],
  hanoi: [105.85, 21.03, -7, -18, 'end'],
  maichau: [104.98, 20.66, -15, 5, 'end'],
  ninh: [105.97, 20.25, 0, 27, 'middle'],
  cruise: [107.08, 20.9, 16, 19, 'start'],
  sapa: [103.84, 22.34, 16, -4, 'start'],
  hagiang: [104.98, 22.82, 16, 5, 'start'],
};

const x = (lon: number) => 162 + (lon - 106.7) * 50.6;
const y = (lat: number) => 676 - (lat - 10.78) * 52.68;

export interface Stop {
  key: string;
  name: string;
  nights: number;
}

/** Stops of the current plan in order, one per city (a city visited twice adds its nights). */
export function routeStops(): Stop[] {
  const out: Stop[] = [];
  legacy.VNB.stays().forEach((s) => {
    const seen = out.find((o) => o.key === s.key);
    if (seen) seen.nights += s.nights;
    else out.push({ key: s.key, name: s.key === 'cruise' ? 'Hạ Long' : s.c.name, nights: s.nights });
  });
  return out;
}

export function RouteMap() {
  const stays = legacy.VNB.stays().filter((s) => CITY[s.key]);
  const stops = routeStops().filter((s) => CITY[s.key]);
  const flights = new Set(['hcm-hoian', 'hue-hanoi', 'hanoi-hcm']);
  const path = [...stays.map((s) => s.key), 'hcm'];
  const segments = path.slice(1).map((to, i) => ({ from: path[i], to }));
  const label = `Mapa esquemático de Vietnam con la ruta: ${stops.map((s) => `${s.name}, ${plural(s.nights, 'noche', 'noches')}`).join('; ')}`;

  return (
    <svg viewBox="-75 10 384 795" role="img" aria-label={label} className="mx-auto block h-auto max-h-[40rem] w-full">
      <path d={LAND} className="fill-accent stroke-pine" strokeWidth={1} />
      <g fill="none" strokeLinecap="round">
        {segments.map(({ from, to }, i) => {
          const [a, b] = [CITY[from], CITY[to]];
          const air = flights.has(`${from}-${to}`) || flights.has(`${to}-${from}`);
          const [x1, y1, x2, y2] = [x(a[0]), y(a[1]), x(b[0]), y(b[1])];
          return air ? (
            <path
              key={i}
              d={`M${x1} ${y1} Q${(x1 + x2) / 2 - (y1 - y2) * 0.18} ${(y1 + y2) / 2 + (x1 - x2) * 0.18} ${x2} ${y2}`}
              className="stroke-pine"
              strokeWidth={2.5}
              strokeDasharray="2 7"
            />
          ) : (
            <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} className="stroke-primary" strokeWidth={3} />
          );
        })}
      </g>
      {stops.map((s, i) => {
        const [lon, lat, dx, dy, anchor] = CITY[s.key];
        return (
          <g key={s.key}>
            <circle cx={x(lon)} cy={y(lat)} r={11} className="fill-background stroke-foreground" strokeWidth={1.5} />
            <text x={x(lon)} y={y(lat) + 4.5} textAnchor="middle" fontSize={13} fontWeight={700} className="fill-foreground">
              {i + 1}
            </text>
            <text
              x={x(lon) + dx}
              y={y(lat) + dy}
              textAnchor={anchor}
              fontSize={17}
              className="fill-foreground stroke-background font-serif"
              strokeWidth={4}
              strokeLinejoin="round"
              style={{ paintOrder: 'stroke' }}
            >
              {s.name.replace(/\s*\(.*?\)/, '')}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
