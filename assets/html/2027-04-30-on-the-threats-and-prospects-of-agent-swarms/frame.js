(() => {
  const figure = document.querySelector('figure');
  const preference = matchMedia('(prefers-color-scheme: dark)');
  let parentRoot;
  try { if (parent !== window) parentRoot = parent.document.documentElement; } catch (_) {}
  function theme() {
    let color = preference.matches ? 'dark' : 'light';
    if (parentRoot && ['dark', 'light'].includes(parentRoot.dataset.theme)) color = parentRoot.dataset.theme;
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
  if (parentRoot) new MutationObserver(theme).observe(parentRoot, {attributes:true,attributeFilter:['data-theme']});
})();
