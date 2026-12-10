import { esc } from './markup.js';
import { locale } from './i18n.js';
import { marketText } from './market-messages.js';
import { sourceURL } from './carbonmark.js';
import { bilingual } from './tools-copy.js';
import { summaryLabel } from './ui-icons.js';

const m = (key,values) => esc(marketText(key,values));
const number = value => new Intl.NumberFormat(locale,{maximumFractionDigits:2}).format(value);
const money = (value,currency='USD') => new Intl.NumberFormat(locale,{style:'currency',currency,maximumFractionDigits:2}).format(value);
const date = value => new Intl.DateTimeFormat(locale==='en'?'en-IN':locale,{dateStyle:'medium',timeZone:'Asia/Kolkata'}).format(new Date(value));
const external = (url,label) => `<a class="exp-text-link" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`;
const exchangeRate = rate => `${m('fx')} · USD 1 = ${money(rate,'INR')}`;
const updated = value => m('updated',{date:date(value)});

export const marketAPI = async (signal,key) => {
  const response=await fetch('/api/carbonmark'+(key?'?project='+encodeURIComponent(key):''),{signal});
  if(!response.ok)throw new Error('Market request failed');
  return response.json();
};

export function marketTicker({embedded=false,currencyToggle=false}={}) {
  const heading=embedded?'h1':'h2';
  const framework=embedded?external('/india-framework',marketText('framework')):`<a href="/india-framework" data-link>${m('framework')}</a>`;
  return `<section class="shell carbon-prices" aria-label="${m('ticker')}" data-market-ticker>
    <div class="carbon-prices-head"><div class="market-heading"><${heading}>${m('ticker')}</${heading}><span class="market-label">${m('tickerCaption')}</span></div>
      <div class="market-head-controls">
      ${currencyToggle?`<div class="market-currency" role="group" aria-label="${bilingual(['Benchmark currency','बेंचमार्क की मुद्रा'])}">
        <button type="button" data-market-currency="INR" aria-pressed="true" aria-controls="benchmark-prices">₹ INR</button>
        <button type="button" data-market-currency="USD" aria-pressed="false" aria-controls="benchmark-prices">US$</button>
      </div>`:''}
      <details class="market-info"><summary aria-label="${m('benchmarkDetails')}">i</summary><div class="market-info-panel"><p>${m('disclosure')}</p>
        <p>${m('marketData')} · ${external(sourceURL,'Carbonmark')}</p><p data-market-fx hidden></p>${framework}</div></details>
      </div>
    </div><div id="benchmark-prices" data-market-body aria-live="polite" aria-busy="true"><p>${m('loading')}</p></div>
  </section>`;
}

function marketBody(data,currency) {
  const prices = (usd,inr,format) => {
    if (currency==='USD') return format(usd,'USD');
    if (currency==='INR') return inr==null ? '—' : format(inr,'INR');
    return format(usd,'USD') + (inr==null?'':' · '+format(inr,'INR'));
  };
  const range = ({min,max},code) => `${money(min,code)}–${money(max,code)}`;
  const cards=data.bands.slice(0,5).map(({category,count,usd,inr})=>`<article>
    <h3>${m(category)}</h3><strong>${prices(usd.median,inr?.median,money)}</strong>
    <small>${m('median')} · ${m('priceBand')}</small>
    <small>${m('minMax')} ${prices(usd,inr,range)}</small>
    <small>${m('active')} · ${number(count)}</small></article>`).join('');
  const listings=data.topListings.map(row=>`<li><span>${row.url?external(row.url,row.key+' · '+row.name):esc(row.key+' · '+row.name)}</span>
      <strong>${prices(row.priceUSD,row.priceINR,money)}</strong></li>`).join('');
  return `${cards?'<div class="carbon-price-grid">'+cards+'</div>':'<p>'+m('noPrices')+'</p>'}
    ${data.fetchedAt?`<p class="market-source">${data.isFallback?m('referencePrices')+' · ':''}${updated(data.fetchedAt)}</p>`:''}
    ${listings?'<details class="market-listings">'+summaryLabel(m('viewListings'))+'<ul>'+listings+'</ul></details>':''}`;
}

export function bindMarketTicker(root,signal) {
  const ticker=root.querySelector('[data-market-body]');
  if(ticker) {
    const rateNote=root.querySelector('[data-market-fx]');
    const buttons=[...ticker.closest('[data-market-ticker]').querySelectorAll('[data-market-currency]')];
    let currency=buttons.length?'INR':null;
    let data;
    const render = () => {
      const listingsOpen=ticker.querySelector('.market-listings')?.open;
      ticker.innerHTML=marketBody(data,currency);
      if(listingsOpen) ticker.querySelector('.market-listings').open=true;
    };
    for(const button of buttons) {
      button.addEventListener('click',()=>{
        if(currency===button.dataset.marketCurrency)return;
        currency=button.dataset.marketCurrency;
        for(const choice of buttons)choice.setAttribute('aria-pressed',String(choice===button));
        if(data)render();
      },{signal});
    }
    const load=async()=>{
      ticker.setAttribute('aria-busy','true');
      ticker.innerHTML=`<p>${m('loading')}</p>`;
      try {
        const response=await marketAPI(signal);
        if(!signal.aborted) {
          data=response;
          render();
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
}
