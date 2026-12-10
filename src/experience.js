import { businessStages, lifecycle, explorerChoices, measurementSteps, buyerRoles, landownerSteps } from './experience-data.js';
import { scene, heroOverlay, ecosystemLines } from './experience-visuals.js';
import { IndiaOpportunityMap, bindIndiaMap } from './india-explorer.js';
import { BEE_METHODS_URL, pathwayIntelligence } from './project-data.js';
import { socialImageAlt } from './page-meta.js';
import { eligibilityRules, fastTrack, GOLD_BIOCHAR_URL, oemTrack, programmeDisclaimer, PURO_BIOCHAR_URL, PURO_ERW_URL, revenueModel, verifiedSource, VERRA_BIOCHAR_URL } from './market.js';
import { assetTypes, operatingStages, preliminaryFit, telemetryOptions } from './intake.js';
import { htmlText, t } from './i18n.js';
import { heroAvif, heroSizes, heroWebp } from './hero-image.js';
import { calculatorSection } from './calculator-view.js';
import { marketTicker } from './price-ticker.js';
import { verifierCTA } from './market-tools.js';
import { bilingual } from './tools-copy.js';
import { operatorAttribution } from './entity-copy.js';
import { uiIcon, summaryLabel } from './ui-icons.js';

const fieldPhoto = '/public/kerala-fields.webp';
const number = i => String(i + 1).padStart(2, '0');
const action = (href, label, secondary = false) =>
  `<a class="exp-action${secondary ? ' exp-action-secondary' : ''}" href="${href}" data-link>${htmlText(label)}${uiIcon('arrow')}</a>`;
const heading = (label, title, copy = '') => `<div class="exp-section-heading">
  <span class="exp-kicker">${htmlText(label)}</span><h2>${title}</h2>${copy ? `<p>${htmlText(copy)}</p>` : ''}</div>`;
const choices = (rows, groupLabel, label = row => htmlText(row[0])) => `<div class="exp-choices" role="group" aria-label="${htmlText(groupLabel)}">
  ${rows.map((row,i) => `<button type="button" data-choice="${i}" aria-pressed="${i === 0}">${label(row,i)}</button>`).join('')}</div>`;
const choiceKey = label => label.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,'');

export function CinematicHero() {
  return `<section class="exp-hero">
    <div class="exp-hero-copy"><span class="exp-kicker">${htmlText('Carbon projects in India')}</span>
      <h1>${htmlText('Digital MRV and')} <em>${htmlText('grouped carbon projects')}</em></h1>
      <p>${htmlText('SegueCarbonCredits is a Digital MRV (dMRV) and grouped-project aggregation platform for small and mid-sized Indian CBG and biogas plants, biomass boilers, biochar kilns and commercial EV fleets. Group similar assets and plan to collect IoT, meter and satellite evidence where the methodology permits.')}</p>
      <div class="exp-actions">${action('/assessment','Start a preliminary assessment')}${action('/process','See how it works',true)}</div>
    </div>
    <figure class="exp-hero-scene">
      <picture>
        <source type="image/avif" srcset="${heroAvif}" sizes="${heroSizes}">
        <img data-hero-image src="${fieldPhoto}" srcset="${heroWebp}" sizes="${heroSizes}"
          alt="${htmlText(socialImageAlt)}" width="1600" height="899" fetchpriority="high">
      </picture>
      <div class="exp-hero-grid" aria-hidden="true"></div>
      ${heroOverlay()}
      <span class="exp-hero-data exp-hero-boundary-label"><i></i> ${htmlText('Field boundary')}</span>
      <span class="exp-hero-data exp-hero-sample-label"><i></i> ${htmlText('Monitoring points')}</span>
      <figcaption><span>${htmlText('Ottappalam · Kerala')}</span><span>${htmlText('Illustrative field overlay')}</span></figcaption>
      <p class="exp-photo-fallback" hidden>${htmlText('Field photograph unavailable.')}</p>
    </figure>
  </section>`;
}

