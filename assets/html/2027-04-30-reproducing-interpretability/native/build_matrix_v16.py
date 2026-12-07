#!/usr/bin/env python3
"""Build V16 Table 1 alone, preserving its seven-column coverage decisions."""
from collections import Counter
from html import escape
from pathlib import Path
import json
import re

BASE = Path(__file__).resolve().parents[1]
IDS = ['run_verify', 'materials', 'M', 'I', 'G', 'C', 'interpretability']
SYMBOL = {'yes': '✓', 'partial': '△', 'unreported': '—'}
EVIDENCE = {
    'reported_implementation': 'Reported implementation',
    'proposed_procedure': 'Proposed procedure',
    'benchmark_requirement': 'Benchmark requirement',
    'not_documented': 'No qualifying coverage documented',
    'domain': 'Research domain',
}
CAPTION = ('✓ Explicit coverage; △ partial or adjacent coverage; '
           '— no qualifying coverage documented. Select a symbol for the activity, evidence type and source. '
           'Scale identifies the reported unit: papers, tasks, checkpoints or artifact checks.')


def esc(value):
    return escape(str(value if value is not None else ''), quote=True)


def html_url(url):
    if url.startswith('../EVIDENCE_INDEX.md'):
        return url.replace('../EVIDENCE_INDEX.md', 'EVIDENCE_INDEX.html', 1)
    if url.startswith('EVIDENCE_INDEX.md'):
        return url.replace('EVIDENCE_INDEX.md', 'EVIDENCE_INDEX.html', 1)
    if url.startswith('../ICLR_Blog_EN_V15.md'):
        return '#nfm-table'
    return url


def md_url(url):
    if url.startswith('../EVIDENCE_INDEX.md'):
        return url[3:]
    if url.startswith('../ICLR_Blog_EN_V15.md'):
        return 'ICLR_Blog_EN_V16.md'
    return url


def link(url, label):
    target = ' target="_blank" rel="noopener"' if url.startswith('http') else ''
    return '<a href="' + esc(html_url(url)) + '"' + target + '>' + esc(label) + '</a>'


def normalized_scale(row):
    result = {
        'display': row['display'],
        'display_lines': row['display'].splitlines(),
        'meaning': row.get('execution_meaning', row.get('quantity_semantics', '')),
        'counts': [],
        'sources': row.get('sources', row.get('primary_sources', [])),
        'checked_on': row.get('checked_on', '2026-12-05'),
    }
    for count in row.get('counts', row.get('reported_counts', [])):
        item = dict(count)
        item['quantity'] = item.pop('value', item.get('quantity'))
        result['counts'].append(item)
    if row.get('additional_reported_scale'):
        result['additional_reported_scale'] = row['additional_reported_scale']
    if row.get('do_not_infer'):
        result['unit_note'] = row['do_not_infer']
    return result


