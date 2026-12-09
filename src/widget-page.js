import { esc } from './markup.js';
import { locale } from './i18n.js';
import { embedNames,embedURL,readEmbedSettings } from './embed-settings.js';
import { toolText,toolHtml as h } from './tools-copy.js';

const kinds={benchmarks:'benchmarks',calculator:'shipment'};
const preferences={theme:'light'};
const snippet=(url,title)=>`<iframe src="${esc(url)}" title="${esc(title)}" width="600" height="750" style="width:100%;border:0" loading="lazy"></iframe>`;

export function widgetsPage() {
  return `<main class="exp-route tool-page"><section class="shell audit-page-intro audit-standalone"><h1>${h('widgets')}</h1><p>${h('widgetIntro')}</p></section>
    <section class="shell tool-shell" data-widget-builder>
      <div class="market-fields widget-options">
        <label>${h('language')}<select name="widgetLang"><option value="hi" lang="hi">हिन्दी</option><option value="en" lang="en">English</option></select></label>
        <label>${h('theme')}<select name="widgetTheme"><option value="light">${h('light')}</option><option value="dark">${h('dark')}</option></select></label>
      </div><div class="widget-grid">${embedNames.map(name=>{
        const title=h(kinds[name]);
        return `<article data-widget="${name}"><h2>${title}</h2>
          <iframe title="${h('preview')} · ${title}" width="600" height="600" loading="lazy"></iframe>
          <label>${h('embedCode')}<textarea rows="4" readonly spellcheck="false"></textarea></label>
          <button class="button button-dark" type="button">${h('copyCode')}</button><p role="status" class="tool-feedback"></p>
        </article>`;
      }).join('')}</div>
    </section></main>`;
}

export function bindWidgets(root,signal) {
  const builder=root.querySelector('[data-widget-builder]');
  if(!builder)return;
  const language=builder.querySelector('[name=widgetLang]');
  const theme=builder.querySelector('[name=widgetTheme]');
  language.value=preferences.lang||(locale==='en'?'en':'hi');
  theme.value=preferences.theme;
  const widgets=[...builder.querySelectorAll('[data-widget]')];
  const refresh=()=>{
    const settings=readEmbedSettings(new URLSearchParams({lang:language.value,theme:theme.value}));
    const origin=document.querySelector('meta[name="scc-site-origin"]')?.content||location.origin;
    for(const widget of widgets) {
      const name=widget.dataset.widget;
      const frame=widget.querySelector('iframe');
      const url=embedURL(location.origin,name,settings);
      if(frame.src!==url)frame.src=url;
      widget.querySelector('textarea').value=snippet(embedURL(origin,name,settings),widget.querySelector('h2').textContent);
      widget.querySelector('[role=status]').textContent='';
    }
  };
  language.addEventListener('change',()=>{preferences.lang=language.value;refresh();},{signal});
  theme.addEventListener('change',()=>{preferences.theme=theme.value;refresh();},{signal});
  for(const widget of widgets)widget.querySelector('button').addEventListener('click',async()=>{
    const field=widget.querySelector('textarea');
    const status=widget.querySelector('[role=status]');
    try{await navigator.clipboard.writeText(field.value);status.textContent=toolText('copied');}
    catch{field.select();status.textContent=toolText('copyCodeError');}
  },{signal});
  refresh();
}
