import registryData from '../data/india-state-carbon-stats.json' with {type:'json'};
import { esc } from './markup.js';
import { locale, t } from './i18n.js';
import { marketText } from './market-messages.js';
import { sourceURL } from './carbonmark.js';
import { stateNames } from './india-states.js';
import { assetTypes } from './intake.js';
import { evaluateOffer, offerProjectKey, registries } from './offer-check.js';
import { validateFields } from './ui-state.js';

const m = (key,values) => esc(marketText(key,values));
const number = value => new Intl.NumberFormat(locale,{maximumFractionDigits:2}).format(value);
const money = (value,currency='USD') => new Intl.NumberFormat(locale,{style:'currency',currency,maximumFractionDigits:2}).format(value);
const date = value => new Intl.DateTimeFormat(locale==='en'?'en-IN':locale,{dateStyle:'medium',timeZone:'Asia/Kolkata'}).format(new Date(value));
const link = (path,label,style='exp-text-link') => `<a class="${style}" href="${esc(path)}" data-link>${label}</a>`;
const external = (url,label) => `<a class="exp-text-link" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`;
const button = (path,label) => link(path,label,'button button-dark');
const exchangeRate = rate => `${m('fx')} · USD 1 = ${money(rate,'INR')}`;
const framework = () => link('/india-framework',m('framework'));
const updated = value => m('updated',{date:date(value)});
const options = (pairs,selected='') => pairs.map(([value,label])=>`<option value="${esc(value)}"${selected===value?' selected':''}>${esc(label)}</option>`).join('');
const marketAPI = async (signal,key) => {
  const response=await fetch('/api/carbonmark'+(key?'?project='+encodeURIComponent(key):''),{signal});
  if(!response.ok)throw new Error('Market request failed');
  return response.json();
};

export function marketTicker() {
  return `<section class="shell carbon-prices" aria-label="${m('ticker')}" data-market-ticker>
    <div class="carbon-prices-head"><div><h2>${m('ticker')}</h2><span class="market-label">${m('tickerCaption')}</span></div>
      <details class="market-info"><summary aria-label="${m('benchmarkDetails')}">i</summary><div class="market-info-panel"><p>${m('disclosure')}</p>
        <p>${m('marketData')} · ${external(sourceURL,'Carbonmark')}</p><p data-market-fx hidden></p>${framework()}</div></details>
    </div><div data-market-body aria-live="polite" aria-busy="true"><p>${m('loading')}</p></div>
  </section>`;
}

function marketBody(data) {
  const cards=data.bands.slice(0,5).map(({category,count,usd,inr})=>`<article>
    <h3>${m(category)}</h3><strong>${money(usd.median)}${inr?' · '+money(inr.median,'INR'):''}</strong>
    <small>${m('median')} · ${m('priceBand')}</small>
    <small>${m('minMax')} ${money(usd.min)}–${money(usd.max)}${inr?' · '+money(inr.min,'INR')+'–'+money(inr.max,'INR'):''}</small>
    <small>${m('active')} · ${number(count)}</small></article>`).join('');
  const listings=data.topListings.map(row=>`<li><span>${row.url?external(row.url,row.key+' · '+row.name):esc(row.key+' · '+row.name)}</span>
      <strong>${money(row.priceUSD)}${row.priceINR?' · '+money(row.priceINR,'INR'):''}</strong></li>`).join('');
  return `${cards?'<div class="carbon-price-grid">'+cards+'</div>':'<p>'+m('noPrices')+'</p>'}
    ${data.fetchedAt?`<p class="market-source">${data.isFallback?m('referencePrices')+' · ':''}${updated(data.fetchedAt)}</p>`:''}
    ${listings?'<details class="market-listings"><summary>'+m('viewListings')+'</summary><ul>'+listings+'</ul></details>':''}`;
}

export function verifierCTA() {
  return `<section class="shell market-verifier-cta"><div><h2>${m('verify')}</h2><p>${m('verifyIntro')}</p></div>${button('/verify-offer',m('openReview'))}</section>`;
}

