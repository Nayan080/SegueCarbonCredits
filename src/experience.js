import { businessStages, lifecycle, explorerChoices, measurementSteps, buyerRoles, landownerSteps } from './experience-data.js';
import { scene, heroOverlay, ecosystemLines } from './experience-visuals.js';
import { IndiaOpportunityMap, bindIndiaMap } from './india-explorer.js';
import { BEE_METHODS_URL, pathwayIntelligence } from './project-data.js';
import { socialImageAlt } from './page-meta.js';
import { eligibilityRules, fastTrack, GOLD_BIOCHAR_URL, oemTrack, programmeDisclaimer, PURO_BIOCHAR_URL, PURO_ERW_URL, revenueModel, verifiedSource, VERRA_BIOCHAR_URL } from './market.js';
import { assetTypes, operatingStages, preliminaryFit, telemetryOptions } from './intake.js';

const fieldPhoto = '/public/kerala-fields.webp';
const number = i => String(i + 1).padStart(2, '0');
const action = (href, label, secondary = false) =>
  `<a class="exp-action${secondary ? ' exp-action-secondary' : ''}" href="${href}" data-link>${label}<span aria-hidden="true">↗</span></a>`;
const heading = (label, title, copy = '') => `<div class="exp-section-heading">
  <span class="exp-kicker">${label}</span><h2>${title}</h2>${copy ? `<p>${copy}</p>` : ''}</div>`;
const choices = (rows, groupLabel, label = row => row[0]) => `<div class="exp-choices" role="group" aria-label="${groupLabel}">
  ${rows.map((row,i) => `<button type="button" data-choice="${i}" aria-pressed="${i === 0}">${label(row,i)}</button>`).join('')}</div>`;
const choiceKey = label => label.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,'');

export function CinematicHero(locale = 'en') {
  const hindi=locale==='hi';
  return `<section class="exp-hero">
    <div class="exp-hero-copy"><span class="exp-kicker">${hindi?'भारत में कार्बन परियोजनाएँ':'Carbon projects in India'}</span>
      <h1>${hindi?'डिजिटल MRV और <em>समूह कार्बन परियोजनाएँ</em>':'Digital MRV and <em>grouped carbon projects</em>'}</h1>
      <p>${hindi?'SegueCarbonCredits छोटे और मध्यम भारतीय CBG संयंत्रों, बायोमास बॉयलरों, बायोचार भट्ठियों और व्यावसायिक EV बेड़ों को समूह में जाँचता है। पद्धति के अनुसार मीटर, IoT और उपग्रह रिकॉर्ड उपयोग किए जा सकते हैं।':'SegueCarbonCredits is a Digital MRV (dMRV) and grouped-project aggregation platform for small and mid-sized Indian CBG and biogas plants, biomass boilers, biochar kilns and commercial EV fleets. Group similar assets and plan to collect IoT, meter and satellite evidence where the methodology permits.'}</p>
      <p class="market-hero-note">${hindi?'समूह में सत्यापन की लागत साझा हो सकती है। अकेले ऑडिट के लिए ₹25–₹80 लाख केवल योजना का अनुमान है।':'Grouped projects can share verification costs. The ₹25L–₹80L standalone audit range is a planning estimate.'}</p>
      <div class="exp-actions">${action('/assessment',hindi?'शुरुआती आकलन शुरू करें':'Start a preliminary assessment')}${action('/process',hindi?'प्रक्रिया देखें':'See how it works',true)}</div>
    </div>
    <figure class="exp-hero-scene">
      <img data-hero-image src="${fieldPhoto}" srcset="/public/kerala-fields-small.webp 860w, ${fieldPhoto} 1600w"
        sizes="(max-width: 650px) 100vw, 52vw" alt="${hindi?'केरल के ओट्टापालम में धान के खेतों का हवाई दृश्य':socialImageAlt}" width="1600" height="899" fetchpriority="high">
      <div class="exp-hero-grid" aria-hidden="true"></div>
      ${heroOverlay()}
      <span class="exp-hero-data exp-hero-boundary-label"><i></i> ${hindi?'खेत की सीमा':'Field boundary'}</span>
      <span class="exp-hero-data exp-hero-sample-label"><i></i> ${hindi?'निगरानी बिंदु':'Monitoring points'}</span>
      <figcaption><span>${hindi?'ओट्टापालम · केरल':'Ottappalam · Kerala'}</span><span>${hindi?'उदाहरण के लिए':'Illustrative field overlay'}</span></figcaption>
      <p class="exp-photo-fallback" hidden>${hindi?'खेत की तस्वीर उपलब्ध नहीं है।':'Field photograph unavailable.'}</p>
    </figure>
  </section>`;
}

