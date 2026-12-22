const money = new Intl.NumberFormat('es-ES', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0,
  useGrouping: 'always',
});

export const eur = (n: number) => money.format(Math.round(n));
const exactMoney = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' });
export const eurExact = (n: number) => exactMoney.format(n);

export const signedEur = (n: number) => `${n >= 0 ? '+' : '−'}${eur(Math.abs(n))}`;

const longDate = new Intl.DateTimeFormat('es-ES', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });

/** Day of February 2027 (the trip runs from 5 to 21). */
export const tripDate = (day: number) => longDate.format(new Date(Date.UTC(2027, 1, day)));

export const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export const daysUntilDeparture = (now = new Date()) =>
  Math.ceil((Date.UTC(2027, 1, 5) - Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / 864e5);