const registryOptions = [...new Set(registryData.states.flatMap(row=>Object.keys(row.registriesBreakdown)))].sort();
const methodOptions = [...new Set(registryData.states.flatMap(row=>Object.keys(row.topMethodologies)))].sort();
const stateRecord = new Map(registryData.states.map(row=>[row.stateSlug,row]));
const choose = (name,pairs) => `<label>${m(name)}<select name="${name}">${options(pairs)}</select></label>`;
const field = (name,type,attrs='') => `<label>${m(name)}<input name="${name}" type="${type}" ${attrs}></label>`;

function attribution() {
  const {metadata}=registryData;
  if(!metadata.lastSyncedAt)return '';
  const sources=new Set(metadata.sources.map(source=>{
    if(source.startsWith('https://api.carbonmark.com/'))return external(sourceURL,'Carbonmark');
    if(/verra|vcs/i.test(source))return 'Verra';
    if(/gold[ _-]?standard|^registry export: gs\b/i.test(source))return 'Gold Standard';
    return m('registryRecords');
  }));
  return `<p class="market-source">${m('recordSources')} · ${[...sources].join(', ')} · ${updated(metadata.lastSyncedAt)}
    ${metadata.carbonmarkFetchedAt&&metadata.carbonmarkFetchedAt!==metadata.lastSyncedAt?' · '+m('recordDate',{date:date(metadata.carbonmarkFetchedAt)}):''}</p>`;
}

export function registryDirectory() {
  const filterOptions = values => [['',marketText('all')],...values.map(value=>[value,value])];
  return `<section class="shell market-directory" id="registry-directory"><h1>${m('directory')}</h1><p>${m('stateIntro')}</p>
    ${!registryData.metadata.lastSyncedAt?`<p>${m('unavailableState')}</p>`:`
    ${attribution()}
    <form class="market-fields" id="registry-filter" role="search">
      ${field('search','search','maxlength="100"')}${choose('registry',filterOptions(registryOptions))}
      ${choose('methodology',filterOptions(methodOptions))}${choose('sort',[['desc',marketText('highFirst')],['asc',marketText('lowFirst')]])}
    </form>
    <div data-state-results aria-live="polite"></div>
    ${registryData.metadata.unassignedProjects?`<p class="market-source">${m('geographyNote',{count:number(registryData.metadata.unassignedProjects)})}</p>`:''}`}</section>`;
}

const stateRecordFor = slug => stateRecord.get(slug);
export const stateSlugForPath = path => path.startsWith('/locations/')&&stateNames.has(path.slice(11))?path.slice(11):null;
const stateTitle = slug => marketText('stateTitle',{state:t(stateNames.get(slug))});
const statePathways = slug => ['uttar-pradesh','delhi'].includes(slug)
  ? ['cbg','biomass','biochar','waste']
  : ['cbg','biomass','biochar','forest','farmland'];
const breakdown = values => `<dl class="market-breakdown">${Object.entries(values).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).map(([key,value])=>`<div><dt>${esc(key)}</dt><dd>${number(value)}</dd></div>`).join('')}</dl>`;

export function statePage(slug) {
  const row=stateRecordFor(slug);
  return `<main class="exp-route"><section class="shell audit-page-intro audit-standalone">
    ${link('/locations#registry-directory',m('backStates'))}<h1>${esc(stateTitle(slug))}</h1>
    </section><section class="shell market-directory" aria-label="${m('registryData')}">
      <h2>${m('registryData')}</h2>${attribution()}
      ${row?.projectCount?`<div class="market-stats">
        <article><strong>${number(row.projectCount)}</strong><h3>${m('projectCount')}</h3></article>
        ${row.totalSupplyOrIssued!==null?`<article><strong>${number(row.totalSupplyOrIssued)}</strong><h3>${m('supply')}</h3><p>${m('supplyCoverage')} · ${number(row.supplyRecords)}</p></article>`:''}
      </div><div class="market-breakdown-pair"><article><h3>${m('registry')}</h3>${breakdown(row.registriesBreakdown)}</article>
      ${Object.keys(row.topMethodologies).length?`<article><h3>${m('methodology')}</h3>${breakdown(row.topMethodologies)}</article>`:''}</div>
      ${row.sampleVerifiedProjects.length?`<h3>${m('examples')}</h3><ul class="market-projects">${row.sampleVerifiedProjects.map(project=>`<li>${external(project.url,project.key+' · '+project.name)}</li>`).join('')}</ul>`:''}`:`<p>${m('noStateData')}</p>`}
    </section><section class="shell market-directory"><h2>${m('options')}</h2><p>${m('pathwayNote')}</p>
      <ul class="market-pathways">${statePathways(slug).map(asset=>`<li>${link('/assessment?state='+slug+'&asset='+asset,m(asset))}</li>`).join('')}</ul>
      ${button('/assessment?state='+slug,m('assess'))}
      <details class="market-state-faq"><summary>${m('faq')}</summary><p>${m('coverageNote')} ${m('pathwayNote')}</p></details>
    </section></main>`;
}