const businessVisual = ([role, title, text, kind, ...tags], index) => `
  <div class="exp-story-copy"><span class="exp-kicker">${number(index)} / 07 · ${role}</span>
    <h3>${title}</h3><p>${text}</p><ul class="exp-tags">${tags.map(tag=>`<li>${tag}</li>`).join('')}</ul></div>
  ${scene(kind)}`;

export function ScrollStorySection(id, contents) {
  return `<section class="exp-story exp-dark" id="${id}" data-scroll-story>
    <div class="exp-wrap exp-story-inner">${contents}</div>
  </section>`;
}

export function AnimatedProcessDiagram() {
  return ScrollStorySection('how-segue-works', `
      ${heading('The business model','How SegueCarbonCredits Turns <em>Potential Into Opportunity</em>')}
      <div class="exp-story-desktop">
        <div class="exp-story-rail">
          <div data-story-motion></div>
          <svg viewBox="0 0 600 4" preserveAspectRatio="none" aria-hidden="true"><path d="M0 2h600"/><path class="exp-rail-progress" pathLength="1" d="M0 2h600"/></svg>
          ${choices(businessStages,'Business model stages',(row,i)=>`<span>${number(i)}</span>${row[0]}`)}
        </div>
        <div class="exp-story-panel" data-story-panel>${businessVisual(businessStages[0],0)}</div>
      </div>
      <div class="exp-story-mobile">
        ${businessStages.map((stage,i)=>`<details name="segue-business-story"${i===0?' open':''}>
          <summary><span>${number(i)}</span>${stage[0]}</summary>
          <div class="exp-story-panel">${businessVisual(stage,i)}</div>
        </details>`).join('')}
      </div>
      <span class="exp-sr" role="status" data-story-status></span>
  `);
}

function projectPanel(projects, index) {
  const {id,title,resource,image,alt,anchor} = explorerChoices[index];
  const [, , description, risks, docs] = projects.find(project => project[0] === id);
  const intel = pathwayIntelligence[id];
  const priority=fastTrack.find(item=>item.id===id);
  const explanation = title === 'Afforestation' ? 'Explore establishing trees on suitable land with limited tree cover, under the applicable method.'
    : title === 'Reforestation' ? 'Explore re-establishing tree cover on eligible land with a documented history of tree loss.'
    : priority?.detail || description;
  const methodLinks=id==='11'?`${verifiedSource(PURO_BIOCHAR_URL,'Puro biochar')} · ${verifiedSource(VERRA_BIOCHAR_URL,'Verra biochar')} · ${verifiedSource(GOLD_BIOCHAR_URL,'Gold Standard PARC')}`
    : id==='12'?verifiedSource(PURO_ERW_URL,'Puro enhanced rock weathering')
    : verifiedSource(BEE_METHODS_URL,'Browse BEE’s methodology catalogue');
  return `<figure class="exp-pathway-photo" id="${anchor}">
      <img src="/public/pathways/${image}.jpg" width="960" height="640" decoding="async" alt="${alt}">
      <p data-pathway-photo-fallback hidden>Image unavailable. ${alt}.</p>
      <figcaption>Illustrative image</figcaption>
    </figure><div class="exp-panel-copy"><h3>${priority?.title||title}</h3><p>${explanation}</p>
    <dl class="exp-detail-list"><div><dt>Indian application</dt><dd>${intel.india}</dd></div><div><dt>Resource</dt><dd>${resource}</dd></div>
    <div><dt>Eligibility to review</dt><dd>${risks}</dd></div><div><dt>Documents to gather</dt><dd>${docs}</dd></div></dl>
    <details class="audit-method-detail"><summary>Methodology, monitoring and risks</summary>
      <ul>${intel.methodology.map(method=>`<li><b>${method.code}</b> · ${method.name}<p>${method.scope}</p></li>`).join('')}</ul>
      <dl class="exp-detail-list">${[['Eligibility',intel.eligibility],['Baseline',intel.baseline],['Additionality',intel.additionality],['Monitoring',intel.monitoring],['Independent review',intel.verification],['Technical evidence',intel.technical],['Duration',intel.duration],['Co-benefits',intel.coBenefits],['Risk factors',intel.risks]].map(([label, text])=>`<div><dt>${label}</dt><dd>${text}</dd></div>`).join('')}</dl>
      ${methodLinks}
    </details>
    ${action('/assessment','Share your project details')}</div>`;
}

