// Keep Distill's generated links and use a native disclosure on smaller screens.
(() => {
  const contents = document.querySelector('d-article d-contents');
  const nav = contents?.querySelector('nav');
  const heading = nav?.querySelector('h3');
  if (!heading) return;

  const details = document.createElement('details');
  const summary = document.createElement('summary');
  summary.textContent = heading.textContent;
  nav.setAttribute('aria-label', heading.textContent);
  heading.remove();
  nav.replaceWith(details);
  details.append(summary, nav);

  const desktop = window.matchMedia('(min-width: 1280px)');
  details.open = desktop.matches;
  desktop.addEventListener('change', event => { details.open = event.matches; });
})();
