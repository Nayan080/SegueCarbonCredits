import { loadWorkspace, workspacePage } from './workspace.js';
import { workspaceStorage } from './workspace-storage.js';
import { scenario } from './scenario.js';
import { pageMetadata, pagePath, socialImage, socialImageAlt } from './page-meta.js';
import { enableInlineValidation, isPending, loadingState, retryButton, showFeedback, validateFields, withPending } from './ui-state.js';
import { bindMobileNavigation } from './mobile-navigation.js';
import { areaToSquareMetres, areaUnits, BEE_METHODS_URL, BEE_FRAMEWORK_URL, BEE_PROCEDURE_URL, BEE_NOTIFICATION_URL, METHOD_REVIEWED, pathwayIntelligence } from './project-data.js';
import { ExperienceHome, AboutExperience, AnimatedProcessDiagram, CarbonLifecycle, ProjectExplorer, IndiaOpportunityMap, CarbonMeasurementVisual, LandownerJourney, BuyerEcosystem, bindExperience } from './experience.js';
const config = window.SCC_CONFIG || {};
let locale=localStorage.getItem('scc_locale')==='hi'?'hi':'en';
const hindi={
 'Explore pathways':'अवसर देखें','Carbon credits 101':'कार्बन क्रेडिट समझें','How it works':'प्रक्रिया','India framework':'भारत का ढाँचा','For buyers':'खरीदारों के लिए','Sign in':'साइन इन','My workspace':'मेरा कार्यक्षेत्र','Check your potential':'अपनी संभावना जानें','Check your potential today':'आज ही अपनी संभावना जानें','Discover your carbon potential':'अपनी कार्बन संभावना जानें','Your land can be part of the carbon revolution.':'आपकी ज़मीन जलवायु के बेहतर भविष्य का हिस्सा बन सकती है।','Explore your potential':'अपनी संभावना जानें','Understand carbon credits':'कार्बन क्रेडिट समझें','NATURE, CLIMATE & COMMUNITIES':'जलवायु परियोजनाओं के लिए स्पष्ट मार्ग','Carbon Potential Assessment':'कार्बन संभावना का आकलन','Project Development Assistance':'परियोजना विकास में सहायता','Carbon Credit Buyer Connections':'कार्बन क्रेडिट खरीदारों से संपर्क','Start with what you know.':'जो जानकारी आपके पास है, वहीं से शुरू करें।','About you':'आपके बारे में','Where it is':'यह कहाँ है','What you own or manage':'आपके संसाधन','Land or asset details':'ज़मीन या संपत्ति की जानकारी','What you want to explore':'आप क्या जानना चाहते हैं','Additional information':'कुछ और जानकारी','Review & send':'देखें और भेजें','Your full name':'आपका पूरा नाम','Mobile number':'मोबाइल नंबर','Email address':'ईमेल पता','You are applying as':'आप किस रूप में आवेदन कर रहे हैं','Country':'देश','State or union territory':'राज्य या केंद्र शासित प्रदेश','District':'ज़िला','Village or city':'गाँव या शहर','Approximate location (optional)':'लगभग स्थान (वैकल्पिक)','Select a resource':'अपना संसाधन चुनें','Agricultural land':'खेती की ज़मीन','Unused land':'अनुपयोगी ज़मीन','Forest or plantation':'जंगल या वृक्षारोपण','Mangrove or coastal area':'मैंग्रोव या तटीय क्षेत्र','Renewable energy installation':'नवीकरणीय ऊर्जा संयंत्र','Biogas plant':'बायोगैस संयंत्र','Waste management facility':'कचरा प्रबंधन सुविधा','Industrial facility':'औद्योगिक सुविधा','Other resource':'अन्य संसाधन','How do you have rights to it?':'आपके पास इसका कौन सा अधिकार है?','Approximate land area':'ज़मीन का अनुमानित क्षेत्रफल','Unit':'इकाई','Acre':'एकड़','Hectare':'हेक्टेयर','Bigha':'बीघा','Square metre':'वर्ग मीटर','Current land use':'ज़मीन का मौजूदा उपयोग','Land or asset documents available?':'क्या ज़मीन या संपत्ति के कागज़ उपलब्ध हैं?','Already in another carbon project?':'क्या यह किसी दूसरी कार्बन परियोजना में है?','What would you like to explore?':'आप किस बारे में जानना चाहते हैं?','Tree planting / restoration':'पेड़ लगाना / पुनर्स्थापन','Agroforestry':'कृषि-वानिकी','Soil carbon':'मृदा कार्बन','Biogas / methane recovery':'बायोगैस / मीथेन पुनर्प्राप्ति','Renewable energy':'नवीकरणीय ऊर्जा','Waste management':'कचरा प्रबंधन','Industrial emission reduction':'औद्योगिक उत्सर्जन में कमी','Green hydrogen':'हरित हाइड्रोजन','Not sure — help me identify an opportunity':'पता नहीं — अवसर पहचानने में मदद करें','Anything else we should know?':'क्या आप कुछ और बताना चाहेंगे?','Send my enquiry':'अपनी जानकारी भेजें','Continue':'आगे बढ़ें','Back':'पीछे','Project pathways':'परियोजना के रास्ते','Start a preliminary assessment':'शुरुआती आकलन शुरू करें','Explore project pathways':'परियोजना के रास्ते देखें','Open the scenario calculator':'अनुमान कैलकुलेटर खोलें','Request a project assessment':'परियोजना का आकलन माँगें','YOUR JOURNEY':'आपकी प्रक्रिया','STEP':'चरण','Choose one':'चुनें','full name':'पूरा नाम','phone':'फ़ोन','email':'ईमेल','applicant type':'आवेदक का प्रकार','country':'देश','state':'राज्य','district':'ज़िला','village':'गाँव या शहर','resource':'संसाधन','ownership':'स्वामित्व','area':'क्षेत्रफल','unit':'इकाई','land use':'ज़मीन का उपयोग','interest':'रुचि','capacity':'क्षमता','notes':'अन्य जानकारी','Individual':'व्यक्ति','Farmer':'किसान','Business':'व्यवसाय','Cooperative':'सहकारी संस्था','Organization':'संस्था','Owner':'मालिक','Leaseholder':'पट्टेदार','Community or collective rights':'सामुदायिक या सामूहिक अधिकार','Authorized representative':'अधिकृत प्रतिनिधि','Yes':'हाँ','No':'नहीं','Not sure':'पता नहीं','Partly':'कुछ हद तक','Not currently':'अभी नहीं','Agriculture':'खेती','Unused or fallow':'अनुपयोगी या परती','Forest or plantation':'जंगल या बाग़ान','Coastal or mangrove':'तटीय या मैंग्रोव','Energy or industrial use':'ऊर्जा या औद्योगिक उपयोग','Other':'अन्य'
};
const wizardStepsHi=[['आपके बारे में','आपसे संपर्क करने के लिए एक व्यक्ति की जानकारी।'],['यह कहाँ है','सामान्य स्थान से हमें संदर्भ समझने में मदद मिलेगी।'],['आपके संसाधन','जिस संसाधन के बारे में जानना चाहते हैं, चुनें।'],['ज़मीन या संपत्ति की जानकारी','उसके क्षेत्रफल और मौजूदा उपयोग की जानकारी।'],['आप क्या जानना चाहते हैं','अभी तय न हो, तब भी कोई बात नहीं।'],['कुछ और जानकारी','परियोजना के बारे में कोई मददगार बात बताएँ।'],['देखें और भेजें','भेजने से पहले जानकारी और सहमति जाँचें।']];
const tr=(value)=>locale==='hi'?(hindi[value]||value):value;
const supaUrl = config.supabaseUrl || '';
const supaKey = config.supabaseAnonKey || '';
const emailTo = config.contactEmail || '';
const contactRegions = config.contactRegions || [];
const socialLinks = config.socialLinks || [];
const whatsappNumber = config.whatsappNumber || '';
const states = ['Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Goa','Gujarat','Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh','Uttarakhand','West Bengal','Andaman and Nicobar Islands','Chandigarh','Delhi','Jammu and Kashmir','Ladakh','Lakshadweep','Puducherry'];
const projects = [
  ['01','Afforestation & reforestation','Restore eligible degraded land with carefully selected native species, then monitor long-term carbon storage and survival.','Land rights, prior land use, methodology fit, additionality, permanence and community safeguards.','Land records · historical land use · species & planting plan'],
  ['02','Agroforestry','Integrate trees into working farms while retaining crops, livestock or other livelihoods. Quantification depends on an accepted methodology.','Farm practices, baseline, tenure, monitoring and methodology-specific thresholds.','Farm boundaries · crop history · tree species · practice records'],
  ['03','Mangrove restoration','Rehabilitate suitable coastal ecosystems while considering biodiversity, hydrology and local stewardship.','Site ecology, legal permissions, safeguards, long-term monitoring and an applicable methodology.','Site maps · permissions · ecological baseline · community consent'],
  ['04','Soil carbon','Explore eligible land management changes that may increase soil carbon over time.','Measurement uncertainty, baseline evidence, sampling design and permanence are important.','Field boundaries · practice history · soil sampling data'],
  ['05','Biogas & methane recovery','Capture methane from eligible manure, organic waste or other sources and document its use or destruction.','Project scale, historical waste handling, baseline emissions and methodology fit.','Plant details · feedstock data · operating records · metering'],
  ['06','Landfill methane','Collect and use or flare landfill gas when project rules, baseline and monitoring criteria are satisfied.','Site access, gas measurement, additionality, operating records and approved scope.','Site records · gas flow · flare or energy meters · permits'],
  ['07','Renewable energy','Qualifying grid-connected renewable generation can be assessed against current programme rules.','Current methodology, grid factors, ownership, commissioning date and market rules.','Generation data · grid connection · commissioning & ownership records'],
  ['08','Industrial efficiency','Assess eligible fuel switching, efficiency or process changes against a supported baseline.','Approved scope, baseline measurement, metering, additionality and sector requirements.','Energy bills · production data · equipment & audit records'],
  ['09','Green hydrogen','Electrolysis may fit a specific methodology where electricity sourcing and production are evidenced.','Applicable methodology, renewable electricity evidence, boundaries and additionality.','Plant design · electricity sourcing · production & metering data'],
  ['10','Other eligible activities','Some other emissions reduction or removal projects may fit approved domestic or international programmes.','A current, applicable methodology and formal programme review are essential.','Project description · rights · baseline · monitoring evidence'],
  ['11','Biochar','Explore whether sustainably sourced biomass can be converted into durable biochar and applied or stored under a suitable carbon methodology.','Feedstock origin, production conditions, lifecycle emissions, end use and durable storage all need evidence.','Biomass sourcing · production logs · energy use · biochar testing · end-use records'],
  ['12','Enhanced rock weathering','Assess whether suitable silicate rock and a documented application plan could fit an applicable carbon removal methodology.','Rock mineralogy, transport and spreading emissions, field measurements and carbon accounting are method-specific.','Rock assays · sourcing · transport · field boundaries · application and soil monitoring'],
  ['13','Regenerative agriculture','Explore farm-practice changes that may fit a defined emissions or removal methodology; practices alone do not establish eligibility.','The activity, crop, baseline and quantified GHG outcome must match the chosen method.','Farm boundaries · crop and practice history · input and irrigation data · farmer consent'],
  ['14','Waste management','Explore eligible landfill methane, landfill-gas flaring/use or compressed-biogas activities under defined methodology scopes.','Waste pathways are not interchangeable; feedstock, facility, gas measurement and method boundaries matter.','Facility boundary · feedstock and waste records · gas or production meters · permits'],
];
const landUses=['Agriculture','Unused or fallow','Forest or plantation','Coastal or mangrove','Energy or industrial use','Waste management','Other','Not sure'];
const articles = [
  ['The carbon credit, simply','One carbon credit generally represents one tonne of carbon dioxide equivalent (tCO₂e) reduced, avoided or removed under a defined programme. A project must follow a methodology and meet its evidence requirements.'],
  ['What does CO₂e mean?','Different greenhouse gases warm the atmosphere differently. Carbon dioxide equivalent puts them on a shared scale so an emissions change can be compared consistently.'],
  ['Who issues a credit?','A programme or registry issues credits only after project design, validation, monitoring and independent verification under its rules. A broker or consultant cannot issue a government certificate.'],
  ['Why additionality matters','The project outcome should be beyond what would happen without the carbon incentive, as defined by the selected methodology. Existing activity is not automatically additional.'],
  ['Permanence and leakage','Stored carbon should remain stored over the period the programme requires. Leakage asks whether emissions simply moved somewhere else. Programmes define how both are assessed.'],
  ['Monitoring, reporting & verification','The project tracks required data, reports outcomes and has them checked by an independent body. This evidence is assessed before credits may be issued.'],
  ['Registration, issuance & retirement','Registration accepts a project into a programme; issuance follows verified outcomes. A buyer may later retire a credit, taking it out of circulation for a stated claim.'],
  ['Compliance and voluntary markets','Compliance markets operate under government rules for covered entities. Voluntary programmes have their own standards and registries. Acceptance in one does not mean acceptance in the other.'],
];
function readStoredSession() {
  try {
    const value=JSON.parse(localStorage.getItem('scc_session')||'null');
    return value?.access_token&&value?.user?.id?value:null;
  } catch { return null; }
}
let auth=readStoredSession();
let recoveryToken='';
let loginNotice='';
let loginEmail='';
const newAssessment=()=>({step:0,data:{applicant_type:'Individual',country:'India',resource:'Agricultural land',unit:'Acre'}});
let assessment=newAssessment();
const $ = (selector, root=document) => root.querySelector(selector);
const esc = (s='') => String(s).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon = (name) => ({leaf:'✳',arrow:'↗',spark:'✳',check:'✓',globe:'◎',sun:'☼',land:'⌁',menu:'☰',close:'×',lock:'◈'}[name]||'•');
function scrollToRouteTarget(focus = false) {
  let id = location.hash.slice(1);
  try { id = decodeURIComponent(id); } catch { /* Keep the literal fragment if it is malformed. */ }
  const target = id && document.getElementById(id);
  if (target) {
    if(focus) {
      if(!target.hasAttribute('tabindex'))target.tabIndex=-1;
      target.focus({preventScroll:true});
    }
    target.scrollIntoView({behavior:'instant'});
    return;
  }
  window.scrollTo({top:0,behavior:'instant'});
}
function go(path) {
  const previous = location.pathname + location.search;
  if (path !== previous + location.hash) history.pushState({},'',path);
  if (location.pathname + location.search !== previous || location.pathname === '/opportunities') {
    render();
    $('main')?.focus({preventScroll:true});
  }
  if (location.hash || location.pathname + location.search !== previous) scrollToRouteTarget(true);
}

