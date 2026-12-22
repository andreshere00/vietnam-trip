import { legacy } from '@/lib/trip';
import { plural } from '@/lib/format';
import type { LonLat } from '@/lib/types';

/* [lon, lat, label offset x, label offset y, anchor] */
type Spot = [number, number, number, number, 'start' | 'end' | 'middle'];
const CITY: Record<string, Spot> = {
  hcm: [106.7, 10.78, -20, -6, 'end'],
  dalat: [108.44, 11.94, 20, 4, 'start'],
  danang: [108.22, 16.06, 19, -8, 'start'],
  /* drawn a little south so it does not cover Đà Nẵng */
  hoian: [108.38, 15.6, 19, 14, 'start'],
  hue: [107.59, 16.47, -19, 2, 'end'],
  hanoi: [105.85, 21.03, -12, -22, 'end'],
  maichau: [104.98, 20.66, -19, 2, 'end'],
  ninh: [105.97, 20.25, 0, 32, 'middle'],
  cruise: [107.08, 20.9, 20, 16, 'start'],
  sapa: [103.84, 22.34, 19, -6, 'start'],
  hagiang: [104.98, 22.82, 19, 4, 'start'],
};

const x = (lon: number) => 162 + (lon - 106.7) * 50.6;
const y = (lat: number) => 676 - (lat - 10.78) * 52.68;
const xy = ([lon, lat]: LonLat) => `${x(lon).toFixed(1)} ${y(lat).toFixed(1)}`;
const line = (pts: LonLat[]) => `M${pts.map(xy).join('L')}`;

/* Schematic relief: the Annamite range and the northern highlands. */
const PEAKS: LonLat[] = [
  [103.1, 22.2], [103.6, 21.7], [104.1, 22.0], [104.5, 21.5], [105.0, 22.3], [105.6, 22.5], [106.2, 22.2],
  [104.4, 20.8], [104.9, 20.3], [104.6, 19.6], [105.2, 19.3], [105.3, 18.7], [105.7, 18.2], [106.1, 17.8],
  [106.5, 17.3], [106.9, 16.7], [107.4, 16.2], [107.7, 15.6], [108.1, 15.3], [107.9, 14.7], [108.4, 14.4],
  [108.1, 13.8], [108.6, 13.3], [108.2, 12.8], [108.7, 12.4], [108.2, 12.1], [107.6, 11.9],
];
/* Rice fields: Mekong and Red River deltas. */
const RICE: LonLat[] = [
  [105.3, 10.1], [105.8, 9.8], [106.2, 10.0], [105.5, 9.45], [106.0, 10.55], [105.4, 10.65], [106.35, 20.55],
  [106.05, 20.85], [106.5, 20.75],
];
const KARST: LonLat[] = [[105.55, 20.2], [105.75, 20.05], [106.55, 21.2], [106.3, 17.55]];
/* Upper Mekong, west of the border. */
const MEKONG: LonLat[] = [
  [105.3, 10.6], [104.95, 11.55], [105.9, 12.5], [105.95, 13.9], [105.6, 15.2], [104.8, 16.5], [104.75, 17.4],
  [103.9, 18.3], [102.6, 17.95], [101.6, 18.3], [101.9, 19.6], [101.0, 20.3],
];

const HAINAN: LonLat[] = [
  [108.65, 19.2], [109.3, 19.9], [110.55, 20.1], [111.0, 19.65], [110.45, 18.75], [109.55, 18.2], [108.7, 18.5],
];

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

