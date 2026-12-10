/* Mi Filipa – globale Interaktionen (kleine Inseln, kein Framework) */
import { cart, euro, SHIP_FREE, SHIP_COST, type CartItem } from './cart';
import { track } from './tracking';

const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => Array.from(r.querySelectorAll<T>(s));
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const store = {
  get(k: string) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k: string, v: string) { try { localStorage.setItem(k, v); } catch { /* privat */ } },
};

/* ---------- Toast ---------- */
let toastTimer = 0;
export function toast(msg: string) {
  const t = $('[data-toast]');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => t.classList.remove('is-visible'), 2600);
}

/* ---------- Announcement ---------- */
(() => {
  const bar = $('[data-announce]');
  if (!bar) return;
  const closedAt = Number(store.get('mf_announce_closed') || 0);
  if (Date.now() - closedAt < 7 * 864e5) { bar.classList.add('is-hidden'); return; }
  $('[data-announce-close]', bar)?.addEventListener('click', () => {
    bar.classList.add('is-hidden');
    store.set('mf_announce_closed', String(Date.now()));
  });
  const msgs = $$('.announce__msg', bar);
  if (msgs.length < 2 || reduced) return;
  let i = 0, paused = false;
  bar.addEventListener('mouseenter', () => (paused = true));
  bar.addEventListener('mouseleave', () => (paused = false));
  bar.addEventListener('focusin', () => (paused = true));
  bar.addEventListener('focusout', () => (paused = false));
  setInterval(() => {
    if (paused) return;
    msgs[i].hidden = true;
    i = (i + 1) % msgs.length;
    msgs[i].hidden = false;
  }, 5000);
})();