function relocateLegacySection() {
  if (location.pathname !== '/') return;
  const links = {
    '#how-segue-works':'/process#how-segue-works',
    '#project-explorer':'/opportunities',
    '#carbon-lifecycle':'/process#carbon-lifecycle',
    '#india-explorer':'/locations',
    '#carbon-measurement':'/measurement',
    '#financial-flow':'/calculator#financial-flow',
    '#landowner-journey':'/assessment',
    '#buyer-ecosystem':'/buyers#buyer-ecosystem',
  };
  const destination=links[location.hash];
  if(destination)history.replaceState(history.state,'',destination);
}
const link = (to,label,cls='')=>`<a class="${cls}" href="${to}" data-link>${label}</a>`;
const btn = (to,label,cls='button button-dark')=>link(to,`${tr(label)}<span aria-hidden="true">${icon('arrow')}</span>`,cls);
const badge=(text)=>`<span class="eyebrow"><i></i>${text}</span>`;
const label=(name,caption='')=>`<label>${tr(name)}${caption?`<span class="field-hint">${tr(caption)}</span>`:''}`;
const field=(name,title,type='text',required=false,extra='')=>`${label(title)}<input name="${name}" type="${type}" ${required?'required':''} ${extra}></label>`;
const areaField=(name,title,required=false,extra='')=>`${label(title)}<textarea name="${name}" rows="4" ${required?'required':''} ${extra}></textarea></label>`;
const selectField=(name,title,options,required=false)=>`${label(title)}<select name="${name}" ${required?'required':''}><option value="">${locale==='hi'?'चुनें':'Choose one'}</option>${options.map(x=>`<option value="${esc(x)}">${esc(tr(x))}</option>`).join('')}</select></label>`;
const arrow='↗';
function header() {
  const navigation = [['/opportunities','Explore pathways'],['/learn','Carbon credits 101'],['/process','How it works'],['/about','About'],['/buyers','For buyers']]
    .map(([path,name])=>`<a data-link href="${path}"${pagePath(location.pathname)===path?' aria-current="page"':''}>${tr(name)}</a>`).join('');
  const account = auth?.access_token ? link('/dashboard',tr('My workspace'),'nav-login') : link('/login',tr('Sign in'),'nav-login');
  return `<a class="skip-main" href="#main-content">Skip to main content</a>
    <div class="announcement">${locale==='hi'?'कार्बन बाज़ार की आसान शुरुआत':'Carbon project guidance for India'}
      <button type="button" data-language-toggle lang="${locale==='hi'?'en':'hi'}" aria-label="${locale==='hi'?'Switch to English':'हिंदी में देखें'}">${locale==='hi'?'English':'हिंदी'}</button></div>
    <header class="site-header"><a href="/" data-link class="brand" aria-label="SegueCarbonCredits homepage"><span class="brand-mark" aria-hidden="true">S</span><span>segue<span class="brand-light">carboncredits</span></span></a>
      <button type="button" class="menu-toggle" aria-label="Open navigation" aria-expanded="false" aria-controls="mobile-navigation" aria-haspopup="dialog">☰</button>
      <nav class="nav-links" aria-label="Main navigation">${navigation}</nav>
      <div class="nav-actions">${account} ${btn('/assessment','Check your potential','button button-dark button-small')}</div>
    </header>
    <dialog class="mobile-navigation" id="mobile-navigation" aria-labelledby="mobile-navigation-title">
      <div class="mobile-navigation-panel"><div class="mobile-navigation-title"><h2 id="mobile-navigation-title">Menu</h2><button type="button" class="text-button" data-menu-close autofocus aria-label="Close navigation">×</button></div>
      <nav aria-label="Main navigation">${navigation}${account}</nav></div>
    </dialog>`;
}
function contactEmailLink(className = '') {
  return emailTo ? link(`mailto:${esc(emailTo)}`,esc(emailTo),className) : '';
}

function socialContactLinks() {
  if (!socialLinks.length) return '';
  return `<nav class="contact-socials" aria-label="SegueIT social media">${socialLinks.map(({name,url})=>
    `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer" aria-label="SegueIT on ${esc(name)}">${esc(name)}</a>`).join('')}</nav>`;
}

