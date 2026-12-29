import { BedDouble, Car, Check, CircleAlert, Ticket } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { ExtLink } from '@/components/ExtLink';
import { PageTitle } from '@/components/Section';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { capitalize, eur, eurExact, plural, signedEur, tripDate } from '@/lib/format';
import { replaceParams } from '@/lib/router';
import { confirmation, dayNumber, isBooked, legacy, roomPerPerson, setBooked, setConfirmation } from '@/lib/trip';
import type { BookingTab, Hotel, Leg, Stay, TripEvent } from '@/lib/types';
import { cn } from '@/lib/utils';

const TABS: [BookingTab, string][] = [
  ['estancia', 'Alojamiento'],
  ['transporte', 'Transporte'],
  ['entradas', 'Entradas'],
];
const HOW = { online: 'Comprar en línea', tour: 'Reservar excursión', taquilla: 'En la entrada' };
const day = (d: string) => capitalize(tripDate(dayNumber(d)));

function Booking(props: { id: string; title: string; meta: ReactNode; bookable?: boolean; doneLabel?: string; children: ReactNode }) {
  const { id, title, meta, children, bookable = true, doneLabel = 'Reservado' } = props;
  const done = bookable && isBooked(id);
  const url = confirmation(id);
  const invalid = url !== '' && !/^https?:\/\/\S+$/i.test(url);
  return (
    <Card className={cn(done && 'border-pine')}>
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div className="min-w-0 flex-1 basis-64">
          <h2 className="text-[1.375rem] leading-snug break-words">{title}</h2>
          <p className="text-muted-foreground">{meta}</p>
        </div>
        {bookable ? (
          <label className="flex min-h-11 cursor-pointer items-center gap-2 font-semibold">
            <input type="checkbox" name={`hecho-${id}`} className="size-5 accent-pine" checked={done} onChange={(e) => setBooked(id, e.target.checked)} />
            {doneLabel}
            <span className="sr-only">: {title}</span>
          </label>
        ) : (
          <Badge>Sin reserva previa</Badge>
        )}
      </div>
      {bookable && (
        <p className="mt-1">
          <Badge variant={done ? 'done' : 'pending'}>
            {done ? <Check aria-hidden /> : <CircleAlert aria-hidden />}
            {done ? 'Hecho' : 'Pendiente'}
          </Badge>
        </p>
      )}
      {done && (
        <div className="mt-3 flex flex-wrap items-end gap-3">
          <label className="min-w-0 flex-1 basis-64 text-sm font-semibold">
            Enlace de la confirmación
            <input
              type="url"
              name={`confirmacion-${id}`}
              autoComplete="off"
              spellCheck={false}
              placeholder="https://…"
              defaultValue={url}
              onBlur={(e) => setConfirmation(id, e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
              aria-invalid={invalid}
              aria-describedby={invalid ? `error-${id}` : undefined}
              className="mt-1 block min-h-11 w-full rounded-md border border-input bg-background px-3 text-base font-normal"
            />
          </label>
          {url && !invalid && <ExtLink url={url}>Abrir confirmación</ExtLink>}
          <p id={`error-${id}`} aria-live="polite" className="basis-full text-sm text-primary empty:hidden">
            {invalid && 'El enlace debe empezar por https://. Copiadlo entero desde el correo o la web.'}
          </p>
        </div>
      )}
      <div className="mt-3">{children}</div>
    </Card>
  );
}

function HotelInfo({ hotel, stay, alt }: { hotel: Hotel; stay: Stay; alt?: boolean }) {
  const label = alt ? 'Alternativa' : 'Hotel elegido';
  const nights = (Date.parse(hotel.out) - Date.parse(hotel.in)) / 864e5;
  const night = hotel.total / nights;
  const prices = [
    [`Total, ${plural(nights, 'noche', 'noches')}`, hotel.total],
    ['Por noche', night],
    ['Por persona y noche', night / hotel.pax],
  ] as const;
  return (
    <section aria-label={`${label}: ${hotel.name}`} className="mb-3 rounded-md border p-4">
      {alt && <p className="text-sm font-semibold text-muted-foreground">{label}</p>}
      <h3 className="text-lg font-semibold break-words" translate="no">
        {hotel.name}
      </h3>
      <address className="text-muted-foreground not-italic">{hotel.address}</address>
      {hotel.img && (
        <img
          src={hotel.img}
          alt={`Foto de ${hotel.name}`}
          width={1200}
          height={630}
          loading="lazy"
          referrerPolicy="no-referrer"
          className="mt-3 aspect-[40/21] w-full max-w-md rounded-md object-cover"
          onError={(e) => e.currentTarget.remove()}
        />
      )}
      <dl className="mt-3 grid gap-x-6 gap-y-2 sm:grid-cols-3">
        {prices.map(([label, value], i) => (
          <div key={label} className="flex flex-col-reverse justify-end">
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className={cn('font-serif tabular-nums', i === 0 ? 'text-3xl' : 'text-2xl')}>{eurExact(value)}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-1 text-sm text-muted-foreground">Reserva para {hotel.pax} personas.
        {hotel.est ? ' Precio estimado: comprobadlo en Booking.' : ''}</p>
      {(hotel.in !== stay.in || hotel.out !== stay.out) && (
        <p className="mt-2 font-semibold text-primary">Las fechas de este hotel no coinciden con las del itinerario elegido.</p>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        <ExtLink url={hotel.url} variant="default">
          <span>
            Ver en <span translate="no">Booking.com</span>
          </span>
        </ExtLink>
        <ExtLink url={`https://www.google.com/maps/search/?api=1&query=${hotel.geo}`}>Ver ubicación</ExtLink>
      </div>
    </section>
  );
}

function LodgingTotals({ stays }: { stays: Stay[] }) {
  const hotels = stays.flatMap((s) => s.hotel ?? []);
  if (!hotels.length) return null;
  const sum = (list: Hotel[], value: (h: Hotel) => number) => list.reduce((t, h) => t + value(h), 0);
  const share = (h: Hotel) => h.total / h.pax;
  const fourth = hotels.filter((h) => h.pax === 4);
  return (
    <p className="mb-4 max-w-[68ch]">
      Alojamiento reservado: <strong>{eurExact(sum(hotels, (h) => h.total))}</strong>. Cada una de las tres personas que
      hacen todo el viaje paga {eurExact(sum(hotels, share))}
      {fourth.length > 0 && <>; la cuarta, {eurExact(sum(fourth, share))}</>}.
    </p>
  );
}

function StayCard({ stay }: { stay: Stay }) {
  const { VNB } = legacy;
  const c = stay.c;
  const tiers = c.cruise ? VNB.TIERS_CRUISE : c.home ? VNB.TIERS_HOME : VNB.TIERS;
  const budgeted = roomPerPerson(c.base) * (c.cruise ? 1 : stay.nights);
  const out = new Date(`${stay.out}T00:00:00Z`).getUTCDate();
  return (
    <Booking
      id={stay.id}
      title={c.name}
      meta={`Entrada ${tripDate(dayNumber(stay.from))} · salida el ${out} · ${plural(stay.nights, 'noche', 'noches')}`}
    >
      {!stay.hotel && stay.from === 'vie19' && <p className="mb-2 font-semibold">Reservad la noche del 19: aterrizáis a las 0:55 del sábado.</p>}
      {!stay.hotel && stay.from === 'vie5' && <p className="mb-2 font-semibold">Reservad desde la noche del 5: aterrizáis a la 1:10 del sábado.</p>}
      {stay.hotel && <HotelInfo hotel={stay.hotel} stay={stay} />}
      {stay.hotel?.alts?.map((h) => (
        <HotelInfo key={h.url} hotel={h} stay={stay} alt />
      ))}
      <p className="max-w-[68ch]">{c.tip}</p>
      <Accordion type="single" collapsible>
        <AccordionItem value="tiers" className="border-b-0">
          <AccordionTrigger>Ver categorías y buscar</AccordionTrigger>
          <AccordionContent>
            <ul className="grid gap-3 lg:grid-cols-2">
              {tiers.map((t) => {
                const cost = c.cruise ? t.typ : (t.typ / 3) * stay.nights;
                return (
                  <li key={t.k} className="rounded-md border p-4">
                    <p className="flex flex-wrap items-center gap-2 font-semibold">
                      {t.n}
                      {t.k === 'mid' && <Badge variant="done">Plan base</Badge>}
                    </p>
                    <p className="font-serif text-2xl">
                      {'pp' in t
                        ? `${(t.pp as number[]).map(eur).join(' – ')} por persona`
                        : `${t.max > 9000 ? `Desde ${eur(t.min)}` : t.min ? `${eur(t.min)} – ${eur(t.max)}` : `Hasta ${eur(t.max)}`} por noche`}
                    </p>
                    <p>{t.d}</p>
                    <p className="text-sm text-muted-foreground">
                      ~{eur(cost)} por persona ({signedEur(cost - budgeted)} frente al presupuesto)
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {c.cruise ? (
                        <ExtLink url="https://www.bestpricetravel.com/halong-bay-cruises/cruise-tours">Comparar cruceros</ExtLink>
                      ) : (
                        <>
                          <ExtLink url={VNB.bkLink(stay, t)}>
                            <span translate="no">Booking.com</span>
                          </ExtLink>
                          <ExtLink url={VNB.ggh(c.ss, stay.in, stay.out)}>Google Hoteles</ExtLink>
                        </>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </Booking>
  );
}

function LegCard({ leg }: { leg: Leg }) {
  const best = leg.opts.find((o) => o.best) ?? leg.opts.find((o) => o.sel) ?? leg.opts[0];
  const buy = best.buy.find((l) => l.best) ?? best.buy[0];
  if (leg.bought) {
    const times = [
      ['Salida', leg.bought.dep],
      ['Llegada', leg.bought.arr],
      ['Duración', leg.bought.dur],
    ];
    return (
      <Booking id={leg.stuff} title={leg.t} meta={leg.d ? day(leg.d) : leg.s} doneLabel="Comprado">
        <dl className="grid grid-cols-3 gap-x-6">
          {times.map(([label, value]) => (
            <div key={label} className="flex flex-col-reverse justify-end">
              <dt className="text-sm text-muted-foreground">{label}</dt>
              <dd className="font-serif text-2xl tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-2 text-sm text-muted-foreground">Los tres vuelos internos: {eur(91)} por persona, {eur(91 * legacy.PAX)} en total.</p>
      </Booking>
    );
  }
  return (
    <Booking id={leg.stuff} title={leg.t} meta={leg.d ? `${day(leg.d)} · ${leg.s}` : leg.s}>
      <p>
        <span className="font-semibold">Recomendado: {best.n}</span> · {best.p}
        {best.t && ` · ${best.t}`}
      </p>
      {buy && <ExtLink url={buy.u}>{buy.n}</ExtLink>}
      <Accordion type="single" collapsible>
        <AccordionItem value="opts" className="border-b-0">
          <AccordionTrigger>Comparar {plural(leg.opts.length, 'opción', 'opciones')}</AccordionTrigger>
          <AccordionContent>
            <ul className="space-y-4">
              {leg.opts.map((o) => (
                <li key={o.n} className="border-t pt-3">
                  <p className="font-semibold">{o.n}</p>
                  <p>
                    {o.p}
                    {o.t && ` · ${o.t}`}
                  </p>
                  {o.note && <p className="max-w-[68ch] text-muted-foreground">{o.note}</p>}
                  {o.rail && <p className="text-sm">La venta abre hacia el {legacy.VNB.minus60(o.rail)}.</p>}
                  <div className="mt-2 flex flex-wrap gap-2">
                    {o.buy.map((l) => (
                      <ExtLink key={l.n} url={l.u}>
                        {l.n}
                      </ExtLink>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </Booking>
  );
}

function EventCard({ event }: { event: TripEvent }) {
  return (
    <Booking
      id={legacy.VNB.evKey(event)}
      bookable={event.how !== 'taquilla'}
      title={event.t}
      meta={`${day(event.d)} · ${HOW[event.how]} · ${event.p}`}
    >
      <p className="max-w-[68ch]">{event.w}</p>
      {event.tip && <p className="max-w-[68ch] text-muted-foreground">{event.tip}</p>}
      {event.links.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-2">
          {event.links.map((l) => (
            <ExtLink key={l.n} url={l.u}>
              {l.n}
            </ExtLink>
          ))}
        </div>
      )}
    </Booking>
  );
}

function Insurance() {
  return (
    <Booking id="seguro" doneLabel="Contratado" title="Seguro de viaje" meta="Para los tres, del 5 al 21 de febrero · no está en el presupuesto">
      <p className="max-w-[68ch]">
        Contratadlo cuanto antes: muchas pólizas solo cubren la cancelación completa si se contratan a los pocos días de reservar. La
        tarjeta sanitaria europea no sirve en Vietnam.
      </p>
      <Accordion type="single" collapsible>
        <AccordionItem value="ins" className="border-b-0">
          <AccordionTrigger>Comparar niveles de cobertura</AccordionTrigger>
          <AccordionContent>
            <ul className="space-y-4">
              {legacy.VNB.INS.map((t) => (
                <li key={t.k} className="border-t pt-3">
                  <p className="flex flex-wrap items-center gap-2 font-semibold">
                    {t.n} · {t.p}
                    {t.best && <Badge variant="done">Recomendado</Badge>}
                  </p>
                  <p>{t.d}</p>
                  <ul className="list-disc pl-5 text-muted-foreground">
                    {t.pts.map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {t.links.map((l) => (
                      <ExtLink key={l.n} url={l.u}>
                        {l.n}
                      </ExtLink>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </Booking>
  );
}

const TAB_ICON = { estancia: BedDouble, transporte: Car, entradas: Ticket };

function TabIcon({ tab }: { tab: keyof typeof TAB_ICON }) {
  const Icon = TAB_ICON[tab];
  return <Icon aria-hidden className="mx-auto block size-4 sm:mr-1.5 sm:inline sm:align-[-0.125em]" />;
}

export function Reservas({ params }: { params: URLSearchParams }) {
  const { VNB } = legacy;
  const requested = params.get('tipo') as BookingTab;
  const tab = TABS.some(([k]) => k === requested) ? requested : 'estancia';
  const onlyPending = params.get('ver') === 'pendientes';
  const set = (tipo: string, pending: boolean) => replaceParams('/reservas', { tipo, ...(pending ? { ver: 'pendientes' } : {}) });

  /* Order is fixed when the page opens, so ticking a box never moves the card under the pointer. */
  const [bookedAtOpen] = useState(() => new Set(Object.keys(VNB.done)));
  const pendingFirst = <T,>(list: T[], id: (x: T) => string) =>
    [...list].sort((a, b) => Number(bookedAtOpen.has(id(a))) - Number(bookedAtOpen.has(id(b)))).filter((x) => !onlyPending || !isBooked(id(x)));

  const stays = VNB.stays();
  const legs = VNB.legs();
  const events = VNB.events().filter((e) => e.id !== 'seguro');
  const pendingCount: Record<BookingTab, number> = {
    estancia: stays.filter((s) => !isBooked(s.id)).length,
    transporte: legs.filter((l) => !isBooked(l.stuff)).length + (isBooked('seguro') ? 0 : 1),
    entradas: events.filter((e) => e.how !== 'taquilla' && !isBooked(VNB.evKey(e))).length,
  };
  const { done, total } = VNB.counts();
  const empty = <p className="py-6">No queda nada pendiente aquí.</p>;
  const list = (items: ReactNode[]) => (items.length ? <div className="space-y-4">{items}</div> : empty);

  return (
    <div className="page">
      <PageTitle title="Reservas">Primero lo pendiente. Las casillas se guardan en este navegador.</PageTitle>
      <p className="mb-2 font-semibold" role="status">
        {done} de {plural(total, 'reserva hecha', 'reservas hechas')}
      </p>
      <Progress value={total ? (done / total) * 100 : 0} label="Reservas hechas" />

      <Tabs value={tab} onValueChange={(v) => set(v, onlyPending)} className="mt-8">
        <TabsList aria-label="Tipo de reserva">
          {TABS.map(([key, label]) => (
            <TabsTrigger key={key} value={key}>
              <TabIcon tab={key} />
              {label} <span className="font-normal">({pendingCount[key]})</span>
              <span className="sr-only"> pendientes</span>
            </TabsTrigger>
          ))}
        </TabsList>
        <label className="my-2 flex min-h-11 w-fit cursor-pointer items-center gap-2">
          <input type="checkbox" name="solo-pendientes" className="size-5 accent-pine" checked={onlyPending} onChange={(e) => set(tab, e.target.checked)} />
          Ocultar lo ya reservado
        </label>
        <TabsContent value="estancia">
          <LodgingTotals stays={stays} />
          {list(pendingFirst(stays, (s) => s.id).map((s) => <StayCard key={s.id} stay={s} />))}
        </TabsContent>
        <TabsContent value="transporte">
          <div className="space-y-4">
            {(!onlyPending || !isBooked('seguro')) && <Insurance />}
            {pendingFirst(legs, (l) => l.stuff).map((l) => (
              <LegCard key={l.id} leg={l} />
            ))}
          </div>
        </TabsContent>
        <TabsContent value="entradas">
          {list(pendingFirst(events, (e) => VNB.evKey(e)).map((e) => <EventCard key={e.id} event={e} />))}
        </TabsContent>
      </Tabs>
    </div>
  );
}