/** Sea, neighbouring land, relief and water. Shared by the overview and the northern detail. */
function Geography() {
  const vietnam = `${line([...legacy.COAST.slice(0, -2), ...legacy.BORDER])}Z`;
  const west = [...legacy.BORDER].reverse();
  const neighbours = `${line([
    [108.6, 21.85], [109.6, 21.45], [109.95, 20.35], [110.45, 20.4], [110.45, 21.15], [111.8, 21.65], [113, 22.1],
    [115, 22.6], [115, 30], [92, 30], [92, 14], [100.2, 13.4], [101, 12.6], [102.6, 12.1], [103.2, 10.9],
    [104.4, 10.45], ...west, [107.97, 21.53],
  ])}Z`;
  return (
    <>
      <rect x={-600} y={-300} width={1600} height={1500} className="fill-sea" />
      {/* Classic chart water lines: concentric strokes that hug the coast. */}
      <g className="fill-none" strokeLinejoin="round">
        {[30, 20, 10].map((w) => (
          <g key={w}>
            <path d={vietnam} className="stroke-sea-line" strokeWidth={w + 1.4} />
            <path d={vietnam} className="stroke-sea" strokeWidth={w} />
          </g>
        ))}
      </g>
      <path d={neighbours} className="fill-land-other stroke-sea-line" strokeWidth={1} />
      <path d={`${line(HAINAN)}Z`} className="fill-land-other stroke-sea-line" strokeWidth={1.5} />
      <path d={vietnam} className="fill-land stroke-pine" strokeWidth={1.4} strokeLinejoin="round" />
      <path d={line([...legacy.BORDER])} className="fill-none stroke-relief" strokeWidth={1} strokeDasharray="5 4" />
      <g className="fill-none stroke-sea-line" strokeLinecap="round" strokeLinejoin="round">
        <path d={line(MEKONG)} strokeWidth={2.2} />
        {legacy.RIVERS.filter((r) => r.w >= 1).map((r) => (
          <path key={r.n} d={line(r.p)} strokeWidth={2} />
        ))}
      </g>
      <g className="stroke-relief" strokeWidth={1} strokeLinejoin="round" strokeLinecap="round">
        {PEAKS.map((p, i) => (
          <g key={i} transform={`translate(${xy(p)}) scale(${i % 3 === 0 ? 1.25 : 0.95})`}>
            <path d="M-11 6L0 -9L11 6" className="fill-relief-fill" />
            <path d="M0 -9L3 1L-1 6" className="fill-none" />
          </g>
        ))}
        {KARST.map((p, i) => (
          <path
            key={i}
            transform={`translate(${xy(p)})`}
            d="M-9 5C-7 -2 -7 -10 -3 -10C1 -10 0 -3 3 -4C6 -5 7 -1 9 5Z"
            className="fill-relief-fill"
          />
        ))}
        {RICE.map((p, i) => (
          <path key={i} transform={`translate(${xy(p)})`} d="M-6 0q1 -4 3 -5M-3 0v-6M0 0q-1 -4 2 -5M3 1h5M-9 3h14" className="fill-none" />
        ))}
      </g>
      <g className="fill-relief-fill stroke-pine" strokeWidth={0.6}>
        {legacy.ISL.map(([lon, lat, km], i) => (
          <circle key={i} cx={x(lon)} cy={y(lat)} r={km * 0.9} />
        ))}
      </g>
      {Object.entries(legacy.LAKES).map(([key, pts]) => (
        <path key={key} d={`${line(pts)}Z`} className={key === 'catba' ? 'fill-relief-fill stroke-pine' : 'fill-sea'} strokeWidth={0.6} />
      ))}
    </>
  );
}

const FLIGHT_LEGS = new Set(['hcm-danang', 'hue-hanoi', 'hanoi-hcm']);

/** Road and flight legs. `k` is the zoom of the current view, so strokes keep their size. */
function Route({ path, k = 1 }: { path: string[]; k?: number }) {
  return (
    <g className="fill-none" strokeLinecap="round">
      {path.slice(1).map((to, i) => {
        const from = path[i];
        const [a, b] = [CITY[from], CITY[to]];
        const air = FLIGHT_LEGS.has(`${from}-${to}`) || FLIGHT_LEGS.has(`${to}-${from}`);
        const [x1, y1, x2, y2] = [x(a[0]), y(a[1]), x(b[0]), y(b[1])];
        const [cx, cy] = [(x1 + x2) / 2 - (y1 - y2) * 0.24, (y1 + y2) / 2 + (x1 - x2) * 0.24];
        const d = air ? `M${x1} ${y1}Q${cx} ${cy} ${x2} ${y2}` : `M${x1} ${y1}L${x2} ${y2}`;
        /* Plane at the middle of the arc, pointing the way of travel. */
        const angle = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
        return (
          <g key={i}>
            <path d={d} className="stroke-background" strokeWidth={6.5 / k} />
            <path d={d} className={air ? 'stroke-pine' : 'stroke-primary'} strokeWidth={(air ? 2.2 : 3.4) / k} strokeDasharray={air ? `${1 / k} ${7 / k}` : undefined} />
            {air && (
              <path
                transform={`translate(${0.25 * x1 + 0.5 * cx + 0.25 * x2} ${0.25 * y1 + 0.5 * cy + 0.25 * y2}) rotate(${angle}) scale(${1 / k})`}
                d="M10 0L3 -1.8L-2 -9H-5L-2 -1.8L-7 -1.5L-9 -4.5H-11L-9.5 0L-11 4.5H-9L-7 1.5L-2 1.8L-5 9H-2L3 1.8Z"
                className="fill-pine stroke-background"
                strokeWidth={1}
              />
            )}
          </g>
        );
      })}
    </g>
  );
}

/** Numbered lacquer-red seals with the place name and its nights. */
function Markers({ stops, all, k = 1 }: { stops: Stop[]; all: Stop[]; k?: number }) {
  return (
    <>
      {stops.map((s) => {
        const [lon, lat, dx, dy, anchor] = CITY[s.key];
        const [px, py] = [x(lon), y(lat)];
        return (
          <g key={s.key}>
            <circle cx={px} cy={py} r={14 / k} className="fill-background" />
            <circle cx={px} cy={py} r={11.5 / k} className="fill-primary" />
            <text x={px} y={py + 4.8 / k} textAnchor="middle" fontSize={14 / k} fontWeight={700} className="fill-primary-foreground">
              {all.indexOf(s) + 1}
            </text>
            <text
              x={px + dx / k}
              y={py + dy / k}
              textAnchor={anchor}
              className="fill-foreground stroke-background font-serif"
              strokeWidth={4 / k}
              strokeLinejoin="round"
              style={{ paintOrder: 'stroke' }}
            >
              <tspan fontSize={19 / k} fontWeight={500}>
                {s.name.replace(/\s*\(.*?\)/, '')}
              </tspan>
              <tspan x={px + dx / k} dy={13 / k} fontSize={12 / k} className="fill-muted-foreground font-sans">
                {plural(s.nights, 'noche', 'noches')}
              </tspan>
            </text>
          </g>
        );
      })}
    </>
  );
}