function footer(){return `<footer class="footer"><div class="footer-top"><div class="footer-brand"><a href="/" data-link class="brand brand-inverse" aria-label="SegueCarbonCredits homepage"><span class="brand-mark" aria-hidden="true">S</span><span>segue<span class="brand-light">carboncredits</span></span></a><p>Carbon project guidance for India.</p>${socialContactLinks()}</div><div class="footer-col"><h2>Explore</h2>${link('/about','About Segue')}${link('/opportunities','Project pathways')}${link('/locations','Explore by location')}${link('/learn','Learn the basics')}${link('/measurement','How carbon is measured')}${link('/process','The project journey')}${link('/india-framework','India’s framework')}${link('/calculator','Scenario calculator')}</div><div class="footer-col"><h2>Work with us</h2>${link('/services','Our services')}${link('/buyers','For credit buyers')}${link('/assessment','Project assessment')}${link('/contact','Contact our team')}${link(auth?.access_token?'/dashboard':'/login','Project workspace')}${contactEmailLink()}</div><div class="footer-col"><h2>Policies</h2>${link('/disclaimer','Service & estimate disclaimer')}${link('/privacy','Privacy policy')}${link('/terms','Terms of use')}</div></div><div class="footer-bottom"><span>© ${new Date().getFullYear()} SegueCarbonCredits</span><span>We facilitate conversations. Programme authorities issue credits.</span></div></footer>`;}
function home() { return ExperienceHome(locale); }
function learnPage() {
  return `<main class="exp-route"><article class="shell audit-learning">
    <header class="audit-page-intro audit-standalone"><h1>Carbon credits, <em>in plain language.</em></h1>
      <p>Start here if you are considering a project for your farm, company or community.</p></header>
    <section class="audit-definition"><h2>What does one credit represent?</h2><p>One credit typically represents one tonne of carbon dioxide equivalent that an eligible activity reduced, avoided or removed under programme rules. A claim only becomes a credit after the programme issues it.</p></section>
    <div class="audit-editorial"><div><h2>What makes a project eligible?</h2><p>Land or equipment alone does not qualify. A project needs a suitable method, rights to carry out the activity and credible evidence of what changes.</p>${link('/opportunities','Explore project categories ↗','exp-text-link')}</div>
      <div><h2>What does India’s framework cover?</h2><p>India’s scheme sets rules for compliance and eligible offset projects. Independent validation and verification apply to offset projects before a programme can issue credits.</p>${link('/india-framework','Read the India framework ↗','exp-text-link')}</div></div>
    <section class="audit-stage-guide audit-faq"><h2>Common questions</h2><ol>${articles.map(([title,body])=>`<li><details name="learning-faq"><summary>${title}</summary><p>${body}</p></details></li>`).join('')}</ol></section>
    <div data-published-articles hidden></div>
    <div class="audit-route-links">${link('/measurement','See how outcomes are measured ↗','exp-text-link')}${link('/process','Explore the project journey ↗','exp-text-link')}</div>
  </article></main>`;
}
async function loadPublishedArticles() {
  const host=$('[data-published-articles]');
  if(!host||!supaUrl||!supaKey)return;
  host.hidden=false;
  host.innerHTML=`<section class="audit-stage-guide audit-faq"><h2>From the knowledge hub</h2><div data-article-results></div></section>`;
  const results=$('[data-article-results]',host);
  results.innerHTML=loadingState('Loading articles…');
  try {
    const result=await fetch(`${supaUrl}/rest/v1/articles?select=title,summary,body&status=eq.published&order=published_at.desc&limit=20`,{headers:{apikey:supaKey},signal:routeEvents.signal});
    if(!result.ok)throw new Error('Could not load articles.');
    const articles=await result.json();
    if(!Array.isArray(articles))throw new Error('Could not load articles.');
    if(!host.isConnected)return;
    results.innerHTML=articles.length?`<ol>${articles.map(article=>`<li><details name="knowledge-articles"><summary>${esc(article.title)}</summary><p>${esc(article.summary)}</p>${Array.isArray(article.body)?article.body.filter(part=>typeof part==='string').map(part=>`<p>${esc(part)}</p>`).join(''):''}</details></li>`).join('')}</ol>`
      :`<p>No additional articles have been published. ${link('/process','Read the project guide.')}</p>`;
  } catch {
    if(!host.isConnected)return;
    results.innerHTML=`<p role="status">Latest articles are unavailable. The guide above is still available.</p>${retryButton('Retry articles')}`;
    $('[data-retry]',results).addEventListener('click',loadPublishedArticles);
  }
}
const interestPathways={'Tree planting / restoration':['01','03'],'Agroforestry':['02'],'Soil carbon':['04'],'Regenerative agriculture':['13'],'Mangrove restoration':['03'],'Biogas / methane recovery':['05'],'Renewable energy':['07'],'Waste management':['14','06'],'Industrial emission reduction':['08'],'Green hydrogen':['09'],'Biochar':['11'],'Enhanced rock weathering':['12']};
function reviewOpportunityMarkup(d){const ids=interestPathways[d.interest]||projects.map(p=>p[0]);const unique=[...new Set(ids)].slice(0,3);return `<section class="assessment-opportunity-note"><span class="eyebrow"><i></i>Possible topics for technical review</span><p>This is a starting point for a conversation, not a suitability score or eligibility decision. The current BEE methodology scope may not cover every activity.</p><div>${unique.map(id=>{const p=projects.find(x=>x[0]===id),x=pathwayIntelligence[id];return `<article><b>${esc(p?.[1]||'Project pathway')}</b><span>${esc(x?.methodology[0]?.code||'Further review required')}</span><p>${esc(x?.eligibility||'A specialist must review rights, baseline, method scope and safeguards.')}</p></article>`}).join('')}</div><small>Useful next information: land/resource boundary, rights or authorization, current and historic activity, and any existing carbon or environmental certificates.</small></section>`}
function opportunitiesPage() {
  return `<main class="exp-route">${ProjectExplorer(projects)}</main>`;
}
function processPage() {
  return `<main class="exp-route"><section class="shell audit-process-intro">
    <div><h1>How a carbon project <em>takes shape.</em></h1><p>Follow the work from your first enquiry to technical development and potential buyer discussions. Progress depends on evidence and decisions under the chosen programme.</p></div>
    <a class="exp-text-link" href="#carbon-lifecycle">Jump to stage requirements ↓</a>
  </section>${AnimatedProcessDiagram()}${CarbonLifecycle()}
  <div class="exp-wrap audit-route-links">${link('/measurement','See how outcomes are measured ↗','exp-text-link')}${btn('/assessment','Start an assessment')}</div></main>`;
}

function measurementPage() {
  return `<main class="exp-route"><section class="shell audit-page-intro audit-standalone">
    <h1>How carbon <em>is measured.</em></h1>
    <p>Credible estimates start with a defined baseline and records of what changes over time. The selected methodology determines what can be measured, reported and independently verified.</p>
  </section>${CarbonMeasurementVisual()}
  <div class="exp-wrap audit-route-links">${link('/learn','Learn the carbon credit basics ↗','exp-text-link')}${link('/process#carbon-lifecycle','Find measurement in the project lifecycle ↗','exp-text-link')}</div></main>`;
}
function frameworkPage(){const methods=[['BM EN01.001','Grid-connected renewable electricity'],['BM EN01.002','Hydrogen production from electrolysis of water'],['BM IN02.001','Industrial energy efficiency and fuel switching'],['BM IN02.002','Hydrogen production using methane from biogas'],['BM WA03.001','Landfill methane recovery'],['BM WA03.002','Flaring or use of landfill gas'],['BM AG04.001','Methane recovery from livestock/manure at households and small farms'],['BM FR05.001','Afforestation/reforestation of degraded mangrove habitats'],['BM FR05.002','Afforestation/reforestation of lands except wetlands'],['BM AG04.002','Emission reduction through improved rice management'],['BM WA03.003','Production of compressed bio-gas (CBG)'],['BM EN01.003','Electricity and heat generation from biomass']];return `<main><section class="page-hero shell">${badge('India first · source review '+METHOD_REVIEWED)}<h1>India’s carbon market.<br><em>Rules matter.</em></h1><p>India’s Carbon Credit Trading Scheme (CCTS) includes compliance and offset mechanisms. The Bureau of Energy Efficiency (BEE) publishes procedures and applicable methodologies. Check official sources for current scope.</p></section><section class="section shell framework-cards"><article><span class="card-number">01 ↗</span><h2>Bureau of Energy Efficiency</h2><p>BEE administers the scheme and publishes project procedures and methodologies for the offset mechanism.</p><a rel="noopener" target="_blank" href="${BEE_FRAMEWORK_URL}" class="text-link">Official BEE carbon market page ↗</a></article><article><span class="card-number">02 ↗</span><h2>Project route</h2><p>Project proponent prepares project design; an accredited carbon verification agency validates and verifies; the administrator reviews registration and issuance under the procedure.</p><a rel="noopener" target="_blank" href="${BEE_PROCEDURE_URL}" class="text-link">Current offset procedure ↗</a></article><article><span class="card-number">03 ↗</span><h2>Segue’s role</h2><p>Segue can facilitate information and partner coordination. It is not BEE, a registry, a verifier or an issuing authority.</p></article></section><section class="section shell"><div class="section-heading"><div>${badge('BEE catalogue · 12 listed methods')}<h2>Published methodologies<br><em>have defined scopes.</em></h2></div><p>Checked ${METHOD_REVIEWED}. The catalogue page was last updated 7 July 2026. Confirm status and detailed criteria at BEE before decisions.</p></div><div class="method-list">${methods.map(([c,t])=>`<div><span>${c}</span><b>${t}</b><i>Listed by BEE</i></div>`).join('')}</div><p class="source-note">A listed method is not proof that a specific project qualifies. Method availability and scope can change. This is an orientation aid, not legal advice. SegueCarbonCredits is independent and is not a government authority or registry.</p></section><section class="section shell official-links"><h2>Read the source material</h2><a target="_blank" rel="noopener" href="${BEE_FRAMEWORK_URL}">BEE · Indian Carbon Market ↗</a><a target="_blank" rel="noopener" href="${BEE_PROCEDURE_URL}">BEE · Offset procedure ↗</a><a target="_blank" rel="noopener" href="${BEE_METHODS_URL}">BEE · Methodology catalogue ↗</a><a target="_blank" rel="noopener" href="${BEE_NOTIFICATION_URL}">Ministry of Power · CCTS notification ↗</a><small>Reviewed ${METHOD_REVIEWED}. Regulatory information can change; check official sources before relying on it.</small></section></main>`;}
function locationsPage() {
  return `<main class="exp-route">${IndiaOpportunityMap()}</main>`;
}

