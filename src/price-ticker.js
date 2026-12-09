import { esc } from './markup.js';
import { locale } from './i18n.js';
import { marketText } from './market-messages.js';
import { sourceURL } from './carbonmark.js';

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

export function marketTicker({embedded=false}={}) {
  const heading=embedded?'h1':'h2';
  const framework=embedded?external('/india-framework',marketText('framework')):`<a href="/india-framework" data-link>${m('framework')}</a>`;
  return `<section class="shell carbon-prices" aria-label="${m('ticker')}" data-market-ticker>
    <div class="carbon-prices-head"><div><${heading}>${m('ticker')}</${heading}><span class="market-label">${m('tickerCaption')}</span></div>
      <details class="market-info"><summary aria-label="${m('benchmarkDetails')}">i</summary><div class="market-info-panel"><p>${m('disclosure')}</p>
        <p>${m('marketData')} · ${external(sourceURL,'Carbonmark')}</p><p data-market-fx hidden></p>${framework}</div></details>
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

export function bindMarketTicker(root,signal) {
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
}
