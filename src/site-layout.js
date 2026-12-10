import { htmlText } from './i18n.js';
import { languagePicker } from './language-picker.js';
import { esc, link } from './markup.js';
import { socialIcon } from './social-icons.js';
import { toolHtml as growth } from './tools-copy.js';
import { hasPage, pagePath } from './page-meta.js';
import { productAttribution } from './entity-copy.js';
import { uiIcon } from './ui-icons.js';

const groups = [
  {id:'pathways',label:'Pathways',items:[
    ['/opportunities','Explore pathways'],
    ['/locations','India state directory'],
    ['/process','How it works'],
  ]},
  {id:'tools',label:'Tools',items:[
    ['/verify-offer','Check an offer','Verify registry IDs, prices & compliance'],
    [hasPage('/calculators')?'/calculators':'/calculator','Calculators','Asset, Scope 1 & 2, event & freight estimators'],
    ['/widgets','Embeddable widgets'],
  ]},
  {path:'/buyers',label:'For buyers'},
  {id:'resources',label:'Resources',items:[
    ['/learn','Carbon credits 101'],
    ['/guides','Compliance guides'],
    ['/about','About'],
    ['/contact','Contact Us'],
  ]},
];

const chevron = uiIcon('chevron','nav-chevron');
const assessmentPath = '/assessment';

function navigation(pathname,mobile=false) {
  const matches = path => pagePath(path)===pathname;
  const directoryDetail = path => path==='/locations'&&pathname.startsWith('/locations/')&&hasPage(pathname);
  const navLink = ([path,label,subtitle],dropdown=false) => `<a data-link href="${path}"${dropdown?' role="menuitem"':''}${directoryDetail(path)?' aria-current="location"':''}>
    <span>${htmlText(label)}</span>${subtitle?`<small class="nav-subtitle">${htmlText(subtitle)}</small>`:''}</a>`;
  return groups.map(({id,path,label,items})=>{
    if(path)return matches(path)?'':navLink([path,label]);
    const links=items.filter(([href])=>hasPage(href)&&!matches(href));
    if(!links.length)return '';
    const active=items.some(([href])=>matches(href)||directoryDetail(href));
    const state=active?' data-nav-current':'';
    if(mobile)return `<details name="mobile-nav-group" class="nav-accordion"${active?' open':''}${state}>
      <summary>${htmlText(label)}${chevron}</summary><div class="nav-accordion-links">${links.map(item=>navLink(item)).join('')}</div></details>`;
    return `<div class="nav-group"${state}>
      <button id="nav-trigger-${id}" class="nav-trigger" type="button" aria-haspopup="menu" aria-expanded="false" aria-controls="nav-menu-${id}">${htmlText(label)}${chevron}</button>
      <div id="nav-menu-${id}" class="nav-dropdown" role="menu" aria-labelledby="nav-trigger-${id}" hidden>${links.map(item=>navLink(item,true)).join('')}</div></div>`;
  }).join('');
}

export function siteHeader(path) {
  const pathname=pagePath(path);
  return `<a class="skip-main" href="#main-content">${htmlText("Skip to main content")}</a>
    <div class="announcement"><span>${htmlText('Carbon project guidance for India')}</span>${languagePicker()}</div>
    <header class="site-header"><a href="/" data-link class="brand" aria-label="${htmlText("SegueCarbonCredits homepage")}"><span class="brand-mark" aria-hidden="true">S</span><span translate="no">segue<span class="brand-light">carboncredits</span></span></a>
      <button type="button" class="menu-toggle" aria-label="${htmlText("Open navigation")}" aria-expanded="false" aria-controls="mobile-navigation" aria-haspopup="dialog">${uiIcon('menu')}</button>
      <nav class="nav-links" aria-label="${htmlText("Main navigation")}">${navigation(pathname)}</nav>
      ${pathname===assessmentPath?'':`<div class="nav-actions">
        <a href="${assessmentPath}" data-link class="button button-dark button-small nav-assessment">
          <span class="nav-assessment-full">${htmlText('Check your potential')}</span>
          <span class="nav-assessment-compact">${htmlText('Assess')}</span>
          ${uiIcon('arrow','nav-assessment-arrow')}
        </a>
      </div>`}
    </header>
    <dialog class="mobile-navigation" id="mobile-navigation" aria-labelledby="mobile-navigation-title">
      <div class="mobile-navigation-panel"><div class="mobile-navigation-title"><h2 id="mobile-navigation-title">${htmlText("Menu")}</h2><button type="button" class="text-button" data-menu-close autofocus aria-label="${htmlText("Close navigation")}">${uiIcon('close')}</button></div>
      <nav aria-label="${htmlText("Main navigation")}">${navigation(pathname,true)}</nav></div>
    </dialog>`;
}
export function contactEmailLink(emailTo, className = '') {
  return emailTo ? link(`mailto:${esc(emailTo)}`,esc(emailTo),className) : '';
}

export function socialContactLinks(socialLinks, showIcons = false) {
  if (!socialLinks?.length) return '';
  return `<nav class="contact-socials${showIcons?' footer-socials':''}" aria-label="${htmlText("SegueIT social media")}">${socialLinks.map(({name,url})=>
    `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer" aria-label="${htmlText('SegueIT on {network}',{network:name})}">${(showIcons&&socialIcon(name))||`<span translate="no">${esc(name)}</span>`}</a>`).join('')}</nav>`;
}

export function siteFooter({contactEmail,socialLinks},signedIn=false) {
  return `<footer class="footer">
    <div class="footer-top">
      <div class="footer-brand"><a href="/" data-link class="brand brand-inverse" aria-label="${htmlText("SegueCarbonCredits homepage")}"><span class="brand-mark" aria-hidden="true">S</span><span translate="no">segue<span class="brand-light">carboncredits</span></span></a><p>${htmlText("Carbon project guidance for India.")}</p>${socialContactLinks(socialLinks,true)}<div class="footer-contact">${link('/contact',htmlText('Contact Us'))}${contactEmailLink(contactEmail)}${signedIn?link('/dashboard',htmlText('My workspace')):''}</div></div>
      <div class="footer-col"><h2>${htmlText("Pathways")}</h2>${link('/opportunities',htmlText('Project pathways'))}${link('/locations',htmlText('Explore by location'))}${link('/process',htmlText('The project journey'))}${link('/measurement',htmlText('How carbon is measured'))}${link('/services',htmlText('Our services'))}${link('/assessment',htmlText('Project assessment'))}</div>
      <div class="footer-col"><h2>${htmlText("Tools")}</h2>${link('/verify-offer',htmlText('Check an offer'))}${link('/calculator',htmlText('Scenario calculator'))}${link('/calculators',htmlText('Calculators'))}${link('/widgets',growth('widgets'))}${link('/buyers',htmlText('For credit buyers'))}</div>
      <div class="footer-col"><h2>${htmlText("Resources")}</h2>${link('/learn',htmlText('Learn the basics'))}${link('/india-framework',htmlText('India’s framework'))}${link('/guides',growth('guides'))}${link('/about',htmlText('About Segue'))}${link('/privacy',htmlText('Privacy policy'))}${link('/terms',htmlText('Terms of use'))}</div>
    </div>
    <div class="footer-bottom"><span translate="no">© ${new Date().getFullYear()} ${htmlText("SegueCarbonCredits")}</span><span>${productAttribution()}</span>${link('/disclaimer',htmlText('Service & estimate disclaimer'))}<span>${htmlText("Digital MRV and grouped-project aggregation. Programme authorities issue credits.")}</span></div>
  </footer>`;
}
