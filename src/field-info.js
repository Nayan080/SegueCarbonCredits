import { t } from './i18n.js';
import { marketHelp } from './market-messages.js';
import { bilingual,toolHelp } from './tools-copy.js';

export const fieldHelp = {
  asset_type: 'Choose the activity you want to assess. The activity determines which carbon credit methods may apply.',
  operational_status: 'Tell us whether the asset is planned, being installed, or already operating. If the method requires prior consideration, records from before commissioning can show that carbon finance was considered early.',
  state: 'Select the state or union territory where the activity takes place.',
  district: 'Enter the district where the activity takes place. The district helps us understand local conditions.',
  village: 'Enter the closest village or city so we can locate the site.',
  location: 'A rough location or nearby landmark is enough for the first review.',
  capacity: 'Give the approximate scale with a unit, such as tonnes per day, hectares, megawatts, or number of vehicles.',
  telemetry_readiness: 'Digital monitoring can use dated readings from calibrated meters, sensors, weighbridges, or other reliable records. Tell us what you already collect.',
  area: 'Enter the approximate size of the site. Area alone cannot tell you how many credits a project may generate.',
  unit: 'Choose the unit used to measure the area. The same numeric value means different areas in acres and hectares.',
  ownership: 'Say whether you own, lease, or have permission to use the land or asset.',
  land_use: 'Describe how the site is used today, such as cropland, pasture, or an industrial site.',
  land_records: 'Say what records are available, such as a lease, site map, or operating records. Keep personal documents private at this stage.',
  other_project: 'Tell us whether the site or activity is already part of another carbon project to help prevent double counting.',
  vegetation: 'Describe what already grows there or which practices are currently used. This helps establish a baseline.',
  proposed_activity: 'Describe what you plan to change or install as part of the project.',
  activity: 'Describe what you plan to change or install as part of the project.',
  duration: 'Enter the intended period in years. The applicable method sets any required minimum period.',
  applicant_role: 'Choose your relationship to the asset, such as owner, operator, developer, or an authorized representative.',
  interest: 'Choose the outcome you most want help with. You can explain other goals in the notes.',
  notes: 'Add any information that may help the review. Keep identity numbers and banking details out of the notes.',
  name: 'Enter the name you would like us to use when we reply.',
  full_name: 'Enter the name you would like us to use when we reply.',
  phone: 'Enter a number the project team can use to contact you. Include the country code if needed.',
  email: 'Use an email address you can access. Double-check the spelling before continuing.',
  password: 'Use at least eight characters. Choose a password that you use only for this account.',
  confirm: 'Enter your new password again to check that both entries match.',
  topic: 'Choose the subject that best matches your enquiry so it reaches the right team.',
  message: 'Explain what you need help with. Include your assessment reference if you have one.',
  project: 'Choose the pathway you want to model. The pathway is optional context for this estimate.',
  quantity: 'Enter your assumed annual credit quantity. One carbon credit represents one metric tonne of carbon dioxide equivalent (CO₂e).',
  price: 'Enter the assumed sale price in Indian rupees for one credit. Use your own price estimate.',
  development: 'Enter annual project preparation costs, such as feasibility work, documentation, and technical design.',
  monitoring: 'Enter annual costs for digital monitoring and independent validation or verification by a VVB.',
  facilitation: 'Enter the annual fee for grouping similar projects and supporting digital monitoring, reporting, and verification.',
  costs: 'Add other annual costs, such as registry, transaction, or project operating charges you have included in your estimate.',
};

const consentHelp = {
  'assessment-form': 'Under the DPDP Act 2023, this consent lets SegueCarbonCredits use your contact and project information to review this enquiry and reply. The privacy policy explains how to withdraw consent.',
  'contact-form': 'Your consent lets the team use the details you enter to respond to your message. See the privacy policy for your choices.',
};

const formSelector = '#assessment-form, #calc-form, #auth-form, #password-reset-form, #contact-form, #offer-form, #registry-filter, [data-estimator]';