export function ProjectExplorer(projects) {
  const requested = typeof location === 'undefined' ? '' : location.hash.slice(1);
  const selectedIndex=explorerChoices.findIndex(({anchor})=>anchor===requested);
  const selected = selectedIndex===-1?explorerChoices.findIndex(({id})=>id===fastTrack[0].id):selectedIndex;
  const choice=(index,label)=>`<button type="button" data-choice="${index}" aria-pressed="${index===selected}">${label}</button>`;
  return `<section class="exp-wrap exp-section" id="project-explorer" data-exp-control="projects">
    <header class="audit-page-intro"><h1>Explore project <em>pathways.</em></h1><p>Choose an activity to see relevant resources, documents and requirements. Eligibility depends on the applicable methodology and technical review.</p></header>
    ${eligibilityRules()}
    <div class="exp-explorer market-explorer">
      <div class="market-choice-groups">
        <section aria-labelledby="priority-pathways"><h2 id="priority-pathways">Fast-Track Green Assets</h2>
          <p>${fastTrackTarget}</p>
          <div class="exp-choices market-priority-choices" role="group" aria-label="Fast-track pathways">${fastTrack.map(item=>`
            <div>${choice(explorerChoices.findIndex(({id})=>id===item.id),item.title)}<small>${item.method}</small></div>`).join('')}</div>
        </section>
        <section aria-labelledby="other-pathways"><h2 id="other-pathways">All Other Pathways (Longer Horizon / Specialized)</h2>
          <p>Longer-horizon or specialized projects. Eligibility depends on the applicable programme and methodology.</p>
          <div class="exp-choices" role="group" aria-label="Longer-horizon or specialized pathways">${explorerChoices.map(({id,title},index)=>fastTrack.some(item=>item.id===id)?'':choice(index,title)).join('')}</div>
        </section>
      </div>
      <div class="exp-project-panel exp-panel" data-exp-panel>${projectPanel(projects,selected)}</div>
    </div><p class="exp-sr" role="status" data-exp-status></p>
  </section>`;
}

export function CarbonLifecycle() {
  return `<section class="exp-wrap exp-section audit-stage-guide" id="carbon-lifecycle">
    ${heading('Project reference','What each stage <em>requires</em>','Open a stage for its people, records and decisions. Timelines and requirements vary by programme and methodology.')}
    <ol>${lifecycle.map(([title,,what,who,docs,challenge,next])=>`<li><details name="stage-guide"><summary>${title}</summary><p>${what}</p>
      <dl class="exp-detail-list">${[['Who is involved',who],['Records to prepare',docs],['Potential challenge',challenge],['Next step',next]].map(([label,text])=>`<div><dt>${label}</dt><dd>${text}</dd></div>`).join('')}</dl></details></li>`).join('')}</ol>
  </section>`;
}

