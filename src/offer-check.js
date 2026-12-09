import { positive } from './carbonmark.js';

export const registries = [
  ['VCS','Verra (VCS)'],['GS','Gold Standard (GS)'],['CCTS','BEE CCTS / ICM (India)'],['PURO','Puro.earth'],['OTHER','UCR / Other'],['UNKNOWN','Not Mentioned in Offer'],
];

export function offerProjectKey(registry, input) {
  const value=String(input??'').trim().toUpperCase();
  const prefixed=value.match(/^(VCS|GS)[ -]?(\d{1,12})$/);
  if (prefixed) return `${prefixed[1]}-${prefixed[2]}`;
  return ['VCS','GS'].includes(registry)&&/^\d{1,12}$/.test(value)?`${registry}-${value}`:null;
}

export function registryLinks(registry, input) {
  const key=offerProjectKey(registry,input);
  const links=[
    ['Verra',key?.startsWith('VCS-')?`https://registry.verra.org/app/projectDetail/VCS/${key.slice(4)}`:'https://registry.verra.org/app/search/VCS'],
    ['Gold Standard',`https://registry.goldstandard.org/projects?q=${encodeURIComponent(key?.startsWith('GS-')?key:input??'')}&page=1`],
    ['Indian Carbon Market','https://indiancarbonmarket.gov.in/'],
  ];
  if(registry==='PURO')links.unshift(['Puro.earth','https://registry.puro.earth/']);
  const preferred={VCS:'Verra',GS:'Gold Standard',CCTS:'Indian Carbon Market'}[registry];
  return links.sort(([a],[b])=>Number(b===preferred)-Number(a===preferred));
}

export function evaluateOffer(input, market = {}, today = new Date()) {
  const flags=[];
  const add=(level,code)=>flags.push({level,code});
  const key=offerProjectKey(input.registry,input.project);
  const project=key && market.project?.key===key?market.project:null;
  const owner=input.mode==='owner';
  if (!input.registry || input.registry==='UNKNOWN' || !String(input.project??'').trim()) add('red','missingId');
  else if (key && ['VCS','GS'].includes(input.registry) && !key.startsWith(input.registry+'-')) add('red','registryMismatch');
  else if (project && ['VCS','GS'].includes(input.registry)) add(market.lookupStatus==='snapshot'?'amber':'green',market.lookupStatus==='snapshot'?'snapshotMatch':'registryMatch');
  else if (key) add('amber',market.lookupStatus==='no-match'?'notFound':'lookupUnavailable');
  else add('amber','manualLookup');

  if(input.registry==='CCTS') {
    if(input.channel==='private') add('red','privateCCC');
    else add('amber','checkCCC');
  }
  if(owner && input.upfront==='yes' && input.invoice!=='yes') add(input.invoice==='no'?'red':'amber','upfrontFee');
  if(owner && positive(input.share)>30 && input.coverage!=='yes') add('amber','highShare');
  if(owner && input.commissioned && input.commissioned<today.toISOString().slice(0,10) && input.prior!=='yes') add('amber','priorConsideration');
  if(owner && ['rooftop-solar','existing-trees'].includes(input.asset)) add('amber','additionality');
  if(!owner && positive(input.vintage) && today.getUTCFullYear()-Number(input.vintage)>5) add('amber','olderVintage');
  const rate=positive(market.rate);
  const quote=positive(input.price);
  const quoteUSD=input.currency==='INR'?(rate&&quote?quote/rate:null):quote;
  const median=positive(market.bands?.find(band=>band.category===project?.category)?.usd?.median);
  const benchmark=project?.country?.toLowerCase()==='india'&&['VCS','GS'].includes(input.registry)
    && key?.startsWith(input.registry+'-') ? median : null;
  if(quoteUSD&&benchmark) {
    if(quoteUSD>median*1.4)add('amber','highQuote');
    else if(quoteUSD<median*.5)add('amber','lowQuote');
    else add('green','nearBenchmark');
  } else if(quote) add('amber','noBenchmark');
  return {flags,project,links:registryLinks(input.registry,input.project),benchmark};
}
