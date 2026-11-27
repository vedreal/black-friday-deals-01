// HTML for each page, built from the deal data. Every value is escaped before
// it goes into the page. The verdict answers the brief's "is it really a
// deal?" signal: it compares the sale price with the store's advertised
// usual price, and the rule is printed on the page so a shopper can see it.
//
//   REAL DEAL  40% off or more against the advertised usual price
//   Good deal  25–39% off
//   Mild deal  under 25% off
//
// A big cut off a list price is not proof the product never sold cheaper —
// the page says so, and every deal shows when it was checked and where the
// price was read, so the claim can be re-checked.

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const usd = (n) => `$${Number(n).toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;
const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);
const saved = (d) => d.was - d.price;
const day = (iso) =>
  new Date(iso).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' }) + ' UTC';

export function verdict(d) {
  const p = percentOff(d);
  if (p >= 40) return { label: 'REAL DEAL', cls: 'real' };
  if (p >= 25) return { label: 'Good deal', cls: 'good' };
  return { label: 'Mild deal', cls: 'mild' };
}

export function card(d) {
  const v = verdict(d);
  return `<article class="card">
  <div class="badges"><span class="verdict ${v.cls}">${v.label}</span><span class="pct">−${percentOff(d)}%</span></div>
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
  <p class="meta"><span class="store">${escape(d.store)}</span> · <span>${escape(d.category)}</span></p>
  <p class="price"><strong>${usd(d.price)}</strong> <s>${usd(d.was)}</s></p>
  <p class="save">You save ${usd(saved(d))}</p>
  <p class="note">${escape(d.note)}</p>
  <p class="checked">Checked ${day(d.checked)}</p>
  <p class="go"><a href="${escape(d.url)}" rel="noopener" target="_blank">View at ${escape(d.store)} ↗</a></p>
</article>`;
}

export function grid(deals) {
  if (deals.length === 0) return '<p class="empty">No deal matches those filters. Try clearing the search or lowering the minimum discount.</p>';
  return `<div class="grid">${deals.map(card).join('')}</div>`;
}

export function hero(stats) {
  return `<section class="hero">
  <p class="live"><span class="dot"></span> LIVE · BLACK FRIDAY 2026 · PRICES CHECKED TODAY</p>
  <h1>Black Friday Deal Finder</h1>
  <p class="sub">Real Black Friday and Cyber Monday deals, found and checked by hand today — every price read from a store or a deals source, with the usual price, the check time and a verdict on whether it is really a deal.</p>
  <ul class="stats">
    <li><strong>${stats.total}</strong> deals checked</li>
    <li><strong>${stats.stores}</strong> stores</li>
    <li><strong>${stats.avg}%</strong> average discount</li>
    <li><strong>−${stats.max}%</strong> biggest cut</li>
  </ul>
</section>`;
}

export function toolbar(categories, stores) {
  const opts = (xs) => xs.map((x) => `<option value="${escape(x)}">${escape(x)}</option>`).join('');
  return `<section class="tools" aria-label="Search and filter deals">
  <label class="search">Search <input id="q" type="search" placeholder="Try “headphones”, “LEGO”, “TV”…"></label>
  <label>Category <select id="cat"><option value="">All categories</option>${opts(categories)}</select></label>
  <label>Store <select id="store"><option value="">All stores</option>${opts(stores)}</select></label>
  <label>Min. discount <select id="minoff">
    <option value="0">Any discount</option>
    <option value="25">25% off or more</option>
    <option value="40">40% off or more</option>
    <option value="50">50% off or more</option>
  </select></label>
  <label>Sort <select id="sort">
    <option value="pct">Biggest discount</option>
    <option value="saved">Biggest saving ($)</option>
    <option value="price">Lowest price</option>
    <option value="az">Name A–Z</option>
  </select></label>
  <label class="realonly"><input id="realonly" type="checkbox"> Real deals only (40%+ off)</label>
</section>
<p class="count" id="count"></p>`;
}

export function method() {
  return `<section class="method">
  <h2>How a deal earns its badge</h2>
  <p><span class="verdict real">REAL DEAL</span> means 40% or more off the store's advertised usual price. <span class="verdict good">Good deal</span> means 25–39% off. <span class="verdict mild">Mild deal</span> means under 25% off. The verdict compares the sale price with the advertised usual price only — a big cut off a list price is not proof the product never sold cheaper, so always check the price at checkout before you buy. Every deal lists when its price was checked and where it was read.</p>
  <p>All prices were checked on Friday 27 November 2026 (Black Friday). Prices move all day during Black Friday and can change or sell out; the store link on each deal takes you to the product at its store.</p>
</section>`;
}

export function list(deals, stats, categories, stores) {
  return hero(stats) + toolbar(categories, stores) + `<div id="grid">${grid(deals)}</div>` + method();
}

export function deal(d, related) {
  const v = verdict(d);
  const rel = related.length
    ? `<h2>More ${escape(d.category)} deals</h2><div class="grid">${related.map(card).join('')}</div>`
    : '';
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
<article class="detail">
  <div class="badges"><span class="verdict ${v.cls}">${v.label}</span><span class="pct">−${percentOff(d)}% off</span></div>
  <h1>${escape(d.title)}</h1>
  <p class="meta"><span class="store">${escape(d.store)}</span> · <span>${escape(d.category)}</span></p>
  <p class="bigprice"><strong>${usd(d.price)}</strong> <s>usually ${usd(d.was)}</s></p>
  <p class="save">You save ${usd(saved(d))} (${percentOff(d)}% off the advertised usual price)</p>
  <p class="note">${escape(d.note)}</p>
  <dl>
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Category</dt><dd>${escape(d.category)}</dd>
    <dt>Sale price</dt><dd>${usd(d.price)}</dd>
    <dt>Usual price</dt><dd>${usd(d.was)}</dd>
    <dt>Checked</dt><dd>${day(d.checked)}</dd>
    <dt>Read in</dt><dd>${escape(d.source)}</dd>
  </dl>
  <p class="go big"><a href="${escape(d.url)}" rel="noopener" target="_blank">Find it at ${escape(d.store)} ↗</a></p>
  <p class="fineprint">Prices were checked on Black Friday, 27 November 2026. The price at checkout is the price that counts — retailers change prices during the day.</p>
</article>
${rel}`;
}

export function missing() {
  return `<h1>Not found</h1>
<p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
