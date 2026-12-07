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

// An approved public data source can supply records here. Do not use private assessment data.
/** @type {{name: string, state: string, district: string, category: string, status: string}[]} */
const publicProjects = [];
const escapeText = value => String(value).replace(/[&<>]/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[char]));

function result(region, category, district) {
  const possible = region ? region[3].split(' ') : Object.keys(categories);
  const keys = category ? possible.filter(key => key === category) : possible;
  const projects = publicProjects.filter(project =>
    (!region || project.state === region[0]) && (!category || project.category === category) &&
    (!district || project.district.toLowerCase().includes(district.toLowerCase())));
  return `<h3>${region?.[0] ?? 'All India'}</h3>
    <p>Illustrative pathways to investigate. Local conditions and an applicable methodology determine what can be assessed.</p>
    <ul class="exp-map-opportunities">${keys.map(key => {
      const [title, id, description] = categories[key];
      return `<li><a href="/opportunities#${id}">${title} <span aria-hidden="true">↗</span></a><p>${description}</p></li>`;
    }).join('') || '<li>No illustrative example for this filter. A technical screen can consider other applicable pathways.</li>'}</ul>
    <div class="exp-public-list"><strong>Public project directory</strong>
      ${projects.length ? `<ul>${projects.map(project => `<li><b>${escapeText(project.name)}</b><p>${escapeText([project.district,project.state,project.status].filter(Boolean).join(' · '))}</p></li>`).join('')}</ul>` : `<p>${publicProjects.length ? 'No published projects match this selection.' : 'No reviewed SegueCarbonCredits project locations have been published. District information appears when a public listing is available.'}</p>`}
    </div>`;
}

export function IndiaOpportunityMap() {
  return `<section class="exp-wrap exp-section" id="india-explorer" data-india-map>
    <div class="exp-section-heading"><span class="exp-kicker">The India explorer</span><h2>Carbon opportunities<br><em>across India.</em></h2>
    <p>Select a state or territory to explore the resources and activities that might be considered there.</p></div>
    <div class="exp-map-grid"><figure class="exp-map-figure">
      <div class="exp-map-art">
        <svg viewBox="48 150 686 790" role="img" aria-label="Survey of India state and union territory boundaries">
          <image href="/public/india-states.svg" width="793.76" height="1122.56"/>
        </svg>
        ${regions.map(([name,x,y],index) => `<button type="button" tabindex="-1" class="exp-map-marker" data-map-region="${index}" aria-label="${name}" title="${name}" aria-pressed="false"
          style="--x:${(Number(x)-48)/6.86}%;--y:${(Number(y)-150)/7.9}%"></button>`).join('')}
      </div>
      <figcaption>State and territory selectors · <a href="https://commons.wikimedia.org/wiki/File:States_of_India_(Survey_of_India).svg" target="_blank" rel="noopener">Survey of India boundary map ↗</a></figcaption>
    </figure><div class="exp-map-panel">
      <div class="exp-map-filters">
        <label>State or union territory<select data-map-state><option value="">All India</option>${regions.map(([name],i)=>`<option value="${i}">${name}</option>`).join('')}</select></label>
        <label>Project category<select data-map-category><option value="">All pathways</option>${Object.entries(categories).map(([key,[title]])=>`<option value="${key}">${title}</option>`).join('')}</select></label>
        <label>Filter public listings by district<input data-map-district placeholder="District name" autocomplete="off"></label>
      </div>
      <div data-map-result>${result(null,'','')}</div><p class="exp-sr" data-map-status role="status"></p>
    </div></div>
  </section>`;
}

export function bindIndiaMap(root) {
  const state = root.querySelector('[data-map-state]');
  const category = root.querySelector('[data-map-category]');
  const district = root.querySelector('[data-map-district]');
  const markers = [...root.querySelectorAll('[data-map-region]')];
  const update = () => {
    const region = state.value === '' ? null : regions[Number(state.value)];
    for (const marker of markers) {
      const [, , , tags] = regions[Number(marker.dataset.mapRegion)];
      marker.classList.toggle('is-muted', !!category.value && !tags.split(' ').includes(category.value));
      marker.setAttribute('aria-pressed', String(marker.dataset.mapRegion === state.value));
    }
    root.querySelector('[data-map-result]').innerHTML = result(region, category.value, district.value.trim());
    root.querySelector('[data-map-status]').textContent = `Showing ${category.value ? categories[category.value][0] : 'all pathways'} for ${region?.[0] ?? 'all India'}.`;
  };
  for (const control of [state, category, district]) control.addEventListener('input', update);
  for (const marker of markers) marker.addEventListener('click', () => {
    state.value = state.value === marker.dataset.mapRegion ? '' : marker.dataset.mapRegion;
    update();
  });
}
