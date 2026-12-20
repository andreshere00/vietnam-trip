import { Cloud, CloudFog, CloudRain, CloudSun, Droplets, Shirt, Snowflake, Sun } from 'lucide-react';
import type { Weather } from '@/lib/types';

/* The data names Material icons; these are the Lucide equivalents. */
const ICON: Record<string, typeof Cloud> = {
  wb_sunny: Sun,
  sunny: Sun,
  humidity_high: Droplets,
  partly_cloudy_day: CloudSun,
  cloud: Cloud,
  filter_drama: Cloud,
  rainy: CloudRain,
  foggy: CloudFog,
  ac_unit: Snowflake,
};

export function WeatherNote({ weather: w }: { weather: Weather }) {
  const Icon = ICON[w.i] ?? Cloud;
  return (
    <div className="mt-3 flex gap-3 rounded-md border p-4">
      <Icon aria-hidden className="mt-0.5 size-6 shrink-0 text-pine" strokeWidth={1.5} />
      <div className="min-w-0">
        <p className="font-semibold">
          {w.l} · {w.t[0]}–{w.t[1]}&nbsp;°C
        </p>
        <p className="text-sm text-muted-foreground">
          {w.h}&nbsp;% de humedad · {w.r}
        </p>
        <p className="mt-1 flex gap-2">
          <Shirt aria-hidden className="mt-1 size-4 shrink-0" />
          <span className="min-w-0">{w.tip}</span>
        </p>
        <p className="mt-1 text-sm text-muted-foreground">Media histórica de febrero, no es una previsión.</p>
      </div>
    </div>
  );
}
