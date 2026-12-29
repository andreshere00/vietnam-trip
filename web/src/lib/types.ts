export type Cost = 'act' | 'trans' | 'fly' | 'food' | 'lodge';
export type Totals = Record<Cost, number>;

export interface AltDay {
  place?: string;
  room?: number;
  ex?: { food?: number; trans?: number };
  ev: [time: string, title: string, text: string, cost?: string][];
}
export interface Alt {
  id: string;
  kind: 'swap' | 'add';
  grp: string;
  title: string;
  s: string;
  pref?: boolean | number;
  north?: boolean | number;
  noadd?: boolean | number;
  okadd?: string[];
  req?: string[];
  days: Record<string, AltDay>;
}

export interface Link {
  n: string;
  u: string;
  best: boolean;
}
export interface Hotel {
  name: string;
  address: string;
  /** "lat,lon" */
  geo: string;
  in: string;
  out: string;
  /** Euros for the whole stay, for `pax` people. */
  total: number;
  pax: number;
  /** Listing photo, served by Booking. */
  img?: string;
  est?: number;
  url: string;
  /** Other hotels considered for the same stay. */
  alts?: Hotel[];
}
export interface Stay {
  hotel?: Hotel;
  id: string;
  key: string;
  from: string;
  last: string;
  nights: number;
  in: string;
  out: string;
  c: { name: string; tip: string; base: number; cruise?: number; home?: number; ss: string; ph: string[] };
}
export interface LegOption {
  m: string;
  n: string;
  p: string;
  t?: string;
  note?: string;
  rail?: string;
  buy: Link[];
  best?: number | boolean;
  sel?: boolean;
}
export interface Leg {
  id: string;
  d?: string;
  t: string;
  s: string;
  ph?: string[];
  stuff: string;
  opts: LegOption[];
  /** Set when the flight is already paid for. */
  bought?: { dep: string; arr: string; dur: string };
}
export interface TripEvent {
  id: string;
  d: string;
  t: string;
  w: string;
  p: string;
  how: 'online' | 'tour' | 'taquilla';
  links: Link[];
  tip?: string;
  ph?: string[];
}
export interface PlanItem {
  time: string;
  title: string;
  text: string;
  alt?: Alt;
}
export interface Plan {
  place: string;
  items: PlanItem[];
  sw: Alt | null;
  adds: Alt[];
}
export interface Spot {
  t: 1 | 2 | 3;
  n: string;
  k: string;
  d: string;
  p: string;
  a: string;
  tag: string;
}
export interface Zone {
  id: string;
  n: string;
  city: string;
  when: string;
  tet?: number | boolean;
  ph: string[];
  dishes: string[];
  tip: string;
  spots: Spot[];
}

export interface Weather {
  i: string;
  l: string;
  t: [min: number, max: number];
  h: number;
  r: string;
  tip: string;
}

export type LonLat = [number, number];

export interface Legacy {
  VN: {
    NAMES: Record<string, string>;
    DAYS_HTML: string;
    COST: Record<string, string[]>;
    ALTS: Alt[];
    altImgs: (a: Alt) => string[] | string;
    /** Place key of each base event, by day. */
    EVP: Record<string, (string | null)[]>;
    /** Place keys of an alternative's events, by alternative and day. */
    AG: Record<string, Record<string, (string | null)[]> | undefined>;
    PLACE: Record<string, { img?: string } | undefined>;
    XIMG: Record<string, string | undefined>;
    PH: Record<string, { by: string; lic: string }>;
    GAL: Record<string, [string, string, string][]>;
  };
  VNB: {
    reload: () => void;
    stays: () => Stay[];
    legs: () => Leg[];
    events: () => TripEvent[];
    evKey: (e: TripEvent) => string;
    swapFor: (day: string) => Alt | null;
    addsFor: (day: string) => Alt[];
    load: () => Promise<unknown>;
    planDay: (day: string) => Plan;
    itemLink: (day: string, item: PlanItem, place: string) => { u: string; book?: number } | null;
    toggle: (id: string, on: boolean) => void;
    done: Record<string, number>;
    counts: () => { total: number; done: number };
    pending: () => { id: string; t: string; s: string; tab: BookingTab }[];
    conf: Record<string, string>;
    saveConf: () => void;
    foodZone: (id: string) => boolean;
    TIERS: Tier[];
    TIERS_HOME: Tier[];
    TIERS_CRUISE: (Tier & { pp: [number, number] })[];
    INS: { k: string; n: string; p: string; d: string; best?: boolean; pts: string[]; links: Link[] }[];
    bkLink: (stay: Stay, tier: Tier) => string;
    ggh: (query: string, checkIn: string, checkOut: string) => string;
    minus60: (day: string) => string;
  };
  VNFOOD: { ZONES: Zone[]; TIERS: { t: 1 | 2 | 3; k: string; n: string; d: string }[] };
  PAX: number;
  TRIPLE: number;
  LODGE: Record<string, { room: number; n: string }>;
  NOLODGE: Record<string, string>;
  FLIGHT: number;
  EXTRA: Record<string, { food?: number; trans?: number; n?: string }>;
  DAYS_VN: number;
  OPTS: Record<string, Partial<Record<'trans' | 'tick' | 'food' | 'sleep' | 'tet', [string, string, string][]>>>;
  WX: Record<string, Weather>;
  ZONE: Record<string, string>;
  ALTWX: Record<string, string>;
  /* Geography as [lon, lat] points. */
  COAST: LonLat[];
  BORDER: LonLat[];
  RIVERS: { n: string; w: number; p: LonLat[] }[];
  LAKES: Record<string, LonLat[]>;
  ISL: [lon: number, lat: number, km: number][];
  STAGES: [date: string, title: string, mode: 'intl' | 'air' | 'car', transport: string, duration: string][];
}

export interface Tier {
  k: string;
  n: string;
  d: string;
  min: number;
  max: number;
  typ: number;
}

export type BookingTab = 'estancia' | 'transporte' | 'entradas';
