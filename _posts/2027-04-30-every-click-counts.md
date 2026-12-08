---
layout: distill
title: "Every Click Counts: Reproducing Dreamer 4 at a Small Scale"
description: "We reproduce all four training stages of Dreamer 4 in Minecraft with an 80M tokenizer and a 320M dynamics model, each one fifth of its original size. Our experiments show that reconstruction metrics can overlook task-critical visual details and that better video predictions do not necessarily lead to better policies. Across 100 matched worlds, moving about 2% of imagination starts from task events to earlier crafting decisions raises one-hour wooden-pickaxe acquisition from 13% to 37%, compared with 34% for imitation alone."
date: "2027-04-30"
future: true
htmlwidgets: true
authors:
  - name: Anonymous
bibliography: 2027-04-30-every-click-counts.bib
scholar:
  source: assets/bibliography
  bibliography: 2027-04-30-every-click-counts.bib
  style: ieee
  group_by: none
  details_link: false
  bibliography_class: study-bibliography
  bibliography_template: >-
    <a id="{{ key }}" href="{{ entry.url | escape }}">{{ entry.title | escape }}</a>.
    {{ entry.author_0_last }}{% if entry.author_array.size == 2 %} and {{ entry.author_1_last }}{% elsif entry.author_array.size > 2 %} et al.{% endif %} ({{ entry.year }}).
toc:
  - name: Experimental setup
  - name: Data and evaluation
  - name: Tokenizer
  - name: Dynamics
  - name: Agent fine-tuning
  - name: Imagination
  - name: Conclusion
  - name: References
