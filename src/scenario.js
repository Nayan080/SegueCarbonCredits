// Arithmetic only: the project owner supplies every input; no credit volume or market rate is inferred.
export function scenario(quantity, priceInr, estimatedCostsInr = 0) {
  if (quantity === '' || quantity === null || quantity === undefined || priceInr === '' || priceInr === null || priceInr === undefined || estimatedCostsInr === '') return null;
  const q = Number(quantity), p = Number(priceInr), c = Number(estimatedCostsInr);
  if (![q,p,c].every(Number.isFinite) || q < 0 || p < 0 || c < 0) return null;
  const gross = q * p;
  if (!Number.isFinite(gross)) return null;
  return { gross, net: gross - c, quantity: q, assumedPrice: p, estimatedCosts: c };
}
