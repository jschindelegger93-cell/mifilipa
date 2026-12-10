/* Warenkorb in localStorage (mit try/catch für private Modi) */
export interface CartItem {
  key: string;
  slug: string;
  name: string;
  preis: number;
  gravuren: string[];
  qty: number;
}

export const SHIP_FREE = 60;
export const SHIP_COST = 5.9;
const KEY = 'mf_cart_v1';
let memory: CartItem[] = [];
const listeners: (() => void)[] = [];

function read(): CartItem[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as CartItem[]) : memory;
  } catch {
    return memory;
  }
}
function write(items: CartItem[]) {
  memory = items;
  try { localStorage.setItem(KEY, JSON.stringify(items)); } catch { /* Speicher nicht verfügbar */ }
  listeners.forEach((fn) => fn());
}

export const euro = (n: number) =>
  '€ ' + n.toLocaleString('de-AT', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const cart = {
  items: read,
  onChange(fn: () => void) { listeners.push(fn); },
  add(it: Omit<CartItem, 'key'>) {
    const key = `${it.slug}|${it.gravuren.join('|').toLowerCase()}`;
    const items = read();
    const found = items.find((i) => i.key === key);
    if (found) found.qty = Math.min(20, found.qty + it.qty);
    else items.push({ ...it, key });
    write(items);
  },
  change(key: string, delta: number) {
    const items = read();
    const it = items.find((i) => i.key === key);
    if (!it) return;
    it.qty += delta;
    write(it.qty < 1 ? items.filter((i) => i.key !== key) : items);
  },
  setQty(key: string, qty: number) {
    const items = read();
    const it = items.find((i) => i.key === key);
    if (it) { it.qty = Math.min(20, Math.max(1, qty)); write(items); }
  },
  remove(key: string) { write(read().filter((i) => i.key !== key)); },
  clear() { write([]); },
  subtotal() { return read().reduce((s, i) => s + i.preis * i.qty, 0); },
  shipping(country = 'AT') {
    const sub = read().reduce((s, i) => s + i.preis * i.qty, 0);
    if (!sub) return 0;
    if (country !== 'AT') return 9.9; // [PLATZHALTER] Versand Deutschland
    return sub >= SHIP_FREE ? 0 : SHIP_COST;
  },
};

// Sync zwischen Tabs
addEventListener('storage', (e) => { if (e.key === KEY) listeners.forEach((fn) => fn()); });
