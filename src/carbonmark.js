import { projectState } from './india-states.js';

export const sourceURL = 'https://docs.carbonmark.com/carbonmark-api/explore-carbon-projects';
export const publicProjects = 'https://api.carbonmark.com/carbonProjects?country=India';
const officialHosts = new Set(['registry.verra.org','registry.goldstandard.org','registry.puro.earth','www.ucarbonregistry.io','ucarbonregistry.io','registry.icr.is']);
const voluntary = new Set(['VCS','GS']);
const text = value => typeof value === 'string' ? value.trim() : '';
const amount = value => (typeof value === 'number' || (typeof value === 'string' && value.trim())) && Number.isFinite(Number(value)) && Number(value) >= 0 ? Number(value) : null;
export const positive = value => amount(value) > 0 ? amount(value) : null;
export const defaultUsdToInr = 84.5;
export const referenceExchangeRate = value => positive(value) ?? defaultUsdToInr;

export function groupBy(rows, keyFor) {
  const grouped=new Map();
  for(const row of rows) {
    const key=keyFor(row);
    if(!grouped.has(key))grouped.set(key,[]);
    grouped.get(key).push(row);
  }
  return grouped;
}

export function normalizeProject(row) {
  if (!row || typeof row !== 'object') return null;
  const key = text(row.key).toUpperCase();
  const name = text(row.name);
  const registry = text(row.registry).toUpperCase();
  if (!/^[A-Z0-9]+-[A-Z0-9.-]+$/.test(key) || !name || !registry) return null;
  let url = null;
  try { const parsed = new URL(row.url); if (parsed.protocol==='https:' && officialHosts.has(parsed.hostname) && !parsed.username && !parsed.password) url=parsed.href; } catch {}
  const methods = (Array.isArray(row.methodologies) ? row.methodologies : []).filter(method=>text(method?.id));
  return {
    key, projectID:String(row.projectID ?? key.split('-').slice(1).join('-')), name, registry, url,
    country:text(row.country), state:projectState(row), category:text(row.category?.id ?? row.category) || methods.map(method=>text(method.category)).find(Boolean) || null,
    methodologies:[...new Set(methods.map(method=>text(method.id)))],
    vintages:(Array.isArray(row.vintages)?row.vintages:[]).map(Number).filter(year=>Number.isInteger(year)&&year>=1900&&year<=2200),
    hasSupply:row.hasSupply===true, priceUSD:row.hasSupply===true?positive(row.price ?? row.priceUSD):null,
    supply:amount(row.stats?.totalSupply),
  };
}

export function marketSummary(projects, rate, category, fetchedAt, isFallback = false) {
  const priced=projects.filter(row=>voluntary.has(row.registry)&&row.hasSupply&&positive(row.priceUSD)&&(!category||row.category?.toLowerCase()===category.toLowerCase()));
  const groups=groupBy(priced.filter(row=>row.category),row=>row.category);
  const bands=[...groups].map(([name,rows])=>{
    const prices=rows.map(row=>row.priceUSD).sort((a,b)=>a-b);
    const middle=Math.floor(prices.length/2);
    const usd={min:prices[0],median:prices.length%2?prices[middle]:(prices[middle-1]+prices[middle])/2,max:prices.at(-1)};
    return {category:name,count:prices.length,usd,inr:rate?Object.fromEntries(Object.entries(usd).map(([key,value])=>[key,value*rate])):null};
  }).sort((a,b)=>b.count-a.count||a.category.localeCompare(b.category));
  const prices=priced.map(row=>row.priceUSD).sort((a,b)=>a-b);
  const center=Math.floor(prices.length/2);
  const benchmarkUSD=prices.length?(prices[center]+prices[Math.floor((prices.length-1)/2)])/2:null;
  return {bands,benchmarkUSD,topListings:priced.sort((a,b)=>b.priceUSD-a.priceUSD).slice(0,10).map(row=>({...row,priceINR:rate?row.priceUSD*rate:null})),rate,fetchedAt,isFallback,source:'Carbonmark',sourceURL};
}

export function chooseMarketData(live,snapshot) {
  return live?.projects?.length ? {...live,isFallback:false}
    : {projects:snapshot.projects,fetchedAt:snapshot.lastSyncedAt,isFallback:true};
}
