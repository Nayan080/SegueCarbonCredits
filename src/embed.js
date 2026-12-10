import { setLanguage } from './i18n.js';
import { embedRoute,readEmbedSettings } from './embed-settings.js';
import { marketTicker,bindMarketTicker } from './price-ticker.js';
import { estimator,bindEstimators } from './calculator-tools.js';
import { bindFieldInfo } from './field-info.js';
import { toolText,toolHtml as h } from './tools-copy.js';
import { productAttribution } from './entity-copy.js';

const kind=embedRoute(location.pathname);
const {lang,theme}=readEmbedSettings(location.search);
await setLanguage(lang,{persist:false});
document.documentElement.dataset.theme=theme;
const application=document.querySelector('#app');
const title=kind==='benchmarks'?'benchmarks':'shipment';
document.title=toolText(title)+' · SegueCarbonCredits';
application.innerHTML=`<main class="widget-embed">${kind==='benchmarks'?marketTicker({embedded:true})
  :`<h1>${h('shipment')}</h1><p>${h('shipmentIntro')}</p>${estimator('shipment',{embedded:true})}`}
  <footer><a href="/" target="_blank" rel="noopener noreferrer">${h('powered')}</a><p>${productAttribution()}</p></footer></main>`;
const lifecycle=new AbortController();
bindFieldInfo(application,lifecycle.signal);
bindMarketTicker(application,lifecycle.signal);
bindEstimators(application,lifecycle.signal);
