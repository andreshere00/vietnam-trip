import { Plane } from 'lucide-react';
import { PageTitle, Section } from '@/components/Section';
import { Table } from '@/components/ui/table';
import { eur, signedEur } from '@/lib/format';
import { COST_ICON } from '@/lib/icons';
import { href } from '@/lib/router';
import { budget, COSTS, COST_LABEL, delta, isSelected, legacy, sum } from '@/lib/trip';

export function Presupuesto() {
  const b = budget();
  const chosen = legacy.VN.ALTS.filter((a) => isSelected(a.id));
  const categories = [
    ...COSTS.map((k) => ({ label: COST_LABEL[k], value: b.byCost[k], Icon: COST_ICON[k] })),
    { label: 'Vuelo internacional', value: b.flight, Icon: Plane },
  ].sort((x, y) => y.value - x.value);
  const max = categories[0].value;
  const figures = [
    ['Para los tres', eur(b.total * b.pax), 'vuelo internacional incluido'],
    ['Sin vuelo internacional', eur(b.onTrip), 'por persona'],
    ['Media diaria en Vietnam', eur(b.daily), `${legacy.DAYS_VN} días, por persona`],
  ];

  return (
    <div className="page">
      <PageTitle title="Presupuesto">Estimación por persona, en euros, con las alternativas que tenéis elegidas.</PageTitle>

      <p className="text-sm font-semibold">Total por persona, con vuelo internacional</p>
      <p className="font-serif text-[3.5rem] leading-none font-medium md:text-[4.5rem]">{eur(b.total)}</p>
      <dl className="mt-6 grid gap-4 sm:grid-cols-3">
        {figures.map(([label, value, note]) => (
          <div key={label} className="border-t border-foreground pt-3">
            <dt className="font-semibold">{label}</dt>
            <dd>
              <span className="block font-serif text-4xl font-medium">{value}</span>
              <span className="text-sm text-muted-foreground">{note}</span>
            </dd>
          </div>
        ))}
      </dl>

      <Section title="En qué se va">
        <ul className="border-t border-foreground">
          {categories.map((c) => (
            <li key={c.label} className="border-b py-3">
              <p className="flex justify-between gap-3">
                <span>
                  <c.Icon aria-hidden className="mr-2 inline size-4 text-primary" />
                  {c.label}
                  {c.label === 'Vuelo internacional' && <span className="text-muted-foreground"> · ya comprado</span>}
                </span>
                <span className="shrink-0 font-semibold">
                  {eur(c.value)} <span className="font-normal text-muted-foreground">· {Math.round((c.value / b.total) * 100)} %</span>
                </span>
              </p>
              <div aria-hidden className="mt-1.5 h-2">
                <div className="h-full rounded-r-md bg-primary" style={{ width: `${(c.value / max) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Día a día">
        <Table>
          <thead>
            <tr className="border-b border-foreground text-sm">
              <th scope="col">Día</th>
              {COSTS.map((k) => (
                <th key={k} scope="col">
                  {COST_LABEL[k]}
                </th>
              ))}
              <th scope="col">Total</th>
            </tr>
          </thead>
          <tbody>
            {b.days.map((d) => (
              <tr key={d.id}>
                <th scope="row">
                  <a href={href('/itinerario', { dia: d.id })} className="inline-flex min-h-11 items-center whitespace-nowrap text-pine underline underline-offset-4 hover:decoration-2">
                    {legacy.VN.NAMES[d.id]}
                  </a>
                </th>
                {COSTS.map((k) => (
                  <td key={k} className="whitespace-nowrap">
                    {d.totals[k] ? eur(d.totals[k]) : '—'}
                  </td>
                ))}
                <td className="font-semibold whitespace-nowrap">{eur(sum(d.totals))}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-foreground font-bold">
              <th scope="row">Total</th>
              {COSTS.map((k) => (
                <td key={k} className="whitespace-nowrap">
                  {eur(b.byCost[k])}
                </td>
              ))}
              <td className="whitespace-nowrap">{eur(b.onTrip)}</td>
            </tr>
          </tfoot>
        </Table>
      </Section>

      <Section title="Lo que habéis elegido">
        <ul className="border-t border-foreground">
          {chosen.map((a) => (
            <li key={a.id} className="flex justify-between gap-3 border-b py-3">
              <span className="min-w-0">{a.title}</span>
              <span className="shrink-0 font-semibold">{signedEur(delta(a))}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 max-w-[65ch] text-muted-foreground">
          Diferencia por persona frente al plan base.{' '}
          <a href={href('/ideas')} className="font-semibold text-pine underline underline-offset-4 hover:decoration-2">
            Cambiar alternativas
          </a>
          . No incluye el seguro de viaje.
        </p>
      </Section>
    </div>
  );
}
