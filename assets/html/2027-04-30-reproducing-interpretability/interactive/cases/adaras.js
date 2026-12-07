(function () {
  'use strict';
  window.reviewCases = window.reviewCases || {};
  const ids = [643,638,637,630,620,603,628,639,616,624,626,633,644,610,612];
  window.reviewCases.adaras = {
    title: 'AdaRAS · When test questions help choose the method',
    subtitle: 'X351 · Evaluation independence · How question reuse weakens a test of generalization.',
    designNote: '先解释同一批题目如何同时影响神经元选择与最终评价，再区分 100% 选择集重叠和 3.97% 测试集重叠。图中说明这种复用如何削弱对新题泛化的证据；不把风险画成已经测得的准确率增幅。',
    render(root) {
      let mode = 'selection';
      root.innerHTML = `<style>
      .adaras{--a-ink:#203d3c;--a-green:#147d73;--a-amber:#b76325;color:var(--a-ink);font-size:16px;line-height:1.6}
      .adaras button{font:inherit;cursor:pointer}.adaras .a-standfirst{font-family:Georgia,serif;font-size:clamp(24px,3vw,34px);line-height:1.2;max-width:760px;margin:0 0 10px}.adaras .a-intro{max-width:760px;color:#596966;margin:0 0 26px}.adaras .a-flow{display:grid;grid-template-columns:1fr 42px 1fr 42px 1.15fr;align-items:stretch;border-top:1px solid #d6e1dd;border-bottom:1px solid #d6e1dd;padding:24px 0;gap:10px}.adaras .a-stage{min-width:0}.adaras .a-count{font-family:Georgia,serif;font-size:46px;line-height:1.1;display:block}.adaras .a-step{font-size:14px;text-transform:uppercase;letter-spacing:.08em;color:#667a73;display:block;margin-bottom:8px}.adaras .a-stage strong{display:block;margin:10px 0 6px;font-size:18px}.adaras .a-stage small{display:block;font-size:14px;line-height:1.5;color:#66766e}.adaras .a-arrow{font-size:32px;display:flex;align-items:center;justify-content:center;color:#879e95}.adaras .a-match{display:inline-block;color:var(--a-amber);font-weight:650;background:#f8eee4;padding:2px 7px;margin-top:7px}.adaras .a-question{font-size:22px;margin:30px 0 12px;font-family:Georgia,serif}.adaras .a-toggle{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:22px}.adaras .a-toggle button{background:#fff;border:1px solid #bdcbc4;padding:10px 16px;border-radius:5px;color:#24443d}.adaras .a-toggle button[aria-pressed=true]{background:#214b43;color:#fff;border-color:#214b43}.adaras .a-result{display:grid;grid-template-columns:180px 1fr;gap:22px;align-items:center;background:#f5f8f5;border-left:3px solid var(--a-green);padding:22px}.adaras .a-fraction{font:38px/1.2 Georgia,serif;white-space:nowrap}.adaras .a-pct{font-size:16px;display:block;color:#526d61;margin-top:4px}.adaras .a-bar{height:28px;background:#dce5df;position:relative;margin-bottom:10px;overflow:hidden}.adaras .a-fill{height:100%;background:var(--a-amber);transition:width .35s ease}.adaras .a-description{margin:0;max-width:680px}.adaras .a-legend{font-size:14px;display:flex;gap:18px;flex-wrap:wrap;margin-top:12px;color:#566b61}.adaras .a-key:before{content:'';display:inline-block;width:12px;height:12px;background:var(--a-amber);margin-right:7px}.adaras .a-key.other:before{background:#dce5df}.adaras .a-reading{margin:22px 0;padding-left:22px;border-left:1px solid #bfcfc4;max-width:780px}.adaras .a-path{overflow-x:auto;background:#f8f5ef;border-top:1px solid #e4d9c7;border-bottom:1px solid #e4d9c7;margin:16px 0}.adaras .a-path svg{display:block;width:100%;min-width:840px;height:auto}.adaras .a-path text{font-family:Arial,sans-serif;font-size:16px;fill:#3d5149}.adaras .a-path-note{font-size:15px;color:#59695e;max-width:780px;margin:12px 0 20px}.adaras details{margin-top:22px;border-top:1px solid #d5dfd7;padding-top:16px}.adaras summary{cursor:pointer;font-weight:600}.adaras .a-ids{display:flex;gap:9px;flex-wrap:wrap;margin:16px 0}.adaras .a-id{font-size:14px;border-bottom:2px solid #d9c6ad;padding:5px 8px;background:#fcf6ee}.adaras .a-evidence{font-size:14px;color:#617268;margin:22px 0 0}.adaras a{color:#196e65;text-underline-offset:3px}.adaras button:focus-visible,.adaras summary:focus-visible{outline:3px solid #ac6927;outline-offset:3px}
      @media(max-width:650px){.adaras .a-flow{grid-template-columns:1fr;gap:14px}.adaras .a-stage{display:grid;grid-template-columns:75px 1fr;column-gap:18px}.adaras .a-step{grid-column:1/-1}.adaras .a-count{grid-row:2/5}.adaras .a-arrow{display:none}.adaras .a-result{grid-template-columns:1fr}.adaras .a-count{font-size:38px}}
      @media(prefers-reduced-motion:reduce){.adaras .a-fill{transition:none}}
      </style><section class="adaras viz" aria-label="AdaRAS question overlap interactive figure">
      <p class="a-standfirst">Test questions can shape the neurons being tested.</p>
      <p class="a-intro">AdaRAS uses reasoning traces to choose neurons for steering. When the underlying questions also enter the test set, measured performance can reflect familiarity with selection problems as well as general reasoning ability.</p>
      <div class="a-flow" aria-label="120 reasoning traces reduce to 15 unique questions, all found in a test set of 378 unique questions">
        <div class="a-stage"><span class="a-step">Released selection file</span><span class="a-count">120</span><strong>reasoning traces</strong><small>Filtered Qwen3-32B traces</small></div><div class="a-arrow" aria-hidden="true">→</div>
        <div class="a-stage"><span class="a-step">Deduplicate by question</span><span class="a-count">15</span><strong>unique questions</strong><small>Several traces can share one question</small></div><div class="a-arrow" aria-hidden="true">→</div>
        <div class="a-stage"><span class="a-step">Match to evaluation</span><span class="a-count">378</span><strong>unique test questions</strong><small class="a-match">Contains all 15 selection questions</small></div>
      </div>
      <h3 class="a-question">How much overlap? Choose the denominator.</h3>
      <div class="a-toggle controls" role="group" aria-label="Overlap denominator"><button type="button" data-denom="selection" aria-pressed="true">Selection questions · 15</button><button type="button" data-denom="test" aria-pressed="false">Test questions · 378</button></div>
      <div class="a-result" aria-live="polite"><div><span class="a-fraction" data-fraction></span><span class="a-pct" data-pct></span></div><div><div class="a-bar" role="img" data-bar><div class="a-fill" data-fill></div></div><p class="a-description" data-desc></p><div class="a-legend"><span class="a-key">Shared questions</span><span class="a-key other" data-other></span></div></div></div>
      <h3 class="a-question">Why does this affect the conclusion?</h3>
      <div class="a-path"><svg viewBox="0 0 840 235" role="img" aria-label="The same fifteen questions influence neuron selection through reasoning traces and also enter evaluation of the steered model."><defs><marker id="adaras-information-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#a6845d"/></marker></defs>
        <rect x="20" y="83" width="200" height="69" rx="6" fill="#f1e4d1" stroke="#bc9b74"/><text x="120" y="111" text-anchor="middle" style="font-weight:bold">15 shared questions</text><text x="120" y="135" text-anchor="middle" style="font-size:14px">Same problem content</text>
        <path d="M220 117H249V55H277M249 117V181H277" fill="none" stroke="#a6845d" stroke-width="2" marker-end="url(#adaras-information-arrow)"/>
        <rect x="284" y="24" width="260" height="62" rx="6" fill="#fff" stroke="#c9ba9f"/><text x="414" y="50" text-anchor="middle" style="font-weight:bold">Select steering neurons</text><text x="414" y="72" text-anchor="middle" style="font-size:14px">Using their reasoning traces</text>
        <rect x="284" y="150" width="260" height="62" rx="6" fill="#fff" stroke="#c9ba9f"/><text x="414" y="176" text-anchor="middle" style="font-weight:bold">Supply test questions</text><text x="414" y="198" text-anchor="middle" style="font-size:14px">15 shared + 363 other questions</text>
        <path d="M544 55H575V105H608M544 181H575V130H608" fill="none" stroke="#a6845d" stroke-width="2" marker-end="url(#adaras-information-arrow)"/>
        <rect x="615" y="83" width="205" height="69" rx="6" fill="#e8efea" stroke="#8eaa99"/><text x="717" y="111" text-anchor="middle" style="font-weight:bold">Evaluate the model</text><text x="717" y="135" text-anchor="middle" style="font-size:14px">Shared question content</text>
      </svg></div>
      <p class="a-path-note">This is an information path, not a measured effect size. The same question content contributes to both choosing the intervention and evaluating it.</p>
      <p class="a-reading"><strong>The consequence: weaker evidence for new-question generalization.</strong> A neuron selected using these problems may help on familiar problem content. Apparent held-out performance can therefore include an advantage from method-selection leakage. The overlap is observed; its effect on accuracy has not been measured. A question-disjoint rerun would be needed to measure that effect. The other 363 test questions are outside this particular selection set.</p>
      <details><summary>Inspect the 15 matched question IDs</summary><div class="a-ids">${ids.map(x=>`<span class="a-id">Mbpp/${x}</span>`).join('')}</div><p>Each ID is matched through its question content. Repeated traces are counted once at the question level.</p></details>
      <p class="a-evidence">Flow boxes show processing steps, not proportional areas. The bar is proportional to the selected denominator.<br>Sources: <a href="https://arxiv.org/abs/2601.19847" target="_blank" rel="noopener">AdaRAS paper</a> · <a href="evidence/trio_data.json" target="_blank">Saved validation and matched IDs</a></p>
      </section>`;
      function update(){
        const selection=mode==='selection';
        root.querySelector('[data-fraction]').textContent=selection?'15 / 15':'15 / 378';
        root.querySelector('[data-pct]').textContent=selection?'100% of selection questions':'3.97% of test questions';
        root.querySelector('[data-fill]').style.width=selection?'100%':`${15/378*100}%`;
        root.querySelector('[data-bar]').setAttribute('aria-label',selection?'All 15 selection questions overlap the test set':'15 of 378 test questions overlap the selection set');
        root.querySelector('[data-desc]').textContent=selection?'Every unique question used in the filtered selection traces also occurs in the test file.':'Fifteen test questions occur in the filtered selection traces; 363 test questions do not.';
        root.querySelector('[data-other]').textContent=selection?'Selection-only questions · 0':'Other test questions · 363';
        root.querySelectorAll('[data-denom]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.denom===mode)));
      }
      root.querySelectorAll('[data-denom]').forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.denom;update();}));update();
    }
  };
})();