function buyersPage(){return `<main><section class="page-hero shell">${badge('For potential project owners & buyers')}<h1>Good credits start<br>with <em>good questions.</em></h1><p>Wondering who buys carbon credits? There’s no automatic buyer or standard price. Quality, programme, vintage, evidence and contract terms all shape a discussion.</p></section><section class="section shell buyer-hero"><div class="buyer-note"><span>01 — THE MARKET</span><h2>What a buyer may look for.</h2><ul><li>Programme and methodology fit</li><li>Independent verification & registry record</li><li>Credit vintage and delivery schedule</li><li>Environmental and social safeguards</li><li>Ownership, claims and transfer rights</li><li>Price, volume, fees and contract terms</li></ul></div><div class="buyer-copy"><span class="eyebrow"><i></i>Buyer categories</span><h2>Many kinds of organizations participate.</h2><p>Corporate climate programmes, compliance entities where permitted, traders, project aggregators and international organizations may seek credits under rules that apply to their intended use.</p><p>SegueCarbonCredits does not list unverified buyers or promise a sale. Any introduction depends on actual interest, due diligence and authorization to share information.</p>${btn('/buyers#buyer-inquiry-form','Discuss a buyer enquiry','button button-dark')}</div></section><section class="section shell"><div class="section-heading"><div>${badge('Shared vocabulary')}<h2>Terms buyers use,<br><em>in plain language.</em></h2></div></div><div class="buyer-terms">${[['Vintage','The year the credited climate outcome occurred.'],['Co-benefits','Other social or ecological outcomes, where evidenced and relevant.'],['Due diligence','A buyer’s review of project evidence, rights, quality and claims.'],['Retirement','A registry action that removes a credit from circulation for a stated use.'],['Offtake','A contract to purchase credits under agreed future delivery terms.'],['Price factors','Programme, quality, vintage, volume, delivery, demand and contract terms.']].map(([t,d])=>`<div><b>${t}</b><p>${d}</p></div>`).join('')}</div></section><section class="section shell buyer-inquiry-section"><div><span class="eyebrow"><i></i>FOR CREDIT BUYERS</span><h2>Tell us what you’re<br><em>looking for.</em></h2><p>Share general requirements to open a conversation. We do not publish buyer contacts or promise a matching project.</p></div><form id="buyer-inquiry-form" class="contact-form buyer-inquiry-form">${field('name','Your name','text',true,'autocomplete="name" maxlength="180"')}${field('organization','Organization','text',true,'autocomplete="organization" maxlength="180"')}${field('email','Work email','email',true,'autocomplete="email" maxlength="240"')}${selectField('buyer_type','I am a',['Corporate buyer','Compliance entity','Project aggregator','Trader or intermediary','International organization','Other'],true)}${areaField('requirements','Credit type, programme or timing you are exploring',true,'maxlength="2000"')}<label class="consent"><input name="consent" type="checkbox" required><span>I agree to the <a data-link href="/privacy">Privacy Policy</a> and consent to a response. No buyer details will be made public.</span></label><button class="button button-dark" type="submit">Send a buyer enquiry <span>↗</span></button><p id="buyer-feedback" role="status"></p></form></section><section class="final-cta"><span class="eyebrow eyebrow-light"><i></i>Transparency before a transaction</span><h2>Explore the opportunity.<br>Understand the terms.</h2>${btn('/assessment','Discuss your project','button button-cream')}</section></main>`;}
function servicesPage(){return `<main><section class="page-hero shell">${badge('Independent coordination')}<h1>We help you navigate<br><em>what comes next.</em></h1><p>SegueCarbonCredits is a facilitation partner. We clarify, coordinate and connect. Technical decisions, validation and credit issuance belong to qualified independent partners and programmes.</p></section><section class="section shell service-list">${[['01','Preliminary assessment','Understand your resources and identify pathways worth exploring.','Delivered directly'],['02','Feasibility coordination','Connect with technical specialists to study methodology, baseline and scale.','Partner delivered'],['03','Documentation guidance','Organize project information and understand evidence requirements.','Coordinated support'],['04','Project development assistance','Coordinate planning with qualified developers and relevant specialists.','Partner delivered'],['05','Validation & verification coordination','Identify appropriately accredited independent bodies where required.','Independent body'],['06','Buyer facilitation','Explore buyer categories and coordinate discussions, subject to due diligence.','Facilitated introduction'],['07','Monitoring & project support','Understand ongoing monitoring and reporting responsibilities.','Shared coordination']].map(([n,t,d,o])=>`<article><span>${n}</span><div><h2>${t}</h2><p>${d}</p></div><small>${o}</small></article>`).join('')}</section><aside class="notice-card shell"><span class="eyebrow"><i></i>Transparent economics</span><h2>Know the costs before you commit.</h2><p>Project development, validation, verification, registry, monitoring and transaction expenses can apply. Any brokerage fee or commission must be disclosed and agreed in a separate engagement; amounts vary by project and provider.</p>${btn('/contact','Ask about a potential engagement','button button-outline')}</aside></main>`;}
const currency = amount => new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:2}).format(amount);
const costFields = [
  ['development','Project development'],
  ['monitoring','Monitoring and verification'],
  ['facilitation','Facilitation or brokerage'],
  ['costs','Other project or transaction costs'],
];
function calculatorPage() {
  const amount = (name,title) => field(name,title,'number',false,'min="0" step="any" inputmode="decimal" placeholder="0"');
  return `<main class="exp-route"><section class="shell audit-page-intro audit-standalone"><h1>What could a sale <em>yield?</em></h1>
    <p>Use your own credit volume, assumed selling price and estimated costs. This scenario is an illustration in Indian rupees. It does not forecast credits, prices or a sale.</p></section>
    <section class="shell calculator-layout audit-calculator" id="financial-flow">
      <form id="calc-form" class="calculator-form">
        <h2>Scenario assumptions</h2>
        <div class="audit-field-pair">${amount('quantity','Estimated credit quantity')}${amount('price','Assumed price per credit (₹)')}</div>
        <fieldset><legend>Estimated costs (₹)</legend><div class="audit-field-pair">${costFields.map(([name,title])=>amount(name,title)).join('')}</div></fieldset>
        <details class="audit-calculator-profile">
          <summary>Add optional project and location context</summary>
          <div class="audit-field-pair">${selectField('project','Project category',projects.map(p=>p[1]),false)}${selectField('state','State or union territory',states,false)}
          ${field('district','District')}${field('area','Measured area','number',false,'min="0" step="any"')}${selectField('unit','Area unit',areaUnits,false)}
          ${selectField('land_use','Current land use',landUses,false)}${field('vegetation','Existing vegetation or practice')}${field('activity','Proposed project activity')}
          ${field('duration','Proposed monitoring period (years)','number',false,'min="1" max="100"')}</div>
          <p id="area-normalization" class="field-hint" role="status">Area is optional. It is only used for unit conversion.</p>
          <div id="methodology-summary" role="status"></div>
        </details>
      </form>
      <div class="scenario-card audit-results" aria-live="polite">
        <h2>Illustrative proceeds</h2><div class="scenario-output"><small>GROSS VALUE</small><strong id="gross-value">—</strong></div>
        <div class="scenario-output"><small>ESTIMATED COSTS</small><strong id="cost-value">—</strong></div>
        <div class="scenario-output scenario-net"><small>NET PROCEEDS</small><strong id="net-value">—</strong></div>
        <div class="audit-money-bar" aria-hidden="true"><i id="cost-bar"></i><i id="proceeds-bar"></i></div>
        <p class="scenario-equation">Enter an estimated quantity and assumed price to begin.</p>
        <small class="scenario-disclaimer">Land area does not determine a credit quantity. Use a project-specific technical estimate when available.</small>
      </div>
    </section><div class="shell audit-route-links">${link('/opportunities','Compare project pathways ↗','exp-text-link')}${btn('/assessment','Request an assessment')}</div>
  </main>`;
}
const wizardSteps=[['About you','A person we can contact about your enquiry.'],['Where it is','A general location helps us understand the context.'],['What you own or manage','Choose the resource you would like to explore.'],['Land or asset details','A first picture of its scale and current use.'],['What you want to explore','It is fine if you are still figuring it out.'],['Additional information','Share any helpful context. Supporting documents can be added securely after signing in.'],['Review & send','Check your details and consent before submitting.']];
function wizardBody(){const d=assessment.data;const f=(n,t,ty='text',req=false,extra='')=>field(n,t,ty,req,`value="${esc(d[n]||'')}" ${extra}`);const pick=(n,t,opts,req=false)=>`${label(t)}<select name="${n}" ${req?'required':''}><option value="">${locale==='hi'?'चुनें':'Choose one'}</option>${opts.map(x=>`<option value="${esc(x)}" ${d[n]===x?'selected':''}>${esc(tr(x))}</option>`).join('')}</select></label>`;return [
  `<div class="form-grid">${f('full_name','Your full name','text',true,'autocomplete="name" maxlength="240"')}${f('phone','Mobile number','tel',true,'autocomplete="tel" maxlength="21"')}${f('email','Email address','email',true,'autocomplete="email" maxlength="240"')}${pick('applicant_type','You are applying as',['Individual','Farmer','Business','FPO','Cooperative','Organization','Other'],true)}</div>`,
  `<div class="form-grid">${pick('country','Country',['India'],true)}${pick('state','State or union territory',states,true)}${f('district','District','text',true,'maxlength="240"')}${f('village','Village or city','text',false,'maxlength="240"')}<div class="field-full">${label('Approximate location (optional)')}<input name="location" value="${esc(d.location||'')}" maxlength="240" placeholder="A nearby town is enough for now"></label></div></div>`,
  `<fieldset><legend>${tr('Select a resource')}</legend><span class="field-hint">${locale==='hi'?'सबसे करीब विकल्प चुनें। नीचे और जानकारी दे सकते हैं।':'Choose the closest match. You can tell us more below.'}</span><div class="choice-grid">${['Agricultural land','Unused land','Forest or plantation','Mangrove or coastal area','Renewable energy installation','Biogas plant','Waste management facility','Industrial facility','Other resource'].map(x=>`<label class="choice ${d.resource===x?'selected':''}"><input type="radio" name="resource" value="${esc(x)}" ${d.resource===x?'checked':''} required><span>${esc(tr(x))}</span></label>`).join('')}</div>${pick('ownership','How do you have rights to it?',['Owner','Leaseholder','Community or collective rights','Authorized representative','Other','Not sure'])}</fieldset>`,
  `<div class="form-grid">${f('area','Approximate land area','number',false,'min="0" step="any" inputmode="decimal"')}${pick('unit','Unit',['Acre','Hectare','Bigha','Square metre'])}${pick('land_use','Current land use',['Agriculture','Unused or fallow','Forest or plantation','Coastal or mangrove','Energy or industrial use','Waste management','Other','Not sure'])}${pick('land_records','Land or asset documents available?',['Yes','Partly','Not currently','Not sure'])}${pick('other_project','Already in another carbon project?',['Yes','No','Not sure'])}${f('vegetation','Existing vegetation or current practice','text',false,'maxlength="240"')}${f('proposed_activity','Proposed project activity','text',false,'maxlength="240"')}${f('duration','Expected project duration (years)','number',false,'min="0" step="any" inputmode="decimal"')}</div><p class="field-hint">A bigha varies by locality. We keep your reported unit until a reviewed state/district conversion is configured. Please do not upload ownership documents at this screening stage.</p>`,
  `<div class="form-grid">${pick('interest','What would you like to explore?',['Tree planting / restoration','Agroforestry','Soil carbon','Regenerative agriculture','Mangrove restoration','Biogas / methane recovery','Renewable energy','Waste management','Industrial emission reduction','Green hydrogen','Biochar','Enhanced rock weathering','Not sure — help me identify an opportunity'],true)}${f('capacity','Asset capacity or operating scale','text',false,'maxlength="240" placeholder="Include units if known"')}</div>`,
  `<div class="form-grid"><div class="field-full"><label>Anything else we should know?<textarea name="notes" rows="4" maxlength="1800">${esc(d.notes||'')}</textarea></label></div><div class="field-full honeypot" aria-hidden="true">${f('website','Leave blank','text',false,'tabindex="-1" autocomplete="off"')}</div></div><p class="field-hint">Please do not enter identity numbers or bank details. Project files can be added privately from your account after submission.</p>`,
  `<div class="review-box"><b>${locale==='hi'?'आपकी जानकारी':'YOUR ENQUIRY SUMMARY'}</b><div>${['full_name','phone','email','applicant_type','country','state','district','village','location','resource','ownership','area','unit','land_use','land_records','other_project','vegetation','proposed_activity','duration','interest','capacity','notes'].filter(k=>d[k]).map(k=>`<span>${esc(tr(k.replaceAll('_',' ')))}</span><b>${esc(d[k])}</b>`).join('')}</div></div>${reviewOpportunityMarkup(d)}<label class="consent"><input type="checkbox" name="consent" ${d.consent?'checked':''} required><span>${locale==='hi'?'मैं ':'I agree to the '}<a data-link href="/privacy">${locale==='hi'?'गोपनीयता नीति':'Privacy Policy'}</a>${locale==='hi'?' से सहमत हूँ। मैं SegueCarbonCredits को इस जानकारी की समीक्षा करने और इस आवेदन के बारे में मुझसे संपर्क करने की अनुमति देता/देती हूँ। मैं समझता/समझती हूँ कि यह पात्रता की मंज़ूरी नहीं है।':' and consent to SegueCarbonCredits reviewing this information and contacting me about this enquiry. I understand this is not an eligibility decision.'}</span></label><p class="field-hint">${locale==='hi'?'आपकी जानकारी सुरक्षित रूप से रखी जाएगी। पहचान संख्या या बैंक जानकारी न दें।':'Your enquiry will be stored securely. Please do not include sensitive identity numbers or bank details.'}</p>`
][assessment.step];}
function assessmentPage() {
  const step=assessment.step, english=locale!=='hi';
  const [title,description]=(english?wizardSteps:wizardStepsHi)[step];
  const tracking = auth?.access_token ? 'You are signed in. This enquiry will appear in your workspace.'
    : supaUrl&&supaKey ? `Want to track your progress online? ${link('/login?return=%2Fassessment','Sign in before sending')}.`
    : 'Keep your reference number after submitting so the team can locate your enquiry.';
  return `<main><section class="shell audit-page-intro audit-standalone assessment-head">
    <h1>${english?'Start a preliminary assessment.':'शुरुआती परियोजना आकलन'}</h1>
    <p>${english?'Have your contact details, district and a brief description of the resource ready. Documents are optional at this stage.':'अपना संपर्क, ज़िला और संसाधन का संक्षिप्त विवरण तैयार रखें। इस चरण में दस्तावेज़ देना ज़रूरी नहीं है।'}</p>
    ${english&&step===0?`<p class="audit-assessment-tip">${tracking}</p>`:''}
  </section>
  <section class="shell assessment-shell audit-wizard" aria-label="${english?'Assessment form':'आकलन फ़ॉर्म'}">
    <aside class="wizard-sidebar"><span class="eyebrow">${english?'Your progress':'आपकी प्रगति'}</span><ol class="audit-wizard-steps">
      ${wizardSteps.map(([name],i)=>`<li class="wizard-nav-step${i===step?' current':''}${i<step?' done':''}"${i===step?' aria-current="step"':''}><span>${i<step?'✓':i+1}</span><b>${english?name:wizardStepsHi[i][0]}</b></li>`).join('')}
    </ol></aside>
    <form id="assessment-form" class="wizard-card">
      <div class="wizard-progress"><span>${english?`Step ${step+1} of 7`:`चरण ${step+1} / 7`}</span></div>
      <progress class="audit-progress" value="${step+1}" max="7" aria-label="${english?'Current step':'वर्तमान चरण'}"></progress>
      <h2 tabindex="-1">${title}</h2><p class="wizard-subtitle">${description}</p>
      <div class="wizard-fields">${wizardBody()}</div><p id="wizard-feedback" role="status"></p>
      <div class="wizard-footer">${step?`<button class="button button-outline" type="button" data-prev>← ${english?'Back':'वापस'}</button>`:'<span></span>'}
        <button class="button button-dark" type="submit">${step===6?(english?'Send my enquiry':'पूछताछ भेजें'):(english?'Continue':'आगे बढ़ें')} <span aria-hidden="true">→</span></button></div>
    </form>
  </section>${english&&step===0?`<details class="shell audit-practice"><summary>Try the practice walkthrough</summary>${LandownerJourney()}</details>`:''}</main>`;
}
function renderWizardStep() {
  render();
  const title=$('#assessment-form h2');
  title.focus({preventScroll:true});
  if(title.getBoundingClientRect().top<85||title.getBoundingClientRect().bottom>innerHeight)title.scrollIntoView({block:'center',behavior:'instant'});
}
function loginPage() {
  const available=supaUrl&&supaKey;
  let contents;
  if(!available) contents=`<p>Online accounts are currently unavailable. Contact the project team for help with your assessment, updates or document requests.</p>
    <div class="account-contact-links">${contactEmailLink('button button-dark')}${link('/contact','View all contact options','exp-text-link')}</div>`;
  else if(recoveryToken) contents=`<p>Choose a new password for your account.</p><form id="password-reset-form">
    ${field('password','New password','password',true,'minlength="8" autocomplete="new-password"')}
    ${field('confirm','Confirm new password','password',true,'minlength="8" autocomplete="new-password"')}
    <button class="button button-dark" type="submit">Save new password</button><p id="auth-feedback" role="status"></p></form>`;
  else if(auth?.access_token) contents=`<p>Your project workspace is ready.</p>${btn('/dashboard','View your applications')}`;
  else contents=`<p>Sign in to track assessments submitted under your account, read updates and upload requested documents.</p>
    <div class="auth-tabs" role="group" aria-label="Account option"><button type="button" data-auth-tab="signin" aria-pressed="false">Sign in</button><button type="button" data-auth-tab="signup" aria-pressed="false">Create account</button></div>
    <form id="auth-form">${field('email','Email address','email',true,`autocomplete="email" value="${esc(loginEmail)}"`)}${field('password','Password','password',true,'minlength="8" autocomplete="current-password"')}
    <button class="button button-dark auth-submit" type="submit">Sign in</button><button type="button" class="text-button" data-reset>Forgot your password?</button><p id="auth-feedback" role="status">${esc(loginNotice)}</p></form>`;
  const accountHelp=available
    ? '<h2>What you can do here</h2><ul><li>Track your application’s current status</li><li>Read updates and document requests</li><li>Upload files privately</li></ul><p>To attach a new assessment to your account, sign in before you send it.</p>'
    : '<h2>What to include</h2><ul><li>Your assessment reference, if you have one</li><li>The email address you used for the enquiry</li><li>A short summary of what you need help with</li></ul>';
  return `<main><section class="auth-shell shell audit-auth"><div class="auth-card"><h1>${recoveryToken?'Reset your password':'Your project account'}</h1>${contents}</div>
    <aside class="auth-aside">${accountHelp}</aside></section></main>`;
}
function dashboardPage(admin = false) {
  return workspacePage({admin,auth,configured:Boolean(supaUrl&&supaKey)});
}
function directContact() {
  return `<aside class="contact-aside">
    <h2>Contact SegueIT</h2>
    ${contactEmailLink('contact-channel')}
    ${contactRegions.map(({name,phones,offices}) => `<section class="contact-region">
      <h3>${esc(name)}</h3>
      <div class="contact-numbers">${phones.map(({number,label})=>`<a class="contact-channel" href="tel:${esc(number)}">${esc(label)}</a>`).join('')}</div>
      <address>${offices.map(office=>`<p>${esc(office)}</p>`).join('')}</address>
    </section>`).join('')}
    ${socialContactLinks()}
    ${whatsappNumber?`<a class="button button-outline" target="_blank" rel="noopener" href="https://wa.me/${encodeURIComponent(whatsappNumber)}">Message us on WhatsApp ↗</a>`:''}
  </aside>`;
}