_styles: |
  .dreamer-study {
        --study-label: #345274;
        --study-result: #12366e;
        --study-table-head: #edf3fa;
        --study-table-selection: #e7effa;
        --paper: #fff;
        --surface: #ffffff;
        --ink: #12243e;
        --muted: #465a75;
        --line: #cdd8e8;
        --dark: #0a1a39;
        --light: #edf4ff;
        --accent: #173f83;
        --hero-accent: #a9caff;
        --variant: #5b497f;
        --secondary: #3c659b;
        --chart-control: #61748a;
        --chart-blue: #3266a7;
        --chart-violet: #626092;
        --chart-steel: #416d90;
        --chart-divider: #8c9fb7;
        --sans: "Helvetica Neue", Helvetica, Arial, system-ui, sans-serif;
        --mono: ui-monospace, "SFMono-Regular", Consolas, monospace;
        --gutter: clamp(1rem, 4vw, 2.5rem);
        --reading-width: 44rem;
        --figure-width: 56rem;
        --section-gap: clamp(1.7rem, 3.8vw, 2.5rem);}
  .dreamer-study * {box-sizing: border-box;}
  .dreamer-study a {color: inherit; text-underline-offset: .2em;}
  .dreamer-study :focus-visible {outline: 3px solid #2d61b2; outline-offset: 4px;}
  .dreamer-study .dark :focus-visible {outline-color: var(--hero-accent);}
  .dreamer-study p, .dreamer-study h1, .dreamer-study h2, .dreamer-study h3, .dreamer-study figure, .dreamer-study dl {margin: 0;}
  .dreamer-study .mono {font: 600 .82rem/1.5 var(--mono);
        letter-spacing: .055em;
        text-transform: uppercase;}
  .dreamer-study .muted {color: var(--muted);}
  .dreamer-study .article-intro {grid-area: intro;}
  .dreamer-study h1 {font-size: clamp(2.04rem, 4.35vw, 3rem);
        font-weight: 700;
        line-height: 1.1;
        letter-spacing: -.035em;
        text-wrap: balance;}
  .dreamer-study .paper-context {color: var(--ink);}
  .dreamer-study .paper-context + .paper-context { margin-top: .75rem; }
  .dreamer-study .paper-context a, .dreamer-study .result-link, .dreamer-study a {color: var(--accent);}
  .dreamer-study .result-link {display: inline-block; margin-top: .55rem; font: 600 .87rem/1.5 var(--sans);}
  .dreamer-study .video-shell {min-width: 0;}
  .dreamer-study .video-labels {display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        color: var(--muted);
        font-family: var(--sans);}
  .dreamer-study .video-labels div {padding: 0 .45rem .32rem 0;
        font-size: .83rem;
        font-weight: 650;
        line-height: 1.35;}
  .dreamer-study .video-labels .result {color: var(--accent);}
  .dreamer-study .video-labels small {display: block; font-size: .8rem; font-weight: 500; color: var(--muted);}
  .dreamer-study video {display: block;
        width: 100%;
        height: auto;
        background: #081328;}
  .dreamer-study .paired-video {aspect-ratio: 32 / 9;}
  .dreamer-study .craft-start-demo {align-self: center;}
  .dreamer-study .craft-start-video {aspect-ratio: 32 / 11;}
  .dreamer-study .village-video {aspect-ratio: 80 / 21;}
  .dreamer-study .quad-video {aspect-ratio: 16 / 9;}
  .dreamer-study .note {color: var(--ink);}
  .dreamer-study figcaption {color: var(--muted); font-size: .94rem; line-height: 1.55;}
  .dreamer-study figure > figcaption {margin-top: .5rem;}
  .dreamer-study .chapter {padding-top: clamp(2.5rem, 5vw, 3.6rem);
        scroll-margin-top: 1rem;}
  .dreamer-study .chapter-head {margin-bottom: 1.35rem;}
  .dreamer-study h2 {margin-bottom: .55rem;
        font-weight: 500;
        font-size: clamp(1.95rem, 3.7vw, 2.5rem);
        line-height: 1.18;
        letter-spacing: -.035em;}
  .dreamer-study math {font-family: "STIX Two Math", "Cambria Math", math;}
  .dreamer-study .equation-row {display: grid;
        gap: .38rem;
        margin-block: .85rem;
        padding-block: .2rem;
        border-left: 2px solid #c5d6ec;
        color: var(--ink);}
  .dreamer-study .equation-line {display: grid; grid-template-columns: 10.6rem minmax(0, 1fr); align-items: center; gap: .7rem; padding: .18rem .85rem;}
  .dreamer-study .equation-name {color: var(--study-label); font: 600 .82rem/1.35 var(--sans);}
  .dreamer-study .equation-line math {justify-self: start; font-size: clamp(1rem, 1.4vw, 1.14rem); math-style: normal;}
  .dreamer-study .video-protocol p, .dreamer-study .metric-definitions {margin-top: .6rem;}
  .dreamer-study .metric-definitions {padding-left: 1.3rem;}
  .dreamer-study .metric-definitions li + li {margin-top: .3rem;}
  .dreamer-study .plot-with-key .study-legend {justify-content: center; margin-top: .15rem;}
  .dreamer-study .key-plot, .dreamer-study .single-curve {max-width: var(--reading-width); margin-inline: auto;}
  .dreamer-study .loss-panels:has(> .single-curve:only-child) {display: block;}
  .dreamer-study .evidence-scroll {margin-top: .95rem;}
  .dreamer-study .scientific-table {min-width: 39rem; margin-top: 0; line-height: 1.34;}
  .dreamer-study .scientific-table caption {padding: .15rem 0 .6rem; text-align: left; color: var(--ink); font-weight: 650;}
  .dreamer-study .scientific-table :is(th,td) {padding: .34rem .45rem;}
  .dreamer-study .scientific-table td, .dreamer-study .scientific-table .arm-name {white-space: nowrap; text-align: right;}
  .dreamer-study .scientific-table thead th {vertical-align: bottom; color: var(--study-label);}
  .dreamer-study .scientific-table tbody th {text-align: left;}
  .dreamer-study .cohort-scores .cohort-label th {padding-block: .55rem .32rem; background: var(--study-table-head); color: var(--study-label);}
  .dreamer-study .cohort-scores thead th[colspan] {text-align: center;}
  .dreamer-study .cohort-scores thead tr + tr th {text-align: right;}
  .dreamer-study .cohort-scores thead tr + tr th:nth-child(odd), .dreamer-study .cohort-scores tbody td:nth-child(3), .dreamer-study .cohort-scores tbody td:nth-child(5) {border-left: 1px solid var(--line);}
  .dreamer-study .table-units {display: block; color: var(--muted); font-weight: 450; margin-top: .13rem;}
  @media (max-width: 40rem) {
    .dreamer-study .cohort-scores {min-width: 0; table-layout: fixed;}
    .dreamer-study .cohort-scores .cohort-name {width: 26%;}
    .dreamer-study .cohort-scores .cohort-size {width: 13%;}
    .dreamer-study .cohort-scores :is(th,td) {padding: .32rem .1rem; font-size: clamp(.72rem, 3.2vw, .86rem);}
    .dreamer-study .cohort-scores .cohort-label th {padding-inline: .24rem;}
  }
  .dreamer-study .numeric-note {margin-top: .55rem; color: var(--muted); font-size: .91rem; line-height: 1.52;}
  .dreamer-study #hard-video-scores {margin-top: .55rem;}
  .dreamer-study #hard-video-scores + .task-gallery {margin-top: 1.5rem;}
  @media (max-width: 42rem) {
    .dreamer-study .equation-line {grid-template-columns: minmax(0, 1fr); gap: .2rem; padding: .12rem .5rem;}
    .dreamer-study .equation-line + .equation-line {margin-top: .27rem;}
    .dreamer-study .equation-line math {font-size: 1rem;}
  }
  .dreamer-study .stage-lessons {margin-block-start: 1.45rem;}
  .dreamer-study .stage-lessons > div + div {margin-top: .55rem;}
  .dreamer-study .stage-lessons dt {display: inline; margin-inline-end: .45rem; color: var(--accent); font: 700 .9rem/1.5 var(--sans);}
  .dreamer-study .stage-lessons dd {display: inline; margin: 0;}
  .dreamer-study h3 {color: var(--ink); font: 650 clamp(1.2rem, 2.25vw, 1.55rem)/1.28 var(--sans); letter-spacing: -.024em;}
  .dreamer-study .grid, .dreamer-study .figure-row {display: grid; grid-template-columns: minmax(0, 1fr); gap: .85rem;}
  .dreamer-study .figure-row, .dreamer-study .stack > .grid:not(figure) {gap: var(--section-gap);}
  .dreamer-study figure.grid {display: block;}
  .dreamer-study .fixture-grid {display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: .9rem; margin-top: .85rem;}
  .dreamer-study .fixture-grid img {display: block; width: 100%; height: auto;}
  .dreamer-study .tokenizer-crops img {image-rendering: pixelated;}
  .dreamer-study .fixture-grid strong {display: block; color: var(--ink);}
  .dreamer-study .fixture-grid figcaption, .dreamer-study .image-grid figcaption, .dreamer-study .task-gallery figcaption {margin-top: .35rem; font: 550 .84rem/1.4 var(--sans);}
  .dreamer-study .surface h3 + .note {margin-top: .4rem;}
  .dreamer-study .featured-result {scroll-margin-top: 1rem;}
  .dreamer-study .featured-result > h3 {color: var(--accent);}
  .dreamer-study .featured-result .grid {margin-block: 1rem 1.15rem;}
  .dreamer-study .stack {display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--section-gap);}
  .dreamer-study .stats {display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        border-block: 1px solid var(--line);
        margin-bottom: 1.3rem;}
  .dreamer-study .stats > div {display: flex; flex-direction: column-reverse; justify-content: end; padding-block: .75rem .8rem;}
  .dreamer-study .stats > div + div {border-left: 1px solid var(--line); padding-left: clamp(.6rem, 2vw, 1.2rem);}
  .dreamer-study .stats dt {color: var(--muted); font-size: .84rem; line-height: 1.32;}
  .dreamer-study .stats dd {margin: 0 0 .1rem;
        font-weight: 750;
        font-size: clamp(1.35rem, 4.1vw, 2.67rem);
        font-variant-numeric: tabular-nums;
        letter-spacing: -.055em;
        line-height: 1.08;}
  .dreamer-study .image-grid {display: grid; gap: .45rem;}
  .dreamer-study .image-grid.two {grid-template-columns: repeat(2, minmax(0, 1fr));}
  .dreamer-study .image-grid.four {grid-template-columns: repeat(4, minmax(0, 1fr));}
  .dreamer-study .image-grid img {display: block; width: 100%; height: auto;}
  .dreamer-study .image-grid .selected figcaption {color: var(--accent);}
  .dreamer-study .image-grid .selected img {outline: 2px solid var(--accent); outline-offset: 1px;}
  .dreamer-study .bars {display: grid; gap: .92rem; margin-top: .92rem;}
  .dreamer-study .bar {display: grid;
        grid-template-columns: minmax(0, 1fr) auto;
        align-items: baseline;
        gap: .28rem .35rem;
        line-height: 1.27;}
  .dreamer-study .bar dt {min-width: 0; font-size: .9rem; font-weight: 650;}
  .dreamer-study .bar dd {margin: 0; font: 650 .86rem/1.35 var(--mono); white-space: nowrap;}
  .dreamer-study .bar::after {content: "";
        grid-column: 1 / -1;
        height: .43rem;
        border-radius: 1rem;
        background: linear-gradient(90deg, var(--bar-color, var(--accent)) 0 var(--value), #e5edf8 var(--value) 100%);}
  .dreamer-study .bar.control {--bar-color: var(--chart-control);}
  .dreamer-study .bar.middle {--bar-color: var(--variant);}
  .dreamer-study .bar.final {--bar-color: var(--secondary);}
  .dreamer-study .callout {border-left: .22rem solid var(--accent);
        background: #e2ecfb;
        border-radius: 0 .35rem .35rem 0;
        padding: .85rem 1rem;
        font-size: .96rem;}
  .dreamer-study .dark {background: var(--dark); color: var(--light);}
  .dreamer-study .underlined {border-bottom: 1px solid var(--line); padding-bottom: .63rem;}
  .dreamer-study .sample-foot {margin-top: .7rem;}
  .dreamer-study .mini-table {width: 100%;
        margin-top: .72rem;
        border-collapse: collapse;
        font: 500 .9rem/1.36 var(--sans);
        text-align: right;
        font-variant-numeric: tabular-nums;}
  .dreamer-study .mini-table :is(th, td) {padding: .57rem .2rem; border-top: 1px solid var(--line);}
  .dreamer-study .mini-table thead th {color: var(--muted); font-weight: 650;}
  .dreamer-study .mini-table tr :first-child {text-align: left;}
  .dreamer-study .mini-table tbody th {font-weight: 640;}
  .dreamer-study .mini-table .good {color: var(--accent); font-weight: 750;}
  .dreamer-study .mini-table .loss {color: #654d84; font-weight: 750;}
  .dreamer-study .mini-table.implementation-comparison { display: table; width: 100%; min-width: 40rem; max-width: 100%; table-layout: fixed; margin: 1rem 0; }
  .dreamer-study .implementation-comparison caption { caption-side: top; padding-bottom: .45rem; color: var(--ink); text-align: left; font-weight: 650; }
  .dreamer-study .mini-table.implementation-comparison :is(th, td) { padding: .55rem .5rem; vertical-align: top; text-align: left; white-space: normal; overflow-wrap: anywhere; }
  .dreamer-study .implementation-comparison thead th:first-child { width: 24%; }
  .dreamer-study .implementation-comparison small { display: block; margin-top: .2rem; color: var(--muted); font-size: .9em; font-weight: 400; }
  .dreamer-study .implementation-comparison tr > :last-child { color: var(--accent); background: var(--study-table-selection, #e7effa); }
  .dreamer-study .goal-grid td {text-align: center;}
  .dreamer-study .goal-grid thead th:not(:first-child) {text-align: center;}
  .dreamer-study .goal-grid td[data-goals="1"] {background: #eef4fc;}
  .dreamer-study .goal-grid td[data-goals="2"] {background: #dde9fa;}
  .dreamer-study .goal-grid td[data-goals="3"] {background: #c7daf5;}
  .dreamer-study .goal-grid td[data-goals="4"] {background: #b1ccf1; font-weight: 750;}
  .dreamer-study .loss-panels {display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1rem; margin-top: .85rem;}
  .dreamer-study .loss-panels.three {grid-template-columns: repeat(3, minmax(0, 1fr));}
  .dreamer-study .loss-panels img {display: block; width: 100%; height: auto;}
  .dreamer-study .study-panels img, .dreamer-study .study-plot {display: block; width: 100%; height: auto;}
  .dreamer-study .study-legend {margin-top: .8rem;}
  .dreamer-study .study-plot {margin-top: .85rem;}
  .dreamer-study .loss-table tbody td {white-space: nowrap;}
  .dreamer-study .reach-grid {font-variant-numeric: tabular-nums;}
  .dreamer-study .reach-grid td {text-align: center;
        background: color-mix(in srgb, #a5bfe7 var(--shade, 0%), transparent);}
  .dreamer-study .reach-grid thead th:not(:first-child) {text-align: center;}
  .dreamer-study .reach-grid td.peak {font-weight: 750;}
  .dreamer-study .context {margin-top: .74rem;}
  .dreamer-study .legend {font-family: var(--sans);
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: .4rem 1rem;
        color: var(--muted);
        font-size: .89rem;
        font-weight: 600;}
  .dreamer-study .legend span {display: inline-flex; align-items: center; gap: .42rem;}
  .dreamer-study .legend i {display: inline-block; position: relative; flex: none; width: 1.4rem; height: 0; border-top: .16rem solid var(--key);}
  .dreamer-study .legend .dashed {border-top-style: dashed;}
  .dreamer-study .legend .dotted {border-top-style: dotted;}
  .dreamer-study .legend .symbol {border: 0; width: .75rem;}
  .dreamer-study .legend :is(.circle, .square, .diamond, .triangle, .plus)::after {content: "";
        position: absolute;
        top: -.1rem;
        left: 50%;
        width: .48rem;
        height: .48rem;
        background: var(--key);
        transform: translate(-50%, -50%);
        outline: 1px solid var(--surface);}
  .dreamer-study .legend .circle::after {border-radius: 50%;}
  .dreamer-study .legend .diamond::after {transform: translate(-50%, -50%) rotate(45deg);}
  .dreamer-study .legend .triangle::after {clip-path: polygon(50% 0, 100% 100%, 0 100%);}
  .dreamer-study .legend .plus::after {clip-path: polygon(32% 0, 68% 0, 68% 32%, 100% 32%, 100% 68%, 68% 68%, 68% 100%, 32% 100%, 32% 68%, 0 68%, 0 32%, 32% 32%);}
  .dreamer-study .event-times {display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        color: var(--muted);
        font-size: .82rem;
        line-height: 1.3;
        gap: .5rem;
        margin-top: .16rem;}
  .dreamer-study .event-times time {display: block; font: 650 .87rem/1.4 var(--mono); color: var(--accent);}
  .dreamer-study .event-times .break time {color: var(--variant);}
  .dreamer-study .flow {display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: .6rem;
        margin: 0;
        padding: 0;
        list-style: none;}
  .dreamer-study .flow li {border-top: .17rem solid #7698c7; padding-top: .5rem; font-size: .92rem; line-height: 1.35; color: var(--muted);}
  .dreamer-study .flow strong {color: var(--ink); display: block; font-size: 1rem;}
  .dreamer-study .pmpo-caption {margin-top: .35rem;}
  .dreamer-study .end {margin-top: var(--section-gap); padding-bottom: 2.4rem;}
  .dreamer-study .end > p {border-top: 1px solid var(--line); padding-top: 1rem; margin-bottom: 1rem;}
  .dreamer-study .protocols {display: grid; gap: .58rem; max-width: 80ch;}
  .dreamer-study .scroll-table {overflow-x: auto;}
  .dreamer-study .milestone-matrix {min-width: 34rem;}
  .dreamer-study .milestone-matrix tbody th {max-width: 14rem;}
  .dreamer-study .milestone-matrix tr > :first-child {padding-right: .9rem;}
  .dreamer-study .milestone-matrix td {font-variant-numeric: tabular-nums; white-space: nowrap;}
  .dreamer-study .milestone-matrix .gain {color: var(--accent); font-weight: 720;}
  .dreamer-study .milestone-matrix thead th {vertical-align: bottom;}
  .dreamer-study .scroll-table:focus-visible {outline-offset: -2px;}
  .dreamer-study .benchmark p + p, .dreamer-study figcaption p + p {margin-top: .45rem;}
  .dreamer-study .figure-row > *, .dreamer-study .grid > * {min-width: 0;}
  .dreamer-study .grid > img.study-plot {max-width: var(--reading-width); margin: 0 auto;}
  .dreamer-study .mix-budget {display: grid; gap: .7rem; font-family: var(--sans);}
  .dreamer-study .mix-budget dt {color: var(--ink); font-size: .95rem; font-weight: 680;}
  .dreamer-study .mix-budget dd {margin: .25rem 0 0; color: var(--muted); font-size: .9rem;}
  .dreamer-study .mix-budget dd::before {content: ""; display: block; height: .53rem; margin-bottom: .28rem;
        background: linear-gradient(to right, #284f88 0 var(--share), #a8c1e1 var(--share) 100%);}
  .dreamer-study .recordings {max-width: var(--reading-width); margin-inline: auto; padding-top: var(--section-gap);}
  .dreamer-study .recordings h2 {font-size: clamp(1.7rem, 3.2vw, 2.22rem);}
  .dreamer-study .split-bar {display: flex; height: .65rem; gap: 2px; margin-block: 1.15rem .72rem;}
  .dreamer-study .split-train {flex: 2000; background: #244b85;}
  .dreamer-study .split-dev {flex: 91.893; background: #6691c3;}
  .dreamer-study .split-eval {flex: 91.894; background: #736789;}
  .dreamer-study .split-key {display: inline-block; width: .68rem; height: .68rem; margin-right: .4rem;}
  .dreamer-study .recordings .mini-table {margin-top: 0;}
  .dreamer-study .recordings td:last-child, .dreamer-study .recordings th:last-child {padding-left: 1rem; text-align: left;}
  .dreamer-study .task-gallery {grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1.1rem; margin-block: 1rem .5rem;}
  .dreamer-study .task-gallery h4 {margin: 0 0 .4rem; font: 650 .97rem/1.36 var(--sans);}
  .dreamer-study .task-gallery .video-labels div {font-size: .76rem;}
  .dreamer-study .table-note {margin-top: .65rem;}
  .dreamer-study .acquisition-panels {display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: .55rem; margin-top: .75rem;}
  .dreamer-study .acquisition-panels img {display: block; width: 100%; height: auto;}
  .dreamer-study .acquisition-totals {min-width: 33rem;}
  .dreamer-study .acquisition-totals caption {padding: .25rem 0 .5rem; color: var(--muted); text-align: left;}
  .dreamer-study .acquisition-totals td {white-space: nowrap;}
  @media (max-width: 54rem) {
    .dreamer-study .acquisition-panels {grid-template-columns: minmax(0, 1fr); gap: .2rem;}
    .dreamer-study .acquisition-panels img {max-width: 26rem; margin-inline: auto;}
  }
  @media (min-width: 39rem) and (max-width: 50rem) {
    .dreamer-study .study-panels {grid-template-columns: minmax(0, 1fr);}
    .dreamer-study .study-panels > * {width: 100%; max-width: 36rem; margin-inline: auto;}
  }
  @media (max-width: 52rem) {
    .dreamer-study .loss-panels.three {grid-template-columns: repeat(2, minmax(0, 1fr));}
  }
  @media (max-width: 39rem) {
    .dreamer-study .task-gallery {grid-template-columns: minmax(0, 1fr);}
    .dreamer-study .loss-panels, .dreamer-study .loss-panels.three {grid-template-columns: 1fr;}
    .dreamer-study .fixture-grid {grid-template-columns: 1fr;}
    .dreamer-study .image-grid.four {grid-template-columns: repeat(2, minmax(0, 1fr)); gap: .72rem .5rem;}
    .dreamer-study .mini-table {font-size: .84rem;}
    .dreamer-study .plot-table {min-width: 33rem;}
    .dreamer-study .flow li {font-size: .83rem;}
    .dreamer-study .flow strong {font-size: .94rem;}
  }
  .dreamer-study .single-readout {max-width: 35rem; margin: .8rem auto 0;}
  .dreamer-study .single-readout img {display: block; width: 100%; height: auto;}
  .dreamer-study .measured-plot {max-width: var(--reading-width); margin: .85rem auto 0;}
  .dreamer-study .measured-plot img {display: block; width: 100%; height: auto;}
  .dreamer-study .measured-plot .small-metric-plot {display: none;}
  .dreamer-study .result-scroll {max-width: 100%; margin-top: .9rem;}
  .dreamer-study .result-grid {margin: 0; width: 100%; table-layout: fixed; font-size: .88rem; line-height: 1.35;}
  .dreamer-study .result-grid caption {padding: .2rem 0 .6rem; text-align: left; font-weight: 650; color: var(--ink);}
  .dreamer-study .result-grid :is(th,td) {padding: .32rem .36rem;}
  .dreamer-study .result-grid thead th {text-align: center; vertical-align: bottom; color: var(--study-label);}
  .dreamer-study .result-grid thead tr:only-child th:first-child, .dreamer-study .result-grid thead th[rowspan] {width: 21%; text-align: left;}
  .dreamer-study .result-grid thead th[scope="colgroup"] {vertical-align: middle; background: var(--study-table-head);}
  .dreamer-study .result-grid thead tr:nth-child(2) th {text-align: center; font-weight: 550;}
  .dreamer-study .result-grid tbody th {color: var(--ink); text-align: left;}
  .dreamer-study .result-grid td {text-align: center; font-variant-numeric: tabular-nums; white-space: nowrap;}
  .dreamer-study .result-grid .focus-milestone {background: var(--study-table-head);}
  .dreamer-study .result-grid .focus-milestone td {font-weight: 650;}
  .dreamer-study .result-grid colgroup:first-child {width: 21%;}
  .dreamer-study .result-grid.five-policies, .dreamer-study .result-grid.paired-outcomes {min-width: 38rem;}
  .dreamer-study .result-grid.six-policies, .dreamer-study .result-grid.seven-policies {min-width: 44rem;}
  .dreamer-study .result-grid.four-policies {min-width: 30rem;}
  .dreamer-study .result-grid .table-swipe {display: none;}
  .dreamer-study #ten-second-prediction h3 + p, .dreamer-study #later-agentft-policies h3 + p {margin-top: .5rem;}
  @media (max-width: 40rem) {
    .dreamer-study .measured-plot .wide-metric-plot {display: none;}
    .dreamer-study .measured-plot .small-metric-plot {display: block; max-width: 28rem; margin-inline: auto;}
    .dreamer-study .result-grid {font-size: .79rem;}
    .dreamer-study .result-grid thead :is(th[rowspan], tr:only-child th:first-child),
    .dreamer-study .result-grid colgroup:first-child { width: max(21%, 6.5rem); }
    .dreamer-study .result-grid tbody th { overflow-wrap: normal; }
    .dreamer-study .result-grid caption {max-width: calc(100vw - 2 * var(--gutter));}
    .dreamer-study .result-grid :is(th,td) {padding: .3rem .28rem;}
    .dreamer-study .result-grid:is(.five-policies,.six-policies,.seven-policies,.paired-outcomes,.four-policies) .table-swipe {display: block; color: var(--muted); font-size: .74rem; font-weight: 450; margin-top: .15rem;}
    .dreamer-study .result-grid tbody th[scope="row"], .dreamer-study .result-grid thead :is(th[rowspan],tr:only-child th:first-child) {position: sticky; left: 0; z-index: 1; background: var(--paper); box-shadow: 1px 0 var(--line);}
    .dreamer-study .result-grid .focus-milestone th[scope="row"] {background: var(--study-table-head);}
  }
  .dreamer-study .stage-lessons {border-top: 1px solid var(--line); padding-top: .8rem;}
  .dreamer-study #earlier-crafting-starts .study-panels {grid-template-columns: repeat(auto-fit, minmax(min(100%, 22.5rem), 1fr)); gap: .75rem;}
  .dreamer-study #earlier-crafting-starts .crafting-plot {width: 100%; max-width: 35rem; margin: 0 auto;}
  .dreamer-study .referenced-table caption {padding: .2rem 0 .55rem; text-align: left; color: var(--ink); font-weight: 650;}
  .dreamer-study .table-number {white-space: nowrap; font-weight: 750;}
  .dreamer-study .table-ref, .dreamer-study .table-number {color: var(--accent); text-decoration-color: #8398b9; text-underline-offset: .15em;}
  .dreamer-study .table-ref:hover, .dreamer-study .table-number:hover {text-decoration-color: currentColor;}
  .dreamer-study .table-reading-key {display: block; margin-top: .18rem; color: var(--muted); font-weight: 400; font-size: .86rem;}
  .dreamer-study .referenced-table td strong, .dreamer-study .referenced-table td b {color: var(--study-result); font-weight: 750;}
  .dreamer-study .referenced-table td:is(.peak,.good,.loss), .dreamer-study .result-grid .focus-milestone td {font-weight: inherit;}
  .dreamer-study .table-value, .dreamer-study .table-passage, .dreamer-study .referenced-table {scroll-margin-block: 4.5rem;}
  .dreamer-study .table-value {scroll-margin-inline: .5rem;}
  .dreamer-study .referenced-table tr:has(> .table-value:target) > * {background-color: var(--study-table-selection);}
  .dreamer-study .referenced-table .table-value:target {outline: 2px solid #577aa5; outline-offset: -2px;}
  .dreamer-study .table-passage:target .table-ref {text-decoration-thickness: 2px;}
  .dreamer-study #agentft-transfer .checkpoint-comparison {display: block;}
  .dreamer-study .stack > div:has(> #agentft-parent-milestones) {width: min(100%, var(--reading-width)); margin-inline: auto;}
  .dreamer-study .transfer-plots {display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1.3rem; margin-block: 1.1rem .5rem;}
  .dreamer-study .transfer-panel {min-width: 0; display: grid; grid-template-rows: auto 1fr auto auto; align-items: start;}
  .dreamer-study .transfer-panel h4 {font: 650 1.07rem/1.35 var(--sans); color: var(--ink); margin: 0;}
  .dreamer-study .transfer-panel p.note {margin: .25rem 0 .4rem; font-size: .9rem;}
  .dreamer-study .transfer-panel img {width: 100%; height: auto; display: block;}
  .dreamer-study .transfer-key {font: 520 .79rem/1.45 var(--sans); gap: .15rem .9rem; align-self: start; align-content: start; min-height: 2.45em; margin: .12rem 0 0; justify-content: flex-start;}
  .dreamer-study .transfer-key span {display: inline-flex; align-items: center; gap: .32rem;}
  .dreamer-study .transfer-key .transfer-mark {box-sizing: border-box; display: inline-block; flex: none; width: .62rem; height: .62rem; background: white; border: 2px solid var(--key); border-radius: 0;}
  .dreamer-study .transfer-key .solid {border-radius: 50%; background: var(--key);}
  .dreamer-study .transfer-key .triangle {background: var(--key); border: none; clip-path: polygon(50% 0,100% 100%,0 100%); position: relative;}
  .dreamer-study .transfer-key .triangle::after {content: ""; position: absolute; inset: 3px 2px 1.5px; background: white; clip-path: polygon(50% 0,100% 100%,0 100%);}
  .dreamer-study .equation-row {row-gap: .5rem;}
  .dreamer-study .equation-line {padding-block: .25rem;}
  .dreamer-study .equation-line math {line-height: 1.5;}
  @media (max-width: 51rem) {
    .dreamer-study .transfer-plots {grid-template-columns: minmax(0,1fr); gap: 1.2rem;}
    .dreamer-study .transfer-panel {width: min(100%, 34rem); margin-inline: auto;}
    .dreamer-study .transfer-key {min-height: 0;}
  }
  .dreamer-study .referenced-table td.best-result {color: var(--study-result); font-weight: 750;}
  .dreamer-study .referenced-table td:not(.best-result) > strong[data-table-best] {color: inherit; font-weight: inherit;}
  @media print {
    .dreamer-study .dark {background: white; color: black;}
    .dreamer-study .chapter {padding-top: 1.2rem;}
    .dreamer-study h1, .dreamer-study h2, .dreamer-study h3, .dreamer-study h4 {break-after: avoid;}
    .dreamer-study img, .dreamer-study video, .dreamer-study .equation-row {break-inside: avoid;}
  }

  .dreamer-study { min-width: 0; max-width: min(100%, 56rem); overflow-wrap: anywhere; }
  .dreamer-study.l-page { margin-inline: auto; }
  .dreamer-study :is(h3, p, ul, ol, blockquote, figcaption, .equation-row, .stage-lessons) {
    max-width: var(--reading-width);
    margin-inline: auto;
  }
  .dreamer-study .mini-table tbody td { font-weight: 500; }
  .dreamer-study :is(.recordings, .chapter) { padding-top: 0; margin-bottom: 1.35rem; }
  .dreamer-study div.article-intro { margin-bottom: 1rem; }
  .dreamer-study :is(h3, h4) { border-bottom: 0; }
  .dreamer-study a { text-underline-offset: .15em; }
  .dreamer-study figure { min-width: 0; }
  .dreamer-study img { max-width: 100%; }
  .dreamer-study .scroll-table > table { display: table; max-width: none; overflow: visible; }
  .dreamer-study .equation-line { overflow-x: auto; }
  .dreamer-study a.citation { white-space: nowrap; font-size: .82em; font-weight: 600; }
  .dreamer-study .study-bibliography { padding-inline-start: 1.65rem; margin: 0 0 .85rem; list-style: decimal; }
  .dreamer-study .study-bibliography li { display: list-item; margin: .55rem 0; padding: 0 .2rem; }
  .dreamer-study .study-bibliography a[id] { scroll-margin-block: 5rem; }
  .dreamer-study .study-bibliography a[id]:target { outline: 2px solid currentColor; outline-offset: 2px; }
  .dreamer-study .lesson-summary { margin: .25rem auto 1.3rem; }
  .dreamer-study [id] { scroll-margin-block: 4.5rem; }
  d-article > h2 { scroll-margin-block: 4.5rem; }
  [data-theme="dark"] .dreamer-study {
    --paper: var(--global-bg-color);
    --surface: #243447;
    --ink: #e3ebf7;
    --muted: #b6c8df;
    --line: #40546b;
    --light: #233750;
    --accent: #b1c9f3;
    --study-label: #b0c6e0;
    --study-result: #b9d5ff;
    --study-table-head: #24394f;
    --study-table-selection: #304a69;
  }
  @media (min-width: 1121px) {
    d-article:has(> .dreamer-study) > d-contents {
      box-sizing: border-box;
      width: min(100%, 16rem);
      padding-inline: clamp(.7rem, 2vw, 1.6rem);
    }
  }
  @media (max-width: 1120px) {
    d-article:has(> .dreamer-study) > d-contents {
      box-sizing: border-box;
      display: block;
      grid-column: text;
      grid-row: auto;
      justify-self: stretch;
      width: auto;
      margin: 0 0 1rem;
      padding: .6rem .9rem;
      border: 1px solid var(--global-divider-color);
    }
  }
---

<div class="dreamer-study l-text">
<div class="article-intro">
        <p class="paper-context">Crafting a wooden pickaxe in Minecraft requires opening a crafting table, aiming at individual slots, arranging ingredients, and collecting the resulting tool. Dreamer 4 learns a world model from recorded gameplay and lets an agent practice inside it. {% cite hafner2025dreamer4 %} But what must the world model get right for the agent to learn these actions?</p>
        <p class="paper-context">A reconstructed frame may look nearly perfect while losing the cursor. A world model may generate plausible videos while predicting the wrong ingredients. A policy may closely imitate recorded actions yet fail to complete a recipe when acting independently. We reproduce Dreamer 4 at a smaller scale to investigate these failures across its entire training pipeline: tokenizer training, dynamics training, agent fine-tuning, and imagination. By evaluating the resulting agents in Minecraft, we examine which improvements in training and prediction metrics translate into better behavior—and which do not.</p>
        <a class="result-link" href="#earlier-crafting-starts">Jump to the wooden-pickaxe comparison</a>
      </div>
</div>

## Experimental setup

<div class="dreamer-study l-text">
  <p class="paper-context">We reproduce the four training stages of Dreamer 4 using smaller models, a reduced dataset, and a modified optimization recipe. We use <a href="https://github.com/KellerJordan/Muon">Muon</a> for tokenizer training, dynamics training, and agent fine-tuning. Muon updated the dynamics weight matrices, and AdamW updated the remaining parameters. During imagination training, we froze the world model and trained the policy and value heads with AdamW.</p>
  <p class="paper-context">We drew on <a href="https://github.com/nicklashansen/dreamer4">Nicklas Hansen’s PyTorch implementation</a> and <a href="https://next-state.github.io/open-dreamer/">Open-Dreamer’s Minecraft experiments</a> when building our training code.</p>
  <div class="scroll-table" role="region" aria-label="Experimental coverage of Dreamer 4 and its independent implementations" tabindex="0">
    <table class="mini-table implementation-comparison" id="implementation-comparison">
      <caption>Experimental coverage of Dreamer 4 and its independent implementations</caption>
      <thead>
        <tr>
          <th scope="col">Component</th>
          <th scope="col"><a href="https://arxiv.org/abs/2509.24527">Original Dreamer 4</a></th>
          <th scope="col"><a href="https://github.com/nicklashansen/dreamer4">Hansen's implementation</a></th>
          <th scope="col"><a href="https://next-state.github.io/open-dreamer/">Open-Dreamer</a></th>
          <th scope="col">This study</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <th scope="row">Environment</th>
          <td>Minecraft</td>
          <td>30 continuous-control tasks</td>
          <td>CoinRun, Minecraft</td>
          <td>Minecraft</td>
        </tr>
        <tr>
          <th scope="row">Tokenizer training</th>
          <td>Yes</td>
          <td>Yes</td>
          <td>Yes</td>
          <td>Yes</td>
        </tr>
        <tr>
          <th scope="row">Dynamics training</th>
          <td>Yes</td>
          <td>Yes</td>
          <td>Yes</td>
          <td>Yes</td>
        </tr>
        <tr>
          <th scope="row">Agent fine-tuning</th>
          <td>Yes</td>
          <td>Yes (<a href="https://github.com/nicklashansen/mmbench2#architecture">MMBench2 follow-up</a>)</td>
          <td>CoinRun (BC only)</td>
          <td>Yes</td>
        </tr>
        <tr>
          <th scope="row">Reward prediction for Minecraft</th>
          <td>Yes</td>
          <td>—</td>
          <td>Not reported</td>
          <td>Yes</td>
        </tr>
        <tr>
          <th scope="row">Imagination-based policy optimization</th>
          <td>Yes</td>
          <td>Not reported</td>
          <td>Not reported</td>
          <td>Yes</td>
        </tr>
        <tr>
          <th scope="row">Autonomous Minecraft evaluation</th>
          <td>Yes</td>
          <td>—</td>
          <td>Not reported</td>
          <td>Yes</td>
        </tr>
        <tr>
          <th scope="row">Main experimental focus</th>
          <td>Scaling and agent capabilities</td>
          <td>Multitask world modeling</td>
          <td>Training stability and efficiency</td>
          <td>Stage-by-stage experimental analysis of world modeling and control</td>
        </tr>
      </tbody>
    </table>
  </div>
  <p class="note table-note">Not reported indicates that the component is not documented in the referenced implementation or accompanying article. A dash indicates that the comparison is not applicable.</p>
  <p class="paper-context">Unlike the referenced independent implementations, our study investigates all four training stages in Minecraft. We examine cursor reconstruction, <a href="#transfer-pickaxe-text">dynamics training schedules</a>, reward definitions, demonstration sampling, gradient sharing, and <a href="#earlier-crafting-starts">imagination starting states</a>, connecting these training choices to downstream agent behavior.</p>
</div>

## Data and evaluation

<div class="dreamer-study l-page">
<aside class="recordings" id="recordings" aria-labelledby="data-and-evaluation">

      <p>Video PreTraining (VPT) pairs contractor gameplay with button presses and mouse movements. {% cite baker2022vpt %} Dreamer 4 used 2,541 hours of gameplay. Of the 2,193.1 hours available to us, <strong>2,183.8</strong> remained after action alignment and filtering for valid 16-frame sequences. We split by recording session to prevent clips from the same session appearing in different splits. <a href="https://arxiv.org/html/2509.24527v1#S4">Dreamer 4, §4</a> · <a href="https://github.com/openai/Video-Pre-Training">VPT dataset</a></p>
      <div class="split-bar" aria-hidden="true"><span class="split-train"></span><span class="split-dev"></span><span class="split-eval"></span></div>
      <table class="mini-table referenced-table" aria-label="How the usable recordings were split for dynamics and agent training" id="table-recording-splits"><caption><a class="table-number" title="Return to the passage discussing this table" aria-label="Table 1, return to the discussion of gameplay recordings by split" href="#recording-split-text">Table 1</a>. Gameplay recordings by split<span class="table-reading-key">In the one-hour milestone tables, bold marks the highest acquisition rate for each item, including ties.</span></caption>
        <thead><tr><th scope="col">Dataset split</th><th scope="col">Recorded hours</th><th scope="col">Video clips</th><th scope="col">Use in this study</th></tr></thead>
        <tbody>
          <tr><th scope="row"><i class="split-key split-train" aria-hidden="true"></i>Train</th><td id="recording-train-hours" class="table-value" tabindex="-1"><strong>2,000.0</strong></td><td>24,097</td><td>Train the dynamics model and agent heads and draw starting states for imagination.</td></tr>
          <tr><th scope="row"><i class="split-key split-dev" aria-hidden="true"></i>Development</th><td>91.9</td><td>1,108</td><td>Compare checkpoints on a <a href="#hard-video-protocol">fixed panel of 12 hard videos</a>.</td></tr>
          <tr><th scope="row"><i class="split-key split-eval" aria-hidden="true"></i>Evaluation</th><td>91.9</td><td>1,108</td><td>Check selected checkpoints on <a href="#dynamics-heldout-fvd">613 matched held-out rollouts</a>.</td></tr>
        </tbody>
      </table>
      <p class="note table-note table-passage" id="recording-split-text">The tokenizer used 1,860.7 hours from 23,682 training clips. Dynamics used all <a class="table-ref" href="#recording-train-hours" title="Table 1 · training hours" aria-label="2,000 training hours (Table 1, training hours)">2,000 training hours</a> on each pass. We evaluate video predictions by replaying recorded actions, and policies by letting them act autonomously in MineRL. Starting with an empty inventory, each policy plays for one hour in 100 matched worlds per comparison. We measure the fraction of worlds in which it acquires each item. {% cite guss2019minerl %} In training curves, 10k means 10,000 updates. <a href="#evaluation">One-hour evaluation protocol</a></p>
    </aside>

</div>

## Tokenizer

<div class="dreamer-study l-page">
<section class="chapter" id="tokenizer-section" aria-labelledby="tokenizer">
      <header class="chapter-head">

        <p>Before an agent can learn where to click, its visual representation must preserve the information that identifies the target. In Minecraft, this information can occupy only a few pixels. Because VPT stores mouse coordinates separately, we can restore the missing cursor and test whether it survives compression.</p>
      </header>
      <div class="stack">
        <figure class="surface" id="tokenizer-without-cursor">
          <h3 id="data">A tokenizer trained without cursors blurred the pointer</h3>
          <p class="note">A tokenizer trained without cursor overlays rarely encountered this visual pattern during training. When we added the cursor at evaluation time, the decoder largely erased it, obscuring information that identifies the player's intended target.</p>
          <div class="image-grid four tokenizer-crops context">
            <figure><img src="{{ '/assets/img/2027-04-30-every-click-counts/cursor-recorded.webp' | relative_url }}" width="256" height="256" loading="lazy" alt="Recorded crafting slot with diamonds above two sticks and no mouse pointer"><figcaption>As recorded</figcaption></figure>
            <figure><img src="{{ '/assets/img/2027-04-30-every-click-counts/cursor-old-decoded.webp' | relative_url }}" width="256" height="256" loading="lazy" alt="Earlier tokenizer reconstruction of that frame. The grid and sticks are visible, and the diamonds are blurred."><figcaption>Decoded from recording</figcaption></figure>
            <figure><img src="{{ '/assets/img/2027-04-30-every-click-counts/cursor-restored.webp' | relative_url }}" width="256" height="256" loading="lazy" alt="The identical frame with a sharp white pointer drawn over the diamonds"><figcaption>Pointer added to input</figcaption></figure>
            <figure><img src="{{ '/assets/img/2027-04-30-every-click-counts/cursor-old-restored-decoded.webp' | relative_url }}" width="256" height="256" loading="lazy" alt="Earlier tokenizer reconstruction after the pointer was added. A pale smear replaces the distinct arrowhead."><figcaption>Decoded from restored input</figcaption></figure>
          </div>
          <figcaption><p>Above the diamonds, the decoded arrow becomes a pale streak. How much contrast survived?</p><div class="equation-row"><div class="equation-line"><span class="equation-name">Retained cursor contrast</span><math display="block" aria-label="Retained contrast is the dot product of the decoded pixel change and the input pixel change, divided by the squared norm of the input change."><mi>C</mi><mo>=</mo><mfrac><mrow><mo>⟨</mo><mi>Δ</mi><mover accent="true"><mi>x</mi><mo>^</mo></mover><mo>,</mo><mi>Δ</mi><mi>x</mi><mo>⟩</mo></mrow><msup><mrow><mo>‖</mo><mi>Δ</mi><mi>x</mi><mo>‖</mo></mrow><mn>2</mn></msup></mfrac></math></div></div><p>Δ<i>x</i> is the RGB change from drawing the pointer. Δ<i>x̂</i> is the change in the decoded patch. A score of 1 preserves the pointer at full contrast, and 0 loses its contrast along that pattern. Across six clips, median contrast ranged from <strong>13.6% to 22.5%</strong>, below our 25% threshold in every clip.</p></figcaption>
        </figure>
        <figure class="surface" id="tokenizer-matched-menu">
          <h3>The 80M tokenizer preserved the restored cursor tip</h3>
          <p class="note">For the final 80M training run, we drew the pointer on 640 × 360 menu frames before padding them to a height of 368 pixels. Find the arrow at the lower-left corner of the “Stick” tooltip.</p>
          <div class="fixture-grid tokenizer-crops">
            <figure><img src="{{ '/assets/img/2027-04-30-every-click-counts/tooltip-reference.webp' | relative_url }}" width="144" height="80" loading="lazy" alt="Input crop with a white arrowhead at the output slot and a legible Stick tooltip"><figcaption>Input with pointer</figcaption></figure>
            <figure><img src="{{ '/assets/img/2027-04-30-every-click-counts/tooltip-earlier.webp' | relative_url }}" width="144" height="80" loading="lazy" alt="Earlier 628M reconstruction. The pointer blends into the pale output slot."><figcaption>Tokenizer trained without a cursor</figcaption></figure>
            <figure><img src="{{ '/assets/img/2027-04-30-every-click-counts/tooltip-80m.webp' | relative_url }}" width="144" height="80" loading="lazy" alt="80M reconstruction of the same pixels. The white arrowhead is distinct, though the tooltip text is blurred."><figcaption>Tokenizer trained with a cursor</figcaption></figure>
          </div>
          <figcaption>On the same held-out frame, the 80M tokenizer preserves the arrowhead. The tooltip text still blurs. The checkpoints also differ in size, footage, and training schedule.</figcaption>
        </figure>
        <figure class="surface">
          <h3>Menu reconstruction improved with training</h3>
          <p class="note">We trained on 16-frame windows, reconstructing partly masked inputs with a color loss and a perceptual loss. In our ablation experiments, we added a cursor term with weight <i>c</i> to the standard Dreamer 4 tokenizer loss.</p>
          <div class="equation-row">
            <div class="equation-line"><span class="equation-name">Tokenizer training loss</span><math display="block" aria-label="Tokenizer loss equals full-frame color error plus c times pointer-patch error, divided by the color scale, plus 0.2 times LPIPS divided by its scale."><msub><mi>L</mi><mtext>tok</mtext></msub><mo>=</mo><mfrac><mrow><msub><mi>M</mi><mtext>frame</mtext></msub><mo>+</mo><mi>c</mi><msub><mi>M</mi><mtext>pointer</mtext></msub></mrow><msub><mi>s</mi><mi>M</mi></msub></mfrac><mo>+</mo><mn>0.2</mn><mfrac><mi>P</mi><msub><mi>s</mi><mi>P</mi></msub></mfrac></math></div>
            <div class="equation-line"><span class="equation-name">Reconstruction PSNR (dB)</span><math display="block" aria-label="Held-out PSNR in decibels equals minus ten times the base ten logarithm of pixel mean squared error."><mi mathvariant="normal">PSNR</mi><mo>=</mo><mo>−</mo><mn>10</mn><msub><mi>log</mi><mn>10</mn></msub><mo>(</mo><msub><mi>M</mi><mtext>pixel</mtext></msub><mo>)</mo></math></div>
          </div>
          <p class="note"><i>M</i> is mean squared error on standardized RGB, <i>P</i> is perceptual distance (LPIPS), and each <i>s</i> is the running root mean square of the corresponding full-frame loss. We used <i>c</i> = 0 for whole-frame training or 0.05 for a 32 × 32 cursor patch on unmasked menu frames. Peak signal-to-noise ratio (PSNR) uses RGB in [0, 1]. Halving pixel error adds 3 dB.</p>

          <div class="loss-panels study-panels">
            <img src="{{ '/assets/img/2027-04-30-every-click-counts/study-tokenizer-rgb.webp' | relative_url }}" width="840" height="480" loading="lazy" alt="Normalized RGB training loss over optimizer updates for the 80M tokenizer, with a downward median trend.">

            <div class="plot-with-key"><img src="{{ '/assets/img/2027-04-30-every-click-counts/study-tokenizer-psnr.webp' | relative_url }}" width="840" height="480" loading="lazy" alt="PSNR at each development checkpoint, shown separately for menu frames and gameplay frames."><div class="legend study-legend" aria-label="PSNR curves"><span><i class="circle" style="--key:var(--accent)" aria-hidden="true"></i>Menu frames</span><span><i class="square" style="--key:var(--chart-blue)" aria-hidden="true"></i>Gameplay outside menus</span></div></div>

          </div>
          <figcaption>From 145k to 262k updates, held-out menu PSNR rose from 29.8 to 33.4 dB and overall LPIPS roughly halved (0.060 to 0.029).</figcaption>
        </figure>
        <div class="surface">
          <figure>
            <h3>Whole-frame training gave the lowest reconstruction FID at 80M</h3>
            <p class="note">Only one training window in nine showed a menu. We tested extra weight on the cursor patch across five 80M checkpoints using 10,000 development frames (912 menus). Fréchet Inception Distance (FID) compares image distributions. DISTS compares the texture and structure of matched frames. Lower is better for both. We investigate whether restoring the cursor before training is sufficient for preserving its appearance, or whether the reconstruction objective must also give it additional weight.</p>


            <figcaption><p>Cursor weighting yielded an FID of 15.37, which fell to 15.20 after further decoder training. Whole-frame training with a late learning-rate cut reached <strong>13.00</strong>, with menu DISTS close to the best (0.0879 vs. 0.0871). Training length and schedule also varied.</p><p>The earlier tokenizer achieved an FID of 11.52. Its whole-screen PSNR was nearly identical to that of the 80M model (30.47 vs. 30.48 dB) despite the visible difference at the cursor.</p></figcaption>
          </figure>
        </div>
      </div>
      <dl class="stage-lessons" aria-label="Tokenizer takeaway and best practice">
        <div><dt>Takeaway</dt><dd>We selected the 80M tokenizer trained with restored cursors and whole-frame reconstruction loss. Nearly identical PSNR scores concealed visible differences in cursor fidelity, illustrating why global reconstruction metrics can overlook task-critical information.</dd></div>
        <div><dt>Best practice</dt><dd>Compare the same slot before and after compression. A whole-screen average gives the cursor little weight.</dd></div>
      </dl>
    </section>

</div>

## Dynamics

<div class="dreamer-study l-page">
<section class="chapter" id="dynamics-section" aria-labelledby="dynamics">
      <header class="chapter-head">

        <p>Seeing where to click is only half the problem: the dynamics model must also predict what the click changes. Moving an ingredient between crafting slots affects few pixels but can determine whether a recipe succeeds. Our 320M dynamics model predicts each frame in four denoising steps. We ask three questions: does the model use the player's actions, do lower training losses lead to better rollouts, and do better video predictions preserve the game state needed for subsequent decisions?</p>
      </header>
      <div class="stack">
        <figure>
          <div class="video-shell">
            <div class="video-labels">
              <div>Recorded Minecraft</div>
              <div class="result">320M dynamics · 240k updates</div>
            </div>
            <video class="village-video" width="1280" height="336" controls playsinline muted preload="none" poster="{{ '/assets/img/2027-04-30-every-click-counts/dynamics-240k-village.webp' | relative_url }}" src="{{ '/assets/html/2027-04-30-every-click-counts/dynamics-240k-village.mp4' | relative_url }}" aria-label="Village in daylight. The recording is on the left. The right shows the 240k dynamics checkpoint trained with the cap stepped down to 5 × 10⁻⁵."></video>
          </div>
          <figcaption>Five seconds in, the recording shows a village, and the 240k step-down model shows a field. Over ten seconds, that prediction still beats repeating the last recorded frame by 0.83 dB. <a href="#ten-second-prediction">Compare the other hard videos</a></figcaption>
        </figure>

        <section class="video-protocol" id="hard-video-protocol" aria-labelledby="hard-video-title">
          <h3 id="hard-video-title">A diagnostic panel for comparing checkpoints</h3>
          <p>Evaluating every checkpoint on hundreds of long rollouts was too expensive, so we constructed a small diagnostic panel for frequent comparisons. We screened 120 development clips, inspected 32 thumbnails, and chose one video from each of 12 recording families. Seven show menus or transitions. Five show distinct world scenes.</p>
          <p>We gave the model 32 recorded frames (1.6 seconds), then replayed 200 recorded actions while it generated its own frames. At 20 fps, generating ten seconds of video required <strong>800 denoising steps</strong>. We reused the same 12 videos and evaluated two checkpoints on <a href="#dynamics-heldout-fvd">613 held-out rollouts</a>.</p>
          <p>Fréchet Video Distance (FVD) compares recorded and generated clips through 400 features from the I3D action-recognition network. Lower scores mean the feature distributions are closer. We excluded the recorded context. {% cite unterthiner2018fvd %}</p>
          <ul class="metric-definitions"><li><strong>FVD-16 (0.8 seconds).</strong> Twelve windows per rollout, 144 windows from 12 recordings.</li><li><strong>FVD-128 (6.4 seconds).</strong> The first 128 predicted frames, one window per recording.</li></ul>
          <div class="equation-row"><div class="equation-line"><span class="equation-name">Covariance square root</span><math display="block" aria-label="S is the positive semidefinite square root of the product of the recorded covariance square root, generated covariance and recorded covariance square root."><mi>S</mi><mo>=</mo><msqrt><msubsup><mi>C</mi><mi>r</mi><mfrac><mn>1</mn><mn>2</mn></mfrac></msubsup><msub><mi>C</mi><mi>g</mi></msub><msubsup><mi>C</mi><mi>r</mi><mfrac><mn>1</mn><mn>2</mn></mfrac></msubsup></msqrt></math></div><div class="equation-line"><span class="equation-name">Video distance (FVD)</span><math display="block" aria-label="FVD is the squared difference between feature means plus the trace of recorded covariance plus generated covariance minus twice S."><mi mathvariant="normal">FVD</mi><mo>=</mo><msup><mrow><mo>‖</mo><msub><mi>μ</mi><mi>r</mi></msub><mo>−</mo><msub><mi>μ</mi><mi>g</mi></msub><mo>‖</mo></mrow><mn>2</mn></msup><mo>+</mo><mi mathvariant="normal">tr</mi><mo>(</mo><msub><mi>C</mi><mi>r</mi></msub><mo>+</mo><msub><mi>C</mi><mi>g</mi></msub><mo>−</mo><mn>2</mn><mi>S</mi><mo>)</mo></math></div></div>
          <p class="note"><i>μ</i> and <i>C</i> are the feature mean and covariance for recorded (<i>r</i>) and generated (<i>g</i>) clips. Compare checkpoints on the same scenes at the same duration.</p>
        </section>

<figure class="surface" id="dynamics-data-mixture">
          <h3>What the model learned from videos and still images</h3>
          <p class="note">We mixed clean tokens <i>z</i> with Gaussian noise <i>ε</i> and asked the model to recover the clean tokens. The signal level <i>τ</i> runs from 0 (noise) to 1 (clean). For video, the model also saw the action history.</p>
          <div class="equation-row">
            <div class="equation-line"><span class="equation-name">Noisy frame tokens</span><math display="block" aria-label="Noisy tokens equal one minus tau times noise plus tau times clean tokens."><msub><mi>z</mi><mi>τ</mi></msub><mo>=</mo><mo>(</mo><mn>1</mn><mo>−</mo><mi>τ</mi><mo>)</mo><mi>ε</mi><mo>+</mo><mi>τ</mi><mi>z</mi></math></div>
            <div class="equation-line"><span class="equation-name">Flow training loss</span><math display="block" aria-label="Flow loss is the average squared token error weighted by 0.1 plus 0.9 times the signal level."><msub><mi>L</mi><mtext>flow</mtext></msub><mo>=</mo><mi mathvariant="double-struck">E</mi><mo>[</mo><mo>(</mo><mn>0.1</mn><mo>+</mo><mn>0.9</mn><mi>τ</mi><mo>)</mo><mi mathvariant="normal">MSE</mi><mo>(</mo><mover accent="true"><mi>z</mi><mo>^</mo></mover><mo>,</mo><mi>z</mi><mo>)</mo><mo>]</mo></math></div>
          </div>
          <p class="note">Flow loss weights the squared error of the clean-token prediction <i>ẑ</i> by signal level. We also tracked unweighted mean squared error (MSE) separately for videos and stills.</p>
          <p class="note context">Training mixed 70% action-labeled video with 30% still images. A pass covered 144 million target frames. During the first 90% of each pass, nine out of ten video updates used 64 frames and one used 256. During the final 10%, all video updates used 256 frames.</p>
          <figcaption>Still images had 2.3–2.7 times the prediction error of video at the end of each pass (0.243 vs. 0.090 after pass four).</figcaption>
        </figure>
        <figure class="surface" id="action-conditioning">
          <h3>Shuffling the actions raised prediction loss by 17%</h3>
          <p class="note">A Minecraft scene often changes little between frames, allowing a predictor to rely on visual continuity alone. To test whether our model also uses player input, we follow Hansen and Wang and shuffle actions between examples while keeping frames and noise fixed. {% cite hansen2026hallucination %}</p>
          <div class="equation-row">
            <div class="equation-line"><span class="equation-name">Action-shuffle penalty</span><math display="block" aria-label="Shuffle increase equals one hundred percent times shuffled loss divided by recorded-action loss minus one."><msub><mi>Δ</mi><mtext>shuffle</mtext></msub><mo>=</mo><mn>100</mn><mo>%</mo><mo>(</mo><mfrac><msub><mi>L</mi><mtext>shuffled</mtext></msub><msub><mi>L</mi><mtext>recorded</mtext></msub></mfrac><mo>−</mo><mn>1</mn><mo>)</mo></math></div>

          </div>
          <div class="single-readout"><div>
              <div class="legend study-legend" aria-label="Action probe"><span><i class="" style="--key:var(--accent)" aria-hidden="true"></i>Recorded actions</span><span><i class="dashed" style="--key:var(--chart-control)" aria-hidden="true"></i>Shuffled actions</span></div>
              <img src="{{ '/assets/img/2027-04-30-every-click-counts/study-dynamics-action-shuffle.webp' | relative_url }}" width="840" height="480" loading="lazy" alt="Flow losses for the same training inputs with correct or exchanged actions. At 240k updates, the losses are 0.0410 and 0.0482, respectively.">
            </div></div>
          <figcaption>At 240k, shuffling actions increased flow loss from 0.0410 to 0.0482 (<strong>+17.4%</strong>). The model is sensitive to player input, but this does not establish that it predicts the consequences correctly when generating successive frames.</figcaption>
        </figure>
        <figure class="surface" id="dynamics-losses">
          <h3>Flow loss and video quality ranked checkpoints differently</h3>
          <p class="note">Flow loss compares predicted clean tokens with the recording. Shortcut loss asks whether one denoising step reaches the same prediction as two half steps. The target uses their mean velocity <i>v̄</i>, clipped componentwise to [−4, 4].</p>
          <div class="equation-row">
            <div class="equation-line"><span class="equation-name">Two-half-step target</span><math display="block" aria-label="The shortcut target is the noisy tokens plus one minus tau times the clipped mean velocity of two half steps."><msub><mi>z</mi><mo>∗</mo></msub><mo>=</mo><msub><mi>z</mi><mi>τ</mi></msub><mo>+</mo><mo>(</mo><mn>1</mn><mo>−</mo><mi>τ</mi><mo>)</mo><mover accent="true"><mi>v</mi><mo>¯</mo></mover></math></div>
            <div class="equation-line"><span class="equation-name">Shortcut prediction MSE</span><math display="block" aria-label="Plotted shortcut error is the average mean squared error between the coarse prediction and that target."><msub><mi>M</mi><mtext>shortcut</mtext></msub><mo>=</mo><mi mathvariant="double-struck">E</mi><mo>[</mo><mi mathvariant="normal">MSE</mi><mo>(</mo><msub><mover accent="true"><mi>z</mi><mo>^</mo></mover><mtext>coarse</mtext></msub><mo>,</mo><msub><mi>z</mi><mo>∗</mo></msub><mo>)</mo><mo>]</mo></math></div>
          </div>
          <p class="note">The two half steps give a fixed clean-token target <i>z</i><sub>∗</sub>. We plot unweighted shortcut MSE. Training used the same weight as for flow, 0.1 + 0.9<i>τ</i>. <a href="https://arxiv.org/html/2509.24527v1#S3.SS2">Dreamer 4 dynamics objective</a></p>
          <div class="legend study-legend" aria-label="Pass count and update when shortcut training began">
            <span><i class="dashed square" style="--key:var(--chart-control)" aria-hidden="true"></i>Two passes · shortcut begins at 25k</span>
            <span><i class="dotted diamond" style="--key:var(--chart-violet)" aria-hidden="true"></i>Two passes · shortcut begins at 50k</span>
            <span><i class="circle" style="--key:var(--accent)" aria-hidden="true"></i>Four passes · shortcut begins at 124k</span>
          </div>
          <div class="loss-panels study-panels">
            <img src="{{ '/assets/img/2027-04-30-every-click-counts/study-dynamics-flow.webp' | relative_url }}" width="840" height="480" loading="lazy" alt="Weighted empirical flow loss from pass two onward. The runs that introduced shortcuts at 25k and 50k end at 0.0342 and 0.0334 after two passes. The four-pass run ends at 0.0348.">
            <img src="{{ '/assets/img/2027-04-30-every-click-counts/study-dynamics-bootstrap.webp' | relative_url }}" width="840" height="480" loading="lazy" alt="Shortcut MSE on a log scale. The two-pass schedules finish at 0.00117 and 0.00122. The four-pass curve starts when shortcut targets are enabled and finishes at 0.00112.">
          </div>
          <p class="note context">Two-pass runs started learning shortcuts at 25k or 50k updates and finished with a shortcut MSE near 0.0012. The four-pass run began shortcut training at 124k, using a quarter of its examples.</p>
          <div class="grid context checkpoint-comparison">
            <div>
              <table class="mini-table referenced-table" aria-label="Four-pass training losses and four-step rollout quality with a dynamics learning-rate cap of 3 × 10⁻⁴ every pass" id="table-flow-and-rollouts"><caption><a class="table-number" title="Return to the passage discussing this table" aria-label="Table 2, return to the discussion of training losses and four-step video predictions" href="#flow-rollout-text">Table 2</a>. Training losses and four-step video predictions with the dynamics LR cap at 3 × 10⁻⁴ every pass</caption>
                <thead><tr><th scope="col">Dynamics updates</th><th scope="col">Weighted flow loss ↓</th><th scope="col">Shortcut prediction MSE ↓</th><th scope="col">Gain over a frozen frame (dB) ↑</th></tr></thead>
                <tbody>
                  <tr><th scope="row">125k updates</th><td class="best-result"><strong data-table-best="">0.0364</strong></td><td>0.00499</td><td id="rollout-125k" class="table-value" tabindex="-1">−5.73 dB</td></tr>
                  <tr><th scope="row">180k updates</th><td>0.0376</td><td class="best-result"><strong data-table-best="">0.00365</strong></td><td class="good table-value best-result" id="rollout-180k" tabindex="-1"><strong data-table-best="">+1.76 dB</strong></td></tr>
                </tbody>
              </table>
              <p class="note context table-passage" id="flow-rollout-text">From 125k to 180k, flow loss edged up (0.0364 to 0.0376) while shortcut error fell 27%. The four-step model went from losing to the frozen-frame baseline (<a class="table-ref" href="#rollout-125k" title="Table 2 · 125k updates" aria-label="−5.73 dB (Table 2, 125k updates)">−5.73 dB</a>) to beating it (<a class="table-ref" href="#rollout-180k" title="Table 2 · 180k updates" aria-label="+1.76 dB (Table 2, 180k updates)">+1.76 dB</a>).</p>
            </div>
            <img class="study-plot" src="{{ '/assets/img/2027-04-30-every-click-counts/dynamics-flow-and-rollouts.webp' | relative_url }}" width="840" height="480" loading="lazy" alt="Eleven checkpoints trained with a 3 × 10⁻⁴ dynamics LR cap every pass. Similar training flow losses produced a wide range of video scores. The rank correlation with 6.4-second FVD was +0.23.">
          </div>
          <figcaption>Across 11 checkpoints (135k–247k at the 3 × 10⁻⁴ cap), flow loss and 6.4-second FVD had a rank correlation of just <strong>+0.23</strong>. On this diagnostic panel, lower flow loss was therefore a poor indicator of better rollout quality.</figcaption>
        </figure>

<figure class="surface" id="dynamics-training-budget">
          <h3>Additional training helped only with a lower learning-rate cap</h3>
          <p class="note">We compared predictions with recorded frames using perceptual distance (LPIPS, lower is better). The two-pass model scored 0.501. At the same cap, the four-pass model scored 0.540 and outperformed the two-pass model on 3 of 12 hard videos. With a lower cap, it scored <strong>0.465</strong> and outperformed the two-pass model on 9 of 12.</p>

          <figcaption>Two passes ended at 123,626 updates and four at 247,252. Longer runs also reshuffled training windows and delayed shortcut training from 50k to 124k. The two four-pass runs share those changes.</figcaption>
        </figure>
        <figure class="surface" id="ten-second-prediction"><h3>Which ten-second predictions beat a frozen frame?</h3><p class="note">Both 240k models saw the same actions. The baseline repeats the last recorded frame for ten seconds.</p><div class="equation-row"><div class="equation-line"><span class="equation-name">Gain over a frozen frame</span><math display="block" aria-label="PSNR gain equals ten times the base ten logarithm of frozen-frame pixel error divided by rollout pixel error."><mo>Δ</mo><mi mathvariant="normal">PSNR</mi><mo>=</mo><mn>10</mn><msub><mi>log</mi><mn>10</mn></msub><mo>(</mo><mfrac><msub><mi>M</mi><mtext>freeze</mtext></msub><msub><mi>M</mi><mtext>rollout</mtext></msub></mfrac><mo>)</mo></math></div></div><p class="note">Each <i>M</i> is mean squared RGB error over 200 predicted frames. A gain of 0 dB ties the frozen frame. A gain of 3 dB roughly halves its error. We pooled errors before taking the logarithm.</p><div class="measured-plot"><img class="wide-metric-plot" src="{{ '/assets/img/2027-04-30-every-click-counts/ten-second-video-gain.webp' | relative_url }}" width="1275" height="884" loading="lazy" alt="At 240k, keeping the cap at 3 × 10⁻⁴ beat repeating the last frame on 8 of 12 videos (+1.36 dB pooled). Stepping down to 5 × 10⁻⁵ beat it on 10 (+2.32 dB). The frozen frame did better underwater and in the Nether."><img class="small-metric-plot" src="{{ '/assets/img/2027-04-30-every-click-counts/ten-second-video-gain-mobile.webp' | relative_url }}" width="722" height="892" loading="lazy" alt="At 240k, keeping the cap at 3 × 10⁻⁴ beat repeating the last frame on 8 of 12 videos (+1.36 dB pooled). Stepping down to 5 × 10⁻⁵ beat it on 10 (+2.32 dB). The frozen frame did better underwater and in the Nether."></div><figcaption>The step-down model beat the frozen frame on <strong>10 of 12 videos</strong> (+2.32 dB pooled), compared with 8 of 12 (+1.36 dB) at the 3 × 10⁻⁴ cap. Coal mining went from −3.30 to +3.44 dB. Underwater and in the Nether, the frozen frame beat both models.</figcaption></figure>

        <div class="figure-row" id="dynamics-learning-rate">
          <figure class="surface">
            <h3>The video lead at 240k had almost vanished by 247k</h3>
            <p class="note">The schedules shared their first 130k updates. One kept a 3 × 10⁻⁴ cap. The other used 1.5 × 10⁻⁴ after 130k, 10⁻⁴ at 150k, and 5 × 10⁻⁵ from pass four (185,439 updates).</p>

            <img class="study-plot key-plot" src="{{ '/assets/img/2027-04-30-every-click-counts/dynamics-hard-video-fvd-history.webp' | relative_url }}" width="1387" height="703" loading="lazy" alt="6.4-second FVD on 12 hard videos across 23 dynamics checkpoints. At 240k, the schedule with a 3 × 10⁻⁴ cap every pass scored 1,164. The schedule that stepped down to 5 × 10⁻⁵ scored 888. By the final checkpoint, their scores were nearly equal.">
            <figcaption>At 240k, 6.4-second FVD favored the step-down model (<strong>888 vs. 1,164</strong>). By 247,252 updates, the scores were nearly even (959 vs. 957). The lowest FVD in the sweep was 847, at 150k with the 3 × 10⁻⁴ cap.</figcaption>
          </figure>
          <div class="surface" id="dynamics-heldout-fvd">
            <h3>Did the improvement extend beyond the 12 hard videos?</h3>
            <p class="note table-passage" id="dev-fvd-text">On the six menu videos at 240k, lowering the cap halved 0.8-second FVD (<a class="table-ref" href="#fvd-menu-short" title="Table 3 · six menu videos" aria-label="586 to 293 (Table 3, six menu videos)">586 to 293</a>). Four of five open-world clips also improved individually. Their pooled FVD rose (<a class="table-ref" href="#fvd-open-short" title="Table 3 · five open-world videos" aria-label="815 to 845 (Table 3, five open-world videos)">815 to 845</a>) because it compares distributions across clips.</p>
            <p class="note table-note table-passage" id="heldout-fvd-text">We tested 613 of 1,105 eligible held-out clips from 298 recording families. Going from the 247,252-update checkpoint at the 3 × 10⁻⁴ cap to the 240k step-down checkpoint lowered 6.4-second FVD from <a class="table-ref" href="#fvd-heldout-long" title="Table 3 · 613 matched rollouts" aria-label="199.6 to 140.1 (Table 3, 613 matched rollouts)">199.6 to 140.1</a>. On the 210 preselected family representatives, it fell from <a class="table-ref" href="#fvd-families-long" title="Table 3 · 210 family representatives" aria-label="241.7 to 217.6 (Table 3, 210 family representatives)">241.7 to 217.6</a>.</p>

<div id="fvd-cohort-results"><div class="scroll-table evidence-scroll" role="region" aria-label="Pooled video scores by task and evaluation sample" tabindex="0"><table class="mini-table scientific-table cohort-scores referenced-table" id="table-pooled-video-scores"><caption><a class="table-number" title="Return to the passage discussing this table" aria-label="Table 3, return to the discussion of pooled video scores" href="#heldout-fvd-text">Table 3</a>. Pooled FVD by scene and sample under the two dynamics learning-rate schedules. Lower is better at each duration.</caption><colgroup><col class="cohort-name"><col class="cohort-size"></colgroup><colgroup span="2"></colgroup><colgroup span="2"></colgroup><thead><tr><th rowspan="2" scope="col">Scene or evaluation set</th><th rowspan="2" scope="col">Rollouts</th><th colspan="2" scope="colgroup">0.8-second FVD ↓</th><th colspan="2" scope="colgroup">6.4-second FVD ↓</th></tr><tr><th scope="col">3 × 10⁻⁴<br>every pass</th><th scope="col">Step down to<br>5 × 10⁻⁵</th><th scope="col">3 × 10⁻⁴<br>every pass</th><th scope="col">Step down to<br>5 × 10⁻⁵</th></tr></thead>
<tbody><tr class="cohort-label"><th scope="rowgroup" colspan="6">Selected development videos · both checkpoints at 240k</th></tr>
<tr><th scope="row">All hard videos</th><td>12</td><td>512.7</td><td class="best-result"><strong data-table-best="">405.0</strong></td><td>1,163.8</td><td class="best-result"><strong data-table-best="">888.3</strong></td></tr>
<tr><th scope="row">All six menu videos</th><td>6</td><td>586.4</td><td id="fvd-menu-short" class="table-value best-result" tabindex="-1"><strong data-table-best="">293.0</strong></td><td>1,406.6</td><td class="best-result"><strong data-table-best="">734.2</strong></td></tr>
<tr><th scope="row">Personal inventory</th><td>2</td><td>685.1</td><td class="best-result"><strong data-table-best="">414.9</strong></td><td>1,455.0</td><td class="best-result"><strong data-table-best="">671.1</strong></td></tr>
<tr><th scope="row">Crafting table</th><td>2</td><td>1,170.0</td><td class="best-result"><strong data-table-best="">410.6</strong></td><td>1,820.0</td><td class="best-result"><strong data-table-best="">991.1</strong></td></tr>
<tr><th scope="row">Chest storage</th><td>2</td><td>754.1</td><td class="best-result"><strong data-table-best="">531.4</strong></td><td>1,932.5</td><td class="best-result"><strong data-table-best="">1,422.8</strong></td></tr>
<tr><th scope="row">Menu transition</th><td>1</td><td>1,428.9</td><td class="best-result"><strong data-table-best="">1,074.1</strong></td><td><span aria-label="Insufficient windows">—</span></td><td><span aria-label="Insufficient windows">—</span></td></tr>
<tr><th scope="row">Open world</th><td>5</td><td class="best-result"><strong data-table-best="">815.0</strong></td><td id="fvd-open-short" class="table-value" tabindex="-1">845.3</td><td class="best-result"><strong data-table-best="">1,363.6</strong></td><td>1,653.5</td></tr></tbody>
<tbody><tr class="cohort-label"><th scope="rowgroup" colspan="6">Held-out evaluation · 247,252 updates with the 3 × 10⁻⁴ cap and 240k with the step-down schedule</th></tr>
<tr><th scope="row">All matched rollouts</th><td>613</td><td>105.2</td><td class="best-result"><strong data-table-best="">74.7</strong></td><td>199.6</td><td id="fvd-heldout-long" class="table-value best-result" tabindex="-1"><strong data-table-best="">140.1</strong></td></tr>
<tr><th scope="row">Family representatives (subset)</th><td>210</td><td>107.2</td><td class="best-result"><strong data-table-best="">88.6</strong></td><td>241.7</td><td id="fvd-families-long" class="table-value best-result" tabindex="-1"><strong data-table-best="">217.6</strong></td></tr></tbody></table></div><p class="note numeric-note">The menu transition supplies only one long window (dash). Development groups overlap. The 210 family representatives are part of the 613 rollouts.</p></div>
</div>
        </div>
        <figure class="surface">
          <h3>A model can keep the workbench and lose the recipe</h3>
          <div class="fixture-grid">
            <figure><img src="{{ '/assets/img/2027-04-30-every-click-counts/dynamics-240k-recorded.webp' | relative_url }}" width="420" height="280" loading="lazy" alt="Recorded three-by-three crafting grid with two cobblestone blocks and an empty output slot"><figcaption>Recording</figcaption></figure>
            <figure><img src="{{ '/assets/img/2027-04-30-every-click-counts/dynamics-240k-original.webp' | relative_url }}" width="420" height="280" loading="lazy" alt="At 240k, the model trained with a 3 × 10⁻⁴ cap every pass predicts a chest full of items in place of the crafting grid."><figcaption>3 × 10⁻⁴ every pass · 240k</figcaption></figure>
            <figure><img src="{{ '/assets/img/2027-04-30-every-click-counts/dynamics-240k-stepped.webp' | relative_url }}" width="420" height="280" loading="lazy" alt="At 240k, the model trained with the cap stepped down to 5 × 10⁻⁵ predicts the crafting grid with different ingredients."><figcaption>Step down to 5 × 10⁻⁵ · 240k</figcaption></figure>
          </div>
          <figcaption>Four seconds after the same actions, the model trained at a 3 × 10⁻⁴ cap draws a chest in place of the workbench. The step-down model keeps the workbench but replaces two cobblestone blocks. The same click would now act on a different recipe.</figcaption>
        </figure>
        <div class="surface" id="dynamics-hard-tasks">
          <h3>Which details did the 240k model still lose?</h3>
          <p class="note table-passage" id="hard-scene-text">Lowering the cap improved 0.8-second FVD on 10 of 12 videos. The exceptions were the large chest and the desert. Frame-to-frame error fell on all 12 (mean 0.01362 to 0.00551), even when the model drew the wrong menu.</p>

        <div id="hard-video-scores">
          <p class="note table-note">Frame-to-frame error compares the RGB changes Δ in the prediction <i>x̂</i> and the recording <i>x</i>, averaged over frames, channels, and pixels.</p>
          <div class="equation-row"><div class="equation-line"><span class="equation-name">Frame-to-frame error</span><math display="block" aria-label="Motion error is the average squared difference between predicted and recorded frame-to-frame changes."><msub><mi>M</mi><mi mathvariant="normal">motion</mi></msub><mo>=</mo><mo>⟨</mo><msup><mrow><mo>(</mo><mo>Δ</mo><msub><mover accent="true"><mi>x</mi><mo>^</mo></mover><mi>t</mi></msub><mo>−</mo><mo>Δ</mo><msub><mi>x</mi><mi>t</mi></msub><mo>)</mo></mrow><mn>2</mn></msup><mo>⟩</mo></math></div></div>

          <p class="note numeric-note">Each video supplies twelve short windows and just one long window. Per-video FVD is available only at the shorter duration.</p>
        </div>

<div class="grid task-gallery">
            <figure>
              <h4>Personal inventory by a lake</h4>
              <div class="video-shell">
                <div class="video-labels"><div>Recording</div><div class="result">240k prediction</div></div>
                <video width="1280" height="336" controls playsinline muted preload="none" poster="{{ '/assets/img/2027-04-30-every-click-counts/dynamics-240k-inventory.webp' | relative_url }}" src="{{ '/assets/html/2027-04-30-every-click-counts/dynamics-240k-inventory.mp4' | relative_url }}" aria-label="Inventory and recipe book by a lake. The recording is on the left and the 240k dynamics prediction is on the right."></video>
              </div>
              <figcaption>The inventory stays open, but the recipe book and many items disappear.</figcaption>
            </figure>
            <figure>
              <h4>Using a workbench</h4>
              <div class="video-shell">
                <div class="video-labels"><div>Recording</div><div class="result">240k prediction</div></div>
                <video width="1280" height="336" controls playsinline muted preload="none" poster="{{ '/assets/img/2027-04-30-every-click-counts/dynamics-240k-crafting.webp' | relative_url }}" src="{{ '/assets/html/2027-04-30-every-click-counts/dynamics-240k-crafting.mp4' | relative_url }}" aria-label="Crafting table and recipe book. The recording is on the left and the 240k dynamics prediction is on the right."></video>
              </div>
              <figcaption>After five seconds, the recording shows a workbench. The model draws a furnace.</figcaption>
            </figure>
            <figure>
              <h4>Opening a large chest</h4>
              <div class="video-shell">
                <div class="video-labels"><div>Recording</div><div class="result">240k prediction</div></div>
                <video width="1280" height="336" controls playsinline muted preload="none" poster="{{ '/assets/img/2027-04-30-every-click-counts/dynamics-240k-chest.webp' | relative_url }}" src="{{ '/assets/html/2027-04-30-every-click-counts/dynamics-240k-chest.mp4' | relative_url }}" aria-label="Large chest in a wooden room. The recording is on the left and the 240k dynamics prediction is on the right."></video>
              </div>
              <figcaption>The model keeps the room but replaces the chest’s storage slots with a furnace.</figcaption>
            </figure>
            <figure>
              <h4>A menu transition beside a river</h4>
              <div class="video-shell">
                <div class="video-labels"><div>Recording</div><div class="result">240k prediction</div></div>
                <video width="1280" height="336" controls playsinline muted preload="none" poster="{{ '/assets/img/2027-04-30-every-click-counts/dynamics-240k-transition.webp' | relative_url }}" src="{{ '/assets/html/2027-04-30-every-click-counts/dynamics-240k-transition.mp4' | relative_url }}" aria-label="Menu transition by a forest and river. The recording is on the left and the 240k dynamics prediction is on the right."></video>
              </div>
              <figcaption>Both views keep the tool in hand. Bare dirt in the recording becomes a hillside in the prediction.</figcaption>
            </figure>
          </div>
        </div>
        <figure class="surface grid" id="dynamics-heldout-video">
          <div class="video-shell">
            <div class="video-labels"><div>Recording</div><div class="result">240k prediction</div></div>
            <video width="1280" height="336" controls playsinline muted preload="none" poster="{{ '/assets/img/2027-04-30-every-click-counts/dynamics-240k-mining.webp' | relative_url }}" src="{{ '/assets/html/2027-04-30-every-click-counts/dynamics-240k-mining.mp4' | relative_url }}" aria-label="Held-out coal mining, with the original recording on the left and the 240k dynamics prediction on the right."></video>
          </div>
          <figcaption><h3>The tool stays in view while its mining target disappears</h3><p class="table-note">Six seconds in, the purple pickaxe and shield are still recognizable. The coal under the crosshair, the block the player is mining, has disappeared.</p></figcaption>
        </figure>
      </div>
      <dl class="stage-lessons" aria-label="Dynamics takeaway and best practice">
        <div><dt>Takeaway</dt><dd>Lowering the learning rate improved video predictions at selected checkpoints, but task-critical errors remained. Ingredients changed, crafting interfaces were replaced, and mining targets disappeared. To determine whether these improvements matter for control, we next compare the agents learned from these checkpoints.</dd></div>
        <div><dt>Best practice</dt><dd>Replay the same actions at the denoising budget the policy will use. Pause on the click and compare the ingredients and output slot with the recording.</dd></div>
      </dl>
    </section>
</div>

## Agent fine-tuning

<div class="dreamer-study l-page">
<section class="chapter" id="agentft" aria-labelledby="agent-fine-tuning">
      <header class="chapter-head">

        <p>Until now, the model has been told which action to take. Agent fine-tuning introduces policy and reward prediction heads that learn to select actions and recognize task completion. We investigate how reward timing, demonstration sampling, and gradients from these new objectives affect the shared world model and the resulting agent. Crucially, we evaluate these choices not only through training losses but also through autonomous gameplay.</p>
      </header>
      <div class="stack">
        <figure class="surface">
              <h3>Which frame should earn the mining reward?</h3>
              <p class="note">Breaking a block and acquiring its resource are different events. For an agent learning to collect materials, this distinction determines when it receives a reward. Across 30 held-out examples, the median gap was half a second. We trained one predictor to reward the game event (the break) and another to reward the pickup. At 10k updates, we tested both on the same recordings, including 48 crafted-item pickups.</p>

              <div class="measured-plot"><img class="wide-metric-plot" src="{{ '/assets/img/2027-04-30-every-click-counts/reward-detection-by-event.webp' | relative_url }}" width="1198" height="552" loading="lazy" alt="At a threshold of 0.5, predictors trained with game-event or inventory labels detected 27 versus 0 of 30 block breaks, 6 versus 24 of 30 mined-item pickups, and 27 versus 44 of 48 crafted outputs."><img class="small-metric-plot" src="{{ '/assets/img/2027-04-30-every-click-counts/reward-detection-by-event-mobile.webp' | relative_url }}" width="722" height="603" loading="lazy" alt="At a threshold of 0.5, predictors trained with game-event or inventory labels detected 27 versus 0 of 30 block breaks, 6 versus 24 of 30 mined-item pickups, and 27 versus 44 of 48 crafted outputs."></div>
              <figcaption><p>At a threshold of 0.5, the game-event predictor detected <strong>27 of 30 breaks</strong>. With inventory labels, the number of mining pickups the predictor detected rose from <strong>6 to 24 out of 30</strong>, and the number of crafted-item pickups it detected rose from 27 to 44 out of 48.</p><p>With materials supplied, the game-event policy completed its task in 5 of 56 two-minute trials. The inventory policy succeeded once in 56 trials. The runs also differed in which recorded actions they imitated, so these trials cannot isolate the effect of reward timing.</p></figcaption>
            </figure>
        <div class="benchmark" id="evaluation">
          <p><strong>One hour in Minecraft.</strong> Could the policy collect the materials and make tools on its own? Each agent started empty-handed in MineRL 1.0 on Peaceful difficulty. Its inventory determined the next task prompt. We tracked when the agent first acquired each of nine items, from logs to iron ore, whether it crafted, mined, or found the item. {% cite guss2019minerl %}</p>
          <div class="equation-row">
            <div class="equation-line"><span class="equation-name">First pickup by minute <i>t</i></span><math display="block" aria-label="Item acquisition by game minute t is one hundred percent times the fraction of evaluated worlds whose first pickup happened by t."><msub><mi>R</mi><mi>i</mi></msub><mo>(</mo><mi>t</mi><mo>)</mo><mo>=</mo><mfrac><mrow><mn>100</mn><mo>%</mo></mrow><mi>N</mi></mfrac><munderover><mo>∑</mo><mrow><mi>e</mi><mo>=</mo><mn>1</mn></mrow><mi>N</mi></munderover><mn mathvariant="bold">1</mn><mo>[</mo><msub><mi>T</mi><mrow><mi>e</mi><mo>,</mo><mi>i</mi></mrow></msub><mo>≤</mo><mi>t</mi><mo>]</mo></math></div>
          </div>
          <p><i>T</i><sub>e,i</sub> is the first time item <i>i</i> entered inventory in world <i>e</i>, or infinity if it never did. The pickup counts even if the agent later uses the item. For each comparison, we scored the same 100 worlds in which every policy completed the full hour. The worlds can differ between comparisons. <a href="https://github.com/minerllabs/minerl/tree/v1.0.0">MineRL 1.0</a></p>
        </div>
        <figure class="surface" id="agentft-checkpoint-acquisition">
          <h3>Stone pickaxes appeared by 30k fine-tuning updates</h3>
          <p class="note">We first followed one policy through training. We trained it with inventory rewards, first sampling a task and then a demonstration clip for that task. We tested the 10k, 30k, and 60k checkpoints in the same 100 worlds.</p>
          <div class="acquisition-panels">
            <img src="{{ '/assets/img/2027-04-30-every-click-counts/minerl-agent-checkpoints-stone-pickaxe.webp' | relative_url }}" width="624" height="419" loading="lazy" alt="Percentage of worlds in which the policy acquired a stone pickaxe, by training checkpoint. Standard windows (10k, 0%, 30k, 6%, 60k, 10%).">
            <img src="{{ '/assets/img/2027-04-30-every-click-counts/minerl-agent-checkpoints-furnace.webp' | relative_url }}" width="624" height="419" loading="lazy" alt="Percentage of worlds in which the policy acquired a furnace, by training checkpoint. Standard windows (10k, 0%, 30k, 3%, 60k, 3%).">
            <img src="{{ '/assets/img/2027-04-30-every-click-counts/minerl-agent-checkpoints-iron-ore.webp' | relative_url }}" width="624" height="419" loading="lazy" alt="Percentage of worlds in which the policy acquired iron ore, by training checkpoint. Standard windows (10k, 0%, 30k, 2%, 60k, 2%).">
          </div>
          <figcaption id="imitation-checkpoint-text" class="table-passage">Stone-pickaxe acquisition climbed from <a class="table-ref" href="#imitation-stone" title="Table 4 · stone pickaxes across training checkpoints" aria-label="0% to 6% to 10% (Table 4, stone pickaxes across training checkpoints)">0% to 6% to 10%</a> across these checkpoints. Furnace and iron-ore acquisition stayed at 3% and 2% from 30k to 60k. <a href="#agentft-all-milestones">All nine milestones at these checkpoints</a></figcaption>
        </figure>
        <figure class="surface" id="fresh-spawn">
          <h3 id="video-and-action">Reward timing and demonstration sampling affect different skills</h3>
          <p class="note">At 60k, we compared three policies. Two used the standard task-then-clip sampling, one with each set of reward labels. The third used inventory rewards and sampled extra clips of players approaching resources, picking up items, and crafting.</p>
          <div class="legend study-legend" aria-label="Policies compared">
            <span><i class="dashed square" style="--key:var(--chart-control)" aria-hidden="true"></i>Standard windows · game-event rewards</span>
            <span><i class="circle" style="--key:var(--accent)" aria-hidden="true"></i>Standard windows · inventory rewards</span>
            <span><i class="dotted triangle" style="--key:var(--chart-steel)" aria-hidden="true"></i>Targeted windows · inventory rewards</span>
          </div>
          <div class="acquisition-panels">
            <img src="{{ '/assets/img/2027-04-30-every-click-counts/minerl-agent-hour-stone-pickaxe.webp' | relative_url }}" width="624" height="419" loading="lazy" alt="Percentage of worlds in which the policy acquired a stone pickaxe over an hour of play. Standard windows · game-event rewards, 6% by one hour. Targeted windows · inventory rewards, 3% by one hour. Standard windows · inventory rewards, 10% by one hour.">
            <img src="{{ '/assets/img/2027-04-30-every-click-counts/minerl-agent-hour-furnace.webp' | relative_url }}" width="624" height="419" loading="lazy" alt="Percentage of worlds in which the policy acquired a furnace over an hour of play. Standard windows · game-event rewards, 5% by one hour. Targeted windows · inventory rewards, 1% by one hour. Standard windows · inventory rewards, 3% by one hour.">
            <img src="{{ '/assets/img/2027-04-30-every-click-counts/minerl-agent-hour-iron-ore.webp' | relative_url }}" width="624" height="419" loading="lazy" alt="Percentage of worlds in which the policy acquired iron ore over an hour of play. Standard windows · game-event rewards, 1% by one hour. Targeted windows · inventory rewards, 2% by one hour. Standard windows · inventory rewards, 2% by one hour.">
          </div>
          <div class="scroll-table result-scroll" id="agentft-all-milestones" tabindex="0" role="region" aria-label="Percentage of worlds in which the policy acquired each item within one hour · 100 matched worlds"><table class="mini-table result-grid five-policies referenced-table" id="table-imitation-milestones"><caption><a class="table-number" title="Return to the passage discussing this table" aria-label="Table 4, return to the discussion of one-hour acquisition across fine-tuning recipes" href="#imitation-milestone-text">Table 4</a>. Percentage of worlds in which the policy acquired each item within one hour · 100 matched worlds<span class="table-swipe">Scroll across for all columns.</span></caption><colgroup></colgroup><colgroup span="3"></colgroup><colgroup span="2"></colgroup><thead><tr><th scope="col" rowspan="2">Item acquired</th><th scope="colgroup" colspan="3">Standard windows · inventory rewards</th><th scope="colgroup" colspan="2">Alternative recipes at 60k</th></tr><tr><th scope="col">10k updates</th><th scope="col">30k updates</th><th scope="col">60k updates</th><th scope="col">Standard windows<br>Game-event rewards</th><th scope="col">Targeted windows<br>Inventory rewards</th></tr></thead><tbody>

<tr><th scope="row">Log</th><td>84%</td><td>92%</td><td class="best-result"><strong data-table-best="">94%</strong></td><td class="best-result"><strong data-table-best="">94%</strong></td><td>84%</td></tr>
<tr><th scope="row">Planks</th><td>77%</td><td>88%</td><td class="best-result"><strong data-table-best="">92%</strong></td><td>87%</td><td>82%</td></tr>
<tr><th scope="row">Stick</th><td>66%</td><td>85%</td><td class="best-result"><strong data-table-best="">89%</strong></td><td>75%</td><td>73%</td></tr>
<tr><th scope="row">Crafting table</th><td>44%</td><td>60%</td><td class="best-result"><strong data-table-best="">81%</strong></td><td>60%</td><td>67%</td></tr>
<tr><th scope="row">Wooden pickaxe</th><td>3%</td><td>27%</td><td class="best-result"><strong data-table-best="">35%</strong></td><td>32%</td><td>29%</td></tr>
<tr><th scope="row">Cobblestone</th><td>3%</td><td class="best-result"><strong data-table-best="">24%</strong></td><td>22%</td><td class="best-result"><strong data-table-best="">24%</strong></td><td>17%</td></tr>
<tr><th scope="row">Stone pickaxe</th><td>0%</td><td>6%</td><td id="imitation-stone" class="table-value best-result" tabindex="-1"><strong data-table-best="">10%</strong></td><td>6%</td><td>3%</td></tr>
<tr><th scope="row">Furnace</th><td>0%</td><td>3%</td><td>3%</td><td id="imitation-furnace" class="table-value best-result" tabindex="-1"><strong data-table-best="">5%</strong></td><td>1%</td></tr>
<tr><th scope="row">Iron ore</th><td>0%</td><td class="best-result"><strong data-table-best="">2%</strong></td><td class="best-result"><strong data-table-best="">2%</strong></td><td>1%</td><td class="best-result"><strong data-table-best="">2%</strong></td></tr>
</tbody></table></div>
          <figcaption><p id="imitation-milestone-text" class="table-passage">With standard sampling, the inventory-reward policy acquired a stone pickaxe in <a class="table-ref" href="#imitation-stone" title="Table 4 · stone-pickaxe acquisition" aria-label="10% of worlds yielded a stone pickaxe (Table 4, stone-pickaxe acquisition)">10% of worlds</a>, compared with 6% for the game-event policy. For furnaces, the rates were <a class="table-ref" href="#imitation-furnace" title="Table 4 · furnace acquisition" aria-label="3% and 5% (Table 4, furnace acquisition)">3% and 5%</a>, respectively. The policy trained on extra pickup and crafting clips acquired a stone pickaxe in 3% of worlds.</p></figcaption>
        </figure>

        <figure class="surface" id="agentft-losses">
          <h3>How much should the policy update the shared video model?</h3>
          <p class="note">Should learning to act also change the world model? Policy and reward prediction errors can update both their respective heads and the shared transformer. We vary how much of these gradients reaches the transformer to examine the trade-off between preserving video predictions and learning task-relevant representations.</p>
          <div class="equation-row">
            <div class="equation-line"><span class="equation-name">Shared-network gradient</span><math display="block" aria-label="The gradient on the shared network equals the video gradient plus s times the sum of the action and reward gradients."><msub><mi>g</mi><mtext>shared</mtext></msub><mo>=</mo><msub><mi>g</mi><mtext>video</mtext></msub><mo>+</mo><mi>s</mi><mo>(</mo><msub><mi>g</mi><mtext>act</mtext></msub><mo>+</mo><msub><mi>g</mi><mtext>reward</mtext></msub><mo>)</mo></math></div>
          </div>
          <p class="note">The heads always received their full gradients. The transformer received all of the video gradient and a share <i>s</i> of the action and reward gradients. Each <i>g</i> includes its loss weight (2 for video, 1 each for action and reward) and normalization.</p>
          <p class="note context">With two passes of dynamics pretraining, we compared full sharing with zero sharing at a fine-tuning rate capped at 10<sup>−4</sup>. With four passes and step-down pretraining, the cap was 3 × 10<sup>−5</sup>. One run kept full sharing, and the other switched to one-quarter sharing at 15k updates.</p>
          <div class="legend study-legend" aria-label="Dynamics training length and share of action and reward gradients passed into the world model">
            <span><i class="dashed square" style="--key:var(--chart-control)" aria-hidden="true"></i>Two passes · full gradient</span>
            <span><i class="dotted triangle" style="--key:var(--chart-blue)" aria-hidden="true"></i>Two passes · video gradient only</span>
            <span><i class="dashed diamond" style="--key:var(--chart-violet)" aria-hidden="true"></i>Four passes · full gradient</span>
            <span><i class="circle" style="--key:var(--accent)" aria-hidden="true"></i>Four passes · quarter gradient</span>
          </div>
          <div class="loss-panels study-panels">
            <img src="{{ '/assets/img/2027-04-30-every-click-counts/study-agentft-flow.webp' | relative_url }}" width="840" height="480" loading="lazy" alt="World-model flow MSE over AgentFT updates 19k–20k. Mean values on the two-pass model were 0.0961 with full gradients and 0.0898 with blocked gradients. On the four-pass model, they were 0.0837 with full gradients and 0.0823 at 25%.">
            <img src="{{ '/assets/img/2027-04-30-every-click-counts/study-agentft-imitation.webp' | relative_url }}" width="840" height="480" loading="lazy" alt="Mean action log loss rose from 2.53 to 3.36 when auxiliary gradients were blocked on the two-pass model. Both four-pass runs remained near 2.55.">


          </div>
          <figcaption><p>In the two-pass runs, blocking the heads’ gradients lowered video error but raised action log loss from 2.53 to 3.36 and reward loss from 0.0212 to 0.0423. The four-pass runs had similar action and reward losses under either gradient-sharing setting (about 2.55 for actions and 0.0134 for rewards).</p><p>At 20k, quarter sharing gave the four-pass model a better video score (6.4-second FVD of 884 versus 967), even though the policies scored almost identically on held-out actions (log loss of 1.630 versus 1.628).</p>
            <p class="note" id="action-log-loss"><strong>Reading the losses.</strong> Action log loss measures how much probability the policy gave the player’s button presses and mouse movements. Giving a choice probability <i>p</i> costs −ln(<i>p</i>), so a more likely action has a lower loss.</p><div class="equation-row">
                <div class="equation-line"><span class="equation-name">Action log loss</span><math display="block" aria-label="Action log loss averages the sum of the negative natural logarithms of the probabilities assigned to the recorded button choice and mouse movement."><msub><mi>L</mi><mtext>act</mtext></msub><mo>=</mo><mo>−</mo><mo>⟨</mo><mi>ln</mi><msub><mi>p</mi><mtext>buttons</mtext></msub><mo>+</mo><mi>ln</mi><msub><mi>p</mi><mtext>mouse</mtext></msub><mo>⟩</mo></math></div>
                <div class="equation-line"><span class="equation-name">Reward cross-entropy</span><math display="block" aria-label="Reward loss is the mean cross-entropy between the two-bin reward target and predicted reward probabilities."><msub><mi>L</mi><mtext>reward</mtext></msub><mo>=</mo><mo>−</mo><mo>⟨</mo><munder><mo>∑</mo><mi>j</mi></munder><msub><mi>y</mi><mi>j</mi></msub><mi>ln</mi><msub><mi>q</mi><mi>j</mi></msub><mo>⟩</mo></math></div>
              </div>
            <p class="note">Each reward target spans two neighboring bins on a signed-log scale. In bin <i>j</i>, <i>y</i><sub>j</sub> is the target weight and <i>q</i><sub>j</sub> is the predicted probability. Brackets average over valid targets at eight prediction offsets.</p>
          </figcaption>
        </figure>
        <figure class="surface" id="agentft-transfer">
          <h3>Does a better video predictor make a better agent?</h3>
          <p class="note">Selecting a pretrained world model by video quality would have favored our 240k step-down checkpoint: its 6.4-second FVD was 888.3 versus 957.5 for the fixed-cap checkpoint. To test whether this advantage transfers to control, we fine-tune both using the same recipe for 30k updates and evaluate the resulting policies in Minecraft.</p>
          <div class="grid context checkpoint-comparison">
            <div class="transfer-plots" id="agentft-transfer-curves"><div class="transfer-panel"><h4>Identical fine-tuning through 30k</h4><p class="note">Through 30k, both runs used a 10<sup>−4</sup> cap and passed the full policy and reward gradients to the shared model.</p><img src="{{ '/assets/img/2027-04-30-every-click-counts/agentft-transfer-same-recipe.webp' | relative_url }}" width="1008" height="619" loading="lazy" alt="On 12 matched videos, FVD for the step-down dynamics checkpoint rises from 888.3 to 970.4 at 10k fine-tuning updates and 1,270.3 at 30k. With a 3 × 10⁻⁴ cap every pass during dynamics training, the corresponding scores are 957.5, 861.3, and 811.6."><div class="legend transfer-key"><span><i class="transfer-mark fixed" style="--key:#51677d" aria-hidden="true"></i>3 × 10⁻⁴ every pass</span><span><i class="transfer-mark solid" style="--key:#173c7b" aria-hidden="true"></i>Step down to 5 × 10⁻⁵</span></div></div><div class="transfer-panel"><h4>Trying a lower rate for the step-down model</h4><p class="note">Two runs from the step-down checkpoint used 3 × 10<sup>−5</sup>. One switched to quarter gradients at 15k. The other pretrained model continued at 10<sup>−4</sup>.</p><img src="{{ '/assets/img/2027-04-30-every-click-counts/agentft-transfer-recovery.webp' | relative_url }}" width="1008" height="619" loading="lazy" alt="From 30k to 60k, FVD for the step-down dynamics checkpoint with a quarter gradient falls from 976.2 through 904.8 at 45k to 875.5. At 60k, the same dynamics checkpoint with a full gradient scores 1,043.4. The model pretrained with a 3 × 10⁻⁴ cap every pass scores 968.2."><div class="legend transfer-key"><span><i class="transfer-mark fixed" style="--key:#51677d" aria-hidden="true"></i>3 × 10⁻⁴ every pass · full gradient</span><span><i class="transfer-mark triangle" style="--key:#2d669b" aria-hidden="true"></i>Step down to 5 × 10⁻⁵ · full gradient</span><span><i class="transfer-mark solid" style="--key:#173c7b" aria-hidden="true"></i>Step down to 5 × 10⁻⁵ · quarter gradient</span></div></div></div>

          </div>
          <figcaption><p id="transfer-pickaxe-text" class="table-passage">The model trained at the 3 × 10⁻⁴ cap took the video lead within <strong>10k updates</strong>. By 30k, its FVD was 811.6 versus 1,270.3 for the step-down model. The two policies scored similarly on 10,491 recorded actions (log losses of 1.593 and 1.605). Their one-hour wooden-pickaxe rates were <a class="table-ref" href="#transfer-wooden-pickaxe" title="Table 5 · wooden pickaxes after 30k updates" aria-label="27% and 13% (Table 5, wooden pickaxes after 30k updates)">27% and 13%</a>, respectively.</p><p id="transfer-recovery-text" class="table-passage">In a separate run, the step-down model used a lower fine-tuning rate and quarter gradients. By 60k, it had regained its lead on video quality (<strong>FVD of 875.5</strong> versus 968.2) and had slightly lower action log loss (1.592 versus 1.607). In Minecraft, it acquired a stone pickaxe in <a class="table-ref" href="#transfer-stone-60k" title="Table 6 · stone pickaxes at 60k" aria-label="1% of worlds versus 7% (Table 6, stone pickaxes at 60k)">1% of worlds versus 7%</a> for the other policy.</p><p>Neither pretrained video quality nor held-out imitation loss consistently identified the better-performing policy among our tested configurations. Predicting a crafting slot and choosing where to click may require different features, although establishing this mechanism would require directly examining the learned representations. Nilaksh et al. report a related gap between reconstruction quality and robotic control. {% cite nilaksh2026reconstruction %}</p></figcaption>
        </figure>
        <div>

              <div class="scroll-table result-scroll" id="agentft-parent-milestones" tabindex="0" role="region" aria-label="Worlds that acquired each item after 30k fine-tuning updates · 100 matched worlds"><table class="mini-table result-grid two-policies referenced-table" id="table-dynamics-parent-milestones"><caption><a class="table-number" title="Return to the passage discussing this table" aria-label="Table 5, return to the discussion of one-hour acquisition by dynamics checkpoint" href="#transfer-pickaxe-text">Table 5</a>. One-hour acquisition by dynamics LR schedule. Both policies received the same 30k-update fine-tuning recipe and played the same 100 worlds.<span class="table-swipe">Scroll across for all columns.</span></caption><thead><tr><th scope="col">Item acquired</th><th scope="col">3 × 10⁻⁴ every pass<br>247,252 dynamics updates</th><th scope="col">Step down to 5 × 10⁻⁵<br>240k dynamics updates</th></tr></thead><tbody>

<tr><th scope="row">Log</th><td class="best-result"><strong data-table-best="">91%</strong></td><td>79%</td></tr>
<tr><th scope="row">Planks</th><td class="best-result"><strong data-table-best="">87%</strong></td><td>77%</td></tr>
<tr><th scope="row">Stick</th><td class="best-result"><strong data-table-best="">84%</strong></td><td>69%</td></tr>
<tr><th scope="row">Crafting table</th><td class="best-result"><strong data-table-best="">59%</strong></td><td>44%</td></tr>
<tr><th scope="row">Wooden pickaxe</th><td id="transfer-wooden-pickaxe" class="table-value best-result" tabindex="-1"><strong data-table-best="">27%</strong></td><td>13%</td></tr>
<tr><th scope="row">Cobblestone</th><td class="best-result"><strong data-table-best="">24%</strong></td><td>7%</td></tr>
<tr><th scope="row">Stone pickaxe</th><td class="best-result"><strong data-table-best="">6%</strong></td><td>1%</td></tr>
<tr><th scope="row">Furnace</th><td class="best-result"><strong data-table-best="">3%</strong></td><td>0%</td></tr>
<tr><th scope="row">Iron ore</th><td class="best-result"><strong data-table-best="">2%</strong></td><td>0%</td></tr>
</tbody></table></div>

            </div>

        <section class="surface" id="later-agentft-policies"><h3>How far did the later policies get in an hour?</h3><p class="note table-passage" id="gradient-milestone-text">At 60k, the policy pretrained at 3 × 10⁻⁴ acquired a wooden pickaxe in 33% of worlds, versus 27% after step-down pretraining. A separate 80k run from the step-down checkpoint <a class="table-ref" href="#gradient-stone" title="Table 6 · stone pickaxes for the two gradient settings" aria-label="acquired a stone pickaxe in 10% of worlds (Table 6, stone pickaxes for the two gradient settings)">acquired a stone pickaxe in 10% of worlds</a> with full gradients and a 5 × 10<sup>−5</sup> fine-tuning rate.</p><div class="scroll-table result-scroll" id="later-agentft-milestones" tabindex="0" role="region" aria-label="Percentage of worlds in which the policy acquired each item within one hour · separate 100-world comparison"><table class="mini-table result-grid three-policies referenced-table" id="table-gradient-milestones"><caption><a class="table-number" title="Return to the passage discussing this table" aria-label="Table 6, return to the discussion of one-hour acquisition with different gradient settings" href="#gradient-milestone-text">Table 6</a>. One-hour acquisition in 100 matched worlds. Each column names the dynamics LR schedule, followed by the fine-tuning updates and gradient share.<span class="table-swipe">Scroll across for all columns.</span></caption><thead><tr><th scope="col">Item acquired</th><th scope="col">3 × 10⁻⁴ every pass<br>60k · full gradient</th><th scope="col">Step down to 5 × 10⁻⁵<br>60k · quarter gradient</th><th scope="col">Step down to 5 × 10⁻⁵<br>80k · full gradient</th></tr></thead><tbody>

<tr><th scope="row">Log</th><td class="best-result"><strong data-table-best="">95%</strong></td><td>87%</td><td>92%</td></tr>
<tr><th scope="row">Planks</th><td class="best-result"><strong data-table-best="">91%</strong></td><td>85%</td><td>89%</td></tr>
<tr><th scope="row">Stick</th><td class="best-result"><strong data-table-best="">85%</strong></td><td>81%</td><td>84%</td></tr>
<tr><th scope="row">Crafting table</th><td class="best-result"><strong data-table-best="">78%</strong></td><td>65%</td><td>75%</td></tr>
<tr><th scope="row">Wooden pickaxe</th><td class="best-result"><strong data-table-best="">33%</strong></td><td>27%</td><td>28%</td></tr>
<tr><th scope="row">Cobblestone</th><td class="best-result"><strong data-table-best="">21%</strong></td><td>13%</td><td>20%</td></tr>
<tr><th scope="row">Stone pickaxe</th><td id="transfer-stone-60k" class="table-value" tabindex="-1">7%</td><td>1%</td><td id="gradient-stone" class="table-value best-result" tabindex="-1"><strong data-table-best="">10%</strong></td></tr>
<tr><th scope="row">Furnace</th><td class="best-result"><strong data-table-best="">3%</strong></td><td>1%</td><td>2%</td></tr>
<tr><th scope="row">Iron ore</th><td class="best-result"><strong data-table-best="">2%</strong></td><td>0%</td><td>1%</td></tr>
</tbody></table></div></section>
      </div>
      <dl class="stage-lessons" aria-label="Agent fine-tuning takeaway and best practice">
        <div><dt>Takeaway</dt><dd>Imitation produces agents capable of acquiring wooden and stone pickaxes, but video quality and action log loss are unreliable guides to which policy performs best in Minecraft. We now investigate whether imagination training can improve these skills without collecting additional gameplay.</dd></div>
        <div><dt>Best practice</dt><dd>Check the reward on the frame where the item first appears in the agent’s inventory. When choosing a policy for imagination, run the candidates in the same worlds and compare how often they reach the milestone you care about. Video quality and action log loss alone may be poor guides to that outcome.</dd></div>
      </dl>
    </section>
</div>

## Imagination

<div class="dreamer-study l-page">
<section class="chapter" id="imagination-section" aria-labelledby="imagination">
      <header class="chapter-head">

        <p> <strong>Imagine learning to craft a pickaxe by repeatedly practicing the final click that collects it. You might learn to collect the tool without learning to arrange its ingredients. Each imagined rollout covers only 16 actions, or 0.8 seconds of gameplay. Starting near a successful pickup can therefore expose the agent to very different decisions than starting during recipe preparation. We test whether reallocating a small fraction of imagination starts toward these earlier decisions improves behavior in Minecraft.</strong> </p>
        <p class="note context">The critic estimates future reward <i>V</i>. An action’s <strong>advantage</strong>, <math aria-label="Advantage equals the imagined lambda-return minus the critic's estimate."><msub><mi>A</mi><mi>t</mi></msub><mo>=</mo><msub><mi>G</mi><mi>t</mi></msub><mo>−</mo><msub><mi>V</mi><mi>t</mi></msub></math>, compares its imagined return <i>G</i> with that estimate. Changing the starting frame changes which actions the policy can practice and directly optimize within the short imagined rollout.</p>
      </header>
      <div class="stack">
        <figure class="surface featured-result" id="earlier-crafting-starts">
          <h3>Earlier Crafting Starts raised wooden-pickaxe acquisition from 13% to 37%</h3>
          <p class="note">We initialize both policies from the selected 60k-update imitation policy, freeze the world model and reward predictor, and train the policy and value heads for 2,000 updates. The control samples approximately half its starts randomly and half near task events such as pickups. <strong>Earlier Crafting Starts</strong> reallocates 317 of 16,200 starts (about 2%) to opening the workbench, aiming, or placing an ingredient. The two configurations use the same world model, rollout horizon, learning rule, and penalty for departing from imitation.</p>

          <div class="loss-panels study-panels">
            <div class="measured-plot crafting-plot"><img class="wide-metric-plot" src="{{ '/assets/img/2027-04-30-every-click-counts/imagination-hour-wood-matched.webp' | relative_url }}" width="1007" height="639" loading="lazy" alt="One-hour wooden-pickaxe acquisition in the same 100 worlds. Earlier Crafting Starts reached 37%, task-event starts reached 13%, and imitation alone reached 34%."><img class="small-metric-plot" src="{{ '/assets/img/2027-04-30-every-click-counts/imagination-hour-wood-matched-mobile.webp' | relative_url }}" width="669" height="558" loading="lazy" alt="One-hour wooden-pickaxe acquisition in the same 100 worlds. Earlier Crafting Starts reached 37%, task-event starts reached 13%, and imitation alone reached 34%."></div>
            <div class="measured-plot crafting-plot"><img class="wide-metric-plot" src="{{ '/assets/img/2027-04-30-every-click-counts/imagination-hour-cobble-matched.webp' | relative_url }}" width="1007" height="639" loading="lazy" alt="One-hour cobblestone acquisition in the same 100 worlds. Earlier Crafting Starts reached 27%, task-event starts reached 11%, and imitation alone reached 23%."><img class="small-metric-plot" src="{{ '/assets/img/2027-04-30-every-click-counts/imagination-hour-cobble-matched-mobile.webp' | relative_url }}" width="669" height="558" loading="lazy" alt="One-hour cobblestone acquisition in the same 100 worlds. Earlier Crafting Starts reached 27%, task-event starts reached 11%, and imitation alone reached 23%."></div>
          </div>
          <figcaption id="crafting-hour-text" class="table-passage">By minute 30, wooden-pickaxe acquisition was 31% with crafting setup, 10% with task-event starts, and 29% with imitation alone. The <a class="table-ref" href="#crafting-starts-wooden-pickaxe" title="Table 8 · imitation and both imagination policies at one hour" aria-label="one-hour pickaxe rates (Table 8, imitation and both imagination policies at one hour)">one-hour pickaxe rates</a> were 37%, 13%, and 34%, respectively. Cobblestone followed the same order.</figcaption>
        </figure>
        <figure class="surface">
          <h3>In which worlds did starting earlier change the outcome?</h3>
          <p class="note">The policies played the same worlds. The paired gain is the percentage of worlds in which only the setup policy succeeded minus the percentage in which only the task-event policy succeeded.</p><div class="equation-row" id="paired-rate-equation"><div class="equation-line"><span class="equation-name">Paired difference (percentage points)</span><math display="block" aria-label="The difference in percentage points equals one hundred times the number of worlds successful only with Earlier Crafting Starts minus the number successful only with Task-event starts, divided by the total paired worlds."><msub><mi>Δ</mi><mtext>paired</mtext></msub><mo>=</mo><mn>100</mn><mo>×</mo><mfrac><mrow><msub><mi>n</mi><mtext>craft only</mtext></msub><mo>−</mo><msub><mi>n</mi><mtext>event only</mtext></msub></mrow><mi>N</mi></mfrac></math></div></div>
          <div class="scroll-table result-scroll" id="paired-hour-milestones" tabindex="0" role="region" aria-label="What happened in the same world by minute 60 · percentages of all 100 worlds"><table class="mini-table result-grid paired-outcomes referenced-table" id="table-paired-starts"><caption><a class="table-number" title="Return to the passage discussing this table" aria-label="Table 7, return to the discussion of paired outcomes for task-event and crafting-setup starts" href="#paired-start-text">Table 7</a>. Paired one-hour outcomes for Earlier Crafting Starts and Task-event starts. Each outcome is a share of all 100 worlds. Bold marks the larger policy-only share for each item and the largest paired gain.<span class="table-swipe">Scroll across for all columns.</span></caption><thead><tr><th scope="col">Item acquired</th><th scope="col">Acquired only with<br>Earlier Crafting Starts</th><th scope="col">Acquired only with<br>Task-event starts</th><th scope="col">Acquired by<br>both policies</th><th scope="col">Acquired by<br>neither policy</th><th scope="col">Crafting minus task-event starts<br>(percentage points)</th></tr></thead><tbody>

<tr><th scope="row">Log</th><td class="best-result"><strong data-table-best="">18%</strong></td><td>5%</td><td>74%</td><td>3%</td><td>+13</td></tr>
<tr><th scope="row">Planks</th><td class="best-result"><strong data-table-best="">19%</strong></td><td>5%</td><td>73%</td><td>3%</td><td>+14</td></tr>
<tr><th scope="row">Stick</th><td class="best-result"><strong data-table-best="">28%</strong></td><td>8%</td><td>61%</td><td>3%</td><td>+20</td></tr>
<tr><th scope="row">Crafting table</th><td class="best-result"><strong data-table-best="">25%</strong></td><td>6%</td><td>62%</td><td>7%</td><td>+19</td></tr>
<tr class="focus-milestone"><th scope="row">Wooden pickaxe</th><td class="best-result"><strong data-table-best="">28%</strong></td><td>4%</td><td>9%</td><td>59%</td><td id="paired-wooden-pickaxe" class="table-value best-result" tabindex="-1"><strong data-table-best="">+24</strong></td></tr>
<tr><th scope="row">Cobblestone</th><td class="best-result"><strong data-table-best="">20%</strong></td><td>4%</td><td>7%</td><td>69%</td><td>+16</td></tr>
<tr><th scope="row">Stone pickaxe</th><td class="best-result"><strong data-table-best="">9%</strong></td><td>4%</td><td>0%</td><td>87%</td><td>+5</td></tr>
<tr><th scope="row">Furnace</th><td class="best-result"><strong data-table-best="">7%</strong></td><td>1%</td><td>0%</td><td>92%</td><td>+6</td></tr>
<tr><th scope="row">Iron ore</th><td class="best-result"><strong data-table-best="">2%</strong></td><td>0%</td><td>0%</td><td>98%</td><td>+2</td></tr>
</tbody></table></div>
          <figcaption id="paired-start-text" class="table-passage">Earlier Crafting Starts improved wooden-pickaxe acquisition over task-event starts by <a class="table-ref" href="#paired-wooden-pickaxe" title="Table 7 · paired wooden-pickaxe outcomes" aria-label="+24 percentage points (Table 7, paired wooden-pickaxe outcomes)">24 percentage points</a> (95% confidence interval: +14 to +34). However, the improvement over imitation alone was only 3 points (−10 to +16). Earlier practice recovered performance lost during task-event-based imagination training, but did not establish a reliable improvement over imitation. Both intervals use 20,000 bootstrap resamples of matched worlds.</figcaption>
        </figure>
        <figure class="surface" id="pickaxe-after-table">
          <h3>After finding a crafting table, how often did each policy acquire a pickaxe?</h3>

          <figcaption>In 47 worlds, all three policies found a crafting table by minute 50. Within ten minutes of picking up the table, the setup and imitation policies each acquired a wooden pickaxe in 38% of those worlds (18/47), compared with 15% for the task-event policy (7/47). Materials on hand could differ.</figcaption>
        </figure>
        <figure class="surface" id="imagination-scenarios">
          <h3>The gain appeared between 1,500 and 2,000 updates</h3>
          <p class="note">We evaluated both checkpoints in the same 100 worlds used to plot the pickaxe curves.</p>
          <div class="scroll-table result-scroll" id="initial-imagination-milestones" tabindex="0" role="region" aria-label="One-hour first pickups on the initial crafting-start panel · 100 matched worlds"><table class="mini-table result-grid four-policies referenced-table" id="table-crafting-starts"><caption><a class="table-number" title="Return to the passage discussing this table" aria-label="Table 8, return to the discussion of one-hour acquisition on the initial crafting-start comparison" href="#crafting-start-text">Table 8</a>. One-hour acquisition before imagination and after 1,500 or 2,000 policy updates in the same 100 worlds.<span class="table-swipe">Scroll across for all columns.</span></caption><colgroup></colgroup><colgroup span="1"></colgroup><colgroup span="1"></colgroup><colgroup span="2"></colgroup><thead><tr><th scope="col" rowspan="2">Item acquired</th><th scope="colgroup" colspan="1">Imitation only</th><th scope="colgroup" colspan="1">Task-event starts</th><th scope="colgroup" colspan="2">Earlier Crafting Starts</th></tr><tr><th scope="col">Before imagination</th><th scope="col">2k updates</th><th scope="col">1.5k updates</th><th scope="col">2k updates</th></tr></thead><tbody>

<tr><th scope="row">Log</th><td class="best-result"><strong data-table-best="">94%</strong></td><td>79%</td><td>88%</td><td>92%</td></tr>
<tr><th scope="row">Planks</th><td>91%</td><td>78%</td><td>88%</td><td class="best-result"><strong data-table-best="">92%</strong></td></tr>
<tr><th scope="row">Stick</th><td>87%</td><td>69%</td><td>86%</td><td class="best-result"><strong data-table-best="">89%</strong></td></tr>
<tr><th scope="row">Crafting table</th><td>76%</td><td>68%</td><td>81%</td><td id="crafting-starts-table" class="table-value best-result" tabindex="-1"><strong data-table-best="">87%</strong></td></tr>
<tr><th scope="row">Wooden pickaxe</th><td>34%</td><td>13%</td><td>18%</td><td id="crafting-starts-wooden-pickaxe" class="table-value best-result" tabindex="-1"><strong data-table-best="">37%</strong></td></tr>
<tr><th scope="row">Cobblestone</th><td>23%</td><td>11%</td><td>9%</td><td class="best-result"><strong data-table-best="">27%</strong></td></tr>
<tr><th scope="row">Stone pickaxe</th><td>8%</td><td>4%</td><td>3%</td><td class="best-result"><strong data-table-best="">9%</strong></td></tr>
<tr><th scope="row">Furnace</th><td>3%</td><td>1%</td><td>0%</td><td class="best-result"><strong data-table-best="">7%</strong></td></tr>
<tr><th scope="row">Iron ore</th><td class="best-result"><strong data-table-best="">2%</strong></td><td>0%</td><td>0%</td><td class="best-result"><strong data-table-best="">2%</strong></td></tr>
</tbody></table></div>
          <figcaption id="crafting-start-text" class="table-passage">Wooden-pickaxe acquisition climbed from <a class="table-ref" href="#crafting-starts-wooden-pickaxe" title="Table 8 · wooden pickaxes" aria-label="18% at 1,500 updates to 37% at 2,000 (Table 8, wooden pickaxes)">18% at 1,500 updates to 37% at 2,000</a>. Crafting-table acquisition rose from <a class="table-ref" href="#crafting-starts-table" title="Table 8 · crafting tables" aria-label="81% to 87% (Table 8, crafting tables)">81% to 87%</a>.</figcaption>
        </figure>
        <figure class="surface" id="imagination-start-mixture">
          <h3>What could the agent practice before the recorded pickup?</h3>
          <p class="note table-passage" id="practice-window-text">We replaced every other wooden-pickaxe event start with a draw from 35 setup windows. Opening the workbench, placing an ingredient, and aiming accounted for <a class="table-ref" href="#table-practice-windows" title="Table 9 · training draws by phase" aria-label="106, 106, and 105 draws (Table 9, training draws by phase)">106, 106, and 105 draws</a>, respectively.</p>
          <div class="grid context">
            <div>
              <table class="mini-table referenced-table" aria-label="Wooden-pickaxe setup phases in the 317 replacement draws" id="table-practice-windows"><caption><a class="table-number" title="Return to the passage discussing this table" aria-label="Table 9, return to the discussion of how the 317 replacement starts were distributed" href="#practice-window-text">Table 9</a>. How the 317 replacement starts were distributed</caption>
                <thead><tr><th scope="col">First action to practice</th><th scope="col">Times sampled</th><th scope="col">Distinct demonstration windows</th></tr></thead>
                <tbody>
                  <tr><th scope="row">Opening the workbench</th><td><strong>106</strong></td><td>12</td></tr>
                  <tr><th scope="row">Placing an ingredient</th><td><strong>106</strong></td><td>12</td></tr>
                  <tr><th scope="row">Moving the cursor to a slot</th><td><strong>105</strong></td><td>11</td></tr>
                </tbody>
              </table>
              <p class="note context">The windows span 21 recording families. After warmup, each activity supplied 104 trials.</p>
            </div>
            <img class="study-plot" src="{{ '/assets/img/2027-04-30-every-click-counts/study-imagination-start-timing.webp' | relative_url }}" width="840" height="480" loading="lazy" alt="The separate output-click pilot placed all 12 wooden-pickaxe pickups between 0.25 and 0.60 seconds. All 12 opening and 12 placement windows put pickup beyond the 0.8-second horizon. Six of 11 cursor-positioning pickups fell inside it.">
          </div>
          <figcaption>In 29 of 35 windows, the recorded pickup came <em>after</em> the 16 actions available in imagination. A separate pilot began near the finished tool. All 12 pickups fell inside its rollout, which also included imitation of the final click.</figcaption>
        </figure>
        <figure class="surface">
              <h3>Given the materials, both policies still struggled to assemble the recipe</h3>
              <p class="note">Does earlier practice improve recipe assembly, rather than merely helping the agent find resources? To narrow the evaluation to crafting, we provide both policies with wooden-pickaxe materials and two minutes at a workbench in 32 matched worlds. A station is a usable block such as a workbench or furnace.</p>
              <div class="grid context">
                <div>
                  <table class="mini-table reach-grid referenced-table" aria-label="Wooden-pickaxe crafting stages with materials supplied on 32 matched worlds" id="table-workbench-trials"><caption><a class="table-number" title="Return to the passage discussing this table" aria-label="Table 10, return to the discussion of crafting with materials supplied in 32 matched worlds" href="#workbench-trial-text">Table 10</a>. Crafting with materials supplied in 32 matched worlds</caption>
                    <thead><tr><th scope="col">Observed at the workbench</th><th scope="col">Task-event starts</th><th scope="col">Earlier Crafting Starts</th></tr></thead>
                    <tbody>
                      <tr><th scope="row">Opened workbench</th><td style="--shade:94%">30 / 32</td><td style="--shade:100%" id="workbench-opened" class="table-value best-result" tabindex="-1"><strong data-table-best="">32 / 32</strong></td></tr>
                      <tr><th scope="row">Pickaxe in output slot</th><td style="--shade:16%">5 / 32</td><td style="--shade:25%" id="workbench-pickaxe-output" class="table-value best-result" tabindex="-1"><strong data-table-best="">8 / 32</strong></td></tr>
                      <tr><th scope="row">Pickaxe entered inventory</th><td style="--shade:9%">3 / 32</td><td class="peak best-result" style="--shade:25%"><strong data-table-best="">8 / 32</strong></td></tr>
                    </tbody>
                  </table>
                  <p class="note context">Given a finished tool in the output slot, both policies always collected it. The task-event trials for this check came from an earlier evaluation.</p>
                </div>
                <div class="video-shell craft-start-demo">
                  <video class="craft-start-video" width="1280" height="440" controls playsinline muted preload="none" poster="{{ '/assets/img/2027-04-30-every-click-counts/pmpo-crafting-starts.webp' | relative_url }}" src="{{ '/assets/html/2027-04-30-every-click-counts/pmpo-crafting-starts.mp4' | relative_url }}" aria-label="The same wooden-pickaxe trial with materials supplied to both policies. Only the policy trained with starts during crafting setup makes and collects a pickaxe."></video>
                </div>
              </div>
              <figcaption id="workbench-trial-text" class="table-passage">At 14.4 seconds, the setup policy has assembled a pickaxe. Across all trials, the task-event and setup policies opened the workbench in <a class="table-ref" href="#workbench-opened" title="Table 10 · opening the workbench" aria-label="30/32 trials (Table 10, opening the workbench)">30/32 trials</a> and 32/32, respectively. A tool appeared in the output slot in only <a class="table-ref" href="#workbench-pickaxe-output" title="Table 10 · a pickaxe in the output slot" aria-label="5/32 and 8/32 (Table 10, a pickaxe in the output slot)">5/32 and 8/32</a> trials.</figcaption>
            </figure>

        <figure class="surface" id="imagination-training">
          <h3>Would earlier furnace practice help the agent reach iron?</h3>
          <p class="note">Does the benefit of earlier practice extend to later Minecraft skills? We continue training the 2k setup policy to 10k updates. One branch retains its crafting starts; the other reallocates half of its iron-ingot event starts to opening a furnace, loading fuel or ore, or collecting the ingot. Both use the same learning rule.</p>
          <div class="equation-row">
            <div class="equation-line"><span class="equation-name">Imagined return (λ-return)</span><math display="block" aria-label="The lambda-return equals predicted reward plus gamma times the sum of one minus lambda times the next value, and lambda times the next return."><msub><mi>G</mi><mi>t</mi></msub><mo>=</mo><msub><mover accent="true"><mi>r</mi><mo>^</mo></mover><mi>t</mi></msub><mo>+</mo><mi>γ</mi><mo>[</mo><mo>(</mo><mn>1</mn><mo>−</mo><mi>λ</mi><mo>)</mo><msub><mi>V</mi><mrow><mi>t</mi><mo>+</mo><mn>1</mn></mrow></msub><mo>+</mo><mi>λ</mi><msub><mi>G</mi><mrow><mi>t</mi><mo>+</mo><mn>1</mn></mrow></msub><mo>]</mo></math></div>
          </div>
          <p class="note">We computed the critic’s target by working backward from <i>G</i><sub>16</sub> = <i>V</i><sub>16</sub>. Each step adds predicted reward r̂<sub>t</sub> to a discounted blend of the next value estimate and return (γ = 0.997, λ = 0.95). The critic uses the reward head’s two-bin encoding.</p>
          <div class="equation-row">
            <div class="equation-line"><span class="equation-name">Imagined policy loss (PMPO)</span><math display="block" aria-label="The policy loss is half the difference between the negative and nonnegative groups’ mean log probabilities, plus beta times the mean divergence from the frozen imitation policy."><msub><mi>L</mi><mtext>actor</mtext></msub><mo>=</mo><mfrac><mrow><msub><mi>ℓ</mi><mo>−</mo></msub><mo>−</mo><msub><mi>ℓ</mi><mo>+</mo></msub></mrow><mn>2</mn></mfrac><mo>+</mo><mi>β</mi><mo>⟨</mo><msub><mi>D</mi><mtext>KL</mtext></msub><mo>(</mo><mi>π</mi><mo>∥</mo><msub><mi>π</mi><mtext>prior</mtext></msub><mo>)</mo><mo>⟩</mo></math></div>
          </div>
          <p class="note">Preference-based maximum a posteriori policy optimization (PMPO) groups imagined actions by their advantage <i>G</i><sub>t</sub> − <i>V</i><sub>t</sub>. {% cite abdolmaleki2025pmpo %} The first term favors the nonnegative group. ℓ<sub>+</sub> and ℓ<sub>−</sub> are mean action log-probabilities in each group. The Kullback–Leibler (KL) penalty limits departures from the imitation policy at the same states (β = 1). <a href="https://arxiv.org/html/2509.24527v1#S3.SS3">Dreamer 4 imagination objectives</a></p>
          <div class="legend study-legend" aria-label="Training branches"><span><i class="circle" style="--key:var(--accent)" aria-hidden="true"></i>Earlier Crafting Starts · first 2k</span><span><i class="triangle" style="--key:var(--chart-steel)" aria-hidden="true"></i>Continued crafting starts</span><span><i class="diamond" style="--key:var(--chart-violet)" aria-hidden="true"></i>Added furnace starts</span></div>
          <div class="loss-panels study-panels"><img src="{{ '/assets/img/2027-04-30-every-click-counts/study-imagination-10k-value.webp' | relative_url }}" width="840" height="480" loading="lazy" alt="Both continuations share the critic-loss curve through 2,000 updates. The final 250-update median is 1.145 for continued crafting starts and 1.123 for added furnace starts.">

<img src="{{ '/assets/img/2027-04-30-every-click-counts/study-imagination-10k-return.webp' | relative_url }}" width="840" height="480" loading="lazy" alt="Both continuations start at the shared 2,000-update median imagined return of 0.386. The final 250-update median is 0.295 for continued crafting starts and 0.288 for added furnace starts."></div>

<figcaption>Lines show batch medians over 250-update windows. Bands cover the middle half. By 10k, the branches had similar imagined returns (0.295 for crafting, 0.288 with furnace starts) and similar divergences from imitation (0.022 vs. 0.021).</figcaption>
</figure>
<figure class="surface" id="imagination-checkpoint-acquisition">
<h3>Iron-ore acquisition fluctuated across checkpoints</h3>
<p class="note table-passage" id="sweep-worlds-text">The <a href="#imagination-final-milestones">longer training sweep</a> uses a different set of 100 matched worlds, restricted to those in which <em>every</em> evaluated checkpoint completed the full hour. Consequently, acquisition rates differ slightly from the earlier comparison: both imitation and the 2k setup policy reach <a class="table-ref" href="#final-wooden-pickaxe" title="Table 12 · imitation and its 2k continuation on the sweep worlds" aria-label="each acquired a wooden pickaxe in 36% of worlds (Table 12, imitation and its 2k continuation on the sweep worlds)">36% wooden-pickaxe acquisition</a> in this cohort.</p>
<div class="legend study-legend" aria-label="Policies compared">
<span><i class="circle" style="--key:var(--accent)" aria-hidden="true"></i>Earlier Crafting Starts · first 2k</span>
<span><i class="dashed triangle" style="--key:var(--chart-steel)" aria-hidden="true"></i>Continued crafting starts</span>
<span><i class="diamond" style="--key:var(--chart-violet)" aria-hidden="true"></i>Added furnace starts</span>
</div>
<div class="acquisition-panels">
<img src="{{ '/assets/img/2027-04-30-every-click-counts/minerl-imagination-checkpoints-stone-pickaxe.webp' | relative_url }}" width="624" height="419" loading="lazy" alt="Percentage of worlds in which the policy acquired a stone pickaxe, by training checkpoint. Earlier Crafting Starts (0k, 7%, 1.5k, 3%, 2k, 10%). Continued crafting starts (2k, 10%, 2.5k, 2%, 5k, 3%, 7k, 2%, 10k, 2%). Added furnace starts (2k, 10%, 2.5k, 5%, 5k, 2%, 7k, 3%, 10k, 10%).">
<img src="{{ '/assets/img/2027-04-30-every-click-counts/minerl-imagination-checkpoints-furnace.webp' | relative_url }}" width="624" height="419" loading="lazy" alt="Percentage of worlds in which the policy acquired a furnace, by training checkpoint. Earlier Crafting Starts (0k, 3%, 1.5k, 0%, 2k, 7%). Continued crafting starts (2k, 7%, 2.5k, 3%, 5k, 3%, 7k, 1%, 10k, 2%). Added furnace starts (2k, 7%, 2.5k, 6%, 5k, 0%, 7k, 1%, 10k, 2%).">
<img src="{{ '/assets/img/2027-04-30-every-click-counts/minerl-imagination-checkpoints-iron-ore.webp' | relative_url }}" width="624" height="419" loading="lazy" alt="Percentage of worlds in which the policy acquired iron ore, by training checkpoint. Earlier Crafting Starts (0k, 2%, 1.5k, 0%, 2k, 2%). Continued crafting starts (2k, 2%, 2.5k, 1%, 5k, 2%, 7k, 0%, 10k, 0%). Added furnace starts (2k, 2%, 2.5k, 4%, 5k, 1%, 7k, 0%, 10k, 3%).">
</div>

<div class="scroll-table result-scroll" id="intermediate-imagination-milestones" tabindex="0" role="region" aria-label="One-hour first pickups at intermediate imagination checkpoints · 100 matched worlds"><table class="mini-table result-grid seven-policies referenced-table" id="table-intermediate-practice"><caption><a class="table-number" title="Return to the passage discussing this table" aria-label="Table 11, return to the discussion of one-hour acquisition at intermediate checkpoints" href="#intermediate-practice-text">Table 11</a>. One-hour acquisition at intermediate imagination updates. All checkpoints played the same 100 worlds.<span class="table-swipe">Scroll across for all columns.</span></caption><colgroup></colgroup><colgroup span="1"></colgroup><colgroup span="3"></colgroup><colgroup span="3"></colgroup><thead><tr><th scope="col" rowspan="2">Item acquired</th><th scope="colgroup" colspan="1">Earlier Crafting Starts</th><th scope="colgroup" colspan="3">Continued crafting starts</th><th scope="colgroup" colspan="3">Added furnace starts</th></tr><tr><th scope="col">1.5k</th><th scope="col">2.5k</th><th scope="col">5k</th><th scope="col">7k</th><th scope="col">2.5k</th><th scope="col">5k</th><th scope="col">7k</th></tr></thead><tbody>
<tr><th scope="row">Log</th><td>88%</td><td>81%</td><td>78%</td><td>84%</td><td class="best-result"><strong data-table-best="">90%</strong></td><td>77%</td><td>80%</td></tr>
<tr><th scope="row">Planks</th><td>88%</td><td>80%</td><td>76%</td><td>85%</td><td class="best-result"><strong data-table-best="">90%</strong></td><td>77%</td><td>77%</td></tr>
<tr><th scope="row">Stick</th><td>86%</td><td>71%</td><td>74%</td><td>81%</td><td class="best-result"><strong data-table-best="">87%</strong></td><td>77%</td><td>76%</td></tr>
<tr><th scope="row">Crafting table</th><td>79%</td><td>72%</td><td>69%</td><td>70%</td><td class="best-result"><strong data-table-best="">81%</strong></td><td>72%</td><td>74%</td></tr>
<tr><th scope="row">Wooden pickaxe</th><td>17%</td><td>21%</td><td>28%</td><td class="best-result"><strong data-table-best="">31%</strong></td><td>30%</td><td>21%</td><td>25%</td></tr>
<tr><th scope="row">Cobblestone</th><td>8%</td><td>15%</td><td class="best-result"><strong data-table-best="">21%</strong></td><td>15%</td><td>19%</td><td>12%</td><td>13%</td></tr>
<tr><th scope="row">Stone pickaxe</th><td>3%</td><td>2%</td><td>3%</td><td>2%</td><td class="best-result"><strong data-table-best="">5%</strong></td><td>2%</td><td>3%</td></tr>
<tr><th scope="row">Furnace</th><td>0%</td><td>3%</td><td>3%</td><td>1%</td><td class="best-result"><strong data-table-best="">6%</strong></td><td>0%</td><td>1%</td></tr>
<tr><th scope="row">Iron ore</th><td>0%</td><td>1%</td><td>2%</td><td>0%</td><td id="intermediate-ore" class="table-value best-result" tabindex="-1"><strong data-table-best="">4%</strong></td><td>1%</td><td>0%</td></tr>
</tbody></table></div>
<figcaption id="intermediate-practice-text" class="table-passage">On the furnace branch, iron-ore acquisition went from <a class="table-ref" href="#intermediate-ore" title="Table 11 · iron ore at intermediate checkpoints" aria-label="4% at 2.5k to 1% at 5k and 0% at 7k (Table 11, iron ore at intermediate checkpoints)">4% at 2.5k to 1% at 5k and 0% at 7k</a>, then back to <a class="table-ref" href="#final-ore" title="Table 12 · iron ore at 10k" aria-label="3% at 10k (Table 12, iron ore at 10k)">3% at 10k</a>.</figcaption>
        </figure>
        <figure class="surface featured-result" id="one-hour-acquisition">
          <h3>Longer imagination training did not sustain the early gains</h3>
          <p class="note">The horizontal axis now shows minutes of play in those same 100 worlds. The table gives the one-hour rates.</p>
          <div class="legend study-legend" aria-label="Policies compared">
            <span><i class="dashed square" style="--key:var(--chart-control)" aria-hidden="true"></i>Imitation only</span>
            <span><i class="circle" style="--key:var(--accent)" aria-hidden="true"></i>Earlier Crafting Starts · 2k</span>
            <span><i class="dashed triangle" style="--key:var(--chart-steel)" aria-hidden="true"></i>Continued crafting starts · 10k</span>
            <span><i class="diamond" style="--key:var(--chart-violet)" aria-hidden="true"></i>Added furnace starts · 10k</span>
          </div>
          <div class="acquisition-panels">
            <img src="{{ '/assets/img/2027-04-30-every-click-counts/minerl-imagination-hour-stone-pickaxe.webp' | relative_url }}" width="624" height="419" loading="lazy" alt="Percentage of worlds in which the policy acquired a stone pickaxe over an hour of play. Imitation only, 7% by one hour. Continued crafting starts, 2% by one hour. Added furnace starts, 10% by one hour. Earlier Crafting Starts, 10% by one hour.">
            <img src="{{ '/assets/img/2027-04-30-every-click-counts/minerl-imagination-hour-furnace.webp' | relative_url }}" width="624" height="419" loading="lazy" alt="Percentage of worlds in which the policy acquired a furnace over an hour of play. Imitation only, 3% by one hour. Continued crafting starts, 2% by one hour. Added furnace starts, 2% by one hour. Earlier Crafting Starts, 7% by one hour.">
            <img src="{{ '/assets/img/2027-04-30-every-click-counts/minerl-imagination-hour-iron-ore.webp' | relative_url }}" width="624" height="419" loading="lazy" alt="Percentage of worlds in which the policy acquired iron ore over an hour of play. Imitation only, 2% by one hour. Continued crafting starts, 0% by one hour. Added furnace starts, 3% by one hour. Earlier Crafting Starts, 2% by one hour.">
          </div>
          <div class="scroll-table result-scroll" id="imagination-final-milestones" tabindex="0" role="region" aria-label="Percentage of worlds in which the policy acquired each item within one hour · same 100 worlds as the checkpoint sweep"><table class="mini-table result-grid four-policies referenced-table" id="table-final-practice"><caption><a class="table-number" title="Return to the passage discussing this table" aria-label="Table 12, return to the discussion of one-hour acquisition at the final imagination checkpoints" href="#final-practice-text">Table 12</a>. Percentage of worlds in which the policy acquired each item within one hour · same 100 worlds as the checkpoint sweep<span class="table-swipe">Scroll across for all columns.</span></caption><thead><tr><th scope="col">Item acquired</th><th scope="col">Imitation only</th><th scope="col">Earlier Crafting Starts<br>2k updates</th><th scope="col">Continued crafting starts<br>10k updates</th><th scope="col">Added furnace starts<br>10k updates</th></tr></thead><tbody>
<tr><th scope="row">Log</th><td class="best-result"><strong data-table-best="">94%</strong></td><td>92%</td><td>89%</td><td>83%</td></tr>
<tr><th scope="row">Planks</th><td>91%</td><td class="best-result"><strong data-table-best="">92%</strong></td><td>83%</td><td>83%</td></tr>
<tr><th scope="row">Stick</th><td>87%</td><td class="best-result"><strong data-table-best="">89%</strong></td><td>80%</td><td>76%</td></tr>
<tr><th scope="row">Crafting table</th><td>77%</td><td class="best-result"><strong data-table-best="">87%</strong></td><td>73%</td><td>68%</td></tr>
<tr><th scope="row">Wooden pickaxe</th><td class="best-result"><strong data-table-best="">36%</strong></td><td id="final-wooden-pickaxe" class="table-value best-result" tabindex="-1"><strong data-table-best="">36%</strong></td><td>27%</td><td>26%</td></tr>
<tr><th scope="row">Cobblestone</th><td>23%</td><td class="best-result"><strong data-table-best="">26%</strong></td><td>20%</td><td>17%</td></tr>
<tr><th scope="row">Stone pickaxe</th><td>7%</td><td class="best-result"><strong data-table-best="">10%</strong></td><td>2%</td><td class="best-result"><strong data-table-best="">10%</strong></td></tr>
<tr><th scope="row">Furnace</th><td>3%</td><td class="best-result"><strong data-table-best="">7%</strong></td><td>2%</td><td id="final-furnace" class="table-value" tabindex="-1">2%</td></tr>
<tr><th scope="row">Iron ore</th><td>2%</td><td>2%</td><td>0%</td><td id="final-ore" class="table-value best-result" tabindex="-1"><strong data-table-best="">3%</strong></td></tr>
</tbody></table></div>
          <figcaption id="final-practice-text" class="table-passage">The furnace branch reached its final ore rate by minute 45. At one hour, iron-ore acquisition was <a class="table-ref" href="#final-ore" title="Table 12 · one-hour iron ore outcomes" aria-label="3% with furnace starts and 0% with crafting starts alone (Table 12, one-hour iron ore outcomes)">3% with furnace starts and 0% with crafting starts alone</a>. Both branches acquired a furnace in <a class="table-ref" href="#final-furnace" title="Table 12 · one-hour furnace outcomes" aria-label="2% of worlds, down from 7% (Table 12, one-hour furnace outcomes)">2% of worlds, down from 7%</a> for their 2k parent.</figcaption>
        </figure>
      </div>
      <dl class="stage-lessons" aria-label="Imagination takeaway and best practice">
        <div><dt>Takeaway</dt><dd>Earlier Crafting Starts recovered performance lost during imagination training, showing that the starting-state distribution matters for the policies learned inside the world model. However, the improvement was not sustained with longer training: wooden-pickaxe acquisition fell from 36% at 2k to 27% with continued crafting and 26% with furnace starts at 10k.</dd></div>
        <div><dt>Best practice</dt><dd>Inspect which decisions fall within the imagination horizon, not just which rewards occur near the starting state. A finished pickaxe gives the agent practice collecting it; a partly filled grid gives it practice assembling the recipe. Always compare the resulting policies with their imitation baseline in matched worlds.</dd></div>
      </dl>
    </section>
</div>

## Conclusion

<div class="dreamer-study l-text">
<p class="lesson-summary">Reproducing all four stages of Dreamer 4 reveals a recurring distinction between predicting Minecraft and learning to play it. Similar reconstruction scores can conceal differences in cursor fidelity. A plausible video prediction can preserve a workbench while changing its ingredients. A checkpoint with better video predictions can produce a weaker policy after fine-tuning. Across these stages, improvements in aggregate metrics do not necessarily translate into better decisions.</p>
<p class="lesson-summary">Imagination adds another dimension to this problem: which decisions the agent gets to practice. Moving just 2% of imagination starts toward earlier crafting decisions increased wooden-pickaxe acquisition from 13% to 37%, recovering performance lost relative to imitation alone (34%). Longer training degraded performance again. Whether imagination can reliably improve upon imitation at this scale remains open.</p>
<p class="lesson-summary">Our reproduction uses smaller models and a modified training recipe, and we have yet to establish robustness across independent training runs. Nevertheless, the experiments suggest a practical approach to evaluating world-model agents: check whether representations preserve task-critical information, whether predictions capture the consequences of actions, and whether policies succeed in the environment where they ultimately act.</p>
<p class="lesson-summary">For a world model, the question is not only whether the next frame looks right, but whether it gets right what matters for the next decision.</p>
</div>

## References

<div class="dreamer-study l-text">
{% bibliography --cited_in_order %}
<p><a href="{{ '/assets/bibliography/2027-04-30-every-click-counts.bib' | relative_url }}" download>Download the references as BibTeX</a></p>
</div>
