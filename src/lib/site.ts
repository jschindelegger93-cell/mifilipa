import settings from '../data/settings.json';

/** Klickdummy-Modus: noindex + robots Disallow. BEI GO-LIVE AUF false SETZEN. */
export const KLICKDUMMY = true;
/** Demo-Panel "Tracking-Log" unten links (nur für Präsentation). */
export const TRACKING_LOG = true;

export const site = settings;
export const SITE_URL = 'https://mifilipa.netlify.app';

export const nav = [
  { href: '/shop/', label: 'Shop' },
  { href: '/gravur/', label: 'Die Gravur' },
  { href: '/geschenke/', label: 'Geschenkideen' },
  { href: '/ratgeber/', label: 'Ratgeber' },
  { href: '/ueber-mich/', label: 'Über mich' },
];

export const euro = (n: number) =>
  '€ ' + n.toLocaleString('de-AT', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const dateAT = (d: Date) =>
  d.toLocaleDateString('de-AT', { day: 'numeric', month: 'long', year: 'numeric' });

export const GRAVUREN = ['Mama', 'Oma', 'Opa', 'Papa'];
export const MAX_ZEICHEN = 14;