/* ---------- Header + Sticky-Leiste ---------- */
(() => {
  const header = $('[data-header]');
  const mbar = $('[data-mbar]');
  const onScroll = () => {
    const y = scrollY;
    header?.classList.toggle('is-scrolled', y > 8);
    mbar?.classList.toggle('is-visible', y > 480);
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

/* ---------- Fokus-Falle ---------- */
function trapFocus(el: HTMLElement, e: KeyboardEvent) {
  if (e.key !== 'Tab') return;
  const f = $$<HTMLElement>('a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])', el).filter((n) => n.offsetParent !== null);
  if (!f.length) return;
  const first = f[0], last = f[f.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
}

/* ---------- Mobile-Menü ---------- */
(() => {
  const menu = $('[data-menu]');
  const openBtn = $('[data-menu-open]');
  if (!menu || !openBtn) return;
  const keys = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); trapFocus(menu, e); };
  const open = () => {
    menu.hidden = false;
    requestAnimationFrame(() => menu.classList.add('is-open'));
    openBtn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', keys);
    $<HTMLElement>('[data-menu-close]', menu)?.focus();
  };
  const close = () => {
    menu.classList.remove('is-open');
    openBtn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    document.removeEventListener('keydown', keys);
    setTimeout(() => (menu.hidden = true), 250);
    openBtn.focus();
  };
  openBtn.addEventListener('click', open);
  $('[data-menu-close]', menu)?.addEventListener('click', close);
})();

/* ---------- Warenkorb-Drawer ---------- */
const drawer = $('[data-drawer]');
let lastFocus: HTMLElement | null = null;
const drawerKeys = (e: KeyboardEvent) => { if (e.key === 'Escape') closeCart(); if (drawer) trapFocus(drawer, e); };
export function openCart() {
  if (!drawer) return;
  lastFocus = document.activeElement as HTMLElement;
  drawer.classList.add('is-open');
  drawer.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  document.addEventListener('keydown', drawerKeys);
  setTimeout(() => $<HTMLElement>('[data-cart-close].icon-btn', drawer)?.focus(), 50);
  track('cart_open');
}
function closeCart() {
  if (!drawer) return;
  drawer.classList.remove('is-open');
  drawer.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  document.removeEventListener('keydown', drawerKeys);
  lastFocus?.focus();
}
document.addEventListener('click', (e) => {
  const t = e.target as HTMLElement;
  if (t.closest('[data-cart-open]')) { e.preventDefault(); openCart(); }
  if (t.closest('[data-cart-close]')) { e.preventDefault(); closeCart(); }
});

export function lineHTML(it: CartItem, compact = true) {
  const grav = it.gravuren.map((g) => `<span class="line-item__gravur">${esc(g)}</span>`).join('<span class="muted"> &amp; </span>');
  return `<div class="line-item" data-key="${it.key}">
    <div class="line-item__img"><span>${esc(it.gravuren[0]?.slice(0, 4) || 'MF')}</span></div>
    <div>
      <h3>${esc(it.name)}</h3>
      <div>${grav}</div>
      <div class="line-item__meta">${euro(it.preis)} / Stück · Handgravur</div>
      <div class="line-item__actions">
        <div class="qty"><button type="button" data-qty="-1" aria-label="Menge verringern">−</button><input type="number" min="1" max="20" value="${it.qty}" aria-label="Menge" data-qty-input><button type="button" data-qty="1" aria-label="Menge erhöhen">+</button></div>
        <button class="remove" type="button" data-remove>Entfernen</button>
      </div>
    </div>
    <div class="line-item__price">${euro(it.preis * it.qty)}</div>
  </div>`;
}
export function esc(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
}

function bindLines(root: ParentNode) {
  $$('[data-key]', root).forEach((row) => {
    const key = row.dataset.key!;
    $$<HTMLButtonElement>('[data-qty]', row).forEach((b) =>
      b.addEventListener('click', () => cart.change(key, Number(b.dataset.qty))),
    );
    $<HTMLInputElement>('[data-qty-input]', row)?.addEventListener('change', (e) =>
      cart.setQty(key, Number((e.target as HTMLInputElement).value) || 1),
    );
    $('[data-remove]', row)?.addEventListener('click', () => { cart.remove(key); track('remove_from_cart', { key }); });
  });
}

function renderCart() {
  const items = cart.items();
  const count = items.reduce((n, i) => n + i.qty, 0);
  const sub = cart.subtotal();
  $$('[data-cart-count]').forEach((el) => { el.textContent = count ? String(count) : ''; el.dataset.count = String(count); });
  const lines = $('[data-cart-lines]');
  const foot = $('[data-cart-foot]');
  if (lines) {
    lines.innerHTML = items.length
      ? items.map((i) => lineHTML(i)).join('')
      : `<div class="empty"><p class="script" style="font-size:2.6rem;margin:0">Noch leer</p><p class="muted">Gestalte deine erste Dose – mit Namen oder als Mama, Oma, Opa, Papa.</p><a class="btn" href="/shop/">Zum Shop</a></div>`;
    bindLines(lines);
  }
  if (foot) foot.hidden = !items.length;
  $$('[data-cart-subtotal]').forEach((el) => (el.textContent = euro(sub)));
  const rest = Math.max(0, SHIP_FREE - sub);
  const msg = $('[data-ship-msg]');
  if (msg) msg.textContent = rest > 0 ? `Noch ${euro(rest)} bis zum Gratisversand (Österreich)` : 'Dein Versand innerhalb Österreichs ist gratis.';
  const bar = $('[data-ship-bar]');
  if (bar) bar.style.width = Math.min(100, (sub / SHIP_FREE) * 100) + '%';
  document.dispatchEvent(new CustomEvent('cart:render'));
}
cart.onChange(renderCart);
renderCart();
void SHIP_COST;

/* ---------- Gravur-Vorschau (Startseite + Produktseite) ---------- */
function fitJar(textEl: SVGTextElement, value: string) {
  textEl.textContent = value || ' ';
  const len = value.length;
  textEl.setAttribute('font-size', String(len <= 5 ? 78 : len <= 8 ? 64 : len <= 11 ? 52 : 44));
}
$$('[data-preview-tool]').forEach((tool) => {
  const input = $<HTMLInputElement>('[data-preview-input]', tool)!;
  const textEl = $<SVGTextElement>('[data-jar-text]', tool)!;
  const chips = $$<HTMLButtonElement>('[data-preview-chip]', tool);
  const cta = $<HTMLAnchorElement>('[data-preview-cta]', tool);
  let started = false;
  const update = (v: string) => {
    fitJar(textEl, v);
    chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.previewChip === v)));
    if (cta) cta.href = `/shop/set-s-und-l/?gravur=${encodeURIComponent(v)}`;
    if (!started) { started = true; track('preview_start'); }
  };
  input.addEventListener('input', () => update(input.value.trim()));
  chips.forEach((c) => c.addEventListener('click', () => { input.value = c.dataset.previewChip!; update(input.value); }));
});

