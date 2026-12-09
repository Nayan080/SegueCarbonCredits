import { esc,link } from './markup.js';
import { locale,t } from './i18n.js';
import { assetTypes } from './intake.js';
import { assetPresets,calculatorSources,estimateAsset,estimateCompany,estimateEvent,estimateShipment,offsetBudget } from './estimators.js';
import { sourceURL } from './carbonmark.js';
import { toolText,toolHtml as h } from './tools-copy.js';

const kinds=['asset','company','event','shipment'];
const formulas={asset:estimateAsset,company:estimateCompany,event:estimateEvent,shipment:estimateShipment};
const initial={
  asset:{assetType:'cbg',stage:'planned',activity:1500,project:400,spread:25},
  company:{electricity:0,diesel:0,coal:0,png:0},
  event:{attendees:100,days:1,flightShare:20,flightDistance:1200,surfaceDistance:100,venue:'meeting'},
  shipment:{weight:10,distance:250,mode:'road'},
};
const drafts=new Map();
const pretty = (value,options) => new Intl.NumberFormat(locale,{maximumFractionDigits:3,...options}).format(value);
const amount = value => pretty(value)+' tCO₂e';
const currency = (value,code) => pretty(value,{style:'currency',currency:code,maximumFractionDigits:2});
const range=(low,high,format)=>low===high?format(high):format(low)+' – '+format(high);
const assetName = id => t(assetTypes.find(([value])=>value===id)?.[1]??id);
const sourceNames={grid:'Central Electricity Authority · v21.0',fuels:'IPCC · Table 2.3',transport:'UK DESNZ',bee:'BEE',puro:'Puro.earth',biochar:'Verra',restoration:'MoEFCC'};
const sourceLink=(id,label=sourceNames[id])=>`<a href="${calculatorSources[id]}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`;
const sourceAttrs=id=>id?` data-info-source="${esc(calculatorSources[id])}" data-info-label="${esc(sourceNames[id])}"`:'';
const numeric=(name,values,max,{step='any',source}={})=>`<label>${h(name)}<input type="number" name="${name}" value="${values[name]}" min="0" max="${max}" step="${step}" inputmode="${step===1?'numeric':'decimal'}"${sourceAttrs(source)}></label>`;
function select(name,values,choices,source) {
  return `<label>${h(name)}<select name="${name}"${sourceAttrs(source)}>${choices.map(([id,label])=>`<option value="${id}"${values[name]===id?' selected':''}>${esc(label)}</option>`).join('')}</select></label>`;
}
const options = ids => ids.map(id=>[id,toolText(id)]);
const selectedTool = hash => kinds.includes(hash.slice(1))?hash.slice(1):'asset';
const externalPrice=`<a href="${sourceURL}" target="_blank" rel="noopener noreferrer">Carbonmark</a>`;

let market;
let marketRequest;
function priceReference() {
  if(market&&Date.now()<market.until)return Promise.resolve(market.value);
  if(!marketRequest)marketRequest=fetch('/api/carbonmark').then(response=>{
    if(!response.ok)throw new Error();
    return response.json();
  }).then(data=>{
    const value={usd:data.benchmarkUSD,rate:data.rate,date:data.fetchedAt};
    market={value,until:Date.now()+(data.isFallback?60000:1800000)};
    return value;
  }).catch(()=>null).finally(()=>{marketRequest=null;});
  return marketRequest;
}

function estimatorFields(kind,values) {
  if(kind==='asset')return select('assetType',values,[...Object.keys(assetPresets),'rooftop-solar'].map(id=>[id,assetName(id)]))
    +select('stage',values,options(['planned','operating']))
    +numeric('activity',values,1e10)+numeric('project',values,1e10)+numeric('spread',values,100);
  if(kind==='company')return ['electricity','diesel','coal','png'].map(key=>numeric(key,values,1e10,{source:key==='electricity'?'grid':'fuels'})).join('');
  if(kind==='event')return numeric('attendees',values,1e7,{step:1})+numeric('days',values,366,{step:1})
    +numeric('flightShare',values,100)+numeric('flightDistance',values,50000,{source:'transport'})
    +numeric('surfaceDistance',values,50000,{source:'transport'})+select('venue',values,options(['outdoor','meeting','convention']));
  return select('mode',values,options(['road','rail','sea','air']),'transport')
    +numeric('weight',values,1e8)+numeric('distance',values,50000);
}

