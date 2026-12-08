(() => {
  const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  const results = document.querySelector('.ab-results');
  if (results) {
    const control = results.querySelector('.ab-view-control');
    const columns = control.querySelector('select');
    control.hidden = false;
    results.dataset.view = columns.value;
    results.dataset.ready = '';
    columns.addEventListener('change', () => { results.dataset.view = columns.value; });
  }

  const tradeoff = document.getElementById('document-tradeoff');
  if (tradeoff) {
    const { targets, totals, models } = JSON.parse(tradeoff.querySelector('.trade-data').textContent);
    const inspector = tradeoff.querySelector('.trade-inspector');
    const slider = inspector.querySelector('#trade-budget');
    const targetText = inspector.querySelector('#trade-target');
    const modelName = inspector.querySelector('.trade-model-name');
    const fit = inspector.querySelector('.trade-fit');
    const announcement = inspector.querySelector('.trade-announcement');
    const tip = tradeoff.querySelector('.trade-tip');
    const counts = new Intl.NumberFormat('en-US');
    const percent = (rate, digits) => (100 * rate).toFixed(digits) + '%';
    const metricCells = Array.from(inspector.querySelectorAll('[data-stat]'), cell => ({
      key: cell.dataset.stat, rate: cell.querySelector('strong'), count: cell.querySelector('small')
    }));
    const buttons = Array.from(tradeoff.querySelectorAll('.trade-key'), key => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = key.className;
      button.setAttribute('aria-pressed', 'false');
      button.setAttribute('aria-label', 'Highlight ' + key.textContent.trim());
      button.append(...key.childNodes);
      key.replaceWith(button);
      return button;
    });
    let chosenModel = 0;
    let chosenTarget = targets.indexOf(0.1);
    let highlighted = null;
    slider.max = String(targets.length - 1);

    // A plotted point may represent several development budgets. Keep them all
    // accessible on the slider, including the shared zero at strict cutoffs.
    const panels = Array.from(tradeoff.querySelectorAll('.trade-panels > svg'), (svg, panelIndex) => {
      const cohort = panelIndex === 0 ? 'mixed' : 'ai';
      const curves = Array.from(svg.querySelectorAll('[data-trade-model]'), group => {
        const model = Number(group.dataset.tradeModel);
        const buckets = new Map();
        models[model].forEach((row, target) => {
          const key = row.human + '/' + row[cohort];
          if (!buckets.has(key)) buckets.set(key, []);
          buckets.get(key).push(target);
        });
        const markers = group.querySelectorAll('use[x][y]');
        if (buckets.size !== markers.length) throw new Error('Operating points and plotted markers disagree');
        const byTarget = [];
        const points = Array.from(buckets.values(), (indices, index) => {
          const marker = markers[index];
          const point = { model, indices, x: Number(marker.getAttribute('x')), y: Number(marker.getAttribute('y')), color: marker.style.fill };
          indices.forEach(target => { byTarget[target] = point; });
          return point;
        });
        return { group, points, byTarget };
      });
      const ring = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      ring.setAttribute('class', 'trade-current');
      ring.setAttribute('r', '4.1');
      ring.setAttribute('aria-hidden', 'true');
      svg.append(ring);
      return { svg, curves, ring, cohort };
    });

    let displayedModel;
    let displayedTarget;
    function render(model, target) {
      if (model === displayedModel && target === displayedTarget) return;
      displayedModel = model;
      displayedTarget = target;
      const row = models[model][target];
      modelName.textContent = buttons[model].textContent.trim();
      targetText.textContent = targets[target] + '%';
      slider.value = String(target);
      slider.setAttribute('aria-valuetext', targets[target] + '% development human FPR target');
      for (const { key, rate, count } of metricCells) {
        rate.textContent = percent(row[key] / totals[key], key === 'human' ? 3 : 2);
        count.textContent = counts.format(row[key]) + ' / ' + counts.format(totals[key]);
      }
      fit.textContent = 'Flag if score > ' + row.cutoff + '. On development data, ' +
        counts.format(row.devFlags) + ' of ' + counts.format(totals.dev) + ' humans flagged (' +
        row.allowed + ' allowed). ' + counts.format(row.tied) +
        (row.tied === 1 ? ' human document is' : ' human documents are') + ' tied at the cutoff.';
      for (const { curves, ring } of panels) {
        const p = curves[model].byTarget[target];
        ring.setAttribute('cx', p.x);
        ring.setAttribute('cy', p.y);
        ring.setAttribute('stroke', p.color);
      }
    }

    function announceSelection() {
      const row = models[chosenModel][chosenTarget];
      announcement.textContent = modelName.textContent + ', ' + targets[chosenTarget] +
        '% development target. Test human FPR ' + percent(row.human / totals.human, 3) +
        ', Mixed recall ' + percent(row.mixed / totals.mixed, 2) + ', AI recall ' + percent(row.ai / totals.ai, 2) + '.';
    }

    for (const [model, button] of buttons.entries()) {
      button.addEventListener('click', () => {
        tip.hidden = true;
        chosenModel = model;
        highlighted = highlighted === model ? null : model;
        buttons.forEach((key, i) => key.setAttribute('aria-pressed', String(highlighted === i)));
        for (const { curves } of panels) {
          curves.forEach(({ group }, i) => group.classList.toggle('trade-muted', highlighted !== null && highlighted !== i));
        }
        render(chosenModel, chosenTarget);
        announceSelection();
      });
    }
    slider.addEventListener('change', announceSelection);
    slider.addEventListener('input', () => {
      tip.hidden = true;
      chosenTarget = Number(slider.value);
      render(chosenModel, chosenTarget);
    });

    for (const { svg, curves, cohort } of panels) {
      function nearestPoint(event) {
        const matrix = svg.getScreenCTM();
        if (!matrix) return null;
        let best = null;
        let distance = 14 ** 2; // Hit radius in CSS pixels on both desktop and touch screens.
        for (const [model, curve] of curves.entries()) {
          if (highlighted !== null && model !== highlighted) continue;
          for (const point of curve.points) {
            const dx = matrix.a * point.x + matrix.c * point.y + matrix.e - event.clientX;
            const dy = matrix.b * point.x + matrix.d * point.y + matrix.f - event.clientY;
            const d = dx * dx + dy * dy;
            if (d < distance || (d === distance && model === chosenModel)) {
              best = point;
              distance = d;
            }
          }
        }
        return best;
      }
      function inspect(event, pin) {
        const point = nearestPoint(event);
        if (!point) {
          tip.hidden = true;
          if (!pin) render(chosenModel, chosenTarget);
          return;
        }
        const target = point.indices.reduce((best, n) =>
          Math.abs(n - chosenTarget) < Math.abs(best - chosenTarget) ? n : best);
        if (pin) {
          chosenModel = point.model;
          chosenTarget = target;
        }
        render(point.model, target);
        const row = models[point.model][target];
        const rate = cohort === 'ai' ? 'AI flagged' : 'Mixed flagged';
        tip.textContent = modelName.textContent + ' · FPR ' + percent(row.human / totals.human, 3) +
          ' · ' + rate + ' ' + percent(row[cohort] / totals[cohort], 2);
        tip.hidden = false;
        const area = tip.parentElement.getBoundingClientRect();
        const coord = new DOMPoint(point.x, point.y).matrixTransform(svg.getScreenCTM());
        const left = Math.max(0, Math.min(area.width - tip.offsetWidth, coord.x - area.left - tip.offsetWidth / 2));
        const above = coord.y - area.top - tip.offsetHeight - 10;
        tip.style.left = left + 'px';
        tip.style.top = (above >= 0 ? above : coord.y - area.top + 10) + 'px';
        if (pin) announceSelection();
      }
      svg.addEventListener('pointermove', event => {
        if (event.pointerType === 'mouse' && !event.buttons) inspect(event, false);
      });
      svg.addEventListener('pointerleave', event => {
        if (event.pointerType !== 'touch') {
          tip.hidden = true;
          render(chosenModel, chosenTarget);
        }
      });
      svg.addEventListener('click', event => inspect(event, true));
    }
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !tip.hidden) {
        tip.hidden = true;
        render(chosenModel, chosenTarget);
      }
    });
    inspector.hidden = false;
    render(chosenModel, chosenTarget);
  }

  /* =========================================================================
     FIGURE 2: High-Density 1-Line Proportional Bar (Pastel Fills + Dark Ink)
     ========================================================================= */
  const domFig = document.getElementById('fig-domains');
  if (domFig) {
    const DOMAINS = [
      { id: 'social', name: 'Social, Q&A & chat', short: 'Social', fill: '#d8e8f8', sw: '#3b76b2',
        train: 14805, dev: 7196, test: 14286,
        sources: 'Stack Exchange, WikiConv, Topical-Chat, Civil Comments' },
      { id: 'creative', name: 'Creative writing', short: 'Creative', fill: '#d5eee6', sw: '#1b7a64',
        train: 14211, dev: 5817, test: 11437,
        sources: 'HippoCorpus, Standard Ebooks, SCP Tales, CMU Movie Summaries' },
      { id: 'reviews', name: 'Consumer reviews', short: 'Reviews', fill: '#fbe8c7', sw: '#c27b25',
        train: 8405, dev: 6524, test: 13048,
        sources: 'Google Local, Amazon Reviews, Food.com, IFDB' },
      { id: 'professional', name: 'Professional & finance', short: 'Prof.', fill: '#e5e2f8', sw: '#6256b5',
        train: 8079, dev: 2948, test: 5681,
        sources: 'GovReport, Caselaw, Fed Beige Book, Enron, GitLab' },
      { id: 'science', name: 'Scientific & medical', short: 'Science', fill: '#dcf0df', sw: '#2e854a',
        train: 5558, dev: 3567, test: 7135,
        sources: 'PLOS, eLife, arXiv Abstracts, MedQuAD' },
      { id: 'web', name: 'General web & blogs', short: 'Web', fill: '#f1e2f4', sw: '#8d4c9e',
        train: 3464, dev: 2249, test: 4796,
        sources: 'GOV.UK Blogs, Kubernetes Blog, OANC, IteraTeR' },
      { id: 'essays', name: 'Essays & academic', short: 'Essays', fill: '#fadede', sw: '#b94a48',
        train: 2787, dev: 1440, test: 2991,
        sources: 'KLiCKe, PERSUADE 2.0, ELLIPSE, PELIC, ILCoWE' },
      { id: 'news', name: 'News', short: 'News', fill: '#dceef4', sw: '#3b8299',
        train: 2069, dev: 2208, test: 4416,
        sources: 'English Wikinews, Global Voices, FRUS' },
      { id: 'reference', name: 'Reference & educational', short: 'Ref.', fill: '#ebe8e1', sw: '#787166',
        train: 2012, dev: 1412, test: 2824,
        sources: 'KILT Wikipedia, OpenStax, Wikibooks, MDN Docs' }
    ];

    const barEl = domFig.querySelector('.domain-bar-1l');
    const keyEl = domFig.querySelector('.domain-key-1l');
    const infoEl = domFig.querySelector('.domain-hover-info');
    const tabs = Array.from(domFig.querySelectorAll('.domain-toggle button'));

    const totals = Object.fromEntries(tabs.map(tab => {
      const split = tab.dataset.split;
      return [split, DOMAINS.reduce((sum, domain) => sum + domain[split], 0)];
    }));
    let split = 'train';
    let activeId = DOMAINS[0].id;
    const segMap = new Map();
    const keyMap = new Map();

    for (const d of DOMAINS) {
      const seg = document.createElement('div');
      seg.className = 'dom-seg-1l';
      seg.tabIndex = 0;
      seg.style.setProperty('--seg-fill', d.fill);
      seg.style.setProperty('--seg-sw', d.sw);
      seg.innerHTML = `<span class="dom-seg-txt"></span>`;
      seg.addEventListener('mouseenter', () => focusDomain(d.id));
      seg.addEventListener('focus', () => focusDomain(d.id));
      seg.addEventListener('click', () => focusDomain(d.id));
      barEl.append(seg);
      segMap.set(d.id, seg);

      const ki = document.createElement('span');
      ki.className = 'dom-key-item';
      ki.tabIndex = 0;
      ki.innerHTML = `<i style="background:${d.fill};border-color:${d.sw}"></i><span class="dk-txt"></span>`;
      ki.addEventListener('mouseenter', () => focusDomain(d.id));
      ki.addEventListener('focus', () => focusDomain(d.id));
      ki.addEventListener('click', () => focusDomain(d.id));
      keyEl.append(ki);
      keyMap.set(d.id, ki);
    }

    function focusDomain(id) {
      activeId = id;
      const d = DOMAINS.find(x => x.id === id) || DOMAINS[0];
      for (const [k, el] of segMap) el.classList.toggle('is-active', k === d.id);
      for (const [k, el] of keyMap) el.classList.toggle('is-active', k === d.id);
      infoEl.innerHTML = `· <strong>${esc(d.name)}</strong> (${(100 * d[split] / totals[split]).toFixed(1)}%) — ${esc(d.sources)}`;
    }

    function renderSplit() {
      for (const tab of tabs) {
        const on = tab.dataset.split === split;
        tab.classList.toggle('is-active', on);
        tab.setAttribute('aria-selected', String(on));
      }
      for (const d of DOMAINS) {
        const pct = 100 * d[split] / totals[split];
        const seg = segMap.get(d.id);
        seg.style.flexGrow = String(pct);
        seg.setAttribute('aria-label', `${d.name}: ${pct.toFixed(1)}%`);
        seg.querySelector('.dom-seg-txt').textContent = pct >= 9.0 ? `${d.short} ${Math.round(pct)}%` : '';
        keyMap.get(d.id).querySelector('.dk-txt').textContent = `${d.short} ${pct.toFixed(1)}%`;
      }
      focusDomain(activeId);
    }

    for (const tab of tabs) {
      tab.addEventListener('click', () => {
        split = tab.dataset.split;
        renderSplit();
      });
    }
    renderSplit();
  }

  /* =========================================================================
     FIGURE 3: Minimalist 30-Task Explorer (Hover-Intent + Click-Pin UX)
     ========================================================================= */
  const tasksFig = document.getElementById('fig-tasks');
  const TASK_DATA = window.ANAGRAM_TASK_EXAMPLES || [];
  if (tasksFig && TASK_DATA.length) {
    const byId = new Map(TASK_DATA.map(t => [t.id, t]));
    const chips = Array.from(tasksFig.querySelectorAll('.task-chip'));
    const nameEl = tasksFig.querySelector('.task-readout-name');
    const descEl = tasksFig.querySelector('.task-readout-desc');
    const genEl = tasksFig.querySelector('.task-readout-gen');
    const pKeyEl = tasksFig.querySelector('.task-prompt-key');
    const promptEl = tasksFig.querySelector('.task-prompt-body');
    const outTitleEl = tasksFig.querySelector('.task-output-title');
    const outputEl = tasksFig.querySelector('.task-output-body');

    let activeTask = 'thread_grounded_answer';
    let pinnedTask = null;
    let hoverTimer = null;
    let lastLeaveY = null;
    let lastLeaveAt = 0;

    function shortRole(lbl) {
      const s = String(lbl || '');
      return s.includes('·') ? s.split('·')[0].trim() : s;
    }

    function renderTask(tid) {
      const ex = byId.get(tid) || TASK_DATA[0];
      if (!ex) return;
      activeTask = ex.id;
      for (const c of chips) {
        c.classList.toggle('is-active', c.dataset.task === ex.id);
        c.classList.toggle('is-pinned', c.dataset.task === pinnedTask);
      }

      nameEl.textContent = ex.name;
      descEl.textContent = ex.desc;
      genEl.textContent = `${ex.generator} · ${ex.words} words` + (pinnedTask ? ' · pinned' : '');

      const srcSegs = ex.prompt.filter(s => s.type === 'src');
      pKeyEl.innerHTML = srcSegs.slice(0, 4).map((s, i) =>
        `<span><i class="sw sw-src${i % 4}"></i>${esc(shortRole(s.label))}</span>`
      ).join('');

      promptEl.innerHTML = ex.prompt.map(seg => {
        if (seg.type === 'inst') {
          return `<div class="prompt-inst">${esc(seg.text)}</div>`;
        }
        if (seg.type === 'more') {
          return `<div class="prompt-more">${esc(seg.text)}</div>`;
        }
        const cIdx = (seg.idx || 0) % 4;
        return (
          `<div class="glued-src src-c${cIdx}">` +
            `<div class="glued-src-label">${esc(seg.label)}</div>` +
            `<div class="glued-src-text">${esc(seg.text)}</div>` +
          `</div>`
        );
      }).join('');

      outTitleEl.innerHTML = `Labeled output <em>· ${esc(ex.verdict)} (<ins class="draft-revision">Proportion of AI</ins> = ${(100 * ex.f_ai).toFixed(2)}%)</em>`;

      const labCls = { H: 'cl-h', AA: 'cl-aa', AG: 'cl-ag' };
      const leadHtml = ex.lead_words > 0
        ? `<span class="clause-ellipsis">[… ${ex.lead_words} earlier human words …] </span>` : '';
      const clausesHtml = ex.clauses.map(c => {
        return c.t.split(/(\n\s*\n)/).map(part => {
          if (/^\n\s*\n$/.test(part)) return esc(part);
          const m = part.match(/^(\s*)([\s\S]*?)(\s*)$/);
          const lead = m ? m[1] : '';
          const core = m ? m[2] : part;
          const trail = m ? m[3] : '';
          return esc(lead) + (core ? `<span class="cl-span ${labCls[c.l] || ''}">${esc(core)}</span>` : '') + esc(trail);
        }).join('');
      }).join('');
      const tailHtml = ex.more_words > 0
        ? ` <span class="clause-ellipsis">[… ${ex.more_words} more words]</span>` : '';
      outputEl.innerHTML = `<div class="output-prose">${leadHtml}${clausesHtml}${tailHtml}</div>`;
    }

    for (const chip of chips) {
      chip.addEventListener('mouseenter', e => {
        clearTimeout(hoverTimer);
        if (pinnedTask !== null || chip.dataset.task === activeTask) return;
        const movingDown = lastLeaveY !== null && (performance.now() - lastLeaveAt < 450) && (e.clientY > lastLeaveY + 5);
        const dwell = movingDown ? 380 : 170;
        hoverTimer = setTimeout(() => renderTask(chip.dataset.task), dwell);
      });
      chip.addEventListener('mouseleave', e => {
        clearTimeout(hoverTimer);
        if (chip.dataset.task === activeTask) {
          lastLeaveY = e.clientY;
          lastLeaveAt = performance.now();
        }
      });
      chip.addEventListener('focus', () => {
        if (pinnedTask === null) renderTask(chip.dataset.task);
      });
      chip.addEventListener('click', () => {
        clearTimeout(hoverTimer);
        if (pinnedTask === chip.dataset.task) {
          pinnedTask = null;
        } else {
          pinnedTask = chip.dataset.task;
        }
        renderTask(chip.dataset.task);
      });
    }
    renderTask('thread_grounded_answer');
  }

  /* =========================================================================
     FIGURE 4: Cleaning & Clause Matching (Leftward-Motion Guard + Click-Pin)
     ========================================================================= */
  const matchFig = document.getElementById('fig-match-simple');
  const MATCH_ITEMS = window.ANAGRAM_MATCH_ITEMS || [];
  if (matchFig && MATCH_ITEMS.length) {
    const tabsEl = matchFig.querySelector('.match-tabs');
    const stageEl = matchFig.querySelector('.match-stage');
    const srcTitleEl = matchFig.querySelector('.match-src-title');
    const outTitleEl = matchFig.querySelector('.match-out-title');
    const srcBody = matchFig.querySelector('.match-src-body');
    const outBody = matchFig.querySelector('.match-out-body');
    const svgEl = matchFig.querySelector('.match-svg');
    const footEl = matchFig.querySelector('.match-foot');

    let activeTab = 0;
    let activeClause = 0;
    let pinnedClause = null;
    let clHoverTimer = null;
    let lastMouseX = null;
    let movingLeftUntil = 0;

    matchFig.addEventListener('mousemove', e => {
      if (lastMouseX !== null && e.clientX < lastMouseX - 3) {
        movingLeftUntil = performance.now() + 320;
        clearTimeout(clHoverTimer);
      }
      lastMouseX = e.clientX;
    });

    const tabBtns = MATCH_ITEMS.map((item, idx) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.role = 'tab';
      b.textContent = item.tab;
      b.addEventListener('click', () => {
        activeTab = idx;
        pinnedClause = null;
        renderMatchItem();
      });
      tabsEl.append(b);
      return b;
    });

    function renderSourceWithHighlight(item, clause) {
      const sp = clause ? clause.sp : null;
      const ss = clause ? clause.ss : null;
      const se = clause ? clause.se : null;
      const lab = clause ? clause.l : null;

      srcBody.innerHTML = item.sources.map((src, si) => {
        let bodyHtml = '';
        if (sp === si && ss != null && se != null && se > ss && ss < src.text.length) {
          const a = Math.max(0, ss), b = Math.min(src.text.length, se);
          const hlCls = lab === 'H' ? 'src-hl-h' : 'src-hl-aa';
          bodyHtml =
            esc(src.text.slice(0, a)) +
            `<mark class="match-src-hl ${hlCls}" id="match-active-src">${esc(src.text.slice(a, b))}</mark>` +
            esc(src.text.slice(b));
        } else {
          bodyHtml = esc(src.text);
        }
        const sub = item.sources.length > 1
          ? `<div class="match-src-sub">Source ${si + 1} · ${esc(src.label)}</div>` : '';
        const dimCls = (sp != null && sp !== si) ? ' is-dim' : '';
        return `<div class="match-src-block${dimCls}">${sub}<div class="match-src-text">${bodyHtml}</div></div>`;
      }).join('');
    }

    function drawConnector() {
      svgEl.innerHTML = '';
      if (window.innerWidth < 780) return;
      const srcMark = srcBody.querySelector('#match-active-src');
      const outSpan = outBody.querySelector('.match-cl.is-cur');
      if (!srcMark || !outSpan) return;

      const stageRect = stageEl.getBoundingClientRect();
      const sRect = srcMark.getBoundingClientRect();
      const oRect = outSpan.getBoundingClientRect();
      const srcBox = srcBody.getBoundingClientRect();
      const outBox = outBody.getBoundingClientRect();

      svgEl.setAttribute('viewBox', `0 0 ${stageRect.width} ${stageRect.height}`);
      const x1 = srcBox.right - stageRect.left;
      const y1 = (sRect.top + sRect.bottom) / 2 - stageRect.top;
      const x2 = outBox.left - stageRect.left;
      const y2 = (oRect.top + oRect.bottom) / 2 - stageRect.top;
      const mx = (x1 + x2) / 2;

      const stroke = outSpan.classList.contains('cl-h') ? '#2563eb' : '#d97706';
      const ns = 'http://www.w3.org/2000/svg';
      const add = (tag, attrs) => {
        const n = document.createElementNS(ns, tag);
        for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v));
        svgEl.append(n);
      };
      const d = `M${x1.toFixed(1)},${y1.toFixed(1)} C${mx.toFixed(1)},${y1.toFixed(1)} ${mx.toFixed(1)},${y2.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`;
      add('path', { d, fill: 'none', stroke: '#ffffff', 'stroke-width': 4, 'stroke-linecap': 'round' });
      add('path', { d, fill: 'none', stroke, 'stroke-width': 1.4, 'stroke-linecap': 'round' });
      add('circle', { cx: x1, cy: y1, r: 2.6, fill: stroke });
      add('circle', { cx: x2, cy: y2, r: 2.6, fill: stroke });
    }

    function selectClause(ci) {
      activeClause = ci;
      const item = MATCH_ITEMS[activeTab];
      const cl = item.clauses[ci];
      outBody.querySelectorAll('.match-cl').forEach((sp, i) => {
        sp.classList.toggle('is-cur', i === ci);
        sp.classList.toggle('is-pinned', i === pinnedClause);
      });
      renderSourceWithHighlight(item, cl);

      const labReason = {
        H: ['Human', 'near-exact wording kept from the highlighted source'],
        AA: ['AI-assisted', 'paraphrased from the highlighted source'],
        AG: ['AI-generated', 'no matching wording or paraphrase in the source']
      }[cl.l] || [cl.l, ''];

      const pinNote = pinnedClause !== null ? ' · <em>pinned (click clause to unpin)</em>' : '';
      footEl.innerHTML =
        `<strong>Clause ${ci + 1} of ${item.clauses.length} → ${labReason[0]}</strong> (${labReason[1]})` +
        ` · Document verdict: <strong>${esc(item.verdict)}</strong> (<em>f</em><sub>AI</sub> = ${item.f_ai.toFixed(2)})${pinNote}`;

      requestAnimationFrame(drawConnector);
    }

    function renderMatchItem() {
      const item = MATCH_ITEMS[activeTab];
      tabBtns.forEach((b, i) => {
        const on = i === activeTab;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', String(on));
      });

      srcTitleEl.innerHTML = item.sources.length === 1
        ? `Human source <em>· ${esc(item.sources[0].label)}</em>`
        : `Human sources <em>· ${item.sources.length} passages</em>`;
      outTitleEl.innerHTML = `Model output <em>· ${esc(item.generator)}</em>`;

      const labCls = { H: 'cl-h', AA: 'cl-aa', AG: 'cl-ag' };
      outBody.innerHTML = '';
      if (item.preamble) {
        const pre = document.createElement('div');
        pre.className = 'stripped-preamble';
        pre.innerHTML = `<s>${esc(item.preamble)}</s><span class="stripped-tag">[preamble stripped]</span>`;
        outBody.append(pre);
      }
      const wrap = document.createElement('div');
      wrap.className = 'match-out-prose';
      item.clauses.forEach((c, idx) => {
        const m = c.t.match(/^(\s*)([\s\S]*?)(\s*)$/);
        const lead = m ? m[1] : '';
        const core = m ? m[2] : c.t;
        const trail = m ? m[3] : '';
        if (core && lead) wrap.append(document.createTextNode(lead));
        const sp = document.createElement('span');
        sp.className = `match-cl ${labCls[c.l] || ''}`;
        sp.tabIndex = 0;
        sp.textContent = core || c.t;
        sp.addEventListener('mouseenter', () => {
          clearTimeout(clHoverTimer);
          if (pinnedClause !== null || idx === activeClause) return;
          const wait = performance.now() < movingLeftUntil ? 360 : 165;
          clHoverTimer = setTimeout(() => {
            if (pinnedClause === null && performance.now() >= movingLeftUntil) {
              selectClause(idx);
            }
          }, wait);
        });
        sp.addEventListener('mouseleave', () => clearTimeout(clHoverTimer));
        sp.addEventListener('focus', () => {
          if (pinnedClause === null) selectClause(idx);
        });
        sp.addEventListener('click', () => {
          clearTimeout(clHoverTimer);
          pinnedClause = (pinnedClause === idx) ? null : idx;
          selectClause(idx);
        });
        wrap.append(sp);
        if (core && trail) wrap.append(document.createTextNode(trail));
      });
      outBody.append(wrap);

      const defIdx = item.defaultClause != null
        ? item.defaultClause
        : item.clauses.findIndex(c => c.l === 'AA' && c.sp != null);
      const fallback = item.clauses.findIndex(c => c.sp != null);
      selectClause(defIdx !== -1 ? defIdx : (fallback !== -1 ? fallback : 0));
    }

    window.addEventListener('resize', () => requestAnimationFrame(drawConnector));
    renderMatchItem();
  }

  /* =========================================================================
     Compact Summary / Full-Cohort Filter Bars for Third-Party & Student Tables
     ========================================================================= */
  const filterBar = document.getElementById('tp-table-filters');
  const tpWrap = document.querySelector('[aria-labelledby="external-scores-caption"]');
  const tpTable = tpWrap?.querySelector('table');
  if (filterBar && tpWrap && tpTable) {
    const GROUP_CATS = {
      'scoring-peer-review': 'academic',
      'scoring-sem-detect': 'academic',
      'scoring-academic-abstracts': 'academic',
      'scoring-vub': 'academic',
      'scoring-uchicago': 'general',
      'scoring-gede': 'general',
      'scoring-epoch-ai': 'general',
      'scoring-grid': 'general',
      'scoring-russell': 'general',
      'scoring-detectrl': 'robustness',
      'scoring-meld': 'robustness'
    };
    const tbodies = Array.from(tpTable.tBodies);
    const btns = Array.from(filterBar.querySelectorAll('button'));
    let openGroup = null;
    function setGroupOpen(group, open) {
      group.classList.toggle('is-open', open);
      group.querySelector('.benchmark-toggle').setAttribute('aria-expanded', String(open));
    }
    for (const group of tbodies) {
      const heading = group.querySelector('th[scope="rowgroup"]');
      const staticLabel = document.createElement('span');
      staticLabel.className = 'benchmark-static-label';
      staticLabel.append(...heading.childNodes);
      const toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.className = 'benchmark-toggle';
      toggle.textContent = staticLabel.textContent;
      toggle.setAttribute('aria-expanded', 'false');
      const rowIds = Array.from(group.rows).slice(1).map((row, index) => {
        row.id = heading.id + '-group-' + (index + 1);
        return row.id;
      });
      toggle.setAttribute('aria-controls', rowIds.join(' '));
      toggle.addEventListener('click', () => {
        const opening = openGroup !== group;
        if (openGroup) setGroupOpen(openGroup, false);
        openGroup = opening ? group : null;
        if (opening) setGroupOpen(group, true);
      });
      heading.append(staticLabel, toggle);
    }
    tpWrap.classList.add('is-summary-mode', 'has-benchmark-disclosures');
    filterBar.hidden = false;
    btns.forEach(btn => {
      btn.addEventListener('click', () => {
        const cat = btn.dataset.cat;
        btns.forEach(b => {
          const on = b === btn;
          b.classList.toggle('is-active', on);
          b.setAttribute('aria-pressed', String(on));
        });
        const isSummary = cat === 'summary';
        tpWrap.classList.toggle('is-summary-mode', isSummary);
        for (const tb of tbodies) {
          if (isSummary || cat === 'all') {
            tb.hidden = false;
          } else {
            const hdr = tb.querySelector('tr.benchmark-group th[id]');
            const gCat = hdr ? GROUP_CATS[hdr.id] : 'general';
            tb.hidden = (gCat !== cat);
          }
        }
        if (openGroup?.hidden) {
          setGroupOpen(openGroup, false);
          openGroup = null;
        }
      });
    });
  }

  const stuFilterBar = document.getElementById('student-table-filters');
  const stuWrap = document.querySelector('[aria-labelledby="baseline-student-scores"]');
  if (stuFilterBar && stuWrap) {
    const btns = Array.from(stuFilterBar.querySelectorAll('button'));
    stuWrap.classList.add('is-summary-mode');
    stuFilterBar.hidden = false;
    btns.forEach(btn => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.mode;
        btns.forEach(b => {
          const on = b === btn;
          b.classList.toggle('is-active', on);
          b.setAttribute('aria-pressed', String(on));
        });
        stuWrap.classList.toggle('is-summary-mode', mode === 'summary');
      });
    });
  }

  /* =========================================================================
     Qualitative Case-Study Tab Switchers (#fig-pangram-cases & #fig-external-cases)
     ========================================================================= */
  document.querySelectorAll('.case-viewer').forEach(viewer => {
    const tabs = Array.from(viewer.querySelectorAll('.cv-tabs button'));
    const panels = Array.from(viewer.querySelectorAll('.cv-panel'));
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const targetId = tab.dataset.panel;
        tabs.forEach(t => {
          const on = t === tab;
          t.classList.toggle('is-active', on);
          t.setAttribute('aria-selected', String(on));
        });
        panels.forEach(p => {
          p.hidden = (p.id !== targetId);
        });
      });
    });
  });
})();