/* ---------- Produkt-Konfigurator ---------- */
(() => {
  const form = $<HTMLFormElement>('[data-config]');
  if (!form) return;
  document.body.classList.add('has-pdp');
  const fields = $$('[data-gfield]', form);
  const textEl = $<SVGTextElement>('[data-jar-text]', form);
  const qtyInput = $<HTMLInputElement>('[name="qty"]', form)!;
  const addBtn = $<HTMLButtonElement>('[data-add]', form)!;
  const max = Number(form.dataset.max || 14);
  const params = new URLSearchParams(location.search);
  let active = 0;

  const valueOf = (f: HTMLElement) => ($<HTMLInputElement>('input[type="text"]', f)?.value || '').trim();
  const refresh = () => {
    const vals = fields.map(valueOf);
    if (textEl) fitJar(textEl, vals[active] || vals[0] || '');
    const ok = vals.every((v) => v.length > 0 && v.length <= max);
    addBtn.disabled = !ok;
    $$<HTMLButtonElement>('[data-sticky-add]').forEach((b) => (b.disabled = false));
  };

  fields.forEach((f, idx) => {
    const input = $<HTMLInputElement>('input[type="text"]', f)!;
    const counter = $('[data-count]', f);
    const err = $('[data-err]', f);
    const chips = $$<HTMLButtonElement>('[data-chip]', f);
    const set = (v: string, fromChip = false) => {
      input.value = v;
      chips.forEach((c) => c.setAttribute('aria-pressed', String(fromChip && c.dataset.chip === v)));
      if (counter) counter.textContent = `${v.length}/${max}`;
      const bad = v.length > max;
      input.setAttribute('aria-invalid', String(bad));
      if (err) err.textContent = bad ? `Bitte höchstens ${max} Zeichen.` : '';
      active = idx;
      refresh();
    };
    chips.forEach((c) => c.addEventListener('click', () => { set(c.dataset.chip!, true); track('gravur_select', { gravur: c.dataset.chip }); }));
    input.addEventListener('input', () => set(input.value, false));
    input.addEventListener('focus', () => { active = idx; refresh(); });
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); (fields[idx + 1] ? $<HTMLInputElement>('input[type="text"]', fields[idx + 1]) : addBtn)?.focus(); } });
    const pre = params.get(idx === 0 ? 'gravur' : `gravur${idx + 1}`);
    if (pre) set(pre.slice(0, 30), ['Mama', 'Oma', 'Opa', 'Papa'].includes(pre));
  });

  $$<HTMLButtonElement>('[data-step]', form).forEach((b) =>
    b.addEventListener('click', () => { qtyInput.value = String(Math.min(20, Math.max(1, Number(qtyInput.value) + Number(b.dataset.step)))); }),
  );

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const vals = fields.map(valueOf);
    if (!vals.every((v) => v && v.length <= max)) {
      const firstEmpty = fields.find((f) => !valueOf(f));
      const err = firstEmpty && $('[data-err]', firstEmpty);
      if (err) err.textContent = 'Bitte wähle eine Gravur oder gib einen Namen ein.';
      $<HTMLInputElement>('input[type="text"]', firstEmpty || fields[0])?.focus();
      return;
    }
    const item = {
      slug: form.dataset.slug!,
      name: form.dataset.name!,
      preis: Number(form.dataset.price),
      gravuren: vals,
      qty: Math.max(1, Number(qtyInput.value) || 1),
    };
    cart.add(item);
    track('add_to_cart', { item: item.slug, gravur: vals.join(' & '), value: item.preis * item.qty });
    openCart();
  });

  // Mobile Sticky-Kauf-Leiste
  const sticky = $('[data-sticky-buy]');
  if (sticky) {
    const io = new IntersectionObserver(([en]) => sticky.classList.toggle('is-visible', !en.isIntersecting && en.boundingClientRect.top < 0), { threshold: 0 });
    io.observe(addBtn);
    $('[data-sticky-add]', sticky)?.addEventListener('click', () => {
      if (addBtn.disabled) { form.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' }); $<HTMLInputElement>('input[type="text"]', fields[0])?.focus(); }
      else form.requestSubmit();
    });
  }
  refresh();
})();

/* ---------- Galerie ---------- */
$$('[data-gallery]').forEach((g) => {
  const track_ = $('[data-gallery-track]', g)!;
  const thumbs = $$<HTMLButtonElement>('[data-thumb]', g);
  thumbs.forEach((t, i) => t.addEventListener('click', () => {
    track_.scrollTo({ left: track_.clientWidth * i, behavior: reduced ? 'auto' : 'smooth' });
  }));
  track_.addEventListener('scroll', () => {
    const i = Math.round(track_.scrollLeft / track_.clientWidth);
    thumbs.forEach((t, j) => t.setAttribute('aria-current', String(i === j)));
  }, { passive: true });
});

/* ---------- FAQ-Tracking ---------- */
$$<HTMLDetailsElement>('.faq details').forEach((d) =>
  d.addEventListener('toggle', () => { if (d.open) track('faq_open', { frage: d.querySelector('summary')?.textContent?.trim() }); }),
);

/* ---------- Einblenden ---------- */
if (!reduced && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver((ents) => ents.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.reveal').forEach((el) => io.observe(el));
} else {
  $$('.reveal').forEach((el) => el.classList.add('is-in'));
}

/* ---------- Cookie-Banner ---------- */
(() => {
  const box = $('[data-cookie]');
  if (!box) return;
  if (!store.get('mf_consent')) box.hidden = false;
  $$<HTMLButtonElement>('[data-cookie-choice]', box).forEach((b) =>
    b.addEventListener('click', () => {
      store.set('mf_consent', b.dataset.cookieChoice!);
      box.hidden = true;
      track('consent', { wahl: b.dataset.cookieChoice });
      // Bei "all": hier GTM laden (siehe Base.astro)
    }),
  );
  $$('[data-cookie-open]').forEach((b) => b.addEventListener('click', () => (box.hidden = false)));
})();

export { $, $$, renderCart };
