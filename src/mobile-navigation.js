export function bindMobileNavigation(toggle, dialog, signal) {
  if (!toggle || !dialog) return;
  const narrow = matchMedia('(max-width: 1080px)');
  const close = () => {
    if (dialog.open) dialog.close();
    document.documentElement.classList.remove('menu-open');
    toggle.setAttribute('aria-expanded','false');
  };
  toggle.addEventListener('click', () => {
    dialog.showModal();
    document.documentElement.classList.add('menu-open');
    toggle.setAttribute('aria-expanded','true');
  });
  dialog.querySelector('[data-menu-close]').addEventListener('click',close);
  dialog.addEventListener('close',close);
  dialog.addEventListener('click', event => { if (event.target === dialog) close(); });
  dialog.addEventListener('keydown', event => {
    if (event.key !== 'Tab') return;
    const targets = dialog.querySelectorAll('button, a[href]');
    const first = targets[0], last = targets[targets.length-1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
  narrow.addEventListener('change', event => { if (!event.matches) close(); }, {signal});
  signal.addEventListener('abort',close,{once:true});
  return close;
}
