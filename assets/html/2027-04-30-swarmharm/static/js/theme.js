(() => {
  const root = document.documentElement;
  let initialTheme = 'light';
  try {
    if (localStorage.getItem('swarmharm-theme') === 'dark') initialTheme = 'dark';
  } catch {}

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

  apply(initialTheme);
  document.addEventListener('DOMContentLoaded', () => {
    apply(root.dataset.theme);
    document.querySelector('[data-theme-toggle]')?.addEventListener('click', () => {
      const selected = root.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('swarmharm-theme', selected); } catch {}
      apply(selected);
    });
  });
})();
