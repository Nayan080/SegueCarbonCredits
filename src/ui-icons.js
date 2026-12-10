const paths = {
  arrow: 'M3 11 11 3M5 3h6v6',
  chevron: 'm3 5 4 4 4-4',
  menu: 'M2 3h10M2 7h10M2 11h10',
  close: 'm3 3 8 8M11 3l-8 8',
};

export function uiIcon(name, className = '') {
  return `<svg class="ui-icon ${className}" width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="${paths[name]}"/></svg>`;
}

export const arrowLabel = label => label.replace(/\s*↗\s*$/u, '') + ' ' + uiIcon('arrow');
export const summaryLabel = label => `<summary class="ui-disclosure"><span>${label}</span>${uiIcon('chevron')}</summary>`;
