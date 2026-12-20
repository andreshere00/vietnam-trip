import { useEffect, useRef } from 'react';
import { NAV, Shell } from '@/components/Shell';
import { TooltipProvider } from '@/components/ui/tooltip';
import { useRoute } from '@/lib/router';
import { useTrip } from '@/lib/trip';
import { Ideas } from '@/pages/Ideas';
import { Inicio } from '@/pages/Inicio';
import { Itinerario } from '@/pages/Itinerario';
import { Presupuesto } from '@/pages/Presupuesto';
import { Reservas } from '@/pages/Reservas';

export function App() {
  useTrip();
  const { path, params } = useRoute();
  const page = NAV.find((n) => n.path === path) ?? NAV[0];
  const first = useRef(true);

  useEffect(() => {
    document.title = `${page.label} · Vietnam 2027`;
    if (first.current) first.current = false;
    else window.scrollTo(0, 0);
  }, [page]);

  return (
    <TooltipProvider>
      <Shell path={page.path}>
        {page.path === '/itinerario' ? (
          <Itinerario params={params} />
        ) : page.path === '/reservas' ? (
          <Reservas params={params} />
        ) : page.path === '/presupuesto' ? (
          <Presupuesto />
        ) : page.path === '/ideas' ? (
          <Ideas params={params} />
        ) : (
          <Inicio />
        )}
      </Shell>
    </TooltipProvider>
  );
}