const businessVisual = ([role, title, text, kind, ...tags], index) => `
  <div class="exp-story-copy"><span class="exp-kicker">${number(index)} / 07 · <span>${htmlText(role)}</span></span>
    <h3>${htmlText(title)}</h3><p>${htmlText(text)}</p><ul class="exp-tags">${tags.map(tag=>`<li>${htmlText(tag)}</li>`).join('')}</ul></div>
  ${scene(kind)}`;

export function ScrollStorySection(id, contents) {
  return `<section class="exp-story exp-dark" id="${id}" data-scroll-story>
    <div class="exp-wrap exp-story-inner">${contents}</div>
  </section>`;
}

export function AnimatedProcessDiagram() {
  return ScrollStorySection('how-segue-works', `
      ${heading('The business model',`${htmlText("How SegueCarbonCredits Turns")} <em>${htmlText("Potential Into Opportunity")}</em>`)}
      <div class="exp-story-desktop">
        <div class="exp-story-rail">
          <div data-story-motion></div>
          <svg viewBox="0 0 600 4" preserveAspectRatio="none" aria-hidden="true"><path d="M0 2h600"/><path class="exp-rail-progress" pathLength="1" d="M0 2h600"/></svg>
          ${choices(businessStages,'Business model stages',(row,i)=>`<span>${number(i)}</span>${htmlText(row[0])}`)}
        </div>
        <div class="exp-story-panel" data-story-panel>${businessVisual(businessStages[0],0)}</div>
      </div>
      <div class="exp-story-mobile">
        ${businessStages.map((stage,i)=>`<details name="segue-business-story"${i===0?' open':''}>
          <summary><span>${number(i)}</span>${htmlText(stage[0])}${uiIcon('chevron','story-summary-chevron')}</summary>
          <div class="exp-story-panel">${businessVisual(stage,i)}</div>
        </details>`).join('')}
      </div>
      <span class="exp-sr" role="status" data-story-status></span>
  `);
}

function projectDetail(projects, choice) {
  const {id,title,resource,image,alt,anchor} = choice;
  const [, , description, risks, docs] = projects.find(project => project[0] === id);
  const intel = pathwayIntelligence[id];
  const priority=fastTrack.find(item=>item.id===id);
  const explanation = title === 'Afforestation' ? 'Explore establishing trees on suitable land with limited tree cover, under the applicable method.'
    : title === 'Reforestation' ? 'Explore re-establishing tree cover on eligible land with a documented history of tree loss.'
    : priority?.detail || description;
  const methodLinks=id==='11'?`${verifiedSource(PURO_BIOCHAR_URL,'Puro biochar')} · ${verifiedSource(VERRA_BIOCHAR_URL,'Verra biochar')} · ${verifiedSource(GOLD_BIOCHAR_URL,'Gold Standard PARC')}`
    : id==='12'?verifiedSource(PURO_ERW_URL,'Puro enhanced rock weathering')
    : verifiedSource(BEE_METHODS_URL,'Browse BEE’s methodology catalogue');
  return `<section class="exp-wrap pathway-detail" id="${anchor}" data-pathway-detail>
    <a class="exp-text-link pathway-back" data-link href="/opportunities#project-explorer"><span aria-hidden="true">←</span> ${htmlText("All pathways")}</a>
    <header class="pathway-detail-heading">
      <h1>${htmlText(priority?.title||title)}</h1><p>${htmlText(explanation)}</p>
    </header>
    <div class="pathway-detail-grid"><figure class="exp-pathway-photo">
      <img src="/public/pathways/${image}.jpg" width="960" height="640" decoding="async" alt="${htmlText(alt)}">
      <p data-pathway-photo-fallback hidden>${htmlText("Image unavailable.")} ${htmlText(alt)}.</p>
      <figcaption>${htmlText("Illustrative image")}</figcaption>
    </figure><div class="pathway-detail-copy">
    <dl class="exp-detail-list"><div><dt>${htmlText("Indian application")}</dt><dd>${htmlText(intel.india)}</dd></div><div><dt>${htmlText("Resource")}</dt><dd>${htmlText(resource)}</dd></div>
    <div><dt>${htmlText("Eligibility to review")}</dt><dd>${htmlText(risks)}</dd></div><div><dt>${htmlText("Documents to gather")}</dt><dd>${htmlText(docs)}</dd></div></dl>
    <details class="audit-method-detail">${summaryLabel(htmlText("Methodology, monitoring and risks"))}
      <ul>${intel.methodology.map(method=>`<li><b translate="no">${method.code}</b> · ${htmlText(method.name)}<p>${htmlText(method.scope)}</p></li>`).join('')}</ul>
      <dl class="exp-detail-list">${[['Eligibility',intel.eligibility],['Baseline',intel.baseline],['Additionality',intel.additionality],['Monitoring',intel.monitoring],['Independent review',intel.verification],['Technical evidence',intel.technical],['Duration',intel.duration],['Co-benefits',intel.coBenefits],['Risk factors',intel.risks]].map(([label, text])=>`<div><dt>${htmlText(label)}</dt><dd>${htmlText(text)}</dd></div>`).join('')}</dl>
      ${methodLinks}
    </details>
    ${action('/assessment','Share your project details')}</div></div></section>`;
}

