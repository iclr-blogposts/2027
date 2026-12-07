"""Present the approved English motivation diagram without changing its artwork."""
from pathlib import Path
from html import escape
V=Path(__file__).resolve().parents[1]
svg=V/'assets/motivation-evidence-en.svg'
pdf=V/'assets/motivation-evidence-en.pdf'
assert svg.is_file() and pdf.is_file()
(V/'native/figures').mkdir(parents=True,exist_ok=True)
(V/'native/figures/motivation.html').write_text('''<div class="nf nf-motivation" role="group" aria-label="Observation, explanation and M/I/G/C relationships">
<a class="figure-overview" href="assets/motivation-evidence-en.svg" target="_blank" rel="noopener" aria-label="Open the M/I/G/C relationship diagram at full size"><img src="assets/motivation-evidence-en.svg" alt="Mechanism-led hypotheses and observed patterns lead to a candidate explanation and testable predictions. Evaluation data enter a comparison; measurement turns its output into observations. Predictions and observations meet at a conclusion. M checks measurement, I checks test-information use in selection, C checks attribution to the intervention, and G checks the conditions and joint outcomes of the conclusion." width="1340" height="855"></a>
<div class="figure-tools"><a href="assets/motivation-evidence-en.svg" target="_blank" rel="noopener">Open full-size diagram ↗</a> · <a href="assets/motivation-evidence-en.pdf" download>Download PDF</a></div>
</div>''')
print('Approved English motivation diagram ready for Section 2.1.')
