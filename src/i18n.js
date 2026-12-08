export const languages = [
  ['hi','हिन्दी','Hindi','Devanagari'],
  ['en','English','English',''],
  ['as','অসমীয়া','Assamese','Bengali'],
  ['bn','বাংলা','Bengali','Bengali'],
  ['brx','बड़ो','Bodo','Devanagari'],
  ['doi','डोगरी','Dogri','Devanagari'],
  ['gu','ગુજરાતી','Gujarati','Gujarati'],
  ['kn','ಕನ್ನಡ','Kannada','Kannada'],
  ['ks','कॉशुर / کٲشُر','Kashmiri','Nastaliq Urdu',true],
  ['kok','कोंकणी','Konkani','Devanagari'],
  ['mai','मैथिली','Maithili','Devanagari'],
  ['ml','മലയാളം','Malayalam','Malayalam'],
  ['mni','ꯃꯩꯇꯩꯂꯣꯟ / মৈতৈলোন্','Manipuri / Meitei','Meetei Mayek'],
  ['mr','मराठी','Marathi','Devanagari'],
  ['ne','नेपाली','Nepali','Devanagari'],
  ['or','ଓଡ଼ିଆ','Odia','Oriya'],
  ['pa','ਪੰਜਾਬੀ','Punjabi','Gurmukhi'],
  ['sa','संस्कृतम्','Sanskrit','Devanagari'],
  ['sat','ᱥᱟᱱᱛᱟᱲᱤ','Santali','Ol Chiki'],
  ['sd','سنڌي / सिन्धी','Sindhi','Nastaliq Urdu',true],
  ['ta','தமிழ்','Tamil','Tamil'],
  ['te','తెలుగు','Telugu','Telugu'],
  ['ur','اردو','Urdu','Nastaliq Urdu',true],
];

const preferences = new Map(languages.map(language => [language[0],language]));
const storageKey = 'segue_lang';
const dictionaries = new Map();
export let locale = 'hi';

export function savedLanguage() {
  try {
    const saved = localStorage.getItem(storageKey) ?? localStorage.getItem('scc_locale');
    if (preferences.has(saved)) return saved;
  } catch {}
  return 'hi';
}

async function loadLanguage(code) {
  if (code === 'en' || dictionaries.has(code)) return;
  const { default: entries } = await import(`./locales/${code}.js`);
  dictionaries.set(code, entries);
}

export async function setLanguage(code, { persist = true } = {}) {
  if (!preferences.has(code)) return false;
  if (code !== 'en') await Promise.all([loadLanguage('hi'),loadLanguage(code)]);
  locale = code;
  if (typeof document !== 'undefined') {
    const [, , , script, rtl] = preferences.get(code);
    document.documentElement.lang = code;
    document.documentElement.dir = rtl ? 'rtl' : 'ltr';
    if (script) {
      const font = script === 'Nastaliq Urdu' ? 'Noto Nastaliq Urdu' : `Noto Sans ${script}`;
      document.documentElement.style.setProperty('--locale-font', `"${font}"`);
    } else {
      document.documentElement.style.removeProperty('--locale-font');
    }
  }
  if (persist) {
    try { localStorage.setItem(storageKey, code); } catch {}
  }
  return true;
}

export function t(message, variables = {}) {
  if (typeof message !== 'string') return message;
  const lookup = message.trim().replace(/\s+/gu,' ');
  if (locale === 'en' || !lookup) return interpolate(message, variables);
  const selected = dictionaries.get(locale);
  const hindi = dictionaries.get('hi');
  const translated = getMessage(selected, lookup) ?? getMessage(hindi, lookup);
  if (translated === undefined) return interpolate(message, variables);
  return message.match(/^\s*/u)[0] + interpolate(translated, variables) + message.match(/\s*$/u)[0];
}

const getMessage = (catalog, key) => catalog && Object.hasOwn(catalog, key) ? catalog[key] : undefined;
const interpolate = (message, variables) => message.replace(/\{(\w+)\}/g, (match, name) =>
  Object.hasOwn(variables, name) ? variables[name] : match);

const displayAttributes = ['alt','aria-label','placeholder','title'];
const excludedText = '[translate="no"], .language-options, textarea, script, style';

// The legacy page templates also display shared datasets with stable English values.
// Localize their visible text at the view boundary without changing submitted values.
export function localizeView(root) {
  if (locale === 'en') return;
  const translateDisplay = value => {
    const translated = t(value);
    if (translated !== value) return translated;
    return value.replace(/^(.*?)(\s*[↗→←]\s*)$/u, (_,copy,icon) => t(copy) + icon);
  };
  const translateAttribute = (element, name) => {
    const source = element.getAttribute(name);
    if (!source || element.closest(excludedText)) return;
    const result = translateDisplay(source);
    if (result !== source) element.setAttribute(name,result);
  };
  const translateText = node => {
    if (node.parentElement?.closest(excludedText)) return;
    const source = node.data;
    const result = translateDisplay(source);
    if (result === source) return;
    const option = node.parentElement?.closest('option');
    if (option && !option.hasAttribute('value')) option.value = option.text;
    node.data = result;
  };
  const visit = node => {
    if (node.nodeType === Node.TEXT_NODE) return translateText(node);
    if (node.nodeType !== Node.ELEMENT_NODE || node.closest(excludedText)) return;
    for (const attribute of displayAttributes) translateAttribute(node,attribute);
    for (const child of node.querySelectorAll('[alt],[aria-label],[placeholder],[title]')) {
      for (const attribute of displayAttributes) translateAttribute(child,attribute);
    }
    const walker = document.createTreeWalker(node,NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) translateText(walker.currentNode);
  };
  visit(root);
}

export function observeView(root, signal) {
  if (locale === 'en') return;
  const observer = new MutationObserver(changes => {
    // Writes made while translating do not need to be observed.
    observer.disconnect();
    const parents = new Set();
    for (const change of changes) {
      if (change.type === 'childList') {
        for (const node of change.addedNodes) if (node.isConnected) parents.add(node);
      } else if (change.target.isConnected) parents.add(change.target);
    }
    for (const node of parents) localizeView(node);
    observer.observe(root,options);
  });
  const options = { subtree:true, childList:true, characterData:true, attributes:true, attributeFilter:displayAttributes };
  localizeView(root);
  observer.observe(root,options);
  signal.addEventListener('abort',() => observer.disconnect(),{ once:true });
}

export function htmlText(message, variables) {
  return String(t(message, variables) ?? '').replace(/[&<>"']/g, char =>
    ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[char]);
}