const pathwayGroups = [
  ['agriculture','Agriculture',['04','13','02']],
  ['land-use','Land use',['01','reforestation','03']],
  ['energy','Energy or industrial use',['05','08','07','09']],
  ['waste','Waste management',['06','14']],
  ['other','Other',['11','12','10']],
];

const pathwayTitle = choice => fastTrack.find(item=>item.id===choice.id)?.title || choice.title;
const pathwayLink = choice => `/opportunities#${choice.anchor}`;

export function ProjectExplorer(projects, requested = typeof location === 'undefined' ? '' : location.hash.slice(1)) {
  const selected = explorerChoices.find(choice=>choice.anchor===requested);
  if (selected) return projectDetail(projects,selected);
  const choices = new Map(explorerChoices.map(choice=>[choice.anchor,choice]));
  return `<section class="exp-wrap pathway-directory" id="project-explorer">
    <header class="pathway-intro"><h1>${htmlText('Explore project')} <em>${htmlText('pathways.')}</em></h1>
      <p>${htmlText('Choose an activity to see relevant resources, documents and requirements. Eligibility depends on the applicable methodology and technical review.')}</p>
      <a class="exp-text-link" href="#all-pathways">${htmlText('All pathways')} <span aria-hidden="true">↓</span></a></header>
    <section id="all-pathways" class="pathway-catalog" aria-labelledby="all-pathways-title">
      <h2 id="all-pathways-title">${htmlText('All pathways')}</h2>
      <nav aria-label="${htmlText('Project category')}" class="pathway-jumps">${pathwayGroups.map(([id,label])=>`<a href="#pathways-${id}">${htmlText(label)}</a>`).join('')}</nav>
      <div class="pathway-groups">${pathwayGroups.map(([id,label,anchors])=>`<section class="pathway-group" id="pathways-${id}">
        <h3>${htmlText(label)}</h3><ul>${anchors.map(anchor=>{
          const choice = choices.get(anchor);
          return `<li><a href="${pathwayLink(choice)}" data-link><span><strong>${htmlText(pathwayTitle(choice))}</strong>
            <small>${htmlText(choice.resource)}</small></span>${uiIcon('arrow')}</a></li>`;
        }).join('')}</ul></section>`).join('')}</div>
    </section>
    <section aria-labelledby="priority-pathways" class="pathway-featured">
      <div class="pathway-section-heading"><h2 id="priority-pathways">${htmlText('Fast-Track Green Assets')}</h2></div>
      <p>${htmlText(fastTrackTarget)}</p>
      <div class="pathway-feature-grid">${fastTrack.map(item=>{
        const choice = choices.get(item.id);
        return `<article class="pathway-feature"><a data-link href="${pathwayLink(choice)}" aria-labelledby="featured-${item.id}">
          <img src="/public/pathways/${choice.image}.jpg" width="960" height="640" loading="lazy" decoding="async" alt="">
          <div class="pathway-feature-copy"><h3 id="featured-${item.id}">${htmlText(item.title)}</h3><p>${htmlText(item.detail)}</p>
          <span class="pathway-card-action">${htmlText('Review requirements')} ${uiIcon('arrow')}</span></div></a></article>`;
      }).join('')}</div>
    </section>
    <details class="pathway-rules">${summaryLabel(htmlText('3 Key Eligibility Rules (Read Before Applying)'))}${eligibilityRules({showHeading:false})}</details>
  </section>`;
}

