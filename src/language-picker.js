import { uiIcon } from './ui-icons.js';
import { htmlText, languages, locale, t } from './i18n.js';

const label = ([code,native,english]) => code === 'en' ? '<span lang="en">English</span>'
  : `<bdi lang="${code}">${native}</bdi> <bdi lang="en">(${english})</bdi>`;

export function languagePicker() {
  const current = languages.find(([code]) => code === locale);
  return `<div class="language-picker">
    <button type="button" data-language-toggle aria-controls="language-menu" aria-expanded="false"
      aria-label="${htmlText('Change language')}">
      <bdi>${current[1]}</bdi>${uiIcon('chevron')}
    </button>
    <section id="language-menu" class="language-menu" hidden aria-label="${htmlText('Languages')}">
      <label for="language-search">${htmlText('Search languages')}</label>
      <input id="language-search" type="search" autocomplete="off" dir="auto">
      <ul class="language-options"></ul>
      <p data-language-empty role="status" hidden>${htmlText('No matching languages.')}</p>
      <p data-language-status role="status"></p>
    </section>
  </div>`;
}

export function bindLanguagePicker(root, changeLanguage, signal) {
  const toggle = root.querySelector('[data-language-toggle]');
  const menu = root.querySelector('#language-menu');
  const search = menu.querySelector('#language-search');
  const options = menu.querySelector('.language-options');
  let choices = [];
  const status = menu.querySelector('[data-language-status]');
  const close = (restoreFocus = false) => {
    menu.hidden = true;
    toggle.setAttribute('aria-expanded','false');
    if (restoreFocus) toggle.focus();
  };
  const filter = () => {
    const query = search.value.normalize('NFC').trim().toLowerCase();
    let matches = 0;
    for (const button of choices) {
      const searchable = `${button.dataset.locale} ${button.textContent}`.normalize('NFC').toLowerCase();
      button.parentElement.hidden = !searchable.includes(query);
      if (!button.parentElement.hidden) matches++;
    }
    menu.querySelector('[data-language-empty]').hidden = Boolean(matches);
  };
  toggle.addEventListener('click', () => {
    if (!menu.hidden) return close(true);
    if (!choices.length) {
      options.innerHTML = languages.map(language => {
        const [code] = language;
        return `<li><button type="button" dir="auto" data-locale="${code}"
          aria-pressed="${code === locale}">${label(language)}</button></li>`;
      }).join('');
      choices = [...options.querySelectorAll('[data-locale]')];
    }
    search.value = '';
    status.textContent = '';
    filter();
    menu.hidden = false;
    toggle.setAttribute('aria-expanded','true');
    search.focus();
  });
  search.addEventListener('input', filter);
  menu.addEventListener('click', async event => {
    const button = event.target.closest('[data-locale]');
    if (!button || menu.getAttribute('aria-busy') === 'true') return;
    if (button.dataset.locale === locale) return close(true);
    menu.setAttribute('aria-busy','true');
    status.textContent = t('Loading language…');
    try {
      await changeLanguage(button.dataset.locale);
    } catch {
      status.textContent = t('Unable to load this language. Please try again.');
    } finally {
      menu.removeAttribute('aria-busy');
    }
  });
  root.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || menu.hidden) return;
    event.preventDefault();
    close(true);
  });
  document.addEventListener('pointerdown', event => {
    if (!root.contains(event.target)) close();
  }, { signal });
}
