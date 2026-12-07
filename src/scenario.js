export const calculatorPresets = [
  { id:'cbg', label:'5 TPD CBG / Biogas Plant', quantity:8500, price:1200, development:400000, monitoring:300000, facilitation:2550000, costs:0 },
  { id:'biomass', label:'2 TPH Biomass Boiler Retrofit', quantity:4200, price:1000, development:250000, monitoring:200000, facilitation:840000, costs:0 },
  { id:'biochar', label:'Biochar Kiln Cluster (2,000 t biochar/yr)', quantity:4000, price:9000, development:600000, monitoring:500000, facilitation:9000000, costs:0 },
  { id:'custom', label:'Reset / Custom (0)', quantity:0, price:0, development:0, monitoring:0, facilitation:0, costs:0 },
];

export const pooledAuditExample = 'Standalone VVB audit: ~₹35L vs. grouped-project share: ~₹2L–₹5L. Example budgets only. Actual verifier quotes, group sizes and scope vary.';
export const scenarioDisclaimer = 'Illustrative assumptions only; not a guarantee of issuance or price.';

// Use only the displayed assumptions. No credit volume or sale price is inferred from the asset.
export function scenario(quantity, priceInr, estimatedCostsInr = 0) {
  if (quantity === '' || quantity === null || quantity === undefined || priceInr === '' || priceInr === null || priceInr === undefined || estimatedCostsInr === '') return null;
  const q = Number(quantity), p = Number(priceInr), c = Number(estimatedCostsInr);
  if (![q,p,c].every(Number.isFinite) || q < 0 || p < 0 || c < 0) return null;
  const gross = q * p;
  if (!Number.isFinite(gross)) return null;
  return { gross, net: gross - c, quantity: q, assumedPrice: p, estimatedCosts: c };
}