export function CarbonLifecycle() {
  return `<section class="exp-wrap exp-section audit-stage-guide" id="carbon-lifecycle">
    ${heading('Project reference',`${htmlText("What each stage")} <em>${htmlText("requires")}</em>`,'Open a stage for its people, records and decisions. Timelines and requirements vary by programme and methodology.')}
    <ol>${lifecycle.map(([title,,what,who,docs,challenge,next])=>`<li><details name="stage-guide">${summaryLabel(htmlText(title))}<p>${htmlText(what)}</p>
      <dl class="exp-detail-list">${[['Who is involved',who],['Records to prepare',docs],['Potential challenge',challenge],['Next step',next]].map(([label,text])=>`<div><dt>${htmlText(label)}</dt><dd>${htmlText(text)}</dd></div>`).join('')}</dl></details></li>`).join('')}</ol>
  </section>`;
}

function measurementPanel(index) {
  const [title,kind,copy] = measurementSteps[index];
  return `${scene(kind)}<div class="exp-panel-copy"><h3>${htmlText(title)}</h3><p>${htmlText(copy)}</p></div>`;
}

export function CarbonMeasurementVisual() {
  return `<section class="exp-band exp-dark"><div class="exp-wrap exp-section" id="carbon-measurement" data-exp-control="measurement">
    ${heading('Measurement, reporting & verification',`${htmlText("Every Carbon Project Needs More Than a Promise.")} <em>${htmlText("It Needs Measurement.")}</em>`)}
    ${choices(measurementSteps,'Measurement steps')}
    <div class="exp-measure-panel exp-panel" data-exp-panel>${measurementPanel(0)}</div>
    <p class="exp-sr" role="status" data-exp-status></p>
  </div></section>`;
}

export function LandownerJourney() {
  return `<section class="exp-band exp-soft"><div class="exp-wrap exp-section" id="landowner-journey" data-journey>
    ${heading('Practice walkthrough',`${htmlText("Try the assessment")} <em>${htmlText("without sending anything.")}</em>`,'Use sample details to see the steps before starting your enquiry.')}
    <div class="exp-preview-grid"><ol class="exp-preview-steps">${landownerSteps.map(([title],i)=>`<li${i===0?' aria-current="step"':''}><span>${number(i)}</span>${title}</li>`).join('')}</ol>
    <div class="exp-preview">
      <span class="exp-kicker" data-demo-progress>${htmlText("Preview · 01 / 07")}</span>
      <h3 data-demo-title tabindex="-1">${landownerSteps[0][0]}</h3><p data-demo-copy>${landownerSteps[0][1]}</p>
      <div data-demo-screen></div>
      <div class="exp-preview-actions"><button type="button" data-demo-back disabled>${htmlText("Back")}</button><button type="button" data-demo-next>${htmlText("Continue")} <span aria-hidden="true">→</span></button></div>
    </div></div>
    <div class="exp-section-actions">${action('/assessment','Check Your Carbon Potential')}</div>
  </div></section>`;
}