export function estimator(kind,{embedded=false}={}) {
  const values=(!embedded&&drafts.get(kind))||initial[kind];
  const id='estimator-'+kind;
  const presets=kind==='asset'?`<fieldset class="tool-presets"><legend>${h('presets')}</legend>${Object.keys(assetPresets).map(key=>
    `<button type="button" class="tool-choice" data-preset="${key}">${h(key+'Preset')}</button>`).join('')}</fieldset>`:'';
  return `<div class="tool-estimator${embedded?' tool-compact':''}">
    <form id="${id}" data-estimator="${kind}"${embedded?' data-embedded':''}>
      ${embedded?'':`<p>${h(kind+'Intro')}</p>`}${presets}
      <div class="market-fields">${estimatorFields(kind,values)}</div>
    </form>
    <section class="tool-results" aria-label="${h('estimate')}">
      <div data-estimate-output aria-live="polite"></div>
      ${embedded?'':`<div class="market-actions"><button type="button" class="button" data-copy-estimate>${h('copy')}</button>
        <button type="button" class="button" data-print-estimate>${h('print')}</button></div><p class="tool-feedback" data-estimate-feedback role="status"></p>`}
    </section></div>`;
}

export function calculatorHub(hash='') {
  const active=selectedTool(hash);
  return `<main class="exp-route tool-page"><section class="shell audit-page-intro audit-standalone"><h1>${h('calculators')}</h1><p>${h('calculatorIntro')}</p></section>
    <section class="shell tool-shell"><nav class="tool-tabs" role="tablist" aria-label="${h('calculators')}">
      ${kinds.map(id=>`<a id="tab-${id}" role="tab" href="#${id}" aria-controls="${id}" aria-selected="${id===active}" tabindex="${id===active?0:-1}">${h(id)}</a>`).join('')}</nav>
      ${kinds.map(id=>`<section class="tool-panel" id="${id}" role="tabpanel" aria-labelledby="tab-${id}"${id===active?'':' hidden'}>${estimator(id)}</section>`).join('')}
    </section></main>`;
}

function financialLine(result,reference,isAsset) {
  const low=isAsset?result.low:result.total;
  const high=isAsset?result.high:result.total;
  const budget=offsetBudget(low,high,reference);
  if(!budget)return null;
  return [isAsset?'value':'budget',range(...budget.usd,value=>currency(value,'USD'))+' / '+range(...budget.inr,value=>currency(value,'INR'))];
}

function resultMetrics(kind,result) {
  if(kind==='asset')return [['annual',range(result.low,result.high,amount)]];
  const row=kind==='shipment'?['scope3',amount(result.total)]:['total',amount(result.total)];
  return kind==='company'?[['scope1',amount(result.scope1)],['scope2',amount(result.scope2)],row]:[row];
}

