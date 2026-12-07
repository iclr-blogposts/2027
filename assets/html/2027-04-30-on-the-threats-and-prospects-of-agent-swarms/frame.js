(() => {
  const figure = document.querySelector('figure');
  const preference = matchMedia('(prefers-color-scheme: dark)');
  function theme() {
    let color = preference.matches ? 'dark' : 'light';
    try { color = parent.document.documentElement.dataset.theme || color; } catch (_) {}
    if (document.documentElement.dataset.theme === color) return;
    document.documentElement.dataset.theme = color;
    document.dispatchEvent(new Event('swarm-theme'));
  }
  function resize() {
    try { if (frameElement) frameElement.style.height = Math.ceil(figure.getBoundingClientRect().height + 3) + 'px'; } catch (_) {}
  }
  theme(); resize();
  new ResizeObserver(resize).observe(figure);
  preference.addEventListener('change', theme);
  try { new MutationObserver(theme).observe(parent.document.documentElement, {attributes:true,attributeFilter:['data-theme']}); } catch (_) {}
})();
