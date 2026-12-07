import { businessStages, lifecycle, explorerChoices, measurementSteps, buyerRoles, landownerSteps } from './experience-data.js';
import { scene, heroOverlay, ecosystemLines } from './experience-visuals.js';
import { IndiaOpportunityMap, bindIndiaMap } from './india-explorer.js';
import { pathwayIntelligence } from './project-data.js';
import { scenario } from './scenario.js';

const fieldPhoto = '/public/kerala-fields.webp';
const cash = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 });
const number = i => String(i + 1).padStart(2, '0');
const action = (href, label, secondary = false) =>
  `<a class="exp-action${secondary ? ' exp-action-secondary' : ''}" href="${href}" data-link>${label}<span aria-hidden="true">↗</span></a>`;
const heading = (label, title, copy = '') => `<div class="exp-section-heading">
  <span class="exp-kicker">${label}</span><h2>${title}</h2>${copy ? `<p>${copy}</p>` : ''}</div>`;
const choices = (rows, groupLabel, label = row => row[0]) => `<div class="exp-choices" role="group" aria-label="${groupLabel}">
  ${rows.map((row,i) => `<button type="button" data-choice="${i}" aria-pressed="${i === 0}">${label(row,i)}</button>`).join('')}</div>`;

export function CinematicHero() {
  return `<section class="exp-hero">
    <div class="exp-hero-copy"><span class="exp-kicker">Carbon projects in India</span>
      <h1>Your Land Can Be Part of <em>India’s Carbon Future.</em></h1>
      <p>We help Indian landowners and resource owners explore carbon credit opportunities, navigate project development, and connect with potential buyers.</p>
      <div class="exp-actions">${action('/assessment','Explore Your Carbon Potential')}${action('/#how-segue-works','Discover How It Works',true)}</div>
    </div>
    <figure class="exp-hero-scene">
      <img src="${fieldPhoto}" srcset="/public/kerala-fields-small.webp 860w, ${fieldPhoto} 1600w"
        sizes="(max-width: 650px) 100vw, 52vw" alt="Aerial view of cultivated rice fields in Ottappalam, Kerala" width="1600" height="1200" fetchpriority="high">
      <div class="exp-hero-grid" aria-hidden="true"></div>
      ${heroOverlay()}
      <span class="exp-hero-data exp-hero-boundary-label"><i></i> Field boundary</span>
      <span class="exp-hero-data exp-hero-sample-label"><i></i> Monitoring points</span>
      <figcaption><span>Ottappalam · Kerala</span><span>Illustrative field overlay</span></figcaption>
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
  const [id, title, kind, resource] = explorerChoices[index];
  const [, , description, risks, docs] = projects.find(project => project[0] === id);
  const intel = pathwayIntelligence[id];
  const explanation = title === 'Afforestation' ? 'Explore establishing trees on suitable land with limited tree cover, under the applicable method.'
    : title === 'Reforestation' ? 'Explore re-establishing tree cover on eligible land with a documented history of tree loss.'
    : description;
  return `${scene(kind)}<div class="exp-panel-copy"><h3>${title}</h3><p>${explanation}</p>
    <dl class="exp-detail-list"><div><dt>Indian application</dt><dd>${intel.india}</dd></div><div><dt>Resource</dt><dd>${resource}</dd></div>
    <div><dt>Eligibility to review</dt><dd>${risks}</dd></div><div><dt>Documents to gather</dt><dd>${docs}</dd></div></dl>
    <a class="exp-text-link" href="/opportunities#${id}">Open pathway details <span aria-hidden="true">↗</span></a></div>`;
}

export function ProjectExplorer(projects) {
  return `<section class="exp-wrap exp-section" id="project-explorer" data-exp-control="projects">
    ${heading('Project explorer','What could your <em>resource become?</em>','Explore how different activities work and what you would need to document before a technical review.')}
    <div class="exp-explorer">
      ${choices(explorerChoices,'Project categories',row=>row[1])}
      <div class="exp-project-panel exp-panel" data-exp-panel>${projectPanel(projects,0)}</div>
    </div><p class="exp-sr" role="status" data-exp-status></p>
  </section>`;
}

function lifecyclePanel(index) {
  const [title,kind,what,who,docs,challenge,next] = lifecycle[index];
  return `${scene(kind)}<div class="exp-panel-copy"><span class="exp-kicker">Stage ${number(index)} / 12</span><h3>${title}</h3><p>${what}</p>
    <dl class="exp-detail-list">${[['Who is involved',who],['Documents or records',docs],['Potential challenge',challenge],['What happens next',next]].map(([label,text])=>`<div><dt>${label}</dt><dd>${text}</dd></div>`).join('')}</dl></div>`;
}

export function CarbonLifecycle() {
  return `<section class="exp-band exp-soft"><div class="exp-wrap exp-section" id="carbon-lifecycle" data-exp-control="lifecycle">
    ${heading('The project lifecycle','From Project Idea <em>to Carbon Credits</em>')}
    <div class="exp-lifecycle">
      ${choices(lifecycle,'Lifecycle stages',(row,i)=>`<span>${number(i)}</span>${row[0]}`)}
      <div class="exp-lifecycle-meter" role="progressbar" aria-label="Selected lifecycle stage" aria-valuemin="1" aria-valuemax="12" aria-valuenow="1"><i></i></div>
      <div class="exp-lifecycle-panel exp-panel" data-exp-panel>${lifecyclePanel(0)}</div>
    </div><p class="exp-sr" role="status" data-exp-status></p>
  </div></section>`;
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

const amountField = (name,label) => `<label>${label}<input type="number" inputmode="decimal" min="0" step="any" name="${name}" placeholder="0"></label>`;
export function FinancialFlowDiagram() {
  return `<section class="exp-wrap exp-section" id="financial-flow" data-financial>
    ${heading('Illustrative scenario','Understand the Financial Side <em>of Carbon Projects.</em>','Use your own hypothetical quantity, price and costs. No credit volume is derived from land area, and prices are user assumptions.')}
    <ol class="exp-financial-flow">${['Landowner','Project development','Monitoring & verification','Credit issuance','Buyer connection','Commercial transaction','Owner proceeds'].map(label=>`<li>${label}</li>`).join('')}</ol>
    <div class="exp-money-grid"><form class="exp-money-form">
      ${amountField('quantity','Hypothetical credits')}${amountField('price','Assumed price per credit (₹)')}
      ${amountField('development','Development costs (₹)')}${amountField('monitoring','Monitoring and verification (₹)')}
      ${amountField('fees','Facilitation or brokerage (₹)')}
    </form><div class="exp-money-result" role="status" aria-live="polite">
      <div><span>Gross value</span><b data-gross>—</b></div>
      <div class="exp-money-bar" aria-hidden="true"><i data-slice="0"></i><i data-slice="1"></i><i data-slice="2"></i><i data-slice="3"></i></div>
      <ul class="exp-money-legend">${['Development','Monitoring and verification','Facilitation','Illustrative net proceeds'].map((label,i)=>`<li><i></i>${label}<b data-cash="${i}">—</b></li>`).join('')}</ul>
      <p data-money-note>Enter a quantity and price. Add estimated costs as applicable.</p>
    </div></div>
  </section>`;
}

const journeyResources = ['Agricultural land','Forest or plantation','Coastal land','Waste or manure','Energy or industrial asset','Other'];

export function LandownerJourney() {
  return `<section class="exp-band exp-soft"><div class="exp-wrap exp-section" id="landowner-journey" data-journey>
    ${heading('Landowner walkthrough','You Don’t Need to Understand Carbon Markets. <em>We’ll Help You Navigate Them.</em>','Try a short demonstration of what the preliminary assessment and later steps ask for.')}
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
    ${heading('Buyer ecosystem','Connecting Climate Projects <em>With the Right Buyers.</em>','Select a participant to see where they fit. Segue facilitates introductions and project discussions. Formal decisions belong to independent bodies and the applicable programme.')}
    <div class="exp-buyer-grid"><div class="exp-buyer-board" data-active="0">
      ${ecosystemLines()}<div class="exp-buyer-hub"><b>S</b><span>SegueCarbonCredits</span></div><div class="exp-buyer-roles" role="group" aria-label="Ecosystem roles">${roles}</div>
    </div><div class="exp-panel exp-buyer-panel" data-exp-panel><div class="exp-panel-copy"><h3>${buyerRoles[0][0]}</h3><p>${buyerRoles[0][1]}</p></div></div></div>
    <div class="exp-section-actions">${action('/buyers#buyer-inquiry-form','Discuss a buyer enquiry')}</div>
    <p class="exp-sr" role="status" data-exp-status></p>
  </div></section>`;
}

export function ExperienceHome(projects) {
  return `<main class="exp-home">${CinematicHero()}${AnimatedProcessDiagram()}${ProjectExplorer(projects)}
    ${CarbonLifecycle()}${IndiaOpportunityMap()}${CarbonMeasurementVisual()}${FinancialFlowDiagram()}
    ${LandownerJourney()}${BuyerEcosystem()}
    <section class="exp-wrap exp-section exp-close"><div><span class="exp-kicker">Start with your resource</span>
    <h2>What’s possible <em>on your land?</em></h2><p>A preliminary assessment starts a conversation about evidence, method fit and next steps.</p></div>
    ${action('/assessment','Explore Your Carbon Potential')}</section></main>`;
}

export function AboutExperience() {
  return `<main class="exp-route"><section class="exp-wrap exp-section exp-about">
    <div><span class="exp-kicker">About SegueCarbonCredits</span><h1>Carbon project guidance <em>built for India.</em></h1>
    <p>SegueCarbonCredits helps landowners and resource owners work out whether an activity merits technical review. We bring people and evidence together, from the first assessment through project development and potential buyer discussions.</p>
    ${action('/contact','Talk to our team')}</div><figure><img src="${fieldPhoto}" alt="Rice fields in Ottappalam, Kerala" width="1600" height="1200"><figcaption>Ottappalam, Kerala · <a href="https://unsplash.com/photos/SX0jeTOlieo">Jeswin Thomas / Unsplash</a></figcaption></figure>
    </section>${AnimatedProcessDiagram()}${BuyerEcosystem()}</main>`;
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

function bindSelection(root, projects) {
  const panels = {
    projects: [index => projectPanel(projects,index), explorerChoices.map(row=>row[1])],
    lifecycle: [lifecyclePanel, lifecycle.map(row=>row[0])],
    measurement: [measurementPanel, measurementSteps.map(row=>row[0])],
    buyers: [index => `<div class="exp-panel-copy"><h3>${buyerRoles[index][0]}</h3><p>${buyerRoles[index][1]}</p></div>`,buyerRoles.map(row=>row[0])],
  };
  const [render, labels] = panels[root.dataset.expControl];
  const buttons = [...root.querySelectorAll('[data-choice]')];
  for (const [index,button] of buttons.entries()) button.addEventListener('click',()=>{
    buttons.forEach((item,i)=>item.setAttribute('aria-pressed',String(i===index)));
    root.querySelector('[data-exp-panel]').innerHTML = render(index);
    root.querySelector('[data-exp-status]').textContent = labels[index];
    const meter = root.querySelector('.exp-lifecycle-meter');
    if (meter) {
      meter.style.setProperty('--progress', String((index+1)/buttons.length));
      meter.setAttribute('aria-valuenow',String(index+1));
    }
    const board = root.querySelector('.exp-buyer-board');
    if (board) board.dataset.active = String(index);
  });
}

function bindFinance(root) {
  const form = root.querySelector('form');
  const gross = root.querySelector('[data-gross]');
  const note = root.querySelector('[data-money-note]');
  const outputs = [...root.querySelectorAll('[data-cash]')];
  const slices = [...root.querySelectorAll('[data-slice]')];
  const read = name => form.elements.namedItem(name).value;
  const update = () => {
    const costs = ['development','monitoring','fees'].map(name=>Number(read(name)));
    const amount = form.checkValidity() && scenario(read('quantity'),read('price'),costs.reduce((a,b)=>a+b,0));
    const ready = amount && Number.isFinite(amount.gross) && Number.isFinite(amount.net);
    const values = ready ? [...costs,amount.net] : [];
    const scale = ready ? Math.max(amount.gross,amount.estimatedCosts,1) : 1;
    gross.textContent = ready ? cash.format(amount.gross) : '—';
    outputs.forEach((output,i)=>{ output.textContent = ready ? cash.format(values[i]) : '—'; });
    slices.forEach((slice,i)=>{ slice.style.flexBasis = ready ? `${Math.max(0,values[i])/scale*100}%` : '0%'; });
    note.textContent = !ready ? 'Enter a non-negative quantity and price. Add estimated costs as applicable.'
      : amount.net < 0 ? 'Assumed costs exceed gross value in this scenario.'
      : 'Net proceeds equal gross value less the costs you entered. Actual terms and outcomes vary.';
  };
  form.addEventListener('submit',event=>event.preventDefault());
  form.addEventListener('input',update);
}

function bindJourney(root, states) {
  let step = 0;
  const draft = { resource:journeyResources[0], state:'', district:'', area:'' };
  const screen = root.querySelector('[data-demo-screen]');
  const title = root.querySelector('[data-demo-title]');
  const back = root.querySelector('[data-demo-back]');
  const next = root.querySelector('[data-demo-next]');
  const safe = value => String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const option = (value, selected) => `<option${value === selected ? ' selected' : ''}>${safe(value)}</option>`;
  const render = focus => {
    const [label,copy] = landownerSteps[step];
    title.textContent = label;
    root.querySelector('[data-demo-copy]').textContent = copy;
    root.querySelector('[data-demo-progress]').textContent = `Preview · ${number(step)} / 07`;
    root.querySelectorAll('.exp-preview-steps li').forEach((item,i)=>{
      if (i===step) item.setAttribute('aria-current','step'); else item.removeAttribute('aria-current');
    });
    const screens = [
      () => `<label>Resource<select name="resource">${journeyResources.map(value=>option(value,draft.resource)).join('')}</select></label>`,
      () => `<label>State or union territory<select name="state"><option value="">Choose a state</option>${states.map(value=>option(value,draft.state)).join('')}</select></label>
        <label>Sample district<input name="district" value="${safe(draft.district)}" maxlength="100"></label><label>Sample area (acres)<input type="number" min="0" step="any" name="area" value="${safe(draft.area)}"></label>`,
      () => `<div class="exp-preview-summary"><b>${safe(draft.resource)}</b><p>${[draft.district,draft.state].filter(Boolean).map(safe).join(', ') || 'Location to be provided'}${draft.area ? ` · ${safe(draft.area)} acres` : ''}</p><p>Gather rights or authorization, activity history and resource boundaries.</p></div>`,
      () => `<a class="exp-text-link" href="/opportunities">Compare pathway requirements ↗</a>`,
      () => `<p>For the real enquiry, have your preferred contact details and relevant project information ready.</p>`,
      () => `<p>Technical review may require site visits, baseline records, partner coordination and a monitoring plan.</p>`,
      () => `<div class="exp-preview-summary"><b>Sample workspace</b><p>Preliminary assessment → Information requested → Technical review</p><p>This demonstration stores no application.</p></div>`,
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
  root.querySelectorAll('[data-scroll-story]').forEach(element=>bindStory(element,signal));
  root.querySelectorAll('[data-exp-control]').forEach(element=>bindSelection(element,projects));
  root.querySelectorAll('[data-india-map]').forEach(bindIndiaMap);
  root.querySelectorAll('[data-financial]').forEach(bindFinance);
  root.querySelectorAll('[data-journey]').forEach(element=>bindJourney(element,states));
  if (typeof IntersectionObserver === 'undefined') return;
  root.classList.add('exp-observing');
  const observer = new IntersectionObserver(entries=>{
    for (const { target, isIntersecting } of entries) target.classList.toggle('exp-in-view',isIntersecting);
  },{rootMargin:'12% 0px'});
  root.querySelectorAll('.exp-panel,[data-scroll-story],.exp-hero').forEach(element=>observer.observe(element));
  signal.addEventListener('abort',()=>observer.disconnect(),{once:true});
}
