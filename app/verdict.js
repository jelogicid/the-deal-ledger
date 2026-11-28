export const SIGNAL_LABEL = { low: 'New low', good: 'Good price', routine: 'Routine sale' };
export function verdictText(d) {
  const off = Math.round((1 - d.price / d.was) * 100);
  if (d.signal === 'low') return `Strong: ${off}% off and matches the lowest price seen this season.`;
  if (d.signal === 'good') return `Decent: ${off}% off, but check price history before buying.`;
  return `Weak: only ${off}% off; likely a routine or inflated markdown.`;
}
