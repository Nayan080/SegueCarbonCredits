import { arrowLabel, uiIcon } from './ui-icons.js';
import { htmlText, t } from './i18n.js';

// Selection anchors on the Survey of India artwork, in its original SVG coordinates.
// Anchors indicate states and territories, never individual project locations.
const regions = [
  ['Andaman and Nicobar Islands', 665, 831, 'coastal'],
  ['Andhra Pradesh', 333, 738, 'coastal farm power'],
  ['Arunachal Pradesh', 675, 360, 'forest farm'],
  ['Assam', 620, 417, 'farm trees waste'],
  ['Bihar', 475, 442, 'farm trees gas'],
  ['Chandigarh', 231, 329, 'waste power'],
  ['Chhattisgarh', 373, 547, 'forest farm'],
  ['Dadra and Nagar Haveli and Daman and Diu', 158, 587, 'coastal waste'],
  ['Delhi', 276, 381, 'waste power'],
  ['Goa', 183, 711, 'coastal waste'],
  ['Gujarat', 147, 513, 'coastal power waste'],
  ['Haryana', 241, 367, 'farm gas power'],
  ['Himachal Pradesh', 271, 286, 'forest trees'],
  ['Jammu and Kashmir', 213, 239, 'trees forest'],
  ['Jharkhand', 450, 496, 'forest waste'],
  ['Karnataka', 218, 722, 'farm trees power'],
  ['Kerala', 244, 859, 'trees gas coastal'],
  ['Ladakh', 267, 216, 'power'],
  ['Lakshadweep', 155, 832, 'coastal'],
  ['Madhya Pradesh', 289, 511, 'farm forest trees'],
  ['Maharashtra', 223, 606, 'farm gas waste'],
  ['Manipur', 651, 454, 'farm forest'],
  ['Meghalaya', 589, 445, 'trees forest'],
  ['Mizoram', 634, 503, 'forest trees'],
  ['Nagaland', 669, 420, 'forest trees'],
  ['Odisha', 446, 569, 'coastal forest power'],
  ['Puducherry', 326, 805, 'coastal waste'],
  ['Punjab', 225, 306, 'farm gas trees'],
  ['Rajasthan', 189, 414, 'power trees farm'],
  ['Sikkim', 525, 402, 'forest trees'],
  ['Tamil Nadu', 289, 817, 'farm trees power'],
  ['Telangana', 308, 646, 'farm gas power'],
  ['Tripura', 604, 496, 'forest trees'],
  ['Uttar Pradesh', 368, 413, 'farm trees gas'],
  ['Uttarakhand', 313, 333, 'forest trees'],
  ['West Bengal', 523, 532, 'coastal farm waste'],
];

const categories = {
  farm: ['Agriculture & soil carbon','04','Review field history, farm practices and method-specific monitoring requirements.'],
  trees: ['Agroforestry','02','Explore integrating trees within working farms, with a baseline and long-term monitoring.'],
  forest: ['Afforestation','01','Assess land history, tenure, ecology and suitability for tree establishment.'],
  coastal: ['Mangrove restoration','03','Review habitat, hydrology, legal permissions and stewardship arrangements.'],
  gas: ['Biogas','05','Review historical manure or waste handling, feedstock and gas measurement.'],
  power: ['Renewable energy','07','Review commissioning, generation records, grid conditions and current method scope.'],
  waste: ['Waste management','14','Review facility boundaries, feedstock or waste records, permits and metering.'],
};

const stateKey = name => name.toLowerCase().replaceAll(' ','-');
const pilotClusters = [
  ['Western UP & Haryana–Punjab Belt','Parali biochar and CBG / biogas aggregation'],
  ['NCR / Gujarat / Maharashtra Industrial Corridors','MSME biomass boiler and fuel-switching clusters'],
  ['Southern & Coastal Agroforestry Belt','FPO grouped agroforestry and livestock methane'],
];

function result(region, category) {
  const possible = region ? region[3].split(' ') : Object.keys(categories);
  const keys = category ? possible.filter(key => key === category) : possible;
  return `<h2>${htmlText(region?.[0] ?? 'All India')}</h2>
    <p>${htmlText("Illustrative pathways to investigate. Local conditions and an applicable methodology determine what can be assessed.")}</p>
    ${keys.length?`<ul class="exp-map-opportunities">${keys.map(key => {
      const [title, id, description] = categories[key];
      return `<li><a data-link href="/opportunities#${id}">${htmlText(title)} ${uiIcon('arrow')}</a><p>${htmlText(description)}</p></li>`;
    }).join('')}</ul>`:`<p>${htmlText("No examples match this state and category.")}</p><button type="button" class="button button-outline button-small" data-clear-map-category>${htmlText("Show all pathways for this state")}</button>`}
    <p class="exp-public-list"><a data-link href="/opportunities">${htmlText("Browse all project pathways")}</a></p>`;
}