function measurementPanel(index) {
  const [title,kind,copy] = measurementSteps[index];
  return `${scene(kind)}<div class="exp-panel-copy"><h3>${title}</h3><p>${copy}</p></div>`;
}

export function CarbonMeasurementVisual() {
  return `<section class="exp-band exp-dark"><div class="exp-wrap exp-section" id="carbon-measurement" data-exp-control="measurement">
    ${heading('Measurement, reporting & verification','Every Carbon Project Needs More Than a Promise. <em>It Needs Measurement.</em>')}
    ${choices(measurementSteps,'Measurement steps')}
    <div class="exp-measure-panel exp-panel" data-exp-panel>${measurementPanel(0)}</div>
    <p class="exp-sr" role="status" data-exp-status></p>
  </div></section>`;
}

export function LandownerJourney() {
  return `<section class="exp-band exp-soft"><div class="exp-wrap exp-section" id="landowner-journey" data-journey>
    ${heading('Practice walkthrough','Try the assessment <em>without sending anything.</em>','Use sample details to see the steps before starting your enquiry.')}
    <div class="exp-preview-grid"><ol class="exp-preview-steps">${landownerSteps.map(([title],i)=>`<li${i===0?' aria-current="step"':''}><span>${number(i)}</span>${title}</li>`).join('')}</ol>
    <div class="exp-preview">
      <span class="exp-kicker" data-demo-progress>Preview · 01 / 07</span>
      <h3 data-demo-title tabindex="-1">${landownerSteps[0][0]}</h3><p data-demo-copy>${landownerSteps[0][1]}</p>
      <div data-demo-screen></div>
      <div class="exp-preview-actions"><button type="button" data-demo-back disabled>Back</button><button type="button" data-demo-next>Continue <span aria-hidden="true">→</span></button></div>
    </div></div>
    <div class="exp-section-actions">${action('/assessment','Check Your Carbon Potential')}</div>
  </div></section>`;
}

export function BuyerEcosystem() {
  const roles = buyerRoles.map(([title],i)=>`<button type="button" data-choice="${i}" aria-pressed="${i===0}">${title}</button>`).join('');
  return `<section class="exp-band exp-dark"><div class="exp-wrap exp-section" id="buyer-ecosystem" data-exp-control="buyers">
    ${heading('Buyer ecosystem','Who reviews a <em>carbon project?</em>','Select a participant to see their role. Segue prepares grouped-project evidence. Independent bodies assess it, and domestic CCC trades follow CERC rules.')}
    <div class="exp-buyer-grid"><div class="exp-buyer-board" data-active="0">
      ${ecosystemLines()}<div class="exp-buyer-hub"><b>S</b><span>SegueCarbonCredits</span></div><div class="exp-buyer-roles" role="group" aria-label="Ecosystem roles">${roles}</div>
    </div><div class="exp-panel exp-buyer-panel" data-exp-panel><div class="exp-panel-copy"><h3>${buyerRoles[0][0]}</h3><p>${buyerRoles[0][1]}</p></div></div></div>
    <div class="exp-section-actions">${action('/buyers#buyer-inquiry-form','Discuss a buyer enquiry')}</div>
    <p class="exp-sr" role="status" data-exp-status></p>
  </div></section>`;
}

const fastTrackTarget = '6–12 month issuance target for qualifying, audit-ready projects. Monitoring, verification and programme approval can take longer.';

