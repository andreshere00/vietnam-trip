import { BedDouble, Camera, Car, Plane, Ticket, Utensils, type LucideIcon } from 'lucide-react';
import type { Cost } from './types';

/** One icon per kind of thing, the same everywhere it appears. Always next to its label. */
export const COST_ICON: Record<Cost, LucideIcon> = { act: Ticket, trans: Car, fly: Plane, food: Utensils, lodge: BedDouble };

export type Kind = { label: string; Icon: LucideIcon };

const KINDS: [RegExp, Kind][] = [
  [/vuelo|aterrizaje|aeropuerto/i, { label: 'Vuelo', Icon: Plane }],
  [/check-?(in|out)|habitación|maletas|siesta/i, { label: 'Alojamiento', Icon: BedDouble }],
  [/almuerzo|cena|desayuno|comida|café|brunch|copas/i, { label: 'Comida', Icon: Utensils }],
  [/^(salida|traslado|regreso|llegada|despertar|coche|tren|lancha)|→| hacia /i, { label: 'Transporte', Icon: Car }],
];

/** What an event is, read from its title; an entry fee makes it a ticket, otherwise a visit. */
export const eventKind = (title: string, paid: boolean): Kind =>
  KINDS.find(([re]) => re.test(title))?.[1] ?? (paid ? { label: 'Entrada', Icon: Ticket } : { label: 'Visita', Icon: Camera });
