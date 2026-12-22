import { dayShot } from './day-photos';
import { capitalize, eur, tripDate } from './format';
import { eventKind, type Kind } from './icons';
import { photo, type Photo } from './photos';
import { COST_LABEL, DAY_IDS, dayNumber, dayTotals, itemCosts, legacy, sum } from './trip';
import { regionFor } from './weather';

export const TITLE = 'Vietnam · 2027';
export const SUBTITLE = 'Itinerario del 5 al 21 de febrero, de Madrid a la bahía de Hạ Long y vuelta.';

export interface ExportEvent {
  time: string;
  title: string;
  text: string;
  kind: Kind;
  costs: string[];
}
export interface ExportDay {
  id: string;
  /** Date and region. */
  date: string;
  place: string;
  cost: string;
  photo: Photo | null;
  alt: string;
  events: ExportEvent[];
}

/** The whole trip with the current choices: the one source for the PDF, Word and PowerPoint downloads. */
export const itinerary = (): ExportDay[] =>
  DAY_IDS.map((id) => {
    const plan = legacy.VNB.planDay(id);
    const [shotKey, alt] = dayShot(id, plan.sw?.id);
    return {
      id,
      date: [capitalize(tripDate(dayNumber(id))), regionFor(id)].filter(Boolean).join(' · '),
      place: plan.place,
      cost: `~${eur(sum(dayTotals(id)))}`,
      photo: photo(shotKey),
      alt,
      events: plan.items.map((item) => {
        const costs = itemCosts(id, plan, item);
        return {
          time: item.time,
          title: item.title,
          text: item.text,
          kind: eventKind(item.title, costs.some((c) => c.kind === 'act')),
          costs: costs.map((c) => (c.kind === 'note' ? c.note : `${COST_LABEL[c.kind]} ~${eur(c.value)}`)),
        };
      }),
    };
  });

export const credit = (p: Photo) => [p.by, p.lic].filter(Boolean).join(' · ');
