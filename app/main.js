const [{ deals }, { filterDeals, categories, stores }, { listPage, detailPage, card }] = await Promise.all([
  import('./data.js'),
  import('./filters.js'),
  import('./render.js'),
]);

const app = document.getElementById('app');
const state = { search: '', category: '', store: '', minDiscount: 0, sort: 'discount', signal: '' };
const catList = categories(deals);
const storeList = stores(deals);

function route() {
  window.__shotReady = false;
  const m = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (m) {
    const found = deals.find((d) => d.id === decodeURIComponent(m[1]));
    document.title = (found ? found.title : 'Not found') + ' | The Deal Ledger';
    app.innerHTML = detailPage(found, deals);
  } else {
    document.title = 'The Deal Ledger - Black Friday 2026';
    app.innerHTML = listPage(filterDeals(deals, state), state, catList, storeList);
    wire();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

function updateFilterLabel() {
  const label = document.getElementById('activeFilters');
  if (!label) return;
  const active = [state.search, state.category, state.store, state.minDiscount > 0, state.signal, state.sort !== 'discount'].filter(Boolean).length;
  label.textContent = active ? `${active} filter${active === 1 ? '' : 's'} active` : '';
}

function updateResults() {
  const shown = filterDeals(deals, state);
  updateFilterLabel();
  const results = document.getElementById('results');
  results.innerHTML = shown.length
    ? `<div class="grid">${shown.map((d, i) => card(d, i + 1)).join('')}</div>`
    : '<div class="empty">No deals match these filters. Try clearing the search or a filter.</div>';
  const tally = document.querySelector('.tally .hint');
  if (tally) tally.textContent = `${shown.length} shown of ${deals.length} deals`;
}

function wire() {
  const q = document.getElementById('q');
  const cat = document.getElementById('cat');
  const st = document.getElementById('store');
  const mn = document.getElementById('min');
  const so = document.getElementById('sort');
  q.addEventListener('input', () => { state.search = q.value; updateResults(); });
  cat.addEventListener('change', () => { state.category = cat.value; updateResults(); });
  st.addEventListener('change', () => { state.store = st.value; updateResults(); });
  mn.addEventListener('change', () => { state.minDiscount = Number(mn.value); updateResults(); });
  so.addEventListener('change', () => { state.sort = so.value; updateResults(); });
  app.querySelectorAll('.chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      state.signal = chip.dataset.signal;
      app.querySelectorAll('.chip').forEach((c) => c.classList.toggle('active', c === chip));
      updateResults();
    });
  });
  updateFilterLabel();
}

window.addEventListener('hashchange', route);
try {
  route();
} catch (error) {
  app.innerHTML = '<h1>The ledger could not open</h1><p class="empty">Reload the page to try again.</p>';
  console.error(error);
}
