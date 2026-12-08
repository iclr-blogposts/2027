// Keep the source's author names, publication details and destination in the Distill UI.
(() => {
  function authorLabel(author) {
    // An institutional author's braces may contain the word "and" or a comma.
    const names = author.split(/\s+and\s+(?![^{}]*\})/).map(name => {
      if (name.startsWith('{') && name.endsWith('}')) return name.slice(1, -1);
      const comma = name.indexOf(',');
      return comma < 0 ? name : name.slice(comma + 1).trim() + ' ' + name.slice(0, comma);
    });
    if (names[names.length - 1] === 'others') return names.slice(0, -1).join(', ') + ' et al.';
    return names.join(', ');
  }

  function formatRow(row, entry) {
    if (!row || !entry?.author) return;
    const details = row.querySelector('br')?.nextSibling;
    if (!details || details.nodeType !== Node.TEXT_NODE) return;
    const publication = entry.note?.includes(entry.year)
      ? entry.note
      : [entry.year && entry.year + '.', entry.journal || entry.publisher, entry.note].filter(Boolean).join(' ');
    const author = authorLabel(entry.author);
    details.textContent = author + (author.endsWith('.') ? ' ' : '. ') + publication;
    const source = row.querySelector('a');
    if (source && entry.url) {
      source.href = entry.url;
      source.textContent = /\/pdf\/|\.pdf(?:[#?]|$)/i.test(entry.url) ? '[PDF]' : '[link]';
    }
  }

  function formatReferences() {
    for (const citation of document.querySelectorAll('d-article d-cite')) {
      if (!citation.entries) continue;
      const popupRows = citation.shadowRoot?.querySelectorAll('d-hover-box li');
      citation.entries.forEach((entry, index) => {
        formatRow(document.getElementById(citation.keys[index]), entry);
        formatRow(popupRows?.[index], entry);
      });
    }
  }

  // Distill can populate citations after the article has finished loading.
  document.addEventListener('onBibliographyChanged', () => queueMicrotask(formatReferences));
  window.addEventListener('load', formatReferences, { once: true });
  formatReferences();
})();