def load_matrix():
    matrix = json.loads((BASE / 'related_matrix.json').read_text())
    # Status is canonical. Earlier files contained stale decorative symbol fields.
    before = [(row['id'], key, dict(row['cells'][key])) for row in matrix['rows'] for key in IDS]
    scales = {}
    for filename in ['scale_sources_a.json', 'scale_sources_b.json']:
        for row in json.loads((BASE / filename).read_text())['rows']:
            assert row['id'] not in scales
            scales[row['id']] = normalized_scale(row)
    scales['this-study'] = {
        'display': '500 papers examined',
        'display_lines': ['500 papers examined'],
        'meaning': ('The collection contains 500 papers. Its 284-paper code-reproduction branch '
                    'includes both executed investigations and cases stopped by missing materials or other constraints.'),
        'counts': [
            {'quantity': 500, 'unit': 'papers examined', 'meaning': 'Complete collection.'},
            {'quantity': 284, 'unit': 'papers in the code-reproduction branch',
             'meaning': 'A workflow branch count that includes cases without completed execution.'},
        ],
        'sources': [{'url': 'EVIDENCE_INDEX.md#collection', 'section': 'Collection records and Figure 1',
                     'evidence_summary': 'The saved collection has 500 records, with 216 outside the code-reproduction branch and 284 within it.'}],
        'checked_on': '2026-12-05',
    }
    assert set(scales) == {row['id'] for row in matrix['rows']}
    for row in matrix['rows']:
        row['scale'] = scales[row['id']]
        for key in IDS:
            row['cells'][key]['symbol'] = SYMBOL[row['cells'][key]['status']]
    for rid, key, original in before:
        current = next(row for row in matrix['rows'] if row['id'] == rid)['cells'][key]
        assert {k: v for k, v in current.items() if k != 'symbol'} == {
            k: v for k, v in original.items() if k != 'symbol'
        }, (rid, key, 'Coverage decision changed')
    matrix['columns'] = [column for column in matrix['columns'] if column['id'] != 'scale'] + [{
        'id': 'scale', 'label': 'Scale', 'group': 'Scale',
        'definition': 'Reported evaluation scope, with papers, tasks, rubric checkpoints and artifact checks identified separately.',
        'coding_rule': 'Counts retain their reported units and distinguish benchmark inventory, attempted work and actual execution.',
    }]
    matrix['groups'] = [group for group in matrix['groups'] if group['label'] != 'Scale'] + [
        {'label': 'Scale', 'columns': ['scale']}
    ]
    matrix['version'] = 'V16'
    matrix['scale_sources'] = ['scale_sources_a.json', 'scale_sources_b.json', 'EVIDENCE_INDEX.md#collection']
    matrix['caption'] = CAPTION
    counts = Counter(row['cells'][key]['status'] for row in matrix['rows'] for key in IDS)
    assert len(matrix['rows']) == 11 and sum(counts.values()) == 77 and counts['partial'] == 4, counts
    assert len(matrix['columns']) == 8
    return matrix


