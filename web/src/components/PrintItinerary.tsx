import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Badge } from '@/components/ui/badge';
import { dayShot } from '@/lib/day-photos';
import { capitalize, eur, tripDate } from '@/lib/format';
import { eventKind } from '@/lib/icons';
import { photo as findPhoto } from '@/lib/photos';
import { COST_LABEL, DAY_IDS, dayNumber, dayTotals, itemCosts, legacy, sum } from '@/lib/trip';
import { regionFor } from '@/lib/weather';

/* Red rule with a yellow tip, as under the headings on screen. */
const Rule = () => (
  <span aria-hidden className="mt-1 flex h-1 w-16">
    <span className="flex-1 bg-primary" />
    <span className="w-4 bg-highlight" />
  </span>
);

/** The whole trip, only visible on paper: the browser's print dialog saves it as a PDF. */
export function PrintItinerary({ onDone }: { onDone: () => void }) {
  const sheet = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    addEventListener('afterprint', onDone);
    /* A photo that fails to load must not stop the download. */
    const images = [...sheet.current!.querySelectorAll('img')].map((img) => img.decode().catch(() => {}));
    Promise.all([document.fonts.ready, ...images]).then(() => !cancelled && print());
    return () => {
      cancelled = true;
      removeEventListener('afterprint', onDone);
    };
  }, [onDone]);

  return createPortal(
    <div ref={sheet} className="print-sheet">
      <h1 className="text-[2.5rem] leading-tight">Vietnam · 2027</h1>
      <Rule />
      <p className="mt-2 mb-6 text-muted-foreground">Itinerario del 5 al 21 de febrero, de Madrid a la bahía de Hạ Long y vuelta.</p>

      {DAY_IDS.map((day) => {
        const plan = legacy.VNB.planDay(day);
        const region = regionFor(day);
        const [shotKey, shotAlt] = dayShot(day, plan.sw?.id);
        const photo = findPhoto(shotKey);
        return (
          <section key={day} className="border-t border-foreground pt-3 pb-6">
            <div className="flex break-inside-avoid items-start justify-between gap-6">
              <div>
                <p className="text-sm font-semibold text-muted-foreground">
                  {capitalize(tripDate(dayNumber(day)))}
                  {region && ` · ${region}`}
                </p>
                <h2 className="text-[1.75rem] leading-tight">{plan.place}</h2>
                <Rule />
                <p className="mt-2 text-sm">
                  Coste del día: <strong>~{eur(sum(dayTotals(day)))}</strong> por persona
                </p>
              </div>
              {photo && (
                <figure className="w-48 shrink-0">
                  <img src={photo.src} alt={shotAlt} className="aspect-3/2 w-full object-cover" />
                  {photo.by && (
                    <figcaption className="truncate text-xs text-muted-foreground">
                      {photo.by}
                      {photo.lic && ` · ${photo.lic}`}
                    </figcaption>
                  )}
                </figure>
              )}
            </div>

            <ol>
              {plan.items.map((item, i) => {
                const costs = itemCosts(day, plan, item);
                const { label, Icon } = eventKind(item.title, costs.some((c) => c.kind === 'act'));
                return (
                  <li key={`${item.time}-${i}`} className="grid break-inside-avoid grid-cols-[3.5rem_1fr] gap-x-4 border-b py-2">
                    <p className="font-semibold">{item.time}</p>
                    <div className="min-w-0">
                      <p className="flex items-center gap-2 text-sm font-semibold text-primary">
                        <span aria-hidden className="flex size-5 items-center justify-center rounded-sm bg-highlight text-black">
                          <Icon className="size-3.5" />
                        </span>
                        {label}
                      </p>
                      <h3 className="text-lg leading-snug">{item.title}</h3>
                      {item.text && <p className="text-sm">{item.text}</p>}
                      {costs.length > 0 && (
                        <div className="mt-1 flex flex-wrap gap-2">
                          {costs.map((c, k) => (
                            <Badge key={k}>{c.kind === 'note' ? c.note : `${COST_LABEL[c.kind]} ~${eur(c.value)}`}</Badge>
                          ))}
                        </div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>
        );
      })}
    </div>,
    document.body,
  );
}
