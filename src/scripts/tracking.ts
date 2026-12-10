/* Tracking: schreibt Events in window.dataLayer (GTM-bereit) + Demo-Log */
declare global { interface Window { dataLayer: Record<string, unknown>[] } }
window.dataLayer = window.dataLayer || [];

const list = document.querySelector<HTMLElement>('[data-tlog-list]');
const count = document.querySelector<HTMLElement>('[data-tlog-count]');
const wrap = document.querySelector<HTMLElement>('[data-tlog]');
let n = 0;

export function track(event: string, data: Record<string, unknown> = {}) {
  window.dataLayer.push({ event, ...data });
  if (!list || !count) return;
  n++;
  count.textContent = String(n);
  const row = document.createElement('div');
  const t = new Date().toLocaleTimeString('de-AT', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const extra = Object.values(data).filter(Boolean).join(' · ');
  row.textContent = `${t}  ${event}${extra ? '  ' + extra : ''}`;
  list.prepend(row);
}

wrap?.querySelector('[data-tlog-toggle]')?.addEventListener('click', (e) => {
  const open = wrap.classList.toggle('is-open');
  (e.currentTarget as HTMLElement).setAttribute('aria-expanded', String(open));
});

document.addEventListener('click', (e) => {
  const el = (e.target as HTMLElement).closest<HTMLElement>('[data-track]');
  if (!el) return;
  track(el.dataset.track!, { position: el.dataset.trackPos, text: el.textContent?.trim().slice(0, 40) });
});

// Scrolltiefe 25/50/75/100
const marks = new Set<number>();
addEventListener('scroll', () => {
  const h = document.documentElement;
  const pct = ((scrollY + innerHeight) / h.scrollHeight) * 100;
  [25, 50, 75, 100].forEach((m) => { if (pct >= m - 0.5 && !marks.has(m)) { marks.add(m); track('scroll_depth', { prozent: m }); } });
}, { passive: true });
