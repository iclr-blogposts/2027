// Distill puts the popup and its contents in two different shadow trees.
(() => {
  const contentStyle = new CSSStyleSheet();
  contentStyle.replaceSync(`
    ul li { padding: 14px 18px; font-size: 0.8125rem; line-height: 1.5; }
    li strong { display: block; font-size: 0.9375rem; font-weight: 600; line-height: 1.35; margin-bottom: 5px; }
    li .authors { opacity: 0.8; }
    li footer { display: flex; align-items: baseline; gap: 12px; margin-top: 7px; font-size: 0.75rem; }
    li footer a { text-decoration: underline !important; text-underline-offset: 2px; }
  `);
  const panelStyle = new CSSStyleSheet();
  panelStyle.replaceSync(`
    .container { width: min(27rem, calc(100% - 1.5rem)); margin-left: clamp(0.75rem, var(--cite-left), calc(100% - min(27rem, calc(100% - 1.5rem)) - 0.75rem)); }
    .panel { border-radius: 6px; box-shadow: 0 4px 16px rgb(0 0 0 / 9%); }
  `);

  // Distill renders the end list asynchronously and treats BibTeX's "others" as a surname.
  let bibliography;
  function formatReferences() {
    if (!bibliography) {
      bibliography = new Map();
      for (const cite of document.querySelectorAll('d-article d-cite')) {
        cite.entries?.forEach((entry, index) => bibliography.set(cite.keys[index], entry));
      }
    }
    for (const item of document.querySelectorAll('d-citation-list .references > li')) {
      const entry = bibliography.get(item.id);
      const lineBreak = item.querySelector('br');
      if (!entry?.author || !lineBreak) continue;
      const title = item.querySelector('.title');
      if (title) title.textContent = entry.title.replace(/^\{(.*)\}$/s, '$1');
      const authors = entry.author.replace(/[{}]/g, '').replace(/ and (?:others|et al\.?)$/, ' and et al.').split(' and ');
      const byline = authors.join(', ');
      const text = entry.year ? byline + ' (' + entry.year + ').' : byline;
      lineBreak.nextSibling.textContent = text;
    }
  }
  document.addEventListener('onBibliographyChanged', event => {
    bibliography = event.detail;
    queueMicrotask(formatReferences);
  });
  document.addEventListener('onCiteKeyChanged', () => queueMicrotask(formatReferences));
  window.addEventListener('load', formatReferences, { once: true });
  formatReferences();

  function formatPreview(event) {
    const cite = event.target.closest?.('d-article d-cite');
    const hover = cite?.shadowRoot?.querySelector('d-hover-box');
    if (!hover?.shadowRoot || !cite.entries.length) return;

    if (!cite.shadowRoot.adoptedStyleSheets.includes(contentStyle)) {
      cite.shadowRoot.adoptedStyleSheets.push(contentStyle);
      hover.shadowRoot.adoptedStyleSheets.push(panelStyle);
    }
    // Measure coordinates in the popup's own containing block after Distill opens it.
    if (hover.getClientRects().length) {
      hover.style.setProperty('--cite-left', (cite.getBoundingClientRect().left - hover.getBoundingClientRect().left) + 'px');
    }
    hover.querySelectorAll('li').forEach((item, index) => {
      const entry = cite.entries[index];
      const title = item.querySelector('strong');
      const firstBreak = item.querySelector('br');
      if (!entry || !title || !firstBreak) return;
      const link = item.querySelector('a');
      const authors = document.createElement('div');
      authors.className = 'authors';
      // Keep the template's abbreviated names, including their original accents.
      let names = firstBreak.nextSibling?.textContent || '';
      if (entry.year && names.endsWith(entry.year + '. ')) names = names.slice(0, names.lastIndexOf(entry.year)).trimEnd();
      authors.textContent = names.replace(/[{}]/g, '').replace(/, (?:e\. al|others)\./, ', et al.').replace(/\bundefined\./g, '').trim();
      title.textContent = title.textContent.replace(/^\{(.*)\}$/s, '$1');
      const details = document.createElement('footer');
      if (entry.year) details.append(entry.year);
      if (link) {
        link.textContent = link.textContent.replace(/^\[|\]$/g, '');
        details.append(link);
      }
      item.replaceChildren(title, authors, details);
    });
  }
  document.addEventListener('mouseover', formatPreview);
  document.addEventListener('touchstart', formatPreview, { passive: true });
})();