STYLE = r'''<style>
.nf-matrix{--nfm-ink:#183a48;--nfm-teal:#176c64;--nfm-line:#d6e3df;background:#fff;color:var(--nfm-ink);font:16px/1.6 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;border:1px solid var(--nfm-line);border-radius:14px;padding:26px;margin:24px 0}
.nf-matrix *{box-sizing:border-box}.nf-matrix h3{font:30px/1.2 Georgia,serif;margin:7px 0 13px;color:var(--nfm-ink)}.nf-matrix h4{font:23px/1.25 Georgia,serif;margin:3px 0 12px}.nf-matrix p{margin:0 0 12px}.nf-matrix a{color:var(--nfm-teal);text-underline-offset:3px}.nf-matrix .nfm-kicker{font-size:14px;color:var(--nfm-teal);font-weight:700;letter-spacing:.06em;text-transform:uppercase}.nf-matrix .nfm-intro{color:#45616a;max-width:880px}
.nf-matrix .nfm-legend{display:flex;gap:10px 24px;flex-wrap:wrap;font-size:14px;margin:17px 0}.nf-matrix .nfm-legend strong{font-size:23px;vertical-align:middle;margin-right:5px}.nf-matrix .nfm-scroll{overflow-x:auto;isolation:isolate;border:1px solid var(--nfm-line);border-radius:8px;scroll-margin-top:24px}.nf-matrix table{width:100%;min-width:1270px;border-collapse:separate;border-spacing:0;margin:0;table-layout:fixed;font-size:15px}.nf-matrix col.nfm-work-col{width:190px}.nf-matrix col.nfm-activity-col{width:120px}.nf-matrix col.nfm-scale-col{width:240px}
.nf-matrix thead th{background:#edf6f2;color:var(--nfm-ink);font-size:14px;line-height:1.35;font-weight:650;text-align:center;padding:14px 9px;border-bottom:1px solid #b6cfc7;vertical-align:middle}.nf-matrix thead tr.nfm-groups th{font-size:12px;letter-spacing:.025em;padding:11px 9px;background:#e4f0e9}.nf-matrix thead tr.nfm-groups .nfm-work{font-size:14px;text-align:left;padding-left:14px}.nf-matrix .nfm-group-start{border-left:1px solid #c0d5cd}.nf-matrix th.nfm-work{position:sticky;left:0;z-index:2;border-right:1px solid #b6cfc7;box-shadow:3px 0 5px -4px #60796c}.nf-matrix thead th.nfm-work{z-index:3}
.nf-matrix tbody th{font-size:15px;text-align:left;font-weight:650;line-height:1.35;padding:13px 14px;background:#fff;overflow-wrap:anywhere}.nf-matrix tbody th small{display:block;font-size:12px;font-weight:400;color:#4c6570;margin-top:5px}.nf-matrix td{padding:6px;text-align:center;background:#fff}.nf-matrix tbody tr>*{border-bottom:1px solid var(--nfm-line)}.nf-matrix tbody tr:last-child>*{border-bottom:0}.nf-matrix tbody tr:nth-child(even)>*{background:#f7faf8}.nf-matrix tbody tr.nfm-this-study>*{border-top:2px solid #9bb9b0;background:#edf6f2}
.nf-matrix .nfm-symbol{display:inline-flex;width:43px;height:43px;align-items:center;justify-content:center;border:1px solid transparent;border-radius:7px;text-decoration:none;font-size:25px;font-weight:750;line-height:1}.nf-matrix .nfm-symbol.yes{color:#176c64}.nf-matrix .nfm-symbol.partial{color:#536c91}.nf-matrix .nfm-symbol.unreported{color:#6a777c}.nf-matrix .nfm-symbol:hover{background:#e8f5ef;border-color:#9ec2b5}.nf-matrix .nfm-scale{text-align:left;padding:11px 13px;font-size:13px;line-height:1.5}.nf-matrix .nfm-scale a{display:block}.nf-matrix .nfm-scale span{display:block}.nf-matrix .nfm-scale span+span{margin-top:4px;color:#4c6570}.nf-matrix a:focus-visible,.nf-matrix summary:focus-visible,.nf-matrix .nfm-scroll:focus-visible{outline:3px solid #c28a42;outline-offset:3px}
.nf-matrix .nfm-source{display:none;margin-top:18px;padding:19px 21px;background:#edf6f2;border-left:4px solid var(--nfm-teal);border-radius:0 8px 8px 0;scroll-margin-top:25px}.nf-matrix .nfm-source:target{display:block}.nf-matrix .nfm-status{font-size:14px;font-weight:700;color:var(--nfm-teal);margin-bottom:6px}.nf-matrix .nfm-location,.nf-matrix .nfm-evidence-type,.nf-matrix .nfm-back{font-size:14px;color:#45616a}.nf-matrix .nfm-note{font-size:14px;color:#4c6570;margin-top:14px}.nf-matrix .nfm-quantity-list{font-size:14px;padding-left:21px}.nf-matrix .nfm-quantity-list li{margin:7px 0}.nf-matrix .nfm-source-links{padding-left:21px;font-size:14px}.nf-matrix .nfm-source-links li{margin:9px 0}.nf-matrix .nfm-source-links span{display:block;margin-top:3px}.nf-matrix details{margin-top:16px;border-top:1px solid var(--nfm-line);padding-top:12px}.nf-matrix summary{font-size:15px;cursor:pointer;font-weight:650}.nf-matrix .nfm-definitions{display:grid;grid-template-columns:1fr 1fr;gap:16px 24px;padding-top:14px}.nf-matrix .nfm-definitions p{font-size:15px}.nf-matrix .nfm-definitions strong{display:block;margin-bottom:4px;color:var(--nfm-teal)}
@media(max-width:700px){.nf-matrix{padding:17px 13px;border-radius:9px}.nf-matrix h3{font-size:27px}.nf-matrix .nfm-definitions{grid-template-columns:1fr}.nf-matrix .nfm-source{padding:15px}.nf-matrix col.nfm-work-col{width:164px}.nf-matrix table{min-width:1244px}}
@media print{.nf-matrix .nfm-scroll{overflow:visible}.nf-matrix table{min-width:0;font-size:10px}.nf-matrix th.nfm-work{position:static}.nf-matrix col.nfm-work-col{width:15%}.nf-matrix col.nfm-activity-col{width:9%}.nf-matrix col.nfm-scale-col{width:22%}.nf-matrix thead th,.nf-matrix tbody th,.nf-matrix .nfm-scale{font-size:9px;padding:5px}.nf-matrix .nfm-symbol{width:auto;height:auto;font-size:17px}}
</style>'''