function fastTrackHighlights(hindi) {
  const translations=[
    ['बायोगैस / कंप्रेस्ड बायोगैस (CBG)','पद्धति के अनुसार गैस मीटर से मीथेन कैप्चर और उत्पादन दर्ज करें।'],
    ['औद्योगिक बायोमास बॉयलर और ईंधन बदलाव','पात्र बदलाव के लिए ईंधन और ऊर्जा मीटर के रिकॉर्ड रखें।'],
    ['बायोचार (कृषि अवशेष / पराली)','अवशेष का स्रोत, उत्पादन रिकॉर्ड और टिकाऊ अंतिम उपयोग दर्ज करें।'],
  ];
  return `<section class="exp-wrap exp-section audit-home-entry market-fast-track">
    <h2>${hindi?'त्वरित जाँच के लिए प्राथमिक परिसंपत्तियाँ':'Fast-Track Green Assets'}</h2>
    <p>${hindi?'तैयार और पात्र परियोजनाओं के लिए क्रेडिट जारी होने का लक्ष्य 6–12 महीने है। सत्यापन और मंज़ूरी में अधिक समय लग सकता है।':fastTrackTarget}</p>
    <div class="audit-audiences">${fastTrack.map((item,i)=>`<article>
      <h3>${hindi?translations[i][0]:item.title}</h3><strong>${item.method}</strong><p>${hindi?translations[i][1]:item.detail}</p>
      ${action(`/opportunities#${item.id}`,hindi?'पद्धति और आवश्यकताएँ':'Review requirements')}
    </article>`).join('')}</div>
  </section>`;
}

export function ExperienceHome(locale = 'en', calculator = '') {
  if (locale==='hi') return `<main class="exp-home">${CinematicHero('hi')}
    <section class="exp-wrap exp-section audit-home-entry"><div class="exp-section-heading"><h2>कहाँ से शुरू करें?</h2></div>
      <div class="audit-audiences">
        <article><h3>ज़मीन या संसाधन मालिक</h3><p>खेत, जंगल और अन्य संसाधनों के लिए संभावित गतिविधियाँ समझें।</p>${action('/opportunities','परियोजना के विकल्प')}</article>
        <article><h3>परियोजना विकासकर्ता</h3><p>तकनीकी अध्ययन, दस्तावेज़ और समन्वय की भूमिका समझें।</p>${action('/services','हमारी सेवाएँ')}</article>
        <article><h3>संभावित खरीदार</h3><p>जानें कि खरीदार किन दस्तावेज़ों और मानदंडों को देखते हैं।</p>${action('/buyers','खरीदारों के लिए')}</article>
      </div>
    </section>${fastTrackHighlights(true)}${calculator}</main>`;
  return `<main class="exp-home">${CinematicHero()}
    ${fastTrackHighlights(false)}
    <section class="exp-wrap exp-section audit-home-entry">
      <div class="exp-section-heading"><h2>Where are you <em>starting from?</em></h2></div>
      <div class="audit-audiences">
        <article><h3>I own or manage a resource</h3><p>Compare possible activities for farms, forests, coastal land, and waste or energy assets.</p>${action('/opportunities','Explore project categories')}</article>
        <article><h3>I install equipment</h3><p>Explore the OEM / EPC Partner Track and plan carbon screening and metering before commissioning.</p>${action('/services','Explore the partner track')}</article>
        <article><h3>I’m exploring credits to buy</h3><p>Understand what buyers review and share your requirements privately.</p>${action('/buyers','Explore buyer engagement')}</article>
      </div>
    </section>
    ${calculator}<section class="audit-trust"><div class="exp-wrap exp-section audit-trust-grid">
      <div class="exp-section-heading"><h2>Evidence comes <em>before estimates.</em></h2><p>Land area alone can’t tell you how many credits a project might generate. The project needs an applicable method, defensible records and independent review.</p></div>
      <div class="audit-reference-links">
        <a data-link href="/learn">Learn what a carbon credit represents <span aria-hidden="true">↗</span></a>
        <a data-link href="/locations">Explore opportunities by state <span aria-hidden="true">↗</span></a>
        <a data-link href="/measurement">See how outcomes are measured <span aria-hidden="true">↗</span></a>
        <a data-link href="/calculator">Calculate a scenario with your own assumptions <span aria-hidden="true">↗</span></a>
      </div>
    </div></section>
  </main>`;
}

