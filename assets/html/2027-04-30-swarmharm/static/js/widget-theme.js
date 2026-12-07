// Apply the article theme before the widget paints, including on direct links to a figure.
(() => {
  const root = document.documentElement;
  const system = window.matchMedia('(prefers-color-scheme: dark)');
  let article;
  try {
    if (window.parent !== window) article = window.parent.document.documentElement;
  } catch {
    // A cross-origin embed can only read its own color preference.
  }

  function updateLogos() {
    const src = 'static/images/models/kimi-' + root.dataset.theme + '.svg?v=1';
    document.querySelectorAll('[data-kimi-logo]').forEach(img => {
      if (img.getAttribute('src') !== src) img.setAttribute('src', src);
    });
  }

  function syncTheme() {
    let preference = article?.dataset.theme;
    if (!preference) {
      try { preference = localStorage.getItem('theme'); } catch { /* Storage can be unavailable in an embed. */ }
    }
    const theme = preference === 'dark' || preference === 'light' ? preference : system.matches ? 'dark' : 'light';
    if (root.dataset.theme === theme) return;
    root.dataset.theme = theme;
    root.style.colorScheme = theme;
    updateLogos();
    window.dispatchEvent(new CustomEvent('swarmharm-themechange', { detail: { theme } }));
  }

  syncTheme();
  document.addEventListener('DOMContentLoaded', updateLogos, { once: true });
  if (article) {
    new MutationObserver(syncTheme).observe(article, { attributes: true, attributeFilter: ['data-theme'] });
  } else {
    system.addEventListener('change', syncTheme);
    window.addEventListener('storage', event => {
      if (event.key === 'theme' || event.key === null) syncTheme();
    });
  }
})();
