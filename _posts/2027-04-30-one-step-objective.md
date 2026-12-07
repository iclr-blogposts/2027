---
layout: distill
title: "Beyond one-step supervision: a map of methods for long rollouts of chaotic surrogates"
# TODO Emma : écrire un résumé de 2-3 phrases (sans maths ni liens)
description: Autoregressive neural surrogates are increasingly developed, since they offer a cheaper alternative to numerical solvers, and show great performance. However, they are often trained using an MSE (ℓ²) loss, and for chaotic flows, trajectories can decorrelate really fast due to sensitivity to initial conditions. This ℓ² loss is then ill-suited and shows its limits on long rollouts. Several families of methods tackles the limitations of the ℓ² loss, to improve long-term rollout stabilization. This blog offers an overview of these methods, what they share and how they separate.
date: 2027-04-30
future: true
htmlwidgets: true
hidden: false

# Anonymize when submittingw
authors:
  - name: Anonymous

# must be the exact same name as your blogpost
bibliography: 2027-04-30-one-step-objective.bib

toc:
  - name: Context
    subsections:
      - name: Common lens of autoregressive surrogates
      - name: Model failure modes
  - name: The map
  - name: To go further with the methods
    subsections:
      - name: Rollout training
      - name: Sensitivity regularization
      - name: Solver relabeling
      - name: Learning invariant measure
      - name: Spectral refinement
      - name: Physics constrained
  - name: Conclusion

