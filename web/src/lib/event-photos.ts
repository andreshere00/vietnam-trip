import { photo } from './photos';
import { legacy } from './trip';
import type { Plan, PlanItem } from './types';

/** Events whose place photo says little about what you actually do there. */
const BY_TITLE: [RegExp, string][] = [
  [/campo de tiro/i, 'cuchi-3'],
  [/paseo exterior: ópera/i, 'buudien'],
  [/^ópera/i, 'opera'],
  [/atardecer en el bitexco/i, 'bitexco'],
  [/vincom/i, 'vincom'],
  [/barca de cestas/i, 'thung'],
  [/paseo junto al río y farolillos/i, 'hoaiboat'],
  [/compras de despedida/i, 'hoian-3'],
];

/** The photo of the place where an event happens, using the previous site's event → place tables. */
export function eventPhoto(day: string, item: PlanItem, plan: Plan) {
  const override = BY_TITLE.find(([re]) => re.test(item.title));
  if (override) return photo(override[1]);
  const { VN } = legacy;
  let place: string | null | undefined;
  if (item.alt) {
    const at = item.alt.days[day].ev.findIndex((v) => v[0] === item.time && v[1] === item.title);
    place = VN.AG[item.alt.id]?.[day]?.[at];
  } else {
    place = VN.EVP[day]?.[plan.items.filter((i) => !i.alt).indexOf(item)];
  }
  const image = place ? (VN.PLACE[place]?.img ?? VN.XIMG[place]) : undefined;
  const own = photo(image);
  if (own || !item.alt) return own;
  // An extra without a mapped place: use the alternative's own photo.
  const images = VN.altImgs(item.alt);
  return item.alt.kind === 'add' ? photo(typeof images === 'string' ? images : images[0]) : null;
}
