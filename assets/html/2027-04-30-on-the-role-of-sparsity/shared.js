// Shared network geometry, SVG builder, W/T/L ribbon helper, and iframe sync.
(() => {
  const X = [14, 86, 158, 206];
  const C = 95, P1 = 9.2, P2 = 12.5;
  const layerY = (n, p) => Array.from({ length: n }, (_, j) => C + (j - (n - 1) / 2) * p);
  const wide1 = layerY(18, P1);
  const inputY = Array.from({ length: 6 }, (_, i) => wide1[3 * i + 1]);

  const YS = {
    dense: [inputY, layerY(12, P1), layerY(8, P2), [C]],
    wide:  [inputY, wide1, layerY(10, P2), [C]]
  };

  // Fixed 75% random mask (27/108 active edges in layer 1, 45/180 in layer 2).
  const L1 = new Set([
    [0,0],[0,4],[0,9],[0,15],[1,1],[1,2],[1,6],[1,16],[1,17],
    [2,0],[2,7],[2,8],[2,10],[2,14],[2,16],[3,3],[3,5],[3,7],[3,12],[3,13],
    [4,2],[4,11],[4,12],[5,0],[5,3],[5,7],[5,10]
  ].map(String));
  const L2 = new Set([
    [0,2],[0,3],[1,1],[1,6],[1,7],[2,0],[2,4],[2,5],[3,0],[3,2],[3,4],[3,9],
    [4,7],[4,8],[4,9],[5,2],[5,6],[5,7],[6,2],[6,3],[6,6],[7,0],[7,7],[7,8],
    [8,1],[8,5],[8,8],[9,1],[9,3],[9,4],[10,8],[11,0],[11,8],[12,1],[12,4],[12,9],
    [13,0],[13,2],[13,4],[14,1],[14,5],[15,4],[16,6],[16,8],[17,7]
  ].map(String));

  function netSVG(mode, label) {
    const ys = mode === 'dense' ? YS.dense : YS.wide;
    const g = [[], [], []], a = [[], [], []];
    for (let i = 0; i < ys[0].length; i++) {
      for (let j = 0; j < ys[1].length; j++) {
        if (mode === 'lr') {
          if (Math.floor(j / 3) === i)
            a[0].push(`<line class="wire embed" x1="${X[0]}" y1="${ys[0][i]}" x2="${X[1]}" y2="${ys[1][j]}"/>`);
          continue;
        }
        const k = (mode === 'full' || mode === 'first') ? (L1.has(`${i},${j}`) ? 'mask' : 'ghost') : 'dense';
        (k === 'ghost' ? g[0] : a[0]).push(`<line class="wire ${k}" x1="${X[0]}" y1="${ys[0][i]}" x2="${X[1]}" y2="${ys[1][j]}"/>`);
      }
    }
    for (let i = 0; i < ys[1].length; i++) {
      for (let j = 0; j < ys[2].length; j++) {
        const k = (mode === 'full' || mode === 'later') ? (L2.has(`${i},${j}`) ? 'mask' : 'ghost') : 'dense';
        (k === 'ghost' ? g[1] : a[1]).push(`<line class="wire ${k}" x1="${X[1]}" y1="${ys[1][i]}" x2="${X[2]}" y2="${ys[2][j]}"/>`);
      }
    }
    for (let i = 0; i < ys[2].length; i++) {
      a[2].push(`<line class="wire head" x1="${X[2]}" y1="${ys[2][i]}" x2="${X[3]}" y2="${ys[3][0]}"/>`);
    }
    const fills = [
      'ink',
      mode === 'lr' ? 'embed' : (mode === 'full' || mode === 'first' ? 'mask' : 'neutral'),
      (mode === 'full' || mode === 'later') ? 'mask' : 'neutral',
      'ink'
    ];
    let dots = '';
    for (let s = 0; s < 4; s++) {
      const r = (s === 1 && ys[1].length > 10) ? 2.35 : 3;
      for (const y of ys[s]) {
        dots += `<circle class="vertex" cx="${X[s]}" cy="${y}" r="${r}" fill="var(--${fills[s]})"/>`;
      }
    }
    return `<svg viewBox="0 0 220 190" role="img" aria-label="${label}">` +
      `<g>${g[0].join('')}${a[0].join('')}</g>` +
      `<g>${g[1].join('')}${a[1].join('')}</g>` +
      `<g>${a[2].join('')}</g><g>${dots}</g></svg>`;
  }

  function ribbonHTML(w) {
    const cls = ['win', 'tie', 'loss'];
    const segs = w.map((n, k) => n ? `<span class="${cls[k]}" style="width:${(100 * n / 17).toFixed(4)}%">${n}</span>` : '').join('');
    return `<div class="ribbon" role="img" title="${w.join(' / ')}" aria-label="${w[0]} wins, ${w[1]} ties, ${w[2]} losses">${segs}</div>`;
  }

  function syncFrame() {
    const host = window.frameElement;
    if (!host) return;
    const root = host.ownerDocument.documentElement;
    const syncTheme = () => {
      const theme = root.dataset.theme || 'light';
      document.documentElement.style.colorScheme = theme;
      host.style.colorScheme = theme;
      const bg = getComputedStyle(root).getPropertyValue('--global-bg-color').trim()
        || getComputedStyle(host.ownerDocument.body).backgroundColor;
      if (bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') {
        document.documentElement.style.setProperty('--paper', bg);
        document.documentElement.style.backgroundColor = bg;
      }
    };
    syncTheme();
    new MutationObserver(syncTheme).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

    let raf = 0;
    const fit = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const h = Math.ceil(Math.max(document.body.scrollHeight, document.body.getBoundingClientRect().height));
        if (h > 0) host.style.height = h + 'px';
      });
    };
    new ResizeObserver(fit).observe(document.body);
    document.fonts?.ready.then(fit);
    fit();
  }

  window.SparsityFig = { netSVG, ribbonHTML, syncFrame };
})();
