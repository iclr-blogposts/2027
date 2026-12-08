// All plotted rates and CSV rows use the same numerator and denominator.
function renderResultPlot(figure, { title, context, series, rows, progressive = false, showFraction = false, showDelta = false }) {
  const make = (tag, className, text) => {
    const node = document.createElement(tag);
    node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const caption = make('figcaption', 'plot-caption', title);
  const scope = make('p', 'plot-scope', context);
  const legend = make('div', 'plot-legend');
  series.forEach((name, i) => legend.append(make('span', 'series-' + i, name)));
  const list = make('ul', 'plot-rows');
  for (const row of rows) {
    const item = make('li', row.rowClass ? ('plot-row ' + row.rowClass) : 'plot-row');
    const lbl = make('strong', 'plot-label');
    if (row.logo) {
      const img = document.createElement('img');
      const isLight = document.documentElement.getAttribute('data-theme') !== 'dark';
      img.src = row.isKimi ? (isLight ? 'static/images/models/kimi-light.svg?v=1' : 'static/images/models/kimi-dark.svg?v=1') : row.logo;
      img.className = row.logoClass || 'model-logo';
      if (row.isKimi) img.setAttribute('data-kimi-logo', '');
      img.width = 13; img.height = 13; img.alt = '';
      lbl.append(img);
    }
    lbl.append(document.createTextNode(row.label));
    item.append(lbl);
    if (progressive && row.values.length > 1) {
      const band = make('div', 'plot-band plot-band-prog');
      const track = make('span', 'plot-track plot-track-prog');
      track.setAttribute('aria-hidden', 'true');
      const entries = row.values.map(([count, total], i) => {
        const pct = total ? (count / total) * 100 : null;
        return { i, count, total, pct };
      });
      // Draw wider bars underneath and narrower bars on top so progressive segments stay visible on one track
      const ordered = entries.filter(e => e.pct !== null).sort((a, b) => (b.pct - a.pct) || (b.i - a.i));
      ordered.forEach((e, idx) => {
        const fill = make('span', 'plot-fill plot-fill-prog series-' + e.i);
        fill.style.width = e.pct + '%';
        fill.style.zIndex = String(idx + 1);
        if (idx > 0 && e.pct > 0 && e.pct < ordered[0].pct) fill.classList.add('has-step-edge');
        track.append(fill);
      });
      const fmt = e => (e.pct === null ? 'N/A' : e.pct.toFixed(1) + '%');
      const valsText = entries.every(e => e.pct === null)
        ? 'N/A'
        : entries.map(fmt).join(' → ');
      const desc = entries.map(e => e.total ? `${series[e.i]}: ${e.count}/${e.total} (${fmt(e)})` : `${series[e.i]}: N/A`).join(' · ');
      band.title = desc;
      const valSpan = make('span', 'plot-value plot-value-prog', valsText);
      if (showDelta && entries.length === 2 && entries[0].pct !== null && entries[1].pct !== null) {
        const d = entries[1].pct - entries[0].pct;
        const sign = d > 0.05 ? '+' : (d < -0.05 ? '' : '');
        const dStr = `${sign}${d.toFixed(1)}%`;
        const cls = d <= -3 ? 'plot-delta is-drop' : (d >= 3 ? 'plot-delta is-rise' : 'plot-delta is-flat');
        band.classList.add('has-delta');
        band.append(make('span', 'sr-only', `${desc} (delta ${dStr}). `), track, valSpan, make('span', cls, dStr));
      } else {
        band.append(make('span', 'sr-only', desc + '. '), track, valSpan);
      }
      item.append(band);
    } else {
      const bands = make('div', 'plot-bands');
      row.values.forEach(([count, total], i) => {
        const band = make('div', 'plot-band series-' + i + (showFraction ? ' plot-band-frac' : ''));
        const track = make('span', 'plot-track');
        const fill = make('span', 'plot-fill');
        const percent = total ? count / total * 100 : null;
        fill.style.width = (percent ?? 0) + '%';
        track.setAttribute('aria-hidden', 'true');
        track.append(fill);
        const pctStr = percent === null ? 'N/A' : percent.toFixed(1) + '%';
        const valText = showFraction && total ? `${pctStr} (${count}/${total})` : pctStr;
        const value = make('span', 'plot-value' + (showFraction ? ' plot-value-frac' : ''), valText);
        const description = total ? `${series[i]}: ${count}/${total} (${pctStr})` : `${series[i]}: no eligible runs`;
        band.title = description;
        band.append(make('span', 'sr-only', description + '. '), track, value);
        bands.append(band);
      });
      item.append(bands);
    }
    list.append(item);
  }
  figure.replaceChildren(caption, scope, legend, list);
  figure.hidden = false;
}
