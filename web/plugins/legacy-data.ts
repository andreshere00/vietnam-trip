import { readFileSync } from 'node:fs';
import { fileURLToPath, URL } from 'node:url';
import type { Plugin } from 'vite';

const ID = 'virtual:vn-legacy';
const file = (name: string) => fileURLToPath(new URL(`../../legacy/assets/js/${name}`, import.meta.url));

/** Returns the source between two markers, failing the build if the legacy code moved. */
function slice(source: string, from: string, to: string, name: string): string {
  const a = source.indexOf(from);
  const b = source.indexOf(to, a);
  if (a < 0 || b < 0) throw new Error(`legacy-data: cannot find ${from.trim()} … ${to.trim()} in ${name}`);
  return source.slice(a, b);
}

/**
 * Exposes the data and booking logic of the current site (../assets/js) to the app,
 * so prices, times and places are never copied by hand.
 */
export function legacyData(): Plugin {
  return {
    name: 'vn-legacy-data',
    resolveId: (id) => (id === ID ? `\0${ID}` : undefined),
    load(id) {
      if (id !== `\0${ID}`) return;
      const names = ['data.js', 'days.js', 'food.js', 'gallery.js', 'book.js', 'app.js'];
      names.forEach((n) => this.addWatchFile(file(n)));
      const [data, days, food, gallery, book, app] = names.map((n) => readFileSync(file(n), 'utf8'));

      const marker = 'return { hub: hub,';
      if (!book.includes(marker)) throw new Error('legacy-data: book.js no longer returns { hub: hub, …');
      const bookExports =
        'return { stays: stays, legs: legs, events: events, evKey: evKey, swapFor: swapFor, addsFor: addsFor, ' +
        'load: load, planDay: planDay, itemLink: itemLink, toggle: toggle, done: done, conf: conf, saveConf: saveConf, ' +
        'TIERS: TIERS, TIERS_HOME: TIERS_HOME, TIERS_CRUISE: TIERS_CRUISE, bkLink: bkLink, INS: INS, ggh: U.ggh, ' +
        'minus60: minus60, hub: hub,';

      const costs = slice(app, '  var PAX = 3', '  var P = VN.P;', 'app.js');
      const weather = slice(app, '    var WX = {', '    var tone = ', 'app.js');
      const stages = slice(app, '  var STAGES = [', '  /* ---------- Utilidades', 'app.js');

      const geo = slice(app, '  var COAST = [', '  /* t: hw autopista', 'app.js');

      return [
        'export default function loadLegacy() {',
        data,
        days,
        food,
        gallery,
        book.replace(marker, bookExports),
        costs,
        stages,
        weather,
        geo,
        'return { VN, VNB, VNFOOD, VNG, PAX, TRIPLE, LODGE, NOLODGE, FLIGHT, EXTRA, DAYS_VN, OPTS, STAGES, WX, ZONE, ALTWX, COAST, BORDER, RIVERS, LAKES, ISL };',
        '}',
      ].join('\n');
    },
  };
}