def card_open(key, heading, label):
    return ('<section class="nfm-source" id="' + esc(key) + '"><p class="nfm-status">' +
            esc(label) + '</p><h4>' + esc(heading) + '</h4>')


def card_close():
    return '<p class="nfm-back"><a href="#nfm-table">Back to Table 1</a></p></section>'


def render_html(matrix):
    cols = matrix['columns']; groups = matrix['groups']
    starts = {group['columns'][0] for group in groups[1:]}
    parts = ['<section class="nf nf-matrix" aria-label="Related-work comparison and reported scale">', STYLE,
             '<p class="nfm-kicker">Table 1 · 11 approaches</p><h3>What does each approach help a researcher do?</h3>',
             '<p class="nfm-intro">Select a symbol to read its activity and source. Select a scale entry to see what was counted. The Work column stays visible as you scroll.</p>',
             '<div class="nfm-legend"><span><strong>✓</strong> Explicit coverage</span><span><strong>△</strong> Partial or adjacent</span><span><strong>—</strong> Not documented</span></div>',
             '<div id="nfm-table" class="nfm-scroll" tabindex="0" aria-label="Table 1; scroll horizontally to see all columns"><table><colgroup><col class="nfm-work-col">',
             '<col class="nfm-activity-col">' * 7, '<col class="nfm-scale-col"></colgroup><thead><tr class="nfm-groups"><th class="nfm-work" rowspan="2" scope="col">Work</th>']
    for group in groups:
        parts.append('<th scope="colgroup" colspan="' + str(len(group['columns'])) + '">' + esc(group['label']) + '</th>')
    parts.append('</tr><tr>')
    for column in cols:
        cls = ' class="nfm-group-start"' if column['id'] in starts else ''
        parts.append('<th scope="col"' + cls + '><a href="#nfm-definition-' + esc(column['id']) + '">' + esc(column['label']) + '</a></th>')
    parts.append('</tr></thead><tbody>')
    for row in matrix['rows']:
        cls = ' class="nfm-this-study"' if row['id'] == 'this-study' else ''
        parts.append('<tr' + cls + '><th class="nfm-work" scope="row">' + link(row['url'], row['name']) + '<small>' + esc(row.get('kind', '')) + '</small></th>')
        for key in IDS:
            cell = row['cells'][key]
            label = row['name'] + ' · ' + next(c['label'] for c in cols if c['id'] == key) + ' · ' + matrix['legend'][cell['status']]['label']
            cls = ' class="nfm-group-start"' if key in starts else ''
            parts.append('<td' + cls + '><a class="nfm-symbol ' + esc(cell['status']) + '" href="#nfm-source-' + esc(row['id']) + '-' + esc(key) + '" aria-label="' + esc(label) + '">' + SYMBOL[cell['status']] + '</a></td>')
        parts.append('<td class="nfm-scale nfm-group-start"><a href="#nfm-scale-' + esc(row['id']) + '" aria-label="' + esc(row['name'] + ' · Scale details') + '">' + ''.join('<span>' + esc(line) + '</span>' for line in row['scale']['display_lines']) + '</a></td></tr>')
    parts.append('</tbody></table></div><p class="nfm-note">' + esc(CAPTION) + '</p>')
    for column in cols:
        parts.extend([card_open('nfm-definition-' + column['id'], column['label'], 'Column definition'),
                      '<p>' + esc(column['definition']) + '</p><p class="nfm-location">' + esc(column['coding_rule']) + '</p>', card_close()])
    for row in matrix['rows']:
        for key in IDS:
            cell = row['cells'][key]
            title = row['name'] + ' · ' + next(c['label'] for c in cols if c['id'] == key)
            parts.extend([card_open('nfm-source-' + row['id'] + '-' + key, title, SYMBOL[cell['status']] + ' ' + matrix['legend'][cell['status']]['label']),
                          '<p class="nfm-evidence-type"><strong>Evidence type:</strong> ' + esc(EVIDENCE[cell['evidence_type']]) + '</p><p>' + esc(cell['reason']) + '</p>',
                          '<p class="nfm-location">' + esc(cell.get('source_location', '')) + '</p><p>' + link(cell['source'], 'Read the primary source') + '</p>'])
            if cell.get('additional_source'):
                parts.append('<p>' + link(cell['additional_source'], 'Additional evidence') + '</p>')
            parts.append(card_close())
        scale = row['scale']
        parts.extend([card_open('nfm-scale-' + row['id'], row['name'] + ' · Scale', 'Reported evaluation scope'), '<p>' + esc(scale['meaning']) + '</p>'])
        if scale['counts']:
            parts.append('<ul class="nfm-quantity-list">' + ''.join('<li><strong>' + esc(f"{item['quantity']:,}" if isinstance(item['quantity'], int) else item['quantity']) + ' ' + esc(item['unit']) + '.</strong> ' + esc(item['meaning']) + '</li>' for item in scale['counts']) + '</ul>')
        for item in scale.get('additional_reported_scale', []):
            parts.append('<p class="nfm-location"><strong>Additional study:</strong> ' + esc(str(item['value']) + ' ' + item['unit'] + '. ' + item['meaning'] + ' (' + item['section'] + ')') + '</p>')
        parts.append('<ul class="nfm-source-links">' + ''.join('<li>' + link(source['url'], 'Primary source') + ' · ' + esc(source['section']) + '<span>' + esc(source['evidence_summary']) + '</span></li>' for source in scale['sources']) + '</ul>')
        parts.append(card_close())
    parts.append('<details><summary>Read all column definitions</summary><div class="nfm-definitions">' + ''.join('<p><strong>' + esc(col['label']) + '</strong>' + esc(col['definition']) + '</p>' for col in cols) + '</div></details></section>')
    return ''.join(parts)