export function IndiaOpportunityMap({heading='h1'} = {}) {
  return `<section class="exp-wrap exp-section" id="india-explorer" data-india-map>
    <div class="audit-page-intro"><${heading}>${htmlText("Explore opportunities")} <em>${htmlText("across India.")}</em></${heading}>
    <p>${htmlText("Select a state or territory to explore the resources and activities that might be considered there.")}</p></div>
    <div class="exp-map-grid"><figure class="exp-map-figure">
      <div class="exp-map-art">
        <img data-india-map-image src="/public/india-states.svg" width="794" height="1123" loading="eager" fetchpriority="high" alt="${htmlText("Survey of India state and union territory boundaries")}">
        <p data-india-map-fallback hidden>${htmlText("Map unavailable. Use the state or territory selector.")}</p>
        ${regions.map(([name,x,y]) => `<button type="button" tabindex="-1" class="exp-map-marker" data-map-region="${stateKey(name)}" aria-label="${htmlText(name)}" title="${htmlText(name)}" aria-pressed="false"
          style="--x:${(Number(x)-48)/6.86}%;--y:${(Number(y)-150)/7.9}%"></button>`).join('')}
      </div>
      <figcaption>${htmlText("State and territory selectors ·")} <a href="https://commons.wikimedia.org/wiki/File:States_of_India_(Survey_of_India).svg" target="_blank" rel="noopener">${arrowLabel(htmlText("Survey of India boundary map ↗"))}</a></figcaption>
    </figure><div class="exp-map-panel">
      <div class="exp-map-filters">
        <label>${htmlText("State or union territory")}<select data-map-state><option value="">${htmlText("All India")}</option>${regions.map(([name])=>`<option value="${stateKey(name)}">${htmlText(name)}</option>`).join('')}</select></label>
        <label>${htmlText("Project category")}<select data-map-category><option value="">${htmlText("All pathways")}</option>${Object.entries(categories).map(([key,[title]])=>`<option value="${key}">${htmlText(title)}</option>`).join('')}</select></label>
      </div>
      <div data-map-result>${result(null,'')}</div><p class="exp-sr" data-map-status role="status"></p>
    </div></div>
    <section class="market-section market-callout">
      <h2>${htmlText("Pilot regions for project development")}</h2>
      <p>${htmlText("These are target regions for outreach and screening. They do not represent active, verified, registered or issued projects.")}</p>
      <ul class="market-clusters">${pilotClusters.map(([region,focus])=>`<li><strong>${htmlText(region)}</strong><p>${htmlText(focus)}</p></li>`).join('')}</ul>
    </section>
  </section>`;
}

export function bindIndiaMap(root) {
  const mapImage=root.querySelector('[data-india-map-image]');
  const mapFallback=root.querySelector('[data-india-map-fallback]');
  const showMap=()=>root.classList.add('exp-map-ready');
  const showFallback=()=>{mapImage.hidden=true;mapFallback.hidden=false;};
  mapImage.addEventListener('load',showMap,{once:true});
  mapImage.addEventListener('error',showFallback,{once:true});
  if (mapImage.complete) {
    if (mapImage.naturalWidth) showMap();
    else showFallback();
  }
  const state = root.querySelector('[data-map-state]');
  const category = root.querySelector('[data-map-category]');
  const markers = [...root.querySelectorAll('[data-map-region]')];
  const results = root.querySelector('[data-map-result]');
  const params = new URLSearchParams(location.search);
  state.value = params.get('state') || '';
  category.value = params.get('category') || '';
  if (state.selectedIndex < 0) state.value = '';
  if (category.selectedIndex < 0) category.value = '';
  const update = (writeHistory = false) => {
    const region = regions.find(([name])=>stateKey(name)===state.value);
    if (writeHistory) {
      const url = new URL(location.href);
      for (const [name,value] of [['state',state.value],['category',category.value]]) {
        if (value) url.searchParams.set(name,value);
        else url.searchParams.delete(name);
      }
      if (url.href !== location.href) history.pushState(history.state,'',url);
    }
    for (const marker of markers) {
      const [, , , tags] = regions.find(([name])=>stateKey(name)===marker.dataset.mapRegion);
      marker.classList.toggle('is-muted', !!category.value && !tags.split(' ').includes(category.value));
      marker.setAttribute('aria-pressed', String(marker.dataset.mapRegion === state.value));
    }
    results.innerHTML = result(region, category.value);
    root.querySelector('[data-map-status]').textContent = t('Showing {pathways} for {region}.',{
      pathways:t(category.value ? categories[category.value][0] : 'all pathways'),
      region:t(region?.[0] ?? 'all India'),
    });
  };
  for (const control of [state,category]) control.addEventListener('change',()=>update(true));
  results.addEventListener('click',event=>{
    if (!event.target.closest('[data-clear-map-category]')) return;
    category.value='';
    update(true);
    category.focus();
  });
  for (const marker of markers) marker.addEventListener('click', () => {
    state.value = state.value === marker.dataset.mapRegion ? '' : marker.dataset.mapRegion;
    update(true);
  });
  update();
}
