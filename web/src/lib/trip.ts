import { useSyncExternalStore } from 'react';
import loadLegacy from 'virtual:vn-legacy';
import type { Alt, Cost, Plan, PlanItem, Totals } from './types';

export const legacy = loadLegacy();
const { VN, VNB, LODGE, EXTRA, PAX, TRIPLE, FLIGHT } = legacy;

export const DAY_IDS = Object.keys(VN.NAMES);
export const dayNumber = (id: string) => 5 + DAY_IDS.indexOf(id);
export const COSTS: Cost[] = ['act', 'trans', 'fly', 'food', 'lodge'];
export const COST_LABEL: Record<Cost, string> = {
  act: 'Entradas',
  trans: 'Transporte',
  fly: 'Vuelos internos',
  food: 'Comida',
  lodge: 'Alojamiento',
};

/* ---------- Shared state: same localStorage keys as the current site ---------- */
const SELECTION_KEY = 'vn-alts2';
const listeners = new Set<() => void>();
let version = 0;
const emit = () => {
  version += 1;
  listeners.forEach((l) => l());
};
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};
/** Re-renders the caller whenever selection or booking marks change. */
export const useTrip = () => useSyncExternalStore(subscribe, () => version);

const ALT_BY = Object.fromEntries(VN.ALTS.map((a) => [a.id, a])) as Record<string, Alt>;
const defaults = () => VN.ALTS.filter((a) => a.pref).map((a) => a.id);

function readSelection(): Set<string> {
  let ids = defaults();
  try {
    const raw = localStorage.getItem(SELECTION_KEY);
    if (raw !== null) ids = (JSON.parse(raw) as string[]).filter((id) => ALT_BY[id]);
  } catch {
    /* private mode or corrupt value: fall back to the default plan */
  }
  const set = new Set(ids);
  if (!VN.ALTS.some((a) => a.north && set.has(a.id))) set.add('norte-fansipan-ninh');
  return set;
}
let selection = readSelection();

export const isSelected = (id: string) => selection.has(id);

/** Why an extra cannot be picked with the current plan; empty when it can. */
export function blocked(a: Alt): string {
  if (a.kind !== 'add') return '';
  const swap = VNB.swapFor(Object.keys(a.days)[0]);
  if (swap?.noadd && !swap.okadd?.includes(a.id)) return `No cabe con «${swap.title}».`;
  if (a.req && !a.req.some((r) => selection.has(r))) return `Elige antes: ${a.req.map((r) => ALT_BY[r].title).join(' o ')}.`;
  return '';
}

function persist() {
  try {
    localStorage.setItem(SELECTION_KEY, JSON.stringify([...selection]));
  } catch {
    /* storage unavailable: the choice lasts for this visit */
  }
  VNB.reload();
}

export function choose(a: Alt, want: boolean) {
  if (!want && a.north) return;
  if (!want) selection.delete(a.id);
  else {
    if (blocked(a)) return;
    if (a.kind === 'swap')
      VN.ALTS.forEach((o) => {
        if (o !== a && o.kind === 'swap' && Object.keys(o.days).some((d) => a.days[d])) selection.delete(o.id);
      });
    selection.add(a.id);
  }
  persist();
  for (let pass = 0; pass < 3; pass++)
    VN.ALTS.forEach((o) => {
      if (selection.has(o.id) && blocked(o)) selection.delete(o.id);
    });
  persist();
  emit();
}

export function resetChoices() {
  try {
    localStorage.removeItem(SELECTION_KEY);
  } catch {
    /* nothing stored */
  }
  selection = readSelection();
  VNB.reload();
  emit();
}

export const isBooked = (id: string) => Boolean(VNB.done[id]);
export function setBooked(id: string, on: boolean) {
  VNB.toggle(id, on);
  emit();
}

export const confirmation = (id: string) => VNB.conf[id] ?? '';
export function setConfirmation(id: string, url: string) {
  VNB.conf[id] = url.trim();
  VNB.saveConf();
  emit();
}

/* ---------- Budget (per person), same rules as the current site ---------- */
const zero = (): Totals => ({ act: 0, trans: 0, fly: 0, food: 0, lodge: 0 });
/* Transport amounts in the data are per car shared by two. */
export const perPerson = (k: Cost, v: number) => (k === 'trans' ? (v * 2) / PAX : v);
export const roomPerPerson = (room: number) => (PAX === 2 ? room / 2 : (room * TRIPLE) / PAX);
export const sum = (t: Totals) => COSTS.reduce((n, k) => n + t[k], 0);

export function parseCost(spec: string | undefined): { kind: Cost | 'note'; value: number; note: string }[] {
  if (!spec) return [];
  return spec.split(',').map((part) => {
    const [kind, value] = part.split(':');
    return { kind: kind as Cost | 'note', value: perPerson(kind as Cost, Number(value) || 0), note: kind === 'note' ? value : '' };
  });
}

/* Costs belong to events by position in the base plan; alternatives carry their own. */
export function itemCosts(day: string, plan: Plan, item: PlanItem) {
  const source = item.alt?.days[day]?.ev;
  if (source) return parseCost(source.find((v) => v[0] === item.time && v[1] === item.title)?.[3]);
  return parseCost(VN.COST[day]?.[plan.items.filter((i) => !i.alt).indexOf(item)]);
}

function addSpec(t: Totals, spec: string | undefined) {
  parseCost(spec).forEach((c) => {
    if (c.kind !== 'note') t[c.kind] += c.value;
  });
}

function baseDay(d: string): Totals {
  const t = zero();
  (VN.COST[d] ?? []).forEach((spec) => addSpec(t, spec));
  t.food += EXTRA[d]?.food ?? 0;
  t.trans += perPerson('trans', EXTRA[d]?.trans ?? 0);
  if (LODGE[d]) t.lodge = roomPerPerson(LODGE[d].room);
  return t;
}

function altDay(a: Alt, d: string): Totals {
  const t = zero();
  const day = a.days[d];
  day.ev.forEach((v) => addSpec(t, v[3]));
  if (a.kind === 'swap') {
    t.food += day.ex?.food ?? 0;
    t.trans += perPerson('trans', day.ex?.trans ?? 0);
    t.lodge = roomPerPerson(day.room ?? 0);
  }
  return t;
}

export function dayTotals(d: string): Totals {
  const swap = VNB.swapFor(d);
  const t = swap ? altDay(swap, d) : baseDay(d);
  VNB.addsFor(d).forEach((a) => {
    const extra = altDay(a, d);
    COSTS.forEach((k) => (t[k] += extra[k]));
  });
  return t;
}

/** Cost difference of an alternative against the base plan, per person. */
export const delta = (a: Alt) =>
  Object.keys(a.days).reduce((n, d) => n + sum(altDay(a, d)) - (a.kind === 'swap' ? sum(baseDay(d)) : 0), 0);

export function budget() {
  const days = DAY_IDS.map((id) => ({ id, totals: dayTotals(id) }));
  const byCost = zero();
  days.forEach((d) => COSTS.forEach((k) => (byCost[k] += d.totals[k])));
  const onTrip = sum(byCost);
  return { days, byCost, onTrip, flight: FLIGHT, total: onTrip + FLIGHT, daily: onTrip / legacy.DAYS_VN, pax: PAX };
}

/* The legacy day parser is synchronous inside a resolved promise; load it once at start-up. */
export const ready = VNB.load();