export function BuyerEcosystem() {
  const roles = buyerRoles.map(([title],i)=>`<button type="button" data-choice="${i}" aria-pressed="${i===0}">${title}</button>`).join('');
  return `<section class="exp-band exp-dark"><div class="exp-wrap exp-section" id="buyer-ecosystem" data-exp-control="buyers">
    ${heading('Buyer ecosystem',`${htmlText("Who reviews a")} <em>${htmlText("carbon project?")}</em>`,'Select a participant to see their role. Segue prepares grouped-project evidence. Independent bodies assess it, and domestic CCC trades follow CERC rules.')}
    <div class="exp-buyer-grid"><div class="exp-buyer-board" data-active="0">
      ${ecosystemLines()}<div class="exp-buyer-hub"><b>S</b><span>${htmlText("SegueCarbonCredits")}</span></div><div class="exp-buyer-roles" role="group" aria-label="${htmlText("Ecosystem roles")}">${roles}</div>
    </div><div class="exp-panel exp-buyer-panel" data-exp-panel><div class="exp-panel-copy"><h3>${buyerRoles[0][0]}</h3><p>${buyerRoles[0][1]}</p></div></div></div>
    <div class="exp-section-actions">${action('/buyers#buyer-inquiry-form','Discuss a buyer enquiry')}</div>
    <p class="exp-sr" role="status" data-exp-status></p>
  </div></section>`;
}

const fastTrackTarget = '6–12 month issuance target for qualifying, audit-ready projects. Monitoring, verification and programme approval can take longer.';

function fastTrackHighlights() {
  return `<section class="home-assets"><div class="exp-wrap exp-section audit-home-entry">
    <div class="exp-section-heading"><h2>${htmlText('Fast-Track Green Assets')}</h2><p>${htmlText(fastTrackTarget)}</p></div>
    <div class="audit-audiences home-asset-grid">${fastTrack.map(item=>`<article>
      <span class="home-method" translate="no">${item.method}</span><h3>${htmlText(item.title)}</h3><p>${htmlText(item.detail)}</p>
      ${action(`/opportunities#${item.id}`,'Review requirements')}
    </article>`).join('')}</div>
  </div></section>`;
}

const homeFacts = [
  ['36 States & UTs mapped', '36 राज्य और केंद्र शासित प्रदेश'],
  ['23 languages supported', '23 भाषाएँ उपलब्ध'],
  ['₹0 upfront dMRV model', 'dMRV के लिए ₹0 अग्रिम शुल्क वाला मॉडल'],
  ['BEE CCTS & CERC aligned', 'BEE CCTS और CERC के अनुरूप'],
];

export function ExperienceHome() {
  return `<main id="main-content" tabindex="-1" class="exp-home">${CinematicHero()}
    <section class="exp-wrap exp-section audit-home-entry">
      <div class="exp-section-heading"><h2>${htmlText("Where are you")} <em>${htmlText("starting from?")}</em></h2></div>
      <div class="audit-audiences home-audience-grid">
        <article><h3>${htmlText("I own or manage a resource")}</h3><p>${htmlText("Compare possible activities for farms, forests, coastal land, and waste or energy assets.")}</p>${action('/opportunities','Explore project categories')}</article>
        <article><h3>${htmlText("I install equipment")}</h3><p>${htmlText("Explore the OEM / EPC Partner Track and plan carbon screening and metering before commissioning.")}</p>${action('/services','Explore the partner track')}</article>
        <article><h3>${htmlText("I’m exploring credits to buy")}</h3><p>${htmlText("Understand what buyers review and share your requirements privately.")}</p>${action('/buyers','Explore buyer engagement')}</article>
      </div>
    </section>
    <div class="home-facts"><ul class="exp-wrap">${homeFacts.map(fact=>`<li>${bilingual(fact)}</li>`).join('')}</ul></div>
    <div class="home-market-band"><div class="exp-wrap home-market">${marketTicker({currencyToggle:true})}${calculatorSection({landing:true})}</div></div>
    ${fastTrackHighlights()}
    <section class="audit-trust"><div class="exp-wrap exp-section audit-trust-grid">
      <div class="home-trust-lead"><div class="exp-section-heading"><h2>${htmlText("Evidence comes")} <em>${htmlText("before estimates.")}</em></h2><p>${htmlText("Land area alone can’t tell you how many credits a project might generate. The project needs an applicable method, defensible records and independent review.")}</p></div>${verifierCTA()}</div>
      <div class="audit-reference-links">
        <a data-link href="/learn">${htmlText("Learn what a carbon credit represents")} ${uiIcon('arrow')}</a>
        <a data-link href="/measurement">${htmlText("See how outcomes are measured")} ${uiIcon('arrow')}</a>
        <a data-link href="/calculator">${htmlText("Calculate a scenario with your own assumptions")} ${uiIcon('arrow')}</a>
        <a data-link href="/locations">${htmlText("Explore opportunities by state")} ${uiIcon('arrow')}</a>
      </div>
    </div></section>
  </main>`;
}

