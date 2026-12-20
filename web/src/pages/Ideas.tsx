import { Check, ExternalLink, RotateCcw, Route, Utensils } from 'lucide-react';
import { Figure } from '@/components/Figure';
import { PageTitle } from '@/components/Section';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { plural, signedEur } from '@/lib/format';
import { firstPhoto } from '@/lib/photos';
import { replaceParams } from '@/lib/router';
import { blocked, choose, delta, isSelected, legacy, resetChoices } from '@/lib/trip';
import type { Alt, Zone } from '@/lib/types';
import { cn } from '@/lib/utils';

const span = (a: Alt) => {
  const days = Object.keys(a.days).map((d) => legacy.VN.NAMES[d]);
  return days.length > 1 ? `${days[0]} – ${days[days.length - 1]} feb` : `${days[0]} feb`;
};

function AltCard({ alt }: { alt: Alt }) {
  const on = isSelected(alt.id);
  const why = on ? '' : blocked(alt);
  const cost = delta(alt);
  const images = legacy.VN.altImgs(alt);
  const photo = firstPhoto(typeof images === 'string' ? [images] : images);
  return (
    <Card className={cn('flex flex-col', on && 'border-pine')}>
      {photo && <Figure photo={photo} alt={alt.title} className="mb-3" />}
      <p className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
        <span>
          {alt.kind === 'swap' ? 'Cambia el plan' : 'Añade'} · {span(alt)}
        </span>
        {alt.pref && <Badge variant="done">Recomendada</Badge>}
      </p>
      <h3 className="mt-1 text-[1.375rem] leading-snug">{alt.title}</h3>
      <p>{alt.s}</p>
      <p className="mt-2 font-semibold">
        {alt.kind === 'add' && Math.round(cost) === 0 ? 'Sin coste fijo' : `${signedEur(cost)} por persona`}
      </p>
      <Accordion type="single" collapsible>
        <AccordionItem value="plan" className="border-b-0">
          <AccordionTrigger>Ver horario</AccordionTrigger>
          <AccordionContent>
            {Object.entries(alt.days).map(([d, info]) => (
              <div key={d} className="mt-2">
                <p className="font-semibold text-pine">
                  {legacy.VN.NAMES[d]} feb{info.place && ` · ${info.place}`}
                </p>
                <ul>
                  {info.ev.map(([time, title]) => (
                    <li key={time + title} className="grid grid-cols-[3.5rem_1fr] gap-2 border-t py-1.5">
                      <span>{time}</span>
                      <span className="min-w-0">{title}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </AccordionContent>
        </AccordionItem>
      </Accordion>
      <div className="mt-auto pt-2">
        {why && <p className="mb-2 text-sm text-muted-foreground">{why}</p>}
        <Button
          variant={on ? 'default' : 'outline'}
          aria-pressed={on}
          disabled={Boolean(why)}
          onClick={() => choose(alt, alt.north ? true : !on)}
          className="w-full"
        >
          {on && <Check aria-hidden />}
          {why ? 'No disponible' : on ? 'Elegida' : 'Elegir'}
          <span className="sr-only">: {alt.title}</span>
        </Button>
      </div>
    </Card>
  );
}

function ZoneSection({ zone, price }: { zone: Zone; price: number }) {
  const spots = zone.spots.filter((s) => !price || s.t === price);
  const tiers = legacy.VNFOOD.TIERS;
  return (
    <AccordionItem value={zone.id}>
      <AccordionTrigger>
        <span className="font-serif text-2xl font-medium">{zone.n}</span>
        <span className="ml-3 text-sm font-normal text-muted-foreground">
          {zone.when} · {plural(spots.length, 'sitio', 'sitios')}
        </span>
      </AccordionTrigger>
      <AccordionContent>
        {zone.tet ? <Badge variant="tet">Coincide con el Tết</Badge> : null}
        <p className="mt-2 max-w-[68ch]">{zone.tip}</p>
        <p className="mt-2">
          <span className="font-semibold">Qué probar:</span> {zone.dishes.join(', ')}.
        </p>
        <ul className="mt-3 grid gap-3 md:grid-cols-2">
          {spots.map((s) => (
            <li key={s.n} className="rounded-md border p-4">
              <p className="font-semibold">{s.n}</p>
              <p className="text-sm text-muted-foreground">
                {tiers.find((t) => t.t === s.t)?.k} · {s.k} · {s.p} por persona{s.a && ` · ${s.a}`}
              </p>
              <p>{s.d}</p>
              {s.tag && <Badge className="mt-1">{s.tag}</Badge>}
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${s.n} ${zone.city}`)}`}
                target="_blank"
                rel="noreferrer"
                className="mt-1 flex min-h-11 w-fit items-center gap-2 font-semibold text-pine underline underline-offset-4"
              >
                Buscar en el mapa
                <ExternalLink aria-hidden className="size-4" />
                <span className="sr-only">: {s.n}</span>
              </a>
            </li>
          ))}
        </ul>
        {!spots.length && <p className="mt-3">Nada destacado en este tramo de precio.</p>}
      </AccordionContent>
    </AccordionItem>
  );
}

const chip = 'min-h-11 shrink-0 rounded-md border px-3 font-semibold';

export function Ideas({ params }: { params: URLSearchParams }) {
  const tab = params.get('tipo') === 'comida' ? 'comida' : 'alternativas';
  const groups = [...new Set(legacy.VN.ALTS.map((a) => a.grp))];
  const group = groups.includes(params.get('grupo') ?? '') ? params.get('grupo')! : groups[0];
  const price = Number(params.get('precio')) || 0;
  const zones = legacy.VNFOOD.ZONES.filter((z) => legacy.VNB.foodZone(z.id));
  const set = (next: Record<string, string>) => replaceParams('/ideas', next);

  return (
    <div className="page">
      <PageTitle title="Ideas">Cambiad el plan a vuestro gusto y decidid dónde comer. El presupuesto se recalcula solo.</PageTitle>
      <Tabs value={tab} onValueChange={(v) => set({ tipo: v })}>
        <TabsList aria-label="Tipo de idea">
          <TabsTrigger value="alternativas">
            <Route aria-hidden className="mx-auto block size-4 sm:mr-1.5 sm:inline sm:align-[-0.125em]" />
            Alternativas
          </TabsTrigger>
          <TabsTrigger value="comida">
            <Utensils aria-hidden className="mx-auto block size-4 sm:mr-1.5 sm:inline sm:align-[-0.125em]" />
            Comida
          </TabsTrigger>
        </TabsList>

        <TabsContent value="alternativas">
          <div role="group" aria-label="Grupo de alternativas" className="-mx-5 flex gap-2 overflow-x-auto px-5 py-4 md:flex-wrap">
            {groups.map((g) => (
              <button
                key={g}
                type="button"
                aria-pressed={g === group}
                onClick={() => set({ tipo: 'alternativas', grupo: g })}
                className={cn(chip, g === group ? 'border-pine bg-accent' : 'hover:bg-secondary')}
              >
                {g}
              </button>
            ))}
          </div>
          <h2 className="mb-4 text-[1.75rem]">{group}</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {legacy.VN.ALTS.filter((a) => a.grp === group).map((a) => (
              <AltCard key={a.id} alt={a} />
            ))}
          </div>
          <Button
            variant="outline"
            className="mt-8"
            onClick={() => {
              if (window.confirm('¿Volver al plan recomendado? Se pierde vuestra elección de alternativas.')) resetChoices();
            }}
          >
            <RotateCcw aria-hidden />
            Restaurar el plan recomendado
          </Button>
        </TabsContent>

        <TabsContent value="comida">
          <p className="max-w-[68ch] py-4">
            <Badge variant="tet">Tết</Badge> Del 5 al 10 de febrero muchos locales de barrio cierran: comprobad el horario antes de ir y
            tened un plan B.
          </p>
          <div role="group" aria-label="Filtrar por precio" className="flex flex-wrap gap-2 pb-4">
            {[{ t: 0, k: 'Todo', n: '' }, ...legacy.VNFOOD.TIERS].map((t) => (
              <button
                key={t.t}
                type="button"
                aria-pressed={price === t.t}
                onClick={() => set({ tipo: 'comida', ...(t.t ? { precio: String(t.t) } : {}) })}
                className={cn(chip, price === t.t ? 'border-pine bg-accent' : 'hover:bg-secondary')}
              >
                {t.k} {t.n}
              </button>
            ))}
          </div>
          <h2 className="sr-only">Dónde comer, por zona</h2>
          <Accordion type="multiple" defaultValue={[zones[0]?.id]} className="border-t">
            {zones.map((z) => (
              <ZoneSection key={z.id} zone={z} price={price} />
            ))}
          </Accordion>
          <p className="mt-4 max-w-[68ch] text-sm text-muted-foreground">
            Precios estimados para una comida por persona. Los locales abren, cierran y cambian: confirmad antes de ir.
          </p>
        </TabsContent>
      </Tabs>
    </div>
  );
}
