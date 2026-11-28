export function percentOff(d) { return Math.round((1 - d.price / d.was) * 100); }

export function filterDeals(deals, q) {
  const query = (q.search || '').trim().toLowerCase();
  const out = deals.filter((d) => {
    if (q.category && d.category !== q.category) return false;
    if (q.store && d.store !== q.store) return false;
    if (percentOff(d) < q.minDiscount) return false;
    if (q.signal && d.signal !== q.signal) return false;
    if (query && !`${d.title} ${d.store} ${d.category}`.toLowerCase().includes(query)) return false;
    return true;
  });
  const sort = q.sort || 'discount';
  out.sort((a, b) => {
    if (sort === 'price') return a.price - b.price;
    if (sort === 'store') return a.store.localeCompare(b.store);
    return percentOff(b) - percentOff(a);
  });
  return out;
}

export function categories(deals) { return [...new Set(deals.map((d) => d.category))].sort(); }
export function stores(deals) { return [...new Set(deals.map((d) => d.store))].sort(); }
