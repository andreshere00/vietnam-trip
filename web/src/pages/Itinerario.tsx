import { BedDouble, Car, ChevronLeft, ChevronRight, Download, ExternalLink, Footprints, Sparkles, Ticket, Utensils } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Figure } from '@/components/Figure';
import { WeatherNote } from '@/components/WeatherNote';
import { PrintItinerary } from '@/components/PrintItinerary';
import { PageTitle } from '@/components/Section';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { capitalize, eur, tripDate } from '@/lib/format';
import { dayShot } from '@/lib/day-photos';
import { eventPhoto } from '@/lib/event-photos';
import { COST_ICON, eventKind } from '@/lib/icons';
import { photo as findPhoto } from '@/lib/photos';
import { href, internalUrl, replaceParams } from '@/lib/router';
import { COSTS, COST_LABEL, DAY_IDS, dayNumber, dayTotals, itemCosts, legacy, sum } from '@/lib/trip';
import type { Cost } from '@/lib/types';
import { cn } from '@/lib/utils';
import { regionFor, weatherFor, type Region } from '@/lib/weather';

/* Tết 2027: mùng 1 is Saturday 6 February. */
const lunar = (n: number) => (n >= 6 && n <= 9 ? `Mùng ${n - 5}` : n === 5 ? 'Giao thừa' : null);

const INFO = [
  ['tet', 'Tết', Sparkles],
  ['trans', 'Cómo moverse', Car],
  ['tick', 'Entradas y gestiones', Ticket],
  ['food', 'Dónde y qué comer', Utensils],
  ['sleep', 'Dónde dormir', BedDouble],
] as const;

const REGION_DOT: Record<Region, string> = { Norte: 'bg-pine', Centro: 'bg-[#d99100]', Sur: 'bg-primary' };

function CostIcon({ kind }: { kind: Cost }) {
  const Icon = COST_ICON[kind];
  return <Icon aria-hidden className="size-4 shrink-0 text-primary" />;
}

function CostBadge({ kind, value }: { kind: Cost; value: number }) {
  const Icon = COST_ICON[kind];
  return (
    <Badge>
      <Icon aria-hidden />
      {COST_LABEL[kind]} ~{eur(value)}
    </Badge>
  );
}