export function AboutExperience() {
  return `<main class="exp-route"><section class="exp-wrap exp-section audit-about">
    <span class="exp-kicker">${htmlText("About SegueCarbonCredits")}</span><h1>${htmlText("Grouped carbon projects")} <em>${htmlText("built for India")}</em></h1>
    <p>${operatorAttribution()}</p>
    <p class="audit-lead">${htmlText("We bring smaller assets together under applicable methodologies and organise digital measurement, reporting and verification (dMRV) records for independent review.")}</p>
    <div class="audit-editorial"><div><h2>${htmlText("What we group")}</h2><p>${htmlText("We screen CBG and biogas plants, industrial biomass boilers, biochar kilns, commercial EV fleets and other assets. Each group needs compatible activities, documented rights and a monitoring plan.")}</p></div>
    <div><h2>${htmlText("Zero-upfront revenue-share aggregation")}</h2><p>${revenueModel}</p></div>
    <div><h2>${htmlText("OEM / EPC Partner Track")}</h2><p>${oemTrack}</p></div>
    <div><h2>${htmlText("Who verifies and issues credits")}</h2><p>${htmlText('Independent bodies validate designs and verify results. The applicable programme decides registration and issuance.')} ${htmlText(programmeDisclaimer)}</p></div></div>
    ${action('/services','See what we can help with')}
  </section></main>`;
}

export { IndiaOpportunityMap };

function bindStory(root, signal) {
  const panel = root.querySelector('[data-story-panel]');
  const buttons = [...root.querySelectorAll('.exp-story-desktop [data-choice]')];
  const sticky = root.querySelector('.exp-story-inner');
  const rail = root.querySelector('.exp-rail-progress');
  const motionHost = root.querySelector('[data-story-motion]');
  const desktop = matchMedia('(min-width: 901px) and (min-height: 520px) and (prefers-reduced-motion: no-preference)');
  let current = 0;
  let frame = 0;
  let progress = 0;
  let motion;
  let motionRequested = false;
  const loadMotion = () => {
    if (motionRequested) return;
    motionRequested = true;
    // The native rail remains active while the optional desktop bundle loads.
    import('/src/story-motion.js').then(({mountStoryMotion})=>{
      if (!signal.aborted && desktop.matches) motion = mountStoryMotion(motionHost,progress);
      else motionRequested = false;
    }).catch(()=>{ /* The SVG rail stays usable if asset loading fails. */ });
  };
  const activate = (index, announce = false) => {
    if (current !== index) {
      current = index;
      buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
      panel.innerHTML = businessVisual(businessStages[index],index);
    }
    if (announce) root.querySelector('[data-story-status]').textContent = businessStages[index][0];
  };
  const geometry = () => {
    const offset = parseFloat(getComputedStyle(sticky).top) || 0;
    return { offset, runway: Math.max(1,root.offsetHeight-sticky.offsetHeight) };
  };
  const update = () => {
    frame = 0;
    if (!root.isConnected) return;
    if (!desktop.matches) {
      if (motion) {
        motion.destroy();
        motion = undefined;
        motionRequested = false;
      }
      return;
    }
    const { offset, runway } = geometry();
    const bounds = root.getBoundingClientRect();
    progress = Math.min(1,Math.max(0,(offset-bounds.top)/runway));
    if (bounds.top < window.innerHeight * 1.4 && bounds.bottom > 0) loadMotion();
    const stage = Math.min(buttons.length-1,Math.floor(progress*buttons.length));
    rail.style.strokeDashoffset = String(1-progress);
    motion?.update(progress);
    activate(stage);
  };
  const queue = () => { if (!frame) frame = requestAnimationFrame(update); };
  for (const [index,button] of buttons.entries()) button.addEventListener('click',()=>{
    activate(index,true);
    if (desktop.matches) {
      const { offset, runway } = geometry();
      const start = window.scrollY + root.getBoundingClientRect().top - offset;
      window.scrollTo({top:start+runway*(index+.13)/buttons.length,behavior:'instant'});
    } else rail.style.strokeDashoffset = String(1-index/(buttons.length-1));
  });
  for (const milestone of root.querySelectorAll('.exp-story-mobile details')) {
    milestone.addEventListener('toggle',()=>{
      if (!milestone.open || !milestone.contains(document.activeElement)) return;
      // The previous milestone can collapse above the one the visitor just opened.
      const summary = milestone.querySelector('summary');
      const header = document.querySelector('.site-header');
      if (summary.getBoundingClientRect().bottom <= (header?.offsetHeight ?? 0)) {
        summary.scrollIntoView({block:'start',behavior:'instant'});
      }
    });
  }
  window.addEventListener('scroll',queue,{passive:true,signal});
  window.addEventListener('resize',queue,{signal});
  desktop.addEventListener('change',queue,{signal});
  signal.addEventListener('abort',()=>{
    cancelAnimationFrame(frame);
    motion?.destroy();
  },{once:true});
  queue();
}