def render_table_md(matrix):
    labels = ['Work'] + [column['label'] for column in matrix['columns']]
    lines = ['**Table 1. Related-work comparison.**', '', '| ' + ' | '.join(labels) + ' |', '| ' + ' | '.join(['---'] * 9) + ' |']
    for row in matrix['rows']:
        cells = [row['name']]
        for key in IDS:
            cells.append('[' + SYMBOL[row['cells'][key]['status']] + '](RELATED_MATRIX_SOURCES.md#' + row['id'].lower() + '-' + key.lower() + ')')
        cells.append('[' + row['scale']['display'].replace('\n', '<br>') + '](RELATED_MATRIX_SOURCES.md#' + row['id'].lower() + '-scale)')
        lines.append('| ' + ' | '.join(cells) + ' |')
    lines += ['', CAPTION, '', 'Columns are grouped as **Reproduction basis** (1–2), **Claim-to-comparison checks** (M/I/G/C), **Domain**, and **Scale**.', '']
    return '\n'.join(lines)


def render_sources_md(matrix):
    lines = ['# Related-work matrix: activity definitions, evidence and scale', '',
             'V16 · 5 December 2026 · 11 works · 77 coverage cells · 11 scale entries.', '',
             '[Table 1](table1.md) · [Machine-readable table](related_matrix.json)', '',
             '## Reading the table', '',
             '✓ = explicit methodological coverage; △ = partial or adjacent coverage; — = no qualifying coverage documented.', '',
             'Each activity entry names its evidence type: proposed procedure, benchmark requirement or reported implementation. Scale retains the source’s units and separates benchmark inventory from evaluated or executed work.', '',
             '## Column definitions', '']
    for column in matrix['columns']:
        lines += ['### ' + column['label'], '', column['definition'], '', column['coding_rule'], '']
    for row in matrix['rows']:
        lines += ['## ' + row['name'], '']
        for key in IDS:
            cell = row['cells'][key]
            label = next(c['label'] for c in matrix['columns'] if c['id'] == key)
            lines += ['<a id="' + row['id'].lower() + '-' + key.lower() + '"></a>', '', '### ' + label + ' · ' + SYMBOL[cell['status']], '',
                      '**Evidence type:** ' + EVIDENCE[cell['evidence_type']] + '.', '', cell['reason'], '',
                      '[Primary source](' + md_url(cell['source']) + ') · ' + cell.get('source_location', '') + '.', '']
            if cell.get('additional_source'):
                lines += ['[Additional evidence](' + md_url(cell['additional_source']) + ')', '']
        scale = row['scale']
        lines += ['<a id="' + row['id'].lower() + '-scale"></a>', '', '### Scale', '', scale['display'].replace('\n', '  \n'), '', scale['meaning'], '']
        for item in scale['counts']:
            quantity = f"{item['quantity']:,}" if isinstance(item['quantity'], int) else str(item['quantity'])
            lines.append('- **' + quantity + ' ' + item['unit'] + ':** ' + item['meaning'])
        if scale['counts']:
            lines.append('')
        for item in scale.get('additional_reported_scale', []):
            lines += ['Additional study: ' + str(item['value']) + ' ' + item['unit'] + '. ' + item['meaning'] + ' · ' + item['section'] + '.', '']
        for source in scale['sources']:
            lines += ['[Primary source](' + md_url(source['url']) + ') · ' + source['section'] + '.', '', source['evidence_summary'], '']
    return '\n'.join(lines)


