import { legacy } from './trip';

const files = import.meta.glob('../../../legacy/assets/img/*.jpg', { eager: true, query: '?url', import: 'default' }) as Record<
  string,
  string
>;
const byName = Object.fromEntries(Object.entries(files).map(([path, url]) => [path.split('/').pop()!.slice(0, -4), url]));

export interface Photo {
  src: string;
  by: string;
  lic: string;
}

export function photo(key: string | undefined): Photo | null {
  if (!key || !byName[key]) return null;
  // Gallery shots are named "<place>-N" and keep their credit in GAL.
  const extra = legacy.VN.GAL[key.replace(/-\d+$/, '')]?.find(([name]) => name === key);
  const credit = legacy.VN.PH[key] ?? (extra && { by: extra[1], lic: extra[2] });
  return { src: byName[key], by: credit?.by ?? '', lic: credit?.lic ?? '' };
}

export const firstPhoto = (keys: string[] | undefined) => {
  for (const key of keys ?? []) {
    const found = photo(key);
    if (found) return found;
  }
  return null;
};