export function stateStructuredData(slug,site) {
  const {metadata}=registryData;
  const distribution=site?new URL('/data/india-state-carbon-stats.json',site).href:null;
  return {'@context':'https://schema.org','@graph':[
    {'@type':'Dataset',name:stateTitle(slug),description:marketText('coverageNote'),
      spatialCoverage:{'@type':'AdministrativeArea',name:stateNames.get(slug),containedInPlace:{'@type':'Country',name:'India'}},
      ...(metadata.lastSyncedAt?{dateModified:metadata.lastSyncedAt}:{}),
      ...(distribution?{license:'https://creativecommons.org/licenses/by/4.0/',distribution:{'@type':'DataDownload',contentUrl:distribution,encodingFormat:'application/json'}}:{}),
      citation:metadata.sources},
    {'@type':'FAQPage',mainEntity:[{'@type':'Question',name:marketText('faq'),acceptedAnswer:{'@type':'Answer',text:marketText('coverageNote')+' '+marketText('pathwayNote')}}]},
  ]};
}

function bindDirectory(form,signal) {
  const results=document.querySelector('[data-state-results]');
  const controls=Object.fromEntries([...form.elements].filter(field=>field.name).map(field=>[field.name,field]));
  const params=new URLSearchParams(location.search);
  for(const [key,control] of Object.entries(controls)) {
    if(!params.has(key))continue;
    const value=params.get(key).slice(0,100);
    if(control.tagName!=='SELECT'||[...control.options].some(option=>option.value===value))control.value=value;
  }
  const update = (writeURL=false) => {
    const {search,registry,methodology,sort}=Object.fromEntries(new FormData(form));
    if(writeURL) {
      const url=new URL(location.href);
      for(const [key,value] of Object.entries({search,registry,methodology,sort})) {
        if(value&&(key!=='sort'||value!=='desc'))url.searchParams.set(key,value);
        else url.searchParams.delete(key);
      }
      if(url.href!==location.href)history.replaceState(history.state,'',url);
    }
    const query=search.trim().toLowerCase();
    const rows=[...stateNames].filter(([slug,name])=>[slug,name,t(name)].some(value=>value.toLowerCase().includes(query)))
      .map(([slug,name])=>{
        const row=stateRecordFor(slug);
        const count=(row?.projects||[]).filter(project=>(!registry||registry===project.registry)&&(!methodology||project.methodologies.includes(methodology))).length;
        return {slug,name:t(name),count};
      }).filter(row=>row.count||(!registry&&!methodology))
      .sort((a,b)=>(sort==='asc'?a.count-b.count:b.count-a.count)||a.name.localeCompare(b.name,locale));
    results.innerHTML=rows.length?`<table class="market-table"><thead><tr><th scope="col">${m('state')}</th><th scope="col">${m('projectCount')}</th></tr></thead>
      <tbody>${rows.map(({slug,name,count})=>`<tr><th scope="row">${link('/locations/'+slug,esc(name))}</th><td>${registryData.metadata.lastSyncedAt?number(count):'—'}</td></tr>`).join('')}</tbody></table>`
      :`<p>${m('noResults')}</p><button type="button" class="button button-dark" data-clear>${m('clear')}</button>`;
  };
  form.addEventListener('input',()=>update(true),{signal});
  form.addEventListener('submit',event=>{event.preventDefault();update(true);},{signal});
  results.addEventListener('click',event=>{if(event.target.closest('[data-clear]')){form.reset();update(true);controls.search.focus();}},{signal});
  update();
}