function bindPathwayPhoto(panel) {
  const photo=panel.querySelector('.exp-pathway-photo img');
  if (!photo) return;
  const fallback=()=>{
    photo.hidden=true;
    panel.querySelector('[data-pathway-photo-fallback]').hidden=false;
  };
  photo.addEventListener('error',fallback,{once:true});
  if (photo.complete&&!photo.naturalWidth) fallback();
}

function bindSelection(root) {
  const panels = {
    measurement: [measurementPanel, measurementSteps.map(row=>row[0])],
    buyers: [index => `<div class="exp-panel-copy"><h3>${buyerRoles[index][0]}</h3><p>${buyerRoles[index][1]}</p></div>`,buyerRoles.map(row=>row[0])],
  };
  const [render, labels] = panels[root.dataset.expControl];
  const param = {measurement:'step',buyers:'role'}[root.dataset.expControl];
  const buttons = [...root.querySelectorAll('[data-choice]')];
  const panel = root.querySelector('[data-exp-panel]');
  const select = (index,writeUrl=false) => {
    buttons.forEach(item=>item.setAttribute('aria-pressed',String(Number(item.dataset.choice)===index)));
    panel.innerHTML = render(index);
    root.querySelector('[data-exp-status]').textContent = labels[index];
    if (writeUrl) {
      const url=new URL(location.href);
      url.searchParams.set(param,choiceKey(labels[index]));
      if (url.href!==location.href) history.pushState(history.state,'',url);
    }
    const board = root.querySelector('.exp-buyer-board');
    if (board) board.dataset.active = String(index);
  };
  if (param) {
    const requested = new URLSearchParams(location.search).get(param);
    const index=labels.findIndex(label=>choiceKey(label)===requested);
    if (index >= 0) select(index);
  }
  for (const button of buttons) button.addEventListener('click',()=>select(Number(button.dataset.choice),true));
}