_styles: |
  /* figures embedded from assets/html (animated, with their own styles) */
  /* compact floating table of contents (appears once the page TOC is scrolled past) */
  #osf-toc-btn { position:fixed; top:72px; left:16px; z-index:50; display:none; font:600 13px/1 Roboto,system-ui,sans-serif;
                 padding:.5rem .85rem; border-radius:999px; border:1px solid #d5dae3; background:rgba(255,255,255,.96);
                 color:#1f2430; box-shadow:0 2px 10px rgba(0,0,0,.08); cursor:pointer; }
  #osf-toc-btn.show { display:block; }
  #osf-toc-pop { position:fixed; top:112px; left:16px; z-index:50; display:none; width:270px; max-height:70vh; overflow:auto;
                 padding:.7rem .9rem; border-radius:14px; border:1px solid #d5dae3; background:#fff; box-shadow:0 6px 24px rgba(0,0,0,.12);
                 font:14px/1.35 Roboto,system-ui,sans-serif; }
  #osf-toc-pop.open { display:block; }
  #osf-toc-pop a { display:block; padding:.22rem .4rem; border-radius:6px; color:#1f2430; text-decoration:none; border:0; }
  #osf-toc-pop a.toc-h2 { font-size:14px !important; font-weight:600; margin-top:.25rem; line-height:1.35; }
  #osf-toc-pop a.toc-h3 { padding-left:1.1rem; font-size:13px !important; font-weight:400; color:#4b5563; line-height:1.35; }
  #osf-toc-pop a:hover { background:#f1f3f6; }
  #osf-toc-pop a.cur { background:#eef2f8; color:#1e4f96; font-weight:600; }
  html[data-theme="dark"] #osf-toc-btn, html[data-theme="dark"] #osf-toc-pop { background:#23272e; color:#e6e9ee; border-color:#3a4049; }
  html[data-theme="dark"] #osf-toc-pop a { color:#e6e9ee; }
  html[data-theme="dark"] #osf-toc-pop a.cur { background:#2f3a4a; color:#9cc3ff; }
  .osf-tldr { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1.7fr); gap:1.4rem; align-items:center; }
  @media (max-width:1000px){ .osf-tldr { grid-template-columns:1fr; } }
  @media (min-width:1400px){ .osf-tldr { margin-right:-340px !important; } }
  .osf-tldr { background:#f3f4f6; border:1px solid #e3e6ea; border-radius:14px; padding:1rem 1.3rem 1.1rem; margin:0 0 2rem; }
  html[data-theme="dark"] .osf-tldr { background:#23272e; border-color:#3a4049; }
  d-article p.osf-tldr-title { margin:0 0 .5rem !important; font-size:.8rem; font-weight:700; letter-spacing:.07em; text-transform:uppercase; color:#4b5563; }
  .osf-tldr-go { display:inline-block; margin-top:.7rem; font-weight:600; font-size:.92rem; padding:.3rem .9rem; border-radius:999px;
                 border:1px solid #c9ced6; background:#fff; color:#1f2430 !important; text-decoration:none !important; border-bottom:1px solid #c9ced6 !important; }
  .osf-tldr-go:hover { background:#e9ecf0; }
  figure.osf { margin:1.8rem 0 2.2rem; }
  figure.osf iframe { display:block; width:100%; border:0; }
  figure.osf figcaption { max-width:560px; margin:.5rem auto 0; font-size:.86rem; line-height:1.5; color:rgba(0,0,0,.6); }
  html[data-theme="dark"] figure.osf figcaption { color:rgba(255,255,255,.62); }
  /* side figure in the right margin, next to the text (like the CFM blog).
     The figure takes no room in the text column: its content is pinned in the margin. */
  figure.osf-side { position:relative; height:0; margin:0; overflow:visible; }
  figure.osf-side > .osf-side-in { position:absolute; top:0; left:calc(100% + 36px); width:300px; padding:6px;
                    border-radius:14px; background:rgba(248,250,252,.95); box-shadow:0 2px 10px rgba(0,0,0,.07); z-index:5; }
  html[data-theme="dark"] figure.osf-side > .osf-side-in { background:#fff; }
  figure.osf-side.osf-side-left > .osf-side-in { left:auto; right:calc(100% + 36px); }
  figure.osf-side figcaption { font-size:.78rem; line-height:1.4; margin:.4rem .3rem 0; color:rgba(0,0,0,.6); }
  /* not enough margin: back in the text column */
  @media (max-width:1399px) {
    figure.osf-side { height:auto; margin:1rem 0; }
    figure.osf-side > .osf-side-in { position:static; width:auto; max-width:460px; margin:0 auto; }
  }
  /* box pinned in the left margin, top-aligned where it is placed (Assumptions & scope) */
  .osf-lnote { position:relative; height:0; margin:0; overflow:visible; }
  .osf-lnote > .osf-assume-side { position:absolute; top:0; right:calc(100% + 36px); width:280px; margin:0; font-size:.86rem; line-height:1.5; z-index:4; }
  @media (max-width:1399px) {
    .osf-lnote { height:auto; }
    .osf-lnote > .osf-assume-side { position:static; width:auto; margin:1.2rem 0; font-size:inherit; }
  }
  /* Limitations pinned in the left margin, at the end of each sheet */
  .osf-mnote { position:relative; height:0; margin:0; overflow:visible; }
  .osf-mnote > .osf-box-side { position:absolute; bottom:0; right:calc(100% + 36px); width:280px; margin:0; font-size:.86rem; line-height:1.5; z-index:4; }
  @media (max-width:1399px) {
    .osf-mnote { height:auto; }
    .osf-mnote > .osf-box-side { position:static; width:auto; margin:1.2rem 0; font-size:inherit; }
  }
  .osf-row { display:grid; gap:1.6rem; margin:1.8rem 0 2.2rem; align-items:start;
             grid-template-columns:repeat(auto-fit, minmax(300px, 1fr)); }
  .osf-row figure.osf { margin:0; min-width:0; }
  .osf-row figure.osf figcaption { max-width:none; }

  /* headings: clearer hierarchy */
  d-article h2 { margin-top:3.4rem; }
  d-article h3 { margin-top:2.8rem; padding-top:1.4rem; border-top:1px solid rgba(0,0,0,.1); }
  d-article h2 + h3 { margin-top:1.2rem; padding-top:0; border-top:0; }
  html[data-theme="dark"] d-article h3 { border-top-color:rgba(255,255,255,.12); }
  d-article h4 { text-transform:none; letter-spacing:0; font-size:1.05rem; font-weight:600; margin:1.8rem 0 .4rem; }

  /* display equations get a little air */
  d-article mjx-container[display="true"] { margin:1.1rem 0 !important; }

  /* colour: same palette as the map (state, distribution, sensitivity, constraint) */
  d-article { --osf-blue:#2b7bba; --osf-orange:#e07a1f; --osf-green:#2e9e6a; --osf-purple:#8e5cc4; --osf-ink:#1d4f7a; }
  html[data-theme="dark"] d-article { --osf-blue:#5aa2dc; --osf-orange:#f0a050; --osf-green:#4fc08d; --osf-purple:#b48be0; --osf-ink:#a9cdee; }
  d-article h2 { color:var(--osf-ink); padding-bottom:.4rem; border-bottom:3px solid;
                 border-image:linear-gradient(90deg,var(--osf-blue),var(--osf-orange) 35%,var(--osf-green) 65%,var(--osf-purple)) 1; }
  d-article h3 { color:var(--osf-ink); }
  d-article h4 { color:var(--osf-blue); }
  d-article h3[id]::before { content:""; display:none; width:.62em; height:.62em; border-radius:50%;
                             margin-right:.5em; vertical-align:.08em; background:var(--fam); }
  /* one colour per family, same as the cards of the map (the-map.html) */
  d-article { --fam-ds:#3b7dd8; --fam-gr:#23988a; --fam-im:#d08a1c; --fam-sr:#5e9b3c; --fam-si:#c8507e; --fam-pc:#7b68d9; }
  html[data-theme="dark"] d-article { --fam-ds:#6aa3ec; --fam-gr:#4fc0b2; --fam-im:#e8a94a; --fam-sr:#86c063; --fam-si:#e07fa5; --fam-pc:#a596ee; }
  #rollout-training, #exposure-bias, #distribution-shift, .fam-ds { --fam:var(--fam-ds); }
  #spectral-refinement, #generative-refinement, .fam-gr { --fam:var(--fam-gr); }
  #learning-invariant-measure, .fam-im { --fam:var(--fam-im); }
  #sensitivity-regularization, .fam-sr { --fam:var(--fam-sr); }
  #solver-integration, #solver-relabeling, .fam-si { --fam:var(--fam-si); }
  #physics-constrained, .fam-pc { --fam:var(--fam-pc); }
  #rollout-training::before, #exposure-bias::before, #spectral-refinement::before,
  #distribution-shift::before, #generative-refinement::before, #solver-integration::before, #solver-relabeling::before,
  #learning-invariant-measure::before, #sensitivity-regularization::before, #physics-constrained::before { display:inline-block; }


  /* TODO markers (remove before submission) */
  .todo { color:#c2410c; background:rgba(234,88,12,.12); border:1px solid rgba(234,88,12,.45); border-radius:4px; padding:0 .35em; font-weight:600; font-size:.9em; }
  html[data-theme="dark"] .todo { color:#fb923c; background:rgba(251,146,60,.14); }

  /* key equation box */
  /* COLOUR CODE — blue = equations, red = limitations, pink = important */
  .osf-key { --eq:#5b7cfa; margin:1.4rem 0; padding:.2rem 1.2rem; border-left:4px solid var(--eq);
             background:color-mix(in srgb, var(--eq) 8%, transparent); border-radius:0 10px 10px 0; }
  html[data-theme="dark"] .osf-key { --eq:#8ea4ff; background:color-mix(in srgb, var(--eq) 14%, transparent); }
  .osf-key mjx-container[display="true"] { margin:.8rem 0 !important; }

  /* limitation block (red), use sparingly */
  .osf-box { --c:#e5534b; margin:1.4rem 0; padding:.85rem 1.2rem; border-left:4px solid var(--c);
             background:color-mix(in srgb, var(--c) 7%, transparent); border-radius:0 10px 10px 0; }
  html[data-theme="dark"] .osf-box { --c:#ff8a80; background:color-mix(in srgb, var(--c) 13%, transparent); }
  .osf-box > :first-child { margin-top:0; }
  .osf-box > :last-child { margin-bottom:0; }
  .osf-box > p.osf-box-title { font-weight:600; color:var(--c); margin:0 0 .3rem; }

  /* failure-mode tags (inline) */
  .fm { font-weight:700; padding:0 .3em; border-radius:4px; white-space:nowrap; }
  .fm-blow   { color:#d14343; background:rgba(209,67,67,.12); }
  .fm-drift  { color:var(--osf-orange); background:rgba(224,122,31,.13); }
  .fm-freeze { color:var(--osf-purple); background:rgba(142,92,196,.13); }
  .fm-ice    { color:#2f7fb0; background:rgba(47,127,176,.13); }  /* freeze mode: icy blue */

  /* tag row under each family title: when it acts, what it feeds, which failure mode it targets */
  .osf-tags { display:flex; flex-wrap:wrap; align-items:center; gap:.4rem .5rem; margin:-.4rem 0 1.2rem; font-size:.82rem; }
  /* tags + back link on the heading line, on the right */
  h3 .osf-head-right { float:right; display:flex; align-items:center; gap:.6rem; margin-top:.35rem; font-family:system-ui,sans-serif; font-weight:400; letter-spacing:0; }
  h3 .osf-head-right a.osf-back { float:none; margin:0; }
  h3 .osf-head-right .osf-tags { display:inline-flex; margin:0; font-size:.74rem; }
  .osf-tags .tag { padding:.05em .6em; border-radius:999px; border:1px solid; white-space:nowrap; }
  .tag-when  { color:#475569; border-color:rgba(71,85,105,.4); }
  .tag-input { color:var(--osf-blue); border-color:color-mix(in srgb, var(--osf-blue) 45%, transparent); }
  html[data-theme="dark"] .tag-when { color:#aab4c0; border-color:rgba(170,180,192,.4); }
  .osf-tags .tag-sep { color:rgba(0,0,0,.45); margin-left:.4rem; }
  html[data-theme="dark"] .osf-tags .tag-sep { color:rgba(255,255,255,.5); }

  /* two surrogate cards side by side (Neural ODE / Neural operator) */
  .osf-cards { display:grid; gap:1rem; margin:1.2rem 0; grid-template-columns:repeat(auto-fit, minmax(280px, 1fr)); }
  /* warm coral / apricot instead of blue */
  .osf-card { --w:#5b7cfa; min-width:0; padding:.85rem 1.1rem; border-radius:10px; border-top:4px solid var(--w);
              background:color-mix(in srgb, var(--w) 8%, transparent); }
  html[data-theme="dark"] .osf-card { --w:#8ea4ff; background:color-mix(in srgb, var(--w) 13%, transparent); }
  .osf-card > :first-child { margin-top:0; }
  .osf-card > :last-child { margin-bottom:0; }

  /* collapsible assumptions & scope (slate) */
  /* pink → green, matching the two hypothesis titles inside */
  .osf-assume { --c:#b8336a; --p:#d63f7a; --g:#1f9d55; margin:1.2rem 0; padding:.6rem 1.1rem .6rem 1.35rem; border-radius:0 10px 10px 0;
                       background:
                         linear-gradient(180deg, var(--p), var(--g)) left / 4px 100% no-repeat,
                         linear-gradient(100deg, color-mix(in srgb, var(--p) 10%, transparent), color-mix(in srgb, var(--g) 9%, transparent)); }
  html[data-theme="dark"] .osf-assume { --c:#f472b6; --p:#f472b6; --g:#4ade80;
                       background:
                         linear-gradient(180deg, var(--p), var(--g)) left / 4px 100% no-repeat,
                         linear-gradient(100deg, color-mix(in srgb, var(--p) 15%, transparent), color-mix(in srgb, var(--g) 12%, transparent)); }
  details.osf-assume > summary { cursor:pointer; font-weight:600; color:var(--c); }
  details.osf-assume[open] > summary { margin-bottom:.5rem; }
  .osf-assume > :last-child { margin-bottom:0; }
  details.osf-how { margin:.6rem 0 0; padding:.5rem .8rem; border:1px dashed color-mix(in srgb, var(--c) 45%, transparent); border-radius:8px; background:rgba(255,255,255,.45); }
  details.osf-how > summary { cursor:pointer; font-weight:600; color:var(--c); font-size:.92rem; }
  details.osf-how[open] > summary { margin-bottom:.4rem; }
  html[data-theme="dark"] details.osf-how { background:rgba(255,255,255,.04); }
  /* blue "details" fold (CFM-blog style), same family as the pink→green boxes */
  details.osf-detail { --d:#3b6fb6; margin:1rem 0 .4rem; padding:.55rem 1rem; border-radius:0 10px 10px 0;
                       background: linear-gradient(180deg, var(--d), #6a8fd0) left / 3px 100% no-repeat,
                                   color-mix(in srgb, var(--d) 7%, rgba(255,255,255,.6)); }
  details.osf-detail > summary { cursor:pointer; font-weight:600; color:var(--d); font-size:.95rem; }
  details.osf-detail[open] > summary { margin-bottom:.5rem; }
  html[data-theme="dark"] details.osf-detail { --d:#8fb3ec; background: linear-gradient(180deg, var(--d), #6a8fd0) left / 3px 100% no-repeat, rgba(143,179,236,.10); }
  .osf-theory > p.osf-part:first-of-type { margin-top:.2rem; }
  p.osf-assume-title { font-weight:600; color:var(--c); margin:0 0 .5rem; }
  /* GIF with a play button (failure modes) */
  .osf-gif { position:relative; border-radius:10px; overflow:hidden; background:#fafbfc; }
  .osf-gif img, .osf-gif video { display:block; width:100%; height:auto; cursor:pointer; }
  /* boxed button in the top-left corner, out of the way of the drawing */
  .osf-gif-play { position:absolute; left:10px; top:10px; display:flex; align-items:center; gap:.4rem;
                  padding:.35rem .75rem; border:1.5px solid #5b6b86; border-radius:8px; cursor:pointer; font:600 .85rem/1 system-ui,sans-serif;
                  color:#3b4a63; background:rgba(255,255,255,.92); box-shadow:0 2px 8px rgba(0,0,0,.08); transition:background .15s, opacity .2s; }
  .osf-gif-play:hover { background:#eef2f8; }
  .osf-gif-icon { font-size:.75rem; }
  /* small coloured blocks (Mode of failures = pink, Evaluation framework = green), same palette as Assumptions & scope */
  .osf-block { --b:#d63f7a; margin:1rem 0; padding:.7rem 1.1rem; border-left:4px solid var(--b); border-radius:0 10px 10px 0;
               background:color-mix(in srgb, var(--b) 8%, transparent); }
  .osf-block-pink  { --b:#d63f7a; }
  .osf-block-green { --b:#1f9d55; }
  html[data-theme="dark"] .osf-block-pink  { --b:#f472b6; background:color-mix(in srgb, var(--b) 13%, transparent); }
  html[data-theme="dark"] .osf-block-green { --b:#4ade80; background:color-mix(in srgb, var(--b) 12%, transparent); }
  .osf-block > :first-child { margin-top:0; }
  .osf-block > :last-child { margin-bottom:0; }
  .osf-block > p.osf-block-title { font-weight:600; color:var(--b); margin:0 0 .3rem; }   /* same as the Limitation title */
  /* small title inside a fold */
  p.osf-sub-title { margin:.9rem 0 .4rem; font-weight:700; font-size:.95rem; color:var(--c); letter-spacing:.01em; }
  /* coloured guiding questions in the text */
  .osf-q { color:#d63f7a; font-weight:600; }
  html[data-theme="dark"] .osf-q { color:#f472b6; }

  /* FAMILY SHEET template: Concept (visible) · Theory (fold, blue) · Limitations (fold, red) */
  d-article p.osf-concept { margin:1.1rem 0 0 !important; font-weight:700; font-size:.82rem; letter-spacing:.08em; text-transform:uppercase; color:#1f2430; }
  html[data-theme="dark"] p.osf-concept { color:#e6e9ee; }
  d-article p.osf-concept + p { margin-top:.15rem; }
  /* Theory = violet → turquoise, Limitations = tangerine → pink */
  details.osf-fold { --f1:#7c5cff; --f2:#22c3d6; margin:.8rem 0; padding:.55rem 1.1rem .55rem 1.3rem; border-radius:0 12px 12px 0;
                     background:
                       linear-gradient(180deg, var(--f1), var(--f2)) left / 4px 100% no-repeat,
                       linear-gradient(100deg, color-mix(in srgb, var(--f1) 7%, transparent), color-mix(in srgb, var(--f2) 7%, transparent)); }
  details.osf-fold.theory { --f1:#7c5cff; --f2:#22c3d6; }
  details.osf-fold.limits { --f1:#ff8a3d; --f2:#ff4d8d; }
  html[data-theme="dark"] details.osf-fold.theory { --f1:#a28bff; --f2:#5fe0ee; }
  html[data-theme="dark"] details.osf-fold.limits { --f1:#ffad70; --f2:#ff7fae; }
  details.osf-fold > summary { cursor:pointer; list-style:none; display:inline-flex; align-items:center; gap:.45rem;
                               font-weight:700; font-size:.78rem; letter-spacing:.08em; text-transform:uppercase; color:#fff;
                               padding:.28rem .8rem; border-radius:999px; background:linear-gradient(90deg, var(--f1), var(--f2)); }
  details.osf-fold > summary::-webkit-details-marker { display:none; }
  details.osf-fold > summary::before { content:"▸"; transition:transform .15s; }
  details.osf-fold[open] > summary::before { transform:rotate(90deg); }
  details.osf-fold[open] > summary { margin-bottom:.6rem; }
  details.osf-fold > :last-child { margin-bottom:.3rem; }
  /* inside a fold, equation box and limitation box lose their own frame (the fold already gives the colour) */
  details.osf-fold .osf-box { border-left:0; background:none; padding:0; margin:.4rem 0; }
  details.osf-fold .osf-box > p.osf-box-title { display:none; }

  /* ================= PALETTE (overrides the colours above) =================
     navy  = equations        gold = theory / concept
     red   = limitations      rose = important (questions, key blocks)
     Assumptions & Chaotic sensitivity keep their rose → green gradient.      */
  d-article { --navy:#34508a; --gold:#a8741a; --red:#b9382f; --rose:#b0306a; --sage:#3f7d5c; }
  html[data-theme="dark"] d-article { --navy:#9db3e6; --gold:#e0b45c; --red:#f08a80; --rose:#ef8ab8; --sage:#8fcfa8; }

  /* shared "editorial" frame: solid bar, warm tinted paper, thin outline, rounded right side */
  .osf-key, .osf-box, .osf-card, .osf-block, details.osf-fold {
    border-left:5px solid var(--k) !important; border-top:1px solid color-mix(in srgb, var(--k) 22%, transparent);
    border-right:1px solid color-mix(in srgb, var(--k) 22%, transparent); border-bottom:1px solid color-mix(in srgb, var(--k) 22%, transparent);
    border-radius:0 14px 14px 0; background:color-mix(in srgb, var(--k) 6%, #fffdf8) !important; }
  html[data-theme="dark"] .osf-key, html[data-theme="dark"] .osf-box, html[data-theme="dark"] .osf-card,
  html[data-theme="dark"] .osf-block, html[data-theme="dark"] details.osf-fold { background:color-mix(in srgb, var(--k) 12%, transparent) !important; }
  .osf-key  { --k:var(--navy); }
  .osf-card { --k:var(--navy); border-top-width:1px; }
  .osf-box  { --k:var(--red); --c:var(--red); }
  .osf-block-pink  { --k:var(--rose); --b:var(--rose); }
  .osf-block-green { --k:var(--sage); --b:var(--sage); }
  details.osf-fold.theory { --k:var(--gold); }
  details.osf-fold.limits { --k:var(--red); }

  /* pill titles, outlined (Limitation, Theory, block titles) */
  .osf-box > p.osf-box-title, .osf-block > p.osf-block-title, details.osf-fold > summary {
    display:inline-flex; align-items:center; gap:.45rem; padding:.22rem .8rem; border:1.5px solid var(--k); border-radius:999px;
    font-weight:700; font-size:.74rem; letter-spacing:.1em; text-transform:uppercase; color:var(--k); background:transparent; }
  details.osf-fold > summary { cursor:pointer; list-style:none; }
  details.osf-fold > summary::before { content:"›"; font-size:1rem; line-height:1; transition:transform .15s; }
  details.osf-fold[open] > summary::before { transform:rotate(90deg); }
  details.osf-fold:not([open]) > summary:hover { background:color-mix(in srgb, var(--k) 10%, transparent); }
  .osf-box > p.osf-box-title, .osf-block > p.osf-block-title { margin:0 0 .6rem; }

  /* underlined sub-titles that split a Theory fold into parts */
  /* sub-titles inside Theory: same look as CONCEPT (black, small caps) */
  d-article p.osf-part { margin:1.3rem 0 .5rem; font-weight:700; font-size:.82rem; letter-spacing:.08em;
    text-transform:uppercase; color:#1f2430; }
  html[data-theme="dark"] d-article p.osf-part { color:#e6e9ee; }
  details.osf-fold > summary + p.osf-part { margin-top:.4rem; }
  /* the word "attractor", styled like the attractor ellipse in the schemas */
  .att-word { color:#5f6b7a; background:#eef2f6; border:1px dashed #a0aab8; border-radius:999px; padding:0 .45em; white-space:nowrap; }
  html[data-theme="dark"] .att-word { color:#c3ccd8; background:rgba(160,170,184,.16); }
  /* family names in transitions, in the colour of their family (same as the map) */
  .fam-word { color:var(--fam); font-weight:600; padding:.02em .35em; border-radius:5px;
               background:color-mix(in srgb, var(--fam) 14%, transparent); box-decoration-break:clone; -webkit-box-decoration-break:clone; }
  /* a limitation inside the running text: red, highlighted */
  .lim-word { color:var(--red); font-weight:600; padding:.02em .3em; border-radius:5px;
              background:color-mix(in srgb, var(--red) 12%, transparent); box-decoration-break:clone; -webkit-box-decoration-break:clone; }
  /* Concept label = gold, plain uppercase */
  /* important things in rose */
  .osf-q { color:var(--rose) !important; }
  a.osf-back { display:inline-block; margin:.2rem 0 .6rem; font-size:.8rem; color:#5b6b86; text-decoration:none; }
  h3 a.osf-back { float:right; margin:.45rem 0 0 1rem; font-size:.78rem; font-weight:400; font-family:system-ui,sans-serif; letter-spacing:0; }
  a.osf-back:hover { text-decoration:underline; }
  /* coloured titles for each hypothesis inside the assumptions box */
  .hyp { display:inline-block; margin-right:.45rem; padding:.05rem .6rem; border-radius:999px; font-size:.85em; font-weight:600;
         color:var(--h); background:color-mix(in srgb, var(--h) 14%, transparent); border:1px solid color-mix(in srgb, var(--h) 35%, transparent); }
  .hyp-pink  { --h:#d63f7a; }
  .hyp-green { --h:#1f9d55; }
  html[data-theme="dark"] .hyp-pink  { --h:#f472b6; }
  html[data-theme="dark"] .hyp-green { --h:#4ade80; }


  /* sub-dropdown inside a family (Thermalizer, off-attractor, derivation), in the family colour */
  details.osf-sub { margin:1.2rem 0; padding:.55rem 1.1rem; border-left:3px solid var(--fam);
                    border-radius:0 10px 10px 0; background:color-mix(in srgb, var(--fam) 4%, transparent); }
  details.osf-sub > summary { cursor:pointer; font-weight:600; font-size:1.02rem; color:var(--fam); }
  details.osf-sub[open] > summary { margin-bottom:.7rem; }
  details.osf-sub > :last-child { margin-bottom:0; }

  /* collapsible author notes (remove before submission) */
  details.osf-notes { margin:2rem 0; padding:.6rem 1rem; border:1px dashed rgba(234,88,12,.55);
                      border-radius:8px; background:rgba(234,88,12,.05); font-size:.9rem; }
  details.osf-notes > summary { cursor:pointer; font-weight:700; color:#c2410c; }
  html[data-theme="dark"] details.osf-notes > summary { color:#fb923c; }
---

<div class="osf-tldr" markdown="1">
<div class="osf-tldr-text" markdown="1">
<p class="osf-tldr-title">TL;DR What this blog is about</p>

Neural surrogates developed to solve PDE are often built on the **autoregressive scheme**. In this blog,

- We first identify common [failure modes](#model-failure-modes) of this scheme and present the usual [evaluation framework](#model-failure-modes).
- We study the methods that aim to improve long term rollouts of autoregressive surrogates, and build [a map](#the-map) that sorts them into six families. The map is not exhaustive : the aim is to add new or missing references collaboratively.
- For each family, we give a [step-by-step scheme](#to-go-further-with-the-methods), a common loss to compare its methods, and its limitations.


<a class="osf-tldr-go" href="#the-map">Navigate through the map ↓</a>
</div>
<div class="osf-tldr-img">
<a href="#the-map"><img src="{{ 'assets/img/2027-04-30-one-step-objective/map-overview.png' | relative_url }}" alt="The map: six families of methods around the one-step map" style="width:100%; height:auto; border-radius:10px; display:block;"></a>
</div>
</div>

## Context


### Common lens of autoregressive surrogates

We consider evolution Partial Differential Equations (PDEs) of the form:

$$
\partial_t u = \mathcal{F}(u, \partial_x u, \partial_{xx} u, \dots),
$$

where $$\mathcal{F}$$ is a nonlinear operator governing the evolution of the spatio-temporal field $$u$$. In practice, the field is discretized on a grid: with $$d$$ points per spatial dimension, a state $$u_t$$ lives in $$\mathcal{U} = \mathbb{R}^{d^2}$$ in 2D, or $$\mathbb{R}^{d^3}$$ in 3D.

**The solver.** Trajectories are generated by Direct Numerical Simulation (DNS): a numerical solver $$S$$ (e.g. Euler or Runge–Kutta schemes) knows $$\mathcal{F}$$ and integrates the dynamics over a time step $$\Delta t$$, starting from an initial condition $$u_0$$:

$$
u_{t+\Delta t} = S(\mathcal{F}, u_t, \Delta t).
$$

<details class="osf-detail" markdown="1">
<summary>Click here to see how the solver step and the model step differ</summary>

The solver integrates the dynamics with a small internal time step $$\delta t$$, and the trajectories are then subsampled with a much larger step $$\Delta t$$, which is the step of the surrogate. $$S(\mathcal{F}, u_t, \Delta t)$$ therefore denotes the solver integrated over $$\Delta t / \delta t$$ internal steps.

For instance, in our dataset, the solver runs with $$\delta t = 10^{-3}$$, while the model predicts every $$\Delta t = 0.5$$.

</details>

**The flow map.** For a fixed $$\Delta t$$, one step of the solver defines the discrete flow map of the dynamical system:

$$
\Phi : \mathcal{U} \to \mathcal{U}, \qquad u_t \mapsto u_{t+\Delta t}.
$$

**The surrogate.** The dataset is made of DNS trajectories, and the surrogate $$f_\theta$$ is trained to approximate $$\Phi$$ from pairs $$(u_t, u_{t+\Delta t})$$.

#### Learning the one-step map

<div class="osf-lnote" markdown="1">
<div class="osf-assume osf-assume-side" markdown="1">
<p class="osf-assume-title">Assumptions &amp; scope</p>

<span class="hyp hyp-pink">Markovian dynamics</span>

- The dynamics are Markovian: the next state depends only on the current one, which is why the models take a single state as input.

<span class="hyp hyp-green">Windows prediction model</span>

- We leave aside the models that predict a window of several future states at once <d-cite key="brandstetter2023messagepassingneuralpde"></d-cite>, <d-cite key="koupai2026efficientgenerativetransformeroperators"></d-cite>. To generate a long trajectory, they still have to be rolled out autoregressively, window after window, so they face the same long-term issues.
- Therefore, so that all families can be compared within a single framework, this post focuses on methods built around one-step prediction.

</div>
</div>

There are two ways to learn the one step map :

<div class="osf-cards" markdown="1">

<div class="osf-card" markdown="1">

**Neural ODEs** learn the right-hand side, $$\mathcal{F}_\theta \approx \mathcal{F}$$, and
recover the step by integrating it with a numerical scheme, usually the same one the solver uses:

$$f_\theta(u_t) = u_t + \int_t^{t+\Delta t} \mathcal{F}_\theta\big(u(s)\big)\, ds .$$

</div>

<div class="osf-card" markdown="1">

**Direct maps** learn to predict the step itself, and the integration is implicit in the map:

$$f_\theta : u_t \mapsto u_{t+\Delta t}, \qquad f_\theta \approx \Phi .$$

</div>

</div>

Most of the methods  we present are developped on direct maps, but they can be adapted for both methods.


#### Training and inference

A surrogate is used in two distinct phases, which do not see the same inputs.

<figure class="osf-side"><div class="osf-side-in">
<iframe src="{{ 'assets/html/2027-04-30-one-step-objective/panel-common-lens.html' | relative_url }}?part=training" title="training" frameborder="0" scrolling="no" width="100%" height="260" style="display:block; border:0;"></iframe>
<figcaption><strong>Training.</strong> The surrogate <i>f</i><sub>θ</sub> is always applied to a data state <i>u</i><sub>t</sub> ∼ μ and compared with the solver step Φ(<i>u</i><sub>t</sub>) = <i>u</i><sub>t+Δt</sub>.</figcaption>
</div></figure>

**Training.** The model learns a single step: given a state $$u_t$$ taken from the dataset, it predicts the next state, and this prediction is compared with the solver's state $$u_{t+\Delta t}$$. All the models we consider are trained with the one-step loss

<div class="osf-key" markdown="1">

$$\mathcal{L}_{\text{1-step}}(\theta)
  = \mathbb{E}_{u_t \sim \mu}\big\| {\color{#d6455d}f_\theta(u_t)} - {\color{#64748b}u_{t+\Delta t}} \big\|^2 ,$$

</div>

where $$\mu$$ is the distribution of states in the dataset.

<figure class="osf-side osf-side-left"><div class="osf-side-in">
<iframe src="{{ 'assets/html/2027-04-30-one-step-objective/panel-common-lens.html' | relative_url }}?part=inference" title="inference" frameborder="0" scrolling="no" width="100%" height="260" style="display:block; border:0;"></iframe>
<figcaption><strong>Inference.</strong> Each prediction is fed back as the next input, so one-step errors accumulate and the rollout <i>f</i><sub>θ</sub><sup>k</sup>(<i>u</i><sub>0</sub>) drifts away from the reference trajectory Φ<sup>k</sup>(<i>u</i><sub>0</sub>).</figcaption>
</div></figure>

**Inference.** Once trained, the model has to predict a whole trajectory from an initial condition $$u_0$$ alone. No data is available along the way, so we roll out $$f_\theta$$: we apply it recursively, feeding each prediction back as the next input. With $$f_\theta^{k} = f_\theta \circ \cdots \circ f_\theta$$ ($$k$$ times), the rollout is

$$\hat u_k = f_\theta^{k}(u_0).$$

The **gap between the two phases is the core of the problem**: during training, the model only sees true states, whereas at inference it is fed with its own predictions, so its errors accumulate.

One-step $$\ell^2$$ supervision is the common baseline for all of the methods described below in [our map](#the-map).
To make long rollouts more <span class="osf-q">stable</span>, each method adds a training swignal or inference correction that the $$\ell^2$$ loss does not provide. 

But first, <span class="osf-q">what do we mean by stability?</span> And <span class="osf-q">which failure modes do autoregressive models face?</span>

### Model failure modes

**Failure modes.** Over long horizons, autoregressive models can fail in different ways. They can <span class="fm fm-blow">blow up</span>, which means they are numerically unstable (they explode or dissipate). If they stay bounded, they can still <span class="fm fm-drift">drift</span>: their physical statistics are no longer correct. Otherwise, they look <span class="fm fm-freeze">healthy</span>, which means they stay close to the statistics of the real physics.

On 3D turbulence, <d-cite key="dai2026stayingattractorsupervisingneural"></d-cite> identify these modes, as well as a <span class="fm fm-ice">freeze</span> mode, where the model ends up predicting the same frame over long rollouts (persistence). None of our models freeze, but it remains a possible failure.

**Evaluation.** Methods are usually compared through the NRMSE (normalized root mean square error : distance to the truth), the kinetic energy of the system (blow-up or dissipation) and the spatial energy spectrum (which scales carry the wrong amount of energy). Each failure mode shows a specific pattern on these metrics, as shown in [Figure 1](#fig-failure-modes):


<figure class="osf l-page" id="fig-failure-modes">
<div class="osf-gif">
<video src="{{ 'assets/html/2027-04-30-one-step-objective/failure-modes.mp4' | relative_url }}" poster="{{ 'assets/html/2027-04-30-one-step-objective/failure-modes-end.png' | relative_url }}" muted playsinline preload="none" aria-label="Rollouts of a healthy, a drifting and a blowing-up model against the truth, with NRMSE, kinetic energy and energy spectrum over time" width="1600" height="835"></video>
<button type="button" class="osf-gif-play" aria-label="Play the animation"><span class="osf-gif-icon">▶</span><span class="osf-gif-label">Play</span></button>
</div>
<figcaption><strong>Figure 1.</strong> Trajectories of the 2D Kolmogorov flow generated by different models (trained with different losses) on the same dataset.</figcaption>
</figure>

<script>
/* Video player: shows the last frame (poster); the button toggles Play / Pause, and Replay at the end.
   Clicking the video also toggles. Runs once the page is parsed, so it handles the video in Chaotic sensitivity too. */
document.addEventListener('DOMContentLoaded', function () {
document.querySelectorAll('.osf-gif').forEach(function (box) {
  var v = box.querySelector('video'), btn = box.querySelector('.osf-gif-play'),
      icon = btn.querySelector('.osf-gif-icon'), label = btn.querySelector('.osf-gif-label');
  function show(i, t) { icon.textContent = i; label.textContent = t; btn.setAttribute('aria-label', t); }
  function toggle() { if (v.paused || v.ended) v.play(); else v.pause(); }
  v.addEventListener('play',  function () { show('❚❚', 'Pause'); });
  v.addEventListener('pause', function () { if (!v.ended) show('▶', 'Play'); });
  v.addEventListener('ended', function () { show('↻', 'Replay'); });
  btn.addEventListener('click', toggle);
  v.addEventListener('click', toggle);
});
});
</script>

What all failure modes share is a **spectral bias** at the small scales, which are under-resolved by the models. <d-cite key="chattopadhyay2024challengeslearningmultiscaledynamics"></d-cite> study which directions of spectral error lead to blow-up.

In [Figure 1](#fig-failure-modes), the NRMSE of every model grows until it plateaus or explodes. We call $$t^*$$ the time at which the predicted trajectory and the reference trajectory (truth) have completely decorrelated.
But is the accumulation of model errors the only source of this decorrelation?

<figure class="osf-side" id="fig-chaos"><div class="osf-side-in">
<div class="osf-gif">
<video src="{{ 'assets/html/2027-04-30-one-step-objective/chaos-divergence.mp4' | relative_url }}" poster="{{ 'assets/html/2027-04-30-one-step-objective/chaos-divergence-end.png' | relative_url }}" muted playsinline preload="none" aria-label="Two solver trajectories from the same initial condition, one perturbed, and their NRMSE over 60 steps" width="1200" height="1108"></video>
<button type="button" class="osf-gif-play" aria-label="Play the animation"><span class="osf-gif-icon">▶</span><span class="osf-gif-label">Play</span></button>
</div>
<figcaption><strong>Figure 2.</strong> Two solver trajectories starting from the same initial condition, one of them slightly perturbed, over 60 rollout steps, and the NRMSE between them.</figcaption>
</div></figure>

<div class="osf-assume" markdown="1">
<p class="osf-assume-title">Chaotic sensitivity</p>

No: the dynamics are chaotic, so even the numerical solver cannot follow the reference trajectory for long. To isolate this sensitivity to the initial condition, we compare two solver trajectories that start from almost the same initial condition, and measure how the initial perturbation is amplified over time ([Figure 2](#fig-chaos)).

<details class="osf-detail" markdown="1">
<summary>Click here to see how we built the chaos divergence</summary>

Starting from an initial condition $$u_0$$, we apply a uniform Gaussian perturbation with relative amplitude $$\alpha$$:

<div class="osf-key" markdown="1">

$$
\begin{aligned}
\text{reference:}\quad & S(\mathcal{F},\, u_0,\, \Delta t) \\
\text{perturbed:}\quad & S(\mathcal{F},\, u_0 + \alpha\,\sigma_\omega\,\varepsilon,\, \Delta t),
\qquad \varepsilon \sim \mathcal{N}(0, I),\quad \alpha = 10^{-3}
\end{aligned}
$$

</div>

where $$\sigma_\omega$$ is the standard deviation of the vorticity field over the dataset. The NRMSE between the two trajectories measures how fast they decorrelate.

The choice of $$\alpha = 10^{-3}$$ is arbitrary: the larger the perturbation, the faster the two trajectories decorrelate.

</details>

</div>

<div class="osf-mnote" data-top="1" markdown="1">
<div class="osf-box osf-box-side" markdown="1">
<p class="osf-box-title">Limitation — RMSE after decorrelation</p>

- The two solver trajectories decorrelate after only a few steps, and their RMSE plateaus at the size of the attractor, $$\sigma_\omega$$, just like the models.
- Therefore, beyond the decorrelation horizon $$t^*$$, the RMSE only measures the distance between two independent trajectories and no longer assesses the quality of the model.

→ Matching the reference trajectory is no longer the goal: from there on, models have to be assessed with statistical metrics, or by analyzing the local error dynamics, as done in <d-cite key="gauillardAnatomyRolloutError2026"></d-cite>.

</div>
</div>


Now that we presented the different failures mode of the models.  We provide a map of the different families of methods that attempts to tacke these failures. This is our main contribution.


## The map
This map is **not exhaustive**: its goal is to draw parallels between the main families of methods, and it is meant to grow as missing and new references are added.

**What families have in common?** What we found in common is that these methods all start from a one-step prediction/supervision, and act on a few levers to improve rollouts: the input, the target, the loss (a new criterion on the network), or the output of the model. A family can act on several of them, as summarized in the [conclusion](#conclusion). 

Every panel below starts from the same basis: one step of $$f_\theta$$, at training (one-step supervision) or at inference (one-step prediction).


<div class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-one-step-objective/the-map.html' | relative_url }}" title="Map of the families beyond one-step supervision" frameborder="0" scrolling="no" width="100%" height="820" style="display:block; border:0;"></iframe>
</div>


## To go further with the methods

### Rollout training <span class="osf-head-right"><a class="osf-back" href="#the-map">↑ back to the map</a> <span class="osf-tags"><span class="tag tag-when">training</span></span></span> {#rollout-training}


<figure class="osf-side"><div class="osf-side-in">
<iframe src="{{ 'assets/html/2027-04-30-one-step-objective/panel-rollout-training.html' | relative_url }}" title="rollout training, step by step" frameborder="0" scrolling="no" width="100%" height="330" style="display:block; border:0;"></iframe>
</div></figure>

<p class="osf-concept">Concept</p>
With $$\mathcal{L}_{\text{1-step}}$$ alone, the model never sees its own predictions as inputs during training. At inference, however, it is fed with its own outputs, which can, at one point, leave the training distribution and lead to larger and larger errors. This is what we call the **exposure bias**.

To mitigate it, these methods expose the model to its own predictions during training, so that rollouts are more stable at inference. The most direct option is **unrolled training**, which rolls the model out over $$k$$ steps during training <d-cite key="list2024differentiabilityunrolledtrainingneural"></d-cite>. To make it cheaper, the **pushforward trick** avoid backpropagating through the whole chain, by stopping the gradient <d-cite key="brandstetterMessagePassingNeural2023c"></d-cite>. And **generalized teacher forcing** <d-cite key="hessGeneralizedTeacherForcing2023"></d-cite> interpolates between the model's prediction and the true state (teacher forcing) at each step. 

<div class="osf-assume osf-theory" markdown="1">
<p class="osf-assume-title">What gives the different variants in terms of loss</p>

The basis is to use $$\mathcal{L}_{\text{1-step}}$$ for one step training. The variants above add a multi-step term to it where they can stograd rolled out prediction, interpolate or backpropagate across all steps:

<div class="osf-key" markdown="1">

$$
  \mathcal{L}_{k\text{-steps}}(\theta)
  = \mathbb{E}\sum_{j=2}^{k} \omega_j \big\| \text{Variants}(f_\theta^{j}(u_t)) - \Phi^{j}(u_t) \big\|^2 ,
$$

$$
\mathcal{L} = \mathcal{L}_{\text{1-step}} + \mathcal{L}_{k\text{-steps}}
$$

</div>

*Note on the weights.* The weights $$\omega_j$$ are representing how much each rollout depth $$j$$ is counting in the loss. It is often chosen decreasing in $$j$$, so that long rollout have less impact.

*Note on the Variants.*

- Pushforward trick: $$\;\text{Variants}\big(f_\theta^{j}(u_t)\big) = f_\theta\big(\mathrm{sg}\big[f_\theta^{\,j-1}(u_t)\big]\big)$$, where $$\mathrm{sg}$$ is the stop-gradient.
- Generalized teacher forcing: the input of each step is a mix of the model's prediction and the true state, $$\;\tilde u_{t+j} = (1-\alpha)\, f_\theta(\tilde u_{t+j-1}) + \alpha\, u_{t+j}, \quad \alpha \in [0,1]$$.


{% comment %}\textcolor{red}{There is also the shadowing.}{% endcomment %}

</div>

<div class="osf-mnote" markdown="1">
<div class="osf-box osf-box-side" markdown="1">
<p class="osf-box-title">Limitations</p>

- Can sometimes lead to exploding gradients with rollout depth <d-cite key="mikhaeil2022difficultylearningchaoticdynamics"></d-cite>; 

</div>
</div>


Some methods try to imitate the model's predictions in a cheaper way, by pertubing the input with different type of noises <d-cite key="sanchezgonzalez2020learning"></d-cite>. Besides teaching the model to live with its own error, one can directly act on how much these errors are amplified in between two steps. This is done by <span class="fam-word fam-sr">sensitivity regularization</span>.


### Sensitivity regularization <span class="osf-head-right"><a class="osf-back" href="#the-map">↑ back to the map</a> <span class="osf-tags"><span class="tag tag-when">training</span></span></span> {#sensitivity-regularization}


<figure class="osf-side"><div class="osf-side-in">
<iframe src="{{ 'assets/html/2027-04-30-one-step-objective/panel-sensitivity-steps.html' | relative_url }}" title="sensitivity regularization, step by step" frameborder="0" scrolling="no" width="100%" height="380" style="display:block; border:0;"></iframe>
</div></figure>

<p class="osf-concept">Concept</p>

Propagation of the error in short term is linked to the norm of the Jacobian of the netwrok, i.e. the local Lipschitz constant of the network.  The more the output moves when the input moves, the faster an error is amplified and the more likely the rollout will diverge numerically. <span class="fam-word fam-sr">Sensitivity regularization</span> penalizes this amplification directly.

<div class="osf-assume osf-theory" markdown="1">
<p class="osf-assume-title">In practice: how papers regularize the Jacobian</p>

Computing the full Jacobian of the network is too expensive. Methods are developed to regularize in a cheaper way:

*Shrinking the norm.* The penalty is the squared Frobenius norm of the Jacobian, estimated with random directions $$v$$ (Hutchinson estimator):

<div class="osf-key" markdown="1">

$$
\mathcal L(\theta) = \mathcal L_{\text{1-step}}(\theta) + \lambda\, \mathbb E_{u_t \sim \mu}\, \mathbb E_{v} \big\| J_{f_\theta}(u_t)\, v \big\|_2^2 ,
\qquad \mathbb E_v \|J v\|_2^2 = \|J\|_F^2 .
$$

</div>

- JAWS <d-cite key="nie2026jacobianadaptiveweightingstabilityenhancing"></d-cite> also constrains this norm, but relaxes the constraint where the gradient of the flow are high and the network has to be expressive.

- *Matching the true Jacobian.* Instead of making it small, <d-cite key="janvier2026jacobianregularizationstabilizeslongterm"></d-cite> supervise the Jacobian of the vector field $$F_\theta$$ of a neural ODE against the true one, along the true direction of the dynamics $$F$$.

<details class="osf-detail" markdown="1">
<summary>Click here to understand why the Jacobian controls error growth</summary>

In the short term, we can say that the error is tiny enough to linearize and get a formula with the Jacobian of the network : 

With $$\hat u_k = u_k + e_k$$ and $$\|e_k\|$$ small, we can linearize:

$$f_\theta(\hat u_k) = f_\theta(u_k) + J_{f_\theta}(u_k)\, e_k + O(\|e_k\|^2)$$

With $$J_{f_\theta}$$ being the jacobian of the network. 
This gives with $$O(\|e_k\|^2)$$ small:

$$e_{k+1} \approx J_{f_\theta}(u_k)\, e_k .$$

So, like a geometric sequence, the error after $$k$$ steps is (limited for small errors so a few $$k$$ steps)

$$e_k \approx J_{f_\theta}(u_{k-1}) \cdots J_{f_\theta}(u_0)\, e_0 ,$$

and we are able to bound it:

<div class="osf-key" markdown="1">

$$
\|e_k\| \;\le\; \Big( \prod_{i=0}^{k-1} \big\| J_{f_\theta}(u_i) \big\| \Big)\, \|e_0\| .
$$

</div>

</details>
</div>

<div class="osf-mnote" markdown="1">
<div class="osf-box osf-box-side" markdown="1">
<p class="osf-box-title">Limitations</p>


- If the constraints on the Jacobian are too hard, contracting some directions tends to reduce chaos expressivity 
- Computing the Jacobian of the network can be sometimes costly.

</div>
</div>


After $$t^*$$, the error is no longer small and the reference  trajectory is no longer a meaningfyl target. The target needs to be recomputed from the model's own states. This is what <span class="fam-word fam-si">solver relabeling</span> does.

### Solver relabeling <span class="osf-head-right"><a class="osf-back" href="#the-map">↑ back to the map</a> <span class="osf-tags"><span class="tag tag-when">training</span> <span class="tag tag-when">↻ post-training</span></span></span> {#solver-relabeling}


<figure class="osf-side"><div class="osf-side-in">
<iframe src="{{ 'assets/html/2027-04-30-one-step-objective/panel-solver-relabeling-steps.html' | relative_url }}" title="solver relabeling, step by step" frameborder="0" scrolling="no" width="100%" height="380" style="display:block; border:0;"></iframe>
</div></figure>

<p class="osf-concept">Concept</p>

The idea here is inspired by the RMSE curve in [context](#model-failure-modes). After a certain time, the trajectories decorrelate because of chaotic sensitivity, and comparing the predicted trajectory to the ground-truth trajectory is no longer informative. Instead, we can plug the solver on the predicted state $$\hat{u}_t$$ at time $$t$$: $$S(\mathcal{F},\hat{u}_t, \Delta t)$$ gives a new ground truth.

<div class="osf-assume osf-theory" markdown="1">

<p class="osf-part">A common loss</p>

These methods supervise rolled-out predictions with new targets computed by the solver. The model thus learns how the true dynamics would evolve from these states, instead of fitting the initial reference. This is a form of **data augmentation**, which improves the long-term performance of the surrogate.

To go further, the authors of <d-cite key="dai2026stayingattractorsupervisingneural"></d-cite> developed additional data augmentation methods. They supervise other off-attractor states that are poorly represented in the training data: adversarial pertubed states and unstable directions of the dynamics. The DNS relabeling is computed once, **freezed** and stored as a new part of the dataset. Their methods is borrowing also from <span class="fam-word fam-im">learning invariant measure</span>, <span class="fam-word fam-sr">sensitivity regularization</span> families.

<div class="osf-key" markdown="1">

$$
\mathcal{L}(\theta) = (1-p)\,\mathcal{L}_{\text{1-step}}(\theta)
+ p\; \mathbb{E}_{\tilde u \sim \nu}\;
\ell\big( f_\theta,\, \tilde u,\, \mathrm{sg}\big[S(\mathcal{F}, \tilde u, \Delta t)\big] \big)
$$

</div>

where 
- $$\nu$$ is a distribution of off-attractor states;
- $$\ell$$ compares the model with the solver started from $$\tilde u$$;
- $$\mathrm{sg}[\cdot]$$ is a stop-gradient: the solver target is frozen, no gradient flows through it.

The methods differ in how they generate the distribution $$\nu$$, when they call the solver, and the loss $$\ell$$:

| | states $$\tilde u \sim \nu$$ | solver | $$\ell$$ |
|---|---|---|---|
| Solver-as-Teacher <d-cite key="wei2026solver"></d-cite> | rollouts of the current $$f_\theta$$ | on policy, at each training step | $$\sum_{j=1}^{m} \lambda^{j-1} \Vert f_\theta^{\,j}(\tilde u) - S^{j}(\tilde u)\Vert^2$$ ($$L^2$$ + Sobolev) |
| Staying on the attractor <d-cite key="dai2026stayingattractorsupervisingneural"></d-cite> | rollouts, adversarial perturbations and unstable directions of the dynamics | once per training phase: frozen pairs $$(\tilde u,\, S^{j}(\tilde u))$$ added to the dataset | $$\frac{1}{K}\sum_{j=1}^{K} \frac{\Vert f_\theta^{\,j}(\tilde u) - S^{j}(\tilde u)\Vert^2}{\Vert S^{j}(\tilde u) - S^{j-1}(\tilde u)\Vert^2}$$ (multi-step, normalized) |

Solver-as-Teacher also keeps an anchor loss on the reference trajectory (as in <span class="fam-word fam-ds">rollout training</span>).


</div>

<div class="osf-mnote" markdown="1">
<div class="osf-box osf-box-side" markdown="1">
<p class="osf-box-title">Limitations</p>


- It requires the knowledge of the equation.
- Even if one can avoid backprogation through the solver by freezing it. This method  still imply to rollout the model and the use of the solver, inside the training process.


</div>
</div>


The important criteria for long term rollouts, since the reference trajectory is not informative anymore, is to generate trajectories that satisfy the right statistics. 
Besides learning the dynamics, some methods are learning distributions of states, they are known as <span class="fam-word fam-im">learning invariant measure</span> methods.

### Learning invariant measure <span class="osf-head-right"><a class="osf-back" href="#the-map">↑ back to the map</a> <span class="osf-tags"><span class="tag tag-when">training</span> <span class="tag tag-when">▶ inference</span></span></span> {#learning-invariant-measure}


<p class="osf-concept">Concept</p>

Many of our systems are dissipative which implies the existence of a compact set in which the dynamics evolve, often called <span class="att-word">attractor</span>. They also empirically exhibit ergodicity, which implies that the <span class="att-word">attractor</span> has an invariant measure: the distribution of states that the system visits in the long term stays the same under the dynamics.

The following methods try to learn this property of the dynamics. They want to make sure that, in long-term rollouts, the model visits states that are close enough, in terms of physical properties, to the states the solver would visit.

<div class="osf-assume osf-theory" markdown="1">

<figure class="osf-side" data-center="1"><div class="osf-side-in">
<iframe src="{{ 'assets/html/2027-04-30-one-step-objective/panel-invariant-steps.html' | relative_url }}" title="learning the invariant measure, step by step" frameborder="0" scrolling="no" width="100%" height="420" style="display:block; border:0;"></iframe>

</div></figure>

<p class="osf-part">Regularizers: matching distributions during training</p>

<span class="fam-word fam-im">Learning invariant measure</span> is often done through a regularization term that compares the distribution of the states generated by the model and the states generated by the solver.
Let's introduce the terms.

$$\underbrace{\mu}_{\text{true invariant measure}} \qquad \underbrace{(f_\theta)_\#\mu}_{\text{one step from data}} \qquad \underbrace{\mu_\theta \ \text{s.t.}\ (f_\theta)_\#\mu_\theta = \mu_\theta}_{\text{what long rollouts visit}}$$

Existing regularizers <d-cite key="schiffDySLIMDynamicsStable2024,jiangTrainingNeuralOperators2024,meloLearningEmulateChaos2026"></d-cite> constrain $$(f_\theta^k)_\#\mu$$ for small $$k$$, while evaluation is performed on $$\mu_\theta$$.
And the regularization term takes the form:

<div class="osf-key" markdown="1">

$$
  \mathcal{L}(\theta)
  = \mathcal{L}_{\text{MSE}}(\theta)
  + \lambda \, D\big( \mu, \, (f_\theta^{k})_\# \mu \big),
  \qquad k \ \text{small},
$$

</div>

where $$D$$ is a distance between probability measures. The distance can be MMD, OT distance, KL divergence, etc. For 2D/3D systems, the distance cannot take raw fields as input: in $$\mathbb{R}^{d^2}$$/$$\mathbb{R}^{d^3}$$, there are  too few samples for the dimension, and Euclidean distances barely distinguish one pair of states from another. So the distance needs to be computed on a lower-dimensional representation of the states (statistics or features) or can be learnt in an adversarial way  <d-cite key="meloLearningEmulateChaos2026"></d-cite> <span class="lim-word">. So choosing this representation is a problem in itself.</span>

<figure class="osf-side" data-center="1"><div class="osf-side-in">
<iframe src="{{ 'assets/html/2027-04-30-one-step-objective/panel-learned-density-steps.html' | relative_url }}" title="a low-probability state pushed back up the learned log-density" frameborder="0" scrolling="no" width="100%" height="420" style="display:block; border:0;"></iframe>

</div></figure>

<p class="osf-part" id="direct-estimates-part">Direct estimates of the invariant measure</p>

<p class="osf-tags">
  <span class="tag tag-when">▶ inference</span>
</p>

We can directly learn an explicit estimator of this invariant measure $$\mu$$ with a diffusion model. This is what they do in Thermalizer <d-cite key="pedersenThermalizerStableAutoregressive2025"></d-cite>. At inference, the diffusion model $$D_\phi$$ helps to pull back drifted states predicted by $$f_{\theta}$$. The log probability $$\log p_\phi(\hat u)$$ is used to bring back the states from $$\mu_\theta$$ to $$\mu$$ by maximizing the log probability of the states generated by the model.
The advantage compared to the regularizers above is that you don't have to choose a representation of the states nor a distance between distributions: the diffusion model learns the density directly from the samples.


<figure class="osf-side" data-center="1"><div class="osf-side-in">
<iframe src="{{ 'assets/html/2027-04-30-one-step-objective/panel-off-attractor-steps.html' | relative_url }}" title="off-attractor supervision, step by step" frameborder="0" scrolling="no" width="100%" height="420" style="display:block; border:0;"></iframe>
</div></figure>

<p class="osf-part">Parenthesis: off-attractor methods</p>
Some other methods pull states back to the attractor by supervising off-attractor states.

MNO <d-cite key="li2022learningdissipativedynamicschaotic"></d-cite> takes random states far from the attractor and trains the map to shrink them: the target is $$\lambda u$$, with $$0 < \lambda < 1$$. These (input, target) pairs never come from the solver: they are built synthetically, so that the map is contractive off the attractor and the model learns to come back when it goes too far.

PFNN <d-cite key="cheng2025learningchaoslinearway"></d-cite> learns one model per phase of the dynamics: a contractive one for the transient, which pulls states onto the attractor, and a norm-preserving one (unitary) on the attractor, which preserves the statistics. Since they learn a linear Koopman operator, these properties are just conditions on a matrix, easy to impose by construction, which would be much harder on a nonlinear network.

Like <span class="fam-word fam-sr">sensitivity regularization</span>, these methods make the map $$f_{\theta}$$ contractive, but only off the attractor.


</div>

<div class="osf-mnote" data-start="direct-estimates-part" markdown="1">
<div class="osf-box osf-box-side" markdown="1">
<p class="osf-box-title">Limitations</p>

**Regularizers.** Two problems arise:

- It is hard to find a representation of the states to compute a distance between distributions in $$\mathbb{R}^{d^2}$$/$$\mathbb{R}^{d^3}$$.
- Getting $$\mu_{\theta}$$ during training is really hard, because it requires long rollouts: estimating it with one step or a few more is only an approximation.

**Direct estimates.**

- Learning to detect when samples get off the attractor, and how far they are from it, is not a simple task.

**Off-attractor methods.**

- Off-attractor targets are arbitrary. 

</div>
</div>


One of the invariant stastistics to recover when rolling out our trajectories, are the repartition of energies among the different scales. This is what <span class="fam-word fam-gr">spectral refinement</span> does.

### Spectral refinement <span class="osf-head-right"><a class="osf-back" href="#the-map">↑ back to the map</a> <span class="osf-tags"><span class="tag tag-when">training</span> <span class="tag tag-when">▶ inference</span> <span class="tag tag-when">↻ post-training</span></span></span> {#spectral-refinement}


<figure class="osf-side"><div class="osf-side-in">
<iframe src="{{ 'assets/html/2027-04-30-one-step-objective/panel-spectral-steps.html' | relative_url }}" title="spectral refinement, step by step" frameborder="0" scrolling="no" width="100%" height="380" style="display:block; border:0;"></iframe>
</div></figure>

<p class="osf-concept">Concept</p>


The one-step $$\ell^2$$ loss under-resolves small scales: the MSE weights each scale by its energy, and the fields we study have little energy at high frequencies. The predicted field is thus oversmoothed and loses its high-frequency content: this is the spectral bias. Some methods directly correct this bias inside the loss <d-cite key="yu2022tuningfrequencybiasneural,chakraborty2026binnedspectralpowerloss"></d-cite>.

<details class="osf-detail" markdown="1">
<summary>Click here to understand more about the loss of high frequencies and Sobolev/Spectral losses</summary>

By Parseval, the $$\ell^2$$ error splits over wavenumbers, $$\Vert u - \hat u\Vert^2 = \sum_{\mathbf k} \vert u_{\mathbf k} - \hat u_{\mathbf k}\vert^2$$, where $$u_{\mathbf k}$$ are the Fourier coefficients. For turbulent flows, the energy spectrum decays as $$E(k) \sim k^{-\alpha}$$ meaning energy is low in high frequencies. Then errors in large scales dominate the loss, and fine scales are barely penalized <d-cite key="rahaman2019spectralbias"></d-cite>. 

One can directly penalize the error in terms of energy in each wavenumber shell separately <d-cite key="chakraborty2026binnedspectralpowerloss"></d-cite>. Other methods use a Sobolev norm <d-cite key="yu2022tuningfrequencybiasneural"></d-cite>, which penalizes the error in both the energy and the phase, with stronger weights in high frequencies.



</details>

Generative methods have been emerging as spectral bias mitigators <d-cite key="oommen2025integratingneuraloperatorsdiffusion"></d-cite>. Diffusion models by reversing a corruption process iteratively, can refine small scales. In this section we present 2 examples of generative models use for spectral refinement.


<div class="osf-assume osf-theory" markdown="1">
<p class="osf-part">Spectral refiners under a common loss.</p>

The main idea is to split the forecasting in two : a deterministic prediction $$\hat{u}_{t+\Delta t} = f_\theta(u_t)$$, trained with $$\mathcal{L}_{\text{1-step}}$$, and a refiner $$R_\psi$$ that restores the missing small scales, by performing denoising at small variance scales. It somehow treats high scales as a probabilistic term close to stochastic closures in turbulence modeling. The refiner is a diffusion model conditioned on $$c$$, trained by denoising the **true next state**:

<div class="osf-key" markdown="1">

$$
\mathcal{L}(\psi) = \mathbb{E}_{u_t \sim \mu,\; k,\; \varepsilon \sim \mathcal{N}(0, I)}
\big\| \varepsilon_\psi\big(u_{t+\Delta t} + \sigma_k \varepsilon,\; \sigma_k \,\big|\, c\big) - \varepsilon \big\|^2
$$

$$
\text{inference:}\quad \hat u_{t+\Delta t} = R_\psi\big(f_\theta(u_t) \,\big|\, c\big)
$$

</div>

with $$\sigma_k$$ decreasing over a few refinement steps. The two methods differ only in the conditioning $$c$$ and in when $$f_\theta$$ is trained:

| | conditioning $$c$$ | $$f_\theta$$ and $$R_\psi$$ |
|---|---|---|
| PDE-Refiner <d-cite key="lippePDERefinerAchievingAccurate2023"></d-cite> | $$u_t$$ | one network, trained together|
| NO + diffusion  <d-cite key="oommen2025integratingneuraloperatorsdiffusion"></d-cite>  | $$f_\theta(u_t)$$ | $$f_\theta$$ pretrained and frozen, then $$R_\psi$$ |

In NO + diffusion <d-cite key="oommen2025integratingneuraloperatorsdiffusion"></d-cite>, the refiner is plug and play: it can be trained on top of any pretrained neural operator, whose prediction serves as the prior from which the diffusion model iteratively reconstructs the missing frequencies.

</div>

<div class="osf-mnote" markdown="1">
<div class="osf-box osf-box-side" markdown="1">
<p class="osf-box-title">Limitations</p>

- In both setups, the recovered small scales are not phase-aligned with the reference: it is rather the energy in those scales that is recovered.

→ As a result, the field error is slightly higher than for the $$\ell^2$$-trained model.

</div>
</div>


Thermalizer <d-cite key="pedersenThermalizerStableAutoregressive2025"></d-cite>, from the <span class="fam-word fam-im">learning invariant measure</span> family, and PDE-Refiner <d-cite key="lippePDERefinerAchievingAccurate2023"></d-cite> have a really similar framework: Thermalizer also corrects the rollout with a diffusion model. But what differs is the conditioning: PDE-Refiner is conditioned on $$u_t$$, while Thermalizer is unconditioned. In the end, they do not target the same objective.

Fitting the energy spectrum is one of the requirements the generated fields should respect. It can also be seen as a physical constraint, and thus connects with the following section on <span class="fam-word fam-pc">physics constrained</span> models.
### Physics constrained <span class="osf-head-right"><a class="osf-back" href="#the-map">↑ back to the map</a> <span class="osf-tags"><span class="tag tag-when">training</span> <span class="tag tag-when">▶ inference</span></span></span> {#physics-constrained}


<figure class="osf-side"><div class="osf-side-in">
<iframe src="{{ 'assets/html/2027-04-30-one-step-objective/panel-constraint-steps.html' | relative_url }}" title="a model step projected onto the constraint set, step by step" frameborder="0" scrolling="no" width="100%" height="440" style="display:block; border:0;"></iframe> 
</div></figure>

<p class="osf-concept">Concept</p>

Our dynamics exhibit conservative properties such as mass, momentum conservation through time. These are invariant quantities: they are conserved along each individual trajectory. This differs from the invariant measure, which is a property of the distribution of states, not of a single trajectory.  
<span class="fam-word fam-pc">Physical constrained</span> models attempts to impose thoses constraints either during training or inference by projection on the physic constraint space. 
(e.g. For example C can be divergence free space for kolmogorov flow)

<div class="osf-assume osf-theory" markdown="1">
It is important for neural surrogates to respect those constraints that are inherent to the dynamics. To do so, models can impose the constraint residual in the loss, or project onto the constraint set at inference, during the rollout.

<div class="osf-key" markdown="1">

Constraint set:

$$
\mathcal{C} = \{u : g(u) = 0\}, \qquad \text{e.g. } g(u) = \nabla \cdot u
$$

Soft constraint, in the loss <d-cite key="li2021pino"></d-cite>:

$$
\mathcal{L}(\theta) = \mathcal{L}_{\text{1-step}}(\theta) + \lambda\, R\big(g(f_\theta(u_t))\big)
$$

Hard constraint, at inference:

$$
\hat u_{t+\Delta t} = P_{\mathcal{C}}\big(f_\theta(\hat u_t)\big)
$$

</div>

There are several ways to apply the projector $$P_{\mathcal{C}}$$:

- **Closed form**: when the constraint is linear, $$P_{\mathcal{C}}$$ is an explicit operator. The constraint is exact.
- **Gradient step towards $$\mathcal{C}$$**: the state is moved along $$-\nabla \|g(u)\|^2$$ iteratively until the residual is small. The constraint is asymptotically respected.

**Inside a generative sampling process**: several methods impose the constraint while sampling from a generative model, either as a guidance, by steering the samples along the gradient of the constraint inside the Langevin process <d-cite key="chamon2025constrainedsamplingprimalduallangevin"></d-cite>, or by projecting the Tweedie estimate onto the constraint set at every sampling step, as in PCFM <d-cite key="utkarshPhysicsConstrainedFlowMatching2025a"></d-cite>.

</div>

<div class="osf-mnote" markdown="1">
<div class="osf-box osf-box-side" markdown="1">
<p class="osf-box-title">Limitations</p>

- These methods require an a priori information on the system: the constraints must be known explicitly. Whereas <span class="fam-word fam-im">learning invariant measure</span> compares distributions of states directly, with no prior on the physics.
- A constraint only fixes a few quantities (e.g. mass or momentum): a field can satisfy it and still be **far from the attractor**.

</div>
</div>


## Conclusion

<figure class="osf l-page" id="fig-levers">
<iframe src="{{ 'assets/html/2027-04-30-one-step-objective/summary-levers.html' | relative_url }}" title="which lever each family acts on" frameborder="0" scrolling="no" width="100%" height="380" style="display:block; border:0;"></iframe>
<figcaption><strong>Figure 3.</strong> Which ingredients of the one-step objective each family changes; a family can change several of them (dashed: secondary use). Hover over a family to see all its ingredients, or click on it to jump to its section.</figcaption>
</figure>

This blog categorizes methods that aim to improve the long-term rollouts of autoregressive one-step neural maps. They all keep the one-step objective and change one or more of its ingredients, at training or at inference: the <span style="color:#b0306a;font-weight:600">input</span>, the <span style="color:#34508a;font-weight:600">target</span>, a new criterion on the network (through the <span style="color:#a8741a;font-weight:600">loss</span>), or the <span style="color:#3f7d5c;font-weight:600">output</span> of the model.

These levers answer the failure modes presented in the [context](#model-failure-modes) ([Figure 1](#fig-failure-modes)). Blow-up needs a more contractive map (sensitivity regularization, off-attractor methods), the loss of high frequencies needs corrections of the spectrum or of the distribution (spectral refinement, invariant measure), and the decorrelation of trajectories needs targets that no longer rely on the reference trajectory (solver relabeling, invariant measure).

These families share a lot, both in their algorithms and in what they ultimately fix, even though they formulate it differently and do not initially target the same objective. Choosing one of them is a trade-off. Changing the input, the target or the loss acts during training: it adds no cost at inference, but each lever has its own price (backpropagating through rollouts, calling the solver during training, choosing a distance between distributions). Changing the output acts at inference: it keeps the trained model as it is, but it adds a cost at every rollout step.

Some recent methods presented in this blog started to combine several levers (Solver-as-Teacher, Staying on the attractor). It would be interesting to see how these levers complement each other in future work.

The main open challenge is evaluation: beyond kinetic energy discrepancies and spatial spectra, we need physically meaningful distances between distributions to assess models on long horizons.

<script>
/* Margin layout: each side figure is centred vertically on its section
   (from where it is placed to the next heading or side figure), and each
   Limitations box is centred on its whole section (heading to box). */
(function(){
  function y(el){ return el.getBoundingClientRect().top + window.scrollY; }
  function place(){
    var wide = window.innerWidth >= 1400;
    var art = document.querySelector('d-article') || document.body;
    var marks = [].slice.call(art.querySelectorAll('h2, h3, figure.osf-side'));
    var heads = [].slice.call(art.querySelectorAll('h2, h3'));
    art.querySelectorAll('figure.osf-side').forEach(function(f){
      var inn = f.querySelector('.osf-side-in'); if(!inn) return;
      if(!wide || !f.dataset.center){ inn.style.top=''; return; }
      var y0 = y(f), end = null;
      for (var i=0;i<marks.length;i++){ var m=marks[i]; if(m!==f && y(m) > y0+5){ end=y(m); break; } }
      if (end===null) end = y0 + inn.offsetHeight;
      var off = Math.max(0, (end - y0)/2 - inn.offsetHeight/2);
      inn.style.top = off + 'px';
    });
    var boxes = [].slice.call(art.querySelectorAll('.osf-assume'));
    art.querySelectorAll('.osf-mnote').forEach(function(n){
      var box = n.querySelector('.osf-box-side'); if(!box) return;
      if(!wide){ box.style.top=''; box.style.bottom=''; return; }
      var y1 = y(n), prev = null;
      for (var i=boxes.length-1;i>=0;i--){ var b=boxes[i];
        if (!n.contains(b) && y(b) < y1) { prev=b; break; } }
      if (!prev) return;
      if (n.hasAttribute('data-top')){ box.style.bottom='auto'; box.style.top=(y(prev)-y1)+'px'; return; }  /* top of the block */
      var bottom = y(prev) + prev.offsetHeight;   /* end of the pink/green block */
      box.style.bottom='auto'; box.style.top = (bottom - box.offsetHeight - y1) + 'px';
    });
  }
  var t=null; function later(){ clearTimeout(t); t=setTimeout(place,80); }
  window.addEventListener('load', place); window.addEventListener('resize', later);
  if (window.ResizeObserver) new ResizeObserver(later).observe(document.body);
  setTimeout(place, 600); setTimeout(place, 2000);
})();
</script>

<script>
/* Compact floating table of contents: a "Contents" button that stays at the top left
   once the page TOC is out of view; click to open the list, the current section is highlighted. */
(function(){
  function build(){
    var art=document.querySelector('d-article')||document.body;
    var hs=[].slice.call(art.querySelectorAll('h2[id], h3[id]'));
    if(!hs.length) return;
    var btn=document.createElement('button'); btn.id='osf-toc-btn'; btn.type='button'; btn.textContent='☰ Contents';
    var pop=document.createElement('nav'); pop.id='osf-toc-pop';
    hs.forEach(function(h){ var a=document.createElement('a'); a.href='#'+h.id; a.className='toc-'+h.tagName.toLowerCase();
      var c=h.cloneNode(true); c.querySelectorAll('.osf-head-right').forEach(function(x){x.remove();});
      a.textContent=c.textContent.trim(); a.onclick=function(){ pop.classList.remove('open'); }; pop.appendChild(a); });
    document.body.appendChild(btn); document.body.appendChild(pop);
    btn.onclick=function(e){ e.stopPropagation(); pop.classList.toggle('open'); };
    document.addEventListener('click',function(e){ if(!pop.contains(e.target)) pop.classList.remove('open'); });
    var toc=document.querySelector('d-contents, nav.l-text, .toc');
    var links=[].slice.call(pop.querySelectorAll('a'));
    function onScroll(){
      var lim = toc ? toc.getBoundingClientRect().bottom : 400;
      btn.classList.toggle('show', lim < 0);
      if(lim >= 0) pop.classList.remove('open');
      var cur=0; hs.forEach(function(h,i){ if(h.getBoundingClientRect().top < 140) cur=i; });
      links.forEach(function(a,i){ a.classList.toggle('cur', i===cur); });
    }
    window.addEventListener('scroll',onScroll,{passive:true}); onScroll();
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',build); else build();
})();
</script>