const yesNo = () => ['unknown','yes','no'].map(key=>[key,marketText(key)]);
const offerDraft = new Map();
const ownerAssets=['cbg','biomass','biochar','rooftop-solar','forest','ev'];
const assetOptions = () => [['',marketText('select')],...assetTypes.filter(([key])=>ownerAssets.includes(key)).map(([key,label])=>[key,t(label)]),
  ['existing-trees',marketText('trees')],['compost',marketText('compost')]];
const assessmentAsset = asset => ({'existing-trees':'forest',compost:'waste'})[asset]||asset;

export function offerPage() {
  return `<main class="exp-route"><section class="shell audit-page-intro audit-standalone"><h1>${m('verify')}</h1><p>${m('verifyIntro')}</p></section>
    <section class="shell market-offer"><form id="offer-form"><div class="market-fields">
      ${choose('mode',[['owner',marketText('owner')],['buyer',marketText('buyer')]])}
      ${choose('registry',[['UNKNOWN',marketText('unmentioned')],...registries.slice(0,-1)])}
      ${field('project','text','maxlength="140" autocomplete="off"')}
      ${choose('currency',[['USD','USD ($)'],['INR','INR (₹)']])}
      ${field('price','number','min="0.01" max="1000000000" step="any"')}
      ${choose('channel',['unknown','private','approved'].map(key=>[key,marketText(key)]))}
      <div class="market-mode-fields" data-offer-role="buyer" hidden>${field('vintage','number','min="1900" max="'+new Date().getFullYear()+'" step="1"')}</div>
      <div class="market-mode-fields" data-offer-role="owner">
        ${field('share','number','min="0" max="100" step="any"')}
        ${field('commissioned','date')}${choose('asset',assetOptions())}
        ${choose('upfront',yesNo())}${choose('invoice',yesNo())}${choose('coverage',yesNo())}${choose('prior',yesNo())}
      </div></div>
      <div class="market-actions"><button class="button button-dark" type="submit">${m('run')}</button></div>
      <p data-offer-status role="status"></p></form>
    <section data-offer-results class="market-offer-report" hidden tabindex="-1"></section>
    <details class="market-state-faq"><summary>${m('separation')}</summary><p>${m('disclosure')} ${framework()}</p></details>
    <p class="market-source">${m('disclaimer')}</p></section></main>`;
}

function offerReport(container,input,summary,data) {
  const {flags,project,links,benchmark}=summary;
  const counts=['green','amber','red'].map(level=>[level,flags.filter(flag=>flag.level===level).length]);
  const record=project?[project.key+' · '+project.name,marketText('country')+' · '+(project.country||'—'),
    marketText('methodology')+' · '+(project.methodologies.join(', ')||'—'),
    marketText('listedSupply')+' · '+marketText(project.hasSupply?'yes':'no'),
    project.priceUSD?money(project.priceUSD)+' · '+marketText('priceBand'):marketText('noPrice')]:[];
  const price=benchmark?marketText('categoryPrice')+' · '+money(benchmark)+(data.rate?' / '+money(benchmark*data.rate,'INR'):''):'';
  const priceDate=benchmark&&data.fetchedAt?marketText('updated',{date:date(data.fetchedAt)}):'';
  const asset=assessmentAsset(input.asset);
  const lead=input.mode==='owner'?button('/assessment'+(asset?'?asset='+encodeURIComponent(asset):''),m('ownerCTA'))
    :button('/buyers#buyer-inquiry-form',m('buyerCTA'));
  container.innerHTML=`<h2>${m('report')}</h2><div class="market-risk-totals">${counts.map(([level,count])=>`<p class="market-risk market-${level}"><strong>${number(count)}</strong> ${m(level)}</p>`).join('')}</div>
    <ul class="market-checks">${flags.map(({level,code})=>`<li><strong class="market-risk market-${level}">${m(level)}</strong><p>${m(code)}</p></li>`).join('')}</ul>
    ${record.length?'<div class="market-record">'+record.map(value=>'<p>'+esc(value)+'</p>').join('')+'</div>':''}
    ${price?`<p>${esc(price)} <small class="market-source">${external(sourceURL,'Carbonmark')}${priceDate?' · '+esc(priceDate):''}${data.rate?' · '+exchangeRate(data.rate):''}</small></p>`:''}
    <h3>${m('official')}</h3><div class="market-official">${links.map(([label,url])=>external(url,label)).join('')}</div>
    <div class="market-actions">${lead}<button type="button" class="button" data-copy>${m('copy')}</button>
      <button type="button" class="button" data-download>${m('download')}</button></div><p role="status" data-copy-status></p>`;
  const report=[marketText('report'),...counts.map(([level,count])=>marketText(level)+' · '+count),
    ...flags.map(({level,code})=>marketText(level)+' · '+marketText(code)),...record,price,
    ...(price?['Carbonmark',priceDate,data.rate?marketText('fx')+' · USD 1 = '+money(data.rate,'INR'):'']:[]),
    ...links.map(([name,url])=>name+' · '+url),marketText('disclaimer')].filter(Boolean).join('\n');
  container.querySelector('[data-copy]').onclick=async ()=>{
    const status=container.querySelector('[data-copy-status]');
    try {await navigator.clipboard.writeText(report);status.textContent=marketText('copied');}
    catch {status.textContent=marketText('copyFailed');}
  };
  container.querySelector('[data-download]').onclick=()=>{
    const url=URL.createObjectURL(new Blob([report],{type:'text/plain;charset=utf-8'}));
    const anchor=document.createElement('a');
    anchor.href=url;
    anchor.download='segue-offer-verification.txt';
    anchor.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  };
  container.hidden=false;
  container.focus();
}