function Label({ at, children, caps }: { at: LonLat; children: string; caps?: boolean }) {
  return (
    <text
      x={x(at[0])}
      y={y(at[1])}
      textAnchor="middle"
      fontSize={caps ? 12 : 16}
      letterSpacing={caps ? 3 : 0.5}
      className={caps ? 'fill-muted-foreground font-sans font-semibold uppercase' : 'fill-pine font-serif italic'}
    >
      {children}
    </text>
  );
}

function Junk({ at, scale = 1 }: { at: LonLat; scale?: number }) {
  return (
    <g transform={`translate(${xy(at)}) scale(${scale})`} strokeLinejoin="round" strokeLinecap="round">
      <path d="M-8 6V-22M7 6V-30" className="stroke-foreground" strokeWidth={1.2} />
      <path d="M-9 -20C-18 -14 -21 -6 -21 2L-9 3ZM6 -28C-3 -21 -7 -9 -7 2L6 3Z" className="fill-primary" />
      <path d="M-24 5H22C19 13 14 15 8 15H-10C-17 15 -21 11 -24 5Z" className="fill-pine" />
      <path d="M-28 20h16M-4 21h24" className="fill-none stroke-sea-line" strokeWidth={1.4} />
    </g>
  );
}

/** Zoomed view of the northern stops, which are too close together to read in the overview. */
function NorthDetail({ path, stops, all }: { path: string[]; stops: Stop[]; all: Stop[] }) {
  const xs = stops.map((s) => x(CITY[s.key][0]));
  const ys = stops.map((s) => y(CITY[s.key][1]));
  const [w, h] = [440, 300];
  const k = Math.min((w - 190) / (Math.max(...xs) - Math.min(...xs)), (h - 120) / (Math.max(...ys) - Math.min(...ys)), 4);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
  const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  return (
    <figure className="mt-3">
      <figcaption className="mb-2 font-serif text-xl">El norte, de cerca</figcaption>
      <svg viewBox={`${cx - w / (2 * k)} ${cy - h / (2 * k)} ${w / k} ${h / k}`} aria-hidden className="block h-auto w-full rounded-sm border">
        <Geography />
        <Route path={path} k={k} />
        <Markers stops={stops} all={all} k={k} />
      </svg>
    </figure>
  );
}

export function RouteMap() {
  const stays = legacy.VNB.stays().filter((s) => CITY[s.key]);
  const all = routeStops().filter((s) => CITY[s.key]);
  const path = [...stays.map((s) => s.key), 'hcm'];
  const isNorth = (key: string) => CITY[key][1] > 19;
  const north = all.filter((s) => isNorth(s.key));
  const label = `Mapa ilustrado de Vietnam con la ruta: ${all.map((s) => `${s.name}, ${plural(s.nights, 'noche', 'noches')}`).join('; ')}`;

  return (
    <>
      <svg viewBox="-62 6 476 812" role="img" aria-label={label} className="mx-auto block h-auto max-h-[46rem] w-full rounded-sm border">
        <Geography />
        <Label at={[107.9, 19.35]}>Golfo de Tonkín</Label>
        <Label at={[110.6, 13.2]}>Mar de China</Label>
        <Label at={[110.6, 12.75]}>Meridional</Label>
        <Label at={[103.2, 19.1]} caps>Laos</Label>
        <Label at={[104.6, 13]} caps>Camboya</Label>
        <Label at={[107.6, 23]} caps>China</Label>
        <Junk at={[110.3, 15.3]} />
        <Junk at={[108.7, 9.6]} scale={0.7} />
        <g transform={`translate(${xy([110.8, 16.9])})`} className="stroke-pine" strokeWidth={1}>
          <circle r={17} className="fill-none" />
          <path d="M0 -24L5 0L0 24L-5 0Z" className="fill-none" />
          <path d="M0 -24L5 0H-5Z" className="fill-primary stroke-primary" />
          <path d="M-22 0H-9M9 0H22" />
          <text y={-28} textAnchor="middle" fontSize={13} className="fill-foreground stroke-none font-serif">N</text>
        </g>
        <Route path={path} />
        <Markers stops={all.filter((s) => !isNorth(s.key))} all={all} />
        <Markers stops={north} all={all} />
      </svg>
      {north.length > 1 && <NorthDetail path={path} stops={north} all={all} />}
    </>
  );
}
