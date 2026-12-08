// Same-origin embeds follow the site's actual toggle; standalone previews
// follow the operating system. Only colours change, never widget data/state.
(() => {
  const root = document.documentElement;
  const preference = window.matchMedia('(prefers-color-scheme: dark)');
  const palettes = {
    light: [[247,249,251],[237,244,248],[224,236,245],[207,225,238],[187,211,230],[162,194,218]],
    dark: [[31,43,55],[35,51,66],[40,61,79],[46,72,94],[53,84,109],[60,96,124]]
  };
  let siteRoot;
  try {
    if (window.parent !== window) siteRoot = window.parent.document.documentElement;
  } catch (_) { /* A cross-origin standalone embed uses the system preference. */ }
  let mode;
  window.widgetTheme = {
    get mode() { return mode; },
    get palette() { return palettes[mode]; },
    get positive() { return getComputedStyle(root).getPropertyValue('--widget-positive-sample').trim(); },
    get negative() { return getComputedStyle(root).getPropertyValue('--widget-negative-sample').trim(); }
  };
  const sync = () => {
    const siteTheme = siteRoot?.getAttribute('data-theme');
    const next = siteTheme === 'dark' || siteTheme === 'light'
      ? siteTheme : preference.matches ? 'dark' : 'light';
    if (next === mode) return;
    mode = next;
    root.dataset.widgetTheme = mode;
    window.dispatchEvent(new Event('widgetthemechange'));
  };
  if (siteRoot) new MutationObserver(sync).observe(siteRoot, {
    attributes: true, attributeFilter: ['data-theme']
  });
  preference.addEventListener('change', sync);
  sync();
})();