function bindOffer(form,signal) {
  const container=document.querySelector('[data-offer-results]');
  const status=form.querySelector('[data-offer-status]');
  const submit=form.querySelector('button[type=submit]');
  const mode=form.elements.namedItem('mode');
  for(const [key,value] of offerDraft)form.elements.namedItem(key).value=value;
  const switchMode=()=>{
    for(const fields of form.querySelectorAll('[data-offer-role]')) {
      fields.hidden=fields.dataset.offerRole!==mode.value;
      for(const element of fields.querySelectorAll('input, select, button'))element.disabled=fields.hidden;
    }
  };
  switchMode();
  form.addEventListener('input',event=>{
    if(event.target.name)offerDraft.set(event.target.name,event.target.value);
    switchMode();
    container.hidden=true;
  },{signal});
  form.addEventListener('submit',async event=>{
    event.preventDefault();
    if(submit.disabled||!validateFields(form.elements))return;
    submit.disabled=true;
    submit.textContent=marketText('checking');
    status.textContent='';
    const input=Object.fromEntries(new FormData(form));
    const key=offerProjectKey(input.registry,input.project);
    let data={};
    if(key) {
      try {data=await marketAPI(signal,key);} catch {}
    }
    if(signal.aborted)return;
    const current=Object.fromEntries(new FormData(form));
    if(JSON.stringify(input)===JSON.stringify(current))offerReport(container,input,evaluateOffer(input,data),data);
    submit.disabled=false;
    submit.textContent=marketText('run');
  },{signal});
}

export function bindMarketTools(root,signal) {
  const ticker=root.querySelector('[data-market-body]');
  if(ticker) {
    const rateNote=root.querySelector('[data-market-fx]');
    const load=async()=>{
      ticker.setAttribute('aria-busy','true');
      ticker.innerHTML=`<p>${m('loading')}</p>`;
      try {
        const data=await marketAPI(signal);
        if(!signal.aborted) {
          ticker.innerHTML=marketBody(data);
          rateNote.textContent=data.rate?exchangeRate(data.rate):'';
          rateNote.hidden=!data.rate;
        }
      } catch {
        if(!signal.aborted)ticker.innerHTML=`<p>${m('unavailable')} <button type="button" class="button" data-market-retry>${m('retry')}</button></p>`;
      } finally {ticker.removeAttribute('aria-busy');}
    };
    ticker.addEventListener('click',event=>{if(event.target.closest('[data-market-retry]'))load();},{signal});
    load();
  }
  const directory=root.querySelector('#registry-filter');
  if(directory)bindDirectory(directory,signal);
  const form=root.querySelector('#offer-form');
  if(form)bindOffer(form,signal);
}