function contactPage() {
  const ref=new URLSearchParams(location.search).get('reference');
  const context=/^SCC-[A-Z0-9-]{4,30}$/.test(ref||'')?esc(ref):'';
  return `<main>
    <section class="page-hero shell"><h1>Contact us</h1><p>Ask about project assessments, buyer enquiries, our services or how we handle your information.</p></section>
    <section class="section shell contact-layout">
      <form id="contact-form" class="contact-form">
        ${field('name','Your name','text',true,'autocomplete="name" maxlength="180"')}
        ${field('email','Email address','email',true,'autocomplete="email" maxlength="240"')}
        ${selectField('topic','What is this about?',['My land or project','Buyer enquiry','Partnership','General question','Privacy request'],true)}
        ${context?`<p class="audit-contact-reference">Enquiry reference <strong>${context}</strong></p><input type="hidden" name="reference" value="${context}">`:''}
        ${areaField('message','How can we help?',true,'maxlength="2500"')}
        <div class="honeypot" aria-hidden="true">${field('website','Leave blank','text',false,'tabindex="-1" autocomplete="off"')}</div>
        <label class="consent"><input name="consent" type="checkbox" required><span>I consent to my information being used to respond, as described in the <a data-link href="/privacy">Privacy Policy</a>.</span></label>
        <button class="button button-dark" type="submit">Send enquiry <span aria-hidden="true">↗</span></button>
        <p id="contact-feedback" role="status"></p>
      </form>
      ${directContact()}
    </section>
  </main>`;
}
const legal=(kind)=>({privacy:`<h2>Information we collect</h2><p>When you submit an assessment or enquiry, we collect the contact, location and project information you choose to share, plus a reference number and operational timestamps. Please do not submit government ID numbers, bank details or sensitive personal data in free-text fields.</p><h2>Why we use it</h2><p>We use your information to respond to your request, conduct a preliminary screening, coordinate project discussions you ask for and maintain security and audit records. We do not sell your personal data or publish your documents.</p><h2>Who may receive it</h2><p>We may share relevant project details with a technical partner only for a purpose we explain and with your permission. We do not share private buyer contacts or project documents publicly.</p><h2>Storage and choices</h2><p>When configured, assessment records are stored in a private Supabase database. Account documents use private storage with access controls. You can ask to access, correct or delete information by contacting us. Legal and record-retention requirements may apply.</p><h2>Security and contact</h2><p>We use access controls and secure connections. No online system can promise absolute security. For a privacy request, contact <a href="mailto:${esc(emailTo)}">${esc(emailTo)}</a>.</p><p>This draft describes intended platform practices and should be reviewed by Indian privacy counsel before public launch. Data protection obligations depend on applicable law and processing context.</p>`,terms:`<h2>What the platform does</h2><p>SegueCarbonCredits provides information, preliminary screening and facilitation. It is not a carbon credit issuer, government authority, registry, legal adviser or independent validator.</p><h2>No eligibility or earnings promise</h2><p>Submitting an enquiry or using the calculator does not confirm that a project qualifies, will be registered, will generate credits, attract a buyer or produce revenue.</p><h2>Partners and agreements</h2><p>Technical studies, project development, validation, verification, registry and buyer transactions may involve separate providers and contracts. Scope, responsibilities, data sharing, fees and commissions must be agreed in writing before work begins.</p><h2>Your responsibilities</h2><p>Provide information you are authorized to share. Confirm land, asset and stakeholder rights before project work. Do not rely on website content as legal, financial, tax or investment advice.</p><h2>Updates and contact</h2><p>We may update educational content as sources change. If you have a question about these terms, contact <a href="mailto:${esc(emailTo)}">${esc(emailTo)}</a>.</p><p>These draft terms are not a substitute for review by qualified Indian counsel before launch.</p>`,disclaimer:`<h2>Independent facilitator</h2><p>SegueCarbonCredits is an independent intermediary and facilitation partner. We are not operated by, endorsed by or affiliated with the Government of India, BEE, a registry or a carbon-credit programme.</p><h2>Preliminary information only</h2><p>Educational pages describe general concepts. The calculator requires your own credit-volume, price and cost assumptions. Its arithmetic is not an eligibility decision, verified inventory, market quotation, offer or financial forecast.</p><h2>Costs and commissions</h2><p>Technical studies, project development, validation, verification, registry, monitoring and transaction charges may apply. Brokerage fees or commissions will be disclosed in a separate written engagement. Third-party rates and market prices can change.</p><h2>Project outcomes</h2><p>Only the applicable programme can determine project eligibility and issue credits, after its procedures and verification requirements. A project may be delayed, rejected, produce fewer credits than expected or fail to find a buyer. Rights, benefit sharing and environmental and social safeguards require project-specific review.</p><h2>Dynamic regulatory information</h2><p>The India framework page links to official sources and shows a review date. Always confirm the latest government procedures and approved methodology before making decisions.</p><h2>Professional advice</h2><p>Obtain independent legal, financial, tax, technical and environmental advice for your circumstances. Website content is not a substitute.</p>`})[kind];
function legalPage(type){const title={privacy:'Privacy policy',terms:'Terms of use',disclaimer:'Service and estimate disclaimer'}[type];return `<main><section class="page-hero shell"><h1>${title}</h1><p>This information is pending legal review.</p></section><article class="legal-body shell">${legal(type)}</article></main>`;}
function notFound(){return `<main><section class="empty-workspace shell"><h1>Page not found</h1><p>The address may have changed. Return to the homepage or contact the team for help finding it.</p><div class="audit-receipt-actions">${btn('/','Return to the homepage')}${link('/contact','Contact our team','exp-text-link')}</div></section></main>`;}
function withExperience(page, visual, atEnd = false) {
  const markup = page().replace('<main>', '<main class="exp-route">');
  if (atEnd) return markup.replace('</main>', visual + '</main>');
  return markup.replace('</section>', '</section>' + visual);
}
const routes = {
  '/': home,
  '/about': AboutExperience,
  '/learn': learnPage,
  '/opportunities': opportunitiesPage,
  '/locations': locationsPage,
  '/process': processPage,
  '/measurement': measurementPage,
  '/india-framework': frameworkPage,
  '/buyers': () => withExperience(buyersPage, BuyerEcosystem()),
  '/services': servicesPage,
  '/calculator': calculatorPage,
  '/assessment': assessmentPage,
  '/login': loginPage,
  '/dashboard': () => dashboardPage(false),
  '/admin': () => dashboardPage(true),
  '/contact': contactPage,
  '/privacy': () => legalPage('privacy'),
  '/terms': () => legalPage('terms'),
  '/disclaimer': () => legalPage('disclaimer'),
};
let routeEvents, closeMobileNavigation;
const siteOrigin = $('meta[name="scc-site-origin"]')?.content;

