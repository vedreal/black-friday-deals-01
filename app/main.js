// The deal finder: hash routes, search and filters. The deals live in
// data.js, so the site needs no network to show them; each deal links out to
// its store.
//
//   #/            the board: hero, search, filters, deal cards
//   #/deal/<id>   one deal, with every check detail and related deals
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { deals } from './data.js';
import { deal, grid, list, missing } from './views.js';

const app = document.getElementById('app');
const categories = [...new Set(deals.map((d) => d.category))].sort();
const stores = [...new Set(deals.map((d) => d.store))].sort();

const state = { q: '', cat: '', store: '', minoff: 0, realonly: false, sort: 'pct' };

const pct = (d) => Math.round((1 - d.price / d.was) * 100);

function filtered() {
  const q = state.q.trim().toLowerCase();
  let out = deals.filter((d) => {
    if (q && !`${d.title} ${d.store} ${d.category} ${d.note}`.toLowerCase().includes(q)) return false;
    if (state.cat && d.category !== state.cat) return false;
    if (state.store && d.store !== state.store) return false;
    if (pct(d) < state.minoff) return false;
    if (state.realonly && pct(d) < 40) return false;
    return true;
  });
  const by = {
    pct: (a, b) => pct(b) - pct(a) || b.was - b.price - (a.was - a.price),
    saved: (a, b) => b.was - b.price - (a.was - a.price),
    price: (a, b) => a.price - b.price,
    az: (a, b) => a.title.localeCompare(b.title),
  };
  return out.sort(by[state.sort] ?? by.pct);
}

function stats() {
  const ps = deals.map(pct);
  return {
    total: deals.length,
    stores: stores.length,
    avg: Math.round(ps.reduce((a, b) => a + b, 0) / ps.length),
    max: Math.max(...ps),
  };
}

function applyFilters() {
  const shown = filtered();
  const g = document.getElementById('grid');
  if (g) g.innerHTML = grid(shown);
  const c = document.getElementById('count');
  if (c) {
    const real = shown.filter((d) => pct(d) >= 40).length;
    c.textContent = `Showing ${shown.length} of ${deals.length} deals${real ? ` — ${real} of them REAL DEALs (40%+ off)` : ''}. Prices checked 27 Nov 2026.`;
  }
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : 'Not found'} | Black Friday Deal Finder`;
    if (!found) {
      app.innerHTML = missing();
    } else {
      const related = deals.filter((d) => d.category === found.category && d.id !== found.id).slice(0, 3);
      app.innerHTML = deal(found, related);
    }
  } else {
    document.title = 'Black Friday Deal Finder 2026';
    app.innerHTML = list(filtered(), stats(), categories, stores);
    const q = document.getElementById('q');
    q.value = state.q;
    q.addEventListener('input', () => {
      state.q = q.value;
      applyFilters();
    });
    document.getElementById('cat').value = state.cat;
    document.getElementById('cat').addEventListener('change', (e) => {
      state.cat = e.target.value;
      applyFilters();
    });
    document.getElementById('store').value = state.store;
    document.getElementById('store').addEventListener('change', (e) => {
      state.store = e.target.value;
      applyFilters();
    });
    document.getElementById('minoff').value = String(state.minoff);
    document.getElementById('minoff').addEventListener('change', (e) => {
      state.minoff = Number(e.target.value);
      applyFilters();
    });
    document.getElementById('sort').value = state.sort;
    document.getElementById('sort').addEventListener('change', (e) => {
      state.sort = e.target.value;
      applyFilters();
    });
    document.getElementById('realonly').checked = state.realonly;
    document.getElementById('realonly').addEventListener('change', (e) => {
      state.realonly = e.target.checked;
      applyFilters();
    });
    applyFilters();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
