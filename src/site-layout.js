import { htmlText } from './i18n.js';
import { languagePicker } from './language-picker.js';
import { esc, link } from './markup.js';
import { socialIcon } from './social-icons.js';
import { marketText } from './market-messages.js';
import { toolHtml as growth } from './tools-copy.js';

export function siteHeader(pathname, signedIn) {
  const navigation = [['/opportunities','Explore pathways'],['/learn','Carbon credits 101'],['/process','How it works'],['/about','About'],['/buyers','For buyers']]
    .map(([path,name])=>`<a data-link href="${path}"${pathname===path?' aria-current="page"':''}>${htmlText(name)}</a>`).join('')
    + `<a data-link href="/verify-offer"${pathname==='/verify-offer'?' aria-current="page"':''}>${esc(marketText('verify'))}</a>
      <a data-link href="/calculators"${pathname==='/calculators'?' aria-current="page"':''}>${growth('calculatorsNav')}</a>`;
  const contactCurrent = pathname==='/contact' ? ' aria-current="page"' : '';
  const navAction = signedIn
    ? link('/dashboard',htmlText('My workspace'),'nav-login')
    : `<a class="nav-login" href="/contact" data-link${contactCurrent}>${htmlText('Contact Us')}</a>`;
  return `<a class="skip-main" href="#main-content">${htmlText("Skip to main content")}</a>
    <div class="announcement"><span>${htmlText('Carbon project guidance for India')}</span>${languagePicker()}</div>
    <header class="site-header"><a href="/" data-link class="brand" aria-label="${htmlText("SegueCarbonCredits homepage")}"><span class="brand-mark" aria-hidden="true">S</span><span translate="no">segue<span class="brand-light">carboncredits</span></span></a>
      <button type="button" class="menu-toggle" aria-label="${htmlText("Open navigation")}" aria-expanded="false" aria-controls="mobile-navigation" aria-haspopup="dialog">☰</button>
      <nav class="nav-links" aria-label="${htmlText("Main navigation")}">${navigation}</nav>
      <div class="nav-actions">${navAction}
        <a href="/assessment" data-link class="button button-dark button-small nav-assessment">
          <span class="nav-assessment-full">${htmlText('Check your potential')}</span>
          <span class="nav-assessment-compact">${htmlText('Assess')}</span>
          <span class="nav-assessment-arrow" aria-hidden="true">↗</span>
        </a>
      </div>
    </header>
    <dialog class="mobile-navigation" id="mobile-navigation" aria-labelledby="mobile-navigation-title">
      <div class="mobile-navigation-panel"><div class="mobile-navigation-title"><h2 id="mobile-navigation-title">${htmlText("Menu")}</h2><button type="button" class="text-button" data-menu-close autofocus aria-label="${htmlText("Close navigation")}">×</button></div>
      <nav aria-label="${htmlText("Main navigation")}">${navigation}${navAction}</nav></div>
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

export function siteFooter({contactEmail,socialLinks}) {
  return `<footer class="footer">
    <div class="footer-top">
      <div class="footer-brand"><a href="/" data-link class="brand brand-inverse" aria-label="${htmlText("SegueCarbonCredits homepage")}"><span class="brand-mark" aria-hidden="true">S</span><span translate="no">segue<span class="brand-light">carboncredits</span></span></a><p>${htmlText("Carbon project guidance for India.")}</p>${socialContactLinks(socialLinks,true)}</div>
      <div class="footer-col"><h2>${htmlText("Explore")}</h2>${link('/about',htmlText('About Segue'))}${link('/opportunities',htmlText('Project pathways'))}${link('/locations',htmlText('Explore by location'))}${link('/learn',htmlText('Learn the basics'))}${link('/measurement',htmlText('How carbon is measured'))}${link('/process',htmlText('The project journey'))}${link('/india-framework',htmlText('India’s framework'))}${link('/calculator',htmlText('Scenario calculator'))}</div>
      <div class="footer-col"><h2>${htmlText("Work with us")}</h2>${link('/services',htmlText('Our services'))}${link('/buyers',htmlText('For credit buyers'))}${link('/assessment',htmlText('Project assessment'))}${link('/contact',htmlText('Contact Us'))}${contactEmailLink(contactEmail)}</div>
      <div class="footer-col"><h2>${htmlText("Policies")}</h2>${link('/disclaimer',htmlText('Service & estimate disclaimer'))}${link('/privacy',htmlText('Privacy policy'))}${link('/terms',htmlText('Terms of use'))}
        ${link('/widgets',growth('widgets'))}${link('/guides',growth('guides'))}</div>
    </div>
    <div class="footer-bottom"><span translate="no">© ${new Date().getFullYear()} ${htmlText("SegueCarbonCredits")}</span><span>${htmlText("Digital MRV and grouped-project aggregation. Programme authorities issue credits.")}</span></div>
  </footer>`;
}