function syncPageMetadata(path) {
  const {title,description,noindex}=pageMetadata(path);
  const activeTitle=locale==='hi'&&path==='/'?'अपनी कार्बन संभावना जानें · SegueCarbonCredits':title;
  document.title=activeTitle;
  const update=(key,value,attr='name')=>{
    let tag=$(`meta[${attr}="${key}"]`);
    if(!value) {tag?.remove();return;}
    if(!tag) {
      tag=document.createElement('meta');
      tag.setAttribute(attr,key);
      document.head.append(tag);
    }
    tag.content=value;
  };
  update('description',description);
  update('og:title',activeTitle,'property');
  update('og:description',description,'property');
  update('robots',noindex?'noindex':'');
  const publicUrl=siteOrigin&&!noindex?new URL(path,siteOrigin).href:'';
  let canonical=$('link[rel="canonical"]');
  if(publicUrl) {
    if(!canonical) {
      canonical=document.createElement('link');
      canonical.rel='canonical';
      document.head.append(canonical);
    }
    canonical.href=publicUrl;
  } else canonical?.remove();
  update('og:url',publicUrl,'property');
  update('og:image',publicUrl?new URL(socialImage,siteOrigin).href:'','property');
  update('og:image:alt',publicUrl?socialImageAlt:'','property');
  update('og:image:width',publicUrl?'1600':'','property');
  update('og:image:height',publicUrl?'899':'','property');
}

function render() {
  routeEvents?.abort();
  routeEvents = new AbortController();
  const path = pagePath(location.pathname);
  const view = Object.hasOwn(routes,path) ? routes[path] : notFound;
  document.documentElement.lang = locale === 'hi' && ['/','/assessment'].includes(path) ? 'hi' : 'en';
  syncPageMetadata(path);
  $('#app').innerHTML = header() + view() + footer();
  $('main').id='main-content';
  $('main').tabIndex=-1;
  document.body.classList.toggle('wizard-open',path==='/assessment');
  bind();
  bindExperience($('#app'), projects, states, routeEvents.signal);
  if (path === '/calculator') bindCalculator();
  if (path === '/learn') loadPublishedArticles();
  if (path === '/dashboard') mountWorkspace(false);
  if (path === '/admin') mountWorkspace(true);

}
function collect(form){return Object.fromEntries(new FormData(form).entries());}
const enquiryDrafts = new Map();
function bindEnquiryForm(form, submit) {
  if(!form)return;
  const draft=enquiryDrafts.get(form.id);
  if(draft) {
    for(const input of form.elements) {
      if(!Object.hasOwn(draft,input.name))continue;
      if(input.type==='checkbox')input.checked=Boolean(draft[input.name]);
      else input.value=draft[input.name];
    }
  }
  const save=()=>{
    const {website,reference,...data}=collect(form);
    enquiryDrafts.set(form.id,data);
  };
  form.addEventListener('input',save);
  form.addEventListener('change',save);
  form.addEventListener('reset',()=>enquiryDrafts.delete(form.id));
  form.addEventListener('submit',submit);
}
function bind() {
  $('[data-language-toggle]')?.addEventListener('click',toggleLanguage);
  closeMobileNavigation=bindMobileNavigation($('.menu-toggle'),$('#mobile-navigation'),routeEvents.signal);
  document.querySelectorAll('form:not(#calc-form)').forEach(enableInlineValidation);
  const assessmentForm=$('#assessment-form');
  const collectField=event=>{
    const input=event.target;
    if(input.name)assessment.data[input.name]=input.type==='checkbox'?input.checked:input.value;
    if(input.name==='resource')assessmentForm.querySelectorAll('.choice').forEach(choice=>choice.classList.toggle('selected',choice.querySelector('input').checked));
  };
  assessmentForm?.addEventListener('input',collectField);
  assessmentForm?.addEventListener('change',collectField);
  $('[data-prev]')?.addEventListener('click',()=>{
    if(isPending(assessmentForm))return;
    assessment.step=Math.max(0,assessment.step-1);
    renderWizardStep();
  });
  assessmentForm?.addEventListener('submit',submitWizard);
  bindEnquiryForm($('#contact-form'),submitContact);
  bindEnquiryForm($('#buyer-inquiry-form'),submitBuyerInquiry);
  const authForm=$('#auth-form');
  if(authForm) {
    const tabs=document.querySelectorAll('[data-auth-tab]');
    const applyMode=mode=>{
      const signup=mode==='signup';
      authForm.dataset.mode=mode;
      authForm.querySelector('.auth-submit').textContent=signup?'Create account':'Sign in';
      authForm.elements.password.autocomplete=signup?'new-password':'current-password';
      $('[data-reset]').hidden=signup;
      for(const tab of tabs) {
        tab.classList.toggle('active',tab.dataset.authTab===mode);
        tab.setAttribute('aria-pressed',String(tab.dataset.authTab===mode));
      }
    };
    applyMode(new URLSearchParams(location.search).get('mode')==='signup'?'signup':'signin');
    for(const tab of tabs) tab.addEventListener('click',()=>{
      if(isPending(authForm)||tab.dataset.authTab===authForm.dataset.mode)return;
      const url=new URL(location.href);
      if(tab.dataset.authTab==='signup')url.searchParams.set('mode','signup');
      else url.searchParams.delete('mode');
      history.pushState(history.state,'',url);
      applyMode(tab.dataset.authTab);
      showFeedback($('#auth-feedback'),'');
    });
    authForm.elements.email.addEventListener('input',event=>{loginEmail=event.target.value;});
    authForm.addEventListener('submit',submitAuth);
  }
  $('#password-reset-form')?.addEventListener('submit',completePasswordReset);
  $('[data-reset]')?.addEventListener('click',resetPassword);
  $('[data-logout]')?.addEventListener('click',logout);
}
function toggleLanguage(){const values=[...document.forms].map(form=>({id:form.id,values:Object.fromEntries(new FormData(form).entries())}));locale=locale==='hi'?'en':'hi';localStorage.setItem('scc_locale',locale);render();for(const saved of values){const form=$(`#${CSS.escape(saved.id)}`);if(!form)continue;for(const [name,value] of Object.entries(saved.values)){const controls=[...form.querySelectorAll(`[name="${CSS.escape(name)}"]`)];for(const input of controls){if(input.type==='checkbox')input.checked=value==='on';else if(input.type==='radio')input.checked=input.value===value;else input.value=value;input.dispatchEvent(new Event(input.tagName==='SELECT'||input.type==='checkbox'||input.type==='radio'?'change':'input',{bubbles:true}));}}}if($('#calc-form'))$('#calc-form').dispatchEvent(new Event('input',{bubbles:true}));}
function bindCalculator() {
  const form = $('#calc-form');
  const read = name => form.elements.namedItem(name).value;
  const update = () => {
    const costs = costFields.map(([name])=>Number(read(name)));
    const ready = ['quantity','price',...costFields.map(([name])=>name)].every(name=>form.elements.namedItem(name).validity.valid);
    const result = ready && scenario(read('quantity'),read('price'),costs.reduce((total,value)=>total+value,0));
    const format = value => result ? currency(value) : '—';
    $('#gross-value').textContent = format(result?.gross);
    $('#cost-value').textContent = format(result?.estimatedCosts);
    $('#net-value').textContent = format(result?.net);
    const scale = result ? Math.max(result.gross,result.estimatedCosts,1) : 1;
    $('#cost-bar').style.width = `${result ? result.estimatedCosts/scale*100 : 0}%`;
    $('#proceeds-bar').style.width = `${result ? Math.max(0,result.net)/scale*100 : 0}%`;
    $('.scenario-equation').textContent = result
      ? `${new Intl.NumberFormat('en-IN').format(result.quantity)} credits × ${currency(result.assumedPrice)} − ${currency(result.estimatedCosts)}${result.net < 0 ? '. Assumed costs exceed gross value.' : ''}`
      : 'Enter a valid estimated quantity and price. Add costs if known.';
    const selected = projects.find(project=>project[1]===read('project'));
    const meta = selected && pathwayIntelligence[selected[0]];
    $('#methodology-summary').innerHTML = meta ? `<a href="/opportunities#${selected[0]}" data-link class="exp-text-link">${esc(meta.methodology[0].name)} ↗</a><p>${esc(meta.eligibility)}</p>` : '';
    const area = read('area'),unit = read('unit'), normal = $('#area-normalization');
    if (!area || !unit) normal.textContent = 'Area is optional. It is only used for unit conversion.';
    else {
      const sqm = areaToSquareMetres(area,unit,read('state'),undefined,read('district'));
      normal.textContent = sqm === null ? 'A reviewed conversion is unavailable for this unit and location.' : `Approx. ${new Intl.NumberFormat('en-IN',{maximumFractionDigits:1}).format(sqm)} m². This is a unit conversion only.`;
    }
  };
  form.addEventListener('submit',event=>event.preventDefault());
  form.addEventListener('input',update);
  form.addEventListener('change',update);
  update();
}
const emailRule = value => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? 'Enter a complete email address.' : '';
const phoneRule = value => !/^\+?[0-9 ()-]{8,20}$/.test(value.trim()) ? 'Enter a phone number with 8 to 20 characters, using digits and an optional country code.' : '';
const requestError = error => error instanceof TypeError ? 'Unable to connect. Check your connection and try again.' : error.message;

