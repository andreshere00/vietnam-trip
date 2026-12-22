import { Check, CircleAlert, MapPin } from 'lucide-react';
import { Figure } from '@/components/Figure';
import { HeaderArt } from '@/components/HeaderArt';
import { RouteMap, routeStops } from '@/components/RouteMap';
import { Section } from '@/components/Section';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Sheet } from '@/components/ui/sheet';
import { daysUntilDeparture, eur, plural } from '@/lib/format';
import { firstPhoto } from '@/lib/photos';
import { href } from '@/lib/router';
import { budget, isBooked, legacy, setBooked } from '@/lib/trip';

/* The international flights are already bought; domestic ones map to a booking leg. */
const FLIGHTS = [
  { title: 'Madrid → Ho Chi Minh', day: 'vie5', time: '0:40', note: '18\u00a0h 30, con escala' },
  { title: 'Ho Chi Minh → Đà Nẵng', day: 'lun8', time: '8:00', note: '1\u00a0h 20', leg: 'sgn-dad' },
  { title: 'Huế → Hà Nội', day: 'sab13', time: '21:55', note: '1\u00a0h 20', leg: 'hue-han' },
  { title: 'Hà Nội → Ho Chi Minh', day: 'vie19', time: '22:45', note: '2\u00a0h 10', leg: 'han-sgn' },
  { title: 'Ho Chi Minh → Madrid', day: 'dom21', time: '2:30', note: '24\u00a0h' },
];

export function Inicio() {
  const days = daysUntilDeparture();
  const counts = legacy.VNB.counts();
  const next = legacy.VNB.pending()[0];
  const { total } = budget();
  const legs = legacy.VNB.legs();
  const stops = routeStops();
  const stays = legacy.VNB.stays();

  return (
    <>
      <div className="page pt-8 md:pt-12">
        <p className="font-semibold text-pine">5–21 de febrero de 2027 · tres viajeros</p>
        <h1 className="text-[2.5rem] leading-[1.05] md:text-[4rem]">Vietnam en Tết</h1>
        <p className="mt-2">
          {days > 0 ? (
            <>
              Faltan <span className="font-serif text-[2rem] font-medium">{days}</span> {days === 1 ? 'día' : 'días'} para volar
            </>
          ) : (
            'El viaje ya ha empezado'
          )}
        </p>
      </div>
      <div className="enter mt-4 border-b">
        <HeaderArt className="block h-[11.25rem] w-full md:h-[21.25rem]" />
      </div>

      <div className="page">
        <div className="mt-8 grid gap-6 md:grid-cols-[1.4fr_1fr_1fr]">
          <Card aria-live="polite" className={next ? 'border-primary' : undefined}>
            {next ? (
              <>
                <p className="flex items-center gap-2 text-sm font-bold text-primary">
                  <CircleAlert aria-hidden className="size-4" />
                  Siguiente paso
                </p>
                <h2 className="mt-2 text-[1.625rem] leading-tight">{next.t}</h2>
                <p className="mt-2">{next.s}</p>
                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
                  <Button onClick={() => setBooked(next.id, true)}>Marcar como hecho</Button>
                  <Button asChild variant="link">
                    <a href={href('/reservas', { tipo: next.tab })}>Ver opciones</a>
                  </Button>
                </div>
              </>
            ) : (
              <p className="flex items-center gap-2 font-semibold text-pine">
                <Check aria-hidden className="size-5" />
                Todo reservado
              </p>
            )}
          </Card>
          <div className="border-t border-foreground pt-3">
            <h2 className="text-xl">Por reservar</h2>
            <p className="font-serif text-5xl font-medium">{counts.total - counts.done}</p>
            <p className="text-sm">de {plural(counts.total, 'reserva', 'reservas')}</p>
            <Button asChild variant="link">
              <a href={href('/reservas')}>Ver pendientes</a>
            </Button>
          </div>
          <div className="border-t border-foreground pt-3">
            <h2 className="text-xl">Cuánto cuesta</h2>
            <p className="font-serif text-5xl font-medium">{eur(total)}</p>
            <p className="text-sm">por persona, estimado</p>
            <Button asChild variant="link">
              <a href={href('/presupuesto')}>Ver desglose</a>
            </Button>
          </div>
        </div>

        <Section title="Vuelos">
          <ul className="border-t border-foreground">
            {FLIGHTS.map((f) => {
              const leg = f.leg ? legs.find((l) => l.id === f.leg) : null;
              if (f.leg && !leg) return null;
              const done = !leg || isBooked(leg.stuff);
              return (
                <li key={f.title} className="grid gap-x-4 border-b py-3 md:grid-cols-[1fr_14rem_10rem] md:items-center">
                  <p className="font-serif text-[1.375rem] leading-tight">{f.title}</p>
                  <p className="text-sm">
                    {legacy.VN.NAMES[f.day]} · {f.time} <span className="text-muted-foreground">· {f.note}</span>
                  </p>
                  <p className="md:justify-self-end">
                    <Badge variant={done ? 'done' : 'pending'}>
                      {done ? <Check aria-hidden /> : <CircleAlert aria-hidden />}
                      {!leg || leg.bought ? 'Comprado' : done ? 'Reservado' : 'Pendiente'}
                    </Badge>
                  </p>
                </li>
              );
            })}
          </ul>
        </Section>

        <Section title="La ruta">
          <div className="grid gap-8 md:grid-cols-[1fr_1.1fr]">
            <div className="rounded-md border p-3">
              <RouteMap />
              <p className="mt-2 flex flex-wrap gap-6 text-sm">
                <span className="flex items-center gap-2">
                  <span aria-hidden className="w-6 border-t-[3px] border-primary" /> Carretera
                </span>
                <span className="flex items-center gap-2">
                  <span aria-hidden className="w-6 border-t-[3px] border-dotted border-pine" /> Vuelo
                </span>
              </p>
            </div>
            <ol className="self-start border-t border-foreground">
              {stops.map((s, i) => {
                const stay = stays.find((x) => x.key === s.key)!;
                const photo = firstPhoto(stay.c.ph);
                return (
                  <li key={s.key} className="flex items-center justify-between gap-3 border-b py-2">
                    <div className="min-w-0">
                      <p className="font-serif text-[1.375rem]">
                        {i + 1}. {s.name}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {plural(s.nights, 'noche', 'noches')} · entrada el {legacy.VN.NAMES[stay.from]} feb
                      </p>
                    </div>
                    <Sheet
                      title={s.name}
                      trigger={
                        <Button variant="outline" aria-label={`Ver ${s.name}`}>
                          <MapPin aria-hidden />
                          Ver
                        </Button>
                      }
                    >
                      {photo && <Figure photo={photo} alt={s.name} />}
                      <p className="mt-3">{stay.c.tip}</p>
                      <Button asChild className="mt-4">
                        <a href={href('/itinerario', { dia: stay.from })}>Ver el día en el itinerario</a>
                      </Button>
                    </Sheet>
                  </li>
                );
              })}
            </ol>
          </div>
        </Section>
      </div>
    </>
  );
}