export function bindFieldInfo(root, signal) {
  let active;
  let dismissTimer;

  const close = () => {
    window.clearTimeout(dismissTimer);
    if (!active) return;
    active.tooltip.hidden = true;
    active.button.setAttribute('aria-expanded', 'false');
    active.pinned = false;
    active = null;
  };

  function open(item) {
    window.clearTimeout(dismissTimer);
    if (active !== item) close();
    active = item;
    item.tooltip.hidden = false;
    item.button.setAttribute('aria-expanded', 'true');
    const anchor = item.button.getBoundingClientRect();
    const box = item.tooltip.getBoundingClientRect();
    const maxLeft = document.documentElement.clientWidth - box.width - 8;
    item.tooltip.style.left = `${Math.max(8, Math.min(anchor.left, maxLeft))}px`;
    item.tooltip.style.top = `${Math.max(8, anchor.bottom + 8 + box.height <= window.innerHeight
      ? anchor.bottom + 8 : anchor.top - box.height - 8)}px`;
  }

  for (const form of root.querySelectorAll(formSelector)) {
    for (const input of form.querySelectorAll('input[name]:not([type=hidden]), select[name], textarea[name]')) {
      const help = form.hasAttribute('data-estimator') ? toolHelp[input.name]&&bilingual(toolHelp[input.name])
        : form.id==='offer-form'||form.id==='registry-filter' ? marketHelp(input.name)
        : input.name === 'consent' ? consentHelp[form.id] : fieldHelp[input.name];
      const label = input.labels?.[0];
      if (!help || !label || label.closest('.honeypot')) continue;
      const caption = [...label.childNodes].find(node => node.nodeType === Node.TEXT_NODE && node.textContent.trim());
      const name = input.name === 'consent' ? t('Consent') : caption?.textContent.trim() || label.textContent.trim();
      if (caption) {
        const text = document.createElement('span');
        text.className = 'field-caption';
        caption.before(text);
        text.append(caption);
      }
      const wrapper = document.createElement('div');
      wrapper.className = 'field-with-info';
      if (label.classList.contains('consent')) wrapper.classList.add('field-with-consent-info');
      label.before(wrapper);
      wrapper.append(label);
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'field-info-button';
      button.setAttribute('aria-label', t('More information about {field}', { field:name }));
      button.setAttribute('aria-expanded', 'false');
      button.textContent = 'i';
      const tooltip = document.createElement('span');
      tooltip.id = `help-${form.id}-${input.name}`;
      tooltip.className = 'field-info-tooltip';
      tooltip.setAttribute('role','tooltip');
      tooltip.hidden = true;
      tooltip.textContent = t(help);
      if(input.dataset.infoSource) {
        const source=document.createElement('a');
        source.href=input.dataset.infoSource;
        source.target='_blank';
        source.rel='noopener noreferrer';
        source.textContent=input.dataset.infoLabel;
        tooltip.setAttribute('role','group');
        tooltip.append(' ',source);
      }
      button.setAttribute('aria-describedby', tooltip.id);
      const item = { button, tooltip, pinned:false, pointer:false };
      wrapper.append(button,tooltip);
      button.addEventListener('focus', () => { if (!item.pointer) open(item); });
      button.addEventListener('blur', event => { if (active === item && !item.pinned&&!tooltip.contains(event.relatedTarget)) close(); });
      tooltip.addEventListener('focusout',event=>{if(active===item&&!item.pinned&&!wrapper.contains(event.relatedTarget))close();});
      button.addEventListener('pointerenter', event => {
        if (event.pointerType === 'mouse') open(item);
      });
      const dismissHover = () => {
        if (active === item && !item.pinned && button !== document.activeElement) {
          dismissTimer = window.setTimeout(close,150);
        }
      };
      button.addEventListener('pointerleave', dismissHover);
      tooltip.addEventListener('pointerenter', () => window.clearTimeout(dismissTimer));
      tooltip.addEventListener('pointerleave', dismissHover);
      button.addEventListener('pointerdown', () => { item.pointer = true; });
      button.addEventListener('pointercancel', () => { item.pointer = false; });
      button.addEventListener('click', () => {
        item.pointer = false;
        if (item.pinned && active === item) {
          item.pinned = false;
          close();
        } else {
          item.pinned = true;
          open(item);
        }
      });
    }
  }

  document.addEventListener('pointerdown', event => {
    if (active && !active.button.contains(event.target) && !active.tooltip.contains(event.target)) close();
  }, { signal });
  document.addEventListener('keydown', event => {
    if (!active || event.key !== 'Escape') return;
    const restore=active.tooltip.contains(document.activeElement)?active.button:null;
    restore?.focus();
    close();
    event.preventDefault();
  }, { signal });
  window.addEventListener('scroll', () => { if (active) open(active); }, { passive:true, signal });
  window.addEventListener('resize', () => { if (active) open(active); }, { signal });
  signal.addEventListener('abort',close,{ once:true });
}