async function submitForm(form, message, {label = 'Sending…', rules, button = form.querySelector('[type=submit]'), validate = form.elements, retry}, action) {
  if(isPending(form)||!validateFields(validate,rules))return;
  const submitAgain=retry||(()=>form.requestSubmit(button));
  showFeedback(message,label);
  await withPending(button,label,async()=>{
    try {
      const text=await action();
      if(text)showFeedback(message,text);
    } catch(error) {
      showFeedback(message,requestError(error),{error:true,retry:submitAgain});
    }
  },form);
}

async function sendEnquiry(endpoint,data,authenticated = false) {
  const headers={'content-type':'application/json'};
  if(authenticated) {
    if(!await ensureSession())throw new Error('Your sign-in expired. Sign in again before sending.');
    headers.Authorization=`Bearer ${auth.access_token}`;
  }
  const response=await fetch(`/api/${endpoint}`,{method:'POST',headers,body:JSON.stringify(data)});
  const result=await response.json().catch(()=>({}));
  if(!response.ok)throw new Error(result.error||'We could not send your enquiry. Please try again.');
  return result;
}

async function submitWizard(event) {
  event.preventDefault();
  const form=event.currentTarget;
  if(isPending(form)||!validateFields(form.elements,{email:emailRule,phone:phoneRule}))return;
  Object.assign(assessment.data,collect(form));
  if(assessment.step<6) {assessment.step++;renderWizardStep();return;}
  const data={...assessment.data,consent:form.elements.consent.checked};
  const message=$('#wizard-feedback');
  const signedIn=Boolean(auth?.access_token);
  // Keep the account requirement for retries after a rejected session.
  if(signedIn)assessment.requiresSignIn=true;
  await submitForm(form,message,{label:locale==='hi'?'सुरक्षित रूप से भेजा जा रहा है…':'Sending your enquiry…'},async()=>{
    if(assessment.requiresSignIn&&!auth?.access_token)throw new Error('Your sign-in expired. Sign in again before sending.');
    const result=await sendEnquiry('assessment',data,signedIn);
    if(!result.reference)throw new Error('We could not confirm your enquiry. Check your workspace before trying again.');
    assessment=newAssessment();
    if(!form.isConnected)return;
    routeEvents.abort();
    routeEvents=new AbortController();
    $('#app').innerHTML=header()+`<main id="main-content" tabindex="-1"><section class="success-page shell"><span class="success-icon" aria-hidden="true">✓</span><h1>Enquiry received.</h1>
      <p>The project team can now review the information you shared. Keep this reference if you need to follow up.</p>
      <div class="reference-card"><span>Your enquiry reference</span><b>${esc(result.reference)}</b></div>
      <div class="audit-receipt-actions">${signedIn?btn('/dashboard','Open your workspace'):btn('/process','See what happens next')}${link(`/contact?reference=${encodeURIComponent(result.reference)}`,'Ask about this enquiry ↗','exp-text-link')}</div>
      ${signedIn?'':'<p>To track a future enquiry in the workspace, sign in before submitting it.</p>'}</section></main>`+footer();
    bind();scrollToRouteTarget();
    const heading=$('main h1');heading.tabIndex=-1;heading.focus({preventScroll:true});
  });
  if(message?.isConnected&&assessment.requiresSignIn&&!auth?.access_token) {
    message.innerHTML=`Your sign-in expired. ${link('/login?return=%2Fassessment','Sign in and return to this assessment.')}`;
  }
}

async function submitContact(event) {
  event.preventDefault();
  const form=event.currentTarget;
  await submitForm(form,$('#contact-feedback'),{rules:{email:emailRule}},async()=>{
    const result=await sendEnquiry('contact',collect(form));
    if(!result.received)throw new Error('We could not confirm your message. Please try again.');
    form.reset();
    return 'Thank you. Your message has been received.';
  });
}

async function submitBuyerInquiry(event) {
  event.preventDefault();
  const form=event.currentTarget;
  await submitForm(form,$('#buyer-feedback'),{rules:{email:emailRule}},async()=>{
    const result=await sendEnquiry('buyer-inquiry',collect(form),Boolean(auth?.access_token));
    if(!result.reference)throw new Error('We could not confirm your enquiry. Please try again.');
    form.reset();
    return `Thanks. Your enquiry reference is ${result.reference}.`;
  });
}
async function authCall(path,body,{method='POST',token=''}={}) {
  if(!supaUrl||!supaKey)throw new Error('The secure account service is unavailable.');
  const response=await fetch(`${supaUrl}/auth/v1/${path}`,{
    method,
    headers:{'content-type':'application/json',apikey:supaKey,...(token?{Authorization:`Bearer ${token}`}:{})},
    body:JSON.stringify(body),
  });
  const data=await response.json().catch(()=>({}));
  if(!response.ok) {
    const error=new Error(data.msg||data.message||data.error_description||'Account request failed. Please try again.');
    error.status=response.status;
    throw error;
  }
  return data;
}

function setSession(data) {
  if(!data?.access_token||!data?.user?.id)throw new Error('Sign-in could not be confirmed. Please try again.');
  auth={...data,expires_at:Math.floor(Date.now()/1000)+(data.expires_in||3600)};
  localStorage.setItem('scc_session',JSON.stringify(auth));
}

function clearSession() {
  auth=null;
  localStorage.removeItem('scc_session');
}

let refreshPending;
async function ensureSession() {
  if(!auth?.access_token)return false;
  if(!auth.expires_at||auth.expires_at*1000>Date.now()+30000)return true;
  if(!auth.refresh_token) { clearSession(); return false; }
  if(!refreshPending) {
    const current=auth;
    refreshPending=authCall('token?grant_type=refresh_token',{refresh_token:current.refresh_token})
      .then(data=>{ if(auth!==current)return false;setSession(data);return true; })
      .catch(error=>{
        if(![400,401,403].includes(error.status))throw error;
        if(auth===current)clearSession();
        return false;
      })
      .finally(()=>{refreshPending=undefined;});
  }
  return refreshPending;
}

function signInTarget() {
  const destination=new URLSearchParams(location.search).get('return');
  if(!destination||!destination.startsWith('/')||destination.startsWith('//'))return '/dashboard';
  const target=new URL(destination,location.origin);
  return target.origin===location.origin&&['/dashboard','/admin','/assessment'].includes(target.pathname)?target.pathname+target.search:'/dashboard';
}

async function submitAuth(event) {
  event.preventDefault();
  const form=event.currentTarget, mode=form.dataset.mode||'signin';
  await submitForm(form,$('#auth-feedback'),{label:mode==='signup'?'Creating account…':'Signing in…'},async()=>{
    const data=await authCall(mode==='signup'?'signup':'token?grant_type=password',{email:form.elements.email.value.trim(),password:form.elements.password.value});
    if(mode==='signup'&&!data.access_token)return 'Check your email to confirm the account, then sign in.';
    setSession(data);
    loginEmail='';
    if(form.isConnected)go(signInTarget());
    else render();
  });
}

async function resetPassword() {
  const form=$('#auth-form'), email=form.elements.email, button=$('[data-reset]');
  await submitForm(form,$('#auth-feedback'),{label:'Sending reset link…',button,validate:[email],retry:resetPassword},async()=>{
    const redirect=encodeURIComponent(location.origin+'/login');
    await authCall(`recover?redirect_to=${redirect}`,{email:email.value.trim()});
    return 'If an account exists, password reset instructions are on the way.';
  });
}