def validate(matrix, html):
    assert len(re.findall(r'<tbody>[\s\S]*?</tbody>', html)) == 1
    body = re.search(r'<tbody>([\s\S]*?)</tbody>', html).group(1)
    assert len(re.findall(r'<tr(?:\s|>)', body)) == 11
    assert len(re.findall(r'class="nfm-symbol ', body)) == 77
    assert len(re.findall(r'class="nfm-symbol partial"', body)) == 4
    assert len(re.findall(r'class="nfm-scale nfm-group-start"', body)) == 11
    assert all(len(re.findall(r'<(?:th|td)(?:\s|>)', row)) == 9 for row in re.findall(r'<tr[^>]*>([\s\S]*?)</tr>', body))
    ids = re.findall(r'\bid="([^"]+)"', html)
    assert len(ids) == len(set(ids))
    assert set(re.findall(r'href="#([^"]+)"', html)) <= set(ids)
    assert not re.search(r'<(?:script|iframe|svg)\b|\bon\w+\s*=', html, re.I)
    assert 'ᴾ' not in html and 'ᴮ' not in html and '<sup' not in html
    assert sum(1 for row in matrix['rows'] if row.get('scale')) == 11
    return {'rows': 11, 'coverage_cells': 77, 'triangles': 4, 'scale_entries': 11,
            'table_columns': 9, 'source_cards': 88, 'definition_cards': 8,
            'scripts': 0, 'fragment_targets_valid': True, 'coverage_decisions_preserved': True}


def main():
    matrix = load_matrix()
    html = render_html(matrix)
    result = validate(matrix, html)
    outputs = {
        BASE / 'related_matrix.json': json.dumps(matrix, ensure_ascii=False, indent=2) + '\n',
        BASE / 'RELATED_MATRIX_SOURCES.md': render_sources_md(matrix),
        BASE / 'native/figures/matrix.html': html,
        BASE / 'table1.md': render_table_md(matrix),
    }
    for path, content in outputs.items():
        path.write_text(content)
    print(json.dumps(result, ensure_ascii=False))


if __name__ == '__main__':
    main()