export function AboutExperience() {
  return `<main class="exp-route"><section class="exp-wrap exp-section audit-about">
    <span class="exp-kicker">About SegueCarbonCredits</span><h1>Grouped carbon projects <em>built for India</em></h1>
    <p class="audit-lead">We bring smaller assets together under applicable methodologies and organise digital measurement, reporting and verification (dMRV) records for independent review.</p>
    <div class="audit-editorial"><div><h2>What we group</h2><p>We screen CBG and biogas plants, industrial biomass boilers, biochar kilns, commercial EV fleets and other assets. Each group needs compatible activities, documented rights and a monitoring plan.</p></div>
    <div><h2>Zero-upfront revenue-share aggregation</h2><p>${revenueModel}</p></div>
    <div><h2>OEM / EPC Partner Track</h2><p>${oemTrack}</p></div>
    <div><h2>Who verifies and issues credits</h2><p>Independent bodies validate designs and verify results. The applicable programme decides registration and issuance. ${programmeDisclaimer}</p></div></div>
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

function bindSelection(root, projects) {
  const panels = {
    projects: [index => projectPanel(projects,index), explorerChoices.map(({id,title})=>fastTrack.find(item=>item.id===id)?.title||title)],
    measurement: [measurementPanel, measurementSteps.map(row=>row[0])],
    buyers: [index => `<div class="exp-panel-copy"><h3>${buyerRoles[index][0]}</h3><p>${buyerRoles[index][1]}</p></div>`,buyerRoles.map(row=>row[0])],
  };
  const [render, labels] = panels[root.dataset.expControl];
  const param = {measurement:'step',buyers:'role'}[root.dataset.expControl];
  const buttons = [...root.querySelectorAll('[data-choice]')];
  const panel = root.querySelector('[data-exp-panel]');
  bindPathwayPhoto(panel);
  const select = (index,writeUrl=false) => {
    buttons.forEach(item=>item.setAttribute('aria-pressed',String(Number(item.dataset.choice)===index)));
    panel.innerHTML = render(index);
    bindPathwayPhoto(panel);
    root.querySelector('[data-exp-status]').textContent = labels[index];
    if (writeUrl) {
      const url=new URL(location.href);
      if (param) url.searchParams.set(param,choiceKey(labels[index]));
      else url.hash=explorerChoices[index].anchor;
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
    root.querySelector('[data-demo-progress]').textContent = `Preview · ${number(step)} / 07`;
    root.querySelectorAll('.exp-preview-steps li').forEach((item,i)=>{
      if (i===step) item.setAttribute('aria-current','step'); else item.removeAttribute('aria-current');
    });
    const screens = [
      () => demoSelect('asset','Sample asset',assetTypes)+demoSelect('stage','Operating stage',operatingStages),
      () => `<label>State or union territory<select name="state"><option value="">Choose a state</option>${states.map(value=>option(value,draft.state)).join('')}</select></label>
        <label>Sample district<input name="district" value="${safe(draft.district)}" maxlength="100"></label>`,
      () => `<label>Sample capacity<input name="capacity" value="${safe(draft.capacity)}" maxlength="100"></label>`+demoSelect('telemetry','Sample measurement records',telemetryOptions),
      () => `<p>${({priority:'Priority screening for a fast-track group.',review:'Review prior consideration and additionality.',screen:'Review methodology fit and grouped scale.'})[preliminaryFit(draft.asset,draft.stage)]} An independent review is still needed.</p>`,
      () => '<p>In the assessment, choose an applicant role and a goal such as joining a group or planning an OEM / EPC partnership.</p>',
      () => '<p>In the assessment, provide your name, number and email, and decide whether to consent to a response.</p>',
      () => `<div class="exp-preview-summary"><b>Sample review</b><p>${safe(assetTypes.find(([key])=>key===draft.asset)?.[1])} · ${[draft.district,draft.state,draft.capacity].filter(Boolean).map(safe).join(' · ')||'Location and capacity to be provided'}</p><p>This demonstration stores no application.</p></div>`,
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

export function bindExperience(root, projects, states, signal) {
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
  root.querySelectorAll('[data-exp-control]').forEach(element=>bindSelection(element,projects));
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