function captureRecovery() {
  const fragment=new URLSearchParams(location.hash.slice(1));
  if(fragment.get('type')!=='recovery')return;
  recoveryToken=fragment.get('access_token')||'';
  loginNotice=recoveryToken?'':'This reset link is invalid or expired. Request a new link.';
  history.replaceState(history.state,'','/login');
}

async function completePasswordReset(event) {
  event.preventDefault();
  const form=event.currentTarget;
  if(!recoveryToken)return;
  const rules={confirm:value=>value!==form.elements.password.value?'The passwords do not match.':''};
  await submitForm(form,$('#auth-feedback'),{label:'Saving password…',rules},async()=>{
    await authCall('user',{password:form.elements.password.value},{method:'PUT',token:recoveryToken});
    recoveryToken='';clearSession();
    loginNotice='Password updated. Sign in with your new password.';
    if(form.isConnected)render();
  });
}

async function logout() {
  const token=auth?.access_token;
  clearSession();go('/login');
  if(token&&supaUrl&&supaKey)await fetch(`${supaUrl}/auth/v1/logout`,{method:'POST',headers:{apikey:supaKey,Authorization:`Bearer ${token}`}}).catch(()=>{});
}
async function rest(path, method='GET', body, prefer) {
  if (!await ensureSession()) throw new Error('Your session expired. Sign in again.');
  return fetch(`${supaUrl}/rest/v1/${path}`,{
    method,
    headers:{
      apikey:supaKey,Authorization:`Bearer ${auth.access_token}`,'content-type':'application/json',
      Prefer:prefer||(method==='POST'?'return=representation':'return=minimal'),
    },
    ...(body!==undefined?{body:JSON.stringify(body)}:{}),
  });
}

async function mountWorkspace(admin) {
  const root=$('[data-workspace]');
  if(!root||!auth?.access_token||!supaUrl||!supaKey) return;
  try {
    if(!await ensureSession()) { if(root.isConnected)render();return; }
    if(!root.isConnected) return;
    const request=(path,options={})=>rest(path,options.method,options.body,options.prefer);
    const storage=workspaceStorage({url:supaUrl,key:supaKey,request,session:async()=>{
      if(!await ensureSession())throw new Error('Your session expired. Sign in again.');
      return auth;
    }});
    await loadWorkspace(root,{admin,account:auth.user,request,storage,loadOpsPane,navigate:go,params:new URLSearchParams(location.search)});
  } catch (error) {
    if(!root.isConnected)return;
    root.innerHTML=`<div class="ws-message"><h2>Could not open workspace</h2><p>${esc(requestError(error))}</p>${retryButton('Retry workspace')}</div>`;
    $('[data-retry]',root).addEventListener('click',()=>{
      root.innerHTML=loadingState('Loading your workspace…');
      mountWorkspace(admin);
    });
  }
}

function loadOpsPane(host, view) {
  if(view==='buyer-inquiries') {
    host.innerHTML='<h2>Buyer enquiries</h2><div id="buyer-inquiry-list" class="record-list" role="region" aria-label="Buyer enquiries"></div>';
    return loadBuyerInquiries();
  }
  if(view==='buyers') {
    host.innerHTML=`<h2>Private buyer directory</h2><details class="audit-method-detail"><summary>Add a buyer record</summary><form id="buyer-manage-form" class="admin-inline-form">
      ${field('organization_name','Organization name','text',true)}
      ${selectField('category','Buyer category',['Corporate buyer','Compliance entity','Project aggregator','Trader or intermediary','International organization','Other'],true)}
      ${field('contact_email','Private contact email','email')}${areaField('requirements','Buyer requirements',false)}
      <label class="consent"><input type="checkbox" name="verified"><span>Mark as verified after due diligence. This record stays private.</span></label>
      <button class="button button-dark" type="submit">Add buyer record</button><p id="buyer-manage-feedback" role="status"></p>
    </form></details><div id="buyer-record-list" class="record-list"></div>`;
    const form=host.querySelector('#buyer-manage-form');
    enableInlineValidation(form);
    form.addEventListener('submit',saveBuyerRecord);
    return loadBuyers();
  }
  host.innerHTML=`<h2>Knowledge content</h2><details class="audit-method-detail"><summary>Add an article</summary><form id="article-manage-form" class="admin-inline-form">
    ${field('title','Article title','text',true)}${field('slug','URL slug','text',true)}${field('summary','Short description','text',true)}
    ${areaField('body','Article content',true)}
    <label class="consent"><input type="checkbox" name="published"><span>Publish this article to the knowledge hub.</span></label>
    <button class="button button-dark" type="submit">Save article</button><p id="article-manage-feedback" role="status"></p>
  </form></details><div id="article-record-list" class="record-list"></div>`;
  const form=host.querySelector('#article-manage-form');
  enableInlineValidation(form);
  form.addEventListener('submit',saveArticle);
  return loadArticles();
}
async function loadOpsList(host, path, name, renderRow, empty, addForm) {
  if(!host?.isConnected)return;
  host.innerHTML=loadingState(`Loading ${name}…`);
  try {
    const response=await rest(path);
    if(!response.ok)throw new Error(response.status===403?'Your role cannot view these records.':`Could not load ${name}.`);
    const rows=await response.json();
    if(!Array.isArray(rows))throw new Error(`Could not load ${name}.`);
    if(!host.isConnected)return;
    host.innerHTML=rows.length?rows.map(renderRow).join(''):`<div class="empty-record">${empty}</div>`;
    $('[data-open-list-form]',host)?.addEventListener('click',()=>{
      const form=$(addForm);
      form.closest('details').open=true;
      form.elements[0].focus();
    });
  } catch(error) {
    if(!host.isConnected)return;
    host.innerHTML=`<div class="setup-callout"><p role="status">${esc(requestError(error))}</p>${retryButton('Retry ' + name)}</div>`;
    $('[data-retry]',host).addEventListener('click',()=>loadOpsList(host,path,name,renderRow,empty,addForm));
  }
}

function loadBuyerInquiries() {
  return loadOpsList($('#buyer-inquiry-list'),'buyer_inquiries?select=*&order=created_at.desc','buyer enquiries',row=>`
    <article class="record-card"><div class="record-top"><span>${esc(row.status)}</span><time datetime="${esc(row.created_at)}">${new Date(row.created_at).toLocaleDateString('en-IN')}</time></div>
    <h3>${esc([row.inquiry?.organization||'Buyer enquiry',row.inquiry?.buyer_type].filter(Boolean).join(' · '))}</h3><p>${esc([row.inquiry?.name,row.inquiry?.email].filter(Boolean).join(' · '))}</p>
    <details><summary>View private requirements</summary><p>${esc(row.inquiry?.requirements||'No requirements recorded.')}</p></details></article>`,
  `<p>No buyer enquiries have been received.</p>${btn('/buyers#buyer-inquiry-form','View the buyer enquiry form','button button-outline button-small')}`);
}

function loadBuyers() {
  return loadOpsList($('#buyer-record-list'),'buyers?select=*&deleted_at=is.null&order=created_at.desc','buyer records',row=>`
    <article class="record-card"><div class="record-top"><span>${esc(row.category)}</span><span class="status-pill">${row.verified?'Admin verified':'Not yet verified'}</span></div>
    <h3>${esc(row.organization_name)}</h3><p>${esc(row.contact_details?.email||'Private contact not provided')}</p>
    <details><summary>View internal requirements</summary><p>${esc(row.requirements?.notes||'No requirements recorded.')}</p></details></article>`,
  '<p>No buyer records yet. Add an organization after due diligence.</p><button type="button" class="button button-dark button-small" data-open-list-form>Add a buyer record</button>','#buyer-manage-form');
}

async function saveBuyerRecord(event) {
  event.preventDefault();
  const form=event.currentTarget;
  await submitForm(form,$('#buyer-manage-feedback'),{label:'Saving buyer…'},async()=>{
    const data=collect(form);
    const response=await rest('buyers','POST',{
      organization_name:data.organization_name.trim(),category:data.category,verified:Boolean(data.verified),
      contact_details:data.contact_email?{email:data.contact_email.trim()}:{},requirements:{notes:data.requirements.trim()},created_by:auth.user.id,
    });
    if(!response.ok)throw new Error(response.status===403?'This account cannot add buyer records.':'Could not save the buyer record.');
    form.reset();
    if(form.isConnected)loadBuyers();
    return 'Buyer record saved privately.';
  });
}

function loadArticles() {
  return loadOpsList($('#article-record-list'),'articles?select=id,slug,title,status,updated_at&order=updated_at.desc','articles',row=>`
    <article class="record-card"><div class="record-top"><span>${esc(row.slug)}</span><span class="status-pill">${esc(row.status)}</span></div><h3>${esc(row.title)}</h3></article>`,
  '<p>No articles have been created. Start a draft for the knowledge hub.</p><button type="button" class="button button-dark button-small" data-open-list-form>Add an article</button>','#article-manage-form');
}

const articleSlug = value => value.toLowerCase().replace(/[^a-z0-9-]+/g,'-').replace(/^-+|-+$/g,'');

async function saveArticle(event) {
  event.preventDefault();
  const form=event.currentTarget;
  const rules={slug:value=>articleSlug(value)?'':'Include at least one letter or number in the slug.'};
  await submitForm(form,$('#article-manage-feedback'),{label:'Saving article…',rules},async()=>{
    const data=collect(form);
    const response=await rest('articles','POST',{
      slug:articleSlug(data.slug),title:data.title.trim(),summary:data.summary.trim(),body:data.body.trim().split(/\n\s*\n/),
      status:data.published?'published':'draft',published_at:data.published?new Date().toISOString():null,author_id:auth.user.id,
    });
    if(!response.ok)throw new Error(response.status===409?'This slug is already in use. Enter a different one.':'Could not save the article. Check your editor permissions and try again.');
    form.reset();
    if(form.isConnected)loadArticles();
    return 'Article saved.';
  });
}


document.addEventListener('click', event => {
  const anchor = event.target.closest('a[data-link]');
  if (!anchor || anchor.target || anchor.hasAttribute('download') || event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  const url = new URL(anchor.href);
  if (url.origin !== location.origin) return;
  event.preventDefault();
  closeMobileNavigation?.();
  go(url.pathname + url.search + url.hash);
});
window.addEventListener('popstate',()=>{relocateLegacySection();render();if(location.hash)requestAnimationFrame(scrollToRouteTarget);});
captureRecovery();
relocateLegacySection();
render();
if(location.hash)requestAnimationFrame(scrollToRouteTarget);
