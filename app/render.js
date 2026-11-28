import { percentOff } from './filters.js';
import { SIGNAL_LABEL, verdictText } from './verdict.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const usd = (n) => '$' + Number(n).toLocaleString('en-US');
const checked = (iso) => new Date(iso).toLocaleString('en-US', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'UTC', hour12: false }) + ' UTC';

export function card(d, rank) {
  const off = percentOff(d);
  return `<article class="card">
  <div class="rank">${String(rank).padStart(2, '0')}</div>
  <div class="body">
    <div class="headline"><span class="title">${esc(d.title)}</span><span class="store">${esc(d.store)}</span></div>
    <div class="figures">
      <span class="price">${usd(d.price)}</span>
      <span class="was">${usd(d.was)}</span>
      <span class="off">${off}% off</span>
    </div>
    <div class="signal ${esc(d.signal)}"><b>${SIGNAL_LABEL[d.signal]}</b> &middot; ${esc(verdictText(d))}</div>
    <div class="ledger-line">Checked ${checked(d.checked)} &middot; Source: ${esc(d.source)}${d.code ? ` &middot; Code: ${esc(d.code)}` : ''}</div>
    <div class="actions"><a class="btn" href="${esc(d.url)}" target="_blank" rel="noopener">View at ${esc(d.store)}</a><a class="details" href="#/deal/${encodeURIComponent(d.id)}">Details &rarr;</a></div>
  </div>
</article>`;
}

export function listPage(deals, q, cats, stores) {
  const shown = deals;
  const lows = deals.filter((d) => d.signal === 'low').length;
  return `<div class="masthead">
  <div class="mast-top"><span class="wordmark">The Deal Ledger</span><span class="dateline">Black Friday &amp; Cyber Monday 2026 &middot; prices checked 28 November UTC</span></div>
  <h1>Deals we checked, not deals we hoped for.</h1>
  <p class="dek">${deals.length} real offers from ${stores.length} stores. Every line shows what we paid attention to: the price, the usual price, when we read it, and where.</p>
</div>
<div class="tally"><span><b>${deals.length}</b> deals</span><span><b>${stores.length}</b> stores</span><span><b>${lows}</b> new lows</span><span class="hint">Sorted by biggest discount</span></div>
<div class="controls">
  <div class="field wide"><label class="field-label" for="q">Search</label><input id="q" type="search" placeholder="Search a product, store or category" value="${esc(q.search)}"></div>
  <div class="field"><label class="field-label" for="cat">Category</label><select id="cat"><option value="">All categories</option>${cats.map((c) => `<option value="${esc(c)}" ${q.category===c?'selected':''}>${esc(c)}</option>`).join('')}</select></div>
  <div class="field"><label class="field-label" for="store">Store</label><select id="store"><option value="">All stores</option>${stores.map((s) => `<option value="${esc(s)}" ${q.store===s?'selected':''}>${esc(s)}</option>`).join('')}</select></div>
  <div class="field"><label class="field-label" for="min">Discount</label><select id="min"><option value="0">Any discount</option><option value="20" ${q.minDiscount===20?'selected':''}>20%+ off</option><option value="40" ${q.minDiscount===40?'selected':''}>40%+ off</option><option value="60" ${q.minDiscount===60?'selected':''}>60%+ off</option><option value="80" ${q.minDiscount===80?'selected':''}>80%+ off</option></select></div>
  <div class="field"><label class="field-label" for="sort">Sort</label><select id="sort"><option value="discount" ${q.sort==='discount'?'selected':''}>Biggest discount</option><option value="price" ${q.sort==='price'?'selected':''}>Lowest price</option><option value="store" ${q.sort==='store'?'selected':''}>Store A-Z</option></select></div>
</div>
<div class="quick">
  <span class="quick-label">Quick view:</span>
  <button class="chip" data-signal="" type="button">All deals</button>
  <button class="chip" data-signal="low" type="button">New lows</button>
  <button class="chip" data-signal="good" type="button">Good prices</button>
  <button class="chip" data-signal="routine" type="button">Routine sales</button>
  <span class="active-filters" id="activeFilters"></span>
</div>
<div class="results" id="results">${shown.length ? `<div class="grid">${shown.map((d, i) => card(d, i + 1)).join('')}</div>` : '<div class="empty">No deals match these filters. Try clearing the search or a filter.</div>'}</div>`;
}

export function detailPage(d, allDeals) {
  if (!d) return `<a class="back" href="#/">&larr; All deals</a><h1>Not found</h1><p class="empty">There is no deal at this address.</p>`;
  const off = percentOff(d);
  const same = allDeals.filter((x) => x.title === d.title && x.id !== d.id);
  return `<a class="back" href="#/">&larr; All deals</a>
  <div class="detail">
    <div class="detail-store">${esc(d.store)} &middot; ${esc(d.category)}</div>
    <h1>${esc(d.title)}</h1>
    <div class="figures"><span class="price">${usd(d.price)}</span><span class="was">${usd(d.was)}</span><span class="off">${off}% off</span></div>
    <div class="signal ${esc(d.signal)}"><b>${SIGNAL_LABEL[d.signal]}</b> &middot; ${esc(verdictText(d))}</div>
    <dl>
      <dt>Price checked</dt><dd>${checked(d.checked)}</dd>
      <dt>Where we read it</dt><dd>${esc(d.source)}</dd>
      <dt>Store link</dt><dd><a href="${esc(d.url)}" target="_blank" rel="noopener">${esc(d.url)}</a></dd>
      ${d.code ? `<dt>Code / condition</dt><dd>${esc(d.code)}</dd>` : ''}
      <dt>Our note</dt><dd>${esc(d.note)}</dd>
    </dl>
    <a class="btn" href="${esc(d.url)}" target="_blank" rel="noopener">View at ${esc(d.store)}</a>
  </div>
  ${same.length ? `<div class="compare"><h2>The same product at other stores</h2><table><thead><tr><th>Store</th><th>Price</th><th>Discount</th></tr></thead><tbody>${same.map((x) => `<tr><td>${esc(x.store)}</td><td>${usd(x.price)}</td><td>${percentOff(x)}%</td></tr>`).join('')}</tbody></table></div>` : ''}`;
}
