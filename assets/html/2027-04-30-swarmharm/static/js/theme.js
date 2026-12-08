(() => {
  const root = document.documentElement;
  const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');

  function savedTheme() {
    let preference;
    try { preference = localStorage.getItem('theme'); } catch {}
    if (preference === 'light' || preference === 'dark') return preference;
    return systemTheme.matches ? 'dark' : 'light';
  }

  function apply(theme) {
    if (root.dataset.theme !== theme) root.dataset.theme = theme;
    root.style.colorScheme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#111315' : '#ffffff');
    const button = document.querySelector('[data-theme-toggle]');
    if (button) {
      const label = `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`;
      button.hidden = false;
      button.setAttribute('aria-label', label);
      button.setAttribute('title', label);
      button.setAttribute('aria-pressed', String(theme === 'dark'));
    }
  }

  function syncTheme() { apply(savedTheme()); }

  syncTheme();
  systemTheme.addEventListener('change', syncTheme);
  window.addEventListener('storage', event => {
    if (event.key === 'theme' || event.key === null) syncTheme();
  });
  document.addEventListener('DOMContentLoaded', () => {
    apply(root.dataset.theme);
    document.querySelector('[data-theme-toggle]')?.addEventListener('click', () => {
      const selected = root.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('theme', selected); } catch {}
      apply(selected);
    });
  });
})();
