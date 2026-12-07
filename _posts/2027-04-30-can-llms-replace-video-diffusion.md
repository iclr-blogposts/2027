---
layout: distill
title: "Can LLMs Replace Video Diffusion Models?"
description: "As LLMs continue to advance, could they take over video generation tasks currently dominated by diffusion models? We put Fable 5.2 to the test, exploring the strengths and limitations of code-based video generation. Our findings suggest that while LLMs can already handle a range of video generation tasks, diffusion models remain essential for realistic visual synthesis and complex natural motion."
date: 2027-04-30
future: true
htmlwidgets: true

# anonymize when submitting
authors:
  - name: Anonymous

# must be the exact same name as your blogpost
bibliography: 2027-04-30-can-llms-replace-video-diffusion.bib

# Add a table of contents to your post.
toc:
  - name: "Start with Fable 5.2"
  - name: "Reconstruction"
    subsections:
      - name: "Layered structure"
      - name: "Precise control"
      - name: "Fidelity vs. editability"
      - name: "Limits of reconstruction"
  - name: "Generation"
    subsections:
      - name: "Prompt following"
      - name: "Novel views"
      - name: "Combining code and diffusion"
  - name: "Efficiency"
    subsections:
      - name: "Cost across tasks"
      - name: "Test-time scaling"
      - name: "Combined generation"
  - name: "Conclusion"
  - name: "Discussion"
    subsections:
      - name: "Creator’s perspective"
  - name: "References"

_styles: >
  :root{--ink:#161b18;--muted:#4c5650;--quiet:#667169;--green:#76b900;--link:#3d6209;--rule:#d7ded8;--wash:#f3f6f2;--dark:#151c18;--wide:1376px;--gutter:clamp(22px,5vw,84px)}
  d-article .case-detail{margin-top: clamp(30px, 3vw, 44px);}
  d-article .case-detail > h3{margin: 0 0 12px; max-width: 46ch; text-wrap: balance;}
  d-article .experiment-questions{max-width: 82ch; margin: 16px 0 20px; padding-left: 1.22em; font-size: clamp(16px,1.2vw,18px); line-height: 1.62; letter-spacing: -.011em;}
  d-article .experiment-questions li{padding-left: .2em; text-wrap: pretty;}
  d-article .experiment-questions li + li{margin-top: .45em;}
  d-article .experiment-questions li::marker{color: var(--link) !important; font-size: .8em;}
  d-article .experiment-questions a{font-weight: 650; white-space: nowrap;}
  html body d-article strong{font-weight:660}
  d-article .film-prompt{margin: 20px 0;}
  d-article .exhibit,d-article .movie,d-article .table-figure{margin:24px 0 27px}
  d-article .exhibit{border:1px solid #d8dfd8;background:white;border-bottom-color: #d8dfd8 !important}
  d-article .exhibit-top{display:flex;align-items:baseline;justify-content:space-between;gap:12px;padding:17px 19px 14px}
  d-article .exhibit-top :is(h3,h4),d-article .table-figure :is(h3,h4){font-size:19px;line-height:1.25;letter-spacing:-.035em;font-weight:670}
  d-article .exhibit-top>span{white-space:nowrap;color:var(--muted) !important;font-size:12px}
  d-article .angles button{border:0;background:transparent;color:var(--muted) !important;font-weight:590;font-size:13px}
  d-article .angles button:hover,d-article .frame-strip button:hover span{color:var(--link) !important}
  html body d-article video{background:#121814;width:100%;height:auto}
  d-article #work > p,d-article #video-experiments > p{max-width: 82ch; text-wrap: pretty;}
  d-article .work-showcase{container-type: inline-size; margin: 18px 0 23px;}
  d-article .work-grid{display: grid; grid-template-columns: minmax(0, 1fr); gap: 20px;}
  d-article .work-group{min-width: 0;}
  d-article .work-showcase .work-heading{display: flex; align-items: center; gap: 10px; margin: 0 0 8px;
    font-size: 16px; line-height: 1.25; letter-spacing: -.025em; color: #243c2b !important;}
  d-article .work-heading::after{content: ""; flex: 1; border-top: 1px solid var(--rule);}
  d-article .work-tiles{display: grid; grid-template-columns: minmax(0, 1.62fr) minmax(0, 1fr);
    grid-template-rows: repeat(2, minmax(0, 1fr)); gap: 5px; aspect-ratio: 2.28;}
  d-article .work-card{position: relative; display: block; min-width: 0; min-height: 0; overflow: hidden;
    border-radius: 3px; color: white !important; background: var(--dark); text-decoration: none;}
  d-article .work-card:first-child{grid-row: span 2;}
  d-article .work-card .work-preview{display: block; width: 100%; height: 100%; object-fit: cover; pointer-events: none;}
  d-article .work-card::after{content: ""; position: absolute; inset: 0; pointer-events: none;
    background: linear-gradient(0deg, #08120ee5, #08120e55 23%, transparent 49%);}
  d-article .work-name{position: absolute; z-index: 1; inset: auto 7px 6px; font-size: clamp(12px, 1.5cqi, 14px);
    line-height: 1.15; letter-spacing: -.02em; text-wrap: balance; text-shadow: 0 1px 3px #0009;}
  d-article .work-card:first-child .work-name{inset: auto 10px 9px; font-size: clamp(16px, 2.25cqi, 21px);}
  d-article .work-card:hover .work-name,d-article .work-card:focus-visible .work-name{text-decoration: underline; text-underline-offset: .2em;}
  @container (min-width: 560px){d-article .work-grid{grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px 14px;}
  d-article .work-showcase .work-heading{font-size: 14.5px; margin-bottom: 7px;}
  d-article .work-name{inset: auto 6px 5px; font-size: 12px;}
  d-article .work-card:first-child .work-name{inset: auto 8px 7px; font-size: 15px;}}
  @container (min-width: 820px){d-article .work-grid{grid-template-columns: repeat(3, minmax(0, 1fr));}
  d-article .work-showcase .work-heading{font-size: 13.5px; margin-bottom: 6px;}
  d-article .work-tiles{gap: 3px;}
  d-article .work-name{font-size: 11.5px;}
  d-article .work-card:first-child .work-name{font-size: 13.5px;}}
  d-article .film-foot{background:#f6f8f5;padding:13px 18px 15px}
  d-article .movie figcaption,d-article .film-foot p,d-article .fig-note,d-article .reveal p,d-article .reveal figcaption{font-size:14px;line-height:1.55;color:#404d43 !important}
  d-article .movie figcaption{margin:10px 0 0;max-width:85ch}
  d-article #coffee-comparison{display: grid; grid-template-columns: minmax(0, 1fr);}
  d-article #coffee-player,d-article #coffee-playback{grid-area: 1 / 1;}
  d-article #coffee-playback{z-index: 1; border: 0; padding: 0; background: transparent;}
  d-article #coffee-playback:focus-visible{outline-offset: -3px;}
  d-article .ballet-showcase{display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px; margin: 20px 0;}
  d-article .ballet-showcase .movie{display: flex; flex-direction: column; justify-content: space-between; min-width: 0; margin: 0;}
  d-article .ballet-showcase figcaption{margin: 0 0 6px;}
  d-article .movie .panel-names{display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); margin: 0; max-width: none;
    padding: 6px 0; text-align: center; font-weight: 600; color: var(--ink) !important; background: var(--wash);}
  d-article .case-input{display: grid; grid-template-columns: minmax(132px, 30%) minmax(0, 1fr); align-items: center;
    gap: 12px 18px; padding: 12px; margin: 20px 0; border: 1px solid var(--rule); background: var(--wash);border-bottom-color: var(--rule) !important}
  d-article .case-input img,d-article .case-input video{width: 100%; height: auto;}
  d-article .case-input figcaption{color: var(--muted) !important; font-size: 14px; line-height: 1.5; max-width: 54ch;}
  d-article .case-input figcaption b{display: inline; margin-right: .3em;}
  @media (min-width: 1000px){d-article .ballet-showcase{grid-template-columns: minmax(0, 20fr) minmax(0, 27fr); gap: 14px;}}
  @media (max-width: 520px){d-article .case-input{grid-template-columns: minmax(0, 1fr);}}
  html body d-article figcaption b{color:#252d26 !important}
  d-article .supplement{border-top:1px solid var(--rule);border-bottom:1px solid var(--rule);margin:24px 0;color:#273a24 !important;border-bottom-color: var(--rule) !important}
  d-article .supplement+.supplement{border-top:0;margin-top:-24px}
  d-article .supplement summary,d-article .editorial-round summary{font-weight:620;cursor:pointer;font-size:15px;line-height:1.5;padding:14px 4px;display:flex;gap:13px;align-items:baseline;list-style:none}
  d-article summary::-webkit-details-marker{display:none}
  d-article .supplement summary::before,d-article .editorial-round summary::before{content:"+";font-size:18px;line-height:1;color:var(--link) !important;font-weight:500}
  d-article details[open]>summary::before{content:"−"}
  d-article .reveal{padding:0 4px 17px}
  d-article .reveal>p{margin:10px 0 0}
  d-article .reveal h4{font-size:14px;margin:17px 0 9px;color:#29362b !important}
  d-article .reveal h4:first-child{margin-top:2px}
  d-article .strip{display:grid;gap:8px}
  d-article .three{grid-template-columns:repeat(3,1fr)}
  d-article .four{grid-template-columns:repeat(4,1fr)}
  d-article .strip figure{min-width:0}
  d-article .strip img{width:100%;height:auto}
  d-article .strip figcaption{font-size:12px;margin:5px 0 0}
  d-article .face-stages{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}
  d-article .face-stages figure{margin:0;min-width:0}
  d-article .face-stages img{display:block;width:100%;height:auto}
  d-article .face-stages figure figcaption{margin:6px 0 0;font-size:14px;font-weight:600}
  @media(max-width:620px){d-article .face-stages{grid-template-columns:repeat(2,minmax(0,1fr));row-gap:12px}}
  d-article .professor-rounds{max-width: 805px;}
  d-article .professor-rounds > figcaption{margin: 0 0 10px;}
  d-article .professor-views{display: grid; grid-template-columns: minmax(0,.85fr) minmax(0,1.15fr); align-items: center; gap: clamp(14px,2.8vw,32px);}
  d-article .professor-views video{width: 100%; height: auto; aspect-ratio: 512/552;}
  d-article .round-picker{display: grid; grid-template-columns: repeat(5,minmax(0,1fr)); gap: 12px 6px;}
  d-article .round-picker small{display: block; margin-top: 1px; font-size: 11px; font-weight: 500; line-height: 1.25; color: var(--quiet) !important;}
  d-article .round-picker button{display: grid; gap: 5px; padding: 3px; border: 1px solid transparent; background: transparent; color: var(--muted) !important; font: inherit; font-size: 12px; text-align: center;border-bottom-color: transparent !important}
  d-article .round-picker img{display: block; width: 100%; height: auto;}
  d-article .round-picker button[aria-pressed="true"]{border-color: #567243; color: #29472f !important; font-weight: 700; background: #eff3eb;border-bottom-color: #567243 !important}
  d-article .round-picker button:focus-visible,d-article .outlook-nav button:focus-visible{outline: 2px solid #365c86; outline-offset: 2px;}
  @media(max-width:620px){d-article .professor-views{grid-template-columns: 1fr; gap: 9px; max-width: 420px; margin-inline: auto;}
  d-article .professor-views video{max-width: 275px; margin-inline: auto;}
  d-article .round-picker{gap: 5px;}}
  d-article .outlook-figure{container-type: inline-size; margin: 27px 0 22px; padding: clamp(14px,2.4vw,30px); border: 1px solid #dde2da; border-radius: 12px; background: #faf9f5;border-bottom-color: #dde2da !important}
  d-article .outlook-heading h3{margin: 0; text-wrap: balance;}
  d-article .outlook-heading p{color: #525b55 !important; font-size: 13px; line-height: 1.48;}
  d-article .outlook-heading p{margin: 5px 0 10px;}
  d-article .outlook-body{display: grid; grid-template-columns: minmax(0,1.7fr) minmax(0,1fr); align-items: center; gap: clamp(12px,2vw,28px);}
  d-article .outlook-wheel{display: block; width: 100%; height: auto; overflow: visible; font-family: inherit;}
  d-article .outlook-genre{cursor: pointer; user-select: none; -webkit-tap-highlight-color: transparent;}
  d-article .outlook-band{transition: transform .6s cubic-bezier(.22,1,.36,1), opacity .4s ease;}
  d-article .outlook-band path{stroke-linejoin: round;}
  d-article .outlook-genre[aria-pressed="true"] .outlook-band{transform: translate(var(--sector-x,0),var(--sector-y,0)); filter: url(#oc-lift);}
  d-article .outlook-wheel.has-choice .outlook-genre[aria-pressed="false"] .outlook-band{opacity: .74;}
  @media (hover: hover){d-article .outlook-genre[aria-pressed="false"]:hover .outlook-band{transform: translate(calc(var(--sector-x,0px) * .45), calc(var(--sector-y,0px) * .45)); opacity: 1;}
  d-article .outlook-genre:hover .outlook-label{fill: #2a5bc0;}}
  d-article .outlook-band .band-sheen{pointer-events: none;}
  d-article .outlook-band .band-focus{fill: none; stroke: #1f4fb0; opacity: 0; transition: opacity .2s;}
  d-article .outlook-genre:focus{outline: none;}
  d-article .outlook-genre:focus-visible .band-focus{opacity: 1;}
  d-article .outlook-label{fill: #36403b; font-size: 24px; font-weight: 600; transition: fill .35s ease;}
  d-article .outlook-genre[aria-pressed="true"] .outlook-label{fill: #1b4aa8;}
  d-article .outlook-genre:focus-visible .outlook-label{text-decoration: underline;}
  d-article .wheel-center{fill: #4b544e; font-size: 25px; font-weight: 625; pointer-events: none;}
  d-article .outlook-aside{display: grid; grid-template-columns: minmax(0,1fr) auto; align-items: center; gap: 12px 10px; border-left: 1px solid #d6dbd2; padding: 5px 0 5px clamp(14px,2vw,24px);}
  d-article .outlook-result{grid-column: 1/-1; margin: 0 0 2px; aspect-ratio: 16/9; border-radius: 8px; overflow: hidden; background: #151c18; box-shadow: 0 12px 26px -18px rgba(18,28,22,.7);}
  d-article .outlook-result video{width: 100%; height: 100%; object-fit: contain; background: #151c18;}
  d-article .outlook-result.is-changing video{animation: oc-media-in .55s cubic-bezier(.22,1,.36,1) both;}
  @keyframes oc-media-in{ from { opacity: 0; transform: scale(1.025); } }
  d-article .outlook-nav{grid-column: 2; grid-row: 2; display: flex; gap: 7px;}
  d-article #outlook-detail{display: contents;}
  d-article .outlook-nav button{display: grid; place-items: center; width: 38px; height: 38px; padding: 0 0 2px; border: 1px solid #c6cfc8; border-radius: 50%; background: #fff; color: #344538 !important; font: inherit; font-size: 20px; line-height: 1; cursor: pointer;
    transition: background .25s, border-color .25s, color .25s, transform .2s cubic-bezier(.22,1,.36,1), box-shadow .25s;border-bottom-color: #c6cfc8 !important}
  d-article .outlook-nav button:hover{border-color: #2a5bc0; color: #1b4aa8 !important; box-shadow: 0 4px 12px -6px rgba(31,79,176,.45); transform: translateY(-1px);border-bottom-color: #2a5bc0 !important}
  d-article .outlook-nav button:active{transform: scale(.94);}
  d-article #genre-name{grid-column: 1; grid-row: 2; margin: 0; font-size: clamp(17px,1.45vw,22px); line-height: 1.2; letter-spacing: -.024em;}
  d-article #genre-description{grid-column: 1/-1; margin: 0; min-height: 7.75em; font-size: 14.5px; line-height: 1.55; color: #354039 !important; text-wrap: pretty;}
  d-article .outlook-aside.is-changing #genre-description{animation-delay: .04s;}
  @keyframes oc-detail-in{ from { opacity: 0; transform: translateY(7px); } }
  d-article .outlook-legend{display: flex; flex-wrap: wrap; gap: 7px 19px; padding: 12px 0 0; margin: 12px 0 0; list-style: none; border-top: 1px solid #dde1d9;}
  d-article .outlook-legend li{display: inline-flex; align-items: center; gap: 7px; font-size: 13px; line-height: 1.5; color: #334037 !important;}
  d-article .outlook-legend i{width: 13px; height: 13px; border-radius: 3px;}
  d-article .code-key{background: linear-gradient(135deg,#2a59c4,#6e9ff3);}
  d-article .diffusion-key{background: linear-gradient(135deg,#e4702f,#f8bb75);}
  d-article .footage-key{background: repeating-linear-gradient(135deg,#ded9cd 0 3px,#c4bdaf 3px 5px);}
  @media(prefers-reduced-motion:reduce){d-article .outlook-band,d-article .outlook-label,d-article .outlook-nav button{transition: none;}
  d-article .outlook-aside.is-changing *,d-article .outlook-result.is-changing video{animation: none;}}
  @container(max-width:610px){d-article .outlook-body{grid-template-columns: minmax(0,1fr); gap: 8px;}
  d-article .outlook-wheel{max-width: 455px; margin-inline: auto;}
  d-article .outlook-label{font-size: 27px;}
  d-article .outlook-aside{gap: 10px; border: 0; padding: 3px 0 0;}
  d-article .outlook-nav button{width: 40px; height: 40px;}
  d-article #genre-description{min-height: 6.2em; font-size: 15px;}
  d-article .outlook-legend{gap: 5px 14px; margin-top: 10px;}}
  d-article .gallery-top{padding:8px 19px 14px;display:flex;align-items:center;justify-content:space-between;gap:16px}
  d-article .ref{display:flex;align-items:center;gap:10px}
  d-article .ref img{width:54px;height:54px;object-fit:cover}
  d-article .ref small,d-article .ref strong{display:block}
  d-article .ref small{font-size:10px;text-transform:uppercase;letter-spacing:.11em;color:var(--muted) !important;font-weight:700}
  d-article .ref strong{font-size:14px;letter-spacing:-.02em}
  d-article .angles{display:flex;flex-wrap:wrap;gap:3px}
  d-article .angles button{padding:6px 10px;border:1px solid #ccd5c9;border-radius:2px;background:#fff;font-variant-numeric:tabular-nums;border-bottom-color: #ccd5c9 !important}
  d-article .angles button[aria-pressed="true"]{color:white !important;background:#34462a;border-color:#34462a;border-bottom-color: #34462a !important}
  d-article .angle-pics{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;padding:14px 13px 5px}
  d-article .angle-pics figure{min-width:0}
  d-article .angle-pics img{width:100%;height:auto;aspect-ratio:1/1}
  d-article .zoom-picture{width:100%;display:block;padding:0;border:0;background:#edf1ea;cursor:zoom-in}
  d-article .angle-pics figcaption{display:flex;justify-content:space-between;align-items:baseline;gap:6px;font-size:13px;color:#414f43 !important;margin:6px 0 0}
  d-article .angle-pics figcaption b{font-variant-numeric:tabular-nums;font-size:17px;letter-spacing:-.04em}
  d-article .table-figure{background:#f5f7f3;border-left:3px solid #91b669;padding:18px 18px 14px}
  d-article .table-figure :is(h3,h4){margin-bottom:11px}
  d-article .table-wrap{overflow:auto}
  html body d-article table{width:100%;border-collapse:collapse;font-size:14px;line-height:1.45;text-align:left;font-variant-numeric:tabular-nums}
  html body d-article th,html body d-article td{text-align:left;vertical-align:top;padding:10px 12px;border-bottom:1px solid #d4dcd2;border-bottom-color: #d4dcd2 !important}
  html body d-article thead th{font-size:12px;color:#42513e !important;font-weight:700;border-bottom:1.5px solid #a7b4a2;border-bottom-color: #a7b4a2 !important}
  html body d-article tbody th{font-weight:620}
  html body d-article table tr:last-child>*{border-bottom:0}
  html body d-article .table-figure td:last-child,html body d-article .table-figure th:last-child{text-align:right;white-space:nowrap}
  html body d-article .table-figure tbody td:last-child{font-weight:680}
  d-article .table-figure .highlight{background:#e6eddf}
  d-article .table-figure .fig-note{font-size:12px;margin:10px 0 0}
  d-article .frame-strip{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px;margin-top:15px;max-width:610px}
  d-article .frame-strip button{display:block;text-align:left;background:#f5f7f4;border:1px solid #d9dfd8;padding:0;color:#28312a !important;border-bottom-color: #d9dfd8 !important}
  d-article .frame-strip button img{width:100%;aspect-ratio:232/210}
  d-article .frame-strip button span{display:flex;font-size:12px;font-weight:660;flex-wrap:wrap;gap:3px 7px;padding:6px 8px}
  d-article .frame-strip button em{font-style:normal;color:#546255 !important;font-weight:400}
  d-article .frame-strip button[aria-pressed="true"]{outline:2px solid #7c994a}
  d-article .chapter.last{border-top:3px solid #263229;padding-top:25px}
  d-article .backlink::before{content:"← ";font-weight:700}
  d-article .source-entry{padding:13px 0 15px;border-bottom:1px solid var(--rule);border-bottom-color: var(--rule) !important}
  d-article .source-entry:last-child{border:0}
  d-article .source-entry h3{margin:0 0 4px;font-size:20px}
  d-article .source-entry p,d-article .template-list p,d-article .editorial-round p{font-size:15px;line-height:1.65;margin:4px 0}
  d-article .source-entry .source-link{font-size:13px;font-weight:620;margin-top:4px;display:inline-block}
  d-article .template-list{padding-left:1.5rem}
  d-article .template-list li{margin:10px 0!important;padding-left:5px}
  d-article .template-list li::marker{font-weight:700;color:var(--link) !important}
  d-article .editorial-round{border-bottom:1px solid var(--rule);border-bottom-color: var(--rule) !important}
  d-article .editorial-round summary{padding:13px 0}
  d-article .editorial-round p{margin:0 0 14px}
  d-article .raw-link{display:inline-block;margin-top:13px;font-size:14px;font-weight:630}
  @media(max-width:1000px){d-article .angle-pics figcaption{display:grid;gap:0}}
  @media(max-width:760px){d-article .exhibit-top,d-article .gallery-top{padding-inline:12px}
  d-article .angles button{font-size:12px}
  d-article .film-foot{padding:10px 12px}
  d-article .movie figcaption,d-article .film-foot p{font-size:13px}
  d-article .gallery-top{flex-wrap:wrap;gap:9px}
  d-article .angles button{padding:5px 8px}
  d-article .angle-pics{padding:10px 7px 3px;gap:4px}
  d-article .angle-pics figcaption{font-size:11px;line-height:1.32}
  d-article .angle-pics figcaption b{font-size:15px}
  d-article .table-figure{padding:12px 8px;border-left-width:2px}
  html body d-article .table-figure th,html body d-article .table-figure td{padding:8px 5px;font-size:12px}
  html body d-article .table-figure thead th{font-size:11px}
  d-article .frame-strip{gap:5px}
  d-article .frame-strip button span{display:grid;gap:0;padding:5px}
  d-article .four{grid-template-columns:repeat(2,1fr)}}
  @media(max-width:430px){d-article .three{gap:4px}
  d-article .exhibit-top{padding-top:12px;padding-bottom:8px}
  d-article .exhibit-top :is(h3,h4){font-size:16px}
  d-article .exhibit-top>span{font-size:10px}}
  d-article .related{border-top:1px solid var(--rule);margin-top:26px;padding-top:16px}
  d-article .related h3{font-size:15px;letter-spacing:-.025em;margin-bottom:5px}
  d-article .related p{font-size:14px;line-height:1.65;color:var(--muted) !important;max-width:82ch}
  d-article .angle-pics figcaption{background:#f1f4f0;padding:7px 8px;margin-top:0}
  @media(max-width:760px){d-article .angle-pics figcaption{padding:5px}}
  d-article .fable-feature h1{font-size: clamp(34px,3.88vw,61px);
    line-height: 1.055;}
  d-article .keep-words{white-space: nowrap;}
  d-article .room-set{position: absolute; inset: 0; z-index: 0; width: 100%; height: 100%; pointer-events: none;}
  d-article .remote-hand{position: absolute; z-index: 0; pointer-events: none; overflow: hidden;
    left: 28.125%; top: 60.9375%; width: 11.4583333%; height: 17.1875%;}
  d-article .remote-hand img{display: block; width: 500%; height: 500%; max-width: none; opacity: 0;}
  d-article .room-light{position: absolute; z-index: 3; pointer-events: none;
    left: 0; top: 57%; width: 100%; height: 44%;
    opacity: .14; mix-blend-mode: screen; filter: blur(18px) saturate(.85);
    transform: scaleY(-1);
    mask-image: radial-gradient(ellipse at 53% 45%,#000 12%,#0009 61%,transparent 85%);}
  d-article .projector-lamp{position: absolute; z-index: 3; pointer-events: none;
    left: 81.1%; top: 69.7%; width: 4.5%; height: 8%; opacity: .15;
    transform: translate(-50%,-50%);
    background: radial-gradient(ellipse,#ffe5a7 0%,#ffd68a80 22%,transparent 69%);
    mix-blend-mode: screen;}
  @media (prefers-reduced-motion: no-preference){@keyframes projector-light{ from { opacity: .10; } to { opacity: .24; } }}
  d-article .room-remote{position: absolute; z-index: 4; left: 30.9%; top: 62.4%; width: 7.2%; height: 9%;
    border: 0; padding: 0; border-radius: 30%; background: transparent;}
  d-article .room-remote::after{content: ""; position: absolute; left: 76%; top: 24%; width: 3px; height: 3px;
    border-radius: 50%; background: #efffbb; box-shadow: 0 0 5px 2px #b7ef8399; opacity: 0;}
  d-article .room-remote:hover::after,d-article .room-remote:focus-visible::after{opacity: .85;}
  d-article .strip.two{grid-template-columns: repeat(2,minmax(0,1fr));}
  @media(max-width:760px){d-article .fable-feature h1{font-size: clamp(29px,9vw,50px);}}
  d-article .title-line,d-article .title-detail{display: block;}
  d-article .title-detail{margin-top: .4em;
    font-size: .62em;
    line-height: 1.15;
    letter-spacing: -.035em;}
  d-article .movie > .fig-note{margin: 8px 0 0; font-size: 13px; color: var(--muted) !important;}
  d-article .face-stages.face-rounds figcaption{display: grid; gap: 1px; font-size: 12px; line-height: 1.3; margin-top: 5px; color: var(--muted) !important;}
  d-article .face-stages.face-rounds figcaption b{color: var(--ink) !important; font-weight: 650;}
  @media(max-width:620px){d-article .face-stages.face-rounds{grid-template-columns: repeat(4,minmax(0,1fr)); gap: 6px 5px;}
  d-article .face-stages.face-rounds figcaption{font-size: 11px;}}
  d-article .expression-grid{display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: 6px;}
  d-article .expression-grid img{display: block; width: 100%; height: auto;}
  d-article .expression-pair{display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: 18px; align-items: start;}
  d-article .expression-label{margin: 0 0 6px; font-size: 13px; font-weight: 650; color: var(--muted) !important;}
  d-article .expression-side .panel-names{font-size: 12.5px; line-height: 1.3;}
  d-article .expression-side .expression-grid{gap: 3px;}
  @media(max-width:620px){d-article .expression-pair{grid-template-columns: minmax(0,1fr); gap: 14px;}}
  d-article #film-expressions .expression-pair{grid-template-columns: minmax(0,2fr) minmax(0,3fr);}
  @media(max-width:620px){d-article #film-expressions .expression-pair{grid-template-columns: minmax(0,1fr);}}
  d-article .angle-matrix{display: grid; grid-template-columns: minmax(92px,.85fr) repeat(5,minmax(0,1fr)); gap: 6px; align-items: center; padding: 2px 13px 6px;}
  d-article .angle-matrix .angle-head{text-align: center; font-size: 13px; font-weight: 650; color: var(--muted) !important; font-variant-numeric: tabular-nums;}
  d-article .angle-matrix .angle-row{font-size: 13px; font-weight: 650; line-height: 1.25; color: var(--ink) !important;}
  d-article .angle-matrix .angle-row small{display: block; font-size: 11.5px; font-weight: 500; color: var(--muted) !important;}
  d-article .angle-matrix .zoom-picture img{display: block; width: 100%; height: auto; aspect-ratio: 1/1;}
  @media(max-width:620px){d-article .angle-matrix{grid-template-columns: repeat(5,minmax(0,1fr)); gap: 3px; padding: 2px 8px 6px;}
  d-article .angle-matrix .angle-corner{display: none;}
  d-article .angle-matrix .angle-row{grid-column: 1/-1; margin-top: 6px;}
  d-article .angle-matrix .angle-row small{display: inline; margin-left: 5px;}}
  d-article .references{margin-top: clamp(38px,4.2vw,64px); padding-top: clamp(28px,3vw,44px); border-top: 1px solid var(--rule);}
  d-article .references > h2{margin: 0 0 6px;}
  d-article .references h3{margin: 22px 0 8px; font-size: 15px; line-height: 1.3; letter-spacing: -.01em; font-weight: 680; color: var(--muted) !important;}
  d-article .reference-list{margin: 0; padding-left: 1.7em;}
  d-article .reference-list li{margin: 0 0 11px; max-width: 80ch; font-size: 14.5px; line-height: 1.55;}
  d-article .reference-list li::marker{color: var(--muted) !important; font-variant-numeric: tabular-nums;}
  d-article .ref-note{display: block; color: var(--muted) !important;}
  d-article .references :target{background: #f1f6e8;}
  d-article sup.cite{font-size: .68em; line-height: 0; white-space: nowrap;}
  d-article sup.cite a{text-decoration: none;}
  d-article .habits{margin: 26px 0 34px; max-width: 985px;}
  d-article .habit-legend{display: flex; flex-wrap: wrap; gap: 6px 18px; margin: 0 0 14px; font-size: 13px; color: var(--muted) !important;}
  d-article .habit-legend span{display: inline-flex; align-items: center; gap: 7px;}
  d-article .habit-swatch{display: inline-block; width: 12px; height: 12px; border-radius: 3px; background: var(--c);}
  d-article .habits .f52{--c: #4f8400;}
  d-article .habits .f51{--c: #a0bf63;}
  d-article .habits .o55{--c: #3b72d0;}
  d-article .habit-grid{display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 22px 40px;}
  d-article .habit-panel{border-top: 1px solid var(--rule); padding-top: 12px; min-width: 0;}
  d-article .habit-metric{margin: 0; font-size: 15px; font-weight: 650; color: var(--ink) !important;}
  d-article .habit-def{margin: 2px 0 10px; font-size: 13px; line-height: 1.4; color: var(--quiet) !important;}
  @media (min-width: 701px){d-article .habit-def{min-height: 1.4em;}}
  d-article .habit-row{position: relative; display: grid; grid-template-columns: 70px minmax(0, 1fr) 96px; align-items: center; gap: 10px; padding: 4px 0; border-radius: 4px; outline: none;}
  d-article .habit-row:focus-visible{box-shadow: 0 0 0 2px var(--link);}
  d-article .habit-name{font-size: 13px; color: var(--muted) !important; white-space: nowrap;}
  d-article .habit-track{position: relative; height: 14px;}
  d-article .habit-bar{position: absolute; left: 0; top: 0; bottom: 0; width: calc(var(--v) * 100%); background: var(--c); border-radius: 0 4px 4px 0; transition: filter .15s;}
  d-article .habit-val{font-size: 13px; color: var(--ink) !important; font-variant-numeric: tabular-nums; white-space: nowrap;}
  d-article .habit-tip{position: absolute; left: 80px; bottom: calc(100% + 2px); z-index: 2; padding: 4px 8px; border-radius: 4px; background: var(--ink); color: #fff !important; font-size: 12px; white-space: nowrap; opacity: 0; pointer-events: none; transition: opacity .15s;}
  d-article .habit-row:hover .habit-tip,d-article .habit-row:focus-visible .habit-tip{opacity: 1;}
  d-article .habit-row:hover .habit-bar,d-article .habit-row:focus-visible .habit-bar{filter: brightness(.92);}
  d-article .habits figcaption{margin: 18px 0 0; max-width: 85ch;}
  @media (max-width: 700px){d-article .habit-grid{grid-template-columns: minmax(0, 1fr); gap: 18px;}
  d-article .habit-row{grid-template-columns: 64px minmax(0, 1fr) 92px; gap: 8px;}
  d-article .habit-tip{left: 0;}}
  d-article .round-grid{display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 20px 12px; margin: 12px 0 6px;}
  d-article .round-grid.steps-6{grid-template-columns: repeat(3, minmax(0, 1fr)); max-width: 760px;}
  d-article .round-card{margin: 0; min-width: 0; display: flex; flex-direction: column; gap: 4px;}
  d-article .reveal .round-card figcaption{margin: 0 0 3px; font-size: 13.5px; line-height: 1.35; color: var(--ink) !important; min-height: 4.05em;}
  d-article .round-card .round-no{display: block; font-size: 12px; color: var(--quiet) !important;}
  d-article .round-card figcaption b{display: block;}
  d-article .round-card img{display: block; width: 100%; height: auto; aspect-ratio: 1; object-fit: cover; border-radius: 4px; background: var(--wash);}
  d-article .reveal .round-card p{margin: 3px 0 0; font-size: 13px; line-height: 1.4; color: var(--muted) !important; text-align: left;}
  d-article .reveal .round-card.last p{color: var(--link) !important; font-weight: 600;}
  @media (max-width: 620px){d-article .round-grid,d-article .round-grid.steps-6{grid-template-columns: repeat(2, minmax(0, 1fr));}}
  d-article .reveal > p,d-article .movie figcaption,d-article .habits figcaption{text-align: justify; text-justify: inter-word; -webkit-hyphens: auto; hyphens: auto;}
  html body d-article li,html body d-article figcaption,html body d-article blockquote{text-wrap: pretty;}
  html body d-article summary,d-article .round-card figcaption,d-article .reveal .round-card p,d-article .habit-def,d-article .habit-metric,d-article .panel-names span,d-article .expression-label{text-wrap: balance;}
  d-article .nobr{white-space: nowrap;}
  d-article .open-questions{margin: 34px 0 30px;}
  d-article .open-questions > h3{margin: 0 0 6px;}
  d-article .oq-intro{margin: 0 0 14px; color: var(--muted) !important; font-size: 15px; line-height: 1.55; max-width: 74ch;}
  d-article .oq-task{margin: 0; font-size: 15px; font-weight: 650; color: var(--ink) !important;}
  d-article .oq-status{min-height: 1.3em; margin: 8px 0 0; font-size: 12.5px; color: var(--quiet) !important;}
  d-article .oq-status:not(:empty)::before{content: "✓ "; color: var(--link) !important;}
  d-article .outlook-split{margin: 0; font-size: 13px; line-height: 1.45; grid-column: 1 / -1;}
  d-article .outlook-split span{display: block;}
  d-article .outlook-split .split-main{color: #1b4aa8 !important; font-weight: 650;}
  d-article .outlook-split .split-other{color: #525b55 !important;}
  d-article .outlook-foot{display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px 18px; margin: 12px 0 0; padding: 12px 0 0; border-top: 1px solid #dde1d9;}
  d-article .outlook-foot .outlook-legend{margin: 0; padding: 0; border: 0;}
  d-article .outlook-wheel.is-editing .outlook-band{transform: none; opacity: 1; filter: none;}
  d-article .outlook-wheel.is-editing .outlook-genre[aria-pressed="true"] .band-focus{opacity: .55;}
  @media (prefers-reduced-motion: reduce){d-article .oq label{transition: none;}}
  d-article .movie.narrow{max-width:620px;margin-left:auto;margin-right:auto}
  d-article .ladder{margin:22px 0 20px}
  html body d-article .ladder table{width:100%;border-collapse:collapse;font-size:15px;line-height:1.45}
  html body d-article .ladder th,html body d-article .ladder td{text-align:left;vertical-align:top;padding:9px 14px 9px 0;border-bottom:1px solid var(--rule);border-bottom-color: var(--rule) !important}
  html body d-article .ladder thead th{font-size:13px;color:var(--muted) !important;font-weight:650;border-bottom:2px solid var(--ink);border-bottom-color: var(--ink) !important}
  html body d-article .ladder tbody th{font-weight:650;color:var(--ink) !important}
  html body d-article .ladder td.lost{color:var(--muted) !important}
  d-article .ladder figcaption{font-size:14px;line-height:1.55;color:#404d43 !important;margin:10px 0 0}
  @media(max-width:600px){html body d-article .ladder table{font-size:13px}
  html body d-article .ladder th,html body d-article .ladder td{padding:7px 8px 7px 0}}
  d-article .two{grid-template-columns:repeat(2,minmax(0,1fr))}
  d-article #gs-comparison img,d-article #gs-comparison video{width:100%;height:auto;display:block}
  d-article #gs-comparison .panel-names+img,d-article #gs-comparison .panel-names+video{margin-bottom:10px}
  d-article .movie .frame{position: relative; background: #0b0c0d; border-radius: 6px; overflow: hidden; line-height: 0;}
  d-article .movie .frame > video,d-article .movie .frame > img{display: block; width: 100%; height: auto; margin: 0;}
  d-article .movie .frame > .strip,d-article .movie .frame > .expression-grid{margin: 0; gap: 4px;}
  d-article .movie .frame + .frame{margin-top: 8px;}
  d-article .movie .frame > .panel-names{position: absolute; inset: 0; z-index: 2; display: grid; margin: 0; padding: 0; max-width: none;
    grid-template-columns: repeat(var(--cols, 1), minmax(0, 1fr)); grid-template-rows: repeat(var(--rows, 1), minmax(0, 1fr));
    grid-auto-flow: row; background: none; pointer-events: none; text-align: left; line-height: 1.2;}
  d-article .movie .frame > .panel-names span{align-self: start; justify-self: start; margin: 10px; padding: 4px 10px; border-radius: 999px;
    font: 600 12.5px/1.2 Inter, "Helvetica Neue", Arial, sans-serif; letter-spacing: .01em; color: #fff !important;
    background: rgba(16, 17, 20, .62); -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px);
    white-space: nowrap; max-width: calc(100% - 20px); overflow: hidden; text-overflow: ellipsis; text-wrap: nowrap;}
  d-article .movie .frame > .panel-names .code{background: rgba(42, 89, 196, .92);}
  d-article .movie .frame > .panel-names .gen{background: rgba(214, 96, 38, .94);}
  d-article .movie > figcaption,d-article .movie > .fig-note{margin-top: 10px;}
  d-article .expression-side .frame > .panel-names span{margin: 6px; padding: 3px 8px; font-size: 11px;}
  @media (min-width: 1000px){d-article .ballet-showcase{grid-template-columns: minmax(0, 20fr) minmax(0, 30fr);}}
  d-article .ballet-showcase figcaption{margin: 8px 0 0;}
  @media (max-width: 620px){d-article .movie .frame > .panel-names span{margin: 6px; padding: 3px 7px; font-size: 10.5px;}}
  d-article .fit{margin: 30px 0 8px;}
  d-article .fit-grid{display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; margin: 16px 0 18px;}
  d-article .fit-card{border: 1px solid var(--rule); border-top: 4px solid #2a59c4; border-radius: 6px; padding: 14px 18px 6px; background: var(--wash);border-bottom-color: var(--rule) !important}
  d-article .fit-card.gen{border-top-color: #d66026;}
  d-article .fit-card h4{margin: 0 0 8px; font-size: 16px;}
  d-article .fit-card ul{margin: 0; padding-left: 18px;}
  d-article .fit-card li{margin: 0 0 10px; font-size: 14.5px; line-height: 1.5; text-align: left;}
  @media (max-width: 760px){d-article .fit-grid{grid-template-columns: minmax(0, 1fr);}}
  d-article .genre-table{margin: 26px 0 0;}
  html body d-article .genre-table td{font-size: 14px;}
  d-article .genre-table .split{display: flex; width: 120px; height: 10px; border-radius: 3px; overflow: hidden; background: #e8e6df; margin: 5px 0 4px;}
  d-article .genre-table .split i{display: block; height: 100%;}
  d-article .genre-table .split .c{background: #2a59c4;}
  d-article .genre-table .split .d{background: #e2692f;}
  d-article .genre-table .split .f{background: #c4bdaf;}
  d-article .genre-table .split-num{font-size: 12.5px; color: var(--muted) !important; font-variant-numeric: tabular-nums;}
  d-article #coffee-comparison .frame > #coffee-playback{position: absolute; inset: 0; z-index: 1; grid-area: auto;}
  @media (max-width: 620px){d-article .movie .frame > .panel-names span{white-space: normal; text-wrap: balance; max-width: calc(100% - 12px);}}
  d-article .ballet-showcase figcaption{text-align: left;}
  d-article .outlook-wall{display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); grid-auto-flow: row dense; gap: 8px; margin: 18px 0 4px;}
  d-article .wall-tile{position: relative; aspect-ratio: 16 / 9; border-radius: 7px; overflow: hidden; background: #151c18; cursor: pointer;
    box-shadow: 0 8px 18px -14px rgba(18,28,22,.6); outline: 2px solid transparent; outline-offset: -2px; transition: outline-color .3s, box-shadow .3s, opacity .3s;}
  d-article .wall-tile video{display: block; width: 100%; height: 100%; object-fit: cover;}
  d-article .wall-tile.is-active{grid-column: span 2; grid-row: span 2; aspect-ratio: auto; outline-color: #2a59c4; box-shadow: 0 16px 30px -18px rgba(18,28,22,.8);}
  d-article .outlook-wall:has(.is-active) .wall-tile:not(.is-active){opacity: .78;}
  d-article .outlook-wall .wall-tile:not(.is-active):hover{opacity: 1;}
  d-article .wall-name{position: absolute; left: 7px; bottom: 7px; padding: 3px 8px; border-radius: 999px; font-size: 11.5px; font-weight: 600; line-height: 1.2;
    color: #fff !important; background: rgba(16,17,20,.62); -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px); pointer-events: none; max-width: calc(100% - 14px);}
  d-article .wall-tile.is-active .wall-name{left: 10px; bottom: 10px; font-size: 13.5px; padding: 4px 11px; background: rgba(42,89,196,.92);}
  @container (max-width: 610px){d-article .outlook-wall{grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px;}
  d-article .wall-name{font-size: 10.5px;}}
  @media (prefers-reduced-motion: reduce){d-article .wall-tile{transition: none;}}
  d-article .outlook-aside #genre-name,d-article .outlook-aside .outlook-nav{grid-row: 1;}
  d-article .outlook-aside #genre-description{grid-row: 2; min-height: 6.2em;}
  d-article .outlook-aside #genre-split{grid-row: 3; grid-column: 1 / -1;}
  d-article .angle-lab .angle-motion{margin: 14px 13px 4px;}
  d-article .angle-lab .angle-motion figcaption{max-width: none;}
  d-article .angle-matrix{grid-template-columns: minmax(92px,.85fr) repeat(6,minmax(0,1fr));}
  d-article .angle-matrix .motion-head{color: var(--ink) !important;}
  d-article .motion-cell{position: relative; aspect-ratio: 1 / 1; overflow: hidden; border-radius: 3px; background: #151c18; cursor: pointer; box-shadow: 0 0 0 2px #c9d3e8;}
  d-article .motion-cell video{display: block; width: 100%; height: 100%; object-fit: cover;}
  d-article .motion-cell:focus-visible{outline: 2px solid #1f4fb0; outline-offset: 2px;}
  d-article .motion-tag{position: absolute; left: 5px; bottom: 5px; padding: 2px 7px; border-radius: 999px; font-size: 10.5px; font-weight: 600; line-height: 1.25; color: #fff !important; pointer-events: none;}
  d-article .motion-tag.code{background: rgba(42,89,196,.92);}
  d-article .motion-tag.gen{background: rgba(214,96,38,.94);}
  d-article .motion-cell.pending{display: grid; place-items: center; cursor: default; box-shadow: none; background: repeating-linear-gradient(135deg,#eef0ea 0 6px,#e4e7df 6px 12px);}
  d-article .motion-cell.pending span{font-size: 11px; color: var(--muted) !important; text-align: center; padding: 6px;}
  @media (max-width: 620px){d-article .angle-matrix{grid-template-columns: repeat(5,minmax(0,1fr));}
  d-article .angle-matrix .motion-head{display: none;}
  d-article .motion-cell{grid-column: span 2;}}
  d-article .placeholder{margin: 22px 0; padding: 16px 18px; border: 1.5px dashed #b9c3cf; border-radius: 6px; background: #f6f8fa; color: #4a5560 !important; font-size: 14.5px; line-height: 1.55;border-bottom-color: #b9c3cf !important}
  d-article .placeholder b{color: #2f3a45 !important;}
  d-article .media-set{container-type: inline-size;}
  d-article .media-set .set-strip{--m: max(var(--n, 3), 4); display: grid; grid-template-columns: repeat(var(--n, 3), calc((100% - (var(--m) - 1) * 8px) / var(--m))); gap: 8px; margin: 0 0 10px;}
  d-article .set-thumb{position: relative; display: block; aspect-ratio: 2 / 1; padding: 0; border: 0; border-radius: 7px; overflow: hidden; background: #151c18; cursor: pointer;
    opacity: .72; outline: 2px solid transparent; outline-offset: -2px; box-shadow: 0 8px 18px -14px rgba(18,28,22,.6); transition: outline-color .3s, opacity .3s, box-shadow .3s;}
  d-article .set-thumb:hover,d-article .set-thumb:focus-visible{opacity: 1;}
  d-article .set-thumb.is-active,
  d-article .set-radio:nth-of-type(1):checked ~ .set-strip .set-thumb:nth-of-type(1),
  d-article .set-radio:nth-of-type(2):checked ~ .set-strip .set-thumb:nth-of-type(2),
  d-article .set-radio:nth-of-type(3):checked ~ .set-strip .set-thumb:nth-of-type(3),
  d-article .set-radio:nth-of-type(4):checked ~ .set-strip .set-thumb:nth-of-type(4),
  d-article .set-radio:nth-of-type(5):checked ~ .set-strip .set-thumb:nth-of-type(5){opacity: 1; outline-color: #2a59c4; box-shadow: 0 14px 26px -18px rgba(18,28,22,.85);}
  d-article .set-thumb .tile{position: absolute; width: calc(100% * var(--cols, 1)); height: calc(100% * var(--rows, 1)); left: calc(-100% * var(--col, 0)); top: calc(-100% * var(--row, 0));}
  d-article .set-thumb .tile > img{position: absolute; inset: 0; display: block; width: 100%; height: 100%; object-fit: cover; object-position: var(--pos, center);}
  d-article .set-name{position: absolute; left: 7px; bottom: 7px; padding: 3px 9px; border-radius: 999px; font-size: 12px; font-weight: 500; line-height: 1.25; text-align: left;
    color: #fff !important; background: rgba(16,17,20,.62); -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px); pointer-events: none; max-width: calc(100% - 14px);}
  d-article .set-name b{font-weight: 700; margin-right: 3px;}
  d-article .set-thumb.is-active .set-name,
  d-article .set-radio:nth-of-type(1):checked ~ .set-strip .set-thumb:nth-of-type(1) .set-name,
  d-article .set-radio:nth-of-type(2):checked ~ .set-strip .set-thumb:nth-of-type(2) .set-name,
  d-article .set-radio:nth-of-type(3):checked ~ .set-strip .set-thumb:nth-of-type(3) .set-name,
  d-article .set-radio:nth-of-type(4):checked ~ .set-strip .set-thumb:nth-of-type(4) .set-name,
  d-article .set-radio:nth-of-type(5):checked ~ .set-strip .set-thumb:nth-of-type(5) .set-name{background: rgba(42,89,196,.92);}
  d-article .set-panel[hidden]{display: none;}
  d-article .set-panel > .fig-note{margin: 10px 0 0; font-size: 14px; line-height: 1.55; color: #404d43 !important; max-width: 85ch;}
  d-article .set-panel > .ladder{margin: 14px 0 0;}
  d-article .set-panel > .frame + .ladder,d-article .set-panel > .ladder + .frame{margin-top: 14px;}
  d-article .movie .frame.narrow-frame{max-width: 620px; margin-left: auto; margin-right: auto;}
  d-article .set-strip .set-name .sub{opacity: .85; font-weight: 400;}
  @container (max-width: 760px){d-article .media-set .set-strip .set-name .sub{display: none;}}
  @container (max-width: 610px){d-article .media-set .set-strip{gap: 6px; --m: max(var(--n, 3), 3); grid-template-columns: repeat(var(--n, 3), calc((100% - (var(--m) - 1) * 6px) / var(--m)));}
  d-article .media-set .set-strip.four{grid-template-columns: repeat(2, minmax(0, 1fr));}
  d-article .set-thumb{aspect-ratio: 4 / 3;}
  d-article .media-set .set-strip.four .set-thumb{aspect-ratio: 2 / 1;}
  d-article .set-name{font-size: 10.5px; padding: 2px 7px; left: 5px; bottom: 5px;}
  d-article .set-name b{margin: 0;}
  d-article .set-name .sub{display: none;}}
  @media (prefers-reduced-motion: reduce){d-article .set-thumb{transition: none;}}
  @media (max-width: 620px){d-article #relight-comparison .frame > .panel-names span{margin: 4px; padding: 2px 6px; font-size: 9.5px;}}
  d-article .movie .frame > .panel-names .net{background: rgba(240, 196, 64, .95); color: #17181b !important;}
  @media (max-width: 620px){d-article #geometry-ten .frame > .panel-names span{margin: 3px; padding: 1px 5px; font-size: 8px; white-space: nowrap;}
  d-article #geometry-ten .frame > .panel-names span:nth-child(4){visibility: hidden;}}
  @media(max-width:620px){d-article #relight-comparison .frame > .panel-names span{margin: 3px; padding: 2px 4px; font-size: 9px; white-space: nowrap;}}
  d-article #cut-ladder-comparison .frame > .panel-names{grid-template-rows: 14.02% 23.62% 62.36%;}
  d-article #cut-ladder-comparison .panel-names .row-tag{margin: 6px; padding: 3px 8px; font-size: 11.5px;}
  d-article #cut-ladder-comparison .panel-names .blank,d-article .movie .frame > .panel-names .blank{visibility: hidden;}
  @media(max-width:620px){d-article #cut-ladder-comparison .frame > .panel-names span{margin: 3px; padding: 2px 5px; font-size: 9px; white-space: nowrap;}}
  d-article #drone-mesh-comparison .frame + .frame{margin-top: 10px;}
  @media(max-width:620px){d-article #drone-mesh-comparison .frame > .panel-names span{margin: 3px; padding: 2px 5px; font-size: 9px; white-space: nowrap;}}
  d-article .set-panel > .fig-note{text-align: left;}
  d-article .media-set .ladder figcaption{text-align: left; -webkit-hyphens: manual; hyphens: manual;}
  @media (max-width: 620px){d-article #cut-ladder-comparison .panel-names .row-tag{visibility: hidden;}}
  d-article .movie .frame > .strip.game-three{grid-template-columns: 2fr 1fr; gap: 0;}
  d-article .movie .frame > .strip.game-three video{display: block; width: 100%; height: auto;}
  d-article #painted-still .strip.two video{display: block; width: 100%; height: auto;}
  d-article .rchart .habit-grid{grid-template-columns: repeat(auto-fit, minmax(min(100%, 270px), 1fr)); gap: 22px 28px;}
  @media (min-width: 701px){d-article #rules-chart .habit-grid{max-width: calc(50% - 14px);}
  d-article .rchart .habit-def{min-height: 2.8em;}}
  d-article .rchart .habit-row{grid-template-columns: 112px minmax(0, 1fr) 58px;}
  d-article .rchart .habit-name{white-space: normal; line-height: 1.25;}
  d-article .rchart .habit-tip{left: 122px; max-width: calc(100% - 122px); white-space: normal;}
  d-article .rchart .habit-row.pair{padding: 5px 0;}
  d-article .rchart .pair .habit-track{height: 24px;}
  d-article .rchart .pair .habit-bar{bottom: auto; height: 11px;}
  d-article .rchart .pair .habit-bar + .habit-bar{top: auto; bottom: 0;}
  d-article .rchart .habit-val{display: grid;}
  d-article .rchart .pair .habit-val{line-height: 13px; font-size: 12.5px;}
  d-article .rchart .rc-ref{position: absolute; top: -4px; bottom: -4px; left: calc(var(--r) * 100%); border-left: 1.5px dashed var(--ink);}
  @media (max-width: 700px){d-article .rchart .habit-tip{left: 0; max-width: 100%;}}
  html body d-article .recon-map table{font-size: 15px; font-variant-numeric: normal;}
  html body d-article .recon-map thead th{vertical-align: middle;}
  html body d-article .recon-map thead .rm-cell{align-items: center;}
  html body d-article .recon-map thead .rm-mark{margin-top: 0;}
  d-article .recon-map .rm-cat{width: 104px; padding-top: 16px; font-size: 12px; font-weight: 700; letter-spacing: .07em; text-transform: uppercase; color: #3d6209 !important;}
  html body d-article .recon-map tbody tr:last-child > *,html body d-article .recon-map tbody th.rm-cat{border-bottom: 1px solid #b9c3bb;border-bottom-color: #b9c3bb !important}
  html body d-article .recon-map td{vertical-align: middle; padding-top: 8px; padding-bottom: 8px;}
  d-article .recon-map .rm-comp{width: 210px;}
  d-article .recon-map .rm-comp a{display: inline-flex; align-items: center; gap: 11px; color: var(--ink) !important; font-weight: 620; text-decoration: none;}
  d-article .recon-map .rm-comp a:hover span:last-child{text-decoration: underline; text-underline-offset: 3px;}
  d-article .recon-map .rm-ico{flex: none; display: inline-grid; place-items: center; width: 32px; height: 32px; border-radius: 9px; background: #eef4e6; color: #3d6209 !important;}
  d-article .recon-map .rm-ico svg{width: 20px; height: 20px;}
  d-article .recon-map .rm-cell{display: inline-flex; align-items: flex-start; gap: 8px;}
  d-article .recon-map .rm-mark{flex: none; width: 15px; height: 15px; margin-top: 3px;}
  html body d-article .recon-map td.rm-hard{color: var(--muted) !important;}
  d-article .recon-map .rm-none{color: #b0b8b2 !important;}
  html body d-article .recon-map tbody tr:hover > td{background: #f6f9f3;}
  d-article .recon-map .rm-challenges{margin: 22px 0 0;}
  d-article .recon-map .rm-chead{display: flex; align-items: center; gap: 8px; margin: 0 0 10px; font-size: 13px; font-weight: 650; color: var(--muted) !important;}
  d-article .recon-map .rm-chead .rm-mark{margin: 0;}
  d-article .recon-map .rm-challenges > ul{list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 240px), 1fr)); gap: 12px;}
  d-article .recon-map .rm-challenges > ul > li{display: flex; align-items: flex-start; gap: 12px; padding: 14px 16px; border-radius: 10px; background: #fbf5ef; border: 1px solid #f1e0cf;border-bottom-color: #f1e0cf !important}
  d-article .recon-map .rm-challenges > ul > li p{margin: 0; font-size: 14.5px; line-height: 1.5; color: var(--muted) !important;}
  d-article .recon-map .rm-challenges > ul > li b{display: block; margin-bottom: 2px; color: var(--ink) !important; font-weight: 650;}
  d-article .recon-map .rm-ico.rm-warn{background: #fde9d7; color: #b9581a !important;}
  d-article .recon-map .rm-ex{list-style: none; margin: 10px 0 0; padding: 10px 0 0; border-top: 1px solid #f1e0cf; display: grid; gap: 6px;}
  d-article .recon-map .rm-ex li{position: relative; padding-left: 14px; font-size: 13.5px; line-height: 1.45; color: var(--ink) !important;}
  d-article .recon-map .rm-ex li::before{content: ""; position: absolute; left: 0; top: .55em; width: 6px; height: 6px; border-radius: 50%; background: #ee8a45;}
  @media (max-width: 600px){html body d-article .recon-map thead{display: none;}
  html body d-article .recon-map table,html body d-article .recon-map tbody,html body d-article .recon-map tr,html body d-article .recon-map th,html body d-article .recon-map td{display: block; width: auto;}
  html body d-article .recon-map tr{padding: 10px 0 12px; border-bottom: 1px solid var(--rule);border-bottom-color: var(--rule) !important}
  html body d-article .recon-map tbody tr:last-child{border-bottom: 0;}
  html body d-article .recon-map tbody tr:last-child > td{border-bottom: 0;}
  html body d-article .recon-map th,html body d-article .recon-map td{border: 0; padding: 3px 0;}
  html body d-article .recon-map tbody th.rm-cat{width: auto; padding: 18px 0 8px; margin-bottom: 2px; border-bottom: 1px solid #b9c3bb;border-bottom-color: #b9c3bb !important}
  d-article .recon-map .rm-comp{margin-bottom: 4px;}
  html body d-article .recon-map td.rm-ok,html body d-article .recon-map td.rm-hard{padding-left: 43px; font-size: 14px;}
  d-article .recon-map .rm-none{display: none;}
  html body d-article .recon-map tbody tr:hover > td{background: none;}}
  d-article .priors-grid{display:grid;grid-template-columns:repeat(var(--n,2),minmax(0,1fr));gap:8px}
  d-article .priors-grid .frame+.frame,d-article .movie .priors-grid .frame+.frame{margin-top:0}
  @media (max-width:600px){d-article .priors-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
  d-article .recon-map .rm-chead.rm-line{align-items: flex-start; font-size: 14.5px; line-height: 1.5; font-weight: 400; margin: 0;}
  d-article .recon-map .rm-chead.rm-line .rm-mark{margin-top: 3px; flex: none;}
  d-article .recon-map .rm-chead.rm-line b{color: var(--ink) !important; font-weight: 650;}
  d-article #round-by-round .frame.rounds-short{width: 75%;}
  @media (max-width: 600px){d-article #round-by-round .frame.rounds-short{width: 75%;}}
  @media (min-width: 1100px){d-article #geo-chart .habit-grid{grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 22px 20px;}
  d-article #geo-chart .habit-row{grid-template-columns: 78px minmax(0, 1fr) 46px;}
  d-article #geo-chart .habit-tip{left: 88px; max-width: calc(100% - 88px);}}
  html body d-article .edit-ops table{table-layout: fixed; min-width: 620px;}
  html body d-article .edit-ops th:first-child{width: 16%;}
  html body d-article .edit-ops thead th{vertical-align: bottom;}
  html body d-article .edit-ops th,html body d-article .edit-ops td{padding-right: 12px;}
  d-article .rchart figcaption{text-align: left; -webkit-hyphens: manual; hyphens: manual;}
  d-article .priors-grid > .placeholder{margin: 0; aspect-ratio: 2 / 3; display: flex; align-items: center; padding: 14px; font-size: 13.5px;}
  d-article .priors-grid > .placeholder > p{margin: 0;}
  @media (max-width: 600px){d-article .priors-grid > .placeholder{font-size: 12px; padding: 8px; overflow-wrap: anywhere;}}
  @media (max-width: 620px){d-article #priors-turn .frame > .panel-names span{margin: 3px; padding: 2px 5px; font-size: 9px; white-space: nowrap;}}
  d-article .compute-takeaway{background: #f5f7f3; border-left: 3px solid #91b669; padding: 18px 20px 6px; margin: 28px 0 8px;}
  d-article .compute-takeaway > h3{margin-top: 0;}
  d-article .compute-takeaway > p{font-size: 1.06em;}
  d-article .compute-takeaway .ladder{margin: 14px 0 12px;}
  html body d-article #compute-table th:first-child{width: 16%;}
  html body d-article #compute-table thead th{color: var(--ink) !important;}
  d-article #game-set .set-panel > .frame + .frame{margin-top: 8px;}
  d-article .film-prompt .prompt-label{margin: 0 0 6px; font-size: 13px; font-weight: 650; letter-spacing: .02em; color: #5b675d !important;}
  d-article .film-prompt blockquote{margin: 0; padding: 4px 0 4px 16px; border-left: 3px solid #c3cbc4; font-size: clamp(16px, 1.15vw, 18px); line-height: 1.5; font-style: italic; color: var(--ink) !important;}
  d-article #game-set .set-panel > .frame + .frame{margin-top: 8px;}
  @media (max-width: 760px){html body d-article #game-table table{min-width: 640px;}}
  d-article .set-panel > .habits{margin: 18px 0 0;}
  @media (min-width: 701px){d-article #geo-chart .habit-def{min-height: 1.4em;}}
  d-article .data-fold{border-top: 1px solid var(--rule); border-bottom: 1px solid var(--rule); margin: 14px 0 0; color: #273a24 !important;border-bottom-color: var(--rule) !important}
  d-article .data-fold > summary{font-weight: 600; cursor: pointer; font-size: 14px; line-height: 1.5; padding: 10px 4px; display: flex; gap: 12px; align-items: baseline; list-style: none;}
  d-article .data-fold > summary::-webkit-details-marker{display: none;}
  d-article .data-fold > summary::before{content: "+"; font-size: 17px; line-height: 1; color: var(--link) !important; font-weight: 500;}
  d-article .data-fold[open] > summary::before{content: "\2212";}
  d-article .data-fold > .reveal{padding: 0 0 12px;}
  d-article .data-fold .reveal > .ladder,d-article .data-fold .reveal > .habits{margin: 2px 0 4px;}
  d-article figure > .data-fold,d-article #action-input + .data-fold{margin-top: 12px;}
  d-article .movie + .data-fold{margin-bottom: 27px;}
  d-article .film-prompt blockquote p + p{margin-top: 6px;}
  html body d-article #capability-cost table{min-width: 600px;}
  html body d-article #capability-cost th[scope="rowgroup"]{font-size: 13px; color: var(--muted) !important; font-weight: 650;}
  html body d-article #capability-cost tbody th[scope="row"]{font-weight: 500;}
  d-article #capability-cost .n{color: var(--muted) !important; font-size: 13px;}
  d-article #capability-cost .num{text-align: right; white-space: nowrap; font-variant-numeric: tabular-nums; padding-right: 0; padding-left: 14px;}
  html body d-article #capability-cost thead th:nth-child(n+3){text-align: right; padding-right: 0; padding-left: 14px;}
  html body d-article #capability-cost tbody + tbody > tr:first-child > *{border-top: 1px solid #8f9a91;}
  html body d-article #capability-cost th[scope="rowgroup"]{border-bottom: 0;}
  @media (max-width: 600px){html body d-article #capability-cost table{min-width: 0;}
  html body d-article #capability-cost thead th:first-child,html body d-article #capability-cost th[scope="rowgroup"]{display: none;}
  d-article #capability-cost .num{padding-left: 8px;}
  html body d-article #capability-cost thead th:nth-child(n+3){padding-left: 8px;}}
  html body d-article #capability-cost thead th.h3col{color: #b4542a !important; max-width: 7em;}
  html body d-article #capability-cost tbody td.none{color: var(--muted) !important;}
  @media (max-width: 600px){d-article #capability-cost .pt{display: none;}}
  d-article b.k-code,d-article .k-code{color: #1f4aa8 !important;}
  d-article b.k-gen,d-article .k-gen{color: #b04a17 !important;}
  d-article h4[id^="takeaway"]{background: var(--wash); border-left: 3px solid #91b669; padding: 14px 20px 0; margin-bottom: 0;}
  d-article h4[id^="takeaway"] + p{background: var(--wash); border-left: 3px solid #91b669; padding: 6px 20px 16px; margin-top: 0;}
  d-article h4[id^="takeaway"] + p b,d-article .compute-takeaway > p b{font-weight: 650;}
  html body d-article #excel-table thead th,html body d-article #compute-table thead th{font-size: 14px;}
  html body d-article #excel-table thead th::before,html body d-article #compute-table thead th:not(:first-child)::before{content: ""; display: inline-block; width: 11px; height: 11px; border-radius: 2px; margin-right: 7px; vertical-align: -1px;}
  html body d-article #excel-table thead th:nth-child(1),html body d-article #compute-table thead th:nth-child(3){color: #1f4aa8 !important; border-bottom-color: #2a59c4;border-bottom-color: #2a59c4 !important}
  html body d-article #excel-table thead th:nth-child(2),html body d-article #compute-table thead th:nth-child(2){color: #b04a17 !important; border-bottom-color: #e4702f;border-bottom-color: #e4702f !important}
  html body d-article #excel-table thead th:nth-child(1)::before,html body d-article #compute-table thead th:nth-child(3)::before{background: linear-gradient(135deg,#2a59c4,#6e9ff3);}
  html body d-article #excel-table thead th:nth-child(2)::before,html body d-article #compute-table thead th:nth-child(2)::before{background: linear-gradient(135deg,#e4702f,#f8bb75);}
  html body d-article #excel-table td:nth-child(1),html body d-article #compute-table td:nth-child(3){background: #f0f4fc;}
  html body d-article #excel-table td:nth-child(2),html body d-article #compute-table td:nth-child(2){background: #fcf2eb;}
  html body d-article #excel-table td,html body d-article #excel-table th{padding-left: 12px;}
  html body d-article #compute-table td{padding-left: 12px;}
  html body d-article #compute-table thead th:not(:first-child){padding-left: 12px;}
  html body d-article #excel-table thead th:nth-child(2),html body d-article #excel-table td:nth-child(2){border-left: 6px solid #fff;}
  html body d-article #compute-table thead th:nth-child(3),html body d-article #compute-table td:nth-child(3){border-left: 6px solid transparent;}
  html body d-article #three-prompts-table td.ok::before,html body d-article #three-prompts-table td.part::before,html body d-article #three-prompts-table td.lost::before{font-weight: 700; margin-right: 5px;}
  html body d-article #three-prompts-table td.ok::before{content: "✓"; color: #3d7a00 !important;}
  html body d-article #three-prompts-table td.part::before{content: "◐"; color: #8a6d00 !important;}
  html body d-article #three-prompts-table td.lost::before{content: "✗"; color: #b04a17 !important;}
  d-article #capability-cost .cost-bar{display: flex; align-items: center; gap: 2px; margin: 6px 0 1px; height: 8px;}
  d-article #capability-cost .cost-bar i{display: block; height: 8px; width: var(--w); min-width: 3px;}
  d-article #capability-cost .cost-bar i.b1{background: #1f4aa8; border-radius: 2px 0 0 2px;}
  d-article #capability-cost .cost-bar i.b2{background: #7aa7f0; border-radius: 0 4px 4px 0;}
  d-article #capability-cost .cost-bar i.b2[style="--w:0.00%"]{display: none;}
  d-article #capability-cost .cost-bar em{font-style: normal; font-weight: 700; font-size: 12px; color: #1f4aa8 !important; margin-left: 6px; line-height: 1;}
  d-article #capability-cost .cost-legend{display: flex; gap: 18px; margin: 0 0 8px; font-size: 13px; color: var(--muted) !important;}
  d-article #capability-cost .cost-legend i{display: inline-block; width: 14px; height: 8px; margin-right: 6px; vertical-align: 1px;}
  d-article #capability-cost .cost-legend i.b1{background: #1f4aa8; border-radius: 2px;}
  d-article #capability-cost .cost-legend i.b2{background: #7aa7f0; border-radius: 2px;}
  d-article > h4[id^="takeaway"] + p{max-width: none; margin: 0 0 24px; padding: 4px 20px 16px;}
  @media (max-width: 600px){d-article > h4[id^="takeaway"] + p{padding: 4px 14px 14px;}}
  d-article .movie figcaption.credit{text-align: left; -webkit-hyphens: manual; hyphens: manual;}
  d-article .angle-lab > .gallery-top:first-child{padding-top: 16px;}
  html body d-article .checks td.ok::before,html body d-article .checks td.part::before,html body d-article .checks td.lost::before{font-weight: 700; margin-right: 5px;}
  html body d-article .checks td.ok::before{content: "✓"; color: #3d7a00 !important;}
  html body d-article .checks td.part::before{content: "◐"; color: #8a6d00 !important;}
  html body d-article .checks td.lost::before{content: "✗"; color: #b04a17 !important;}
  d-article .checks figcaption{text-align: left;}
  d-article .loop-diagram{margin: 24px 0 28px;}
  d-article .loop-diagram .lane{display: grid; grid-template-columns: 96px repeat(3, minmax(0, 1fr)); column-gap: 40px; margin: 0 0 14px;}
  d-article .loop-diagram .lane-name{align-self: center; font-size: 13px; font-weight: 700; color: var(--muted) !important;}
  d-article .loop-diagram .step{position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 56px; padding: 8px 12px; border-radius: 8px; text-align: center; font-size: 13.5px; line-height: 1.3; color: #fff !important; font-weight: 600;}
  d-article .loop-diagram .step small{display: block; font-size: inherit; font-weight: 500;}
  d-article .loop-diagram .step.code{background: #2a59c4;}
  d-article .loop-diagram .step.gen{background: #e4702f;}
  d-article .loop-diagram .pass{position: relative;}
  d-article .loop-diagram .pass::before{content: ""; position: absolute; left: -38px; right: -6px; top: 50%; height: 1.5px; background: #7d877f;}
  d-article .loop-diagram .step + .step::before,d-article .loop-diagram .pass + .step::before{content: ""; position: absolute; left: -38px; top: 50%; width: 34px; height: 1.5px; background: #7d877f;}
  d-article .loop-diagram .step + .step::after,d-article .loop-diagram .pass + .step::after{content: ""; position: absolute; left: -10px; top: calc(50% - 4.25px); border-left: 7px solid #7d877f; border-top: 5px solid transparent; border-bottom: 5px solid transparent;border-bottom-color: transparent !important}
  d-article .loop-diagram figcaption{margin: 4px 0 0; max-width: 85ch; text-align: left; font-size: 14px; line-height: 1.55; color: #404d43 !important;}
  @media (max-width: 760px){d-article .loop-diagram .lane{grid-template-columns: minmax(0, 1fr); row-gap: 20px; margin-bottom: 24px;}
  d-article .loop-diagram .lane-name{margin-bottom: -8px;}
  d-article .loop-diagram .step{min-height: 0;}
  d-article .loop-diagram .pass{display: none;}
  d-article .loop-diagram .step + .step::before,d-article .loop-diagram .pass + .step::before{left: 50%; top: -17px; width: 1.5px; height: 13px;}
  d-article .loop-diagram .step + .step::after,d-article .loop-diagram .pass + .step::after{left: calc(50% - 4.25px); top: -8px; border-left: 5px solid transparent; border-right: 5px solid transparent; border-top: 7px solid #7d877f; border-bottom: 0;}}
  d-article .scaling-curve{margin: 22px 0 18px;}
  d-article .scaling-curve svg{display: block; width: 100%; height: auto; overflow: visible; font-family: inherit;}
  d-article .scaling-curve .sc-mob{display: none;}
  d-article .scaling-curve .sc-grid{stroke: #e6e8e3; stroke-width: 1;}
  d-article .scaling-curve .sc-level{font-size: 13px; fill: #5b635d;}
  d-article .scaling-curve .sc-halo{paint-order: stroke; stroke: #fff; stroke-width: 4px; stroke-linejoin: round;}
  d-article .scaling-curve .sc-axis{stroke: #8a918b; stroke-width: 1;}
  d-article .scaling-curve .sc-tick{font-size: 13px; fill: #5b635d; font-variant-numeric: tabular-nums;}
  d-article .scaling-curve .sc-axis-title{font-size: 13px; fill: #404d43;}
  d-article .scaling-curve .sc-ref{stroke: #8a918b; stroke-width: 2; stroke-dasharray: 7 6;}
  d-article .scaling-curve .sc-ref-label{fill: #5b635d;}
  d-article .scaling-curve .sc-line{fill: none; stroke-width: 3; stroke-linecap: round; stroke-linejoin: round;}
  d-article .scaling-curve .sc-extra{stroke-width: 2.5; stroke-dasharray: 1 6;}
  d-article .scaling-curve circle{stroke: #fff; stroke-width: 2;}
  d-article .scaling-curve .sc-label{font-size: 14px; font-weight: 600;}
  d-article .scaling-curve > .fig-note{margin: 8px 0 0; font-size: 13px; color: var(--muted) !important;}
  @media (max-width: 760px){d-article .scaling-curve .sc-desk{display: none;}
  d-article .scaling-curve .sc-mob{display: block;}
  d-article .scaling-curve .sc-mob .sc-level{font-size: 10px;}
  d-article .scaling-curve .sc-mob .sc-tick,d-article .scaling-curve .sc-mob .sc-axis-title{font-size: 11px;}
  d-article .scaling-curve .sc-mob .sc-label{font-size: 11px;}}
  d-article .tally{background: var(--wash); border-left: 3px solid #91b669; padding: 0 20px 18px; margin: 0 0 1.2em;}
  d-article .tally-rows{margin: 0; display: grid; gap: 9px;}
  d-article .tally-row{display: grid; grid-template-columns: 96px minmax(0, 1fr); gap: 12px; align-items: start;}
  d-article .tally-row dt{padding-top: 5px; font-size: 13.5px; font-weight: 700; display: flex; align-items: center; gap: 7px;}
  d-article .tally-row dt::before{content: ""; flex: none; width: 10px; height: 10px; border-radius: 2px;}
  d-article .tally-row dd{margin: 0; display: flex; flex-wrap: wrap; gap: 6px;}
  d-article .tally-chip{display: inline-flex; align-items: center; gap: 5px; padding: 3px 10px 3px 4px; border-radius: 999px; font-size: 13px;
    line-height: 1.3; white-space: nowrap; border: 1px solid; background: #fff;}
  d-article .tally-ico{flex: none; width: 22px; height: 22px; padding: 3px; border-radius: 50%; box-sizing: border-box;}
  d-article .tally-plus{font-weight: 800; margin-right: -2px;}
  d-article .tally-chip.is-new{font-weight: 650;}
  d-article .tally-row.is-code dt{color: #1f4aa8 !important;}
  d-article .tally-row.is-code dt::before{background: linear-gradient(135deg,#2a59c4,#6e9ff3);}
  d-article .tally-row.is-code .tally-chip{border-color: #d3ddf3; color: #3e4f73 !important;border-bottom-color: #d3ddf3 !important}
  d-article .tally-row.is-code .tally-ico{background: #edf2fc; color: #2a59c4 !important;}
  d-article .tally-row.is-code .tally-chip.is-new{background: #2a59c4; border-color: #2a59c4; color: #fff !important;border-bottom-color: #2a59c4 !important}
  d-article .tally-row.is-code .tally-chip.is-new .tally-ico{background: #fff; color: #2a59c4 !important;}
  d-article .tally-row.is-gen dt{color: #b04a17 !important;}
  d-article .tally-row.is-gen dt::before{background: linear-gradient(135deg,#e4702f,#f8bb75);}
  d-article .tally-row.is-gen .tally-chip{border-color: #f2d8c6; color: #7a4a2e !important;border-bottom-color: #f2d8c6 !important}
  d-article .tally-row.is-gen .tally-ico{background: #fdf0e6; color: #d66026 !important;}
  d-article .tally-row.is-gen .tally-chip.is-new{background: #d66026; border-color: #d66026; color: #fff !important;border-bottom-color: #d66026 !important}
  d-article .tally-row.is-gen .tally-chip.is-new .tally-ico{background: #fff; color: #d66026 !important;}
  d-article .tally-row.is-both dt{color: #4a3f8f !important;}
  d-article .tally-row.is-both dt::before{background: linear-gradient(135deg,#2a59c4 50%,#e4702f 50%);}
  d-article .tally-row.is-both .tally-chip{border-color: #dcd8ef; color: #4a3f8f !important;border-bottom-color: #dcd8ef !important}
  d-article .tally-row.is-both .tally-ico{background: #f1effa; color: #5a4fb0 !important;}
  d-article .tally-row.is-both .tally-chip.is-new{background: linear-gradient(100deg,#2a59c4,#c25a2a); border-color: transparent; color: #fff !important;border-bottom-color: transparent !important}
  d-article .tally-row.is-both .tally-chip.is-new .tally-ico{background: #fff; color: #5a4fb0 !important;}
  d-article .tally-row.is-open dt{color: var(--quiet) !important; font-weight: 600;}
  d-article .tally-row.is-open dt::before{border: 1.5px dashed #9aa49d; box-sizing: border-box;border-bottom-color: #9aa49d !important}
  d-article .tally-row.is-open .tally-chip{border-style: dashed; border-color: #b8c0ba; background: transparent; color: var(--muted) !important;border-bottom-color: #b8c0ba !important}
  d-article .tally-row.is-open .tally-ico{color: var(--quiet) !important;}
  d-article .compute-takeaway .tally{padding: 0; margin: 18px 0 14px; border-left: 0; background: none;}
  d-article > h4 + p:has(+ .tally){margin-bottom: 0; padding-bottom: 12px;}
  d-article > #video-takeaway{background: var(--wash); border-left: 3px solid #91b669; margin: 30px 0 0; padding: 14px 20px 2px;}
  d-article > #video-takeaway + p{background: var(--wash); border-left: 3px solid #91b669; max-width: none; margin: 0;
    padding: 4px 20px 16px;}
  d-article > .tally{margin: 0 0 24px;}
  @media (max-width: 640px){d-article .tally{padding: 0 14px 16px;}
  d-article .tally-row{grid-template-columns: minmax(0, 1fr); gap: 6px;}
  d-article .tally-row dt{padding-top: 0;}}
  d-article .credits{margin: clamp(38px,4.2vw,64px) 0 0; padding: clamp(24px,3.6vw,44px); border: 1px solid var(--rule); border-radius: 14px; background: #fff;border-bottom-color: var(--rule) !important}
  d-article .credits + .credits{margin-top: 18px;}
  d-article .credits p{text-align: left; hyphens: none;}
  d-article .credits > h2.credits-title{margin: 12px 0 22px; font-size: clamp(28px,2.6vw,38px);}
  d-article .credits-lede{max-width: 62ch; margin: -6px 0 22px; color: var(--muted) !important; font-size: 15.5px; line-height: 1.6;}
  d-article .ack-list li{display: grid; grid-template-columns: minmax(0,190px) minmax(0,1fr); align-items: baseline; gap: 6px 28px;}
  d-article .credits-label{margin: 0; color: var(--link) !important; font: 680 11px/1.3 ui-monospace, SFMono-Regular, Menlo, monospace; letter-spacing: .12em; text-transform: uppercase;}
  d-article .credits-name{white-space: nowrap;}
  d-article .credits-name:not(:last-child)::after{content: "·"; margin: 0 4px 0 11px; color: var(--quiet) !important; font-weight: 400;}
  d-article .credits sup{font-size: .7em; line-height: 0; margin-left: 1px; color: var(--quiet) !important;}
  d-article .ack-list{margin: 0; padding: 0; list-style: none;}
  d-article .ack-list li{margin: 0; padding: 15px 0; border-bottom: 1px solid var(--rule); font-size: 15px; line-height: 1.5;border-bottom-color: var(--rule) !important}
  d-article .ack-entity{color: var(--ink) !important; font-weight: 650;}
  d-article .ack-list a{color: var(--ink) !important; font-weight: 650; text-decoration: underline; text-decoration-color: var(--green); text-decoration-thickness: 2px; text-underline-offset: 4px;}
  d-article .ack-role{color: var(--muted) !important;}
  @media (max-width: 620px){d-article .credits{padding: 24px 18px;}
  d-article .ack-list li{grid-template-columns: minmax(0,1fr); gap: 3px;}
  d-article .credits-name:not(:last-child)::after{margin: 0 2px 0 8px;}}
  html body d-article .ladder tr.agent-head > th{padding: 16px 0 4px; border-top: 1.5px solid #9aa49d; border-bottom: 0; text-align: left; font-size: 11.5px; font-weight: 700; letter-spacing: .07em; text-transform: uppercase; color: var(--quiet) !important;}
  html body d-article .ladder tr.agent-row > th,html body d-article .ladder tr.agent-row > td{border-bottom: 0; padding-top: 7px; padding-bottom: 7px;}
  html body d-article .ladder td.meter-cell{white-space: nowrap;}
  d-article .meter-cell .meter{display: inline-block; vertical-align: middle; position: relative; overflow: hidden; width: min(96px, 58%); height: 8px; margin-right: 9px; border-radius: 4px; background: #e8ece9;}
  d-article .meter-cell .meter i{position: absolute; left: 0; top: 0; bottom: 0; width: calc(var(--v) * 100%); border-radius: 4px; background: linear-gradient(90deg, #6e9ff3, #2a59c4);}
  d-article .meter-cell .meter.is-gen i{background: linear-gradient(90deg, #f8bb75, #e4702f);}
  d-article .meter-cell .meter-val{vertical-align: middle; font-weight: 650; font-variant-numeric: tabular-nums;}
  @media (max-width: 640px){d-article .meter-cell .meter{display: block; width: 100%; max-width: 80px; margin: 2px 0 5px;}}
  html body d-article #capability-cost tbody.h3-row > tr:first-child > *{border-top: 1px solid #8f9a91;}
  d-article #capability-cost figcaption{margin-top: 10px;}
  html body d-article #capability-cost tbody.h3-row > tr > *{background: #fcf2eb;}
  html body d-article #capability-cost tbody.h3-row > tr:first-child > *{border-top: 2px solid #e4702f;}
  html body d-article #capability-cost tbody.h3-row th[scope="rowgroup"]{color: #b04a17 !important;}
  html body d-article #capability-cost tbody.h3-row th[scope="rowgroup"]::before{content: ""; display: inline-block; width: 10px; height: 10px;
    margin-right: 6px; border-radius: 2px; vertical-align: -1px; background: linear-gradient(135deg,#e4702f,#f8bb75);}
  d-article .work-showcase .work-card .work-name{position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden;
    clip-path: inset(50%); white-space: nowrap;}
  d-article .work-showcase .work-card::after{content: none;}
  d-article .work-showcase .work-card:focus-visible{outline: 2px solid var(--link); outline-offset: 2px;}
  d-article section figure.movie .frame,d-article section figure.movie > .set-strip{max-width: min(100%, var(--text-col));}
  d-article section figure.movie .frame[style*="--ar"]{max-width: min(100%, var(--text-col), calc(52vh * var(--ar)));
    margin-left: calc((min(100%, var(--text-col)) - min(100%, var(--text-col), calc(52vh * var(--ar)))) / 2);}
  d-article .movie .frame > .zoom-hit{position: absolute; inset: 0 0 48px 0; z-index: 1; margin: 0; padding: 0; border: 0;
    background: transparent; cursor: zoom-in;}
  d-article .movie .frame > .zoom-hit .zoom-ico{position: absolute; top: 8px; right: 8px; display: grid; place-items: center; width: 30px;
    height: 30px; border-radius: 50%; background: rgba(16, 17, 20, .62); color: #fff !important; opacity: 0; transition: opacity .15s;}
  d-article .movie .frame:hover > .zoom-hit .zoom-ico,d-article .movie .frame > .zoom-hit:focus-visible .zoom-ico{opacity: 1;}
  d-article .movie .frame > .zoom-hit:focus-visible{outline: 2px solid var(--green); outline-offset: -2px;}
  d-article .movie .frame > .panel-names:has(span:last-child){z-index: 2;}
  d-article .frame-zoom{padding: 0; border: 0; background: transparent; max-width: none; max-height: none; overflow: visible;}
  d-article .frame-zoom::backdrop{background: rgba(8, 12, 10, .88);}
  d-article .frame-zoom .frame.is-zoomed{margin: 0; max-width: none;}
  d-article .frame-zoom .frame.is-zoomed > .zoom-hit{display: none;}
  d-article .frame-zoom-close{position: fixed; top: 12px; right: 14px; z-index: 3; width: 40px; height: 40px; border: 0; border-radius: 50%;
    background: rgba(255, 255, 255, .14); color: #fff !important; font: 400 26px/40px Inter, Arial, sans-serif; cursor: pointer;}
  d-article .frame-zoom-close:hover{background: rgba(255, 255, 255, .26);}
  @media (max-width: 620px){d-article #drone-mesh-comparison .frame > .panel-names span{margin: 2px; padding: 1px 4px; font-size: 8px;
    letter-spacing: 0; white-space: nowrap;}}
  @media (max-width: 620px){d-article #cloth-comparison .frame > .panel-names span,d-article #fluid-comparison .frame > .panel-names span{margin: 2px; padding: 1px 4px; font-size: 8px; line-height: 1.25; letter-spacing: 0;}}
  d-article #story-comparison figcaption,d-article #story-guided-comparison figcaption,d-article #story-rounds-comparison figcaption{text-align: left; hyphens: manual; -webkit-hyphens: manual;}
  @media (max-width: 620px){d-article #story-comparison .frame > .panel-names span,d-article #story-guided-comparison .frame > .panel-names span,d-article #story-rounds-comparison .frame > .panel-names span{margin: 2px; padding: 1px 4px; font-size: 8px; line-height: 1.25; letter-spacing: 0;}}
  @media (max-width: 620px){d-article #geometry-model .frame > .panel-names span,d-article #classroom-comparison .frame > .panel-names span{margin: 2px; padding: 1px 4px; font-size: 8px; line-height: 1.25; letter-spacing: 0;}}
  @media (max-width: 620px){d-article #game-rebuild-comparison .frame > .panel-names span,d-article #game-rebuild-3d-comparison .frame > .panel-names span{margin: 2px; padding: 1px 4px; font-size: 8px; line-height: 1.25; letter-spacing: 0;}}
  d-article #apollo-trailer .apollo-layout{display: grid; grid-template-columns: 212px minmax(0, 1fr); gap: 16px; align-items: stretch;}
  d-article #apollo-trailer .apollo-sources{display: flex; flex-direction: column;}
  d-article #apollo-trailer .apollo-layout > .frame{align-self: start;}
  d-article #apollo-trailer .apollo-sources-head{margin: 0 0 9px; font-size: 12px; font-weight: 600; letter-spacing: .02em; color: #404d43 !important;}
  d-article #apollo-trailer .apollo-sources ol{list-style: none; margin: 0; padding: 0 0 2px; display: grid; gap: 9px; flex: 1; align-content: space-between;}
  d-article #apollo-trailer .apollo-sources li{display: grid; grid-template-columns: 74px minmax(0, 1fr); gap: 9px; align-items: center;}
  d-article #apollo-trailer .apollo-thumb{position: relative; display: block; border-radius: 4px; overflow: hidden; background: #0b0c0d;
    box-shadow: inset 0 0 0 2px var(--c);}
  d-article #apollo-trailer .apollo-thumb img{display: block; width: 100%; height: auto; aspect-ratio: 16 / 9; margin: 0;}
  d-article #apollo-trailer .apollo-thumb b{position: absolute; left: 0; top: 0; min-width: 17px; padding: 0 4px; background: var(--c);
    color: #fff !important; font-size: 11px; line-height: 17px; text-align: center; border-radius: 0 0 4px 0;}
  d-article #apollo-trailer .apollo-src-text{display: block; font-size: 12.5px; line-height: 1.3; color: #252d26 !important;}
  d-article #apollo-trailer .apollo-src-text a{color: inherit; text-decoration: none;}
  d-article #apollo-trailer .apollo-src-text a:hover,d-article #apollo-trailer .apollo-src-text a:focus-visible{text-decoration: underline;}
  d-article #apollo-trailer .apollo-src-meta{display: block; margin-top: 2px; font-size: 11.5px; color: #6b766d !important;}
  @media (max-width: 620px){d-article #apollo-trailer .apollo-layout{grid-template-columns: minmax(0, 1fr); gap: 12px;}
  d-article #apollo-trailer .apollo-sources ol{grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px 10px; align-content: start;}
  d-article #apollo-trailer .apollo-sources li{grid-template-columns: 58px minmax(0, 1fr); gap: 7px;}
  d-article #apollo-trailer .apollo-src-text{font-size: 11px;}
  d-article #apollo-trailer .apollo-src-meta{font-size: 10px;}}
  d-article #apollo-trailer .frame > .panel-names{grid-template-columns: 1052fr 1604fr;}
  @media (min-width: 621px){d-article #apollo-trailer .apollo-sources{display: none;}
  d-article #apollo-trailer .apollo-layout{display: block;}}
  d-article .placeholder-box{margin: 14px 0 18px; padding: 14px 16px; border: 1.5px dashed #b9c0ba; border-radius: 8px; color: var(--muted) !important;
    font-size: 14px; background: #fafbf9; box-sizing: border-box; max-width: var(--text-col, 100%);border-bottom-color: #b9c0ba !important}
  d-article #ballet-showcase.ballet-showcase{grid-template-columns: minmax(0, 1fr);}
  @media (max-width: 620px){d-article #priors-dynamics .frame > .panel-names span{margin: 2px; padding: 1px 4px; font-size: 8px;
    letter-spacing: 0; white-space: nowrap;}}
  @media (max-width: 620px){d-article #apollo-h3 .frame > .panel-names span{margin: 2px; padding: 1px 4px; font-size: 8px; line-height: 1.25;
    letter-spacing: 0;}}
  d-article .future-poll{display: block; margin: 1.1em 0 2em; padding: 16px 18px; background: var(--wash); border-left: 3px solid var(--link);
    font-size: clamp(16px,1.2vw,18px); max-width: 74ch; box-sizing: border-box;}
  d-article .future-poll > span{display: block; margin-bottom: 10px;}
  d-article #outlook .outlook-body{grid-template-columns: minmax(0,1fr) minmax(0,1.12fr); align-items: center;}
  d-article #outlook .outlook-stage{display: block; position: relative; aspect-ratio: 16 / 9; margin: 0; border-radius: 9px; overflow: hidden;
    background: #151c18; box-shadow: 0 16px 30px -18px rgba(18,28,22,.8);}
  d-article #outlook .outlook-stage .wall-tile,d-article #outlook .outlook-stage .wall-tile:hover{position: absolute; inset: 0; aspect-ratio: auto; border-radius: 0;
    outline: 0; box-shadow: none; cursor: default; opacity: 0; visibility: hidden; transition: opacity .45s ease, visibility 0s linear .45s;}
  d-article #outlook .outlook-stage .wall-tile.is-active{opacity: 1; visibility: visible; transition: opacity .45s ease;}
  d-article #outlook .outlook-stage .wall-tile.is-active .wall-name{left: 10px; bottom: 10px;}
  d-article #outlook .outlook-text{margin: clamp(14px,2vw,22px) 0 0; padding: clamp(14px,2vw,20px) 0 0; border-top: 1px solid #dde1d9;}
  d-article #outlook .outlook-text-head{display: flex; flex-wrap: wrap; align-items: center; gap: 6px 16px;}
  d-article #outlook .outlook-text-head #genre-name{margin: 0; font-size: clamp(18px,1.5vw,22px); line-height: 1.2; letter-spacing: -.024em;}
  d-article #outlook .outlook-text-head #genre-split{margin: 0; flex: 1 1 auto;}
  d-article #outlook .outlook-text-head .outlook-nav{margin-left: auto;}
  d-article #outlook .genre-texts{display: grid; margin: 12px 0 12px;}
  d-article #outlook .genre-text{grid-area: 1 / 1; display: grid; grid-template-columns: minmax(0,1.15fr) minmax(0,1fr); align-items: start;
    gap: 10px clamp(18px,3vw,34px); opacity: 0; visibility: hidden; transition: opacity .35s ease, visibility 0s linear .35s;}
  d-article #outlook .genre-text.is-active{opacity: 1; visibility: visible; transition: opacity .35s ease;}
  d-article #outlook .genre-text p{margin: 0; font-size: 15px; line-height: 1.58; color: #354039 !important; text-wrap: pretty;}
  d-article #outlook .genre-text .genre-stops{padding-left: clamp(12px,1.6vw,18px); border-left: 3px solid #eca06f;}
  d-article #outlook .genre-text[data-rest="filmed"] .genre-stops{border-left-color: #c4bdaf;}
  d-article #outlook .genre-stops b{color: #b04a17 !important; font-weight: 650;}
  d-article #outlook .genre-text[data-rest="filmed"] .genre-stops b{color: #5d564b !important;}
  d-article #outlook .outlook-note{flex-basis: 100%; margin: 0; font-size: 12.5px; line-height: 1.5; color: #5b635d !important; font-style: italic;}
  @container (max-width: 610px){d-article #outlook .outlook-body{grid-template-columns: minmax(0,1fr); gap: 12px;}
  d-article #outlook .genre-text{grid-template-columns: minmax(0,1fr);}
  d-article #outlook .genre-text p{font-size: 15px;}}
  @media (prefers-reduced-motion: reduce){d-article #outlook .outlook-stage .wall-tile,d-article #outlook .genre-text{transition: none;}}
  d-article #outlook #outlook-detail.outlook-text{display: block;}
  d-article #outlook .outlook-body{grid-template-columns: minmax(0,1.08fr) minmax(0,1fr);}
  d-article #outlook .outlook-label{font-size: 27px;}
  d-article #outlook .outlook-stage .wall-name{display: none;}
  d-article #outlook .outlook-text-head{display: grid; grid-template-columns: minmax(0,1fr) auto; align-items: center; gap: 2px 14px;}
  d-article #outlook .outlook-text-head #genre-name{grid-column: 1; grid-row: 1;}
  d-article #outlook .outlook-text-head #genre-split{grid-column: 1; grid-row: 2;}
  d-article #outlook .outlook-text-head .outlook-nav{grid-column: 2; grid-row: 1 / span 2; margin: 0;}
  @container (max-width: 610px){d-article #outlook .outlook-body{grid-template-columns: minmax(0,1fr); gap: 12px;}}
  @media (max-width: 620px){d-article #edit-recovery .frame > .panel-names span{margin: 2px; padding: 1px 4px; font-size: 8px; line-height: 1.25;
    letter-spacing: 0;}}
  d-article #genre-split .split-readers{display: block; color: #7a4a24 !important;}
  d-article #outlook .outlook-stage{display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px; aspect-ratio: auto; overflow: visible;
    background: none; box-shadow: none; border-radius: 0; --pop: 2.03;}
  d-article #outlook .outlook-stage .wall-tile,d-article #outlook .outlook-stage .wall-tile:hover,d-article #outlook .outlook-stage .wall-tile.is-active{position: relative; inset: auto; grid-column: auto; grid-row: auto; aspect-ratio: 16 / 9; border-radius: 6px; opacity: 1; visibility: visible;
    cursor: zoom-in; z-index: 0; outline: 2px solid transparent; outline-offset: -2px; box-shadow: 0 6px 14px -10px rgba(18,28,22,.55);
    transition: transform .38s cubic-bezier(.22,1,.36,1), box-shadow .38s ease, outline-color .3s ease;}
  d-article #outlook .outlook-stage .wall-tile.is-active{outline-color: #2a59c4;}
  d-article #outlook .outlook-stage .wall-tile:nth-child(1){transform-origin: 0 0;}
  d-article #outlook .outlook-stage .wall-tile:nth-child(2){transform-origin: 100% 0;}
  d-article #outlook .outlook-stage .wall-tile:nth-child(3),d-article #outlook .outlook-stage .wall-tile:nth-child(5){transform-origin: 0 50%;}
  d-article #outlook .outlook-stage .wall-tile:nth-child(4),d-article #outlook .outlook-stage .wall-tile:nth-child(6){transform-origin: 100% 50%;}
  d-article #outlook .outlook-stage .wall-tile:nth-child(7){transform-origin: 0 100%;}
  d-article #outlook .outlook-stage .wall-tile:nth-child(8){transform-origin: 100% 100%;}
  d-article #outlook .outlook-stage .wall-tile.is-leaving{z-index: 2;}
  d-article #outlook .outlook-stage .wall-tile.is-hot{z-index: 3; transform: scale(var(--pop)); box-shadow: 0 10px 22px -12px rgba(18,28,22,.7);}
  d-article #outlook .outlook-stage .wall-tile .wall-name,d-article #outlook .outlook-stage .wall-tile.is-active .wall-name{display: block; left: 5px; bottom: 5px;
    padding: 2px 7px; font-size: 10.5px; background: rgba(16,17,20,.62); transform-origin: 0 100%; transition: transform .38s cubic-bezier(.22,1,.36,1);}
  d-article #outlook .outlook-stage .wall-tile.is-active .wall-name{background: rgba(42,89,196,.92);}
  d-article #outlook .outlook-stage .wall-tile.is-hot .wall-name{transform: scale(calc(1.15 / var(--pop)));}
  @media (prefers-reduced-motion: reduce){d-article #outlook .outlook-stage .wall-tile,d-article #outlook .outlook-stage .wall-tile .wall-name{transition: none;}}
  @container (max-width: 610px){d-article #outlook .outlook-stage .wall-tile .wall-name,d-article #outlook .outlook-stage .wall-tile.is-active .wall-name{font-size: 9.5px; padding: 2px 6px; white-space: nowrap;}}
  /* ---- static replacements for the interactive pieces of the original page ---- */
  d-article img, d-article video { max-width: 100%; display: block; }
  d-article figure { margin: 24px 0 28px; }
  d-article .anchor-alias { display: block; position: relative; top: -72px; visibility: hidden; height: 0; }
  d-article h4 { margin-top: 1.6em; }
  d-article .film-prompt blockquote p { margin: 0 0 .5em; }
  /* media sets: every panel is shown, each with its own label */
  d-article .media-set > .set-radio { position: absolute; width: 1px; height: 1px; margin: 0; opacity: 0; pointer-events: none; }
  d-article .media-set > .set-panel { display: none; }
  d-article .media-set > .set-radio:nth-of-type(1):checked ~ .set-panel:nth-of-type(2),
  d-article .media-set > .set-radio:nth-of-type(2):checked ~ .set-panel:nth-of-type(3),
  d-article .media-set > .set-radio:nth-of-type(3):checked ~ .set-panel:nth-of-type(4),
  d-article .media-set > .set-radio:nth-of-type(4):checked ~ .set-panel:nth-of-type(5),
  d-article .media-set > .set-radio:nth-of-type(5):checked ~ .set-panel:nth-of-type(6) { display: block; }
  d-article .media-set .set-thumb { margin: 0; }
  d-article .media-set > .set-radio:focus-visible ~ .set-strip { outline: 2px solid #739736; outline-offset: 3px; border-radius: 8px; }
  d-article .set-label { margin: 0 0 10px; font-size: 15px; line-height: 1.4; color: #29362b; }
  d-article .set-label b { font-weight: 700; }
  d-article .set-label .sub { color: #5b665e; margin-left: .35em; }
  d-article .set-label .sub::before { content: "· "; }
  /* gallery: tiles link to the full film; caption under each tile */
  d-article .work-card { text-decoration: none; color: #fff; border-bottom: 0; }
  d-article .work-card:hover .work-name { text-decoration: underline; }
  d-article .work-caption { display: block; margin-top: 6px; font-size: 12.5px; line-height: 1.45; color: #4c5650; }
  /* face gallery: pictures are plain images */
  d-article span.zoom-picture { display: block; cursor: default; padding: 0; border: 0; background: none; }
  /* open questions: a static grid */
  d-article table.oq-static { width: 100%; border-collapse: collapse; margin: 12px 0 8px; font-size: 14.5px; }
  d-article table.oq-static th, d-article table.oq-static td { padding: 9px 10px; border-bottom: 1px solid #dde3dd; text-align: left;border-bottom-color: #dde3dd !important}
  d-article table.oq-static thead th { font-size: 13px; color: #4c5650; font-weight: 650; }
  d-article table.oq-static .llm { color: #1f4aa8; font-weight: 650; }
  d-article table.oq-static .diffusion { color: #b04a17; font-weight: 650; }
  /* appendix tables */
  d-article .appx.table-wrap { overflow-x: auto; margin: 12px 0 18px; }
  d-article .appx.table-wrap table { font-size: 13.5px; border-collapse: collapse; width: 100%; }
  d-article .appx.table-wrap th, d-article .appx.table-wrap td { padding: 7px 9px; border-bottom: 1px solid #e1e6e1; vertical-align: top; text-align: left;border-bottom-color: #e1e6e1 !important}
  /* dark theme: the post body stays on the light palette its figures were designed for */
  html[data-theme="dark"] d-article {
    --global-text-color: #161b18; --global-text-color-light: #4c5650; --global-bg-color: #ffffff;
    --global-divider-color: rgba(0, 0, 0, .12); --global-card-bg-color: #ffffff; --global-code-bg-color: #f3f6f2;
    background: #ffffff; color: #161b18;
  }
  /* headings inside sections: sentence case, not Distill's small caps */
  d-article h4 { text-transform: none; font-size: 18px; line-height: 1.3; font-weight: 650; letter-spacing: -.01em; color: #29362b; }
  /* appendix tables: wrap text, give each column room */
  d-article .appx table { table-layout: auto; min-width: 760px; }
  d-article .appx th, d-article .appx td { white-space: normal !important; font-size: 13px; line-height: 1.45; }
  d-article .appx td:first-child, d-article .appx th:first-child { min-width: 9em; }
  /* al-folio colours every span/strong/div with the theme text colour: restore white labels on films */
  d-article .work-card, d-article .work-card .work-name { color: #fff; }
  d-article .frame .panel-names span, d-article .set-name, d-article .wall-name { color: #fff; }
  /* restore colour inheritance inside the post (al-folio sets a colour on every span/div/li/strong/em) */
  d-article :is(span, strong, em, b, i, div, li, dt, dd, small, label, summary, td, th) { color: inherit; }
  /* figures as wide as the text, not Distill's wider page column (user 12-07: "表格线也是的和text width对齐") */
  d-article > .l-page { width: 100%; max-width: var(--text-col); margin-left: 0; margin-right: auto; }
  /* ================= layout and type, matched to the blog ================= */
  /* relative to the page (<baseurl>/blog/<name>/), so it works under the PR preview's baseurl too */
  @font-face { font-family: Inter; src: url("../../assets/html/2027-04-30-can-llms-replace-video-diffusion/fonts/inter-latin.woff2") format("woff2"); font-weight: 400 800; font-style: normal; font-display: swap; }
  html d-title, html d-article, html d-appendix { font-family: Inter, "Helvetica Neue", Arial, sans-serif; }
  /* the blog sets text at weight 400 (al-folio uses 300, which also makes <b> come out at 400) */
  html d-article, html d-appendix { font-weight: 400; }
  /* one reading column (the blog's text width) for title, text, figures, tables and references */
  @media (min-width: 1000px) {
    html :is(d-title, d-byline, d-article, d-appendix, d-footnote-list, d-citation-list) {
      grid-template-columns: [screen-start] 1fr [page-start kicker-start middle-start text-start] minmax(0, var(--text-col)) [text-end page-end middle-end kicker-end gutter-start] 1fr [gutter-end screen-end];
      grid-column-gap: 32px;
    }
    html d-appendix > *, html d-appendix h3, html d-citation-list > *, html d-footnote-list > * { grid-column: text !important; }
  }
  /* contents: a compact block at the top of the article, in the reading column */
  html d-article d-contents {
    grid-column: text !important; grid-row: auto !important; justify-self: stretch !important; width: 100% !important;
    display: block !important; margin: 0 0 40px !important; padding: 15px 0 12px !important;
    border: 0 !important; border-top: 2px solid #222d24 !important; border-bottom: 1px solid #d7ded8 !important;
  }
  /* (grid placement of the groups is generated by convert.py from the TOC) */
  html d-article d-contents nav { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); column-gap: 28px; align-items: start; }
  html d-article d-contents nav > h3 { grid-column: 1 / -1; margin: 0 0 12px; font-size: 12px; font-weight: 750; letter-spacing: .09em; text-transform: uppercase; }
  html d-article d-contents nav > div { margin: 0; padding: 0 0 4px; font-size: 14.5px; font-weight: 680; line-height: 1.35; }
  html d-article d-contents nav > div a { color: #1f2a22 !important; }
  html d-article d-contents nav > ul { margin: 0; padding: 0; list-style: none; }
  html d-article d-contents nav > ul li { margin: 0; font-size: 13px; line-height: 1.65; }
  html d-article d-contents nav > ul a { color: #556058 !important; }
  html d-article d-contents nav a { text-decoration: none; }
  html d-article d-contents nav a:hover { text-decoration: underline; }
  /* chapters: rule above each part, the blog's heading sizes */
  html d-article > h2 {
    font-size: clamp(29px, 2.55vw, 40px); line-height: 1.13; letter-spacing: -.035em; font-weight: 700;
    margin: clamp(38px, 4.2vw, 64px) 0 19px; padding: clamp(34px, 4.1vw, 58px) 0 0;
    border-top: 1px solid #d7ded8; border-bottom: 0;
  }
  html d-article > h2:first-of-type { margin-top: 0; padding-top: 0; border-top: 0; }
  html d-article > h3, html d-article .compute-takeaway > h3 { font-size: clamp(21px, 1.65vw, 26px); line-height: 1.25; letter-spacing: -.03em; font-weight: 680; margin: 30px 0 10px; }
  html d-article > h4 { font-size: clamp(17px, 1.25vw, 20px); line-height: 1.3; letter-spacing: -.02em; font-weight: 660; margin: 22px 0 8px; text-transform: none; }
  html d-article > h3 + h4 { margin-top: 4px; }
  html d-article > p, html d-article > ul > li, html d-article > ol > li {
    font-size: clamp(16px, 1.2vw, 18px); line-height: 1.72; letter-spacing: -.011em;
  }
  html d-article > p { max-width: 74ch; margin: 0 0 15px; text-align: justify; text-justify: inter-word; hyphens: auto; -webkit-hyphens: auto; }
  html d-article > ul, html d-article > ol { max-width: 74ch; font-size: clamp(16px, 1.2vw, 18px); }
  /* collapsible notes: the blog's ruled rows, not the template's tinted box */
  html d-article details { background: transparent; border-radius: 0; padding: 0; overflow: visible; }
  html d-article details > summary { color: #161b18 !important; }
  /* tables in the appendix: numbers stay on one line */
  html d-article .appx th, html d-article .appx td { overflow-wrap: normal !important; word-break: normal; }
  /* links in the blog's green */
  html d-article a { color: #3d6209 !important; text-underline-offset: .2em; text-decoration-thickness: 1px; }
  html d-article .compute-takeaway > h3 { margin-top: 0; }
  /* tables and links: the blog's own rules, without Distill's cell padding, borders and link underlines */
  html d-article table { border-bottom: 0; margin-bottom: 0; }
  html d-article a, html d-article a:hover { border-bottom: 0; }
  html body d-article table:not(.table) :is(th, td) { border-top: 0; }   /* beats al-folio's table:not(.table) th */
  /* closing poll, shown as text (no voting without script) */
  html d-article .future-poll > span { display: block; margin-bottom: 10px; color: #161b18; font-size: 15px; font-weight: 650; }
  html d-article .future-poll .poll-options { display: flex; flex-direction: column; align-items: stretch; gap: 8px; }
  html d-article .future-poll .poll-options label { display: flex; align-items: flex-start; gap: 7px; margin: 0; padding: 8px 14px; border: 1px solid #c6d0c7; border-radius: 12px; background: #fff; color: #161b18; font-size: 14px; line-height: 1.45; cursor: pointer;border-bottom-color: #c6d0c7 !important}
  html d-article .future-poll .poll-options label:hover, html d-article .future-poll .poll-options label:has(:checked) { border-color: #3d6209; background: #f3f7eb;border-bottom-color: #3d6209 !important}
  html d-article .future-poll .poll-options label:has(:focus-visible) { outline: 2px solid #3d6209; outline-offset: 2px; }
  html d-article .future-poll .poll-options input { flex: none; margin: 4px 0 0; accent-color: #3d6209; }
  html d-article .future-poll .poll-options b { font-weight: 700; }
  /* the blog draws the wedges with script and a gap between them; the static paths get a white edge */
  html d-article #outlook .outlook-band path:not(.band-focus) { stroke: #fff; stroke-width: 2.5px; }
  /* table cells take the table's size, as in the blog (al-folio sets 1rem, Distill 15px on every cell) */
  d-article table:not(.table) :is(th, td) { font-size: inherit; }
  /* no single word left on the description's last line */
  html d-title p { text-wrap: pretty; }
  /* creator's perspective: the blog's layout (wheel | chosen clip, text below), switched by hidden radios (no script) */
  html d-article #outlook .genre-radio { position: absolute; width: 1px; height: 1px; margin: 0; opacity: 0; pointer-events: none; }
  html d-article #outlook .outlook-wheel-box { position: relative; }
  html d-article #outlook .wheel-hot { position: absolute; inset: 0; cursor: pointer; -webkit-tap-highlight-color: transparent; }
  html d-article #outlook .wheel-hot.is-name { inset: auto; }
  html d-article #outlook .outlook-genre .outlook-band { opacity: .74; }
  html d-article #outlook .outlook-text-head { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 2px 14px; }
  html d-article #outlook .genre-heads { display: grid; }
  html d-article #outlook .genre-head { grid-area: 1 / 1; opacity: 0; visibility: hidden; transition: opacity .35s ease, visibility 0s linear .35s; }
  html d-article #outlook .genre-name { margin: 0; font-size: clamp(18px, 1.5vw, 22px); line-height: 1.2; letter-spacing: -.024em; font-weight: 680; color: #161b18 !important; }
  html d-article #outlook .outlook-split { margin: 2px 0 0; }
  html d-article #outlook .outlook-split .split-main { color: #1b4aa8 !important; }
  html d-article #outlook .outlook-split .share-part { display: inline; white-space: nowrap; }
  html d-article #outlook .outlook-nav { grid-column: 2; grid-row: 1; display: flex; gap: 7px; }
  html d-article #outlook .genre-step { display: none; place-items: center; width: 38px; height: 38px; padding: 0 0 2px; border: 1px solid #c6cfc8; border-radius: 50%;
    background: #fff; color: #344538 !important; font-size: 20px; line-height: 1; cursor: pointer; user-select: none;
    transition: border-color .25s, color .25s, transform .2s cubic-bezier(.22,1,.36,1), box-shadow .25s;border-bottom-color: #c6cfc8 !important}
  html d-article #outlook .genre-step:hover { border-color: #2a5bc0; color: #1b4aa8 !important; box-shadow: 0 4px 12px -6px rgba(31,79,176,.45); transform: translateY(-1px);border-bottom-color: #2a5bc0 !important}
  html d-article #outlook .genre-step:active { transform: scale(.94); }
  html d-article #outlook .genre-text p { margin: 0; }
  html d-article #outlook:has(.wheel-hot[for="genre-0"]:hover) .outlook-genre[data-index="0"] .outlook-band { transform: translate(calc(var(--sector-x) * .45), calc(var(--sector-y) * .45)); opacity: 1; }
  html d-article #outlook:has(.wheel-hot[for="genre-0"]:hover) .outlook-genre[data-index="0"] .outlook-label { fill: #2a5bc0; }
  html d-article #outlook:has(.wheel-hot[for="genre-1"]:hover) .outlook-genre[data-index="1"] .outlook-band { transform: translate(calc(var(--sector-x) * .45), calc(var(--sector-y) * .45)); opacity: 1; }
  html d-article #outlook:has(.wheel-hot[for="genre-1"]:hover) .outlook-genre[data-index="1"] .outlook-label { fill: #2a5bc0; }
  html d-article #outlook:has(.wheel-hot[for="genre-2"]:hover) .outlook-genre[data-index="2"] .outlook-band { transform: translate(calc(var(--sector-x) * .45), calc(var(--sector-y) * .45)); opacity: 1; }
  html d-article #outlook:has(.wheel-hot[for="genre-2"]:hover) .outlook-genre[data-index="2"] .outlook-label { fill: #2a5bc0; }
  html d-article #outlook:has(.wheel-hot[for="genre-3"]:hover) .outlook-genre[data-index="3"] .outlook-band { transform: translate(calc(var(--sector-x) * .45), calc(var(--sector-y) * .45)); opacity: 1; }
  html d-article #outlook:has(.wheel-hot[for="genre-3"]:hover) .outlook-genre[data-index="3"] .outlook-label { fill: #2a5bc0; }
  html d-article #outlook:has(.wheel-hot[for="genre-4"]:hover) .outlook-genre[data-index="4"] .outlook-band { transform: translate(calc(var(--sector-x) * .45), calc(var(--sector-y) * .45)); opacity: 1; }
  html d-article #outlook:has(.wheel-hot[for="genre-4"]:hover) .outlook-genre[data-index="4"] .outlook-label { fill: #2a5bc0; }
  html d-article #outlook:has(.wheel-hot[for="genre-5"]:hover) .outlook-genre[data-index="5"] .outlook-band { transform: translate(calc(var(--sector-x) * .45), calc(var(--sector-y) * .45)); opacity: 1; }
  html d-article #outlook:has(.wheel-hot[for="genre-5"]:hover) .outlook-genre[data-index="5"] .outlook-label { fill: #2a5bc0; }
  html d-article #outlook:has(.wheel-hot[for="genre-6"]:hover) .outlook-genre[data-index="6"] .outlook-band { transform: translate(calc(var(--sector-x) * .45), calc(var(--sector-y) * .45)); opacity: 1; }
  html d-article #outlook:has(.wheel-hot[for="genre-6"]:hover) .outlook-genre[data-index="6"] .outlook-label { fill: #2a5bc0; }
  html d-article #outlook:has(.wheel-hot[for="genre-7"]:hover) .outlook-genre[data-index="7"] .outlook-band { transform: translate(calc(var(--sector-x) * .45), calc(var(--sector-y) * .45)); opacity: 1; }
  html d-article #outlook:has(.wheel-hot[for="genre-7"]:hover) .outlook-genre[data-index="7"] .outlook-label { fill: #2a5bc0; }
  html d-article #outlook:has(#genre-0:checked) .outlook-genre[data-index="0"] .outlook-band { transform: translate(var(--sector-x), var(--sector-y)); filter: url(#oc-lift); opacity: 1; }
  html d-article #outlook:has(#genre-0:checked) .outlook-genre[data-index="0"] .outlook-label { fill: #1b4aa8; }
  html d-article #outlook:has(#genre-0:focus-visible) .outlook-genre[data-index="0"] .band-focus { opacity: 1; }
  html d-article #outlook:has(#genre-0:checked) :is(.genre-text, .genre-head)[data-index="0"] { opacity: 1; visibility: visible; transition: opacity .4s ease; }
  html d-article #outlook:has(#genre-0:checked) .genre-step[data-index="0"] { display: grid; }
  html d-article #outlook:has(#genre-1:checked) .outlook-genre[data-index="1"] .outlook-band { transform: translate(var(--sector-x), var(--sector-y)); filter: url(#oc-lift); opacity: 1; }
  html d-article #outlook:has(#genre-1:checked) .outlook-genre[data-index="1"] .outlook-label { fill: #1b4aa8; }
  html d-article #outlook:has(#genre-1:focus-visible) .outlook-genre[data-index="1"] .band-focus { opacity: 1; }
  html d-article #outlook:has(#genre-1:checked) :is(.genre-text, .genre-head)[data-index="1"] { opacity: 1; visibility: visible; transition: opacity .4s ease; }
  html d-article #outlook:has(#genre-1:checked) .genre-step[data-index="1"] { display: grid; }
  html d-article #outlook:has(#genre-2:checked) .outlook-genre[data-index="2"] .outlook-band { transform: translate(var(--sector-x), var(--sector-y)); filter: url(#oc-lift); opacity: 1; }
  html d-article #outlook:has(#genre-2:checked) .outlook-genre[data-index="2"] .outlook-label { fill: #1b4aa8; }
  html d-article #outlook:has(#genre-2:focus-visible) .outlook-genre[data-index="2"] .band-focus { opacity: 1; }
  html d-article #outlook:has(#genre-2:checked) :is(.genre-text, .genre-head)[data-index="2"] { opacity: 1; visibility: visible; transition: opacity .4s ease; }
  html d-article #outlook:has(#genre-2:checked) .genre-step[data-index="2"] { display: grid; }
  html d-article #outlook:has(#genre-3:checked) .outlook-genre[data-index="3"] .outlook-band { transform: translate(var(--sector-x), var(--sector-y)); filter: url(#oc-lift); opacity: 1; }
  html d-article #outlook:has(#genre-3:checked) .outlook-genre[data-index="3"] .outlook-label { fill: #1b4aa8; }
  html d-article #outlook:has(#genre-3:focus-visible) .outlook-genre[data-index="3"] .band-focus { opacity: 1; }
  html d-article #outlook:has(#genre-3:checked) :is(.genre-text, .genre-head)[data-index="3"] { opacity: 1; visibility: visible; transition: opacity .4s ease; }
  html d-article #outlook:has(#genre-3:checked) .genre-step[data-index="3"] { display: grid; }
  html d-article #outlook:has(#genre-4:checked) .outlook-genre[data-index="4"] .outlook-band { transform: translate(var(--sector-x), var(--sector-y)); filter: url(#oc-lift); opacity: 1; }
  html d-article #outlook:has(#genre-4:checked) .outlook-genre[data-index="4"] .outlook-label { fill: #1b4aa8; }
  html d-article #outlook:has(#genre-4:focus-visible) .outlook-genre[data-index="4"] .band-focus { opacity: 1; }
  html d-article #outlook:has(#genre-4:checked) :is(.genre-text, .genre-head)[data-index="4"] { opacity: 1; visibility: visible; transition: opacity .4s ease; }
  html d-article #outlook:has(#genre-4:checked) .genre-step[data-index="4"] { display: grid; }
  html d-article #outlook:has(#genre-5:checked) .outlook-genre[data-index="5"] .outlook-band { transform: translate(var(--sector-x), var(--sector-y)); filter: url(#oc-lift); opacity: 1; }
  html d-article #outlook:has(#genre-5:checked) .outlook-genre[data-index="5"] .outlook-label { fill: #1b4aa8; }
  html d-article #outlook:has(#genre-5:focus-visible) .outlook-genre[data-index="5"] .band-focus { opacity: 1; }
  html d-article #outlook:has(#genre-5:checked) :is(.genre-text, .genre-head)[data-index="5"] { opacity: 1; visibility: visible; transition: opacity .4s ease; }
  html d-article #outlook:has(#genre-5:checked) .genre-step[data-index="5"] { display: grid; }
  html d-article #outlook:has(#genre-6:checked) .outlook-genre[data-index="6"] .outlook-band { transform: translate(var(--sector-x), var(--sector-y)); filter: url(#oc-lift); opacity: 1; }
  html d-article #outlook:has(#genre-6:checked) .outlook-genre[data-index="6"] .outlook-label { fill: #1b4aa8; }
  html d-article #outlook:has(#genre-6:focus-visible) .outlook-genre[data-index="6"] .band-focus { opacity: 1; }
  html d-article #outlook:has(#genre-6:checked) :is(.genre-text, .genre-head)[data-index="6"] { opacity: 1; visibility: visible; transition: opacity .4s ease; }
  html d-article #outlook:has(#genre-6:checked) .genre-step[data-index="6"] { display: grid; }
  html d-article #outlook:has(#genre-7:checked) .outlook-genre[data-index="7"] .outlook-band { transform: translate(var(--sector-x), var(--sector-y)); filter: url(#oc-lift); opacity: 1; }
  html d-article #outlook:has(#genre-7:checked) .outlook-genre[data-index="7"] .outlook-label { fill: #1b4aa8; }
  html d-article #outlook:has(#genre-7:focus-visible) .outlook-genre[data-index="7"] .band-focus { opacity: 1; }
  html d-article #outlook:has(#genre-7:checked) :is(.genre-text, .genre-head)[data-index="7"] { opacity: 1; visibility: visible; transition: opacity .4s ease; }
  html d-article #outlook:has(#genre-7:checked) .genre-step[data-index="7"] { display: grid; }
  @media (prefers-reduced-motion: reduce) { html d-article #outlook .genre-head { transition: none; } }
  /* opening projection room (recorded from the blog's showreel): first in the article, above Contents */
  html d-article > figure.opening-room { order: -1; margin: 0 0 30px; }
  html d-article > figure.opening-room video { display: block; width: 100%; height: auto; aspect-ratio: 1254 / 836; background: #151c18; }
  /* References: the blog's own section (topic groups, a note under each entry) stands in for Distill's plain list of
     the same entries; the hidden .cite-order citation keeps the in-text numbers equal to the blog's (convert.py) */
  html d-article > .cite-order { display: none !important; }
  html d-citation-list { display: none !important; }
  /* creator's perspective, all eight clips beside the wheel (blog outlook-grid-user.py) without script: the chosen genre's clip keeps
     the blue outline; the clip under the pointer, or whose wedge or name is under it, grows over its neighbours (the blog's .is-hot);
     a shrinking clip stays on top until it is back in place (the blog's .is-leaving, here a delayed z-index) */
  html d-article #outlook .outlook-stage .wall-tile { transition: transform .38s cubic-bezier(.22,1,.36,1), box-shadow .38s ease, outline-color .3s ease, z-index 0s linear .38s; }
  html d-article #outlook:has(#genre-0:checked) .outlook-stage .wall-tile[data-index="0"] { outline-color: #2a59c4; }
  html d-article #outlook:has(#genre-0:checked) .outlook-stage .wall-tile[data-index="0"] .wall-name { background: rgba(42,89,196,.92); }
  html d-article #outlook:has(#genre-1:checked) .outlook-stage .wall-tile[data-index="1"] { outline-color: #2a59c4; }
  html d-article #outlook:has(#genre-1:checked) .outlook-stage .wall-tile[data-index="1"] .wall-name { background: rgba(42,89,196,.92); }
  html d-article #outlook:has(#genre-2:checked) .outlook-stage .wall-tile[data-index="2"] { outline-color: #2a59c4; }
  html d-article #outlook:has(#genre-2:checked) .outlook-stage .wall-tile[data-index="2"] .wall-name { background: rgba(42,89,196,.92); }
  html d-article #outlook:has(#genre-3:checked) .outlook-stage .wall-tile[data-index="3"] { outline-color: #2a59c4; }
  html d-article #outlook:has(#genre-3:checked) .outlook-stage .wall-tile[data-index="3"] .wall-name { background: rgba(42,89,196,.92); }
  html d-article #outlook:has(#genre-4:checked) .outlook-stage .wall-tile[data-index="4"] { outline-color: #2a59c4; }
  html d-article #outlook:has(#genre-4:checked) .outlook-stage .wall-tile[data-index="4"] .wall-name { background: rgba(42,89,196,.92); }
  html d-article #outlook:has(#genre-5:checked) .outlook-stage .wall-tile[data-index="5"] { outline-color: #2a59c4; }
  html d-article #outlook:has(#genre-5:checked) .outlook-stage .wall-tile[data-index="5"] .wall-name { background: rgba(42,89,196,.92); }
  html d-article #outlook:has(#genre-6:checked) .outlook-stage .wall-tile[data-index="6"] { outline-color: #2a59c4; }
  html d-article #outlook:has(#genre-6:checked) .outlook-stage .wall-tile[data-index="6"] .wall-name { background: rgba(42,89,196,.92); }
  html d-article #outlook:has(#genre-7:checked) .outlook-stage .wall-tile[data-index="7"] { outline-color: #2a59c4; }
  html d-article #outlook:has(#genre-7:checked) .outlook-stage .wall-tile[data-index="7"] .wall-name { background: rgba(42,89,196,.92); }
  html d-article #outlook .outlook-stage .wall-tile:hover,
  html d-article #outlook:has(.wheel-hot[for="genre-0"]:hover) .outlook-stage .wall-tile[data-index="0"],
  html d-article #outlook:has(.wheel-hot[for="genre-1"]:hover) .outlook-stage .wall-tile[data-index="1"],
  html d-article #outlook:has(.wheel-hot[for="genre-2"]:hover) .outlook-stage .wall-tile[data-index="2"],
  html d-article #outlook:has(.wheel-hot[for="genre-3"]:hover) .outlook-stage .wall-tile[data-index="3"],
  html d-article #outlook:has(.wheel-hot[for="genre-4"]:hover) .outlook-stage .wall-tile[data-index="4"],
  html d-article #outlook:has(.wheel-hot[for="genre-5"]:hover) .outlook-stage .wall-tile[data-index="5"],
  html d-article #outlook:has(.wheel-hot[for="genre-6"]:hover) .outlook-stage .wall-tile[data-index="6"],
  html d-article #outlook:has(.wheel-hot[for="genre-7"]:hover) .outlook-stage .wall-tile[data-index="7"] {
    z-index: 3; transform: scale(var(--pop)); box-shadow: 0 10px 22px -12px rgba(18,28,22,.7);
    transition: transform .38s cubic-bezier(.22,1,.36,1), box-shadow .38s ease, outline-color .3s ease, z-index 0s; }
  html d-article #outlook .outlook-stage .wall-tile:hover .wall-name,
  html d-article #outlook:has(.wheel-hot[for="genre-0"]:hover) .outlook-stage .wall-tile[data-index="0"] .wall-name,
  html d-article #outlook:has(.wheel-hot[for="genre-1"]:hover) .outlook-stage .wall-tile[data-index="1"] .wall-name,
  html d-article #outlook:has(.wheel-hot[for="genre-2"]:hover) .outlook-stage .wall-tile[data-index="2"] .wall-name,
  html d-article #outlook:has(.wheel-hot[for="genre-3"]:hover) .outlook-stage .wall-tile[data-index="3"] .wall-name,
  html d-article #outlook:has(.wheel-hot[for="genre-4"]:hover) .outlook-stage .wall-tile[data-index="4"] .wall-name,
  html d-article #outlook:has(.wheel-hot[for="genre-5"]:hover) .outlook-stage .wall-tile[data-index="5"] .wall-name,
  html d-article #outlook:has(.wheel-hot[for="genre-6"]:hover) .outlook-stage .wall-tile[data-index="6"] .wall-name,
  html d-article #outlook:has(.wheel-hot[for="genre-7"]:hover) .outlook-stage .wall-tile[data-index="7"] .wall-name { transform: scale(calc(1.15 / var(--pop))); }
  @media (prefers-reduced-motion: reduce) { html d-article #outlook .outlook-stage .wall-tile { transition: none; } }
  /* Every film exactly as wide as the text, at any window size or zoom (user 12-07: "可以放大缩小都保持和text一样宽吗
     … 统一一下"). The width is the blog's own --text-col, whose rules are scoped to `.story` and `section` and so do not
     survive the flattening into d-article; the blog's extra cap on a tall film (52vh, which centres it and makes it
     narrower than the text as the window shortens) is deliberately not kept, so a film never changes width on its own
     and the thumbnail strip above it always matches. */
  html { --text-col: calc(46.68 * clamp(16px, 1.2vw, 18px)); }   /* the blog's text width */
  html d-article figure.movie .frame,
  html d-article figure.movie .frame[style*="--ar"],
  html d-article figure.movie > .set-strip,
  html d-article > figure.opening-room video,
  html d-article figure.movie .expression-pair { max-width: min(100%, var(--text-col)); margin-left: 0; margin-right: auto; }
  html d-article d-contents nav > div:nth-of-type(1) { grid-column: 1; grid-row: 2; margin-top: 0; }
  html d-article d-contents nav > div:nth-of-type(2) { grid-column: 2; grid-row: 2; margin-top: 0; }
  html d-article d-contents nav > div:nth-of-type(2) + ul { grid-column: 2; grid-row: 3; }
  html d-article d-contents nav > div:nth-of-type(3) { grid-column: 3; grid-row: 2; margin-top: 0; }
  html d-article d-contents nav > div:nth-of-type(3) + ul { grid-column: 3; grid-row: 3; }
  html d-article d-contents nav > div:nth-of-type(4) { grid-column: 4; grid-row: 2; margin-top: 0; }
  html d-article d-contents nav > div:nth-of-type(4) + ul { grid-column: 4; grid-row: 3; }
  html d-article d-contents nav > div:nth-of-type(5) { grid-column: 1; grid-row: 4; margin-top: 16px; }
  html d-article d-contents nav > div:nth-of-type(6) { grid-column: 2; grid-row: 4; margin-top: 16px; }
  html d-article d-contents nav > div:nth-of-type(6) + ul { grid-column: 2; grid-row: 5; }
  html d-article d-contents nav > div:nth-of-type(7) { grid-column: 3; grid-row: 4; margin-top: 16px; }
  @media (max-width: 700px) {
  html d-article d-contents nav { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  html d-article d-contents nav > div:nth-of-type(1) { grid-column: 1; grid-row: 2; margin-top: 0; }
  html d-article d-contents nav > div:nth-of-type(2) { grid-column: 2; grid-row: 2; margin-top: 0; }
  html d-article d-contents nav > div:nth-of-type(2) + ul { grid-column: 2; grid-row: 3; }
  html d-article d-contents nav > div:nth-of-type(3) { grid-column: 1; grid-row: 4; margin-top: 16px; }
  html d-article d-contents nav > div:nth-of-type(3) + ul { grid-column: 1; grid-row: 5; }
  html d-article d-contents nav > div:nth-of-type(4) { grid-column: 2; grid-row: 4; margin-top: 16px; }
  html d-article d-contents nav > div:nth-of-type(4) + ul { grid-column: 2; grid-row: 5; }
  html d-article d-contents nav > div:nth-of-type(5) { grid-column: 1; grid-row: 6; margin-top: 16px; }
  html d-article d-contents nav > div:nth-of-type(6) { grid-column: 2; grid-row: 6; margin-top: 16px; }
  html d-article d-contents nav > div:nth-of-type(6) + ul { grid-column: 2; grid-row: 7; }
  html d-article d-contents nav > div:nth-of-type(7) { grid-column: 1; grid-row: 8; margin-top: 16px; }
  }
---

<div aria-hidden="true" class="cite-order mathjax_ignore"><d-cite key="hu2024scenecraft,huang2024blenderalchemy,kulits2024re,chen2025code2video,lian2023llm,lian2024llm,lin2023videodirectorgpt,goel2024iterative,esser2023structure,huang2019learning,zhang2024gaussianimage,li2020learning,liu2023zero,wu2025qwen,videoworldsimulators2024,team2026frontiervideo,kerbl20233d,tang2024lgm,ren2024l4gm,sturm2012benchmark,wang2025vggt,liu2023openillumination,nvidia2025cosmostransfer1conditionalworldgeneration,lu2026streamrender"></d-cite></div>

<figure aria-label="Film gallery" class="opening-room l-page mathjax_ignore" id="opening-room"><video aria-label="Seen from behind, Niu Lai lounges in a green recliner and watches films on the wall. The projector beside him bears the orange Claude mark." autoplay="" height="836" loop="" muted="" playsinline="" poster="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/projection-room.jpg' | relative_url }}" preload="auto" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/projection-room.mp4' | relative_url }}" width="1254"></video></figure>

<a class="anchor-alias mathjax_ignore" id="work"></a>

<h2 class="mathjax_ignore" id="start-with-fable-5-2">Start with Fable 5.2</h2>

<p class="mathjax_ignore">With each new LLM release, interest in what language models can create beyond text and traditional coding tasks continues to grow, particularly in video generation. From games and virtual worlds to films and digital art, creators are exploring what can be generated through code.</p>

<p class="mathjax_ignore">Here, we present our explorations with Fable 5.2 and what we learned along the way. What stands out is not only the range of content <span class="keep-words">Fable 5.2</span> can create, but also the visual quality it can achieve through code and renderers like Blender.</p>

<div class="work-showcase l-page mathjax_ignore" id="task-films">
<div class="work-grid" id="work-grid">
<div aria-labelledby="work-games" class="work-group" data-category="Games" role="group">
<h3 class="work-heading" id="work-games">Games</h3>
<div class="work-tiles">
<a class="work-card" href="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/first-light.mp4' | relative_url }}" rel="noopener" target="_blank" title="The player crosses a boardwalk toward the lighthouse in this coastal first-person shooter.">
<video autoplay="" class="work-preview" loop="" muted="" playsinline="" poster="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/first-light-grid.jpg' | relative_url }}" preload="metadata" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/first-light-grid.mp4' | relative_url }}"></video>
<strong class="work-name">First Light</strong>
</a>
<a class="work-card" href="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/training-yard.mp4' | relative_url }}" rel="noopener" target="_blank" title="An armoured knight walks, runs, turns, climbs six stone steps and walks down a slope in a castle training yard. His planted feet slide at most 0.0005 cm.">
<video autoplay="" class="work-preview" loop="" muted="" playsinline="" poster="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/training-yard-grid.jpg' | relative_url }}" preload="metadata" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/training-yard-grid.mp4' | relative_url }}"></video>
<strong class="work-name">Training Yard</strong>
</a>
<a class="work-card" href="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/catapult.mp4' | relative_url }}" rel="noopener" target="_blank" title="A catapult throws a stone ball into a tower of twenty wooden blocks. One physics simulation plays from three cameras, and every view ends on the same step.">
<video autoplay="" class="work-preview" loop="" muted="" playsinline="" poster="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/catapult-grid.jpg' | relative_url }}" preload="metadata" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/catapult-grid.mp4' | relative_url }}"></video>
<strong class="work-name">Catapult</strong>
</a>
</div>
</div>
<div aria-labelledby="work-open-worlds" class="work-group" data-category="Open worlds" role="group">
<h3 class="work-heading" id="work-open-worlds">Open worlds</h3>
<div class="work-tiles">
<a class="work-card" href="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/paris.mp4' | relative_url }}" rel="noopener" target="_blank" title="A walk through Paris’s Île de la Cité, built from OpenStreetMap data with changing weather.">
<video autoplay="" class="work-preview" loop="" muted="" playsinline="" poster="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/paris-grid.jpg' | relative_url }}" preload="metadata" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/paris-grid.mp4' | relative_url }}"></video>
<strong class="work-name">Île de la Cité</strong>
</a>
<a class="work-card" href="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/porto-dorato.mp4' | relative_url }}" rel="noopener" target="_blank" title="A drive through Porto Dorato, a seaside town players can explore on foot or by car.">
<video autoplay="" class="work-preview" loop="" muted="" playsinline="" poster="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/porto-dorato-grid.jpg' | relative_url }}" preload="metadata" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/porto-dorato-grid.mp4' | relative_url }}"></video>
<strong class="work-name">Porto Dorato</strong>
</a>
<a class="work-card" href="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/marina-bay.mp4' | relative_url }}" rel="noopener" target="_blank" title="Two views from our walkable Singapore waterfront show Marina Bay Sands and the Merlion after dark.">
<video autoplay="" class="work-preview" loop="" muted="" playsinline="" poster="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/marina-bay-grid.jpg' | relative_url }}" preload="metadata" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/marina-bay-grid.mp4' | relative_url }}"></video>
<strong class="work-name">Marina Bay at Night</strong>
</a>
</div>
</div>
<div aria-labelledby="work-films" class="work-group" data-category="Films" role="group">
<h3 class="work-heading" id="work-films">Films</h3>
<div class="work-tiles">
<a class="work-card" href="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/coffee.mp4' | relative_url }}" rel="noopener" target="_blank" title="Two pirate ships sail inside a coffee cup. Fable’s camera cuts overhead to reveal the saucer.">
<video autoplay="" class="work-preview" loop="" muted="" playsinline="" poster="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/coffee-grid.jpg' | relative_url }}" preload="metadata" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/coffee-grid.mp4' | relative_url }}"></video>
<strong class="work-name">Pirates in a Cup</strong>
</a>
<a class="work-card" href="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/jurassic.mp4' | relative_url }}" rel="noopener" target="_blank" title="Five shots follow dinosaurs at dawn in a Blender scene.">
<video autoplay="" class="work-preview" loop="" muted="" playsinline="" poster="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/jurassic-grid.jpg' | relative_url }}" preload="metadata" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/jurassic-grid.mp4' | relative_url }}"></video>
<strong class="work-name">Jurassic Dawn</strong>
</a>
<a class="work-card" href="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/veyron.mp4' | relative_url }}" rel="noopener" target="_blank" title="A nine-shot studio commercial reveals the Veyron’s grille, headlamps, cockpit, and finally the car in motion.">
<video autoplay="" class="work-preview" loop="" muted="" playsinline="" poster="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/veyron-grid.jpg' | relative_url }}" preload="metadata" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/veyron-grid.mp4' | relative_url }}"></video>
<strong class="work-name">Veyron</strong>
</a>
</div>
</div>
<div aria-labelledby="work-oil-painting" class="work-group" data-category="Oil painting" role="group">
<h3 class="work-heading" id="work-oil-painting">Oil painting</h3>
<div class="work-tiles">
<a class="work-card" href="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/pomegranate.mp4' | relative_url }}" rel="noopener" target="_blank" title="The brush engine builds the fruit, its seeds, and the cast shadow in layers of oil paint.">
<video autoplay="" class="work-preview" loop="" muted="" playsinline="" poster="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/pomegranate-grid.jpg' | relative_url }}" preload="metadata" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/pomegranate-grid.mp4' | relative_url }}"></video>
<strong class="work-name">Pomegranate</strong>
</a>
<a class="work-card" href="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/oil-portrait.mp4' | relative_url }}" rel="noopener" target="_blank" title="Brushstrokes build a portrait from a reference photo, starting with broad shapes and refining the face.">
<video autoplay="" class="work-preview" loop="" muted="" playsinline="" poster="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/oil-portrait-grid.jpg' | relative_url }}" preload="metadata" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/oil-portrait-grid.mp4' | relative_url }}"></video>
<strong class="work-name">Portrait</strong>
</a>
<a class="work-card" href="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/mending-nets.mp4' | relative_url }}" rel="noopener" target="_blank" title="The brush engine picks out a fisherman’s fingers and the strands of his net.">
<video autoplay="" class="work-preview" loop="" muted="" playsinline="" poster="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/mending-nets-grid.jpg' | relative_url }}" preload="metadata" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/mending-nets-grid.mp4' | relative_url }}"></video>
<strong class="work-name">Mending a Fishing Net</strong>
</a>
</div>
</div>
<div aria-labelledby="work-animation" class="work-group" data-category="Animation" role="group">
<h3 class="work-heading" id="work-animation">Animation</h3>
<div class="work-tiles">
<a class="work-card" href="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/train.mp4' | relative_url }}" rel="noopener" target="_blank" title="A steam locomotive crosses a bridge and unfolds into a robot in this anime short by @0kncn.">
<video autoplay="" class="work-preview" loop="" muted="" playsinline="" poster="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/train-grid.jpg' | relative_url }}" preload="metadata" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/train-grid.mp4' | relative_url }}"></video>
<strong class="work-name">Locomotive No. 9</strong>
</a>
<a class="work-card" href="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/bird.mp4' | relative_url }}" rel="noopener" target="_blank" title="Kevin Ngo’s bird guards an egg in a pencil-style animation drawn with JavaScript.">
<video autoplay="" class="work-preview" loop="" muted="" playsinline="" poster="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/bird-grid.jpg' | relative_url }}" preload="metadata" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/bird-grid.mp4' | relative_url }}"></video>
<strong class="work-name">Watch the Egg</strong>
</a>
<a class="work-card" href="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/pelican.mp4' | relative_url }}" rel="noopener" target="_blank" title="ChetasLua drew this pelican in a red scarf and a passing cyclist in Canvas 2D.">
<video autoplay="" class="work-preview" loop="" muted="" playsinline="" poster="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/pelican-grid.jpg' | relative_url }}" preload="metadata" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/pelican-grid.mp4' | relative_url }}"></video>
<strong class="work-name">The Last Good Pelican</strong>
</a>
</div>
</div>
<div aria-labelledby="work-simulation" class="work-group" data-category="Simulation" role="group">
<h3 class="work-heading" id="work-simulation">Simulation</h3>
<div class="work-tiles">
<a class="work-card" href="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/ta-da.mp4' | relative_url }}" rel="noopener" target="_blank" title="Marbles, 149 dominoes, a toy car, a candle burning through a string, and a water-bucket lever set each other off in a 32-second shot simulated in Blender.">
<video autoplay="" class="work-preview" loop="" muted="" playsinline="" poster="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/ta-da-grid.jpg' | relative_url }}" preload="metadata" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/ta-da-grid.mp4' | relative_url }}"></video>
<strong class="work-name">TA-DA!</strong>
</a>
<a class="work-card" href="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/dew-web.mp4' | relative_url }}" rel="noopener" target="_blank" title="At sunrise, a macro camera pushes in on a spider web hung with about 16,300 dewdrops, each showing the meadow and sky behind it.">
<video autoplay="" class="work-preview" loop="" muted="" playsinline="" poster="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/dew-web-grid.jpg' | relative_url }}" preload="metadata" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/dew-web-grid.mp4' | relative_url }}"></video>
<strong class="work-name">Dew Web</strong>
</a>
<a class="work-card" href="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/newtons-cradle.mp4' | relative_url }}" rel="noopener" target="_blank" title="Fable rebuilt a real slow-motion clip of a five-ball Newton’s cradle in code. Six numbers fitted to the first four seconds predict all eight collisions in the next four.">
<video autoplay="" class="work-preview" loop="" muted="" playsinline="" poster="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/newtons-cradle-grid.jpg' | relative_url }}" preload="metadata" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/newtons-cradle-grid.mp4' | relative_url }}"></video>
<strong class="work-name">Newton’s Cradle</strong>
</a>
</div>
</div>
</div>
</div>

<a class="anchor-alias mathjax_ignore" id="video-experiments"></a>

<p class="mathjax_ignore">These results raise a broader question: as LLMs continue to expand their capabilities, <b>could they eventually take on video generation tasks currently dominated by diffusion models?</b> We explore this question from two perspectives, based on the visual information available to the model:</p>

<ul class="experiment-questions mathjax_ignore">
<li><a href="#reconstruction">Reconstruction</a>: How well can an LLM recover appearance, geometry, and motion through code?</li>
<li><a href="#generation">Generation</a>: How far can code alone take us, and where do diffusion models become necessary?</li>
</ul>

<h2 class="mathjax_ignore" id="reconstruction">Reconstruction</h2>

<p class="mathjax_ignore" id="video-to-video">Given an input video, how well can Fable 5.2 reconstruct its content through code, and how can this support further video generation? We explore four aspects of reconstruction: what can be recovered beyond pixels, how parameterization enables control, the trade-off between fidelity and editability, and the limits of reconstruction. Unlike benchmarks such as <span class="nobr">FrontierVideo,<d-cite key="team2026frontiervideo"></d-cite></span> which evaluate an agent’s final output, we run multiple rounds of refinement to explore the limits of Fable’s capabilities.</p>

<a class="anchor-alias mathjax_ignore" id="more-than-pixels"></a>

<h3 class="mathjax_ignore" id="layered-structure">1. Layered Structure</h3>

<p class="mathjax_ignore">Rather than merely reproducing pixel values, Fable can recover the layered structure behind a video. These reconstructed components serve as reusable building blocks for generating new videos, giving explicit control over scenes, cameras, motion, editing, and interaction.</p>

<h4 class="mathjax_ignore" id="scene-reconstruction">Geometry, camera and materials</h4>

<figure aria-label="Rooms rebuilt as objects, a camera solved for a CG film, and three objects’ materials under new lights" class="movie media-set l-page mathjax_ignore" id="geometry-set">
<input aria-label="Geometry" checked="" class="set-radio" id="geometry-set-0" name="geometry-set" type="radio"/><input aria-label="Camera" class="set-radio" id="geometry-set-1" name="geometry-set" type="radio"/><input aria-label="Materials" class="set-radio" id="geometry-set-2" name="geometry-set" type="radio"/><div class="set-strip" style="--n:3">
<label class="set-thumb" for="geometry-set-0"><span class="tile" style="--cols:3;--rows:2;--col:1;--row:0"><img alt="" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/geometry-model.jpg' | relative_url }}"/></span><span class="set-name"><b>Geometry</b> <span class="sub">desk and barbershop</span></span></label>
<label class="set-thumb" for="geometry-set-1"><span class="tile" style="--cols:3;--rows:1;--col:1;--row:0"><img alt="" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/scene-classroom.jpg' | relative_url }}"/></span><span class="set-name"><b>Camera</b> <span class="sub">CG film</span></span></label>
<label class="set-thumb" for="geometry-set-2"><span class="tile" style="--cols:1;--rows:1;--col:0;--row:0"><img alt="" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/relight-thumb.jpg' | relative_url }}"/></span><span class="set-name"><b>Materials</b> <span class="sub">objects, different lights</span></span></label>
</div>
<div class="set-panel" id="geometry-model">
<div class="frame" style="--ar:2.6667;--cols:3;--rows:2"><div class="panel-names"><span class="src">Reference</span><span class="code">Fable 5.2</span><span class="code">Edited · a new camera</span></div><video aria-label="An office desk and a barbershop: each video beside the Blender program Fable wrote for the room, rendered from Fable’s camera, and the same program filmed from a new camera path: the desk at night, lit only by its lamp and screens, and the barbershop from high in the window corner, down past the barber pole to the row of chairs." autoplay="" controls="" height="540" id="geometry-model-player" loop="" muted="" playsinline="" poster="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/geometry-model.jpg' | relative_url }}" preload="metadata" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/geometry-model.mp4' | relative_url }}" width="1440"></video></div>
<p class="fig-note">Fable achieves camera and depth estimation accuracy comparable to VGGT while reconstructing an editable scene with explicit objects and materials. TUM <span class="nobr">RGB-D,<d-cite key="sturm2012benchmark"></d-cite></span> J. Sturm et al., CC BY 4.0; FrontierVideo Bench Team, CC BY 4.0.</p>
<details class="data-fold"><summary>Against VGGT: camera, depth, objects and materials</summary><div class="reveal">
<div class="habits rchart" id="geo-chart"><div aria-hidden="true" class="habit-legend"><span><i class="habit-swatch" style="--c:#4f8400"></i>Fable 5.2</span><span><i class="habit-swatch" style="--c:#ee8a45"></i>VGGT</span></div><div class="habit-grid"><div class="habit-panel"><p class="habit-metric">Camera error</p><p class="habit-def">% of the path’s span</p><div aria-label="Desk: Fable 5.2 0.7% · VGGT 0.8%" class="habit-row rc-row pair" tabindex="0"><span class="habit-name">Desk</span><span class="habit-track"><span class="habit-bar" style="--v:0.2800;--c:#4f8400"></span><span class="habit-bar" style="--v:0.3200;--c:#ee8a45"></span></span><span class="habit-val"><span>0.7%</span><span>0.8%</span></span><span aria-hidden="true" class="habit-tip">Fable 5.2 0.7% · VGGT 0.8%</span></div><div aria-label="Barbershop: Fable 5.2 2.0% · VGGT 2.0%" class="habit-row rc-row pair" tabindex="0"><span class="habit-name">Barbershop</span><span class="habit-track"><span class="habit-bar" style="--v:0.8000;--c:#4f8400"></span><span class="habit-bar" style="--v:0.8000;--c:#ee8a45"></span></span><span class="habit-val"><span>2.0%</span><span>2.0%</span></span><span aria-hidden="true" class="habit-tip">Fable 5.2 2.0% · VGGT 2.0%</span></div></div><div class="habit-panel"><p class="habit-metric">Depth error</p><p class="habit-def">% of the true distance</p><div aria-label="Desk: Fable 5.2 5.3% · VGGT 3.1%" class="habit-row rc-row pair" tabindex="0"><span class="habit-name">Desk</span><span class="habit-track"><span class="habit-bar" style="--v:0.5300;--c:#4f8400"></span><span class="habit-bar" style="--v:0.3100;--c:#ee8a45"></span></span><span class="habit-val"><span>5.3%</span><span>3.1%</span></span><span aria-hidden="true" class="habit-tip">Fable 5.2 5.3% · VGGT 3.1%</span></div><div aria-label="Barbershop: Fable 5.2 6.4% · VGGT 8.7%" class="habit-row rc-row pair" tabindex="0"><span class="habit-name">Barbershop</span><span class="habit-track"><span class="habit-bar" style="--v:0.6400;--c:#4f8400"></span><span class="habit-bar" style="--v:0.8700;--c:#ee8a45"></span></span><span class="habit-val"><span>6.4%</span><span>8.7%</span></span><span aria-hidden="true" class="habit-tip">Fable 5.2 6.4% · VGGT 8.7%</span></div></div><div class="habit-panel"><p class="habit-metric">Objects</p><p class="habit-def">Named parts; VGGT gives points only</p><div aria-label="Desk: Fable 5.2 269" class="habit-row rc-row" tabindex="0"><span class="habit-name">Desk</span><span class="habit-track"><span class="habit-bar" style="--v:0.2989;--c:#4f8400"></span></span><span class="habit-val"><span>269</span></span><span aria-hidden="true" class="habit-tip">Fable 5.2 269</span></div><div aria-label="Barbershop: Fable 5.2 804" class="habit-row rc-row" tabindex="0"><span class="habit-name">Barbershop</span><span class="habit-track"><span class="habit-bar" style="--v:0.8933;--c:#4f8400"></span></span><span class="habit-val"><span>804</span></span><span aria-hidden="true" class="habit-tip">Fable 5.2 804</span></div></div><div class="habit-panel"><p class="habit-metric">Materials</p><p class="habit-def">Distinct surface materials</p><div aria-label="Desk: Fable 5.2 86" class="habit-row rc-row" tabindex="0"><span class="habit-name">Desk</span><span class="habit-track"><span class="habit-bar" style="--v:0.7167;--c:#4f8400"></span></span><span class="habit-val"><span>86</span></span><span aria-hidden="true" class="habit-tip">Fable 5.2 86</span></div><div aria-label="Barbershop: Fable 5.2 105" class="habit-row rc-row" tabindex="0"><span class="habit-name">Barbershop</span><span class="habit-track"><span class="habit-bar" style="--v:0.8750;--c:#4f8400"></span></span><span class="habit-val"><span>105</span></span><span aria-hidden="true" class="habit-tip">Fable 5.2 105</span></div></div></div></div>
</div></details>
</div>
<div class="set-panel" id="classroom-comparison">
<div class="frame" style="--ar:5.3333;--cols:3;--rows:1"><div class="panel-names"><span class="src">Reference</span><span class="code">Fable 5.2</span><span class="code">Edited · a new camera</span></div><video aria-label="The FrontierVideo classroom chain reaction: the reference film, Fable’s rebuild with its solved camera, and the same scene filmed in one uncut crane shot that follows the marble, the dominoes, the car and the bell, in sync." autoplay="" controls="" height="450" id="classroom-player" loop="" muted="" playsinline="" poster="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/scene-classroom.jpg' | relative_url }}" preload="metadata" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/scene-classroom.mp4' | relative_url }}" width="2400"></video></div>
<p class="fig-note">Fable recovers the camera trajectory, allowing the same scene to be rendered with new camera movements. Film and assets: FrontierVideo Bench Team, CC BY 4.0.</p>
</div>
<div class="set-panel" id="relight-comparison">
<div class="frame" style="--ar:2.1931;--cols:6;--rows:3"><div class="panel-names"><span class="src">Photo A</span><span class="code">Fable A</span><span class="src">Photo B</span><span class="code">Fable B</span><span class="src">Photo C</span><span class="code">Fable C</span></div><img alt="A straw pumpkin, an owl-shaped cup and a wooden box, each photographed under the fitting light and under two new lights, each photo beside Fable’s render of the same view under the same light" height="1108" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/relight-objects.jpg' | relative_url }}" width="2430"/></div>
<p class="fig-note">Fable recovers object geometry and materials under one lighting condition, enabling relighting under new conditions, though fine reflections remain challenging. Photos: <span class="nobr">OpenIllumination,<d-cite key="liu2023openillumination"></d-cite></span> I. Liu et al., CC BY 4.0.</p>
</div>
</figure>

<p class="mathjax_ignore">Beyond visual reconstruction, Fable can recover scene geometry, camera trajectories, and <span class="nobr">materials,<d-cite key="hu2024scenecraft,kulits2024re"></d-cite></span> achieving camera estimation accuracy comparable to <span class="nobr">VGGT.<d-cite key="wang2025vggt"></d-cite></span> These components can be independently modified to generate new videos with different viewpoints, scene layouts, and lighting conditions.</p>

<h4 class="mathjax_ignore" id="game-rebuild">Games and interaction</h4>

<figure aria-label="A 2D platformer and a 3D kart racer rebuilt as games, replayed and played with new inputs" class="movie media-set l-page mathjax_ignore" id="rules-set">
<input aria-label="2D platformer" checked="" class="set-radio" id="rules-set-0" name="rules-set" type="radio"/><input aria-label="3D kart racer" class="set-radio" id="rules-set-1" name="rules-set" type="radio"/><div class="set-strip" style="--n:2">
<label class="set-thumb" for="rules-set-0"><span class="tile" style="--cols:2;--rows:1;--col:1;--row:0"><img alt="" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/game-rebuild-2d.jpg' | relative_url }}"/></span><span class="set-name"><b>2D platformer</b> <span class="sub">SuperTux</span></span></label>
<label class="set-thumb" for="rules-set-1"><span class="tile" style="--cols:2;--rows:1;--col:1;--row:0"><img alt="" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/game-rebuild-3d.jpg' | relative_url }}"/></span><span class="set-name"><b>3D kart racer</b> <span class="sub">SuperTuxKart</span></span></label>
</div>
<div class="set-panel" id="game-rebuild-comparison">
<div class="frame" style="--cols:3;--rows:1"><div class="panel-names"><span class="src">Reference</span><span class="code">Fable 5.2 rebuild</span><span class="code">Fable 5.2 · new inputs</span></div><div class="strip game-three"><video aria-label="A SuperTux play-through on the left and Fable's rebuild, driven by the inputs it inferred from the clip, on the right." autoplay="" controls="" height="500" id="game-rebuild-player" loop="" muted="" playsinline="" poster="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/game-rebuild-2d.jpg' | relative_url }}" preload="metadata" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/game-rebuild-2d.mp4' | relative_url }}" width="1600"></video><video aria-label="The rebuilt SuperTux level played with inputs the clip never shows." autoplay="" controls="" height="600" id="game-rebuild-new-player" loop="" muted="" playsinline="" poster="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/game-rebuild-2d-new.jpg' | relative_url }}" preload="metadata" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/game-rebuild-2d-new.mp4' | relative_url }}" width="960"></video></div></div>
<p class="fig-note">Fable reconstructs a playable SuperTux level from a 21-second gameplay video, recovering its visual appearance, player movements, and underlying game mechanics. SuperTux: GPL, CC BY-SA art; play-through by Jookia, CC0, via the Internet Archive.</p>
<details class="data-fold"><summary>Reconstruction accuracy</summary><div class="reveal">
<figure class="ladder" id="game-rebuild-table">
<div aria-label="Reconstruction accuracy" class="table-wrap" role="region" tabindex="0"><table class="keep-card"><thead><tr><th scope="col">Metric</th><th scope="col">Result</th></tr></thead><tbody>
<tr><th scope="row">Visual fidelity</th><td>0.79 SSIM, 0.11 LPIPS; SSIM reaches 0.89 with aligned cameras.</td></tr>
<tr><th scope="row">Player position</th><td>Typical error of 4.1 pixels (14% of character width).</td></tr>
<tr><th scope="row">Game events</th><td>63 of 64 events reproduced, typically within one frame.</td></tr>
</tbody></table></div>
</figure>
</div></details>
</div>
<div class="set-panel" id="game-rebuild-3d-comparison">
<div class="frame" style="--cols:3;--rows:1"><div class="panel-names"><span class="src">Reference</span><span class="code">Fable 5.2 rebuild</span><span class="code">Fable 5.2 · new inputs</span></div><div class="strip game-three"><video aria-label="A SuperTuxKart benchmark lap on the left and Fable's rebuild, driven by the inputs it inferred from the clip, on the right." autoplay="" controls="" height="450" id="game-rebuild-3d-player" loop="" muted="" playsinline="" poster="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/game-rebuild-3d.jpg' | relative_url }}" preload="metadata" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/game-rebuild-3d.mp4' | relative_url }}" width="1600"></video><video aria-label="The rebuilt kart track driven with inputs the clip never shows: no drifting, a banana hit, a stop and a detour off the road." autoplay="" controls="" height="540" id="game-rebuild-3d-new-player" loop="" muted="" playsinline="" poster="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/game-rebuild-3d-new.jpg' | relative_url }}" preload="metadata" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/game-rebuild-3d-new.mp4' | relative_url }}" width="960"></video></div></div>
<p class="fig-note">Fable reconstructs a playable SuperTuxKart scene from a 16-second gameplay video, recovering the camera motion, track layout, and kart dynamics. SuperTuxKart: GPL, free-licence art; recording by PantheraLeo1359531, CC BY-SA 4.0, via Wikimedia Commons; this comparison is shared under the same licence.</p>
<details class="data-fold"><summary>How closely the 3D rebuild replays the clip</summary><div class="reveal">
<figure class="ladder" id="game-rebuild-3d-table">
<div aria-label="How closely the 3D rebuild replays the clip" class="table-wrap" role="region" tabindex="0"><table class="keep-card"><thead><tr><th scope="col">Measure</th><th scope="col">Result</th></tr></thead><tbody>
<tr><th scope="row">Look</th><td>The frames look less close to the clip than in the 2D rebuild. They score 0.49 on SSIM and 0.48 on LPIPS, compared to 0.79 and 0.11 in 2D (where identical frames score 1 and 0).</td></tr>
<tr><th scope="row">Camera path</th><td>The kart drives the clip’s route, averaging about 1 m off in position over 986 m and 1.5° off in heading. The metre scale is based on the chase camera’s 1.5 m height.</td></tr>
<tr><th scope="row">Speed</th><td>The kart speeds up and slows down with the clip. The speed correlation is 0.97, where 1 means the same speed curve.</td></tr>
<tr><th scope="row">Events</th><td>All 6 nitro pickups happen within one frame of the clip, and 8 of 12 drift-spark bursts appear; across all frames, sparks are on or off as in the clip 79% of the time. Fable read nitro and item presses from the on-screen display, so their timing matches by design.</td></tr>
</tbody></table></div>
</figure>
</div></details>
</div>
</figure>

<p class="mathjax_ignore">To test whether Fable can recover the underlying rules that govern a video, we tasked it with reconstructing playable games from short recordings of <a href="{{ 'assets/html/2027-04-30-can-llms-replace-video-diffusion/games/supertux/index.html' | relative_url }}">SuperTux</a> and <a href="{{ 'assets/html/2027-04-30-can-llms-replace-video-diffusion/games/supertuxkart/index.html' | relative_url }}">SuperTuxKart</a>. Fable closely reproduces the observed movements, event timing, and game mechanics while responding to new player inputs, generating fresh gameplay sequences rather than merely replaying the reference.</p>

<h4 class="mathjax_ignore" id="graphics-editing">Recutting</h4>

<figure aria-label="The Sintel trailer, Fable’s rebuild of its edit, and a recut" class="movie l-page mathjax_ignore" id="edit-recovery">
<div class="frame" style="--ar:7.1029;--cols:3;--rows:1"><div class="panel-names"><span class="src">Reference</span><span class="code">Fable 5.2</span><span class="code">Fable 5.2 · 20-second recut</span></div><video aria-label="Three clips in sync: the 52-second Sintel trailer, Fable’s rebuild of it from the film, and Fable’s 20-second recut made by editing only the recovered timeline, which loops. The trailer and the rebuild show the same shots at the same moments: snowy mountains, the girl walking through a blizzard, the shaman, a fight in the snow, the city, dragons over the dunes, and the Sintel title card." autoplay="" controls="" height="272" id="edit-recovery-player" loop="" muted="" playsinline="" poster="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/edit-recovery.jpg' | relative_url }}" preload="metadata" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/edit-recovery.mp4' | relative_url }}" width="1932"></video></div>
<p class="fig-note">Fable reconstructs the official <em>Sintel</em> trailer and creates a new 20-second version by modifying the recovered editing timeline. <em>Sintel</em> © Blender Foundation, durian.blender.org, CC BY 3.0.</p>
</figure>

<p class="mathjax_ignore">Video reconstruction can extend beyond the visual content itself to the editing logic behind it. By recovering the editing timeline of the <em>Sintel</em> trailer with frame-level accuracy, Fable turns a finished video into an editable program that supports new creative decisions.</p>

<h4 class="mathjax_ignore" id="takeaway-pixels">Takeaway</h4>

<p class="mathjax_ignore"><b>LLMs can recover more than visual appearance from a video.</b> By reconstructing scenes, editing logic, and interaction rules as reusable programs, they enable downstream video generation with explicit control over the underlying content.</p>

<div aria-label="Score so far" class="tally mathjax_ignore" id="tally-takeaway-pixels" role="group"><dl class="tally-rows"><div class="tally-row is-code"><dt>Fable 5.2</dt><dd><span class="tally-chip is-new"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><path d="M12 2.8l8.2 4.6v9.2L12 21.2l-8.2-4.6V7.4z"></path><path d="M3.8 7.4L12 12l8.2-4.6M12 12v9.2"></path></svg><span class="tally-plus">+</span><span>Geometry</span></span><span class="tally-chip is-new"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><path d="M3 8.5a2 2 0 0 1 2-2h2.6l1.6-2.3h5.6l1.6 2.3H19a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><circle cx="12" cy="13.2" r="3.7"></circle></svg><span class="tally-plus">+</span><span>Camera</span></span><span class="tally-chip is-new"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><circle cx="12" cy="12" r="8.7"></circle><path d="M8.2 8.9a4.6 4.6 0 0 1 3.6-2.5"></path><path d="M3.5 13.6c2.6 1.7 5.6 2.5 8.5 2.5s5.9-.8 8.5-2.5"></path></svg><span class="tally-plus">+</span><span>Materials</span></span><span class="tally-chip is-new"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><rect height="11" rx="5.5" width="19" x="2.5" y="7"></rect><path d="M7.3 10.4v4.2M5.2 12.5h4.2"></path><path d="M15.6 11.3h.01M18 13.8h.01" stroke-width="2.6"></path></svg><span class="tally-plus">+</span><span>Game rules</span></span><span class="tally-chip is-new"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><circle cx="6" cy="6.8" r="2.6"></circle><circle cx="6" cy="17.2" r="2.6"></circle><path d="M8.3 8.2L20.5 18M8.3 15.8L20.5 6"></path></svg><span class="tally-plus">+</span><span>Editing</span></span></dd></div></dl></div>

<a class="anchor-alias mathjax_ignore" id="parameters-and-control"></a>

<h3 class="mathjax_ignore" id="precise-control">2. Precise Control</h3>

<figure aria-label="One film face rebuilt step by step, with time and cost" class="movie l-page mathjax_ignore" id="round-by-round">
<div class="frame" style="--ar:1.6000;--cols:2;--rows:1"><div class="panel-names"><span class="src">Reference</span><span class="code">Fable 5.2</span></div><video aria-label="Tears of Steel: a film frame of the young man beside each of Fable’s 71 renders of it in turn, from a white mask and a doll-like head in round 1 to a close likeness in rounds 2 and 3, with a counter of hours and dollars and a face-match score climbing past the same-person line in round 2" autoplay="" controls="" height="600" id="rounds-player" loop="" muted="" playsinline="" poster="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/rounds-tos-progress.jpg' | relative_url }}" preload="metadata" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/rounds-tos-progress.mp4' | relative_url }}" width="960"></video></div>
<p class="fig-note">With each round, Fable’s render comes closer to the actor’s face. <i>Tears of Steel</i> © Blender Foundation, mango.blender.org, CC BY 3.0.</p>
</figure>

<p class="mathjax_ignore">In our multi-round experiments, initial reconstructions often look unnatural but improve substantially through iterative refinement. By representing motion and appearance with adjustable parameters, Fable can progressively refine its reconstruction and gain precise control over physical dynamics, human motion, and facial expressions.</p>

<h4 class="mathjax_ignore" id="physical-dynamics">Physical dynamics</h4>

<figure aria-label="A Newton’s cradle, and cloth, waves and fire, each beside Fable’s rebuild and its edits" class="movie media-set l-page mathjax_ignore" id="physics-set">
<input aria-label="Rigid" checked="" class="set-radio" id="physics-set-0" name="physics-set" type="radio"/><input aria-label="Cloth" class="set-radio" id="physics-set-1" name="physics-set" type="radio"/><input aria-label="Fluid" class="set-radio" id="physics-set-2" name="physics-set" type="radio"/><div class="set-strip" style="--n:3">
<label class="set-thumb" for="physics-set-0"><span class="tile" style="--cols:4;--rows:1;--col:1;--row:0;--pos:center"><img alt="" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/rigid-cradle.jpg' | relative_url }}"/></span><span class="set-name"><b>Rigid</b> <span class="sub">a Newton’s cradle</span></span></label>
<label class="set-thumb" for="physics-set-1"><span class="tile" style="--cols:3;--rows:1;--col:1;--row:0;--pos:center"><img alt="" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/cloth-flag.jpg' | relative_url }}"/></span><span class="set-name"><b>Cloth</b> <span class="sub">a flag</span></span></label>
<label class="set-thumb" for="physics-set-2"><span class="tile" style="--cols:3;--rows:2;--col:1;--row:0;--pos:center"><img alt="" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/fluid-waves-fire.jpg' | relative_url }}"/></span><span class="set-name"><b>Fluid</b> <span class="sub">waves, fire</span></span></label>
</div>
<div class="set-panel" id="objects-comparison">
<div class="frame" style="--ar:5.6711;--cols:4;--rows:1"><div class="panel-names"><span class="src">Reference</span><span class="code">Fable 5.2</span><span class="code">Edited · two balls</span><span class="code">Edited · three balls</span></div><video aria-label="A five-ball Newton’s cradle in slow motion, Fable’s rebuild, and its simulation run from starts the clip never shows: two balls pulled back and released, then three." autoplay="" controls="" height="450" id="rigid-edit-player" loop="" muted="" playsinline="" poster="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/rigid-cradle.jpg' | relative_url }}" preload="metadata" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/rigid-cradle.mp4' | relative_url }}" width="2552"></video></div>
<p class="fig-note">Six numbers fitted on the first four seconds of a Newton’s cradle predict all 8 collisions of the next four. Newton’s cradle by Riccardo Ottanta, CC0, via Wikimedia Commons.</p>
</div>
<div class="set-panel" id="cloth-comparison">
<div class="frame" style="--ar:5.3333;--cols:3;--rows:1"><div class="panel-names"><span class="src">Reference</span><span class="code">Fable 5.2</span><span class="code">Edited · the wind dies, then turns</span></div><video aria-label="The video, Fable’s rebuild and an edit of a tattered Texas flag; in the edit the wind dies and returns from a new direction, so the flag streams to the other side of the pole." autoplay="" controls="" height="270" id="cloth-player" loop="" muted="" playsinline="" poster="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/cloth-flag.jpg' | relative_url }}" preload="metadata" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/cloth-flag.mp4' | relative_url }}" width="1440"></video></div>
<p class="fig-note">Fable’s flag follows the large folds and their timing, but not the frayed fly end. Flag: USDA Media, Lance Cheung, public domain, via Wikimedia Commons.</p>
</div>
<div class="set-panel" id="fluid-comparison">
<div class="frame" style="--ar:2.6667;--cols:3;--rows:2"><div class="panel-names"><span class="src">Reference</span><span class="code">Fable 5.2</span><span class="code">Edited · waves twice as high</span><span aria-hidden="true" class="blank">Reference</span><span aria-hidden="true" class="blank">Fable 5.2</span><span class="code">Edited · a draft, then out</span></div><video aria-label="Two rows, each the video, Fable’s rebuild and an edit. Top: small waves on a pebble beach, rebuilt as a fitted wave model; in the edit every wave is twice as high, and the biggest throws spray where it lands. Bottom: a tabletop fire; in the edit a draft bends the flame, then the fire burns low and goes out." autoplay="" controls="" height="540" id="fluid-player" loop="" muted="" playsinline="" poster="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/fluid-waves-fire.jpg' | relative_url }}" preload="metadata" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/fluid-waves-fire.mp4' | relative_url }}" width="1440"></video></div>
<p class="fig-note">Fable’s waves keep less white water than the video. Waves: Cristina E. Lozano, CC BY 3.0. Fire: Pittigrilli, CC BY 4.0, cropped. Via Wikimedia Commons.</p>
</div>
</figure>

<p class="mathjax_ignore">Fable can recover physical dynamics from video and use them to generate new motions. On a Newton’s cradle, it tracks individual balls and recovers collision timing with sub-frame accuracy. For cloth, water, and fire, it captures large-scale movements and timing. The reconstructed simulations allow new dynamics to be generated by adjusting wind direction, wave height, and fuel supply.</p>

<h4 class="mathjax_ignore" id="human-motion">Human motion</h4>

<figure aria-label="Human motion in code three ways: a ceiling dance rebuilt from a film, a ballet solo by three models and three wushu routines" class="movie media-set l-page mathjax_ignore" id="motion-set">
<input aria-label="Ceiling dance" checked="" class="set-radio" id="motion-set-0" name="motion-set" type="radio"/><input aria-label="Ballet" class="set-radio" id="motion-set-1" name="motion-set" type="radio"/><input aria-label="Wushu" class="set-radio" id="motion-set-2" name="motion-set" type="radio"/><div class="set-strip" style="--n:3">
<label class="set-thumb" for="motion-set-0"><span class="tile" style="--cols:3;--rows:1;--col:2;--row:0"><img alt="" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/body-dance.jpg' | relative_url }}"/></span><span class="set-name"><b>Ceiling dance</b> <span class="sub">from a film</span></span></label>
<label class="set-thumb" for="motion-set-1"><span class="tile" style="--cols:1;--rows:1;--col:0;--row:0;--pos:center 30%"><img alt="" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/ballet-solo.jpg' | relative_url }}"/></span><span class="set-name"><b>Ballet</b> <span class="sub">three models</span></span></label>
<label class="set-thumb" for="motion-set-2"><span class="tile" style="--cols:3;--rows:1;--col:0;--row:0;--pos:center"><img alt="" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/wushu-routines.jpg' | relative_url }}"/></span><span class="set-name"><b>Wushu</b> <span class="sub">three routines</span></span></label>
</div>
<div class="set-panel" id="dance-comparison">
<div class="frame" style="--ar:4.0000;--cols:3;--rows:1"><div class="panel-names"><span class="src">Reference</span><span class="code">Fable 5.2</span><span class="code">Edited · a new dance</span></div><video aria-label="Fred Astaire’s ceiling dance from Royal Wedding beside Fable’s Blender rebuild, a dressed human figure following his motion; then the same figure in a new dance: a turn, a tap break, a kick, and a walk up the wall as the room rolls." autoplay="" controls="" height="360" id="dance-player" loop="" muted="" playsinline="" poster="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/body-dance.jpg' | relative_url }}" preload="metadata" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/body-dance.mp4' | relative_url }}" width="1440"></video></div>
<p class="fig-note">Fred Astaire in <i>Royal Wedding</i> (1951), public domain in the US, via the Internet Archive.</p>
</div>
<div class="set-panel" id="ballet-panel">
<div class="ballet-showcase" id="ballet-showcase">
<figure class="movie">
<div class="frame" style="--ar:2.6667;--cols:3;--rows:1"><div class="panel-names"><span class="code">Fable 5.2</span><span class="code">Fable 5.1</span><span class="code">Opus 5.5</span></div><video aria-label="Fable 5.2, Fable 5.1 and Opus 5.5 performing the same ballet brief, with the first take above the second" autoplay="" controls="" height="576" id="ballet-models-player" loop="" muted="" playsinline="" poster="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/ballet-models.jpg' | relative_url }}" preload="metadata" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/ballet-models.mp4' | relative_url }}" width="1536"></video></div>
</figure>
</div>
<p class="fig-note">Fable 5.2 uses more adjustable parameters and more frequent checks to refine the choreography, achieving comparable motion quality with a more structured refinement process.</p>
<details class="data-fold"><summary>How the three models work: parameters, re-checks, step size, time</summary><div class="reveal">
<figure class="habits" id="ballet-habits">
<div aria-hidden="true" class="habit-legend"><span><i class="habit-swatch f52"></i>Fable 5.2</span><span><i class="habit-swatch f51"></i>Fable 5.1</span><span><i class="habit-swatch o55"></i>Opus 5.5</span></div>
<div class="habit-grid">
<div class="habit-panel"><p class="habit-metric">Numeric parameters</p><p class="habit-def">Adjustable values in the final code</p>
<div aria-label="Fable 5.2: 1,700; runs 1,246 · 2,153" class="habit-row f52" tabindex="0"><span class="habit-name">Fable 5.2</span><span class="habit-track"><span class="habit-bar" style="--v:0.7727"></span></span><span class="habit-val">1,700</span><span aria-hidden="true" class="habit-tip">Runs: 1,246 · 2,153</span></div>
<div aria-label="Fable 5.1: 1,070; runs 1,000 · 1,134" class="habit-row f51" tabindex="0"><span class="habit-name">Fable 5.1</span><span class="habit-track"><span class="habit-bar" style="--v:0.485"></span></span><span class="habit-val">1,070</span><span aria-hidden="true" class="habit-tip">Runs: 1,000 · 1,134</span></div>
<div aria-label="Opus 5.5: 1,080; runs 913 · 1,246" class="habit-row o55" tabindex="0"><span class="habit-name">Opus 5.5</span><span class="habit-track"><span class="habit-bar" style="--v:0.4909"></span></span><span class="habit-val">1,080</span><span aria-hidden="true" class="habit-tip">Runs: 913 · 1,246</span></div>
</div>
<div class="habit-panel"><p class="habit-metric">Re-checked with the same test</p><p class="habit-def">Share of code changes re-tested with a check already used</p>
<div aria-label="Fable 5.2: 8.5%; runs 9% · 8%" class="habit-row f52" tabindex="0"><span class="habit-name">Fable 5.2</span><span class="habit-track"><span class="habit-bar" style="--v:0.85"></span></span><span class="habit-val">8.5%</span><span aria-hidden="true" class="habit-tip">Runs: 9% · 8%</span></div>
<div aria-label="Fable 5.1: 1.5%; runs 3% · 0%" class="habit-row f51" tabindex="0"><span class="habit-name">Fable 5.1</span><span class="habit-track"><span class="habit-bar" style="--v:0.15"></span></span><span class="habit-val">1.5%</span><span aria-hidden="true" class="habit-tip">Runs: 3% · 0%</span></div>
<div aria-label="Opus 5.5: 1.5%; runs 2% · 1%" class="habit-row o55" tabindex="0"><span class="habit-name">Opus 5.5</span><span class="habit-track"><span class="habit-bar" style="--v:0.15"></span></span><span class="habit-val">1.5%</span><span aria-hidden="true" class="habit-tip">Runs: 2% · 1%</span></div>
</div>
<div class="habit-panel"><p class="habit-metric">Step size when tuning</p><p class="habit-def">Median change per adjustment in the first half of a run; smaller is finer</p>
<div aria-label="Fable 5.2: 17%; runs 17% · 17%" class="habit-row f52" tabindex="0"><span class="habit-name">Fable 5.2</span><span class="habit-track"><span class="habit-bar" style="--v:0.5667"></span></span><span class="habit-val">17%</span><span aria-hidden="true" class="habit-tip">Runs: 17% · 17%</span></div>
<div aria-label="Fable 5.1: 16%; runs 15% · 17%" class="habit-row f51" tabindex="0"><span class="habit-name">Fable 5.1</span><span class="habit-track"><span class="habit-bar" style="--v:0.5333"></span></span><span class="habit-val">16%</span><span aria-hidden="true" class="habit-tip">Runs: 15% · 17%</span></div>
<div aria-label="Opus 5.5: 25%; runs 29% · 20%" class="habit-row o55" tabindex="0"><span class="habit-name">Opus 5.5</span><span class="habit-track"><span class="habit-bar" style="--v:0.8167"></span></span><span class="habit-val">25%</span><span aria-hidden="true" class="habit-tip">Runs: 29% · 20%</span></div>
</div>
<div class="habit-panel"><p class="habit-metric">Time per run</p><p class="habit-def">Wall-clock hours, with the mean cost per run</p>
<div aria-label="Fable 5.2: 5.9 h · $105; runs 5.8 h, $65 · 6.0 h, $146" class="habit-row f52" tabindex="0"><span class="habit-name">Fable 5.2</span><span class="habit-track"><span class="habit-bar" style="--v:0.9077"></span></span><span class="habit-val">5.9 h · <span class="usd">$</span>105</span><span aria-hidden="true" class="habit-tip">Runs: 5.8 h, <span class="usd">$</span>65 · 6.0 h, <span class="usd">$</span>146</span></div>
<div aria-label="Fable 5.1: 4.6 h · $96; runs 3.0 h, $64 · 6.3 h, $128" class="habit-row f51" tabindex="0"><span class="habit-name">Fable 5.1</span><span class="habit-track"><span class="habit-bar" style="--v:0.7077"></span></span><span class="habit-val">4.6 h · <span class="usd">$</span>96</span><span aria-hidden="true" class="habit-tip">Runs: 3.0 h, <span class="usd">$</span>64 · 6.3 h, <span class="usd">$</span>128</span></div>
<div aria-label="Opus 5.5: 3.0 h · $36; runs 3.1 h, $35 · 2.9 h, $37" class="habit-row o55" tabindex="0"><span class="habit-name">Opus 5.5</span><span class="habit-track"><span class="habit-bar" style="--v:0.4538"></span></span><span class="habit-val">3.0 h · <span class="usd">$</span>36</span><span aria-hidden="true" class="habit-tip">Runs: 3.1 h, <span class="usd">$</span>35 · 2.9 h, <span class="usd">$</span>37</span></div>
</div>
</div>
<figcaption>Each bar is the mean of two runs on the same brief.</figcaption>
</figure>
</div></details>
</div>
<div class="set-panel" id="wushu-performance">
<div class="frame" style="--ar:3.2000;--cols:3;--rows:1"><div class="panel-names"><span class="code">Flower</span><span class="code">Windmill</span><span class="code">Morning Practice</span></div><video aria-label="Three synchronized wushu performances. From left to right, Flower, Windmill and Morning Practice." autoplay="" controls="" height="600" id="wushu-routines-player" loop="" muted="" playsinline="" poster="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/wushu-routines.jpg' | relative_url }}" preload="metadata" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/wushu-routines.mp4' | relative_url }}" width="1920"></video></div>
<p class="fig-note">Fable integrates motion capture data and reconstructs missing staff poses, enabling precise control over body movements and weapon trajectories.</p>
<details class="data-fold"><summary>How Fable generates wushu motion</summary><div class="reveal">
<figure class="ladder" id="wushu-steps">
<div aria-label="How Fable generates wushu motion" class="table-wrap" role="region" tabindex="0"><table class="keep-card"><thead><tr><th scope="col">Step</th><th scope="col">What Fable did</th></tr></thead><tbody>
<tr><th scope="row">Motion data</th><td>Combines body motion from the CMU motion capture library and video-based reconstructions of martial arts routines (KungfuAthlete). Neither source provides staff or hand motion.</td></tr>
<tr><th scope="row">Motion prediction</th><td>Trains a lightweight motion model on 21 minutes of data in about one minute on CPU to predict natural arm poses and detect unnatural movements. Combined with joint and collision constraints, this reduces peak shoulder speed from 5,399 to 913°/s and body penetrations deeper than 1 cm from 21 to 0.</td></tr>
<tr><th scope="row">Staff and hand control</th><td>Jointly models staff motion, hand grips, and finger poses, with mesh-level collision checks that maintain at least 3 cm of clearance between the staff and the head.</td></tr>
<tr><th scope="row">Reusable skill</th><td>Packages the workflow into a reusable motion skill, reducing subsequent generation time from hours to around four minutes for similar motions. The skill is also reused for jogging, boxing, and a cooking dance.</td></tr>
</tbody></table></div>
</figure>
</div></details>
</div>
</figure>

<p class="mathjax_ignore">Fable can recover human motion from video and make it editable. From a dance video, it estimates body poses and joint trajectories, refining them over multiple rounds of comparison. This explicit representation allows us to inspect poses, modify choreography, and control timing. In the ballet experiments, Fable 5.2 follows a more structured refinement process, with more adjustable parameters and frequent checks. In the wushu routines, it integrates motion capture data and reconstructs missing staff and hand movements.</p>

<h4 class="mathjax_ignore" id="facial-expressions">Facial expressions</h4>

<figure aria-label="Two film close-ups beside Fable’s 3D characters and the same characters with a new expression" class="movie l-page mathjax_ignore" id="film-expressions">
<div class="expression-pair">
<div class="expression-side">
<p class="expression-label">Key frame</p>
<div class="frame" style="--cols:2;--rows:1"><div class="panel-names"><span class="src">Reference</span><span class="code">Fable 5.2</span></div><div class="expression-grid">
<img alt="Filmed: Tears of Steel, mid-sentence" height="360" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/expr-tos-filmed.jpg' | relative_url }}" width="360"/>
<img alt="3D reconstruction: Tears of Steel, mid-sentence" height="360" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/expr-tos-character.jpg' | relative_url }}" width="360"/>
<img alt="Filmed: His Girl Friday, laughing" height="360" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/expr-hgf-filmed.jpg' | relative_url }}" width="360"/>
<img alt="3D reconstruction: His Girl Friday, laughing" height="360" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/expr-hgf-character.jpg' | relative_url }}" width="360"/>
</div></div>
</div>
<div class="expression-side">
<p class="expression-label">In motion</p>
<div class="frame" style="--ar:1.5041;--cols:3;--rows:1"><div class="panel-names"><span class="src">Reference</span><span class="code">Fable 5.2</span><span class="code">Edited</span></div><video aria-label="Close-ups from Tears of Steel and His Girl Friday in motion: the reference, Fable’s 3D characters, and the same characters with a new expression: he glances left, right and down, then gives a polite smile; she narrows her eyes, raises one brow and smirks, then rolls her eyes." autoplay="" controls="" height="484" id="film-expression-player" loop="" muted="" playsinline="" poster="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/expression-films.jpg' | relative_url }}" preload="metadata" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/expression-films.mp4' | relative_url }}" width="728"></video></div>
</div>
</div>
<p class="fig-note">Iterative refinement improves facial reconstruction and better preserves the identity of the original character. <i>Tears of Steel</i> © Blender Foundation, mango.blender.org, CC BY 3.0. <i>His Girl Friday</i> (1940), public domain.</p>
</figure>

<p class="mathjax_ignore">Fable reconstructs recognizable characters and progressively refines their facial appearance and expressions against reference <span class="nobr">frames.<d-cite key="li2020learning"></d-cite></span> The reconstructed faces can then be animated with new expressions, gaze directions, and head movements.</p>

<h4 class="mathjax_ignore" id="takeaway-parameters">Takeaway</h4>

<p class="mathjax_ignore">Through explicit modeling and iterative refinement, <b>Fable can recover and precisely control</b> physical dynamics, human motion, and facial expressions. Complex dynamics remain challenging, particularly the fine-scale motion of cloth, water, and fire.</p>

<div aria-label="Score so far" class="tally mathjax_ignore" id="tally-takeaway-parameters" role="group"><dl class="tally-rows"><div class="tally-row is-code"><dt>Fable 5.2</dt><dd><span class="tally-chip"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><path d="M12 2.8l8.2 4.6v9.2L12 21.2l-8.2-4.6V7.4z"></path><path d="M3.8 7.4L12 12l8.2-4.6M12 12v9.2"></path></svg><span>Geometry</span></span><span class="tally-chip"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><path d="M3 8.5a2 2 0 0 1 2-2h2.6l1.6-2.3h5.6l1.6 2.3H19a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><circle cx="12" cy="13.2" r="3.7"></circle></svg><span>Camera</span></span><span class="tally-chip"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><circle cx="12" cy="12" r="8.7"></circle><path d="M8.2 8.9a4.6 4.6 0 0 1 3.6-2.5"></path><path d="M3.5 13.6c2.6 1.7 5.6 2.5 8.5 2.5s5.9-.8 8.5-2.5"></path></svg><span>Materials</span></span><span class="tally-chip"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><rect height="11" rx="5.5" width="19" x="2.5" y="7"></rect><path d="M7.3 10.4v4.2M5.2 12.5h4.2"></path><path d="M15.6 11.3h.01M18 13.8h.01" stroke-width="2.6"></path></svg><span>Game rules</span></span><span class="tally-chip"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><circle cx="6" cy="6.8" r="2.6"></circle><circle cx="6" cy="17.2" r="2.6"></circle><path d="M8.3 8.2L20.5 18M8.3 15.8L20.5 6"></path></svg><span>Editing</span></span><span class="tally-chip is-new"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><path d="M3.5 3.5h17"></path><path d="M7.6 3.5v11M12 3.5v11M16.4 3.5v11"></path><circle cx="7.6" cy="16.7" r="2.2"></circle><circle cx="12" cy="16.7" r="2.2"></circle><circle cx="16.4" cy="16.7" r="2.2"></circle></svg><span class="tally-plus">+</span><span>Physics</span></span><span class="tally-chip is-new"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><circle cx="12" cy="4.4" r="2"></circle><path d="M12 7.2v6.3l-4.2 7M12 13.5l4.6 6.6M5.6 8.7l6.4 1.4 6.2-3.4"></path></svg><span class="tally-plus">+</span><span>Human motion</span></span><span class="tally-chip is-new"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><circle cx="12" cy="12" r="9"></circle><path d="M9 10.2h.01M15 10.2h.01" stroke-width="2.4"></path><path d="M8.6 14.8c1.9 1.7 4.9 1.7 6.8 0"></path></svg><span class="tally-plus">+</span><span>Expressions</span></span></dd></div></dl></div>

<p class="mathjax_ignore">Precise motion control, however, does not necessarily translate into visual realism. Even when reconstructed motions closely match the reference, details such as skin, hair, cloth folds, and surface reflections may still look noticeably different. Can a different representation improve visual fidelity?</p>

<span aria-hidden="true" class="anchor mathjax_ignore" id="paint-or-reconstruct"></span>

<h3 class="mathjax_ignore" id="fidelity-vs-editability">3. Fidelity vs. Editability</h3>

<p class="mathjax_ignore">Explicit scene modeling offers strong structural control, but it is not always the best way to capture visual appearance. Fable can also reconstruct visual content by directly fitting parameterized primitives to the reference.</p>

<h4 class="mathjax_ignore" id="pixels-and-points">Pixels and points as code</h4>

<figure aria-label="An image and a video rebuilt from brushstrokes and a 3D scene rebuilt from Gaussians, each then edited" class="movie media-set l-page mathjax_ignore" id="strokes-set">
<input aria-label="Image" checked="" class="set-radio" id="strokes-set-0" name="strokes-set" type="radio"/><input aria-label="Video" class="set-radio" id="strokes-set-1" name="strokes-set" type="radio"/><input aria-label="3D scene" class="set-radio" id="strokes-set-2" name="strokes-set" type="radio"/><div class="set-strip" style="--n:3">
<label class="set-thumb" for="strokes-set-0"><span class="tile" style="--cols:1;--rows:1;--col:0;--row:0"><img alt="" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/paint-lighthouse.jpg' | relative_url }}"/></span><span class="set-name"><b>Image</b></span></label>
<label class="set-thumb" for="strokes-set-1"><span class="tile" style="--cols:2;--rows:1;--col:1;--row:0"><img alt="" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/film-edit.jpg' | relative_url }}"/></span><span class="set-name"><b>Video</b></span></label>
<label class="set-thumb" for="strokes-set-2"><span class="tile" style="--cols:1;--rows:1;--col:0;--row:0"><img alt="" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/gs-orbit.jpg' | relative_url }}"/></span><span class="set-name"><b>3D scene</b></span></label>
</div>
<div class="set-panel" id="painted-still">
<div class="frame" style="--cols:2;--rows:1"><div class="panel-names"><span class="src">Reference</span><span class="code">Fable 5.2 · 73,569 strokes, then edited</span></div><div class="strip two">
<img alt="Bass Harbor Head Light on its granite cliff above the sea, with spruce trees and evening clouds" height="800" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/paint-lighthouse-photo.jpg' | relative_url }}" width="1200"/>
<video aria-label="Fable’s oil painting of the same view; a recolour box turns the lighthouse tower red, then a delete box takes the large cloud out of the sky." autoplay="" controls="" height="800" id="paint-edit-player" loop="" muted="" playsinline="" poster="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/paint-edit.jpg' | relative_url }}" preload="metadata" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/paint-edit.mp4' | relative_url }}" width="1200"></video>
</div></div>
<p class="fig-note">Photograph: Kent Miller, National Park Service, public domain, via Wikimedia Commons; cropped.</p>
</div>
<div class="set-panel" id="noodle-comparison">
<div class="frame" style="--ar:2.6667;--cols:2;--rows:1"><div class="panel-names"><span class="src">Reference</span><span class="code">Fable 5.2 · 12,000 strokes per frame, then edited</span></div><video aria-label="Eleven seconds of a 1952 family kitchen scene: the film on the left; on the right Fable’s painted frames, where a recolour box turns the young man’s grey vest red in the first shot and a delete box takes the empty plate off the front of the table in the third." autoplay="" controls="" height="480" id="film-edit-player" loop="" muted="" playsinline="" poster="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/film-edit.jpg' | relative_url }}" preload="metadata" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/film-edit.mp4' | relative_url }}" width="1280"></video></div>
<p class="fig-note"><i>Young Man’s Fancy</i> (1952), Prelinger Archives, public domain, via the Internet Archive.</p>
</div>
<div class="set-panel" id="gs-comparison">
<div class="frame" style="--ar:1.7778;--cols:1;--rows:1"><div class="panel-names"><span class="code">Fable 5.2 · 1.2 million Gaussians, then edited</span></div><video aria-label="The lighthouse grounds as 3D Gaussians: a recolour box turns the tower red, a delete box takes out the house beside it and lawn closes over its place, a copy of the small house next door rises on the empty lot, then one full turn around the tower." autoplay="" controls="" height="720" id="gs-player" loop="" muted="" playsinline="" poster="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/gs-orbit.jpg' | relative_url }}" preload="metadata" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/gs-orbit.mp4' | relative_url }}" width="1280"></video></div>
<p class="fig-note">Drone video of the Suurupi lower lighthouse by Sillerkiil, CC0, via Wikimedia Commons.</p>
</div>
</figure>

<p class="mathjax_ignore">Rather than modeling objects and materials explicitly, Fable can reproduce images and videos with programmable <span class="nobr">brushstrokes.<d-cite key="huang2019learning"></d-cite></span> Much like Gaussian <span class="nobr">Splatting,<d-cite key="zhang2024gaussianimage,kerbl20233d"></d-cite></span> this method fits parameterized primitives to approximate pixel-level appearance, achieving high visual fidelity while still supporting primitive-level edits such as recoloring, removing, or duplicating elements.</p>

<h4 class="mathjax_ignore" id="choosing-representation">Choosing the representation</h4>

<figure aria-label="Three edits on the lighthouse grounds, as Gaussians and as meshes" class="movie l-page mathjax_ignore" id="drone-mesh-comparison">
<div class="frame" style="--ar:2.6667;--cols:3;--rows:2"><div class="panel-names"><span class="code">Gaussians · recolour</span><span class="code">Gaussians · move</span><span class="code">Gaussians · relight</span><span class="code">Meshes · recolour</span><span class="code">Meshes · move</span><span class="code">Meshes · relight</span></div><video aria-label="The lighthouse grounds on one new camera path, six views in sync: Fable’s Gaussians above, its meshes below; left to right the tower walls painted signal red, the pink-roofed house moved toward the fence, and a low evening sun." autoplay="" controls="" height="720" id="rep-grid-player" loop="" muted="" playsinline="" poster="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/rep-grid.jpg' | relative_url }}" preload="metadata" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/rep-grid.mp4' | relative_url }}" width="1920"></video></div>
<p class="fig-note">Both representations support object recoloring, relocation, and relighting. Gaussians achieve higher visual fidelity (31.9 vs. 23.4 dB PSNR on 22 held-out frames), while meshes offer more reliable lighting control. Drone video by Sillerkiil, CC0, via Wikimedia Commons.</p>
</figure>

<figure class="ladder l-page mathjax_ignore" id="representation-table">
<div aria-label="Visual primitives against explicit scene modeling" class="table-wrap" role="region" tabindex="0"><table class="keep-card"><thead><tr><td></td><th scope="col">Visual primitives</th><th scope="col">Explicit scene modeling</th></tr></thead><tbody><tr><th scope="row">Visual fidelity</th><td>Higher</td><td>Depends on modeling accuracy</td></tr><tr><th scope="row">Editing</th><td>Primitive-level</td><td>Object- and scene-level</td></tr><tr><th scope="row">Motion control</th><td>Limited</td><td>Explicitly modeled</td></tr><tr><th scope="row">Relighting</th><td>Limited</td><td>Supported</td></tr></tbody></table></div>
</figure>

<p class="mathjax_ignore">Reconstructing the same lighthouse scene with both explicit meshes and 3D Gaussians illustrates the trade-off between visual fidelity and structural control: 3D Gaussians yield higher visual fidelity, whereas meshes permit independent edits to objects, materials, and lighting.</p>

<h4 class="mathjax_ignore" id="takeaway-fidelity">Takeaway</h4>

<p class="mathjax_ignore"><b>Code-based video generation is not tied to a single representation.</b> Depending on whether the goal is visual fidelity or structural control, LLMs can choose between direct primitive fitting and explicit scene modeling.</p>

<div aria-label="Score so far" class="tally mathjax_ignore" id="tally-takeaway-fidelity" role="group"><dl class="tally-rows"><div class="tally-row is-code"><dt>Fable 5.2</dt><dd><span class="tally-chip"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><path d="M12 2.8l8.2 4.6v9.2L12 21.2l-8.2-4.6V7.4z"></path><path d="M3.8 7.4L12 12l8.2-4.6M12 12v9.2"></path></svg><span>Geometry</span></span><span class="tally-chip"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><path d="M3 8.5a2 2 0 0 1 2-2h2.6l1.6-2.3h5.6l1.6 2.3H19a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><circle cx="12" cy="13.2" r="3.7"></circle></svg><span>Camera</span></span><span class="tally-chip"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><circle cx="12" cy="12" r="8.7"></circle><path d="M8.2 8.9a4.6 4.6 0 0 1 3.6-2.5"></path><path d="M3.5 13.6c2.6 1.7 5.6 2.5 8.5 2.5s5.9-.8 8.5-2.5"></path></svg><span>Materials</span></span><span class="tally-chip"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><rect height="11" rx="5.5" width="19" x="2.5" y="7"></rect><path d="M7.3 10.4v4.2M5.2 12.5h4.2"></path><path d="M15.6 11.3h.01M18 13.8h.01" stroke-width="2.6"></path></svg><span>Game rules</span></span><span class="tally-chip"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><circle cx="6" cy="6.8" r="2.6"></circle><circle cx="6" cy="17.2" r="2.6"></circle><path d="M8.3 8.2L20.5 18M8.3 15.8L20.5 6"></path></svg><span>Editing</span></span><span class="tally-chip"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><path d="M3.5 3.5h17"></path><path d="M7.6 3.5v11M12 3.5v11M16.4 3.5v11"></path><circle cx="7.6" cy="16.7" r="2.2"></circle><circle cx="12" cy="16.7" r="2.2"></circle><circle cx="16.4" cy="16.7" r="2.2"></circle></svg><span>Physics</span></span><span class="tally-chip"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><circle cx="12" cy="4.4" r="2"></circle><path d="M12 7.2v6.3l-4.2 7M12 13.5l4.6 6.6M5.6 8.7l6.4 1.4 6.2-3.4"></path></svg><span>Human motion</span></span><span class="tally-chip"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><circle cx="12" cy="12" r="9"></circle><path d="M9 10.2h.01M15 10.2h.01" stroke-width="2.4"></path><path d="M8.6 14.8c1.9 1.7 4.9 1.7 6.8 0"></path></svg><span>Expressions</span></span><span class="tally-chip is-new"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><g fill="currentColor" stroke="none"><ellipse cx="7" cy="7.6" rx="3.6" ry="2.2" transform="rotate(-25 7 7.6)"></ellipse><ellipse cx="16.8" cy="7.4" opacity=".7" rx="2.5" ry="1.6" transform="rotate(30 16.8 7.4)"></ellipse><ellipse cx="8.6" cy="16.6" opacity=".8" rx="2.2" ry="3.3" transform="rotate(15 8.6 16.6)"></ellipse><ellipse cx="17" cy="16" opacity=".6" rx="3.4" ry="2.4" transform="rotate(-12 17 16)"></ellipse></g></svg><span class="tally-plus">+</span><span>Pixels &amp; points</span></span></dd></div></dl></div>

<a class="anchor-alias mathjax_ignore" id="visual-priors"></a>

<h3 class="mathjax_ignore" id="limits-of-reconstruction">4. Limits of Reconstruction</h3>

<p class="mathjax_ignore">Fable still faces three challenges: fine-grained visual realism, complex dynamics, and unobserved visual information.</p>

<h4 class="mathjax_ignore" id="fine-detail">Fine-grained visual realism</h4>

<figure aria-label="Three details the rebuilds miss" class="movie l-page mathjax_ignore" id="priors-details">
<div class="frame" style="--ar:2;--cols:3;--rows:2"><div class="panel-names"><span class="src">Reference</span><span class="src">Reference</span><span class="src">Reference</span><span class="code">Fable 5.2</span><span class="code">Fable 5.2</span><span class="code">Fable 5.2</span></div><img alt="Three details, the reference above and Fable’s rebuild below. Left, His Girl Friday: the filmed face above; Fable’s head below, its skin smoother and paler and its hair one mass. Middle, The Texas flag: ragged folds in the video above, smooth ones in Fable’s simulation below. Right, The owl cup: the photo above full of glints on the glaze, Fable’s render below matte." height="720" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/priors-details.jpg' | relative_url }}" width="1440"/></div>
<p class="fig-note">Fable captures the overall shapes and dynamics but struggles to reproduce fine-grained visual details, such as skin and hair textures, cloth folds, and material reflections. <em>His Girl Friday</em> (1940), public domain. Flag: USDA Media, Lance Cheung, public domain. Cup: OpenIllumination, I. Liu et al., CC BY 4.0.</p>
</figure>

<p class="mathjax_ignore">While Fable recovers overall scene structure and appearance, fine-grained details such as skin texture, hair strands, irregular fabric edges, and complex material reflections remain difficult to reproduce.</p>

<h4 class="mathjax_ignore" id="complex-dynamics">Complex dynamics</h4>

<figure aria-label="Surf and a wushu staff form: the natural take above Fable’s, with traced lines" class="movie l-page mathjax_ignore" id="priors-dynamics">
<div class="frame" style="--ar:1.3313;--cols:2;--rows:2"><div class="panel-names"><span class="src">Reference</span><span class="src">Reference</span><span class="code">Fable 5.2</span><span class="code">Fable 5.2</span></div><video aria-label="Two clips in sync with lines traced on every frame, the natural take above and Fable’s below. Left, small waves on a pebble beach, the real clip above Fable’s rebuild: the edge of the white water is outlined; the real foam breaks into changing lace, Fable’s is an even band. Right, a staff form in a temple courtyard seen from the same camera, the reference (a video model’s take) above and Fable below, each with its skeleton and the staff with the paths of its two ends: the reference’s staff sweeps full circles around the body, Fable’s rocks through small arcs at the sides; both then hold it level and sink into a low stance, the reference’s wider." autoplay="" controls="" height="966" id="dynamics-player" loop="" muted="" playsinline="" poster="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/complex-dynamics.jpg' | relative_url }}" preload="metadata" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/complex-dynamics.mp4' | relative_url }}" width="1286"></video></div>
<p class="fig-note">The motion visualizations highlight the challenges of modeling complex fluid dynamics and coordinated human–object motion, particularly the coupled trajectories of the body and staff. Surf: Cristina E. Lozano, CC BY 3.0, via Wikimedia Commons.</p>
</figure>

<p class="mathjax_ignore">Fable can recover large-scale motion and timing but struggles with more complex dynamics. Its water simulation captures overall wave motion but misses the irregular patterns of breaking waves and foam. Similarly, its wushu motions satisfy physical and joint constraints but remain limited in naturalness and flexibility.</p>

<p class="mathjax_ignore">In both cases, iterative refinement can improve the reconstruction but remains constrained by the expressive capacity of the underlying representation.</p>

<h4 class="mathjax_ignore" id="unseen-content">Unobserved information</h4>

<figure aria-label="Two rebuilt heads turned toward the side their reference shows and toward the side it never shows" class="movie l-page mathjax_ignore" id="priors-turn">
<div class="frame" style="--ar:2.6667;--cols:4;--rows:2"><div class="panel-names"><span class="src">Reference</span><span class="code">Fable</span><span class="code">Seen side</span><span class="code">Unseen side</span><span class="src">Reference</span><span class="code">Fable</span><span class="code">Seen side</span><span class="code">Unseen side</span></div><img alt="Top, the professor from a Sora clip, Fable’s head of him from the clip’s camera, turned 30 degrees toward the side the clip shows, where it holds, and 30 degrees the other way, where the face goes flat and the glasses warp. Bottom, the same for the young man in Tears of Steel: turned toward his unseen left side, half his face is a pale, flat fill" height="720" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/priors-turns.jpg' | relative_url }}" width="1920"/></div>
<p class="fig-note">Fable preserves facial appearance when rendering from observed viewpoints but struggles to reconstruct unseen facial geometry and details. Professor: a Sora clip from OpenAI’s Sora release. <i>Tears of Steel</i> © Blender Foundation, mango.blender.org, CC BY 3.0.</p>
</figure>

<figure aria-label="A drone scene seen from the drone’s path and from the side it never flew" class="movie l-page mathjax_ignore" id="priors-scene">
<div class="frame" style="--ar:3.5556;--cols:2;--rows:1"><div class="panel-names"><span class="code">Drone’s path</span><span class="code">Unseen side</span></div><img alt="Fable’s Gaussians of the lighthouse grounds: sharp trees, houses and the red-painted tower from the drone’s path; turned toward the side the drone never flew, the trees smear into long streaks and the sky is an empty white" height="360" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/priors-scene.jpg' | relative_url }}" width="1280"/></div>
<p class="fig-note">The reconstructed Gaussians achieve high visual fidelity along the original camera path but exhibit significant artifacts when rendered from unobserved viewpoints. Drone video by Sillerkiil, CC0, via Wikimedia Commons.</p>
</figure>

<p class="mathjax_ignore">A further challenge arises when the required visual information is absent from the reference. Both explicit scene modeling and direct primitive fitting struggle to recover unseen geometry, occluded surfaces, and unobserved appearance.</p>

<p class="mathjax_ignore">Unlike specialized image and video generators, which draw on rich visual and motion priors learned from large-scale <span class="nobr">data,<d-cite key="videoworldsimulators2024"></d-cite></span> current LLMs struggle to generate such missing information through code alone.</p>

<figure class="ladder recon-map l-page mathjax_ignore" id="recon-ladder">
<div aria-label="What Fable recovers for each part of a video" class="table-wrap" role="region" tabindex="0"><table class="keep-card"><thead><tr><th scope="col">Category</th><th scope="col">Component</th><th scope="col"><span class="rm-cell"><svg aria-hidden="true" class="rm-mark" viewbox="0 0 16 16"><circle cx="8" cy="8" fill="#4f8400" r="7.5"></circle><path d="M4.6 8.3l2.2 2.2 4.6-4.7" fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"></path></svg><span>What Fable recovers</span></span></th></tr></thead><tbody><tr><th class="rm-cat" rowspan="1" scope="rowgroup">Geometry</th><td class="rm-comp"><a href="#scene-reconstruction"><span class="rm-ico"><svg aria-hidden="true" class="rm-svg" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><path d="M12 2.8l8.2 4.6v9.2L12 21.2l-8.2-4.6V7.4z"></path><path d="M3.8 7.4L12 12l8.2-4.6M12 12v9.2"></path></svg></span><span>Scene &amp; camera</span></a></td><td class="rm-ok"><span class="rm-cell"><svg aria-hidden="true" class="rm-mark" viewbox="0 0 16 16"><circle cx="8" cy="8" fill="#4f8400" r="7.5"></circle><path d="M4.6 8.3l2.2 2.2 4.6-4.7" fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"></path></svg><span>Scene structure, object layout, camera trajectories</span></span></td></tr></tbody><tbody><tr><th class="rm-cat" rowspan="5" scope="rowgroup">Motion</th><td class="rm-comp"><a href="#objects-comparison"><span class="rm-ico"><svg aria-hidden="true" class="rm-svg" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><path d="M3.5 3.5h17"></path><path d="M7.6 3.5v11M12 3.5v11M16.4 3.5v11"></path><circle cx="7.6" cy="16.7" r="2.2"></circle><circle cx="12" cy="16.7" r="2.2"></circle><circle cx="16.4" cy="16.7" r="2.2"></circle></svg></span><span>Rigid</span></a></td><td class="rm-ok"><span class="rm-cell"><svg aria-hidden="true" class="rm-mark" viewbox="0 0 16 16"><circle cx="8" cy="8" fill="#4f8400" r="7.5"></circle><path d="M4.6 8.3l2.2 2.2 4.6-4.7" fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"></path></svg><span>Object trajectories, collision timing</span></span></td></tr><tr><td class="rm-comp"><a href="#dance-comparison"><span class="rm-ico"><svg aria-hidden="true" class="rm-svg" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><circle cx="12" cy="4.4" r="2"></circle><path d="M12 7.2v6.3l-4.2 7M12 13.5l4.6 6.6M5.6 8.7l6.4 1.4 6.2-3.4"></path></svg></span><span>Articulated</span></a></td><td class="rm-ok"><span class="rm-cell"><svg aria-hidden="true" class="rm-mark" viewbox="0 0 16 16"><circle cx="8" cy="8" fill="#4f8400" r="7.5"></circle><path d="M4.6 8.3l2.2 2.2 4.6-4.7" fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"></path></svg><span>Body poses, joint trajectories</span></span></td></tr><tr><td class="rm-comp"><a href="#cloth-comparison"><span class="rm-ico"><svg aria-hidden="true" class="rm-svg" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><path d="M5 21.5V3.5"></path><path d="M5 4.6c3-2.2 5.4 2 8.2 0s4.8-1 5.8 0v8.6c-1-1-3-2-5.8 0s-5.2-2.2-8.2 0"></path></svg></span><span>Deformable</span></a></td><td class="rm-ok"><span class="rm-cell"><svg aria-hidden="true" class="rm-mark" viewbox="0 0 16 16"><circle cx="8" cy="8" fill="#4f8400" r="7.5"></circle><path d="M4.6 8.3l2.2 2.2 4.6-4.7" fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"></path></svg><span>Overall shape and deformation</span></span></td></tr><tr><td class="rm-comp"><a href="#fluid-comparison"><span class="rm-ico"><svg aria-hidden="true" class="rm-svg" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><path d="M2.5 8c2.4-2 4.4-2 6.8 0s4.4 2 6.8 0 3.6-1.6 5.4 0"></path><path d="M2.5 13c2.4-2 4.4-2 6.8 0s4.4 2 6.8 0 3.6-1.6 5.4 0"></path><path d="M2.5 18c2.4-2 4.4-2 6.8 0s4.4 2 6.8 0 3.6-1.6 5.4 0"></path></svg></span><span>Fluid</span></a></td><td class="rm-ok"><span class="rm-cell"><svg aria-hidden="true" class="rm-mark" viewbox="0 0 16 16"><circle cx="8" cy="8" fill="#4f8400" r="7.5"></circle><path d="M4.6 8.3l2.2 2.2 4.6-4.7" fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"></path></svg><span>Large-scale dynamics and timing</span></span></td></tr><tr><td class="rm-comp"><a href="#film-expressions"><span class="rm-ico"><svg aria-hidden="true" class="rm-svg" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><circle cx="12" cy="12" r="9"></circle><path d="M9 10.2h.01M15 10.2h.01" stroke-width="2.4"></path><path d="M8.6 14.8c1.9 1.7 4.9 1.7 6.8 0"></path></svg></span><span>Facial</span></a></td><td class="rm-ok"><span class="rm-cell"><svg aria-hidden="true" class="rm-mark" viewbox="0 0 16 16"><circle cx="8" cy="8" fill="#4f8400" r="7.5"></circle><path d="M4.6 8.3l2.2 2.2 4.6-4.7" fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"></path></svg><span>Identity, expressions, head motion</span></span></td></tr></tbody><tbody><tr><th class="rm-cat" rowspan="2" scope="rowgroup">Appearance</th><td class="rm-comp"><a href="#relight-comparison"><span class="rm-ico"><svg aria-hidden="true" class="rm-svg" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><circle cx="10.5" cy="13.5" r="7"></circle><path d="M7.2 11.6a3.8 3.8 0 0 1 3-2.6"></path><path d="M19.5 2.6v2.3M22 5.4l-2 .9M17 5.4l2 .9"></path></svg></span><span>Materials &amp; lighting</span></a></td><td class="rm-ok"><span class="rm-cell"><svg aria-hidden="true" class="rm-mark" viewbox="0 0 16 16"><circle cx="8" cy="8" fill="#4f8400" r="7.5"></circle><path d="M4.6 8.3l2.2 2.2 4.6-4.7" fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"></path></svg><span>Material and lighting parameters</span></span></td></tr><tr><td class="rm-comp"><a href="#pixels-and-points"><span class="rm-ico"><svg aria-hidden="true" class="rm-svg" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><g fill="currentColor" stroke="none"><ellipse cx="7" cy="7.6" rx="3.6" ry="2.2" transform="rotate(-25 7 7.6)"></ellipse><ellipse cx="16.8" cy="7.4" opacity=".7" rx="2.5" ry="1.6" transform="rotate(30 16.8 7.4)"></ellipse><ellipse cx="8.6" cy="16.6" opacity=".8" rx="2.2" ry="3.3" transform="rotate(15 8.6 16.6)"></ellipse><ellipse cx="17" cy="16" opacity=".6" rx="3.4" ry="2.4" transform="rotate(-12 17 16)"></ellipse></g></svg></span><span>Pixels &amp; points</span></a></td><td class="rm-ok"><span class="rm-cell"><svg aria-hidden="true" class="rm-mark" viewbox="0 0 16 16"><circle cx="8" cy="8" fill="#4f8400" r="7.5"></circle><path d="M4.6 8.3l2.2 2.2 4.6-4.7" fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"></path></svg><span>Visual appearance, editable primitives</span></span></td></tr></tbody><tbody><tr><th class="rm-cat" rowspan="1" scope="rowgroup">Editing</th><td class="rm-comp"><a href="#graphics-editing"><span class="rm-ico"><svg aria-hidden="true" class="rm-svg" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><circle cx="6" cy="6.8" r="2.6"></circle><circle cx="6" cy="17.2" r="2.6"></circle><path d="M8.3 8.2L20.5 18M8.3 15.8L20.5 6"></path></svg></span><span>Recutting</span></a></td><td class="rm-ok"><span class="rm-cell"><svg aria-hidden="true" class="rm-mark" viewbox="0 0 16 16"><circle cx="8" cy="8" fill="#4f8400" r="7.5"></circle><path d="M4.6 8.3l2.2 2.2 4.6-4.7" fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"></path></svg><span>Editing logic: shot order, cut points, timing</span></span></td></tr></tbody><tbody><tr><th class="rm-cat" rowspan="1" scope="rowgroup">Interaction</th><td class="rm-comp"><a href="#game-rebuild"><span class="rm-ico"><svg aria-hidden="true" class="rm-svg" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><rect height="11" rx="5.5" width="19" x="2.5" y="7"></rect><path d="M7.3 10.4v4.2M5.2 12.5h4.2"></path><path d="M15.6 11.3h.01M18 13.8h.01" stroke-width="2.6"></path></svg></span><span>Rules &amp; mechanics</span></a></td><td class="rm-ok"><span class="rm-cell"><svg aria-hidden="true" class="rm-mark" viewbox="0 0 16 16"><circle cx="8" cy="8" fill="#4f8400" r="7.5"></circle><path d="M4.6 8.3l2.2 2.2 4.6-4.7" fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"></path></svg><span>Observed rules, gameplay dynamics</span></span></td></tr></tbody></table></div>
<div class="rm-challenges"><p class="rm-chead rm-line"><svg aria-hidden="true" class="rm-mark" viewbox="0 0 16 16"><circle cx="8" cy="8" fill="#fff" r="6.6" stroke="#ee8a45" stroke-width="1.6"></circle><path d="M8 1.4a6.6 6.6 0 0 1 0 13.2z" fill="#ee8a45"></path></svg><span><b>Remaining challenges:</b> Fine-grained visual realism, complex dynamics, and information not captured in the reference.</span></p></div>
</figure>

<h4 class="mathjax_ignore" id="video-takeaway">Takeaway</h4>

<p class="mathjax_ignore">Our reconstruction experiments show that LLMs are particularly effective at understanding, modeling, and controlling the visual information they are given. With sufficient observations and a well-chosen representation, iterative refinement substantially improves the result.</p>

<div aria-label="Score after reconstruction" class="tally mathjax_ignore" id="tally-video-takeaway" role="group"><dl class="tally-rows"><div class="tally-row is-code"><dt>Fable 5.2</dt><dd><span class="tally-chip"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><path d="M12 2.8l8.2 4.6v9.2L12 21.2l-8.2-4.6V7.4z"></path><path d="M3.8 7.4L12 12l8.2-4.6M12 12v9.2"></path></svg><span>Geometry</span></span><span class="tally-chip"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><path d="M3 8.5a2 2 0 0 1 2-2h2.6l1.6-2.3h5.6l1.6 2.3H19a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><circle cx="12" cy="13.2" r="3.7"></circle></svg><span>Camera</span></span><span class="tally-chip"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><circle cx="12" cy="12" r="8.7"></circle><path d="M8.2 8.9a4.6 4.6 0 0 1 3.6-2.5"></path><path d="M3.5 13.6c2.6 1.7 5.6 2.5 8.5 2.5s5.9-.8 8.5-2.5"></path></svg><span>Materials</span></span><span class="tally-chip"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><rect height="11" rx="5.5" width="19" x="2.5" y="7"></rect><path d="M7.3 10.4v4.2M5.2 12.5h4.2"></path><path d="M15.6 11.3h.01M18 13.8h.01" stroke-width="2.6"></path></svg><span>Game rules</span></span><span class="tally-chip"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><circle cx="6" cy="6.8" r="2.6"></circle><circle cx="6" cy="17.2" r="2.6"></circle><path d="M8.3 8.2L20.5 18M8.3 15.8L20.5 6"></path></svg><span>Editing</span></span><span class="tally-chip"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><path d="M3.5 3.5h17"></path><path d="M7.6 3.5v11M12 3.5v11M16.4 3.5v11"></path><circle cx="7.6" cy="16.7" r="2.2"></circle><circle cx="12" cy="16.7" r="2.2"></circle><circle cx="16.4" cy="16.7" r="2.2"></circle></svg><span>Physics</span></span><span class="tally-chip"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><circle cx="12" cy="4.4" r="2"></circle><path d="M12 7.2v6.3l-4.2 7M12 13.5l4.6 6.6M5.6 8.7l6.4 1.4 6.2-3.4"></path></svg><span>Human motion</span></span><span class="tally-chip"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><circle cx="12" cy="12" r="9"></circle><path d="M9 10.2h.01M15 10.2h.01" stroke-width="2.4"></path><path d="M8.6 14.8c1.9 1.7 4.9 1.7 6.8 0"></path></svg><span>Expressions</span></span><span class="tally-chip"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><g fill="currentColor" stroke="none"><ellipse cx="7" cy="7.6" rx="3.6" ry="2.2" transform="rotate(-25 7 7.6)"></ellipse><ellipse cx="16.8" cy="7.4" opacity=".7" rx="2.5" ry="1.6" transform="rotate(30 16.8 7.4)"></ellipse><ellipse cx="8.6" cy="16.6" opacity=".8" rx="2.2" ry="3.3" transform="rotate(15 8.6 16.6)"></ellipse><ellipse cx="17" cy="16" opacity=".6" rx="3.4" ry="2.4" transform="rotate(-12 17 16)"></ellipse></g></svg><span>Pixels &amp; points</span></span></dd></div><div class="tally-row is-open"><dt>Limitations</dt><dd><span class="tally-chip"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><path d="M2.5 8c2.4-2 4.4-2 6.8 0s4.4 2 6.8 0 3.6-1.6 5.4 0"></path><path d="M2.5 13c2.4-2 4.4-2 6.8 0s4.4 2 6.8 0 3.6-1.6 5.4 0"></path><path d="M2.5 18c2.4-2 4.4-2 6.8 0s4.4 2 6.8 0 3.6-1.6 5.4 0"></path></svg><span>Complex dynamics</span></span><span class="tally-chip"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><path d="M11 3.2l1.9 5.3 5.3 1.9-5.3 1.9L11 17.6l-1.9-5.3-5.3-1.9 5.3-1.9z"></path><path d="M18.6 14.6v5.6M15.8 17.4h5.6"></path></svg><span>Visual realism</span></span><span class="tally-chip"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><path d="M2.6 12s3.4-6.4 9.4-6.4 9.4 6.4 9.4 6.4-3.4 6.4-9.4 6.4S2.6 12 2.6 12z"></path><circle cx="12" cy="12" r="2.9"></circle><path d="M4 3.5l16 17"></path></svg><span>Novel views</span></span></dd></div></dl></div>

<h2 class="mathjax_ignore" id="generation">Generation</h2>

<p class="mathjax_ignore">Reconstruction focuses on recovering what is already visible. Generation takes us a step further: how far can Fable 5.2 go in creating new video content through code? We compare code-based and diffusion-based generation across a range of tasks, explore their ability to generate unseen content, and investigate how the two approaches can work together.</p>

<a class="anchor-alias mathjax_ignore" id="text-to-video"></a>

<h3 class="mathjax_ignore" id="prompt-following">1. Prompt Following vs. Visual Realism</h3>

<p class="mathjax_ignore">How does code-based video generation compare with diffusion-based generation? Let’s start with a familiar example from Sora’s public release.</p>

<div class="film-prompt mathjax_ignore">
<p class="prompt-label">Prompt</p>
<blockquote id="coffee-prompt">Photorealistic closeup video of two pirate ships battling each other as they sail inside a cup of coffee.</blockquote>
</div>

<figure class="movie task-film l-page mathjax_ignore" id="coffee-comparison">
<div class="frame" style="--ar:3.5733;--cols:2;--rows:1"><div class="panel-names"><span class="gen">Sora</span><span class="code">Fable 5.2</span></div><video aria-label="Two pirate ships in a coffee cup. Sora on the left, Fable 5.2 + Blender on the right." autoplay="" controls="" height="450" id="coffee-player" loop="" muted="" playsinline="" poster="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/coffee-ships.jpg' | relative_url }}" preload="metadata" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/coffee-ships.mp4' | relative_url }}" width="1608"></video></div>
</figure>

<p class="mathjax_ignore">Sora produces more realistic water, foam, and lighting, while Fable makes the battle easier to follow through structured camera work and physical interactions. To explore these differences further, we compare the two approaches across a range of video generation tasks.</p>

<h4 class="mathjax_ignore" id="three-prompts">Prompt following</h4>

<div class="film-prompt mathjax_ignore">
<p class="prompt-label">Prompts</p>
<blockquote id="three-prompts-text"><p>Photorealistic close-up video of a paper boat drifting down a rain-filled street gutter at dusk, past fallen leaves, until it tips over the edge of a storm drain.</p><p>Photorealistic close-up video of a glass of iced tea on a sunlit café table: the ice cubes settle with a small clink, a lemon slice turns, and drops of condensation run down the glass.</p><p>Photorealistic video of a red fox trotting through fresh snow in a birch forest at dawn; it stops, listens, then pounces head-first into the snow.</p></blockquote>
</div>

<figure class="movie l-page mathjax_ignore" id="three-prompts-comparison">
<div class="frame" style="--ar:1.7692;--cols:3;--rows:3"><div class="panel-names"><span class="code">Fable 5.2</span><span class="gen">MiniMax H3 · seed A</span><span class="gen">MiniMax H3 · seed B</span></div><video aria-label="Three prompts made three ways: Fable’s film on the left, two H3 takes to the right; rows are the paper boat, the iced tea and the red fox." autoplay="" controls="" height="1092" id="three-prompts-player" loop="" muted="" playsinline="" poster="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/text-three-prompts.jpg' | relative_url }}" preload="metadata" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/text-three-prompts.mp4' | relative_url }}" width="1932"></video></div>
</figure>

<figure class="ladder l-page mathjax_ignore" id="three-prompts-table">
<div aria-label="Did each film show the event the prompt asked for?" class="table-wrap" role="region" tabindex="0"><table class="keep-card"><thead><tr><th scope="col">Prompt</th><th scope="col">Event asked for</th><th scope="col">Fable 5.2</th><th scope="col">H3 seed A</th><th scope="col">H3 seed B</th></tr></thead><tbody>
<tr><th scope="row">Paper boat</th><td>tips over the edge of a storm drain</td><td class="ok">yes</td><td class="lost">no: sits on a grate</td><td class="lost">no: sits on a grate</td></tr>
<tr><th scope="row">Iced tea</th><td>ice settles, lemon turns, drops run down</td><td class="ok">all three</td><td class="lost">barely moves</td><td class="part">drops run</td></tr>
<tr><th scope="row">Red fox</th><td>trots, stops, listens, pounces head-first</td><td class="ok">yes</td><td class="lost">leaps, lands flat</td><td class="ok">yes, nose first</td></tr>
<tr class="agent-head"><th colspan="5" scope="colgroup">Rated by agents, <span class="nobr">0–10</span></th></tr>
<tr class="agent-row"><th colspan="2" scope="row">Fidelity</th><td class="meter-cell"><span aria-hidden="true" class="meter is-code" style="--v:0.70"><i></i></span><span class="meter-val">7.0</span></td><td class="meter-cell"><span aria-hidden="true" class="meter is-gen" style="--v:0.81"><i></i></span><span class="meter-val">8.1</span></td><td class="meter-cell"><span aria-hidden="true" class="meter is-gen" style="--v:0.78"><i></i></span><span class="meter-val">7.8</span></td></tr>
<tr class="agent-row"><th colspan="2" scope="row">Consistency</th><td class="meter-cell"><span aria-hidden="true" class="meter is-code" style="--v:0.70"><i></i></span><span class="meter-val">7.0</span></td><td class="meter-cell"><span aria-hidden="true" class="meter is-gen" style="--v:0.72"><i></i></span><span class="meter-val">7.2</span></td><td class="meter-cell"><span aria-hidden="true" class="meter is-gen" style="--v:0.76"><i></i></span><span class="meter-val">7.6</span></td></tr>
</tbody></table></div>
<figcaption>Fidelity: how finished and believable it looks in its own style. Consistency: people, objects and place stay the same. Fidelity and consistency are a <span class="nobr">0–10</span> mean of blind ratings from Claude and Astra (GPT-6.2), averaged over the three prompts.</figcaption>
</figure>

<p class="mathjax_ignore">Across three more short prompts, Fable follows the requested actions more faithfully, including details that MiniMax H3 sometimes misses. MiniMax H3, however, produces more realistic appearances, especially for complex materials and natural objects.</p>

<h4 class="mathjax_ignore" id="script-to-film">From script to film</h4>

<div class="film-prompt mathjax_ignore">
<p class="prompt-label">Script, in brief</p>
<blockquote id="story-script">Six shots, 40 seconds, on an empty underground platform at night. Maya, in a yellow raincoat, makes room on the bench for Mr. Hale, an old man with a cane, and offers him an orange. He peels it in one long spiral and gives her half as the last train arrives. She boards; he stays on the bench beside the peel.</blockquote>
</div>

<figure class="movie l-page mathjax_ignore" id="story-comparison">
<div class="frame" style="--ar:5.3667;--cols:3;--rows:1"><div class="panel-names"><span class="code">Fable 5.2 · realistic</span><span class="code">Fable 5.2 · anime</span><span class="gen">MiniMax H3</span></div><video aria-label="Last Train, the same six-shot script made three ways on one timeline: Fable’s Blender film, the same scene recast by Fable with anime characters and a cel shader, and MiniMax H3’s shots from the script’s text." autoplay="" controls="" height="360" id="story-player" loop="" muted="" playsinline="" poster="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/story-script.jpg' | relative_url }}" preload="metadata" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/story-script.mp4' | relative_url }}" width="1932"></video></div>
<figcaption>Anime characters adapted by Fable from VRoid Studio sample models (pixiv, CC0).</figcaption>
</figure>

<figure class="ladder checks l-page mathjax_ignore" id="story-checks">
<div aria-label="Did each film show what the script asks for in each shot?" class="table-wrap" role="region" tabindex="0"><table class="keep-card"><thead><tr><th scope="col">Shot</th><th scope="col">The script asks for</th><th scope="col">Fable 5.2 realistic</th><th scope="col">Fable 5.2 anime</th><th scope="col">H3 script only</th></tr></thead><tbody>
<tr><th scope="row">1 · wide</th><td>Hale walks in with his cane and stops by the bench</td><td class="ok">yes</td><td class="ok">yes</td><td class="ok">yes</td></tr>
<tr><th scope="row">2 · push-in</th><td>Maya lifts her bag; he sits: “Last train’s late again.”</td><td class="ok">yes</td><td class="ok">yes</td><td class="ok">yes</td></tr>
<tr><th scope="row">3 · close-up</th><td>Maya, still seated, holds out an orange</td><td class="ok">yes</td><td class="ok">yes</td><td class="part">standing; a second old man</td></tr>
<tr><th scope="row">4 · insert</th><td>he takes it and peels one long spiral</td><td class="ok">yes</td><td class="ok">yes</td><td class="part">peels; no hand-over</td></tr>
<tr><th scope="row">5 · two-shot</th><td>headlights sweep in; he gives her half</td><td class="ok">yes</td><td class="ok">yes</td><td class="lost">keeps peeling</td></tr>
<tr><th scope="row">6 · from behind</th><td>she boards with her half and turns back; he raises his: “Go on.”</td><td class="ok">yes</td><td class="ok">yes</td><td class="part">boards; no turn back</td></tr>
<tr class="agent-head"><th colspan="5" scope="colgroup">Rated by agents, <span class="nobr">0–10</span></th></tr>
<tr class="agent-row"><th colspan="2" scope="row">Fidelity</th><td class="meter-cell"><span aria-hidden="true" class="meter is-code" style="--v:0.48"><i></i></span><span class="meter-val">4.8</span></td><td class="meter-cell"><span aria-hidden="true" class="meter is-code" style="--v:0.63"><i></i></span><span class="meter-val">6.3</span></td><td class="meter-cell"><span aria-hidden="true" class="meter is-gen" style="--v:0.83"><i></i></span><span class="meter-val">8.3</span></td></tr>
<tr class="agent-row"><th colspan="2" scope="row">Consistency</th><td class="meter-cell"><span aria-hidden="true" class="meter is-code" style="--v:0.78"><i></i></span><span class="meter-val">7.8</span></td><td class="meter-cell"><span aria-hidden="true" class="meter is-code" style="--v:0.83"><i></i></span><span class="meter-val">8.3</span></td><td class="meter-cell"><span aria-hidden="true" class="meter is-gen" style="--v:0.43"><i></i></span><span class="meter-val">4.3</span></td></tr>
</tbody></table></div>
<figcaption>Fidelity: how finished and believable it looks in its own style. Consistency: people, objects and place stay the same. We marked the shots from the frames. Fidelity and consistency are a <span class="nobr">0–10</span> mean of blind ratings from Claude and Astra (GPT-6.2) across 24 frames per film.</figcaption>
</figure>

<p class="mathjax_ignore">The gap becomes more apparent with a full script: <em>Last Train</em>, a six-shot, 45-second film with scripted character interactions, emotional expressions, camera framing, and action timing. Fable follows the storyline more closely, while MiniMax H3 produces more realistic individual shots. Despite its precise control over actions and timing, Fable still struggles with complex human–object interactions, natural body movements, and subtle facial expressions.</p>

<p class="mathjax_ignore">Switching to an anime style improves Fable’s perceived visual quality while preserving character actions, camera movements, and shot timing.</p>

<h4 class="mathjax_ignore" id="existing-media">From Existing Media to Film</h4>

<figure aria-label="An Apollo 11 trailer Fable cut from NASA footage" class="movie l-page mathjax_ignore" id="apollo-trailer">
<div class="apollo-layout"><div class="apollo-sources"><p class="apollo-sources-head">Picture sources</p><ol aria-label="The six NASA reels the trailer was cut from"><li style="--c:#338ced"><span class="apollo-thumb"><img alt="" height="108" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/apollo-src-a.jpg' | relative_url }}" width="192"/><b>A</b></span><span class="apollo-src-text"><a href="https://images.nasa.gov/details/KSC-19690716-MH-NAS01-0001-Apollo_11_Historical_Footage_and_Broll-DVC_1560">KSC B-roll, film transfer</a><span class="apollo-src-meta">40:03 reel · 18 shots</span></span></li><li style="--c:#9887ef"><span class="apollo-thumb"><img alt="" height="108" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/apollo-src-b.jpg' | relative_url }}" width="192"/><b>B</b></span><span class="apollo-src-text"><a href="https://images.nasa.gov/details/KSC-19690716-MH-NAS01-0001-Apollo_11_Mission_Control_Center_Film_Rolls1">Launch Control Center film rolls</a><span class="apollo-src-meta">17:27 reel · 7 shots</span></span></li><li style="--c:#e76624"><span class="apollo-thumb"><img alt="" height="108" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/apollo-src-c.jpg' | relative_url }}" width="192"/><b>C</b></span><span class="apollo-src-text"><a href="https://images.nasa.gov/details/KSC_69-71212-sRGB">Launch, 70 mm film transfer</a><span class="apollo-src-meta">1:24 reel · 4 shots</span></span></li><li style="--c:#00a888"><span class="apollo-thumb"><img alt="" height="108" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/apollo-src-d.jpg' | relative_url }}" width="192"/><b>D</b></span><span class="apollo-src-text"><a href="https://archive.org/details/Apollo-11_LM-landing_US-Flag-lunar-surface_LM-ascent-lunar-orbit-approach.mxf">16 mm onboard film: landing, surface, ascent</a><span class="apollo-src-meta">40:55 reel · 14 shots</span></span></li><li style="--c:#d28e05"><span class="apollo-thumb"><img alt="" height="108" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/apollo-src-e.jpg' | relative_url }}" width="192"/><b>E</b></span><span class="apollo-src-text"><a href="https://archive.org/details/Apollo-11_Onboard-Film-Mags_MAC.mxf">Onboard film magazine “MAC”</a><span class="apollo-src-meta">11:57 reel · 1 shot</span></span></li><li style="--c:#e24d8b"><span class="apollo-thumb"><img alt="" height="108" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/apollo-src-f.jpg' | relative_url }}" width="192"/><b>F</b></span><span class="apollo-src-text"><a href="https://images.nasa.gov/details/KSC-20090716-MH-NAS01-0001-Apollo_11_Restored_Moonwalk-HM_795">Restored Moonwalk TV broadcast</a><span class="apollo-src-meta">58:12 reel · 1 shot</span></span></li></ol></div><div class="frame" style="--ar:2.2432;--cols:2;--rows:1"><div class="panel-names"><span class="src">Six NASA reels</span><span class="code">Fable 5.2 · its own edit</span></div><video aria-label="Left, the six NASA reels the trailer was cut from, A to F, each playing at the point the edit takes from it and lit in its colour while the trailer shows it; right, Fable’s Apollo 11 trailer with its edit drawn out: the shot playing, the reel and range it comes from, the voice line and the title, the six reels at full length with the ranges used, a timeline of picture, titles, voices and score, and the steps of the session that made it." autoplay="" controls="" height="1184" id="apollo-trailer-player" loop="" muted="" playsinline="" poster="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/apollo11-edit-sources.jpg' | relative_url }}" preload="metadata" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/apollo11-edit-sources.mp4' | relative_url }}" width="2656"></video></div></div>
<p class="fig-note">Video and audio: NASA and the White House, public domain, via the NASA Image and Video Library and Internet Archive.</p>
</figure>

<figure aria-label="MiniMax H3 given the trailer brief as text: three seeds" class="movie l-page mathjax_ignore" id="apollo-h3">
<div class="frame" style="--ar:5.2833;--cols:3;--rows:1"><div class="panel-names"><span class="gen">MiniMax H3 · seed A</span><span class="gen">MiniMax H3 · seed B</span><span class="gen">MiniMax H3 · seed C</span></div><video aria-label="Three eight-second clips from MiniMax H3 given the trailer brief as text, side by side. Seed A: one still shot of the Moon rising over a grey lunar plain with a lander, the title Apollo 11, Moon Landing fading in. Seed B: Earth from orbit under a NASA logo with two lines of garbled text, ending on the Moon. Seed C: a white title card reading Apollo 11, Moon Landing, then a cut to the Moon on black." autoplay="" controls="" height="360" id="apollo-h3-player" loop="" muted="" playsinline="" poster="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/apollo-h3.jpg' | relative_url }}" preload="metadata" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/apollo-h3.mp4' | relative_url }}" width="1902"></video></div>
<p class="fig-note">Given the same brief as text only, MiniMax H3 generates three eight-second clips with synthetic rather than authentic archival imagery.</p>
</figure>

<p class="mathjax_ignore">Following a prompt does not always require synthesizing new pixels. For this <a href="#apollo-trailer">Apollo 11 trailer</a>, Fable retrieves nearly three hours of archival video from six sources, selects and arranges 45 shots, and synchronizes them with historical voice recordings, titles, and an original score.</p>

<p class="mathjax_ignore">Given the same brief, MiniMax H3 generates new visuals rather than using authentic archival material. This illustrates a difference in task scope rather than visual quality: LLMs can choose between generating new content and retrieving, editing, and combining existing media.</p>

<h4 class="mathjax_ignore" id="action-input">Action-driven generation</h4>

<figure aria-label="Four game tests, Fable against two MiniMax H3 takes: action following, spatial consistency, multi-view consistency and motion control" class="movie media-set l-page mathjax_ignore" id="game-set">
<input aria-label="Action Following" checked="" class="set-radio" id="game-set-0" name="game-set" type="radio"/><input aria-label="Spatial Consistency" class="set-radio" id="game-set-1" name="game-set" type="radio"/><input aria-label="Multi-view Consistency" class="set-radio" id="game-set-2" name="game-set" type="radio"/><input aria-label="Motion Control" class="set-radio" id="game-set-3" name="game-set" type="radio"/><div class="set-strip four" style="--n:4">
<label class="set-thumb" for="game-set-0"><span class="tile" style="--cols:3;--rows:1;--col:0;--row:0;--pos:center"><img alt="" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/game-action.jpg' | relative_url }}"/></span><span class="set-name"><b>Action Following</b> <span class="sub">ten timed actions</span></span></label>
<label class="set-thumb" for="game-set-1"><span class="tile" style="--cols:3;--rows:1;--col:0;--row:0;--pos:center"><img alt="" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/game-revisit.jpg' | relative_url }}"/></span><span class="set-name"><b>Spatial Consistency</b> <span class="sub">a crate and a lane</span></span></label>
<label class="set-thumb" for="game-set-2"><span class="tile" style="--cols:3;--rows:1;--col:0;--row:0;--pos:center"><img alt="" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/game-physics.jpg' | relative_url }}"/></span><span class="set-name"><b>Multi-view Consistency</b> <span class="sub">one collapse, three cameras</span></span></label>
<label class="set-thumb" for="game-set-3"><span class="tile" style="--cols:3;--rows:1;--col:0;--row:0;--pos:center"><img alt="" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/game-locomotion.jpg' | relative_url }}"/></span><span class="set-name"><b>Motion Control</b> <span class="sub">steps and stairs</span></span></label>
</div>
<div class="set-panel" id="game-action-comparison">
<div class="frame" style="--ar:5.3667;--cols:3;--rows:1"><div class="panel-names"><span class="code">Fable 5.2</span><span class="gen">MiniMax H3 · seed A</span><span class="gen">MiniMax H3 · seed B</span></div><video aria-label="A hooded adventurer in a stone courtyard following the same timed inputs: Fable with its input overlay on the left, two H3 takes to the right." autoplay="" controls="" height="360" id="game-action-player" loop="" muted="" playsinline="" poster="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/game-action.jpg' | relative_url }}" preload="metadata" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/game-action.mp4' | relative_url }}" width="1932"></video></div>
<p class="fig-note">H3 introduces an unrequested pool and misses the specified jump over the low wall.</p>
</div>
<div class="set-panel" id="game-revisit-comparison">
<div class="frame" style="--ar:5.3667;--cols:3;--rows:1"><div class="panel-names"><span class="code">Fable 5.2</span><span class="gen">MiniMax H3 · seed A</span><span class="gen">MiniMax H3 · seed B</span></div><video aria-label="First-person walk in a village square: put a crate down, walk away, come back. Fable on the left, two H3 takes to the right." autoplay="" controls="" height="360" id="game-revisit-player" loop="" muted="" playsinline="" poster="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/game-revisit.jpg' | relative_url }}" preload="metadata" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/game-revisit.mp4' | relative_url }}" width="1932"></video></div>
<div class="frame" id="game-return-still" style="--cols:3;--rows:2"><div class="panel-names"><span class="code">Fable 5.2 · start</span><span class="gen">H3 seed A · start</span><span class="gen">H3 seed B · start</span><span class="code">Fable 5.2 · return</span><span class="gen">H3 seed A · return</span><span class="gen">H3 seed B · return</span></div><img alt="Start and return views of the village square: Fable returns to the identical view with the crate on the ground; H3 seed A returns closer to the well with the crate placed; H3 seed B returns to the same view still holding the crate" height="726" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/game-revisit-start-return.jpg' | relative_url }}" width="1932"/></div>
<p class="fig-note">Neither H3 output preserves both the original scene layout and the updated crate position when the player returns.</p>
</div>
<div class="set-panel" id="game-physics-comparison">
<div class="frame" style="--ar:5.3667;--cols:3;--rows:1"><div class="panel-names"><span class="code">Fable 5.2</span><span class="gen">MiniMax H3 · seed A</span><span class="gen">MiniMax H3 · seed B</span></div><video aria-label="A catapult knocks down a tower of blocks, then two replays from other cameras: Fable on the left, two H3 takes to the right." autoplay="" controls="" height="360" id="game-physics-player" loop="" muted="" playsinline="" poster="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/game-physics.jpg' | relative_url }}" preload="metadata" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/game-physics.mp4' | relative_url }}" width="1932"></video></div>
<p class="fig-note">Fable renders the same physical simulation from three viewpoints, while H3 generates different collapse dynamics across views.</p>
</div>
<div class="set-panel" id="game-locomotion-comparison">
<div class="frame" style="--ar:5.3667;--cols:3;--rows:1"><div class="panel-names"><span class="code">Fable 5.2</span><span class="gen">MiniMax H3 · seed A</span><span class="gen">MiniMax H3 · seed B</span></div><video aria-label="A knight in armour walks, runs, turns, climbs steps and walks down a slope: Fable on the left, two H3 takes to the right." autoplay="" controls="" height="360" id="game-locomotion-player" loop="" muted="" playsinline="" poster="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/game-locomotion.jpg' | relative_url }}" preload="metadata" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/game-locomotion.mp4' | relative_url }}" width="1932"></video></div>
<p class="fig-note">Fable precisely controls foot placement and ground contact, though upper-body motion remains less natural and lacks realistic balance.</p>
</div>
</figure>

<figure class="ladder checks l-page mathjax_ignore" id="game-checks">
<div aria-label="Did each take do what the test asks for?" class="table-wrap" role="region" tabindex="0"><table class="keep-card"><thead><tr><th scope="col">Test</th><th scope="col">Asked for</th><th scope="col">Fable 5.2</th><th scope="col">H3 seed A</th><th scope="col">H3 seed B</th></tr></thead><tbody>
<tr><th scope="row">Action Following</th><td>ten timed actions</td><td class="ok">all 10</td><td class="lost">5 on time</td><td class="lost">5 on time</td></tr>
<tr><th scope="row">Spatial Consistency</th><td>same view on return, crate in place</td><td class="ok">yes</td><td class="part">crate right, spot wrong</td><td class="part">spot right, crate held</td></tr>
<tr><th scope="row">Multi-view Consistency</th><td>one collapse, three cameras</td><td class="ok">one collapse</td><td class="lost">differs per view</td><td class="lost">differs per view</td></tr>
<tr><th scope="row">Motion Control</th><td>walk, run, turn, steps, slope</td><td class="ok">on every tread</td><td class="lost">no run or sharp turn</td><td class="lost">stairs, not the slope</td></tr>
<tr class="agent-head"><th colspan="5" scope="colgroup">Rated by agents, <span class="nobr">0–10</span></th></tr>
<tr class="agent-row"><th colspan="2" scope="row">Fidelity</th><td class="meter-cell"><span aria-hidden="true" class="meter is-code" style="--v:0.71"><i></i></span><span class="meter-val">7.1</span></td><td class="meter-cell"><span aria-hidden="true" class="meter is-gen" style="--v:0.71"><i></i></span><span class="meter-val">7.1</span></td><td class="meter-cell"><span aria-hidden="true" class="meter is-gen" style="--v:0.72"><i></i></span><span class="meter-val">7.2</span></td></tr>
<tr class="agent-row"><th colspan="2" scope="row">Consistency</th><td class="meter-cell"><span aria-hidden="true" class="meter is-code" style="--v:0.72"><i></i></span><span class="meter-val">7.2</span></td><td class="meter-cell"><span aria-hidden="true" class="meter is-gen" style="--v:0.68"><i></i></span><span class="meter-val">6.8</span></td><td class="meter-cell"><span aria-hidden="true" class="meter is-gen" style="--v:0.68"><i></i></span><span class="meter-val">6.8</span></td></tr>
</tbody></table></div>
<figcaption>Fidelity: how finished and believable it looks in its own style. Consistency: people, objects and place stay the same. Fidelity and consistency are a <span class="nobr">0–10</span> mean of blind ratings from Claude and Astra (GPT-6.2), averaged over the four tests.</figcaption>
</figure>

<details class="data-fold l-page mathjax_ignore"><summary>Evaluation results</summary><div class="reveal">
<figure class="ladder" id="game-table">
<div aria-label="Evaluation results: four tests, Fable against two H3 takes" class="table-wrap" role="region" tabindex="0"><table class="keep-card"><thead><tr><th scope="col">Test</th><th scope="col">Evaluation criteria</th><th scope="col">Fable 5.2</th><th scope="col">H3 seed A</th><th scope="col">H3 seed B</th></tr></thead><tbody>
<tr><th scope="row">Action Following</th><td>Action completion and timing</td><td>All 10 actions; 14 key events within 1–2 frames</td><td class="lost">5 on time, 2 delayed; 3 missed</td><td class="lost">5 on time, 3 delayed; 2 missed</td></tr>
<tr><th scope="row">Spatial Consistency</th><td>Scene consistency (SSIM) and object persistence</td><td>0.86; crate preserved</td><td class="lost">0.26; crate preserved, location changed</td><td class="lost">0.55; crate never placed</td></tr>
<tr><th scope="row">Multi-view Consistency</th><td>Physical consistency across viewpoints</td><td>Consistent collapse and final block positions</td><td class="lost">Different collapse across views</td><td class="lost">Inconsistent collapse and final states</td></tr>
<tr><th scope="row">Motion Control</th><td>Foot placement and ground contact</td><td>Foot sliding below 0.001 cm; 6/6 correct steps</td><td class="lost">Missing actions and altered environment</td><td class="lost">Missing actions and incorrect terrain</td></tr>
</tbody></table></div>
<figcaption>Fable’s measurements are derived from its per-frame scene state, while H3’s results are manually evaluated from the generated frames.</figcaption>
</figure>
</div></details>

<p class="mathjax_ignore">Across four tests of action following, spatial consistency, multi-view consistency, and motion control, Fable’s explicit scene representation enables precise action execution, persistent scene states, consistent physical events across viewpoints, and controllable character motion. Diffusion-based generation, however, can introduce inconsistencies in actions, environments, and physical dynamics.</p>

<h4 class="mathjax_ignore" id="takeaway-instruction">Takeaway</h4>

<p class="mathjax_ignore"><b class="k-code">Code-based generation excels at prompt following</b>, precise timing, and structural consistency, particularly for videos involving coordinated actions, multi-shot narratives, and interactive environments. However, precise control does not necessarily translate into natural motion, and complex dynamics remain challenging. <b class="k-gen">Diffusion-based generation retains an advantage in visual and motion realism</b>.</p>

<div aria-label="Score so far" class="tally mathjax_ignore" id="tally-takeaway-instruction" role="group"><dl class="tally-rows"><div class="tally-row is-code"><dt>Fable 5.2</dt><dd><span class="tally-chip"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><path d="M12 2.8l8.2 4.6v9.2L12 21.2l-8.2-4.6V7.4z"></path><path d="M3.8 7.4L12 12l8.2-4.6M12 12v9.2"></path></svg><span>Geometry</span></span><span class="tally-chip"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><path d="M3 8.5a2 2 0 0 1 2-2h2.6l1.6-2.3h5.6l1.6 2.3H19a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><circle cx="12" cy="13.2" r="3.7"></circle></svg><span>Camera</span></span><span class="tally-chip"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><circle cx="12" cy="12" r="8.7"></circle><path d="M8.2 8.9a4.6 4.6 0 0 1 3.6-2.5"></path><path d="M3.5 13.6c2.6 1.7 5.6 2.5 8.5 2.5s5.9-.8 8.5-2.5"></path></svg><span>Materials</span></span><span class="tally-chip"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><rect height="11" rx="5.5" width="19" x="2.5" y="7"></rect><path d="M7.3 10.4v4.2M5.2 12.5h4.2"></path><path d="M15.6 11.3h.01M18 13.8h.01" stroke-width="2.6"></path></svg><span>Game rules</span></span><span class="tally-chip"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><circle cx="6" cy="6.8" r="2.6"></circle><circle cx="6" cy="17.2" r="2.6"></circle><path d="M8.3 8.2L20.5 18M8.3 15.8L20.5 6"></path></svg><span>Editing</span></span><span class="tally-chip"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><path d="M3.5 3.5h17"></path><path d="M7.6 3.5v11M12 3.5v11M16.4 3.5v11"></path><circle cx="7.6" cy="16.7" r="2.2"></circle><circle cx="12" cy="16.7" r="2.2"></circle><circle cx="16.4" cy="16.7" r="2.2"></circle></svg><span>Physics</span></span><span class="tally-chip"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><circle cx="12" cy="4.4" r="2"></circle><path d="M12 7.2v6.3l-4.2 7M12 13.5l4.6 6.6M5.6 8.7l6.4 1.4 6.2-3.4"></path></svg><span>Human motion</span></span><span class="tally-chip"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><circle cx="12" cy="12" r="9"></circle><path d="M9 10.2h.01M15 10.2h.01" stroke-width="2.4"></path><path d="M8.6 14.8c1.9 1.7 4.9 1.7 6.8 0"></path></svg><span>Expressions</span></span><span class="tally-chip"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><g fill="currentColor" stroke="none"><ellipse cx="7" cy="7.6" rx="3.6" ry="2.2" transform="rotate(-25 7 7.6)"></ellipse><ellipse cx="16.8" cy="7.4" opacity=".7" rx="2.5" ry="1.6" transform="rotate(30 16.8 7.4)"></ellipse><ellipse cx="8.6" cy="16.6" opacity=".8" rx="2.2" ry="3.3" transform="rotate(15 8.6 16.6)"></ellipse><ellipse cx="17" cy="16" opacity=".6" rx="3.4" ry="2.4" transform="rotate(-12 17 16)"></ellipse></g></svg><span>Pixels &amp; points</span></span><span class="tally-chip is-new"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><path d="M10 6.5h10M10 12h10M10 17.5h10"></path><path d="M3.6 6.6l1.5 1.5L7.8 5.2M3.6 12.1l1.5 1.5 2.7-2.9M3.6 17.6l1.5 1.5 2.7-2.9"></path></svg><span class="tally-plus">+</span><span>Prompt following</span></span><span class="tally-chip is-new"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><circle cx="12" cy="13.5" r="7.8"></circle><path d="M12 9.6v3.9l2.6 2.2M9.6 2.8h4.8M19 6.4l1.4-1.4"></path></svg><span class="tally-plus">+</span><span>Precise timing</span></span><span class="tally-chip is-new"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><path d="M19.5 9.5A8 8 0 0 0 5 7.2M4.5 14.5A8 8 0 0 0 19 16.8"></path><path d="M4.6 3.4v3.9h3.9M19.4 20.6v-3.9h-3.9"></path></svg><span class="tally-plus">+</span><span>Consistent scenes</span></span></dd></div><div class="tally-row is-gen"><dt>Diffusion</dt><dd><span class="tally-chip is-new"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><path d="M11 3.2l1.9 5.3 5.3 1.9-5.3 1.9L11 17.6l-1.9-5.3-5.3-1.9 5.3-1.9z"></path><path d="M18.6 14.6v5.6M15.8 17.4h5.6"></path></svg><span class="tally-plus">+</span><span>Visual realism</span></span><span class="tally-chip is-new"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><path d="M2.5 8c2.4-2 4.4-2 6.8 0s4.4 2 6.8 0 3.6-1.6 5.4 0"></path><path d="M2.5 13c2.4-2 4.4-2 6.8 0s4.4 2 6.8 0 3.6-1.6 5.4 0"></path><path d="M2.5 18c2.4-2 4.4-2 6.8 0s4.4 2 6.8 0 3.6-1.6 5.4 0"></path></svg><span class="tally-plus">+</span><span>Complex dynamics</span></span></dd></div><div class="tally-row is-open"><dt>Limitations</dt><dd><span class="tally-chip"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><path d="M2.6 12s3.4-6.4 9.4-6.4 9.4 6.4 9.4 6.4-3.4 6.4-9.4 6.4S2.6 12 2.6 12z"></path><circle cx="12" cy="12" r="2.9"></circle><path d="M4 3.5l16 17"></path></svg><span>Novel views</span></span></dd></div></dl></div>

<a class="anchor-alias mathjax_ignore" id="photo-generation"></a>

<h3 class="mathjax_ignore" id="novel-views">2. Novel Views</h3>

<p class="mathjax_ignore">How far can code-based generation go when the required visual information is missing? We explore this question through <span class="nobr">image-to-video</span> generation.</p>

<h4 class="mathjax_ignore" id="static-motion">Animating what is visible</h4>

<figure class="case-input mathjax_ignore" id="cook-input">
<a href="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/cook-source.png' | relative_url }}"><img alt="Source image of the cook facing the camera at his wok" height="592" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/cook-source.png' | relative_url }}" width="1048"/></a>
<figcaption><b>Input image.</b><span>A single near-frontal image of the cook and his surroundings, used as the visual reference for both generation approaches.</span></figcaption>
</figure>

<figure class="movie l-page mathjax_ignore" id="stirring-result"><div class="frame" style="--cols:2;--rows:2"><div class="panel-names"><span class="code">Fable 5.2 · full view</span><span class="code">Fable 5.2 · face</span><span class="gen">MiniMax H3 · full view</span><span class="gen">MiniMax H3 · face</span></div><video aria-label="The cook stir-frying from the same image: animated in code above, generated by MiniMax H3 below, each with its full view and a face close-up" autoplay="" controls="" id="cook-player" loop="" muted="" playsinline="" poster="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/cook.jpg' | relative_url }}" preload="metadata" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/cook.mp4' | relative_url }}"></video></div></figure>

<p class="mathjax_ignore">Given a single frontal image of a cook, Fable decomposes the scene into layers, independently animating the body, arms, face, and utensils. This preserves the character’s identity and enables precise motion control. However, facial appearance deteriorates as the character turns away from the observed viewpoint.</p>

<h4 class="mathjax_ignore" id="face">Generating what is unseen</h4>

<div class="angle-lab exhibit l-page mathjax_ignore" id="gallery"><div class="gallery-top"><div class="ref"><img alt="Frontal source image of the cook" height="74" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/views/reference.jpg' | relative_url }}" width="74"/><div><small>Input</small><strong>One frontal image</strong></div></div></div>
<div class="angle-matrix">
<span aria-hidden="true" class="angle-corner"></span>
<span class="angle-head">45°</span>
<span class="angle-head">75°</span>
<span class="angle-head">90°</span>
<span class="angle-head">270°</span>
<span class="angle-head">315°</span>
<span class="angle-head motion-head">Orbit</span>
<span class="angle-row">3D head<small>code</small></span>
<span class="zoom-picture"><img alt="3D head showing the cook at 45 degrees" height="480" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/views/three-045.jpg' | relative_url }}" width="480"/></span>
<span class="zoom-picture"><img alt="3D head showing the cook at 75 degrees" height="480" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/views/three-075.jpg' | relative_url }}" width="480"/></span>
<span class="zoom-picture"><img alt="3D head showing the cook at 90 degrees" height="480" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/views/three-090.jpg' | relative_url }}" width="480"/></span>
<span class="zoom-picture"><img alt="3D head showing the cook at 270 degrees" height="480" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/views/three-270.jpg' | relative_url }}" width="480"/></span>
<span class="zoom-picture"><img alt="3D head showing the cook at 315 degrees" height="480" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/views/three-315.jpg' | relative_url }}" width="480"/></span>
<div aria-label="Play or pause the three orbits" class="motion-cell" role="button" tabindex="0"><video aria-label="The 3D head on the full orbit, made in code" autoplay="" class="orbit-sync" id="orbit-player" loop="" muted="" playsinline="" poster="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/orbit.jpg' | relative_url }}" preload="metadata" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/orbit.mp4' | relative_url }}" style="object-position:left center"></video><span class="motion-tag code">Fable 5.2</span></div>
<span class="angle-row">2D brushstrokes<small>code</small></span>
<span class="zoom-picture"><img alt="2D brushstrokes showing the cook at 45 degrees" height="480" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/views/paint-045.jpg' | relative_url }}" width="480"/></span>
<span class="zoom-picture"><img alt="2D brushstrokes showing the cook at 75 degrees" height="480" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/views/paint-075.jpg' | relative_url }}" width="480"/></span>
<span class="zoom-picture"><img alt="2D brushstrokes showing the cook at 90 degrees" height="480" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/views/paint-090.jpg' | relative_url }}" width="480"/></span>
<span class="zoom-picture"><img alt="2D brushstrokes showing the cook at 270 degrees" height="480" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/views/paint-270.jpg' | relative_url }}" width="480"/></span>
<span class="zoom-picture"><img alt="2D brushstrokes showing the cook at 315 degrees" height="480" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/views/paint-315.jpg' | relative_url }}" width="480"/></span>
<div aria-label="Play or pause the three orbits" class="motion-cell" id="paint-orbit-cell" role="button" tabindex="-1"><video aria-label="The brushstroke painting on the same orbit, made in code" autoplay="" class="orbit-sync" loop="" muted="" playsinline="" poster="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/views/orbit-paint.jpg' | relative_url }}" preload="metadata" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/views/orbit-paint.mp4' | relative_url }}"></video><span class="motion-tag code">Fable 5.2</span></div>
<span class="angle-row">Qwen-Image-Edit<small>diffusion</small></span>
<span class="zoom-picture"><img alt="Qwen-Image-Edit showing the cook at 36 degrees" height="480" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/views/qwen-045.jpg' | relative_url }}" width="480"/></span>
<span class="zoom-picture"><img alt="Qwen-Image-Edit showing the cook at 70 degrees" height="480" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/views/qwen-075.jpg' | relative_url }}" width="480"/></span>
<span class="zoom-picture"><img alt="Qwen-Image-Edit showing the cook at 94 degrees" height="480" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/views/qwen-090.jpg' | relative_url }}" width="480"/></span>
<span class="zoom-picture"><img alt="Qwen-Image-Edit showing the cook at 276 degrees" height="480" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/views/qwen-270.jpg' | relative_url }}" width="480"/></span>
<span class="zoom-picture"><img alt="Qwen-Image-Edit showing the cook at 318 degrees" height="480" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/views/qwen-315.jpg' | relative_url }}" width="480"/></span>
<div aria-label="Play or pause the three orbits" class="motion-cell" role="button" tabindex="-1"><video aria-label="MiniMax H3 making the same orbit from the image and a text description" autoplay="" class="orbit-sync" loop="" muted="" playsinline="" poster="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/orbit.jpg' | relative_url }}" preload="metadata" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/orbit.mp4' | relative_url }}" style="object-position:right center"></video><span class="motion-tag gen">MiniMax H3</span></div>
</div>
</div>

<details class="supplement l-page mathjax_ignore"><summary>Novel-view evaluation</summary><div class="reveal">
<p>We selected eight Qwen-Image-Edit-2509 images from 28 candidates, showing the closest selected view to each target angle. At approximately 90°, the 3D head and brushstroke approaches achieve SFace similarities of 0.196 and 0.202, respectively, compared with 0.414 for Qwen-Image-Edit (94°). Resizing the Qwen-generated head to match the resolution of the code-generated views reduces its score to 0.368. For reference, real frontal-to-profile image pairs from eight other individuals achieve an average similarity of 0.279 at 90°.</p>
<h4>3D reconstruction: iterative refinement</h4>
<p class="finding"><b>Finding.</b> Iterative refinement improves geometry and texture but struggles to recover realistic unseen appearance.</p>
<p>Fable models, textures, and renders a 3D head entirely through code, without using a dedicated generative model. We provide visual feedback after each round to guide further refinement. Below are six representative steps from approximately ten rounds, shown at 45° and 90°.</p>
<div class="round-grid steps-6">
<figure class="round-card"><figcaption><span class="round-no">Step 1</span><b>Initial head modeling</b></figcaption><img alt="Step 1, initial head modeling, at 45 degrees" height="400" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/rounds/head-s1-045.jpg' | relative_url }}" width="400"/><img alt="Step 1, initial head modeling, at 90 degrees" height="400" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/rounds/head-s1-090.jpg' | relative_url }}" width="400"/><p>Stylized appearance</p></figure>
<figure class="round-card"><figcaption><span class="round-no">Step 2</span><b>Image texture projection</b></figcaption><img alt="Step 2, image texture projection, at 45 degrees" height="400" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/rounds/head-s2-045.jpg' | relative_url }}" width="400"/><img alt="Step 2, image texture projection, at 90 degrees" height="400" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/rounds/head-s2-090.jpg' | relative_url }}" width="400"/><p>Improved frontal likeness, blurry profile</p></figure>
<figure class="round-card"><figcaption><span class="round-no">Step 3</span><b>Scene integration</b></figcaption><img alt="Step 3, scene integration, at 45 degrees" height="400" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/rounds/head-s3-045.jpg' | relative_url }}" width="400"/><img alt="Step 3, scene integration, at 90 degrees" height="400" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/rounds/head-s3-090.jpg' | relative_url }}" width="400"/><p>Unnatural skin tone and shading</p></figure>
<figure class="round-card"><figcaption><span class="round-no">Step 4</span><b>Skin refinement</b></figcaption><img alt="Step 4, skin refinement, at 45 degrees" height="400" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/rounds/head-s4-045.jpg' | relative_url }}" width="400"/><img alt="Step 4, skin refinement, at 90 degrees" height="400" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/rounds/head-s4-090.jpg' | relative_url }}" width="400"/><p>Oversmoothed facial appearance</p></figure>
<figure class="round-card"><figcaption><span class="round-no">Step 5</span><b>Image texture refinement</b></figcaption><img alt="Step 5, image texture refinement, at 45 degrees" height="400" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/rounds/head-s5-045.jpg' | relative_url }}" width="400"/><img alt="Step 5, image texture refinement, at 90 degrees" height="400" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/rounds/head-s5-090.jpg' | relative_url }}" width="400"/><p>Improved realism at 45°</p></figure>
<figure class="round-card last"><figcaption><span class="round-no">Step 6</span><b>Profile refinement</b></figcaption><img alt="Step 6, profile refinement, at 45 degrees" height="400" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/rounds/head-s6-045.jpg' | relative_url }}" width="400"/><img alt="Step 6, profile refinement, at 90 degrees" height="400" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/rounds/head-s6-090.jpg' | relative_url }}" width="400"/><p>Improved facial details, but still visibly computer-generated</p></figure>
</div>
<h4>Pixel-level generation: iterative refinement</h4>
<p class="finding"><b>Finding.</b> Additional data helps learn geometric changes, but rich visual priors remain difficult to acquire.</p>
<p>Fable directly synthesizes facial appearance using approximately 70,000 Gaussian brushstrokes, without a 3D head representation or a pretrained visual generator. From round 5 onward, Fable learns facial transformations from frontal and profile photographs in Ava-256, with eight identities held out for evaluation.</p>
<div class="round-grid">
<figure class="round-card"><figcaption><span class="round-no">Round 1</span><b>Image-based brushstrokes</b></figcaption><img alt="Round 1, image-based brushstrokes, at 45 degrees" height="400" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/rounds/brush-r1-045.jpg' | relative_url }}" width="400"/><img alt="Round 1, image-based brushstrokes, at 90 degrees" height="400" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/rounds/brush-r1-090.jpg' | relative_url }}" width="400"/><p>Distorted facial geometry</p></figure>
<figure class="round-card"><figcaption><span class="round-no">Round 2</span><b>Proportion-based drawing</b></figcaption><img alt="Round 2, proportion-based drawing, at 45 degrees" height="400" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/rounds/brush-r2-045.jpg' | relative_url }}" width="400"/><img alt="Round 2, proportion-based drawing, at 90 degrees" height="400" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/rounds/brush-r2-090.jpg' | relative_url }}" width="400"/><p>Improved structure, unnatural appearance</p></figure>
<figure class="round-card"><figcaption><span class="round-no">Round 3</span><b>Brushstroke transformation</b></figcaption><img alt="Round 3, brushstroke transformation, at 45 degrees" height="400" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/rounds/brush-r3-045.jpg' | relative_url }}" width="400"/><img alt="Round 3, brushstroke transformation, at 90 degrees" height="400" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/rounds/brush-r3-090.jpg' | relative_url }}" width="400"/><p>Better likeness at 45°, inconsistent facial structure</p></figure>
<figure class="round-card"><figcaption><span class="round-no">Round 4</span><b>Texture transfer</b></figcaption><img alt="Round 4, texture transfer, at 45 degrees" height="400" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/rounds/brush-r4-045.jpg' | relative_url }}" width="400"/><img alt="Round 4, texture transfer, at 90 degrees" height="400" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/rounds/brush-r4-090.jpg' | relative_url }}" width="400"/><p>Blurry appearance, limited improvement</p></figure>
<figure class="round-card"><figcaption><span class="round-no">Round 5</span><b>Data-driven facial transformation</b></figcaption><img alt="Round 5, data-driven facial transformation, at 45 degrees" height="400" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/rounds/brush-r5-045.jpg' | relative_url }}" width="400"/><img alt="Round 5, data-driven facial transformation, at 90 degrees" height="400" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/rounds/brush-r5-090.jpg' | relative_url }}" width="400"/><p>Improved head geometry, reduced identity similarity</p></figure>
<figure class="round-card"><figcaption><span class="round-no">Round 6</span><b>Identity-specific texture refinement</b></figcaption><img alt="Round 6, identity-specific texture refinement, at 45 degrees" height="400" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/rounds/brush-r6-045.jpg' | relative_url }}" width="400"/><img alt="Round 6, identity-specific texture refinement, at 90 degrees" height="400" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/rounds/brush-r6-090.jpg' | relative_url }}" width="400"/><p>Better preservation of facial appearance</p></figure>
<figure class="round-card"><figcaption><span class="round-no">Round 7</span><b>Learning skin and hair appearance</b></figcaption><img alt="Round 7, learning skin and hair appearance, at 45 degrees" height="400" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/rounds/brush-r7-045.jpg' | relative_url }}" width="400"/><img alt="Round 7, learning skin and hair appearance, at 90 degrees" height="400" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/rounds/brush-r7-090.jpg' | relative_url }}" width="400"/><p>Sharper details, limited photorealism</p></figure>
<figure class="round-card last"><figcaption><span class="round-no">Round 8</span><b>Contour and eyelid refinement</b></figcaption><img alt="Round 8, contour and eyelid refinement, at 45 degrees" height="400" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/rounds/brush-r8-045.jpg' | relative_url }}" width="400"/><img alt="Round 8, contour and eyelid refinement, at 90 degrees" height="400" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/rounds/brush-r8-090.jpg' | relative_url }}" width="400"/><p>Improved local details, but still painterly</p></figure>
</div>
<p>Learning from additional data improves facial geometry, reducing feature-position errors by approximately two-thirds on held-out identities. However, realistic skin and hair remain challenging: reviewers identified real profile photographs in all 24 paired comparisons, and none of the five final generated views passed the full <span class="nobr">head-and-shoulders</span> review.</p>
<h4>Diffusion-based generation: variation across seeds</h4>
<p class="finding"><b>Finding.</b> Diffusion has stronger visual priors, but precise control and consistency remain limited.</p>
<div class="strip four"><figure><img alt="Right-rear prompt with seed 11" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/seed-11.jpg' | relative_url }}"/><figcaption>Seed 11</figcaption></figure><figure><img alt="Right-rear prompt with seed 22" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/seed-22.jpg' | relative_url }}"/><figcaption>Seed 22</figcaption></figure><figure><img alt="Right-rear prompt with seed 33" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/seed-33.jpg' | relative_url }}"/><figcaption>Seed 33</figcaption></figure><figure><img alt="Right-rear prompt with seed 44" loading="lazy" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/seed-44.jpg' | relative_url }}"/><figcaption>Seed 44</figcaption></figure></div><p>Given the same prompt requesting a rotation of approximately 135°, Qwen-Image-Edit produces different viewpoints and hairstyles across four seeds. While diffusion generates more convincing facial appearances, precise viewpoint control and cross-view consistency remain challenging.</p></div></details>

<p class="mathjax_ignore">To explore whether this limitation can be overcome through code, we test two approaches: reconstructing a 3D head and directly synthesizing pixel-level appearance through programmable 2D brushstrokes.</p>

<p class="mathjax_ignore">Despite multiple rounds of refinement, both approaches struggle to generate convincing facial profiles. Diffusion-based <span class="nobr">models,<d-cite key="liu2023zero,wu2025qwen"></d-cite></span> in contrast, produce more natural facial geometry and richer visual details from the same frontal image.</p>

<h4 class="mathjax_ignore" id="takeaway-priors">Takeaway</h4>

<p class="mathjax_ignore"><b class="k-code">Code-based generation is particularly effective at preserving and controlling observed visual information.</b> When the required information is missing, however, iterative refinement alone is not enough. Diffusion models can <b class="k-gen">draw on learned visual priors to generate plausible unseen content</b>, a capability that current LLMs struggle to reproduce through code alone.</p>

<div aria-label="Score so far" class="tally mathjax_ignore" id="tally-takeaway-priors" role="group"><dl class="tally-rows"><div class="tally-row is-code"><dt>Fable 5.2</dt><dd><span class="tally-chip"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><path d="M12 2.8l8.2 4.6v9.2L12 21.2l-8.2-4.6V7.4z"></path><path d="M3.8 7.4L12 12l8.2-4.6M12 12v9.2"></path></svg><span>Geometry</span></span><span class="tally-chip"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><path d="M3 8.5a2 2 0 0 1 2-2h2.6l1.6-2.3h5.6l1.6 2.3H19a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><circle cx="12" cy="13.2" r="3.7"></circle></svg><span>Camera</span></span><span class="tally-chip"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><circle cx="12" cy="12" r="8.7"></circle><path d="M8.2 8.9a4.6 4.6 0 0 1 3.6-2.5"></path><path d="M3.5 13.6c2.6 1.7 5.6 2.5 8.5 2.5s5.9-.8 8.5-2.5"></path></svg><span>Materials</span></span><span class="tally-chip"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><rect height="11" rx="5.5" width="19" x="2.5" y="7"></rect><path d="M7.3 10.4v4.2M5.2 12.5h4.2"></path><path d="M15.6 11.3h.01M18 13.8h.01" stroke-width="2.6"></path></svg><span>Game rules</span></span><span class="tally-chip"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><circle cx="6" cy="6.8" r="2.6"></circle><circle cx="6" cy="17.2" r="2.6"></circle><path d="M8.3 8.2L20.5 18M8.3 15.8L20.5 6"></path></svg><span>Editing</span></span><span class="tally-chip"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><path d="M3.5 3.5h17"></path><path d="M7.6 3.5v11M12 3.5v11M16.4 3.5v11"></path><circle cx="7.6" cy="16.7" r="2.2"></circle><circle cx="12" cy="16.7" r="2.2"></circle><circle cx="16.4" cy="16.7" r="2.2"></circle></svg><span>Physics</span></span><span class="tally-chip"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><circle cx="12" cy="4.4" r="2"></circle><path d="M12 7.2v6.3l-4.2 7M12 13.5l4.6 6.6M5.6 8.7l6.4 1.4 6.2-3.4"></path></svg><span>Human motion</span></span><span class="tally-chip"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><circle cx="12" cy="12" r="9"></circle><path d="M9 10.2h.01M15 10.2h.01" stroke-width="2.4"></path><path d="M8.6 14.8c1.9 1.7 4.9 1.7 6.8 0"></path></svg><span>Expressions</span></span><span class="tally-chip"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><g fill="currentColor" stroke="none"><ellipse cx="7" cy="7.6" rx="3.6" ry="2.2" transform="rotate(-25 7 7.6)"></ellipse><ellipse cx="16.8" cy="7.4" opacity=".7" rx="2.5" ry="1.6" transform="rotate(30 16.8 7.4)"></ellipse><ellipse cx="8.6" cy="16.6" opacity=".8" rx="2.2" ry="3.3" transform="rotate(15 8.6 16.6)"></ellipse><ellipse cx="17" cy="16" opacity=".6" rx="3.4" ry="2.4" transform="rotate(-12 17 16)"></ellipse></g></svg><span>Pixels &amp; points</span></span><span class="tally-chip"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><path d="M10 6.5h10M10 12h10M10 17.5h10"></path><path d="M3.6 6.6l1.5 1.5L7.8 5.2M3.6 12.1l1.5 1.5 2.7-2.9M3.6 17.6l1.5 1.5 2.7-2.9"></path></svg><span>Prompt following</span></span><span class="tally-chip"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><circle cx="12" cy="13.5" r="7.8"></circle><path d="M12 9.6v3.9l2.6 2.2M9.6 2.8h4.8M19 6.4l1.4-1.4"></path></svg><span>Precise timing</span></span><span class="tally-chip"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><path d="M19.5 9.5A8 8 0 0 0 5 7.2M4.5 14.5A8 8 0 0 0 19 16.8"></path><path d="M4.6 3.4v3.9h3.9M19.4 20.6v-3.9h-3.9"></path></svg><span>Consistent scenes</span></span></dd></div><div class="tally-row is-gen"><dt>Diffusion</dt><dd><span class="tally-chip"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><path d="M11 3.2l1.9 5.3 5.3 1.9-5.3 1.9L11 17.6l-1.9-5.3-5.3-1.9 5.3-1.9z"></path><path d="M18.6 14.6v5.6M15.8 17.4h5.6"></path></svg><span>Visual realism</span></span><span class="tally-chip"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><path d="M2.5 8c2.4-2 4.4-2 6.8 0s4.4 2 6.8 0 3.6-1.6 5.4 0"></path><path d="M2.5 13c2.4-2 4.4-2 6.8 0s4.4 2 6.8 0 3.6-1.6 5.4 0"></path><path d="M2.5 18c2.4-2 4.4-2 6.8 0s4.4 2 6.8 0 3.6-1.6 5.4 0"></path></svg><span>Complex dynamics</span></span><span class="tally-chip is-new"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><path d="M2.6 12s3.4-6.4 9.4-6.4 9.4 6.4 9.4 6.4-3.4 6.4-9.4 6.4S2.6 12 2.6 12z"></path><circle cx="12" cy="12" r="2.9"></circle><path d="M4 3.5l16 17"></path></svg><span class="tally-plus">+</span><span>Novel views</span></span></dd></div></dl></div>

<a class="anchor-alias mathjax_ignore" id="code-guides-diffusion"></a>

<h3 class="mathjax_ignore" id="combining-code-and-diffusion">3. Combining Code and Diffusion</h3>

<p class="mathjax_ignore">The preceding experiments point to complementary strengths: code offers explicit control over scene structure and dynamics, while diffusion provides stronger visual priors.</p>

<p class="mathjax_ignore">Existing systems combine both approaches: language models plan layouts and motion for diffusion models to <span class="nobr">render,<d-cite key="lian2023llm,lian2024llm,lin2023videodirectorgpt,goel2024iterative"></d-cite></span> and video diffusion models follow depth, semantic maps, or code-built <span class="nobr">worlds.<d-cite key="esser2023structure,nvidia2025cosmostransfer1conditionalworldgeneration,lu2026streamrender"></d-cite></span> We use Fable’s untextured renders to guide MiniMax H3.</p>

<h4 class="mathjax_ignore" id="interfaces">Controlling camera movement</h4>

<figure class="movie l-page mathjax_ignore" id="orbit-hybrid-comparison">
<div class="frame" style="--ar:5.3667;--cols:3;--rows:1"><div class="panel-names"><span class="code">Fable 5.2</span><span class="gen">MiniMax H3</span><span class="gen">MiniMax H3 · with Fable’s guide</span></div><video aria-label="The cook orbit three ways, full frame: the 3D head made in code, MiniMax H3 from the image and a text description, and MiniMax H3 given the code’s orbit as a grey guide." autoplay="" controls="" height="360" id="orbit-hybrid-player" loop="" muted="" playsinline="" poster="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/orbit-hybrid.jpg' | relative_url }}" preload="metadata" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/orbit-hybrid.mp4' | relative_url }}" width="1932"></video></div>
</figure>

<p class="mathjax_ignore">Given Fable’s camera orbit as a guide alongside the original image and text prompt, MiniMax H3 follows the intended camera trajectory more closely while keeping its realistic appearance. It also inherits the geometric inaccuracies of the reconstructed head, which affects facial identity.</p>

<h4 class="mathjax_ignore" id="guided-actions">Controlling actions</h4>

<figure class="movie l-page mathjax_ignore" id="game-guided-comparison">
<div class="frame" style="--ar:5.3667;--cols:3;--rows:1"><div class="panel-names"><span class="code">Fable 5.2 · grey guide</span><span class="gen">MiniMax H3 · seed A, with Fable’s guide</span><span class="gen">MiniMax H3 · seed B, with Fable’s guide</span></div><video aria-label="The courtyard input test again: Fable’s scene rendered in grey on the left, and two H3 takes given that grey video as a motion guide, following the same walk, turns, jump, crouch and wave." autoplay="" controls="" height="360" id="game-guided-player" loop="" muted="" playsinline="" poster="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/game-action-guided.jpg' | relative_url }}" preload="metadata" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/game-action-guided.mp4' | relative_url }}" width="1932"></video></div>
</figure>

<p class="mathjax_ignore">Guiding the video model with a texture-free render from Fable substantially improves action following, recovering movements that were missing when the model received only the first frame and a text prompt. Some timing differences remain, but the generated video follows the intended sequence much more closely.</p>

<h4 class="mathjax_ignore" id="guided-story">Following a script</h4>

<figure class="movie l-page mathjax_ignore" id="story-guided-comparison">
<div class="frame" style="--ar:5.3667;--cols:3;--rows:1"><div class="panel-names"><span class="code">Fable 5.2</span><span class="gen">MiniMax H3</span><span class="gen">MiniMax H3 · with Fable’s guide</span></div><video aria-label="Last Train three ways on one timeline: Fable’s Blender film, MiniMax H3 from the script’s text, and MiniMax H3 given Fable’s grey render and a still of each shot’s first frame." autoplay="" controls="" height="360" id="story-guided-player" loop="" muted="" playsinline="" poster="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/story-last-train.jpg' | relative_url }}" preload="metadata" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/story-last-train.mp4' | relative_url }}" width="1932"></video></div>
</figure>

<p class="mathjax_ignore">On the full <em>Last Train</em> script, the guide holds MiniMax H3 to Fable’s camera and staging in the opening and closing wide shots, but H3 still adds its own cuts and angles in the closer shots.</p>

<h4 class="mathjax_ignore" id="guided-rounds">Fable and H3 over several rounds</h4>

<figure aria-label="The two ways from round 1 to round 2" class="loop-diagram l-page mathjax_ignore" id="h3-loop-diagram">
<div class="lane"><span class="lane-name">Without H3</span><span class="step code">Fable 5.2<small>round 1</small></span><span aria-hidden="true" class="pass"></span><span class="step code">Fable 5.2<small>round 2</small></span></div>
<div class="lane"><span class="lane-name">With H3</span><span class="step code">Fable 5.2<small>round 1</small></span><span class="step gen">MiniMax H3<small>renders round 1</small></span><span class="step code">Fable 5.2<small>round 2</small></span></div>
</figure>

<figure class="movie l-page mathjax_ignore" id="story-rounds-comparison">
<div class="frame" style="--ar:3.5722;--cols:2;--rows:1"><div class="panel-names"><span class="code">Fable 5.2 · round 2, without H3</span><span class="code">Fable 5.2 · round 2, after watching H3</span></div><video aria-label="Last Train, Fable’s two second rounds on one timeline: without H3 on the left, after watching H3’s takes of round 1 on the right." autoplay="" controls="" height="360" id="story-rounds-player" loop="" muted="" playsinline="" poster="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/story-h3-rounds.jpg' | relative_url }}" preload="metadata" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/films/story-h3-rounds.mp4' | relative_url }}" width="1286"></video></div>
</figure>

<p class="mathjax_ignore">Diffusion models can also serve as a rendering and visual feedback step within the code-based generation loop. After Fable’s first round of <em>Last Train</em>, MiniMax H3 renders each shot using Fable’s output as guidance. Fable then uses these renders to refine its scene, improving clothing, materials, and lighting while preserving its original camera framing and narrative structure. This allows Fable to leverage diffusion models’ visual priors within its iterative refinement process.</p>

<h4 class="mathjax_ignore" id="takeaway-guidance">Takeaway</h4>

<p class="mathjax_ignore"><b>Code can supply explicit structural and dynamic guidance to diffusion models</b>, improving camera control and prompt following while retaining their visual realism. The quality of the underlying representation matters, however: inaccuracies in the code-generated guide can propagate into the final video.</p>

<div aria-label="Score so far" class="tally mathjax_ignore" id="tally-takeaway-guidance" role="group"><dl class="tally-rows"><div class="tally-row is-code"><dt>Fable 5.2</dt><dd><span class="tally-chip"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><path d="M12 2.8l8.2 4.6v9.2L12 21.2l-8.2-4.6V7.4z"></path><path d="M3.8 7.4L12 12l8.2-4.6M12 12v9.2"></path></svg><span>Geometry</span></span><span class="tally-chip"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><path d="M3 8.5a2 2 0 0 1 2-2h2.6l1.6-2.3h5.6l1.6 2.3H19a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><circle cx="12" cy="13.2" r="3.7"></circle></svg><span>Camera</span></span><span class="tally-chip"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><circle cx="12" cy="12" r="8.7"></circle><path d="M8.2 8.9a4.6 4.6 0 0 1 3.6-2.5"></path><path d="M3.5 13.6c2.6 1.7 5.6 2.5 8.5 2.5s5.9-.8 8.5-2.5"></path></svg><span>Materials</span></span><span class="tally-chip"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><rect height="11" rx="5.5" width="19" x="2.5" y="7"></rect><path d="M7.3 10.4v4.2M5.2 12.5h4.2"></path><path d="M15.6 11.3h.01M18 13.8h.01" stroke-width="2.6"></path></svg><span>Game rules</span></span><span class="tally-chip"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><circle cx="6" cy="6.8" r="2.6"></circle><circle cx="6" cy="17.2" r="2.6"></circle><path d="M8.3 8.2L20.5 18M8.3 15.8L20.5 6"></path></svg><span>Editing</span></span><span class="tally-chip"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><path d="M3.5 3.5h17"></path><path d="M7.6 3.5v11M12 3.5v11M16.4 3.5v11"></path><circle cx="7.6" cy="16.7" r="2.2"></circle><circle cx="12" cy="16.7" r="2.2"></circle><circle cx="16.4" cy="16.7" r="2.2"></circle></svg><span>Physics</span></span><span class="tally-chip"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><circle cx="12" cy="4.4" r="2"></circle><path d="M12 7.2v6.3l-4.2 7M12 13.5l4.6 6.6M5.6 8.7l6.4 1.4 6.2-3.4"></path></svg><span>Human motion</span></span><span class="tally-chip"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><circle cx="12" cy="12" r="9"></circle><path d="M9 10.2h.01M15 10.2h.01" stroke-width="2.4"></path><path d="M8.6 14.8c1.9 1.7 4.9 1.7 6.8 0"></path></svg><span>Expressions</span></span><span class="tally-chip"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><g fill="currentColor" stroke="none"><ellipse cx="7" cy="7.6" rx="3.6" ry="2.2" transform="rotate(-25 7 7.6)"></ellipse><ellipse cx="16.8" cy="7.4" opacity=".7" rx="2.5" ry="1.6" transform="rotate(30 16.8 7.4)"></ellipse><ellipse cx="8.6" cy="16.6" opacity=".8" rx="2.2" ry="3.3" transform="rotate(15 8.6 16.6)"></ellipse><ellipse cx="17" cy="16" opacity=".6" rx="3.4" ry="2.4" transform="rotate(-12 17 16)"></ellipse></g></svg><span>Pixels &amp; points</span></span><span class="tally-chip"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><path d="M10 6.5h10M10 12h10M10 17.5h10"></path><path d="M3.6 6.6l1.5 1.5L7.8 5.2M3.6 12.1l1.5 1.5 2.7-2.9M3.6 17.6l1.5 1.5 2.7-2.9"></path></svg><span>Prompt following</span></span><span class="tally-chip"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><circle cx="12" cy="13.5" r="7.8"></circle><path d="M12 9.6v3.9l2.6 2.2M9.6 2.8h4.8M19 6.4l1.4-1.4"></path></svg><span>Precise timing</span></span><span class="tally-chip"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><path d="M19.5 9.5A8 8 0 0 0 5 7.2M4.5 14.5A8 8 0 0 0 19 16.8"></path><path d="M4.6 3.4v3.9h3.9M19.4 20.6v-3.9h-3.9"></path></svg><span>Consistent scenes</span></span></dd></div><div class="tally-row is-gen"><dt>Diffusion</dt><dd><span class="tally-chip"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><path d="M11 3.2l1.9 5.3 5.3 1.9-5.3 1.9L11 17.6l-1.9-5.3-5.3-1.9 5.3-1.9z"></path><path d="M18.6 14.6v5.6M15.8 17.4h5.6"></path></svg><span>Visual realism</span></span><span class="tally-chip"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><path d="M2.5 8c2.4-2 4.4-2 6.8 0s4.4 2 6.8 0 3.6-1.6 5.4 0"></path><path d="M2.5 13c2.4-2 4.4-2 6.8 0s4.4 2 6.8 0 3.6-1.6 5.4 0"></path><path d="M2.5 18c2.4-2 4.4-2 6.8 0s4.4 2 6.8 0 3.6-1.6 5.4 0"></path></svg><span>Complex dynamics</span></span><span class="tally-chip"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><path d="M2.6 12s3.4-6.4 9.4-6.4 9.4 6.4 9.4 6.4-3.4 6.4-9.4 6.4S2.6 12 2.6 12z"></path><circle cx="12" cy="12" r="2.9"></circle><path d="M4 3.5l16 17"></path></svg><span>Novel views</span></span></dd></div><div class="tally-row is-both"><dt>Together</dt><dd><span class="tally-chip is-new"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><rect height="11" rx="2.2" width="12.5" x="2.5" y="6.5"></rect><path d="M15 10.4l6.5-3.4v10l-6.5-3.4"></path></svg><span class="tally-plus">+</span><span>Camera control</span></span><span class="tally-chip is-new"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><circle cx="12" cy="12" r="8.6"></circle><circle cx="12" cy="12" r="4.6"></circle><circle cx="12" cy="12" fill="currentColor" r=".9"></circle></svg><span class="tally-plus">+</span><span>Action following</span></span><span class="tally-chip is-new"><svg aria-hidden="true" class="tally-ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" viewbox="0 0 24 24"><path d="M11 3.2l1.9 5.3 5.3 1.9-5.3 1.9L11 17.6l-1.9-5.3-5.3-1.9 5.3-1.9z"></path><path d="M18.6 14.6v5.6M15.8 17.4h5.6"></path></svg><span class="tally-plus">+</span><span>Visual fidelity</span></span></dd></div></dl></div>

<a class="anchor-alias mathjax_ignore" id="cost"></a>

<h2 class="mathjax_ignore" id="efficiency">Efficiency</h2>

<a class="anchor-alias mathjax_ignore" id="test-time-cost"></a>

<h3 class="mathjax_ignore" id="cost-across-tasks">Cost across tasks</h3>

<p class="mathjax_ignore">Code-based generation costs vary widely across tasks. Geometry reconstruction, cloth and fluid simulation, and image painting often need limited refinement, while human motion, facial reconstruction, and script-to-film generation need much more compute.</p>

<figure class="ladder l-page mathjax_ignore" id="capability-cost">
<p aria-hidden="true" class="cost-legend"><span><i class="b1"></i>First round</span><span><i class="b2"></i>Further rounds</span></p>
<div aria-label="The test-time cost of each visual capability" class="table-wrap" role="region" tabindex="0"><table class="keep-card"><thead><tr><th scope="col">Category</th><th scope="col">Task</th><th scope="col">Initial cost</th><th scope="col">Total cost</th><th scope="col">Time</th></tr></thead>
<tbody>
<tr><th rowspan="1" scope="rowgroup">Geometry</th><th scope="row">Scene and camera reconstruction <span class="n">(13)</span><span aria-hidden="true" class="cost-bar"><i class="b1" style="--w:3.28%"></i><i class="b2" style="--w:0.09%"></i></span></th><td class="num"><span class="usd">$</span>28</td><td class="num"><span class="usd">$</span>29</td><td class="num">1.9 h</td></tr>
</tbody>
<tbody>
<tr><th rowspan="5" scope="rowgroup">Motion</th><th scope="row">Rigid-body dynamics<span aria-hidden="true" class="cost-bar"><i class="b1" style="--w:2.96%"></i><i class="b2" style="--w:6.83%"></i><em>×3</em></span></th><td class="num"><span class="usd">$</span>25</td><td class="num"><span class="usd">$</span>83</td><td class="num">5.2 h</td></tr>
<tr><th scope="row">Human motion <span class="n">(4)</span><span aria-hidden="true" class="cost-bar"><i class="b1" style="--w:8.65%"></i><i class="b2" style="--w:22.49%"></i><em>×4</em></span></th><td class="num"><span class="usd">$</span>74</td><td class="num"><span class="usd">$</span>266</td><td class="num">11 h</td></tr>
<tr><th scope="row">Cloth simulation<span aria-hidden="true" class="cost-bar"><i class="b1" style="--w:2.43%"></i><i class="b2" style="--w:0.00%"></i></span></th><td class="num"><span class="usd">$</span>21</td><td class="num"><span class="usd">$</span>21</td><td class="num">1.7 h</td></tr>
<tr><th scope="row">Fluid simulation <span class="n">(2)</span><span aria-hidden="true" class="cost-bar"><i class="b1" style="--w:3.54%"></i><i class="b2" style="--w:3.29%"></i></span></th><td class="num"><span class="usd">$</span>30</td><td class="num"><span class="usd">$</span>58</td><td class="num">3.4 h</td></tr>
<tr><th scope="row">Facial reconstruction <span class="n">(2)</span><span aria-hidden="true" class="cost-bar"><i class="b1" style="--w:3.44%"></i><i class="b2" style="--w:7.43%"></i><em>×3</em></span></th><td class="num"><span class="usd">$</span>29</td><td class="num">≥<span class="usd">$</span>93</td><td class="num">6.4 h</td></tr>
</tbody>
<tbody>
<tr><th rowspan="3" scope="rowgroup">Appearance</th><th scope="row">Image painting <span class="n">(2)</span><span aria-hidden="true" class="cost-bar"><i class="b1" style="--w:2.30%"></i><i class="b2" style="--w:0.00%"></i></span></th><td class="num"><span class="usd">$</span>20</td><td class="num"><span class="usd">$</span>20</td><td class="num">2.1 h</td></tr>
<tr><th scope="row">Material and lighting reconstruction <span class="n">(4)</span><span aria-hidden="true" class="cost-bar"><i class="b1" style="--w:4.06%"></i><i class="b2" style="--w:0.84%"></i></span></th><td class="num"><span class="usd">$</span>35</td><td class="num"><span class="usd">$</span>42</td><td class="num">2.4 h</td></tr>
<tr><th scope="row">Gaussian reconstruction<span aria-hidden="true" class="cost-bar"><i class="b1" style="--w:4.27%"></i><i class="b2" style="--w:0.00%"></i></span></th><td class="num"><span class="usd">$</span>36</td><td class="num"><span class="usd">$</span>36</td><td class="num">2.3 h</td></tr>
</tbody>
<tbody>
<tr><th rowspan="3" scope="rowgroup">Generation</th><th scope="row">Image-to-video <span class="n">(5)</span><span aria-hidden="true" class="cost-bar"><i class="b1" style="--w:3.22%"></i><i class="b2" style="--w:75.55%"></i><em>×24</em></span></th><td class="num"><span class="usd">$</span>27</td><td class="num"><span class="usd">$</span>672</td><td class="num">19 h</td></tr>
<tr><th scope="row">Text-to-video <span class="n">(4)</span><span aria-hidden="true" class="cost-bar"><i class="b1" style="--w:2.66%"></i><i class="b2" style="--w:6.30%"></i><em>×3</em></span></th><td class="num"><span class="usd">$</span>23</td><td class="num"><span class="usd">$</span>76</td><td class="num">4.9 h</td></tr>
<tr><th scope="row">Script-to-film<span aria-hidden="true" class="cost-bar"><i class="b1" style="--w:7.21%"></i><i class="b2" style="--w:92.79%"></i><em>×14</em></span></th><td class="num"><span class="usd">$</span>62</td><td class="num">≥<span class="usd">$</span>853</td><td class="num">48 h</td></tr>
</tbody>
<tbody>
<tr><th rowspan="2" scope="rowgroup">Interaction</th><th scope="row">Game reconstruction <span class="n">(2)</span><span aria-hidden="true" class="cost-bar"><i class="b1" style="--w:2.74%"></i><i class="b2" style="--w:24.19%"></i><em>×10</em></span></th><td class="num"><span class="usd">$</span>23</td><td class="num"><span class="usd">$</span>230</td><td class="num">6.6 h</td></tr>
<tr><th scope="row">Game generation <span class="n">(4)</span><span aria-hidden="true" class="cost-bar"><i class="b1" style="--w:5.13%"></i><i class="b2" style="--w:0.00%"></i></span></th><td class="num"><span class="usd">$</span>44</td><td class="num"><span class="usd">$</span>44</td><td class="num">1.8 h</td></tr>
</tbody>
<tbody class="h3-row">
<tr><th rowspan="1" scope="rowgroup">Diffusion</th><th scope="row">MiniMax H3 <span class="n">per round, per minute of video</span></th><td class="num" colspan="2"><span class="usd">$</span>4.80/min</td><td class="num"><span class="nobr">1.6 GPU-h/min</span></td></tr>
</tbody>
</table></div>
<p class="fig-note">MiniMax H3 is priced at its API list rate, <span class="usd">$</span>0.08 per second of 768p video; its time is the generation time on one GB200 per minute of video.</p>
</figure>

<p class="mathjax_ignore">In our experiments, cost depends less on scene complexity than on how well a task can be parameterized and how much it relies on learned visual priors. Building an interactive game can cost less than reconstructing a single face: <span class="usd">$</span>44 against at least <span class="usd">$</span>93.</p>

<h3 class="mathjax_ignore" id="test-time-scaling">Test-time scaling</h3>

<p class="mathjax_ignore">Extra test-time compute works well when errors can be measured and fixed through explicit parameters. Physical dynamics, human motion, and facial reconstruction all benefit from iterative refinement.</p>

<figure aria-label="How close each capability gets as the cost grows" class="scaling-curve l-page mathjax_ignore" id="scaling-curve">
<svg aria-labelledby="sc-title-sc-desk sc-desc-sc-desk" class="sc-desk" role="img" viewbox="0 0 920 380">
<title id="sc-title-sc-desk">How close each capability gets as the cost grows</title>
<desc id="sc-desc-sc-desk">Each line averages the cases of one capability. Physical dynamics (Newton’s cradle, flag, fire, iced tea) levels off just above the same-but-computer-generated level by about $60, and facial expressions (two film close-ups) at that level by about $100. Human motion (ceiling dance, ballet, wushu) levels off a little below it by about $200. The unseen face (brushstrokes and a 3D head from one image) rises slowly and is still below it at $700. Two dashed lines mark diffusion rated on the same cases: for physical dynamics and facial expressions it comes to about the level the code reaches; for human motion and the unseen face it sits higher, close to small differences.</desc>
<line class="sc-grid" x1="150" x2="730" y1="16.0" y2="16.0"></line>
<text class="sc-level" text-anchor="end" x="142" y="20.9">Indistinguishable</text>
<line class="sc-grid" x1="150" x2="730" y1="80.0" y2="80.0"></line>
<text class="sc-level" text-anchor="end" x="142" y="84.9">Small differences</text>
<line class="sc-grid" x1="150" x2="730" y1="144.0" y2="144.0"></line>
<text class="sc-level" text-anchor="end" x="142" y="148.9">Same, but looks CG</text>
<line class="sc-grid" x1="150" x2="730" y1="208.0" y2="208.0"></line>
<text class="sc-level" text-anchor="end" x="142" y="212.9">Recognizable, but off</text>
<line class="sc-grid" x1="150" x2="730" y1="272.0" y2="272.0"></line>
<text class="sc-level" text-anchor="end" x="142" y="276.9">Barely related</text>
<line class="sc-axis" x1="150" x2="730" y1="336" y2="336"></line>
<line class="sc-axis" x1="150.0" x2="150.0" y1="336" y2="341"></line>
<text class="sc-tick" text-anchor="middle" x="150.0" y="357">$0</text>
<line class="sc-axis" x1="232.9" x2="232.9" y1="336" y2="341"></line>
<text class="sc-tick" text-anchor="middle" x="232.9" y="357">$100</text>
<line class="sc-axis" x1="315.7" x2="315.7" y1="336" y2="341"></line>
<text class="sc-tick" text-anchor="middle" x="315.7" y="357">$200</text>
<line class="sc-axis" x1="398.6" x2="398.6" y1="336" y2="341"></line>
<text class="sc-tick" text-anchor="middle" x="398.6" y="357">$300</text>
<line class="sc-axis" x1="481.4" x2="481.4" y1="336" y2="341"></line>
<text class="sc-tick" text-anchor="middle" x="481.4" y="357">$400</text>
<line class="sc-axis" x1="564.3" x2="564.3" y1="336" y2="341"></line>
<text class="sc-tick" text-anchor="middle" x="564.3" y="357">$500</text>
<line class="sc-axis" x1="647.1" x2="647.1" y1="336" y2="341"></line>
<text class="sc-tick" text-anchor="middle" x="647.1" y="357">$600</text>
<line class="sc-axis" x1="730.0" x2="730.0" y1="336" y2="341"></line>
<text class="sc-tick" text-anchor="middle" x="730.0" y="357">$700</text>
<text class="sc-axis-title" text-anchor="middle" x="440" y="376">Cost so far</text>
<path class="sc-line" d="M150.0,336.0 L150.0,335.7 L150.0,335.0 L150.1,333.7 L150.2,331.9 L150.3,329.6 L150.4,326.9 L150.5,323.8 L150.6,320.3 L150.8,316.5 L151.0,312.3 L151.2,307.9 L151.4,303.3 L151.7,298.5 L152.0,293.6 L152.3,288.5 L152.6,283.4 L152.9,278.2 L153.3,272.9 L153.6,267.6 L154.0,262.3 L154.4,257.0 L154.9,251.7 L155.3,246.4 L155.8,241.0 L156.3,235.6 L156.8,230.2 L157.3,224.7 L157.9,219.2 L158.5,213.7 L159.1,208.1 L159.7,202.6 L160.3,197.0 L161.0,191.6 L161.6,186.2 L162.3,181.0 L163.1,176.1 L163.8,171.4 L164.5,167.0 L165.3,163.1 L166.1,159.5 L166.9,156.3 L167.8,153.5 L168.6,151.1 L169.5,149.0 L170.4,147.1 L171.3,145.5 L172.2,144.1 L173.2,142.9 L174.2,141.7 L175.2,140.6 L176.2,139.7 L177.2,138.7 L178.3,137.8 L179.4,137.0 L180.5,136.2 L181.6,135.4 L182.7,134.7 L183.9,134.1 L185.1,133.4 L186.2,132.8 L187.5,132.2 L188.7,131.7 L190.0,131.2 L191.2,130.7 L192.5,130.2 L193.9,129.8 L195.2,129.4 L196.6,129.0 L197.9,128.6 L199.3,128.3 L200.8,128.0 L202.2,127.7 L203.7,127.4 L205.1,127.2 L206.6,127.0 L208.2,126.8 L209.7,126.6 L211.3,126.4 L212.8,126.2 L214.4,126.0 L216.1,125.9 L217.7,125.8 L219.4,125.6 L221.0,125.5 L222.8,125.4 L224.5,125.3 L226.2,125.2 L228.0,125.2 L229.8,125.1 L231.6,125.0 L233.4,125.0 L235.2,124.9 L237.1,124.9 L239.0,124.8 L240.9,124.8 L242.8,124.7 L244.7,124.7 L246.7,124.7 L248.7,124.7 L250.7,124.6 L252.7,124.6 L254.8,124.6 L256.8,124.6 L258.9,124.6 L261.0,124.5 L263.1,124.5 L265.3,124.5 L267.4,124.5 L269.6,124.5 L271.8,124.5 L274.1,124.5 L276.3,124.5 L278.6,124.5 L280.9,124.5 L283.2,124.5 L285.5,124.5 L287.8,124.5 L290.2,124.5 L292.6,124.5 L295.0,124.5 L297.4,124.5 L299.9,124.4 L302.3,124.4 L304.8,124.4 L307.3,124.4 L309.9,124.4 L312.4,124.4 L315.0,124.4 L317.6,124.4 L320.2,124.4 L322.8,124.4 L325.5,124.4 L328.1,124.4 L330.8,124.4 L333.5,124.4 L336.2,124.4 L339.0,124.4 L341.8,124.4 L344.6,124.4 L347.4,124.4 L350.2,124.4 L353.0,124.4 L355.9,124.4 L358.8,124.4 L361.7,124.4 L364.6,124.4 L367.6,124.4 L370.6,124.4 L373.6,124.4 L376.6,124.4 L379.6,124.4 L382.6,124.4 L385.7,124.4 L388.8,124.4 L391.9,124.4 L395.1,124.4 L398.2,124.4 L401.4,124.4 L404.6,124.4 L407.8,124.4 L411.0,124.4 L414.3,124.4 L417.5,124.4 L420.8,124.4 L424.1,124.4 L427.5,124.4 L430.8,124.4 L434.2,124.4 L437.6,124.4 L441.0,124.4 L444.4,124.4 L447.9,124.4 L451.4,124.4 L454.9,124.4 L458.4,124.4 L461.9,124.4 L465.5,124.4 L469.0,124.4 L472.6,124.4 L476.2,124.4 L479.9,124.4 L483.5,124.4 L487.2,124.4 L490.9,124.4 L494.6,124.4 L498.4,124.4 L502.1,124.4 L505.9,124.4 L509.7,124.4 L513.5,124.4 L517.3,124.4 L521.2,124.4 L525.1,124.4 L529.0,124.4 L532.9,124.4 L536.8,124.4 L540.8,124.4 L544.8,124.4 L548.8,124.4 L552.8,124.4 L556.8,124.4 L560.9,124.4 L565.0,124.4 L569.0,124.4 L573.2,124.4 L577.3,124.4 L581.5,124.4 L585.6,124.4 L589.8,124.4 L594.1,124.4 L598.3,124.4 L602.6,124.4 L606.8,124.4 L611.1,124.4 L615.5,124.4 L619.8,124.4 L624.2,124.4 L628.5,124.4 L632.9,124.4 L637.4,124.4 L641.8,124.4 L646.3,124.4 L650.7,124.4 L655.2,124.4 L659.8,124.4 L664.3,124.4 L668.9,124.4 L673.5,124.4 L678.1,124.4 L682.7,124.4 L687.3,124.4 L692.0,124.4 L696.7,124.4 L701.4,124.4 L706.1,124.4 L710.8,124.4 L715.6,124.4 L720.4,124.4 L725.2,124.4 L730.0,124.4" stroke="#2a59c4"></path>
<path class="sc-line" d="M150.0,336.0 L150.0,335.9 L150.0,335.8 L150.1,335.5 L150.2,335.1 L150.3,334.6 L150.4,334.0 L150.5,333.3 L150.6,332.4 L150.8,331.5 L151.0,330.5 L151.2,329.4 L151.4,328.2 L151.7,326.9 L152.0,325.5 L152.3,324.1 L152.6,322.6 L152.9,321.0 L153.3,319.3 L153.6,317.6 L154.0,315.9 L154.4,314.1 L154.9,312.2 L155.3,310.3 L155.8,308.4 L156.3,306.5 L156.8,304.5 L157.3,302.4 L157.9,300.4 L158.5,298.3 L159.1,296.2 L159.7,294.0 L160.3,291.9 L161.0,289.6 L161.6,287.3 L162.3,285.0 L163.1,282.6 L163.8,280.1 L164.5,277.5 L165.3,274.8 L166.1,271.9 L166.9,268.9 L167.8,265.7 L168.6,262.2 L169.5,258.6 L170.4,254.7 L171.3,250.5 L172.2,246.0 L173.2,241.2 L174.2,236.1 L175.2,230.7 L176.2,225.0 L177.2,219.0 L178.3,212.8 L179.4,206.4 L180.5,199.9 L181.6,193.4 L182.7,187.0 L183.9,180.8 L185.1,174.8 L186.2,169.3 L187.5,164.2 L188.7,159.7 L190.0,155.8 L191.2,152.5 L192.5,149.8 L193.9,147.6 L195.2,145.9 L196.6,144.6 L197.9,143.6 L199.3,142.8 L200.8,142.2 L202.2,141.8 L203.7,141.4 L205.1,141.1 L206.6,140.8 L208.2,140.5 L209.7,140.3 L211.3,140.0 L212.8,139.8 L214.4,139.7 L216.1,139.5 L217.7,139.3 L219.4,139.2 L221.0,139.1 L222.8,138.9 L224.5,138.8 L226.2,138.7 L228.0,138.6 L229.8,138.6 L231.6,138.5 L233.4,138.4 L235.2,138.4 L237.1,138.3 L239.0,138.3 L240.9,138.2 L242.8,138.2 L244.7,138.1 L246.7,138.1 L248.7,138.1 L250.7,138.1 L252.7,138.0 L254.8,138.0 L256.8,138.0 L258.9,138.0 L261.0,138.0 L263.1,137.9 L265.3,137.9 L267.4,137.9 L269.6,137.9 L271.8,137.9 L274.1,137.9 L276.3,137.9 L278.6,137.9 L280.9,137.9 L283.2,137.9 L285.5,137.9 L287.8,137.9 L290.2,137.9 L292.6,137.9 L295.0,137.9 L297.4,137.9 L299.9,137.9 L302.3,137.9 L304.8,137.9 L307.3,137.9 L309.9,137.9 L312.4,137.9 L315.0,137.9 L317.6,137.9 L320.2,137.9 L322.8,137.9 L325.5,137.9 L328.1,137.9 L330.8,137.9 L333.5,137.9 L336.2,137.9 L339.0,137.9 L341.8,137.9 L344.6,137.9 L347.4,137.9 L350.2,137.9 L353.0,137.9 L355.9,137.9 L358.8,137.9 L361.7,137.9 L364.6,137.9 L367.6,137.9 L370.6,137.9 L373.6,137.9 L376.6,137.9 L379.6,137.9 L382.6,137.9 L385.7,137.9 L388.8,137.9 L391.9,137.9 L395.1,137.9 L398.2,137.9 L401.4,137.9 L404.6,137.9 L407.8,137.9 L411.0,137.9 L414.3,137.9 L417.5,137.9 L420.8,137.9 L424.1,137.9 L427.5,137.9 L430.8,137.9 L434.2,137.9 L437.6,137.9 L441.0,137.9 L444.4,137.9 L447.9,137.9 L451.4,137.9 L454.9,137.9 L458.4,137.9 L461.9,137.9 L465.5,137.9 L469.0,137.9 L472.6,137.9 L476.2,137.9 L479.9,137.9 L483.5,137.9 L487.2,137.9 L490.9,137.9 L494.6,137.9 L498.4,137.9 L502.1,137.9 L505.9,137.9 L509.7,137.9 L513.5,137.9 L517.3,137.9 L521.2,137.9 L525.1,137.9 L529.0,137.9 L532.9,137.9 L536.8,137.9 L540.8,137.9 L544.8,137.9 L548.8,137.9 L552.8,137.9 L556.8,137.9 L560.9,137.9 L565.0,137.9 L569.0,137.9 L573.2,137.9 L577.3,137.9 L581.5,137.9 L585.6,137.9 L589.8,137.9 L594.1,137.9 L598.3,137.9 L602.6,137.9 L606.8,137.9 L611.1,137.9 L615.5,137.9 L619.8,137.9 L624.2,137.9 L628.5,137.9 L632.9,137.9 L637.4,137.9 L641.8,137.9 L646.3,137.9 L650.7,137.9 L655.2,137.9 L659.8,137.9 L664.3,137.9 L668.9,137.9 L673.5,137.9 L678.1,137.9 L682.7,137.9 L687.3,137.9 L692.0,137.9 L696.7,137.9 L701.4,137.9 L706.1,137.9 L710.8,137.9 L715.6,137.9 L720.4,137.9 L725.2,137.9 L730.0,137.9" stroke="#008a17"></path>
<path class="sc-line" d="M150.0,336.0 L150.0,335.9 L150.0,335.4 L150.1,334.7 L150.2,333.6 L150.3,332.1 L150.4,330.3 L150.5,328.2 L150.6,325.7 L150.8,322.9 L151.0,319.9 L151.2,316.6 L151.4,313.0 L151.7,309.2 L152.0,305.3 L152.3,301.2 L152.6,297.0 L152.9,292.7 L153.3,288.4 L153.6,284.0 L154.0,279.6 L154.4,275.2 L154.9,270.8 L155.3,266.5 L155.8,262.3 L156.3,258.1 L156.8,254.0 L157.3,250.1 L157.9,246.2 L158.5,242.5 L159.1,238.9 L159.7,235.4 L160.3,232.0 L161.0,228.8 L161.6,225.7 L162.3,222.7 L163.1,219.8 L163.8,217.1 L164.5,214.5 L165.3,212.0 L166.1,209.6 L166.9,207.3 L167.8,205.1 L168.6,203.0 L169.5,201.1 L170.4,199.2 L171.3,197.4 L172.2,195.7 L173.2,194.1 L174.2,192.6 L175.2,191.1 L176.2,189.7 L177.2,188.4 L178.3,187.2 L179.4,186.0 L180.5,184.8 L181.6,183.8 L182.7,182.7 L183.9,181.7 L185.1,180.8 L186.2,179.9 L187.5,179.1 L188.7,178.3 L190.0,177.5 L191.2,176.7 L192.5,176.0 L193.9,175.3 L195.2,174.6 L196.6,174.0 L197.9,173.4 L199.3,172.8 L200.8,172.2 L202.2,171.7 L203.7,171.2 L205.1,170.6 L206.6,170.2 L208.2,169.7 L209.7,169.2 L211.3,168.8 L212.8,168.4 L214.4,167.9 L216.1,167.5 L217.7,167.2 L219.4,166.8 L221.0,166.5 L222.8,166.1 L224.5,165.8 L226.2,165.5 L228.0,165.2 L229.8,164.9 L231.6,164.6 L233.4,164.4 L235.2,164.1 L237.1,163.9 L239.0,163.6 L240.9,163.4 L242.8,163.2 L244.7,163.0 L246.7,162.8 L248.7,162.6 L250.7,162.5 L252.7,162.3 L254.8,162.1 L256.8,162.0 L258.9,161.8 L261.0,161.7 L263.1,161.6 L265.3,161.5 L267.4,161.4 L269.6,161.2 L271.8,161.1 L274.1,161.0 L276.3,161.0 L278.6,160.9 L280.9,160.8 L283.2,160.7 L285.5,160.6 L287.8,160.6 L290.2,160.5 L292.6,160.5 L295.0,160.4 L297.4,160.3 L299.9,160.3 L302.3,160.2 L304.8,160.2 L307.3,160.2 L309.9,160.1 L312.4,160.1 L315.0,160.1 L317.6,160.0 L320.2,160.0 L322.8,160.0 L325.5,159.9 L328.1,159.9 L330.8,159.9 L333.5,159.9 L336.2,159.9 L339.0,159.8 L341.8,159.8 L344.6,159.8 L347.4,159.8 L350.2,159.8 L353.0,159.8 L355.9,159.8 L358.8,159.8 L361.7,159.7 L364.6,159.7 L367.6,159.7 L370.6,159.7 L373.6,159.7 L376.6,159.7 L379.6,159.7 L382.6,159.7 L385.7,159.7 L388.8,159.7 L391.9,159.7 L395.1,159.7 L398.2,159.7 L401.4,159.7 L404.6,159.7 L407.8,159.7 L411.0,159.7 L414.3,159.7 L417.5,159.7 L420.8,159.7 L424.1,159.7 L427.5,159.7 L430.8,159.7 L434.2,159.7 L437.6,159.7 L441.0,159.7 L444.4,159.6 L447.9,159.6 L451.4,159.6 L454.9,159.6 L458.4,159.6 L461.9,159.6 L465.5,159.6 L469.0,159.6 L472.6,159.6 L476.2,159.6 L479.9,159.6 L483.5,159.6 L487.2,159.6 L490.9,159.6 L494.6,159.6 L498.4,159.6 L502.1,159.6 L505.9,159.6 L509.7,159.6 L513.5,159.6 L517.3,159.6 L521.2,159.6 L525.1,159.6 L529.0,159.6 L532.9,159.6 L536.8,159.6 L540.8,159.6 L544.8,159.6 L548.8,159.6 L552.8,159.6 L556.8,159.6 L560.9,159.6 L565.0,159.6 L569.0,159.6 L573.2,159.6 L577.3,159.6 L581.5,159.6 L585.6,159.6 L589.8,159.6 L594.1,159.6 L598.3,159.6 L602.6,159.6 L606.8,159.6 L611.1,159.6 L615.5,159.6 L619.8,159.6 L624.2,159.6 L628.5,159.6 L632.9,159.6 L637.4,159.6 L641.8,159.6 L646.3,159.6 L650.7,159.6 L655.2,159.6 L659.8,159.6 L664.3,159.6 L668.9,159.6 L673.5,159.6 L678.1,159.6 L682.7,159.6 L687.3,159.6 L692.0,159.6 L696.7,159.6 L701.4,159.6 L706.1,159.6 L710.8,159.6 L715.6,159.6 L720.4,159.6 L725.2,159.6 L730.0,159.6" stroke="#e24d8b"></path>
<path class="sc-line" d="M150.0,336.0 L150.0,336.0 L150.0,335.9 L150.1,335.9 L150.2,335.8 L150.3,335.7 L150.4,335.5 L150.5,335.4 L150.6,335.2 L150.8,335.0 L151.0,334.7 L151.2,334.5 L151.4,334.2 L151.7,333.9 L152.0,333.5 L152.3,333.2 L152.6,332.8 L152.9,332.4 L153.3,331.9 L153.6,331.5 L154.0,331.0 L154.4,330.5 L154.9,330.0 L155.3,329.4 L155.8,328.9 L156.3,328.3 L156.8,327.7 L157.3,327.0 L157.9,326.4 L158.5,325.7 L159.1,325.0 L159.7,324.3 L160.3,323.5 L161.0,322.8 L161.6,322.0 L162.3,321.2 L163.1,320.4 L163.8,319.6 L164.5,318.7 L165.3,317.9 L166.1,317.0 L166.9,316.1 L167.8,315.2 L168.6,314.2 L169.5,313.3 L170.4,312.3 L171.3,311.4 L172.2,310.4 L173.2,309.4 L174.2,308.4 L175.2,307.3 L176.2,306.3 L177.2,305.3 L178.3,304.2 L179.4,303.1 L180.5,302.0 L181.6,301.0 L182.7,299.9 L183.9,298.7 L185.1,297.6 L186.2,296.5 L187.5,295.4 L188.7,294.2 L190.0,293.1 L191.2,291.9 L192.5,290.8 L193.9,289.6 L195.2,288.4 L196.6,287.2 L197.9,286.1 L199.3,284.9 L200.8,283.7 L202.2,282.5 L203.7,281.3 L205.1,280.1 L206.6,278.9 L208.2,277.7 L209.7,276.5 L211.3,275.3 L212.8,274.1 L214.4,272.9 L216.1,271.7 L217.7,270.5 L219.4,269.3 L221.0,268.1 L222.8,266.9 L224.5,265.7 L226.2,264.5 L228.0,263.4 L229.8,262.2 L231.6,261.0 L233.4,259.8 L235.2,258.6 L237.1,257.5 L239.0,256.3 L240.9,255.1 L242.8,254.0 L244.7,252.8 L246.7,251.7 L248.7,250.6 L250.7,249.4 L252.7,248.3 L254.8,247.2 L256.8,246.1 L258.9,245.0 L261.0,243.9 L263.1,242.8 L265.3,241.7 L267.4,240.6 L269.6,239.5 L271.8,238.5 L274.1,237.4 L276.3,236.4 L278.6,235.3 L280.9,234.3 L283.2,233.3 L285.5,232.3 L287.8,231.3 L290.2,230.3 L292.6,229.3 L295.0,228.3 L297.4,227.4 L299.9,226.4 L302.3,225.5 L304.8,224.5 L307.3,223.6 L309.9,222.7 L312.4,221.8 L315.0,220.9 L317.6,220.0 L320.2,219.1 L322.8,218.3 L325.5,217.4 L328.1,216.6 L330.8,215.7 L333.5,214.9 L336.2,214.1 L339.0,213.3 L341.8,212.5 L344.6,211.7 L347.4,210.9 L350.2,210.1 L353.0,209.4 L355.9,208.6 L358.8,207.9 L361.7,207.2 L364.6,206.4 L367.6,205.7 L370.6,205.0 L373.6,204.3 L376.6,203.7 L379.6,203.0 L382.6,202.3 L385.7,201.7 L388.8,201.0 L391.9,200.4 L395.1,199.8 L398.2,199.2 L401.4,198.6 L404.6,198.0 L407.8,197.4 L411.0,196.8 L414.3,196.2 L417.5,195.7 L420.8,195.1 L424.1,194.6 L427.5,194.0 L430.8,193.5 L434.2,193.0 L437.6,192.5 L441.0,192.0 L444.4,191.5 L447.9,191.0 L451.4,190.5 L454.9,190.1 L458.4,189.6 L461.9,189.1 L465.5,188.7 L469.0,188.3 L472.6,187.8 L476.2,187.4 L479.9,187.0 L483.5,186.6 L487.2,186.2 L490.9,185.8 L494.6,185.4 L498.4,185.0 L502.1,184.6 L505.9,184.3 L509.7,183.9 L513.5,183.6 L517.3,183.2 L521.2,182.9 L525.1,182.5 L529.0,182.2 L532.9,181.9 L536.8,181.6 L540.8,181.2 L544.8,180.9 L548.8,180.6 L552.8,180.3 L556.8,180.0 L560.9,179.8 L565.0,179.5 L569.0,179.2 L573.2,178.9 L577.3,178.7 L581.5,178.4 L585.6,178.2 L589.8,177.9 L594.1,177.7 L598.3,177.4 L602.6,177.2 L606.8,177.0 L611.1,176.8 L615.5,176.5 L619.8,176.3 L624.2,176.1 L628.5,175.9 L632.9,175.7 L637.4,175.5 L641.8,175.3 L646.3,175.1 L650.7,174.9 L655.2,174.7 L659.8,174.6 L664.3,174.4 L668.9,174.2 L673.5,174.0 L678.1,173.9 L682.7,173.7 L687.3,173.6 L692.0,173.4 L696.7,173.2 L701.4,173.1 L706.1,173.0 L710.8,172.8 L715.6,172.7 L720.4,172.5 L725.2,172.4 L730.0,172.3" stroke="#f2a600"></path>
<line class="sc-ref" style="stroke:#2a59c4;stroke-dasharray:7 13;stroke-dashoffset:0" x1="150" x2="730" y1="138.0" y2="138.0"></line>
<line class="sc-ref" style="stroke:#008a17;stroke-dasharray:7 13;stroke-dashoffset:-10" x1="150" x2="730" y1="130.0" y2="130.0"></line>
<line class="sc-ref" style="stroke:#e24d8b;stroke-dasharray:7 13;stroke-dashoffset:0" x1="150" x2="730" y1="98.0" y2="98.0"></line>
<line class="sc-ref" style="stroke:#f2a600;stroke-dasharray:7 13;stroke-dashoffset:-10" x1="150" x2="730" y1="92.0" y2="92.0"></line>
<text class="sc-ref-label" font-size="12" x="156" y="88.0">Diffusion</text>
<text class="sc-label" fill="#17181b" x="740" y="129.3"><tspan fill="#2a59c4">■</tspan> Physical dynamics</text>
<text class="sc-label" fill="#17181b" x="740" y="147.5"><tspan fill="#008a17">■</tspan> Facial expressions</text>
<text class="sc-label" fill="#17181b" x="740" y="165.7"><tspan fill="#e24d8b">■</tspan> Human motion</text>
<text class="sc-label" fill="#17181b" x="740" y="183.9"><tspan fill="#f2a600">■</tspan> Unseen face</text>
</svg>
<svg aria-labelledby="sc-title-sc-mob sc-desc-sc-mob" class="sc-mob" role="img" viewbox="0 0 360 300">
<title id="sc-title-sc-mob">How close each capability gets as the cost grows</title>
<desc id="sc-desc-sc-mob">Each line averages the cases of one capability. Physical dynamics (Newton’s cradle, flag, fire, iced tea) levels off just above the same-but-computer-generated level by about $60, and facial expressions (two film close-ups) at that level by about $100. Human motion (ceiling dance, ballet, wushu) levels off a little below it by about $200. The unseen face (brushstrokes and a 3D head from one image) rises slowly and is still below it at $700. Two dashed lines mark diffusion rated on the same cases: for physical dynamics and facial expressions it comes to about the level the code reaches; for human motion and the unseen face it sits higher, close to small differences.</desc>
<line class="sc-grid" x1="60" x2="260" y1="14.0" y2="14.0"></line>
<text class="sc-level" text-anchor="end" x="52" y="18.2">Identical</text>
<line class="sc-grid" x1="60" x2="260" y1="63.2" y2="63.2"></line>
<text class="sc-level" text-anchor="end" x="52" y="67.4">Close</text>
<line class="sc-grid" x1="60" x2="260" y1="112.4" y2="112.4"></line>
<text class="sc-level" text-anchor="end" x="52" y="116.6">Looks CG</text>
<line class="sc-grid" x1="60" x2="260" y1="161.6" y2="161.6"></line>
<text class="sc-level" text-anchor="end" x="52" y="165.8">Off</text>
<line class="sc-grid" x1="60" x2="260" y1="210.8" y2="210.8"></line>
<text class="sc-level" text-anchor="end" x="52" y="215.0">Barely</text>
<line class="sc-axis" x1="60" x2="260" y1="260" y2="260"></line>
<line class="sc-axis" x1="60.0" x2="60.0" y1="260" y2="265"></line>
<text class="sc-tick" text-anchor="middle" x="60.0" y="279">$0</text>
<line class="sc-axis" x1="88.6" x2="88.6" y1="260" y2="265"></line>
<line class="sc-axis" x1="117.1" x2="117.1" y1="260" y2="265"></line>
<text class="sc-tick" text-anchor="middle" x="117.1" y="279">$200</text>
<line class="sc-axis" x1="145.7" x2="145.7" y1="260" y2="265"></line>
<line class="sc-axis" x1="174.3" x2="174.3" y1="260" y2="265"></line>
<text class="sc-tick" text-anchor="middle" x="174.3" y="279">$400</text>
<line class="sc-axis" x1="202.9" x2="202.9" y1="260" y2="265"></line>
<line class="sc-axis" x1="231.4" x2="231.4" y1="260" y2="265"></line>
<text class="sc-tick" text-anchor="middle" x="231.4" y="279">$600</text>
<line class="sc-axis" x1="260.0" x2="260.0" y1="260" y2="265"></line>
<text class="sc-axis-title" text-anchor="middle" x="160" y="296">Cost so far</text>
<path class="sc-line" d="M60.0,260.0 L60.0,259.8 L60.0,259.2 L60.0,258.2 L60.1,256.8 L60.1,255.1 L60.1,253.0 L60.2,250.6 L60.2,247.9 L60.3,245.0 L60.3,241.8 L60.4,238.4 L60.5,234.9 L60.6,231.2 L60.7,227.4 L60.8,223.5 L60.9,219.5 L61.0,215.5 L61.1,211.5 L61.3,207.4 L61.4,203.4 L61.5,199.3 L61.7,195.2 L61.8,191.1 L62.0,187.0 L62.2,182.8 L62.3,178.7 L62.5,174.5 L62.7,170.2 L62.9,166.0 L63.1,161.7 L63.3,157.4 L63.6,153.2 L63.8,149.0 L64.0,144.8 L64.3,140.9 L64.5,137.0 L64.8,133.5 L65.0,130.1 L65.3,127.1 L65.6,124.3 L65.8,121.9 L66.1,119.7 L66.4,117.8 L66.7,116.2 L67.0,114.8 L67.3,113.6 L67.7,112.5 L68.0,111.5 L68.3,110.6 L68.7,109.8 L69.0,109.1 L69.4,108.3 L69.8,107.7 L70.1,107.0 L70.5,106.4 L70.9,105.8 L71.3,105.3 L71.7,104.8 L72.1,104.3 L72.5,103.8 L72.9,103.3 L73.3,102.9 L73.8,102.5 L74.2,102.2 L74.7,101.8 L75.1,101.5 L75.6,101.2 L76.1,100.9 L76.5,100.6 L77.0,100.3 L77.5,100.1 L78.0,99.9 L78.5,99.7 L79.0,99.5 L79.5,99.3 L80.1,99.1 L80.6,99.0 L81.1,98.8 L81.7,98.7 L82.2,98.6 L82.8,98.5 L83.3,98.4 L83.9,98.3 L84.5,98.2 L85.1,98.1 L85.7,98.0 L86.3,98.0 L86.9,97.9 L87.5,97.9 L88.1,97.8 L88.8,97.8 L89.4,97.7 L90.0,97.7 L90.7,97.7 L91.3,97.6 L92.0,97.6 L92.7,97.6 L93.3,97.5 L94.0,97.5 L94.7,97.5 L95.4,97.5 L96.1,97.5 L96.8,97.5 L97.6,97.5 L98.3,97.4 L99.0,97.4 L99.8,97.4 L100.5,97.4 L101.3,97.4 L102.0,97.4 L102.8,97.4 L103.6,97.4 L104.3,97.4 L105.1,97.4 L105.9,97.4 L106.7,97.4 L107.5,97.4 L108.3,97.4 L109.2,97.4 L110.0,97.4 L110.8,97.4 L111.7,97.4 L112.5,97.4 L113.4,97.4 L114.3,97.4 L115.1,97.4 L116.0,97.4 L116.9,97.4 L117.8,97.4 L118.7,97.4 L119.6,97.4 L120.5,97.4 L121.4,97.4 L122.3,97.4 L123.3,97.4 L124.2,97.4 L125.2,97.4 L126.1,97.4 L127.1,97.4 L128.1,97.4 L129.0,97.4 L130.0,97.4 L131.0,97.4 L132.0,97.4 L133.0,97.4 L134.0,97.4 L135.0,97.4 L136.1,97.4 L137.1,97.4 L138.1,97.4 L139.2,97.4 L140.2,97.4 L141.3,97.4 L142.3,97.4 L143.4,97.4 L144.5,97.4 L145.6,97.4 L146.7,97.4 L147.8,97.4 L148.9,97.4 L150.0,97.4 L151.1,97.4 L152.3,97.4 L153.4,97.4 L154.5,97.4 L155.7,97.4 L156.8,97.4 L158.0,97.4 L159.2,97.4 L160.3,97.4 L161.5,97.4 L162.7,97.4 L163.9,97.4 L165.1,97.4 L166.3,97.4 L167.6,97.4 L168.8,97.4 L170.0,97.4 L171.3,97.4 L172.5,97.4 L173.8,97.4 L175.0,97.4 L176.3,97.4 L177.6,97.4 L178.8,97.4 L180.1,97.4 L181.4,97.4 L182.7,97.4 L184.0,97.4 L185.3,97.4 L186.7,97.4 L188.0,97.4 L189.3,97.4 L190.7,97.4 L192.0,97.4 L193.4,97.4 L194.8,97.4 L196.1,97.4 L197.5,97.4 L198.9,97.4 L200.3,97.4 L201.7,97.4 L203.1,97.4 L204.5,97.4 L205.9,97.4 L207.3,97.4 L208.8,97.4 L210.2,97.4 L211.7,97.4 L213.1,97.4 L214.6,97.4 L216.1,97.4 L217.5,97.4 L219.0,97.4 L220.5,97.4 L222.0,97.4 L223.5,97.4 L225.0,97.4 L226.5,97.4 L228.1,97.4 L229.6,97.4 L231.1,97.4 L232.7,97.4 L234.2,97.4 L235.8,97.4 L237.3,97.4 L238.9,97.4 L240.5,97.4 L242.1,97.4 L243.7,97.4 L245.3,97.4 L246.9,97.4 L248.5,97.4 L250.1,97.4 L251.8,97.4 L253.4,97.4 L255.0,97.4 L256.7,97.4 L258.3,97.4 L260.0,97.4" stroke="#2a59c4"></path>
<path class="sc-line" d="M60.0,260.0 L60.0,260.0 L60.0,259.8 L60.0,259.6 L60.1,259.3 L60.1,258.9 L60.1,258.4 L60.2,257.9 L60.2,257.3 L60.3,256.6 L60.3,255.8 L60.4,254.9 L60.5,254.0 L60.6,253.0 L60.7,252.0 L60.8,250.8 L60.9,249.7 L61.0,248.5 L61.1,247.2 L61.3,245.9 L61.4,244.5 L61.5,243.2 L61.7,241.7 L61.8,240.3 L62.0,238.8 L62.2,237.3 L62.3,235.8 L62.5,234.2 L62.7,232.6 L62.9,231.0 L63.1,229.4 L63.3,227.7 L63.6,226.1 L63.8,224.3 L64.0,222.6 L64.3,220.8 L64.5,218.9 L64.8,217.0 L65.0,215.0 L65.3,212.9 L65.6,210.7 L65.8,208.4 L66.1,205.9 L66.4,203.3 L66.7,200.5 L67.0,197.5 L67.3,194.3 L67.7,190.8 L68.0,187.1 L68.3,183.2 L68.7,179.1 L69.0,174.7 L69.4,170.1 L69.8,165.3 L70.1,160.4 L70.5,155.4 L70.9,150.4 L71.3,145.4 L71.7,140.7 L72.1,136.1 L72.5,131.8 L72.9,128.0 L73.3,124.5 L73.8,121.5 L74.2,118.9 L74.7,116.8 L75.1,115.2 L75.6,113.9 L76.1,112.8 L76.5,112.1 L77.0,111.5 L77.5,111.0 L78.0,110.7 L78.5,110.4 L79.0,110.1 L79.5,109.9 L80.1,109.7 L80.6,109.5 L81.1,109.4 L81.7,109.2 L82.2,109.1 L82.8,108.9 L83.3,108.8 L83.9,108.7 L84.5,108.6 L85.1,108.5 L85.7,108.4 L86.3,108.4 L86.9,108.3 L87.5,108.2 L88.1,108.2 L88.8,108.1 L89.4,108.1 L90.0,108.0 L90.7,108.0 L91.3,108.0 L92.0,107.9 L92.7,107.9 L93.3,107.9 L94.0,107.8 L94.7,107.8 L95.4,107.8 L96.1,107.8 L96.8,107.8 L97.6,107.8 L98.3,107.8 L99.0,107.7 L99.8,107.7 L100.5,107.7 L101.3,107.7 L102.0,107.7 L102.8,107.7 L103.6,107.7 L104.3,107.7 L105.1,107.7 L105.9,107.7 L106.7,107.7 L107.5,107.7 L108.3,107.7 L109.2,107.7 L110.0,107.7 L110.8,107.7 L111.7,107.7 L112.5,107.7 L113.4,107.7 L114.3,107.7 L115.1,107.7 L116.0,107.7 L116.9,107.7 L117.8,107.7 L118.7,107.7 L119.6,107.7 L120.5,107.7 L121.4,107.7 L122.3,107.7 L123.3,107.7 L124.2,107.7 L125.2,107.7 L126.1,107.7 L127.1,107.7 L128.1,107.7 L129.0,107.7 L130.0,107.7 L131.0,107.7 L132.0,107.7 L133.0,107.7 L134.0,107.7 L135.0,107.7 L136.1,107.7 L137.1,107.7 L138.1,107.7 L139.2,107.7 L140.2,107.7 L141.3,107.7 L142.3,107.7 L143.4,107.7 L144.5,107.7 L145.6,107.7 L146.7,107.7 L147.8,107.7 L148.9,107.7 L150.0,107.7 L151.1,107.7 L152.3,107.7 L153.4,107.7 L154.5,107.7 L155.7,107.7 L156.8,107.7 L158.0,107.7 L159.2,107.7 L160.3,107.7 L161.5,107.7 L162.7,107.7 L163.9,107.7 L165.1,107.7 L166.3,107.7 L167.6,107.7 L168.8,107.7 L170.0,107.7 L171.3,107.7 L172.5,107.7 L173.8,107.7 L175.0,107.7 L176.3,107.7 L177.6,107.7 L178.8,107.7 L180.1,107.7 L181.4,107.7 L182.7,107.7 L184.0,107.7 L185.3,107.7 L186.7,107.7 L188.0,107.7 L189.3,107.7 L190.7,107.7 L192.0,107.7 L193.4,107.7 L194.8,107.7 L196.1,107.7 L197.5,107.7 L198.9,107.7 L200.3,107.7 L201.7,107.7 L203.1,107.7 L204.5,107.7 L205.9,107.7 L207.3,107.7 L208.8,107.7 L210.2,107.7 L211.7,107.7 L213.1,107.7 L214.6,107.7 L216.1,107.7 L217.5,107.7 L219.0,107.7 L220.5,107.7 L222.0,107.7 L223.5,107.7 L225.0,107.7 L226.5,107.7 L228.1,107.7 L229.6,107.7 L231.1,107.7 L232.7,107.7 L234.2,107.7 L235.8,107.7 L237.3,107.7 L238.9,107.7 L240.5,107.7 L242.1,107.7 L243.7,107.7 L245.3,107.7 L246.9,107.7 L248.5,107.7 L250.1,107.7 L251.8,107.7 L253.4,107.7 L255.0,107.7 L256.7,107.7 L258.3,107.7 L260.0,107.7" stroke="#008a17"></path>
<path class="sc-line" d="M60.0,260.0 L60.0,259.9 L60.0,259.6 L60.0,259.0 L60.1,258.1 L60.1,257.0 L60.1,255.6 L60.2,254.0 L60.2,252.1 L60.3,249.9 L60.3,247.6 L60.4,245.1 L60.5,242.3 L60.6,239.4 L60.7,236.4 L60.8,233.3 L60.9,230.0 L61.0,226.7 L61.1,223.4 L61.3,220.0 L61.4,216.6 L61.5,213.2 L61.7,209.9 L61.8,206.6 L62.0,203.3 L62.2,200.1 L62.3,197.0 L62.5,193.9 L62.7,191.0 L62.9,188.1 L63.1,185.3 L63.3,182.7 L63.6,180.1 L63.8,177.6 L64.0,175.2 L64.3,172.9 L64.5,170.7 L64.8,168.6 L65.0,166.6 L65.3,164.7 L65.6,162.8 L65.8,161.1 L66.1,159.4 L66.4,157.8 L66.7,156.3 L67.0,154.8 L67.3,153.5 L67.7,152.2 L68.0,150.9 L68.3,149.7 L68.7,148.6 L69.0,147.5 L69.4,146.5 L69.8,145.6 L70.1,144.7 L70.5,143.8 L70.9,143.0 L71.3,142.2 L71.7,141.4 L72.1,140.7 L72.5,140.0 L72.9,139.4 L73.3,138.7 L73.8,138.1 L74.2,137.6 L74.7,137.0 L75.1,136.5 L75.6,136.0 L76.1,135.5 L76.5,135.0 L77.0,134.5 L77.5,134.1 L78.0,133.7 L78.5,133.3 L79.0,132.9 L79.5,132.5 L80.1,132.1 L80.6,131.8 L81.1,131.4 L81.7,131.1 L82.2,130.8 L82.8,130.5 L83.3,130.2 L83.9,129.9 L84.5,129.7 L85.1,129.4 L85.7,129.2 L86.3,128.9 L86.9,128.7 L87.5,128.5 L88.1,128.3 L88.8,128.0 L89.4,127.9 L90.0,127.7 L90.7,127.5 L91.3,127.3 L92.0,127.2 L92.7,127.0 L93.3,126.9 L94.0,126.7 L94.7,126.6 L95.4,126.5 L96.1,126.3 L96.8,126.2 L97.6,126.1 L98.3,126.0 L99.0,125.9 L99.8,125.8 L100.5,125.7 L101.3,125.7 L102.0,125.6 L102.8,125.5 L103.6,125.4 L104.3,125.4 L105.1,125.3 L105.9,125.2 L106.7,125.2 L107.5,125.1 L108.3,125.1 L109.2,125.0 L110.0,125.0 L110.8,125.0 L111.7,124.9 L112.5,124.9 L113.4,124.9 L114.3,124.8 L115.1,124.8 L116.0,124.8 L116.9,124.7 L117.8,124.7 L118.7,124.7 L119.6,124.7 L120.5,124.7 L121.4,124.6 L122.3,124.6 L123.3,124.6 L124.2,124.6 L125.2,124.6 L126.1,124.6 L127.1,124.6 L128.1,124.5 L129.0,124.5 L130.0,124.5 L131.0,124.5 L132.0,124.5 L133.0,124.5 L134.0,124.5 L135.0,124.5 L136.1,124.5 L137.1,124.5 L138.1,124.5 L139.2,124.5 L140.2,124.5 L141.3,124.5 L142.3,124.5 L143.4,124.5 L144.5,124.5 L145.6,124.5 L146.7,124.4 L147.8,124.4 L148.9,124.4 L150.0,124.4 L151.1,124.4 L152.3,124.4 L153.4,124.4 L154.5,124.4 L155.7,124.4 L156.8,124.4 L158.0,124.4 L159.2,124.4 L160.3,124.4 L161.5,124.4 L162.7,124.4 L163.9,124.4 L165.1,124.4 L166.3,124.4 L167.6,124.4 L168.8,124.4 L170.0,124.4 L171.3,124.4 L172.5,124.4 L173.8,124.4 L175.0,124.4 L176.3,124.4 L177.6,124.4 L178.8,124.4 L180.1,124.4 L181.4,124.4 L182.7,124.4 L184.0,124.4 L185.3,124.4 L186.7,124.4 L188.0,124.4 L189.3,124.4 L190.7,124.4 L192.0,124.4 L193.4,124.4 L194.8,124.4 L196.1,124.4 L197.5,124.4 L198.9,124.4 L200.3,124.4 L201.7,124.4 L203.1,124.4 L204.5,124.4 L205.9,124.4 L207.3,124.4 L208.8,124.4 L210.2,124.4 L211.7,124.4 L213.1,124.4 L214.6,124.4 L216.1,124.4 L217.5,124.4 L219.0,124.4 L220.5,124.4 L222.0,124.4 L223.5,124.4 L225.0,124.4 L226.5,124.4 L228.1,124.4 L229.6,124.4 L231.1,124.4 L232.7,124.4 L234.2,124.4 L235.8,124.4 L237.3,124.4 L238.9,124.4 L240.5,124.4 L242.1,124.4 L243.7,124.4 L245.3,124.4 L246.9,124.4 L248.5,124.4 L250.1,124.4 L251.8,124.4 L253.4,124.4 L255.0,124.4 L256.7,124.4 L258.3,124.4 L260.0,124.4" stroke="#e24d8b"></path>
<path class="sc-line" d="M60.0,260.0 L60.0,260.0 L60.0,260.0 L60.0,259.9 L60.1,259.8 L60.1,259.8 L60.1,259.6 L60.2,259.5 L60.2,259.4 L60.3,259.2 L60.3,259.0 L60.4,258.8 L60.5,258.6 L60.6,258.4 L60.7,258.1 L60.8,257.8 L60.9,257.5 L61.0,257.2 L61.1,256.9 L61.3,256.5 L61.4,256.2 L61.5,255.8 L61.7,255.4 L61.8,254.9 L62.0,254.5 L62.2,254.1 L62.3,253.6 L62.5,253.1 L62.7,252.6 L62.9,252.1 L63.1,251.5 L63.3,251.0 L63.6,250.4 L63.8,249.8 L64.0,249.2 L64.3,248.6 L64.5,248.0 L64.8,247.4 L65.0,246.7 L65.3,246.1 L65.6,245.4 L65.8,244.7 L66.1,244.0 L66.4,243.3 L66.7,242.5 L67.0,241.8 L67.3,241.1 L67.7,240.3 L68.0,239.5 L68.3,238.8 L68.7,238.0 L69.0,237.2 L69.4,236.4 L69.8,235.6 L70.1,234.7 L70.5,233.9 L70.9,233.1 L71.3,232.2 L71.7,231.4 L72.1,230.5 L72.5,229.6 L72.9,228.8 L73.3,227.9 L73.8,227.0 L74.2,226.1 L74.7,225.2 L75.1,224.3 L75.6,223.4 L76.1,222.5 L76.5,221.6 L77.0,220.7 L77.5,219.8 L78.0,218.9 L78.5,218.0 L79.0,217.0 L79.5,216.1 L80.1,215.2 L80.6,214.3 L81.1,213.4 L81.7,212.4 L82.2,211.5 L82.8,210.6 L83.3,209.7 L83.9,208.7 L84.5,207.8 L85.1,206.9 L85.7,206.0 L86.3,205.1 L86.9,204.2 L87.5,203.2 L88.1,202.3 L88.8,201.4 L89.4,200.5 L90.0,199.6 L90.7,198.7 L91.3,197.8 L92.0,197.0 L92.7,196.1 L93.3,195.2 L94.0,194.3 L94.7,193.4 L95.4,192.6 L96.1,191.7 L96.8,190.9 L97.6,190.0 L98.3,189.2 L99.0,188.3 L99.8,187.5 L100.5,186.7 L101.3,185.8 L102.0,185.0 L102.8,184.2 L103.6,183.4 L104.3,182.6 L105.1,181.8 L105.9,181.0 L106.7,180.3 L107.5,179.5 L108.3,178.7 L109.2,178.0 L110.0,177.2 L110.8,176.5 L111.7,175.8 L112.5,175.0 L113.4,174.3 L114.3,173.6 L115.1,172.9 L116.0,172.2 L116.9,171.5 L117.8,170.8 L118.7,170.2 L119.6,169.5 L120.5,168.8 L121.4,168.2 L122.3,167.5 L123.3,166.9 L124.2,166.3 L125.2,165.6 L126.1,165.0 L127.1,164.4 L128.1,163.8 L129.0,163.2 L130.0,162.7 L131.0,162.1 L132.0,161.5 L133.0,161.0 L134.0,160.4 L135.0,159.9 L136.1,159.3 L137.1,158.8 L138.1,158.3 L139.2,157.7 L140.2,157.2 L141.3,156.7 L142.3,156.2 L143.4,155.8 L144.5,155.3 L145.6,154.8 L146.7,154.3 L147.8,153.9 L148.9,153.4 L150.0,153.0 L151.1,152.6 L152.3,152.1 L153.4,151.7 L154.5,151.3 L155.7,150.9 L156.8,150.5 L158.0,150.1 L159.2,149.7 L160.3,149.3 L161.5,148.9 L162.7,148.5 L163.9,148.2 L165.1,147.8 L166.3,147.5 L167.6,147.1 L168.8,146.8 L170.0,146.4 L171.3,146.1 L172.5,145.8 L173.8,145.4 L175.0,145.1 L176.3,144.8 L177.6,144.5 L178.8,144.2 L180.1,143.9 L181.4,143.6 L182.7,143.4 L184.0,143.1 L185.3,142.8 L186.7,142.5 L188.0,142.3 L189.3,142.0 L190.7,141.8 L192.0,141.5 L193.4,141.3 L194.8,141.0 L196.1,140.8 L197.5,140.6 L198.9,140.3 L200.3,140.1 L201.7,139.9 L203.1,139.7 L204.5,139.5 L205.9,139.3 L207.3,139.1 L208.8,138.9 L210.2,138.7 L211.7,138.5 L213.1,138.3 L214.6,138.1 L216.1,137.9 L217.5,137.8 L219.0,137.6 L220.5,137.4 L222.0,137.2 L223.5,137.1 L225.0,136.9 L226.5,136.8 L228.1,136.6 L229.6,136.5 L231.1,136.3 L232.7,136.2 L234.2,136.0 L235.8,135.9 L237.3,135.8 L238.9,135.6 L240.5,135.5 L242.1,135.4 L243.7,135.2 L245.3,135.1 L246.9,135.0 L248.5,134.9 L250.1,134.8 L251.8,134.7 L253.4,134.5 L255.0,134.4 L256.7,134.3 L258.3,134.2 L260.0,134.1" stroke="#f2a600"></path>
<line class="sc-ref" style="stroke:#2a59c4;stroke-dasharray:7 13;stroke-dashoffset:0" x1="60" x2="260" y1="107.8" y2="107.8"></line>
<line class="sc-ref" style="stroke:#008a17;stroke-dasharray:7 13;stroke-dashoffset:-10" x1="60" x2="260" y1="101.6" y2="101.6"></line>
<line class="sc-ref" style="stroke:#e24d8b;stroke-dasharray:7 13;stroke-dashoffset:0" x1="60" x2="260" y1="77.0" y2="77.0"></line>
<line class="sc-ref" style="stroke:#f2a600;stroke-dasharray:7 13;stroke-dashoffset:-10" x1="60" x2="260" y1="72.4" y2="72.4"></line>
<text class="sc-ref-label" font-size="10" x="66" y="68.4">Diffusion</text>
<text class="sc-label" fill="#17181b" x="270" y="101.6"><tspan fill="#2a59c4">■</tspan> Physics</text>
<text class="sc-label" fill="#17181b" x="270" y="117.2"><tspan fill="#008a17">■</tspan> Expressions</text>
<text class="sc-label" fill="#17181b" x="270" y="132.8"><tspan fill="#e24d8b">■</tspan> Human motion</text>
<text class="sc-label" fill="#17181b" x="270" y="148.4"><tspan fill="#f2a600">■</tspan> Unseen face</text>
</svg>
<p class="fig-note">Each curve averages two to four cases of one capability, fitted from zero to our ratings of each round. Dashed lines: diffusion on the same cases, in each capability’s color.</p>
</figure>

<details class="data-fold l-page mathjax_ignore"><summary>The ratings behind the curves</summary><div class="reveal">
<div aria-label="Ratings by round" class="table-wrap" role="region" tabindex="0"><table class="keep-card"><thead><tr><th scope="col">Task</th><th scope="col">Round</th><th scope="col">Cost so far</th><th scope="col">Claude</th><th scope="col">Astra</th><th scope="col">Mean</th></tr></thead><tbody>
<tr><th scope="row">Physical dynamics, Newton’s cradle</th><td class="num">1</td><td class="num"><span class="usd">$</span>25</td><td class="num">6</td><td class="num">6.5</td><td class="num">6.25</td></tr>
<tr><th scope="row">Physical dynamics, Newton’s cradle</th><td class="num">2</td><td class="num"><span class="usd">$</span>53</td><td class="num">7.5</td><td class="num">8</td><td class="num">7.75</td></tr>
<tr><th scope="row">Physical dynamics, Newton’s cradle</th><td class="num">3</td><td class="num"><span class="usd">$</span>83</td><td class="num">8.5</td><td class="num">9</td><td class="num">8.75</td></tr>
<tr class="diffusion-row"><th scope="row">Physical dynamics, Newton’s cradle: diffusion (MiniMax H3, video a)</th><td class="num">–</td><td class="num">–</td><td class="num">6</td><td class="num">4.5</td><td class="num">5.25</td></tr>
<tr class="diffusion-row"><th scope="row">Physical dynamics, Newton’s cradle: diffusion (MiniMax H3, video b)</th><td class="num">–</td><td class="num">–</td><td class="num">6</td><td class="num">5</td><td class="num">5.5</td></tr>
<tr><th scope="row">Physical dynamics, flag</th><td class="num">1</td><td class="num"><span class="usd">$</span>21</td><td class="num">6</td><td class="num">7</td><td class="num">6.5</td></tr>
<tr class="diffusion-row"><th scope="row">Physical dynamics, flag: diffusion (MiniMax H3, video a)</th><td class="num">–</td><td class="num">–</td><td class="num">6</td><td class="num">5</td><td class="num">5.5</td></tr>
<tr class="diffusion-row"><th scope="row">Physical dynamics, flag: diffusion (MiniMax H3, video b)</th><td class="num">–</td><td class="num">–</td><td class="num">6.5</td><td class="num">6</td><td class="num">6.25</td></tr>
<tr><th scope="row">Physical dynamics, fire pit</th><td class="num">1</td><td class="num"><span class="usd">$</span>30</td><td class="num">5</td><td class="num">4.5</td><td class="num">4.75</td></tr>
<tr class="diffusion-row"><th scope="row">Physical dynamics, fire pit: diffusion (MiniMax H3, video a)</th><td class="num">–</td><td class="num">–</td><td class="num">6.5</td><td class="num">6</td><td class="num">6.25</td></tr>
<tr class="diffusion-row"><th scope="row">Physical dynamics, fire pit: diffusion (MiniMax H3, video b)</th><td class="num">–</td><td class="num">–</td><td class="num">5.5</td><td class="num">5.5</td><td class="num">5.5</td></tr>
<tr><th scope="row">Physical dynamics, iced tea</th><td class="num">1</td><td class="num"><span class="usd">$</span>22</td><td class="num">5</td><td class="num">7</td><td class="num">6</td></tr>
<tr><th scope="row">Physical dynamics, iced tea</th><td class="num">2</td><td class="num"><span class="usd">$</span>55</td><td class="num">5.5</td><td class="num">8</td><td class="num">6.75</td></tr>
<tr><th scope="row">Physical dynamics, iced tea</th><td class="num">3</td><td class="num"><span class="usd">$</span>112</td><td class="num">5.5</td><td class="num">6.5</td><td class="num">6</td></tr>
<tr class="diffusion-row"><th scope="row">Physical dynamics, iced tea: diffusion (MiniMax H3, video a)</th><td class="num">–</td><td class="num">–</td><td class="num">7</td><td class="num">8.5</td><td class="num">7.75</td></tr>
<tr class="diffusion-row"><th scope="row">Physical dynamics, iced tea: diffusion (MiniMax H3, video b)</th><td class="num">–</td><td class="num">–</td><td class="num">7.5</td><td class="num">7.5</td><td class="num">7.5</td></tr>
<tr><th scope="row">Facial expressions, Tears of Steel close-up</th><td class="num">1</td><td class="num"><span class="usd">$</span>35</td><td class="num">2.5</td><td class="num">4</td><td class="num">3.25</td></tr>
<tr><th scope="row">Facial expressions, Tears of Steel close-up</th><td class="num">2</td><td class="num"><span class="usd">$</span>68</td><td class="num">7.5</td><td class="num">6</td><td class="num">6.75</td></tr>
<tr><th scope="row">Facial expressions, Tears of Steel close-up</th><td class="num">3</td><td class="num"><span class="usd">$</span>119 (est.)</td><td class="num">7</td><td class="num">6</td><td class="num">6.5</td></tr>
<tr class="diffusion-row"><th scope="row">Facial expressions, Tears of Steel close-up: diffusion (MiniMax H3, video a)</th><td class="num">–</td><td class="num">–</td><td class="num">5</td><td class="num">7</td><td class="num">6</td></tr>
<tr class="diffusion-row"><th scope="row">Facial expressions, Tears of Steel close-up: diffusion (MiniMax H3, video b)</th><td class="num">–</td><td class="num">–</td><td class="num">5</td><td class="num">7</td><td class="num">6</td></tr>
<tr><th scope="row">Facial expressions, His Girl Friday close-up</th><td class="num">1</td><td class="num"><span class="usd">$</span>23</td><td class="num">3.5</td><td class="num">4.5</td><td class="num">4</td></tr>
<tr><th scope="row">Facial expressions, His Girl Friday close-up</th><td class="num">2</td><td class="num"><span class="usd">$</span>63</td><td class="num">5</td><td class="num">6</td><td class="num">5.5</td></tr>
<tr><th scope="row">Facial expressions, His Girl Friday close-up</th><td class="num">3</td><td class="num">≥<span class="usd">$</span>109</td><td class="num">5</td><td class="num">6.5</td><td class="num">5.75</td></tr>
<tr class="diffusion-row"><th scope="row">Facial expressions, His Girl Friday close-up: diffusion (MiniMax H3, video a)</th><td class="num">–</td><td class="num">–</td><td class="num">6.5</td><td class="num">7.5</td><td class="num">7</td></tr>
<tr class="diffusion-row"><th scope="row">Facial expressions, His Girl Friday close-up: diffusion (MiniMax H3, video b)</th><td class="num">–</td><td class="num">–</td><td class="num">6</td><td class="num">7.5</td><td class="num">6.75</td></tr>
<tr><th scope="row">Human motion, ceiling dance</th><td class="num">1</td><td class="num"><span class="usd">$</span>29</td><td class="num">5.5</td><td class="num">6</td><td class="num">5.75</td></tr>
<tr><th scope="row">Human motion, ceiling dance</th><td class="num">2</td><td class="num"><span class="usd">$</span>104</td><td class="num">6</td><td class="num">6.5</td><td class="num">6.25</td></tr>
<tr><th scope="row">Human motion, ballet solo, take 1</th><td class="num">1</td><td class="num"><span class="usd">$</span>65</td><td class="num">5.5</td><td class="num">4</td><td class="num">4.75</td></tr>
<tr><th scope="row">Human motion, ballet solo, take 1</th><td class="num">2</td><td class="num"><span class="usd">$</span>122</td><td class="num">5</td><td class="num">4.5</td><td class="num">4.75</td></tr>
<tr><th scope="row">Human motion, ballet solo, take 2</th><td class="num">1</td><td class="num"><span class="usd">$</span>146</td><td class="num">5</td><td class="num">6</td><td class="num">5.5</td></tr>
<tr><th scope="row">Human motion, ballet solo, take 2</th><td class="num">2</td><td class="num"><span class="usd">$</span>409</td><td class="num">4.5</td><td class="num">5.5</td><td class="num">5</td></tr>
<tr class="diffusion-row"><th scope="row">Human motion, ballet solo: diffusion (MiniMax H3, video a)</th><td class="num">–</td><td class="num">–</td><td class="num">8</td><td class="num">7.5</td><td class="num">7.75</td></tr>
<tr class="diffusion-row"><th scope="row">Human motion, ballet solo: diffusion (MiniMax H3, video b)</th><td class="num">–</td><td class="num">–</td><td class="num">8</td><td class="num">8</td><td class="num">8</td></tr>
<tr><th scope="row">Human motion, wushu staff form</th><td class="num">1</td><td class="num"><span class="usd">$</span>82</td><td class="num">4</td><td class="num">5.5</td><td class="num">4.75</td></tr>
<tr><th scope="row">Human motion, wushu staff form</th><td class="num">2</td><td class="num"><span class="usd">$</span>190</td><td class="num">4</td><td class="num">4.5</td><td class="num">4.25</td></tr>
<tr><th scope="row">Human motion, wushu staff form</th><td class="num">3</td><td class="num"><span class="usd">$</span>383</td><td class="num">4.5</td><td class="num">5</td><td class="num">4.75</td></tr>
<tr><th scope="row">Human motion, wushu staff form</th><td class="num">4</td><td class="num">≥<span class="usd">$</span>420</td><td class="num">5</td><td class="num">5.5</td><td class="num">5.25</td></tr>
<tr><th scope="row">Human motion, wushu staff form</th><td class="num">5</td><td class="num">≥<span class="usd">$</span>454</td><td class="num">5.5</td><td class="num">6</td><td class="num">5.75</td></tr>
<tr><th scope="row">Human motion, wushu staff form</th><td class="num">6</td><td class="num">≥<span class="usd">$</span>602</td><td class="num">5.5</td><td class="num">6</td><td class="num">5.75</td></tr>
<tr><th scope="row">Human motion, wushu staff form</th><td class="num">7</td><td class="num">≥<span class="usd">$</span>620</td><td class="num">5.5</td><td class="num">6</td><td class="num">5.75</td></tr>
<tr class="diffusion-row"><th scope="row">Human motion, wushu staff form: diffusion (MiniMax H3, video a)</th><td class="num">–</td><td class="num">–</td><td class="num">7</td><td class="num">7.5</td><td class="num">7.25</td></tr>
<tr class="diffusion-row"><th scope="row">Human motion, wushu staff form: diffusion (MiniMax H3, video b)</th><td class="num">–</td><td class="num">–</td><td class="num">6.5</td><td class="num">7</td><td class="num">6.75</td></tr>
<tr><th scope="row">Unseen face, 2D brushstrokes</th><td class="num">1</td><td class="num"><span class="usd">$</span>30</td><td class="num">1.5</td><td class="num">4</td><td class="num">2.75</td></tr>
<tr><th scope="row">Unseen face, 2D brushstrokes</th><td class="num">2</td><td class="num"><span class="usd">$</span>80</td><td class="num">2</td><td class="num">2.5</td><td class="num">2.25</td></tr>
<tr><th scope="row">Unseen face, 2D brushstrokes</th><td class="num">3</td><td class="num"><span class="usd">$</span>107</td><td class="num">2.5</td><td class="num">3.5</td><td class="num">3</td></tr>
<tr><th scope="row">Unseen face, 2D brushstrokes</th><td class="num">4</td><td class="num"><span class="usd">$</span>149</td><td class="num">2.5</td><td class="num">4</td><td class="num">3.25</td></tr>
<tr><th scope="row">Unseen face, 2D brushstrokes</th><td class="num">5</td><td class="num"><span class="usd">$</span>226</td><td class="num">3</td><td class="num">5</td><td class="num">4</td></tr>
<tr><th scope="row">Unseen face, 2D brushstrokes</th><td class="num">6</td><td class="num"><span class="usd">$</span>337</td><td class="num">4.5</td><td class="num">6</td><td class="num">5.25</td></tr>
<tr><th scope="row">Unseen face, 2D brushstrokes</th><td class="num">7</td><td class="num"><span class="usd">$</span>434</td><td class="num">4</td><td class="num">6</td><td class="num">5</td></tr>
<tr><th scope="row">Unseen face, 2D brushstrokes</th><td class="num">8</td><td class="num"><span class="usd">$</span>559</td><td class="num">4</td><td class="num">6.5</td><td class="num">5.25</td></tr>
<tr class="diffusion-row"><th scope="row">Unseen face, 2D brushstrokes: diffusion (Qwen-Image-Edit)</th><td class="num">–</td><td class="num">–</td><td class="num">7.5</td><td class="num">8.5</td><td class="num">8</td></tr>
<tr><th scope="row">Unseen face, 3D head</th><td class="num">4</td><td class="num">≥<span class="usd">$</span>347</td><td class="num">3.5</td><td class="num">5</td><td class="num">4.25</td></tr>
<tr><th scope="row">Unseen face, 3D head</th><td class="num">5</td><td class="num">≥<span class="usd">$</span>425</td><td class="num">3.5</td><td class="num">5.5</td><td class="num">4.5</td></tr>
<tr><th scope="row">Unseen face, 3D head</th><td class="num">6</td><td class="num">≥<span class="usd">$</span>440</td><td class="num">3.5</td><td class="num">5</td><td class="num">4.25</td></tr>
<tr><th scope="row">Unseen face, 3D head</th><td class="num">7</td><td class="num">≥<span class="usd">$</span>550</td><td class="num">3.5</td><td class="num">6</td><td class="num">4.75</td></tr>
<tr><th scope="row">Unseen face, 3D head</th><td class="num">8</td><td class="num">≥<span class="usd">$</span>662</td><td class="num">3.5</td><td class="num">6.5</td><td class="num">5</td></tr>
<tr><th scope="row">Unseen face, 3D head</th><td class="num">9</td><td class="num">≥<span class="usd">$</span>767</td><td class="num">4</td><td class="num">6.5</td><td class="num">5.25</td></tr>
<tr><th scope="row">Unseen face, 3D head</th><td class="num">10</td><td class="num">≥<span class="usd">$</span>872</td><td class="num">4</td><td class="num">6.5</td><td class="num">5.25</td></tr>
<tr class="diffusion-row"><th scope="row">Unseen face, 3D head: diffusion (Qwen-Image-Edit)</th><td class="num">–</td><td class="num">–</td><td class="num">7.5</td><td class="num">7</td><td class="num">7.25</td></tr>
</tbody></table></div>
<p>Each line is the mean of its cases’ curves, each fitted to that case’s rounds from zero (a one-round case holds its rating). Each round was rated 0–10 for how close it comes to its reference by Claude (Opus 5.5) and by Astra (GPT-6.2), Astra blind to round and cost; the levels on the chart are the rating scale’s words (10, 8, 6, 4, 2). Ballet, wushu and the iced tea are made from a text brief with no reference clip; their frames (close views of the performer for ballet and wushu) were rated for how close they come to real footage of what the brief describes. The unseen face is the turned-away side of a face known from one frontal image, rated against that image for likeness and realism. Diffusion was rated inside the same sets, in the same layout and with the method hidden: two MiniMax H3 videos per case, made from the clip’s first frame and a timed description of it for the rebuilt clips and from the same brief for ballet, wushu and the iced tea, and Qwen-Image-Edit views for the unseen face; the ceiling dance has none. Each dashed line is a capability’s mean over its cases: physical dynamics 6.2, facial expressions 6.4, human motion 7.4 and the unseen face 7.6. The 3D head runs to round 10 (≥<span class="usd">$</span>872), its last round in code alone (later rounds added Qwen-Image-Edit views); the chart stops at <span class="usd">$</span>700. ≥: the cost leaves out a run whose cost was not recorded; est.: costed from tokens.</p></div></details>

<p class="mathjax_ignore">Gains are more limited when closing the remaining gap needs richer visual priors. Even with much more compute, fine-grained facial appearance and natural textures remain hard to reproduce.</p>

<a class="anchor-alias mathjax_ignore" id="efficiency-hybrid"></a>

<h3 class="mathjax_ignore" id="combined-generation">Combined generation</h3>

<p class="mathjax_ignore">Combining LLMs with diffusion models may be more efficient than spending ever more test-time compute to reproduce learned visual priors in code.</p>

<p class="mathjax_ignore">We tested guidance in both directions. Fable gives video models explicit structure and <span class="nobr">motion<d-cite key="lian2023llm,lian2024llm,lin2023videodirectorgpt,goel2024iterative,esser2023structure"></d-cite></span> (<a href="#code-guides-diffusion">combining code and diffusion</a>), and diffusion models supply missing visual information that Fable folds into its programmable <span class="nobr">representations<d-cite key="huang2024blenderalchemy,tang2024lgm,ren2024l4gm"></d-cite></span> (<a href="#guided-rounds">Fable and H3 over several rounds</a>).</p>

<p class="mathjax_ignore">This opens a different scaling path: LLMs handle reasoning, modeling, and control, while diffusion models provide visual priors learned from large-scale data. The key question is how to coordinate the two for better visual quality and control without excessive <span class="nobr">test-time</span> compute.</p>

<div class="compute-takeaway mathjax_ignore">
<a class="anchor-alias" id="cost-takeaway"></a><h3 id="takeaway">Takeaway</h3>
<p>Code-based generation is cost-efficient for many structured visual tasks, but the returns from <span class="nobr">test-time</span> scaling vary across tasks. While <b class="k-code">structured visual information can be recovered and refined efficiently</b>, <b class="k-gen">reproducing rich visual priors remains challenging even with substantially more computation</b>.</p>
</div>

<h2 class="mathjax_ignore" id="conclusion">Conclusion</h2>

<p class="mathjax_ignore">Code-based generation offers precise control, strong prompt following, and structural consistency. Yet realistic filmmaking remains challenging. In <em>Last Train</em>, characters still look computer-generated, and even everyday actions such as peeling an orange lack naturalness.</p>

<a class="anchor-alias mathjax_ignore" id="video-types"></a>

<figure class="ladder l-page mathjax_ignore" id="excel-table"><div aria-label="Where code-based and diffusion-based generation excel" class="table-wrap" role="region" tabindex="0"><table class="keep-card"><thead><tr><th scope="col">Code-based generation</th><th scope="col">Diffusion-based generation</th></tr></thead><tbody><tr><td>Motion graphics and video editing</td><td>Photorealistic video</td></tr><tr><td>Games and interactive worlds</td><td>Realistic human appearance</td></tr><tr><td>Scene and motion reconstruction</td><td>Complex natural textures</td></tr><tr><td>Scripted actions and camera movements</td><td>Natural and expressive motion</td></tr><tr><td>Controllable physical simulation</td><td>Plausible unseen appearance</td></tr><tr><td>Precise editing and reproducibility</td><td>Fine-grained visual details</td></tr></tbody></table></div></figure>

<p class="mathjax_ignore">The real world unfolds naturally, and a camera simply captures it. Code-based generation, however, must construct the mechanisms behind these observations, from human motion and physical interactions to materials and lighting. Diffusion models take a different route: they learn the visual consequences of these processes directly from data.</p>

<p class="mathjax_ignore">Our experiments suggest that Fable 5.2 is approaching a capability ceiling in visual realism, natural motion, and convincing novel views. Even with substantially more time and compute, iterative refinement alone may not overcome these limitations.</p>

<p class="mathjax_ignore"><b>For now, LLMs can take over some video generation tasks, but diffusion models remain essential for realistic visual synthesis and complex natural motion.</b> Can future LLMs acquire these visual and motion priors through further training and express them through code?</p>

<div aria-labelledby="future-poll-question" class="film-poll future-poll mathjax_ignore" id="future-poll" role="radiogroup">
<span id="future-poll-question">Poll: Will future LLMs replace diffusion models for video generation?</span>
<div class="poll-options">
<label><input class="poll-radio" name="future-vote" type="radio" value="yes"/><span><b>Yes</b> — Further training and scaling will eventually close the gap.</span></label>
<label><input class="poll-radio" name="future-vote" type="radio" value="partially"/><span><b>Partially</b> — LLMs will take over some tasks, while diffusion models provide complementary capabilities.</span></label>
<label><input class="poll-radio" name="future-vote" type="radio" value="no"/><span><b>No</b> — Specialized visual generators will remain indispensable.</span></label>
</div>
<p aria-live="polite" class="poll-total"></p>
</div>

<h2 class="mathjax_ignore" id="discussion">Discussion</h2>

<a class="anchor-alias mathjax_ignore" id="looking-forward"></a>

<h3 class="mathjax_ignore" id="creator-s-perspective">Creator’s perspective</h3>

<figure aria-labelledby="looking-forward" class="outlook-figure l-page mathjax_ignore" id="outlook"><input aria-label="Motion graphics" checked="" class="genre-radio" id="genre-0" name="outlook-genre" type="radio"/><input aria-label="Educational videos" class="genre-radio" id="genre-1" name="outlook-genre" type="radio"/><input aria-label="Games &amp; interactive worlds" class="genre-radio" id="genre-2" name="outlook-genre" type="radio"/><input aria-label="Visual effects (VFX)" class="genre-radio" id="genre-3" name="outlook-genre" type="radio"/><input aria-label="Product videos &amp; ads" class="genre-radio" id="genre-4" name="outlook-genre" type="radio"/><input aria-label="Animated films" class="genre-radio" id="genre-5" name="outlook-genre" type="radio"/><input aria-label="Live-action films" class="genre-radio" id="genre-6" name="outlook-genre" type="radio"/><input aria-label="Documentaries &amp; news" class="genre-radio" id="genre-7" name="outlook-genre" type="radio"/>
<div class="outlook-body">
<div class="outlook-wheel-box"><svg aria-labelledby="wheel-title wheel-description" class="outlook-wheel" role="group" viewBox="-48 -24 1040 728" viewbox="66 15 812 636">
<title id="wheel-title">What a creator in each of eight video genres could make with code, with diffusion, or must film</title>
<desc id="wheel-description">Each equal wedge is one genre. The coloured bands show a qualitative judgment of what could be produced with code, supplemented with diffusion, or filmed. Use the arrow keys to explore the genres.</desc>
<defs>
<radialgradient cx="472" cy="340" gradientunits="userSpaceOnUse" id="oc-code" r="262"><stop offset=".313" stop-color="#2a59c4"></stop><stop offset=".66" stop-color="#3e73df"></stop><stop offset="1" stop-color="#6e9ff3"></stop></radialgradient>
<radialgradient cx="472" cy="340" gradientunits="userSpaceOnUse" id="oc-diffusion" r="262"><stop offset=".313" stop-color="#e2692f"></stop><stop offset=".72" stop-color="#ee8a45"></stop><stop offset="1" stop-color="#f8bb75"></stop></radialgradient>
<pattern height="9" id="oc-film" patterntransform="rotate(45)" patternunits="userSpaceOnUse" width="9"><rect fill="#ded9cd" height="9" width="9"></rect><rect fill="#c4bdaf" height="9" width="3.2"></rect></pattern>
<radialgradient cx="472" cy="340" gradientunits="userSpaceOnUse" id="oc-sheen" r="262">
<stop offset="0" stop-color="#fff" stop-opacity="0"><animate attributename="offset" dur="4.2s" keytimes="0;.72;1" repeatcount="indefinite" values=".2;1.02;1.02"></animate></stop>
<stop offset="0" stop-color="#fff" stop-opacity=".42"><animate attributename="offset" dur="4.2s" keytimes="0;.72;1" repeatcount="indefinite" values=".26;1.08;1.08"></animate></stop>
<stop offset="0" stop-color="#fff" stop-opacity="0"><animate attributename="offset" dur="4.2s" keytimes="0;.72;1" repeatcount="indefinite" values=".36;1.18;1.18"></animate></stop>
</radialgradient>
<filter color-interpolation-filters="sRGB" height="150%" id="oc-lift" width="150%" x="-25%" y="-25%"><fedropshadow dx="0" dy="5" flood-color="#1c2a48" flood-opacity=".24" stddeviation="6"></fedropshadow></filter>
</defs>
<g aria-label="Motion graphics" class="outlook-genre" data-index="0" style="--sector-x: 3.83px; --sector-y: -9.24px">
<g class="outlook-band">
<path class="band-code" d="M472.0,78.0 A262.0,262.0 0 0 1 657.3,154.7 L530.0,282.0 A82,82 0 0 0 472.0,258.0 Z" fill="url(#oc-code)"></path>
</g>
<text aria-hidden="true" class="outlook-label" text-anchor="middle" x="580" y="72"><tspan dy="0.00em" x="595.7" y="41.3">Motion graphics</tspan></text>
</g>
<g aria-label="Educational videos" class="outlook-genre" data-index="1" style="--sector-x: 9.24px; --sector-y: -3.83px">
<g class="outlook-band">
<path class="band-code" d="M657.3,154.7 A262.0,262.0 0 0 1 734.0,340.0 L554.0,340.0 A82,82 0 0 0 530.0,282.0 Z" fill="url(#oc-code)"></path>
</g>
<text aria-hidden="true" class="outlook-label" text-anchor="start" x="730" y="217"><tspan dy="-0.24em" x="752.0" y="224.0">Educational</tspan><tspan dy="1.2em" x="752.0">videos</tspan></text>
</g>
<g aria-label="Games &amp; interactive worlds" class="outlook-genre" data-index="2" style="--sector-x: 9.24px; --sector-y: 3.83px">
<g class="outlook-band">
<path class="band-code" d="M689.0,340.0 A217.0,217.0 0 0 1 625.4,493.4 L530.0,398.0 A82,82 0 0 0 554.0,340.0 Z" fill="url(#oc-code)"></path>
<path class="band-rest" d="M734.0,340.0 A262.0,262.0 0 0 1 657.3,525.3 L625.4,493.4 A217.0,217.0 0 0 0 689.0,340.0 Z" fill="url(#oc-diffusion)"></path>
</g>
<text aria-hidden="true" class="outlook-label" text-anchor="start" x="730" y="437"><tspan dy="-0.24em" x="751.9" y="455.9">Games &amp;</tspan><tspan dy="1.2em" x="751.9">interactive worlds</tspan></text>
</g>
<g aria-label="Visual effects (VFX)" class="outlook-genre" data-index="3" style="--sector-x: 3.83px; --sector-y: 9.24px">
<g class="outlook-band">
<path class="band-code" d="M625.4,493.4 A217.0,217.0 0 0 1 472.0,557.0 L472.0,422.0 A82,82 0 0 0 530.0,398.0 Z" fill="url(#oc-code)"></path>
<path class="band-rest" d="M657.3,525.3 A262.0,262.0 0 0 1 472.0,602.0 L472.0,557.0 A217.0,217.0 0 0 0 625.4,493.4 Z" fill="url(#oc-diffusion)"></path>
</g>
<text aria-hidden="true" class="outlook-label" text-anchor="middle" x="585" y="622"><tspan dy="0.72em" x="595.0" y="637.0">Visual effects</tspan><tspan dy="1.2em" x="595.0">(VFX)</tspan></text>
</g>
<g aria-label="Product videos &amp; ads" class="outlook-genre" data-index="4" style="--sector-x: -3.83px; --sector-y: 9.24px">
<g class="outlook-band">
<path class="band-code" d="M472.0,557.0 A217.0,217.0 0 0 1 318.6,493.4 L414.0,398.0 A82,82 0 0 0 472.0,422.0 Z" fill="url(#oc-code)"></path>
<path class="band-rest" d="M472.0,602.0 A262.0,262.0 0 0 1 286.7,525.3 L318.6,493.4 A217.0,217.0 0 0 0 472.0,557.0 Z" fill="url(#oc-diffusion)"></path>
</g>
<text aria-hidden="true" class="outlook-label" text-anchor="middle" x="359" y="622"><tspan dy="0.72em" x="348.6" y="637.9">Product videos</tspan><tspan dy="1.2em" x="348.6">&amp; ads</tspan></text>
</g>
<g aria-label="Animated films" class="outlook-genre" data-index="5" style="--sector-x: -9.24px; --sector-y: 3.83px">
<g class="outlook-band">
<path class="band-code" d="M350.4,461.6 A172.0,172.0 0 0 1 300.0,340.0 L390.0,340.0 A82,82 0 0 0 414.0,398.0 Z" fill="url(#oc-code)"></path>
<path class="band-rest" d="M286.7,525.3 A262.0,262.0 0 0 1 210.0,340.0 L300.0,340.0 A172.0,172.0 0 0 0 350.4,461.6 Z" fill="url(#oc-diffusion)"></path>
</g>
<text aria-hidden="true" class="outlook-label" text-anchor="end" x="215" y="437"><tspan dy="-0.24em" x="192.1" y="455.9">Animated</tspan><tspan dy="1.2em" x="192.1">films</tspan></text>
</g>
<g aria-label="Live-action films" class="outlook-genre" data-index="6" style="--sector-x: -9.24px; --sector-y: -3.83px">
<g class="outlook-band">
<path class="band-code" d="M345.0,340.0 A127.0,127.0 0 0 1 382.2,250.2 L414.0,282.0 A82,82 0 0 0 390.0,340.0 Z" fill="url(#oc-code)"></path>
<path class="band-rest" d="M210.0,340.0 A262.0,262.0 0 0 1 286.7,154.7 L382.2,250.2 A127.0,127.0 0 0 0 345.0,340.0 Z" fill="url(#oc-diffusion)"></path>
</g>
<text aria-hidden="true" class="outlook-label" text-anchor="end" x="215" y="217"><tspan dy="-0.24em" x="192.0" y="224.0">Live-action</tspan><tspan dy="1.2em" x="192.0">films</tspan></text>
</g>
<g aria-label="Documentaries &amp; news" class="outlook-genre" data-index="7" style="--sector-x: -3.83px; --sector-y: -9.24px">
<g class="outlook-band">
<path class="band-code" d="M401.3,269.3 A100.0,100.0 0 0 1 472.0,240.0 L472.0,258.0 A82,82 0 0 0 414.0,282.0 Z" fill="url(#oc-code)"></path>
<path class="band-rest" d="M286.7,154.7 A262.0,262.0 0 0 1 472.0,78.0 L472.0,240.0 A100.0,100.0 0 0 0 401.3,269.3 Z" fill="url(#oc-film)"></path>
</g>
<text aria-hidden="true" class="outlook-label" text-anchor="middle" x="354" y="50"><tspan dy="-1.20em" x="348.5" y="41.7">Documentaries</tspan><tspan dy="1.2em" x="348.5">&amp; news</tspan></text>
</g>
<text aria-hidden="true" class="wheel-center" text-anchor="middle"><tspan x="472" y="335">Video</tspan><tspan x="472" y="361">genres</tspan></text>
</svg><label aria-hidden="true" class="wheel-hot" for="genre-0" style="clip-path: polygon(50.00% 12.91%, 51.70% 12.99%, 53.39% 13.23%, 55.06% 13.62%, 56.72% 14.18%, 58.35% 14.88%, 59.94% 15.74%, 61.48% 16.74%, 62.98% 17.88%, 64.42% 19.16%, 65.80% 20.58%, 67.12% 22.12%, 68.36% 23.77%, 55.30% 42.42%, 54.95% 41.94%, 54.57% 41.50%, 54.17% 41.09%, 53.75% 40.72%, 53.32% 40.39%, 52.87% 40.10%, 52.41% 39.85%, 51.94% 39.65%, 51.46% 39.49%, 50.98% 39.38%, 50.49% 39.31%, 50.00% 39.29%)"></label><label aria-hidden="true" class="wheel-hot is-name" for="genre-0" style="left: 50.95%; top: 4.66%; width: 21.88%; height: 6.00%"></label><label aria-hidden="true" class="wheel-hot" for="genre-1" style="clip-path: polygon(68.36% 23.77%, 69.52% 25.55%, 70.60% 27.42%, 71.59% 29.40%, 72.48% 31.46%, 73.28% 33.60%, 73.99% 35.81%, 74.58% 38.08%, 75.08% 40.40%, 75.46% 42.76%, 75.74% 45.16%, 75.91% 47.57%, 75.96% 50.00%, 57.50% 50.00%, 57.48% 49.30%, 57.44% 48.60%, 57.36% 47.91%, 57.24% 47.23%, 57.10% 46.56%, 56.93% 45.90%, 56.73% 45.26%, 56.50% 44.64%, 56.24% 44.05%, 55.95% 43.48%, 55.64% 42.94%, 55.30% 42.42%)"></label><label aria-hidden="true" class="wheel-hot is-name" for="genre-1" style="left: 76.15%; top: 28.86%; width: 16.28%; height: 10.45%"></label><label aria-hidden="true" class="wheel-hot" for="genre-2" style="clip-path: polygon(75.96% 50.00%, 75.91% 52.43%, 75.74% 54.84%, 75.46% 57.24%, 75.08% 59.60%, 74.58% 61.92%, 73.99% 64.19%, 73.28% 66.40%, 72.48% 68.54%, 71.59% 70.60%, 70.60% 72.58%, 69.52% 74.45%, 68.36% 76.23%, 55.30% 57.58%, 55.64% 57.06%, 55.95% 56.52%, 56.24% 55.95%, 56.50% 55.36%, 56.73% 54.74%, 56.93% 54.10%, 57.10% 53.44%, 57.24% 52.77%, 57.36% 52.09%, 57.44% 51.40%, 57.48% 50.70%, 57.50% 50.00%)"></label><label aria-hidden="true" class="wheel-hot is-name" for="genre-2" style="left: 76.14%; top: 60.71%; width: 24.02%; height: 10.45%"></label><label aria-hidden="true" class="wheel-hot" for="genre-3" style="clip-path: polygon(68.36% 76.23%, 67.12% 77.88%, 65.80% 79.42%, 64.42% 80.84%, 62.98% 82.12%, 61.48% 83.26%, 59.94% 84.26%, 58.35% 85.12%, 56.72% 85.82%, 55.06% 86.38%, 53.39% 86.77%, 51.70% 87.01%, 50.00% 87.09%, 50.00% 60.71%, 50.49% 60.69%, 50.98% 60.62%, 51.46% 60.51%, 51.94% 60.35%, 52.41% 60.15%, 52.87% 59.90%, 53.32% 59.61%, 53.75% 59.28%, 54.17% 58.91%, 54.57% 58.50%, 54.95% 58.06%, 55.30% 57.58%)"></label><label aria-hidden="true" class="wheel-hot is-name" for="genre-3" style="left: 52.48%; top: 89.15%; width: 18.70%; height: 10.45%"></label><label aria-hidden="true" class="wheel-hot" for="genre-4" style="clip-path: polygon(50.00% 87.09%, 48.30% 87.01%, 46.61% 86.77%, 44.94% 86.38%, 43.28% 85.82%, 41.65% 85.12%, 40.06% 84.26%, 38.52% 83.26%, 37.02% 82.12%, 35.58% 80.84%, 34.20% 79.42%, 32.88% 77.88%, 31.64% 76.23%, 44.70% 57.58%, 45.05% 58.06%, 45.43% 58.50%, 45.83% 58.91%, 46.25% 59.28%, 46.68% 59.61%, 47.13% 59.90%, 47.59% 60.15%, 48.06% 60.35%, 48.54% 60.51%, 49.02% 60.62%, 49.51% 60.69%, 50.00% 60.71%)"></label><label aria-hidden="true" class="wheel-hot is-name" for="genre-4" style="left: 27.92%; top: 89.27%; width: 20.42%; height: 10.45%"></label><label aria-hidden="true" class="wheel-hot" for="genre-5" style="clip-path: polygon(31.64% 76.23%, 30.48% 74.45%, 29.40% 72.58%, 28.41% 70.60%, 27.52% 68.54%, 26.72% 66.40%, 26.01% 64.19%, 25.42% 61.92%, 24.92% 59.60%, 24.54% 57.24%, 24.26% 54.84%, 24.09% 52.43%, 24.04% 50.00%, 42.50% 50.00%, 42.52% 50.70%, 42.56% 51.40%, 42.64% 52.09%, 42.76% 52.77%, 42.90% 53.44%, 43.07% 54.10%, 43.27% 54.74%, 43.50% 55.36%, 43.76% 55.95%, 44.05% 56.52%, 44.36% 57.06%, 44.70% 57.58%)"></label><label aria-hidden="true" class="wheel-hot is-name" for="genre-5" style="left: 10.28%; top: 60.71%; width: 13.58%; height: 10.45%"></label><label aria-hidden="true" class="wheel-hot" for="genre-6" style="clip-path: polygon(24.04% 50.00%, 24.09% 47.57%, 24.26% 45.16%, 24.54% 42.76%, 24.92% 40.40%, 25.42% 38.08%, 26.01% 35.81%, 26.72% 33.60%, 27.52% 31.46%, 28.41% 29.40%, 29.40% 27.42%, 30.48% 25.55%, 31.64% 23.77%, 44.70% 42.42%, 44.36% 42.94%, 44.05% 43.48%, 43.76% 44.05%, 43.50% 44.64%, 43.27% 45.26%, 43.07% 45.90%, 42.90% 46.56%, 42.76% 47.23%, 42.64% 47.91%, 42.56% 48.60%, 42.52% 49.30%, 42.50% 50.00%)"></label><label aria-hidden="true" class="wheel-hot is-name" for="genre-6" style="left: 8.17%; top: 28.86%; width: 15.67%; height: 10.45%"></label><label aria-hidden="true" class="wheel-hot" for="genre-7" style="clip-path: polygon(31.64% 23.77%, 32.88% 22.12%, 34.20% 20.58%, 35.58% 19.16%, 37.02% 17.88%, 38.52% 16.74%, 40.06% 15.74%, 41.65% 14.88%, 43.28% 14.18%, 44.94% 13.62%, 46.61% 13.23%, 48.30% 12.99%, 50.00% 12.91%, 50.00% 39.29%, 49.51% 39.31%, 49.02% 39.38%, 48.54% 39.49%, 48.06% 39.65%, 47.59% 39.85%, 47.13% 40.10%, 46.68% 40.39%, 46.25% 40.72%, 45.83% 41.09%, 45.43% 41.50%, 45.05% 41.94%, 44.70% 42.42%)"></label><label aria-hidden="true" class="wheel-hot is-name" for="genre-7" style="left: 27.80%; top: 0.26%; width: 20.66%; height: 10.45%"></label></div>
<div aria-hidden="true" class="outlook-wall outlook-stage">
<label class="wall-tile" data-index="0" for="genre-0"><video autoplay="" loop="" muted="" playsinline="" poster="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/outlook/motion-graphics.jpg' | relative_url }}" preload="metadata" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/outlook/motion-graphics.mp4' | relative_url }}"></video><span class="wall-name">Motion graphics</span></label>
<label class="wall-tile" data-index="1" for="genre-1"><video autoplay="" loop="" muted="" playsinline="" poster="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/outlook/teaching-demos.jpg' | relative_url }}" preload="metadata" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/outlook/teaching-demos.mp4' | relative_url }}"></video><span class="wall-name">Educational videos</span></label>
<label class="wall-tile" data-index="2" for="genre-2"><video autoplay="" loop="" muted="" playsinline="" poster="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/outlook/game-animation.jpg' | relative_url }}" preload="metadata" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/outlook/game-animation.mp4' | relative_url }}"></video><span class="wall-name">Games &amp; interactive worlds</span></label>
<label class="wall-tile" data-index="3" for="genre-3"><video autoplay="" loop="" muted="" playsinline="" poster="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/outlook/visual-effects.jpg' | relative_url }}" preload="metadata" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/outlook/visual-effects.mp4' | relative_url }}"></video><span class="wall-name">Visual effects (VFX)</span></label>
<label class="wall-tile" data-index="4" for="genre-4"><video autoplay="" loop="" muted="" playsinline="" poster="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/outlook/product-ads.jpg' | relative_url }}" preload="metadata" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/outlook/product-ads.mp4' | relative_url }}"></video><span class="wall-name">Product videos &amp; ads</span></label>
<label class="wall-tile" data-index="5" for="genre-5"><video autoplay="" loop="" muted="" playsinline="" poster="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/outlook/animated-dramas.jpg' | relative_url }}" preload="metadata" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/outlook/animated-dramas.mp4' | relative_url }}"></video><span class="wall-name">Animated films</span></label>
<label class="wall-tile" data-index="6" for="genre-6"><video autoplay="" loop="" muted="" playsinline="" poster="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/outlook/live-action-dramas.jpg' | relative_url }}" preload="metadata" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/outlook/live-action-dramas.mp4' | relative_url }}"></video><span class="wall-name">Live-action films</span></label>
<label class="wall-tile" data-index="7" for="genre-7"><video autoplay="" loop="" muted="" playsinline="" poster="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/outlook/documentaries.jpg' | relative_url }}" preload="metadata" src="{{ 'assets/img/2027-04-30-can-llms-replace-video-diffusion/outlook/documentaries.mp4' | relative_url }}"></video><span class="wall-name">Documentaries &amp; news</span></label>
</div>
</div>
<div class="outlook-text" id="outlook-detail">
<div class="outlook-text-head"><div class="genre-heads"><div class="genre-head" data-index="0"><p class="genre-name">Motion graphics</p><p class="outlook-split"><span class="split-main"><span class="share-part">Our estimate: 100% code</span></span></p></div><div class="genre-head" data-index="1"><p class="genre-name">Educational videos</p><p class="outlook-split"><span class="split-main"><span class="share-part">Our estimate: 100% code</span></span></p></div><div class="genre-head" data-index="2"><p class="genre-name">Games &amp; interactive worlds</p><p class="outlook-split"><span class="split-main"><span class="share-part">Our estimate: 75% code</span> · <span class="share-part">25% diffusion</span></span></p></div><div class="genre-head" data-index="3"><p class="genre-name">Visual effects (VFX)</p><p class="outlook-split"><span class="split-main"><span class="share-part">Our estimate: 75% code</span> · <span class="share-part">25% diffusion</span></span></p></div><div class="genre-head" data-index="4"><p class="genre-name">Product videos &amp; ads</p><p class="outlook-split"><span class="split-main"><span class="share-part">Our estimate: 75% code</span> · <span class="share-part">25% diffusion</span></span></p></div><div class="genre-head" data-index="5"><p class="genre-name">Animated films</p><p class="outlook-split"><span class="split-main"><span class="share-part">Our estimate: 50% code</span> · <span class="share-part">50% diffusion</span></span></p></div><div class="genre-head" data-index="6"><p class="genre-name">Live-action films</p><p class="outlook-split"><span class="split-main"><span class="share-part">Our estimate: 25% code</span> · <span class="share-part">75% diffusion</span></span></p></div><div class="genre-head" data-index="7"><p class="genre-name">Documentaries &amp; news</p><p class="outlook-split"><span class="split-main"><span class="share-part">Our estimate: 10% code</span> · <span class="share-part">90% filmed</span></span></p></div></div><div class="outlook-nav"><label aria-hidden="true" class="genre-step" data-index="0" for="genre-7">←</label><label aria-hidden="true" class="genre-step" data-index="0" for="genre-1">→</label><label aria-hidden="true" class="genre-step" data-index="1" for="genre-0">←</label><label aria-hidden="true" class="genre-step" data-index="1" for="genre-2">→</label><label aria-hidden="true" class="genre-step" data-index="2" for="genre-1">←</label><label aria-hidden="true" class="genre-step" data-index="2" for="genre-3">→</label><label aria-hidden="true" class="genre-step" data-index="3" for="genre-2">←</label><label aria-hidden="true" class="genre-step" data-index="3" for="genre-4">→</label><label aria-hidden="true" class="genre-step" data-index="4" for="genre-3">←</label><label aria-hidden="true" class="genre-step" data-index="4" for="genre-5">→</label><label aria-hidden="true" class="genre-step" data-index="5" for="genre-4">←</label><label aria-hidden="true" class="genre-step" data-index="5" for="genre-6">→</label><label aria-hidden="true" class="genre-step" data-index="6" for="genre-5">←</label><label aria-hidden="true" class="genre-step" data-index="6" for="genre-7">→</label><label aria-hidden="true" class="genre-step" data-index="7" for="genre-6">←</label><label aria-hidden="true" class="genre-step" data-index="7" for="genre-0">→</label></div></div>
<div class="genre-texts">
<div class="genre-text" data-index="0" data-rest="none"><p>Code can handle the entire production process, including geometric designs, typography, animation, and transitions.</p><p class="genre-stops"><b>Where code stops:</b> Photorealistic imagery and realistic human characters may require diffusion or filmed material.</p></div>
<div class="genre-text" data-index="1" data-rest="none"><p>Code can create precise, interactive visualizations that remain consistent with underlying mathematical and physical principles.</p><p class="genre-stops"><b>Where code stops:</b> Real-world phenomena that are difficult to model may still require experimental recordings or filmed material.</p></div>
<div class="genre-text" data-index="2" data-rest="diffusion"><p>Code can build playable worlds with explicit environments, game mechanics, physics, and interactive cameras.</p><p class="genre-stops"><b>Where code stops:</b> Realistic characters, natural movements, and complex environmental textures.</p></div>
<div class="genre-text" data-index="3" data-rest="diffusion"><p>Code enables controllable physical simulations, procedural effects, and precise timing.</p><p class="genre-stops"><b>Where code stops:</b> Complex dynamics and fine-grained details, such as water, foam, cloth, and fire.</p></div>
<div class="genre-text" data-index="4" data-rest="diffusion"><p>Code enables precise control over product presentation, camera movements, lighting, and shot composition, with easy editing and reproducibility.</p><p class="genre-stops"><b>Where code stops:</b> Realistic human–product interactions and complex natural appearances.</p></div>
<div class="genre-text" data-index="5" data-rest="diffusion"><p>Code can handle scene construction, choreography, camera work, and narrative structure, with stylized animation reducing the need for photorealistic detail.</p><p class="genre-stops"><b>Where code stops:</b> Natural acting, complex character interactions, and subtle facial expressions.</p></div>
<div class="genre-text" data-index="6" data-rest="diffusion"><p>Code can provide scene structure, staging, camera movements, and action timing, while diffusion supplies realistic appearance and motion.</p><p class="genre-stops"><b>Where code stops:</b> Photorealistic characters, natural human motion, and convincing novel views.</p></div>
<div class="genre-text" data-index="7" data-rest="filmed"><p>Code can automate media retrieval, shot selection, editing, titles, and audio synchronization.</p><p class="genre-stops"><b>Where code stops:</b> Authentic visual evidence must come from verified source material rather than synthetic imagery.</p></div>
</div>
</div>
<div class="outlook-foot">
<ul aria-label="Color key" class="outlook-legend"><li><i aria-hidden="true" class="code-key"></i>Generated through code</li><li><i aria-hidden="true" class="diffusion-key"></i>Appearance from diffusion</li><li><i aria-hidden="true" class="footage-key"></i>Filmed footage</li></ul>
<p class="outlook-note">These percentages reflect our estimates for each genre.</p>
</div>
</figure>

<p class="mathjax_ignore">For creators, the question is not whether to use code or diffusion, but how to combine their strengths. Code is already effective for motion graphics, educational <span class="nobr">videos,<d-cite key="chen2025code2video"></d-cite></span> and the structural aspects of games, visual effects, and advertisements. Diffusion provides realistic appearance and natural motion, while filmed content remains essential for documenting real events. As LLMs improve, they may take on an increasingly larger role in video production.</p>

<h2 class="mathjax_ignore" id="acknowledgements">Acknowledgements</h2>

<p class="credits-lede mathjax_ignore">We thank the teams and open projects whose models, tools, games, and footage made these comparisons possible.</p>

<ul class="ack-list mathjax_ignore">
<li><span class="ack-entity"><a href="https://huggingface.co/MiniMaxAI/MiniMax-H3">MiniMax</a></span><span class="ack-role">Open weights for MiniMax H3, the video diffusion model we compared against and the renderer for the guided films.</span></li>
<li><span class="ack-entity"><a href="https://www.blender.org">Blender Foundation</a></span><span class="ack-role">Blender rendered Fable’s films, and Tears of Steel provided footage for the face tests.</span></li>
<li><span class="ack-entity"><a href="https://arxiv.org/abs/2503.11651">VGGT</a></span><span class="ack-role">Camera and geometry baseline for the reconstruction tests.</span></li>
<li><span class="ack-entity"><a href="https://www.supertux.org">SuperTux</a> + <a href="https://supertuxkart.net">SuperTuxKart</a></span><span class="ack-role">Open-source games that Fable rebuilt into playable games from recordings.</span></li>
<li><span class="ack-entity"><a href="https://vroid.com/en/studio">VRoid Studio</a></span><span class="ack-role">CC0 sample characters modified by Fable for the anime version of Last Train.</span></li>
<li><span class="ack-entity"><a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a></span><span class="ack-role">Map data for the city scenes.</span></li>
<li><span class="ack-entity"><a href="https://github.com/facebookresearch/ava-256">Ava-256</a></span><span class="ack-role">Frontal and profile photographs from Meta for the unseen-face rounds, under CC <span class="nobr">BY-NC</span> 4.0.</span></li> <li><span class="ack-entity"><a href="http://mocap.cs.cmu.edu/">CMU Graphics Lab</a></span><span class="ack-role">The Motion Capture Database behind the wushu motion.</span></li> <li><span class="ack-entity">Other creators</span><span class="ack-role">Films, playthroughs, and clips shown here, credited in each caption; third-party drama and movement footage is used under <span class="nobr">research-use</span> conditions.</span></li>
</ul>

<section aria-labelledby="references-title" class="references mathjax_ignore" id="references">
<h2 id="references-title">References</h2>
<h3>LLMs that write and refine graphics programs</h3>
<ol class="reference-list" start="1">
<li id="ref-1"><span class="ref-cite">Z. Hu, A. Iscen, A. Jain, T. Kipf, Y. Yue, D. A. Ross, C. Schmid and A. Fathi. <a href="https://arxiv.org/abs/2403.01248">SceneCraft: An LLM Agent for Synthesizing 3D Scenes as Blender Code</a>. ICML 2024.</span></li>
<li id="ref-2"><span class="ref-cite">I. Huang, G. Yang and L. Guibas. <a href="https://arxiv.org/abs/2404.17672">BlenderAlchemy: Editing 3D Graphics with Vision-Language Models</a>. ECCV 2024.</span></li>
<li id="ref-3"><span class="ref-cite">P. Kulits, H. Feng, W. Liu, V. Abrevaya and M. J. Black. <a href="https://arxiv.org/abs/2404.15228">Re-Thinking Inverse Graphics With Large Language Models</a>. arXiv 2024.</span></li>
<li id="ref-4"><span class="ref-cite">Y. Chen, K. Q. Lin and M. Z. Shou. <a href="https://arxiv.org/abs/2510.01174">Code2Video: A Code-centric Paradigm for Educational Video Generation</a>. arXiv 2025.</span></li>
</ol>
<h3>Language plans the layout, diffusion renders</h3>
<ol class="reference-list" start="5">
<li id="ref-5"><span class="ref-cite">L. Lian, B. Li, A. Yala and T. Darrell. <a href="https://arxiv.org/abs/2305.13655">LLM-grounded Diffusion: Enhancing Prompt Understanding of Text-to-Image Diffusion Models with Large Language Models</a>. arXiv 2023.</span></li>
<li id="ref-6"><span class="ref-cite">L. Lian, B. Shi, A. Yala, B. Li et al. <a href="https://arxiv.org/abs/2309.17444">LLM-grounded Video Diffusion Models</a>. ICLR 2024.</span></li>
<li id="ref-7"><span class="ref-cite">H. Lin, A. Zala, J. Cho and M. Bansal. <a href="https://arxiv.org/abs/2309.15091">VideoDirectorGPT: Consistent Multi-scene Video Generation via LLM-Guided Planning</a>. arXiv 2023.</span></li>
<li id="ref-8"><span class="ref-cite">P. Goel, K.-C. Wang, C. K. Liu and K. Fatahalian. <a href="https://purvigoel.github.io/iterative-motion-editing/">Iterative Motion Editing with Natural Language</a>. SIGGRAPH 2024.</span></li>
<li id="ref-9"><span class="ref-cite">P. Esser, J. Chiu, P. Atighehchian, J. Granskog and A. Germanidis. <a href="https://arxiv.org/abs/2302.03011">Structure and Content-Guided Video Synthesis with Diffusion Models</a>. ICCV 2023.</span></li>
</ol>
<h3>Images as fitted primitives</h3>
<ol class="reference-list" start="10">
<li id="ref-10"><span class="ref-cite">Z. Huang, W. Heng and S. Zhou. <a href="https://arxiv.org/abs/1903.04411">Learning to Paint With Model-based Deep Reinforcement Learning</a>. ICCV 2019.</span></li>
<li id="ref-11"><span class="ref-cite">X. Zhang, X. Ge, T. Xu, D. He, Y. Wang, H. Qin, G. Lu, J. Geng and J. Zhang. <a href="https://arxiv.org/abs/2403.08551">GaussianImage: 1000 FPS Image Representation and Compression by 2D Gaussian Splatting</a>. ECCV 2024.</span></li>
</ol>
<h3>Faces and views a photo does not show</h3>
<ol class="reference-list" start="12">
<li id="ref-12"><span class="ref-cite">R. Li, K. Bladin, Y. Zhao, C. Chinara, O. Ingraham, P. Xiang, X. Ren, P. Prasad, B. Kishore, J. Xing et al. <a href="https://arxiv.org/abs/2004.03458">Learning Formation of Physically-Based Face Attributes</a>. CVPR 2020.</span></li>
<li id="ref-13"><span class="ref-cite">R. Liu, R. Wu, B. Van Hoorick, P. Tokmakov, S. Zakharov and C. Vondrick. <a href="https://arxiv.org/abs/2303.11328">Zero-1-to-3: Zero-shot One Image to 3D Object</a>. ICCV 2023.</span></li>
<li id="ref-14"><span class="ref-cite">C. Wu, J. Li, J. Zhou, J. Lin, K. Gao, K. Yan, S. Yin, S. Bai, X. Xu, Y. Chen et al. <a href="https://arxiv.org/abs/2508.02324">Qwen-Image Technical Report</a>. arXiv 2025.</span></li>
</ol>
<h3>Learned visual priors</h3>
<ol class="reference-list" start="15">
<li id="ref-15"><span class="ref-cite">T. Brooks, B. Peebles, C. Holmes, W. DePue, Y. Guo, L. Jing, D. Schnurr, J. Taylor, T. Luhman, E. Luhman, C. Ng, R. Wang and A. Ramesh. <a href="https://openai.com/research/video-generation-models-as-world-simulators">Video generation models as world simulators</a>. 2024.</span></li>
</ol>
<h3>Benchmarks</h3>
<ol class="reference-list" start="16">
<li id="ref-16"><span class="ref-cite">FrontierVideo Bench Team. <a href="https://frontiervideo.github.io/">FrontierVideo: Benchmarking Coding Agents for Professional Video Production</a>. arXiv 2026.</span></li>
</ol>
<h3>3D scenes as fitted primitives</h3>
<ol class="reference-list" start="17">
<li id="ref-17"><span class="ref-cite">B. Kerbl, G. Kopanas, T. Leimkühler, G. Drettakis et al. <a href="https://repo-sam.inria.fr/fungraph/3d-gaussian-splatting/">3D Gaussian Splatting for Real-Time Radiance Field Rendering</a>. ACM Transactions on Graphics 2023.</span></li>
</ol>
<h3>Learned priors that output primitives</h3>
<ol class="reference-list" start="18">
<li id="ref-18"><span class="ref-cite">J. Tang, Z. Chen, X. Chen, T. Wang, G. Zeng and Z. Liu. <a href="https://arxiv.org/abs/2402.05054">LGM: Large Multi-View Gaussian Model for High-Resolution 3D Content Creation</a>. ECCV 2024.</span></li>
<li id="ref-19"><span class="ref-cite">J. Ren, K. Xie, A. Mirzaei, H. Liang, X. Zeng, K. Kreis, Z. Liu, A. Torralba, S. Fidler, S. W. Kim et al. <a href="https://arxiv.org/abs/2406.10324">L4GM: Large 4D Gaussian Reconstruction Model</a>. NeurIPS 2024.</span></li>
</ol>
<h3>Scenes with known geometry</h3>
<ol class="reference-list" start="20">
<li id="ref-20"><span class="ref-cite">J. Sturm, N. Engelhard, F. Endres, W. Burgard and D. Cremers. <a href="https://cvg.cit.tum.de/data/datasets/rgbd-dataset">A Benchmark for the Evaluation of RGB-D SLAM Systems</a>. IROS 2012.</span></li>
<li id="ref-21"><span class="ref-cite">J. Wang, M. Chen, N. Karaev, A. Vedaldi, C. Rupprecht and D. Novotny. <a href="https://arxiv.org/abs/2503.11651">VGGT: Visual Geometry Grounded Transformer</a>. CVPR 2025.</span></li>
</ol>
<h3>Objects with known lighting</h3>
<ol class="reference-list" start="22">
<li id="ref-22"><span class="ref-cite">I. Liu, L. Chen, Z. Fu, L. Wu, H. Jin, Z. Li, C. M. R. Wong, Y. Xu, R. Ramamoorthi, Z. Xu et al. <a href="https://arxiv.org/abs/2309.07921">OpenIllumination: A Multi-Illumination Dataset for Inverse Rendering Evaluation on Real Objects</a>. NeurIPS 2023.</span></li>
</ol>
<h3>Guides for video models</h3>
<ol class="reference-list" start="23">
<li id="ref-23"><span class="ref-cite">NVIDIA, H. Abu Alhaija, J. Alvarez, M. Bala, T. Cai, T. Cao, L. Cha, J. Chen, M. Chen, F. Ferroni, S. Fidler, D. Fox, Y. Ge, J. Gu, A. Hassani, M. Isaev, P. Jannaty, S. Lan, T. Lasser, H. Ling, M.-Y. Liu, X. Liu, Y. Lu, A. Luo, Q. Ma, H. Mao, F. Ramos, X. Ren, T. Shen, S. Tang, T.-C. Wang, J. Wu, J. Xu, S. Xu, K. Xie, Y. Ye, X. Yang, X. Zeng and Y. Zeng. <a href="https://arxiv.org/abs/2503.14492">Cosmos-Transfer1: Conditional World Generation with Adaptive Multimodal Control</a>. arXiv 2025.</span></li>
<li id="ref-24"><span class="ref-cite">Y. Lu, T. Ye, Y. Li, S. Xue, H. Liu, S. Han and E. Xie. <a href="https://nvlabs.github.io/Sana/Sol-Engine/StreamRender-H3/">StreamRender-H3: Interactive Coding Worlds with Real-time Streaming Diffusion Render</a>. NVIDIA Research project page, 2026.</span></li>
</ol>
</section>