function bindJourney(root, states) {
  let step = 0;
  const draft = { asset:'cbg',stage:'planned',state:'',district:'',capacity:'',telemetry:'unknown' };
  const screen = root.querySelector('[data-demo-screen]');
  const title = root.querySelector('[data-demo-title]');
  const back = root.querySelector('[data-demo-back]');
  const next = root.querySelector('[data-demo-next]');
  const safe = value => String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const option = (value, selected) => `<option${value === selected ? ' selected' : ''}>${safe(value)}</option>`;
  const demoSelect=(name,label,options)=>`<label>${label}<select name="${name}">${options.map(([key,title])=>`<option value="${safe(key)}"${draft[name]===key?' selected':''}>${safe(title)}</option>`).join('')}</select></label>`;
  const render = focus => {
    const [label,copy] = landownerSteps[step];
    title.textContent = label;
    root.querySelector('[data-demo-copy]').textContent = copy;
    root.querySelector('[data-demo-progress]').textContent = t('Preview · {step} / 07',{step:number(step)});
    root.querySelectorAll('.exp-preview-steps li').forEach((item,i)=>{
      if (i===step) item.setAttribute('aria-current','step'); else item.removeAttribute('aria-current');
    });
    const screens = [
      () => demoSelect('asset','Sample asset',assetTypes)+demoSelect('stage','Operating stage',operatingStages),
      () => `<label>${htmlText("State or union territory")}<select name="state"><option value="">${htmlText("Choose a state")}</option>${states.map(value=>option(value,draft.state)).join('')}</select></label>
        <label>${htmlText("Sample district")}<input name="district" value="${safe(draft.district)}" maxlength="100"></label>`,
      () => `<label>${htmlText("Sample capacity")}<input name="capacity" value="${safe(draft.capacity)}" maxlength="100"></label>`+demoSelect('telemetry','Sample measurement records',telemetryOptions),
      () => `<p>${htmlText(({priority:'Priority screening for a fast-track group.',review:'Review prior consideration and additionality.',screen:'Review methodology fit and grouped scale.'})[preliminaryFit(draft.asset,draft.stage)])} ${htmlText('An independent review is still needed.')}</p>`,
      () => `<p>${htmlText("In the assessment, choose an applicant role and a goal such as joining a group or planning an OEM / EPC partnership.")}</p>`,
      () => `<p>${htmlText("In the assessment, provide your name, number and email, and decide whether to consent to a response.")}</p>`,
      () => `<div class="exp-preview-summary"><b>${htmlText("Sample review")}</b><p>${safe(assetTypes.find(([key])=>key===draft.asset)?.[1])} · ${[draft.district,draft.state,draft.capacity].filter(Boolean).map(safe).join(' · ')||'Location and capacity to be provided'}</p><p>${htmlText("This demonstration stores no application.")}</p></div>`,
    ];
    screen.innerHTML = screens[step]();
    back.disabled = step===0;
    next.textContent = step===landownerSteps.length-1 ? 'Restart preview' : 'Continue →';
    if (focus) title.focus({preventScroll:true});
  };
  screen.addEventListener('input',event=>{
    const input = event.target;
    if (input.name in draft) draft[input.name] = input.value;
  });
  back.addEventListener('click',()=>{ step=Math.max(0,step-1); render(true); });
  next.addEventListener('click',()=>{ step=(step+1)%landownerSteps.length; render(true); });
  render(false);
}

export function bindExperience(root, states, signal) {
  const image=root.querySelector('[data-hero-image]');
  if (image) {
    const fallback=()=>{
      image.closest('figure').classList.add('exp-photo-unavailable');
      image.closest('figure').querySelector('.exp-photo-fallback').hidden=false;
    };
    image.addEventListener('error',fallback,{signal});
    if (image.complete&&!image.naturalWidth) fallback();
  }
  root.querySelectorAll('[data-scroll-story]').forEach(element=>bindStory(element,signal));
  const pathway = root.querySelector('[data-pathway-detail]');
  if (pathway) bindPathwayPhoto(pathway);
  root.querySelectorAll('[data-exp-control]').forEach(bindSelection);
  root.querySelectorAll('[data-india-map]').forEach(bindIndiaMap);
  root.querySelectorAll('[data-journey]').forEach(element=>bindJourney(element,states));
  if (typeof IntersectionObserver === 'undefined') return;
  root.classList.add('exp-observing');
  const observer = new IntersectionObserver(entries=>{
    for (const { target, isIntersecting } of entries) target.classList.toggle('exp-in-view',isIntersecting);
  },{rootMargin:'12% 0px'});
  root.querySelectorAll('.exp-panel,[data-scroll-story],.exp-hero').forEach(element=>observer.observe(element));
  signal.addEventListener('abort',()=>observer.disconnect(),{once:true});
}
