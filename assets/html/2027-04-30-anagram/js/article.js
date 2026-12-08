(() => {
  const story = document.querySelector('d-article');
  if (!story) return;
  if (new URLSearchParams(window.location.search).get('edits') === '1') {
    story.setAttribute('data-show-edits', '');
  }

  // A horizontally scrollable table pins its header to its own scrollport.
  // Account for the part of that scrollport above the visible page.
  const visibleTables = new Set();
  const navbar = document.querySelector('nav.fixed-top');
  let frame = 0;
  function positionHeaders() {
    frame = 0;
    const top = Math.max(0, navbar?.getBoundingClientRect().bottom ?? 0);
    const offsets = Array.from(visibleTables, region => {
      const head = region.querySelector('thead');
      const distance = top - region.getBoundingClientRect().top - region.clientTop;
      const limit = region.clientHeight - head.offsetHeight;
      return [region, Math.round(Math.max(0, Math.min(distance, limit))) + 'px'];
    });
    for (const [region, offset] of offsets) {
      if (region.style.getPropertyValue('--table-head-offset') !== offset)
        region.style.setProperty('--table-head-offset', offset);
    }
  }
  function queueHeaders() {
    if (!frame) frame = requestAnimationFrame(positionHeaders);
  }
  const visibility = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (isIntersecting) visibleTables.add(target);
      else visibleTables.delete(target);
    }
    queueHeaders();
  });
  const sizes = new ResizeObserver(queueHeaders);
  for (const region of story.querySelectorAll('.table-wrap, .ab-table-scroll, .pg-scroll')) {
    if (!region.querySelector(':scope > table > thead')) continue;
    visibility.observe(region);
    sizes.observe(region);
  }
  if (navbar) sizes.observe(navbar);
  document.addEventListener('scroll', queueHeaders, {passive: true});
  window.addEventListener('resize', queueHeaders);

  // Only rank tables where a column has the same measurement on every row.
  const collator = new Intl.Collator('en', {numeric: true, sensitivity: 'base'});
  const sortStatus = document.createElement('p');
  sortStatus.className = 'sort-status';
  sortStatus.setAttribute('role','status');
  story.append(sortStatus);
  for (const table of story.querySelectorAll('.rankable table')) {
    const body = table.tBodies[0];
    table.id = table.caption.id + '-scores';
    const headers = Array.from(table.tHead.rows[table.tHead.rows.length - 1].cells);
    function sortBy(button) {
      const header = button.closest('th');
      const direction = header.getAttribute('aria-sort') === 'ascending' ? 'descending' : 'ascending';
      for (const cell of headers) cell.removeAttribute('aria-sort');
      header.setAttribute('aria-sort',direction);
      const rows = Array.from(body.rows, row => {
        const value = row.cells[header.cellIndex].textContent.trim();
        return {row,value:header.dataset.type === 'number' ? Number(value.replaceAll(',','')) : value};
      });
      rows.sort((a,b) => (direction === 'ascending' ? 1 : -1) * (header.dataset.type === 'number' ? a.value-b.value : collator.compare(a.value,b.value)));
      for (const {row} of rows) body.append(row);
      sortStatus.textContent = button.getAttribute('aria-label') + ', ' + direction + ', ' + rows.length + ' rows.';
    }
    for (const header of headers) {
      const name=header.textContent.trim();
      if (['Human / Mixed / AI', 'Human / Assisted / Generated'].includes(name)) continue;
      header.dataset.type = ['Task','Detector','Generator','Release date','Exposure','Included in training?','Service'].includes(name) || header.cellIndex === 0 ? 'text' : 'number';
      const button = document.createElement('button');
      button.type='button';
      button.className='sort-score';
      const columnLabel = body.rows[0]?.cells[header.cellIndex]?.dataset.label || name;
      button.setAttribute('aria-label', 'Sort by ' + columnLabel);
      button.append(...header.childNodes);
      const indicator = document.createElement('span');
      indicator.setAttribute('aria-hidden','true');
      indicator.className = 'sort-indicator';
      button.append(indicator);
      button.setAttribute('commandfor',table.id);
      button.setAttribute('command','--sort');
      header.replaceChildren(button);
      if (!('commandForElement' in HTMLButtonElement.prototype)) button.addEventListener('click', () => sortBy(button));
    }
    table.addEventListener('command', event => {
      if (event.command === '--sort') sortBy(event.source);
    });
  }
})();