export function Itinerario({ params }: { params: URLSearchParams }) {
  const requested = params.get('dia') ?? '';
  const day = DAY_IDS.includes(requested) ? requested : DAY_IDS[0];
  const index = DAY_IDS.indexOf(day);
  const n = dayNumber(day);
  const plan = legacy.VNB.planDay(day);
  const totals = dayTotals(day);
  const select = (id: string) => replaceParams('/itinerario', { dia: id });
  const [printing, setPrinting] = useState(false);
  const stopPrinting = useCallback(() => setPrinting(false), []);
  const strip = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = strip.current;
    const current = box?.querySelector<HTMLElement>('[aria-current="date"]');
    if (box && current) box.scrollLeft = current.offsetLeft - box.offsetLeft - (box.clientWidth - current.clientWidth) / 2;
  }, [day]);

  const [shotKey, shotAlt] = dayShot(day, plan.sw?.id);
  const photo = findPhoto(shotKey);
  const opts = legacy.OPTS[day] ?? {};
  const weather = weatherFor(day);

  return (
    <div className="page">
      <div className="flex flex-wrap items-end justify-between gap-x-6">
        <PageTitle title="Itinerario">Diecisiete días, de Madrid a la bahía de Hạ Long y vuelta.</PageTitle>
        <Button className="mb-6" disabled={printing} onClick={() => setPrinting(true)}>
          <Download aria-hidden />
          Descargar PDF
        </Button>
      </div>
      {printing && <PrintItinerary onDone={stopPrinting} />}

      <div ref={strip} role="group" aria-label="Elegir día" className="-mx-5 flex snap-x gap-2 overflow-x-auto px-5 pt-1 pb-3">
        {DAY_IDS.map((id) => {
          const region = regionFor(id);
          return (
          <button
            key={id}
            type="button"
            aria-current={id === day ? 'date' : undefined}
            aria-label={[legacy.VN.NAMES[id], tripDate(dayNumber(id)), region].filter(Boolean).join(' · ')}
            onClick={() => select(id)}
            className={cn(
              'flex min-h-14 min-w-12 shrink-0 snap-center flex-col items-center justify-center rounded-md border px-2 py-1.5',
              id === day ? 'border-primary bg-primary font-bold text-primary-foreground' : 'hover:bg-secondary',
            )}
          >
            <span className="text-sm capitalize">{legacy.VN.NAMES[id].split(' ')[0]}</span>
            <span className="font-serif text-2xl leading-none">{dayNumber(id)}</span>
            {/* Kept on flight days too, so every button lines up. */}
            <span className="mt-1 flex h-4 items-center gap-1 text-[0.6875rem] leading-none font-normal">
              {region && (
                <>
                  <span aria-hidden className={cn('size-1.5 rounded-full', id === day ? 'bg-current' : REGION_DOT[region])} />
                  {region}
                </>
              )}
            </span>
          </button>
          );
        })}
      </div>

      <div key={day} className="enter mt-6 grid gap-10 lg:grid-cols-[1fr_20rem]">
        <section aria-labelledby="day-title" className="min-w-0">
          <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-muted-foreground">
            {capitalize(tripDate(n))}
            {lunar(n) && <Badge variant="tet">{lunar(n)} · Tết</Badge>}
          </p>
          <h2 id="day-title" className="text-[1.75rem] leading-tight md:text-[2rem]">
            {plan.place}
          </h2>
          {(plan.sw || plan.adds.length > 0) && (
            <p className="mt-1 text-sm">
              Con vuestra elección: {[plan.sw?.title, ...plan.adds.map((a) => a.title)].filter(Boolean).join(', ')}.{' '}
              <a href={href('/ideas')} className="font-semibold text-pine underline underline-offset-4 hover:decoration-2">
                Cambiar
              </a>
            </p>
          )}

          {weather && <WeatherNote weather={weather} />}

          <ol className="mt-4 border-t border-foreground">
            {plan.items.map((item, i) => {
              const link = legacy.VNB.itemLink(day, item, plan.place);
              const costs = itemCosts(day, plan, item);
              const picture = eventPhoto(day, item, plan);
              const { label, Icon } = eventKind(item.title, costs.some((c) => c.kind === 'act'));
              return (
                <li key={`${item.time}-${i}`} className="grid grid-cols-[3.5rem_1fr] gap-x-4 border-b py-4">
                  <p className="pt-0.5 font-semibold">{item.time}</p>
                  <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <p className="mb-1 flex items-center gap-2 text-sm font-semibold text-primary">
                      <span aria-hidden className="flex size-6 items-center justify-center rounded-sm bg-highlight text-black">
                        <Icon className="size-4" />
                      </span>
                      {label}
                    </p>
                    <h3 className="text-[1.375rem] leading-snug break-words">{item.title}</h3>
                    {item.text && <p className="max-w-[68ch]">{item.text}</p>}
                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
                      {costs.map((c, k) =>
                        c.kind === 'note' ? (
                          <Badge key={k}>{c.note}</Badge>
                        ) : (
                          <CostBadge key={k} kind={c.kind} value={c.value} />
                        ),
                      )}
                      {link && (
                        <Button asChild variant="link">
                          <a {...(internalUrl(link.u) ? { href: internalUrl(link.u)! } : { href: link.u, target: '_blank', rel: 'noreferrer' })}>
                            {link.book ? 'Reservar' : 'Ver en el mapa'}
                            <ExternalLink aria-hidden />
                            <span className="sr-only">: {item.title}</span>
                          </a>
                        </Button>
                      )}
                    </div>
                  </div>
                  {picture ? (
                    <Figure photo={picture} alt={item.title} className="w-full max-w-72 sm:w-40 sm:shrink-0" />
                  ) : (
                    /* No photo of this yet: its kind, rather than a picture of something else. */
                    <div aria-hidden className="hidden aspect-3/2 w-40 shrink-0 items-center justify-center bg-muted text-primary sm:flex">
                      <Icon className="size-8" strokeWidth={1.25} />
                    </div>
                  )}
                  </div>
                </li>
              );
            })}
          </ol>

          <div className="mt-4 flex justify-between gap-3">
            <Button variant="outline" disabled={index === 0} onClick={() => select(DAY_IDS[index - 1])}>
              <ChevronLeft aria-hidden />
              Día anterior
            </Button>
            <Button variant="outline" disabled={index === DAY_IDS.length - 1} onClick={() => select(DAY_IDS[index + 1])}>
              Día siguiente
              <ChevronRight aria-hidden />
            </Button>
          </div>
        </section>

        <aside aria-label="Resumen del día" className="min-w-0 space-y-6">
          <Card>
            <h3 className="text-xl">Coste del día</h3>
            <p className="font-serif text-4xl font-medium">~{eur(sum(totals))}</p>
            <p className="text-sm text-muted-foreground">por persona</p>
            <dl className="mt-3">
              {COSTS.filter((k) => totals[k]).map((k) => (
                <div key={k} className="flex justify-between border-t py-1.5">
                  <dt className="flex items-center gap-2">
                    <CostIcon kind={k} />
                    {COST_LABEL[k]}
                  </dt>
                  <dd className="font-semibold">{eur(totals[k])}</dd>
                </div>
              ))}
            </dl>
            {legacy.NOLODGE[day] && <p className="mt-2 text-sm">{legacy.NOLODGE[day]}</p>}
          </Card>
          <p className="flex gap-2 text-sm text-muted-foreground">
            <Footprints aria-hidden className="mt-0.5 size-4 shrink-0" />
            Los horarios y precios son orientativos: confirmadlos al reservar, sobre todo en Tết.
          </p>
          {photo && <Figure photo={photo} alt={shotAlt} />}
          <Accordion type="multiple" className="border-t">
            {INFO.filter(([key]) => opts[key]?.length).map(([key, title, Icon]) => (
              <AccordionItem key={key} value={key}>
                <AccordionTrigger>
                  <span className="flex items-center gap-2">
                    <Icon aria-hidden className="size-4 text-primary" />
                    {title}
                  </span>
                </AccordionTrigger>
                <AccordionContent>
                  <ul className="space-y-3">
                    {opts[key]!.map(([name, price, text]) => (
                      <li key={name}>
                        <p className="font-semibold">{name}</p>
                        {price && price !== '—' && <p className="text-sm text-pine">{price}</p>}
                        <p className="text-base">{text}</p>
                      </li>
                    ))}
                  </ul>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </aside>
      </div>
    </div>
  );
}
