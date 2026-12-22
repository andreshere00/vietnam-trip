import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Badge } from '@/components/ui/badge';
import { credit, itinerary, SUBTITLE, TITLE } from '@/lib/itinerary';
import { prefersDark } from '@/lib/theme';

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

  /* Browsers print with the system's light scheme unless told otherwise; @page colours the margins too. */
  const dark = prefersDark();
  const paper = `@media print { :root, :root[data-theme] { color-scheme: ${dark ? 'dark' : 'light'}; } @page { background: ${dark ? '#0b0f0e' : '#ffffff'}; } }`;

  return createPortal(
    <div ref={sheet} className="print-sheet">
      <style>{paper}</style>
      <h1 className="text-[2.5rem] leading-tight">{TITLE}</h1>
      <Rule />
      <p className="mt-2 mb-6 text-muted-foreground">{SUBTITLE}</p>

      {itinerary().map((day) => (
        <section key={day.id} className="border-t border-foreground pt-3 pb-6">
          <div className="flex break-inside-avoid items-start justify-between gap-6">
            <div>
              <p className="text-sm font-semibold text-muted-foreground">{day.date}</p>
              <h2 className="text-[1.75rem] leading-tight">{day.place}</h2>
              <Rule />
              <p className="mt-2 text-sm">
                Coste del día: <strong>{day.cost}</strong> por persona
              </p>
            </div>
            {day.photo && (
              <figure className="w-48 shrink-0">
                <img src={day.photo.src} alt={day.alt} className="aspect-3/2 w-full object-cover" />
                {day.photo.by && <figcaption className="truncate text-xs text-muted-foreground">{credit(day.photo)}</figcaption>}
              </figure>
            )}
          </div>

          <ol>
            {day.events.map(({ time, title, text, kind: { label, Icon }, costs }, i) => (
              <li key={`${time}-${i}`} className="grid break-inside-avoid grid-cols-[3.5rem_1fr] gap-x-4 border-b py-2">
                <p className="font-semibold">{time}</p>
                <div className="min-w-0">
                  <p className="flex items-center gap-2 text-sm font-semibold text-primary">
                    <span aria-hidden className="flex size-5 items-center justify-center rounded-sm bg-highlight text-black">
                      <Icon className="size-3.5" />
                    </span>
                    {label}
                  </p>
                  <h3 className="text-lg leading-snug">{title}</h3>
                  {text && <p className="text-sm">{text}</p>}
                  {costs.length > 0 && (
                    <div className="mt-1 flex flex-wrap gap-2">
                      {costs.map((c, k) => (
                        <Badge key={k}>{c}</Badge>
                      ))}
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>,
    document.body,
  );
}