function present(form,reference) {
  const wrapper=form.parentElement;
  const output=wrapper.querySelector('[data-estimate-output]');
  const kind=form.dataset.estimator;
  const embedded=form.hasAttribute('data-embedded');
  const values=Object.fromEntries(new FormData(form));
  const valid=[...form.elements].every(element=>!element.validity||element.validity.valid);
  const result=valid?formulas[kind]({...values,asset:values.assetType}):null;
  wrapper.querySelectorAll('[data-copy-estimate],[data-print-estimate]').forEach(button=>{button.disabled=!result;});
  if(!result){output.innerHTML=`<p>${h('invalid')}</p>`;return '';}
  const rows=resultMetrics(kind,result);
  const price=financialLine(result,reference,kind==='asset');
  if(price)rows.push(price);
  const valuationDate=price&&reference.date?new Intl.DateTimeFormat(locale,{dateStyle:'medium',timeZone:'Asia/Kolkata'}).format(new Date(reference.date)):'';
  const preset=kind==='asset'?assetPresets[values.assetType]:null;
  const sources=kind==='company'?['grid','fuels']:kind==='asset'?(preset?.sources??[]):['transport'];
  const notes=[result.review?'solarReview':null,values.assetType==='forest'?'forestNote':null,'disclaimer'].filter(Boolean);
  const cite=sources.map(id=>sourceLink(id)).join(' · ');
  const cta=kind==='asset'?link('/assessment?asset='+encodeURIComponent(values.assetType),h('assess'),'button button-dark')
    :kind==='company'?link('/buyers#buyer-inquiry-form',h('enquire'),'button button-dark'):'';
  output.innerHTML=`<h2>${h('estimate')}</h2><dl>${rows.map(([key,value])=>`<div><dt>${h(key)}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>
    ${price?`<p class="market-source">${h('priceNote')} ${externalPrice}${valuationDate?' · '+h('sourceDate')+' '+esc(valuationDate):''}</p>`:`<p class="market-source">${h('noPrice')}</p>`}
    ${preset?.reference?`<p class="market-source">${esc(preset.reference)}</p>`:''}
    ${notes.map(key=>`<p class="${key==='solarReview'?'tool-review':'market-source'}">${h(key)}</p>`).join('')}
    ${cite?`<p class="market-source">${h('factors')} · ${cite}</p>`:''}${embedded?'':cta}`;
  const assumptions=Object.keys(values).map(key=>{
    const control=form.elements.namedItem(key);
    return toolText(key)+' · '+(control.tagName==='SELECT'?control.selectedOptions[0].textContent:values[key]||'0');
  });
  return [toolText(kind),...assumptions,'',...rows.map(([key,value])=>toolText(key)+' · '+value),preset?.reference,
    price?[toolText('priceNote'),sourceURL,valuationDate].filter(Boolean).join(' · '):toolText('noPrice'),
    ...sources.map(id=>sourceNames[id]+' · '+calculatorSources[id]),...notes.map(toolText)].filter(line=>line!==undefined).join('\n');
}

function bindTabs(root,signal) {
  const tabs=root.querySelector('.tool-tabs');
  if(!tabs)return;
  const links=[...tabs.querySelectorAll('[role=tab]')];
  function activate(tab,focus=false) {
    for(const item of links) {
      const selected=item===tab;
      item.setAttribute('aria-selected',String(selected));
      item.tabIndex=selected?0:-1;
      root.querySelector('#'+item.getAttribute('aria-controls')).hidden=!selected;
    }
    if(location.hash!==tab.hash)history.pushState(history.state,'',tab.hash);
    if(focus)tab.focus();
  }
  tabs.addEventListener('click',event=>{
    const tab=event.target.closest('[role=tab]');
    if(tab){event.preventDefault();activate(tab);}
  },{signal});
  tabs.addEventListener('keydown',event=>{
    const index=links.indexOf(event.target);
    const direction=document.documentElement.dir==='rtl'?-1:1;
    const move={ArrowLeft:(index+links.length-direction)%links.length,ArrowRight:(index+links.length+direction)%links.length,Home:0,End:links.length-1,' ':index};
    if(index<0||!Object.hasOwn(move,event.key))return;
    event.preventDefault();
    activate(links[move[event.key]],true);
  },{signal});
}

export function bindEstimators(root,signal) {
  bindTabs(root,signal);
  const forms=[...root.querySelectorAll('[data-estimator]')];
  if(!forms.length)return;
  let reference=market?.value;
  const refresh=forms.map(form=>{
    let summary='';
    const feedback=form.parentElement.querySelector('[data-estimate-feedback]');
    const update=()=>{summary=present(form,reference);};
    form.addEventListener('input',()=>{
      if(!form.hasAttribute('data-embedded'))drafts.set(form.dataset.estimator,Object.fromEntries(new FormData(form)));
      if(feedback)feedback.textContent='';
      update();
    },{signal});
    form.addEventListener('submit',event=>event.preventDefault(),{signal});
    form.addEventListener('click',event=>{
      const key=event.target.closest('[data-preset]')?.dataset.preset;
      if(!key)return;
      const {activity,project,spread}=assetPresets[key];
      for(const [name,value] of Object.entries({assetType:key,activity,project,spread}))form.elements.namedItem(name).value=value;
      form.dispatchEvent(new Event('input'));
    },{signal});
    form.parentElement.querySelector('[data-copy-estimate]')?.addEventListener('click',async()=>{
      try{await navigator.clipboard.writeText(summary);feedback.textContent=toolText('copied');}
      catch{feedback.textContent=toolText('copyError');}
    },{signal});
    form.parentElement.querySelector('[data-print-estimate]')?.addEventListener('click',()=>{
      const heading=root.querySelector('h1');
      const print=document.createElement('pre');
      print.className='tool-print';
      print.textContent=heading.textContent+'\n\n'+summary;
      document.body.append(print);
      try{window.print();}finally{print.remove();}
    },{signal});
    update();
    return update;
  });
  priceReference().then(value=>{
    if(signal.aborted)return;
    reference=value;
    refresh.forEach(update=>update());
  });
}
