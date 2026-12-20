import { useMemo, useSyncExternalStore } from 'react';

/* Hash routing: deep links survive GitHub Pages without server rewrites. */
const subscribe = (l: () => void) => {
  window.addEventListener('hashchange', l);
  return () => window.removeEventListener('hashchange', l);
};

export function useRoute() {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash);
  return useMemo(() => {
    const [path, query = ''] = hash.replace(/^#/, '').split('?');
    return { path: path || '/', params: new URLSearchParams(query) };
  }, [hash]);
}

export function href(path: string, params?: Record<string, string>) {
  const query = params ? new URLSearchParams(params).toString() : '';
  return `#${path}${query ? `?${query}` : ''}`;
}

/** Reflects a tab, day or filter in the URL without adding a history entry. */
export function replaceParams(path: string, params: Record<string, string>) {
  window.history.replaceState(null, '', href(path, params));
  window.dispatchEvent(new HashChangeEvent('hashchange'));
}

/** The data links to tabs of the current site's reservas.html; map those to this app. Null for external links. */
export function internalUrl(url: string) {
  const match = url.match(/reservas\.html#?([\w-]*)/);
  if (!match) return null;
  return href('/reservas', { tipo: ['transporte', 'entradas'].includes(match[1]) ? match[1] : 'estancia' });
}
