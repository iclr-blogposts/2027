#!/usr/bin/env python3
"""Rebuild the evidence map from the same current records used by its paper cards.

Read-only inputs:
  evidence/collection_final500.json: current dispositions, dimensions and card copy.
  evidence/material_route_original500.json: frozen original material subtypes,
      500-paper identities, node colors and display order.

Output:
  interactive/sankey_data.json, replaced only after all invariants pass.

Scientific terminal groups are recomputed from current dispositions: D uses !;
L uses ! or ~; one paper occupies one combination node. Historical material
routes preserve their subtypes only while the current disposition still fits.
Previously unseen material subtypes are labeled as unclassified, not inferred.
This script performs no experiment, scoring, hashing or archive operation.
"""
from __future__ import annotations

import argparse
from collections import Counter, defaultdict
from datetime import date
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DIMENSIONS = {'M': 'Measurement', 'I': 'Independence', 'G': 'Scope', 'C': 'Causal comparison'}
DISPOSITIONS = {'S', 'L', 'D', 'A', 'EX', 'IE', 'N'}
TOP_LEVEL = ('all', 'entered', 'author', 'N', 'S', 'L', 'D', 'U', 'aggregate')


def require(condition, message):
    if not condition:
        raise ValueError(message)


def build_map(collection, route_map):
    """Pure deterministic transformation; all paper cards and flows share one input."""
    records = collection['records']
    order = route_map['original_order']
    expected = route_map['original_collection_size']
    require(expected == 500, 'The frozen collection must contain 500 papers.')
    require(len(order) == len(set(order)) == expected, 'Duplicate or missing frozen paper IDs.')
    ids = [r['id'] for r in records]
    require(len(ids) == len(set(ids)) == expected, 'Current cards must contain 500 unique paper IDs.')
    require(set(ids) == set(order), 'Current cards and frozen collection have different identities.')
    by_id = {r['id']: r for r in records}
    original_terminal = route_map['original_terminal_by_id']
    require(set(original_terminal) == set(order), 'Frozen material mapping does not cover every paper.')
    for r in records:
        require(r['disposition'] in DISPOSITIONS, f"Unsupported disposition for {r['id']}: {r['disposition']}")
        codes = [d['code'] for d in r.get('dimensions', [])]
        # A paper can have several recorded subclaims in one dimension. Select
        # eligible dimensions as a set below, never count those rows as papers.
        require(set(codes) <= set(DIMENSIONS), f"Unknown dimension for {r['id']}.")
    counts = Counter(r['disposition'] for r in records)
    if 'counts' in collection:
        require(Counter(collection['counts']) == counts, 'Card count metadata disagrees with the current 500 records.')

    templates = route_map['node_templates']
    nodes = {k: dict(v, ids=[], count=0) for k, v in templates.items()}
    terminal = {}
    new_terminals = defaultdict(set)
    original_author = [i for i in order if original_terminal[i].startswith('A_')]
    require(len(original_author) == route_map['original_author_cohort_size'], 'Original author cohort is inconsistent.')

    def add_terminal(key, group, label=None):
        if key not in nodes:
            nodes[key] = {'id': key, 'label': label or key.split('_', 1)[1].replace('+', ' + '),
                          'color': nodes[group]['color'], 'stage': 3, 'ids': [], 'count': 0}
            new_terminals[group].add(key)

    # Explicit disposition selection comes before historical-route selection.
    for i in order:
        r = by_id[i]
        disposition = r['disposition']
        previous = original_terminal[i]
        if disposition == 'S':
            key = 'S_detail'
        elif disposition in {'D', 'L'}:
            symbols = {'!'} if disposition == 'D' else {'!', '~'}
            ds = {d['code'] for d in r.get('dimensions', []) if d.get('symbol') in symbols}
            if ds:
                tail = '+'.join(c for c in DIMENSIONS if c in ds)
                key = disposition + '_' + tail
                add_terminal(key, disposition)
            elif disposition == 'L':
                # E13/X449 originally used G+ plus an explicitly recorded scope
                # limitation. Preserve that subtype; do not silently assign G~.
                key = 'L_scope_text' if previous == 'L_scope_text' else 'L_unflagged'
                add_terminal(key, 'L', 'Limitation recorded without a flagged dimension')
            else:
                raise ValueError(f'{i} has D but no dimension marked !; resolve the card before plotting it.')
        elif disposition == 'N':
            key = previous if previous.startswith('N_') else 'N_unclassified'
            add_terminal(key, 'N', 'Code-entry reason not recorded in the original mapping')
        elif disposition == 'EX':
            key = 'U_policy'
        elif disposition == 'IE':
            key = 'U_mixed' if previous == 'U_mixed' else 'U_human'
        elif r.get('material_route') is not None:
            override = r['material_route']
            require(isinstance(override, dict), f'{i} material_route must be an object.')
            key = override.get('terminal', '')
            require(isinstance(key, str) and key.startswith('A_') and key in templates
                    and key in route_map['terminal_order'],
                    f'{i} material_route must name an existing A_* terminal template.')
            require(bool(override.get('reason_en')) and bool(override.get('evidence')),
                    f'{i} explicit material_route requires a reason and evidence.')
        elif previous.startswith('A_'):
            key = previous
        elif previous in {'U_access', 'U_frozen'}:
            key = previous
        else:
            key = 'U_material_unclassified'
            add_terminal(key, 'U', 'Material or access gap without a recorded subtype')
        terminal[i] = key
        nodes[key]['ids'].append(i)

    # Parent memberships are derived from current terminals, never copied counts.
    author_ids = {i for i in order if terminal[i].startswith('A_')}
    outside_ids = {i for i in order if by_id[i]['disposition'] == 'N'}
    groups = {
        'all': set(order),
        'author': author_ids,
        'N': outside_ids,
        'entered': set(order) - author_ids - outside_ids,
        'aggregate': author_ids | outside_ids,
        'S': {i for i in order if by_id[i]['disposition'] == 'S'},
        'L': {i for i in order if by_id[i]['disposition'] == 'L'},
        'D': {i for i in order if by_id[i]['disposition'] == 'D'},
        'U': {i for i in order if terminal[i].startswith('U_')},
    }
    for key, members in groups.items():
        nodes[key]['ids'] = [i for i in order if i in members]
    for n in nodes.values():
        n['count'] = len(n['ids'])

    # Existing node/link order and colors remain intact; new dimension subtypes
    # are appended deterministically under the relevant outcome group.
    links = [dict(l) for l in route_map['link_templates']]
    for group in ('S', 'L', 'D', 'U', 'N'):
        for key in sorted(new_terminals[group]):
            source = 'aggregate' if group == 'N' else group
            links.append({'source': source, 'target': key})
    terminal_order = list(route_map['terminal_order'])
    terminal_order.extend(k for g in ('S', 'L', 'D', 'U', 'N') for k in sorted(new_terminals[g]))
    for link in links:
        members = set(nodes[link['source']]['ids']) & set(nodes[link['target']]['ids'])
        link['ids'] = [i for i in order if i in members]
        link['value'] = len(link['ids'])

    # 500 unique endpoints, no overlaps, and exact incoming/outgoing memberships.
    terminal_ids = [i for key in terminal_order for i in nodes[key]['ids']]
    require(len(terminal_ids) == len(set(terminal_ids)) == expected, 'The map must have 500 unique terminal papers.')
    require(set(terminal_ids) == set(ids), 'Terminal papers disagree with the paper cards.')
    require(len({(l['source'], l['target']) for l in links}) == len(links), 'Duplicate map links.')
    for key, node in nodes.items():
        for direction in ('source', 'target'):
            linked = [l for l in links if l[direction] == key]
            if linked:
                members = [i for link in linked for i in link['ids']]
                require(len(members) == len(set(members)) == node['count'] and set(members) == set(node['ids']),
                        f'Flow or identity conservation failed for {key}, {direction}.')
    for i in order:
        key = terminal[i]
        expected_disposition = ('S' if key == 'S_detail' else
            'L' if key.startswith('L_') else 'D' if key.startswith('D_') else
            'A' if key.startswith('A_') or key in {'U_access', 'U_frozen', 'U_material_unclassified'} else
            'N' if key.startswith('N_') else 'EX' if key == 'U_policy' else 'IE')
        require(expected_disposition == by_id[i]['disposition'], f'Card/terminal disposition mismatch for {i}.')

    return {
        'version': 'V13.2-current-card-derived', 'date': collection.get('date', str(date.today())),
        'source': 'evidence/collection_final500.json',
        'route_source': 'evidence/material_route_original500.json',
        'nodes': nodes, 'links': links, 'unit': 'unique papers',
        'terminal_categories': terminal_order, 'no_unresolved_disposition': True,
        'current_disposition_counts': dict(counts),
        'historical_lineage': {
            'original_author47_ids': original_author,
            'retained_current_author_count': len(set(original_author) & author_ids),
            'current_author_count': len(author_ids),
            'moved_out': [{'id': i, 'old_terminal': original_terminal[i], 'new_terminal': terminal[i],
                           'current_disposition': by_id[i]['disposition']} for i in original_author if i not in author_ids],
            'moved_in': [{'id': i, 'old_terminal': original_terminal[i], 'new_terminal': terminal[i],
                          'current_disposition': by_id[i]['disposition']} for i in order
                         if i in author_ids and i not in set(original_author)],
            'original_code_branch_count': route_map['original_code_branch_size'],
            'current_code_branch_count': expected - len(outside_ids),
            'note': 'Original material cohorts are historical provenance; the displayed route follows current dispositions.'},
        'classification_rules': {'D': 'Dimensions marked !', 'L': 'Dimensions marked ! or ~',
            'combination_order': list(DIMENSIONS),
            'unit': 'One paper per terminal; dimensions can overlap within a paper.',
            'unclassified_material_subtypes': [k for k in terminal_order if 'unclassified' in k]},
        'validation': {'unique_card_ids': expected, 'unique_terminal_ids': expected,
                       'card_dispositions_match': True, 'all_flows_conserved': True}
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true', help='Validate in memory without writing the map.')
    args = parser.parse_args()
    collection = json.loads((ROOT / 'evidence/collection_final500.json').read_text())
    route_map = json.loads((ROOT / 'evidence/material_route_original500.json').read_text())
    result = build_map(collection, route_map)
    if not args.check:
        output = ROOT / 'interactive/sankey_data.json'
        output.parent.mkdir(parents=True, exist_ok=True)
        temporary = output.with_suffix('.json.tmp')
        temporary.write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n')
        temporary.replace(output)
        figure_counts = {'source': 'evidence/collection_final500.json',
                         'defect_status': ['!'], 'limitation_status': ['!', '~'],
                         'denominators': {}, 'dimensions': {}}
        for group, symbols in [('D', {'!'}), ('L', {'!', '~'})]:
            rows = [r for r in collection['records'] if r['disposition'] == group]
            figure_counts['denominators'][group] = len(rows)
            figure_counts['dimensions'][group] = {code: sum(any(d['code'] == code and d.get('symbol') in symbols for d in r.get('dimensions', [])) for r in rows) for code in DIMENSIONS}
        (ROOT/'editorial/figure_data_v12.json').write_text(json.dumps(figure_counts, indent=2) + '\n')
    print(json.dumps({'checked': True, 'written': not args.check,
                      'records': 500, 'dispositions': result['current_disposition_counts']}, ensure_ascii=False))


if __name__ == '__main__':
    main()
