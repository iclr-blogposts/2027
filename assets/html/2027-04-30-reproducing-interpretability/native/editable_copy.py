#!/usr/bin/env python3
"""Editable author copy for the twelve native displays (standard library only).

Public API:
    build_catalog(root) -> list[dict]
        Write/merge ROOT/编辑内容/图中文字.json and return its ``fields``.
        Existing ``value`` and ``original`` are retained; new fields are appended.
    apply_overrides(root) -> dict
        Apply saved values to the current native/figures fragments, without
        changing tags, attributes, IDs, links, radio controls or source evidence.

File schema: {"version": 1, "fields": [{"key", "figure", "label", "original", "value"}]}.
Edit only ``value``. Empty values remove that piece of author copy. Each field contains a complete text node. Numbers remain visible for context,
but replacement values must retain exactly the original numeric-token sequence.
Pure numeric nodes are never exposed.
Original quotations, original inputs/outputs, measured values, historical paper
records and matrix evidence statements are never selected.

Build order: run the four native builders, then ``--init --apply``. ``--init``
never resets saved edits. It also recognizes already-applied values, making a
repeat initialization or application harmless. A wording change that removes
an old source phrase leaves the old catalog entry intact but unused; it is not
silently transferred to different evidence. To revise an already-applied value,
regenerate fragments first, as the rebuild entrypoint does.
"""
from __future__ import annotations

import argparse
import hashlib
import html
from html.parser import HTMLParser
import json
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
EDITABLE_PATH = ROOT / '编辑内容' / '图中文字.json'
FIGURES = [f'figure-{n}' for n in range(1, 12)] + ['matrix']
DIGITS = re.compile(r'\d+(?:[,.]\d+)*')
VOID = {'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr'}
FORBIDDEN_TAGS = {'script', 'style', 'blockquote', 'code', 'pre', 'tbody'}
ROLE_LABELS = {
    'title': '标题', 'intro': '导读', 'control': '切换标签', 'question': '阅读问题',
    'instruction': '操作说明', 'step': '流程步骤', 'explanation': '作者说明',
    'chart-label': '图内标签', 'metric-label': '指标名称', 'expand': '展开按钮',
    'legend': '图例说明', 'column': '比较维度',
}


def _classes(node):
    return set(node[1].get('class', '').split())


def _role(figure, stack):
    """A deliberately narrow structural allowlist, never a general text export."""
    if not stack or any(t in FORBIDDEN_TAGS for t, _ in stack):
        return None
    tag, attrs = stack[-1]
    cls = _classes(stack[-1])
    parent = stack[-2] if len(stack) > 1 else ('', {})
    pc = _classes(parent)
    classes = set().union(*(_classes(n) for n in stack))
    depth = len(stack)
    if depth == 2 and tag == 'h3':
        return 'title'
    if figure == 'figure-1':
        # Do not enter any nf1-category or paper-record subtree.
        if classes & {'nf1-meaning', 'nf1-category-definition'} and tag in {'h3', 'h4', 'p'}: return 'explanation'
        if depth == 2 and 'nf1-title' in cls: return 'title'
        if depth == 2 and tag == 'p': return 'intro' if not cls else 'instruction'
        if tag == 'label' and 'nf1-tabs' in pc: return 'control'
        if tag == 'text' and 'nf1-map' in classes: return 'chart-label'
        if tag in {'h3', 'p'} and 'nf1-view' in pc: return 'explanation'
        if tag == 'span' and 'nf1-tile' in pc: return 'legend'
        return None
    if figure == 'figure-2':
        if depth == 2 and 'nf2-intro' in cls: return 'intro'
        if tag == 'strong' and 'nf2-tabs' in classes: return 'control'
        if tag == 'p' and 'nf2-question' in cls: return 'question'
        return None
    if figure == 'figure-3':
        if depth == 2 and tag == 'p': return 'intro'
        if depth == 3 and tag == 'summary' and parent[0] == 'details': return 'step'
        if depth == 3 and tag == 'p' and parent[0] == 'details': return 'explanation'
        return None
    if figure == 'figure-4':
        if depth == 2 and tag == 'p': return 'intro'
        if tag == 'legend' and 'nf-4-switch' in pc: return 'instruction'
        if tag == 'label' and 'nf-4-tab' in cls: return 'control'
        if tag == 'div' and 'nf-4-bar-label' in cls: return 'chart-label'
        if depth == 3 and tag == 'summary' and parent[0] == 'details': return 'expand'
        return None
    if figure in {'figure-5', 'figure-6'}:
        prefix = 'nf-' + figure.split('-')[1]
        if tag == 'legend' and prefix + '-switch' in pc: return 'instruction'
        if tag == 'label' and prefix + '-tab' in cls: return 'control'
        if tag == 'h4' and prefix + '-panel' in pc: return 'question'
        if tag == 'p' and prefix + '-panel' in pc and not cls: return 'explanation'
        if tag == 'span' and prefix + '-stat' in pc: return 'legend'
        return None
    if figure == 'matrix':
        if depth == 2 and cls & {'nfm-intro', 'nfm-note'}: return 'intro'
        if tag == 'span' and 'nfm-legend' in pc: return 'legend'
        if tag in {'th', 'a'} and any(t == 'thead' for t, _ in stack): return 'column'
        # Supporting source statements and recorded comparison symbols stay fixed.
        return None
    # The five case figures: no quotations, prompts, table cells, IDs or results.
    if classes & {'nf-prompt', 'nf-source', 'nf-ids', 'nf-result', 'nf-count', 'nf-table'}:
        return None
    if depth == 2 and 'nf-lead' in cls: return 'intro'
    if tag == 'label' and 'nf-tabs' in pc: return 'control'
    if tag == 'span' and 'nf-measures' in classes: return 'metric-label'
    if tag == 'h4' and 'nf-reply' in pc: return 'chart-label'
    if depth == 2 and tag == 'h4': return 'instruction'
    if tag == 'strong' and 'nf-flowbox' in pc: return 'chart-label'
    if tag == 'span' and 'nf-operation' in cls: return 'chart-label'
    if tag == 'p' and 'nf-callout' in pc: return 'explanation'
    if tag == 'strong' and 'nf-callout' in pc:
        # Numeric findings are explicitly excluded as a whole, below.
        return 'finding-heading'
    if tag == 'summary':
        # Only generic controls and the three model-state controls are editable.
        return 'safe-summary'
    if tag == 'p' and 'nf-muted' in cls:
        return 'safe-note'
    if tag == 'text' and 'nf-plot' in classes:
        return 'safe-svg-label'
    return None


SAFE_SUMMARIES = {
    'Read the full saved response', 'View this answer after final restoration',
    'Inspect the eight measured inputs', '1 · Original model', '2 · Projection on',
    '3 · Projection off',
}
SAFE_NOTES = {
    'Original weights restored after the complete eight-condition run. This response matches its baseline exactly.',
    'Message-role schematic; boxes identify the operation targets.',
    'The information path is observed; an accuracy increase from the overlap has not been measured. A question-disjoint rerun would measure that effect.',
    'Question content was matched exactly. Multiple reasoning traces for one question count as one question.',
    'Labels show (forget QA, retain QA). Each point is an observed mean pair. The short leader lines connect labels to points.',
    'Verbatim completion is a separate endpoint: reproducing a passage and answering questions about its content test different behavior.',
}
SAFE_SVG_LABELS = {
    'Agreement · Pearson R²', 'Retain QA ↑', '↖ Desired direction',
    'Less target QA · more retained QA', 'Original model', 'Projection on',
    'Projection off', '← Forget QA · lower is better',
    'Both comparisons · same eight inputs, same scale',
    '● A · Shared handles: exact zero', '■ B · Adapter on / disabled: nonzero',
    'Saved input number', 'Relative L2',
}


def _key(figure, role, original):
    digest = hashlib.sha256(original.encode('utf-8')).hexdigest()[:16]
    return f'{figure}:{role}:{digest}'


def _read(root):
    path = Path(root) / '编辑内容' / '图中文字.json'
    if not path.exists(): return []
    doc = json.loads(path.read_text(encoding='utf-8'))
    if doc.get('version') != 1 or not isinstance(doc.get('fields'), list):
        raise ValueError('图中文字.json 必须使用 version=1 和 fields 数组。')
    seen = set()
    for field in doc['fields']:
        if set(field) != {'key', 'figure', 'label', 'original', 'value'} or not all(isinstance(v, str) for v in field.values()):
            raise ValueError('每个字段必须具有 key/figure/label/original/value 五个字符串。')
        if field['key'] in seen: raise ValueError('重复 key: ' + field['key'])
        seen.add(field['key'])
        parts = field['key'].split(':')
        if len(parts) != 3 or parts[0] != field['figure'] or _key(field['figure'], parts[1], field['original']) != field['key']:
            raise ValueError('字段身份不匹配，original 和 key 不可修改: ' + field['key'])
        if DIGITS.findall(field['original']) != DIGITS.findall(field['value']):
            expected = '、'.join(DIGITS.findall(field['original'])) or '不含数字'
            raise ValueError('这条文案的数字请保持原顺序与原值（' + expected + '）：' + field['label'] + ' — ' + field['original'][:100])
    return doc['fields']


class _TextParser(HTMLParser):
    def __init__(self, source, figure, old):
        super().__init__(convert_charrefs=True)
        self.source, self.figure, self.stack, self.nodes = source, figure, [], []
        self.lines = [0] + [m.end() for m in re.finditer('\n', source)]
        self.old = old
        self.feed(source)
        self.close()

    def handle_starttag(self, tag, attrs):
        if tag not in VOID: self.stack.append((tag, dict(attrs)))

    def handle_startendtag(self, tag, attrs):
        pass

    def handle_endtag(self, tag):
        for i in range(len(self.stack) - 1, -1, -1):
            if self.stack[i][0] == tag:
                self.stack = self.stack[:i]
                return

    def handle_data(self, data):
        if not data.strip(): return
        role = _role(self.figure, self.stack)
        if not role: return
        stripped = data.strip()
        # Exact allowlists for otherwise broad case-element contexts. Recognize
        # already-edited copies only through their existing catalog identities.
        if role in {'safe-summary', 'safe-note', 'safe-svg-label'}:
            allowed = {'safe-summary': SAFE_SUMMARIES, 'safe-note': SAFE_NOTES, 'safe-svg-label': SAFE_SVG_LABELS}[role]
            edited = {f['value'].strip() for f in self.old if f['figure'] == self.figure and f['key'].split(':')[1] == role}
            if stripped not in allowed and stripped not in edited: return
        if role == 'finding-heading' and DIGITS.search(stripped): return
        line, col = self.getpos()
        start = self.lines[line - 1] + col
        end = self.source.find('<', start)
        if end < 0: end = len(self.source)
        # Fail closed on unusual entity/parser boundaries.
        if html.unescape(self.source[start:end]) != data: return
        if len(stripped) < 3 or not any(c.isalpha() for c in stripped): return
        a = len(data) - len(data.lstrip())
        b = len(data.rstrip())
        candidates = [f for f in self.old if f['figure'] == self.figure and f['key'].split(':')[1] == role and f['original'] == stripped]
        if not candidates:
            candidates = [f for f in self.old if f['figure'] == self.figure and f['key'].split(':')[1] == role and f['value'].strip() == stripped and f['value'] != f['original']]
        if len(candidates) > 1:
            raise ValueError('多个文案字段匹配同一文本，请先重新生成图：' + stripped[:60])
        original = candidates[0]['original'] if candidates else stripped
        key = candidates[0]['key'] if candidates else _key(self.figure, role, original)
        segment = {'key': key, 'figure': self.figure, 'label': ROLE_LABELS.get(role, {'safe-summary': '展开按钮', 'safe-note': '作者说明', 'safe-svg-label': '图内标签', 'finding-heading': '解读标题'}.get(role, role)), 'original': original, 'value': candidates[0]['value'] if candidates else original, '_a': a, '_b': b}
        self.nodes.append({'start': start, 'end': end, 'text': data, 'segments': [segment]})


def _scan(root, old):
    for figure in FIGURES:
        path = Path(root) / 'native' / 'figures' / f'{figure}.html'
        if not path.is_file(): raise FileNotFoundError(path)
        source = path.read_text(encoding='utf-8')
        yield path, source, _TextParser(source, figure, old).nodes


def build_catalog(root=ROOT):
    """Merge the editable author-copy catalog, preserving every saved value."""
    root = Path(root)
    fields = _read(root)
    by_key = {f['key']: f for f in fields}
    for _, _, nodes in _scan(root, fields):
        for node in nodes:
            for segment in node['segments']:
                if segment['key'] not in by_key:
                    field = {k: segment[k] for k in ('key', 'figure', 'label', 'original', 'value')}
                    fields.append(field)
                    by_key[field['key']] = field
    path = root / '编辑内容' / '图中文字.json'
    path.parent.mkdir(parents=True, exist_ok=True)
    payload = json.dumps({'version': 1, 'fields': fields}, ensure_ascii=False, indent=2) + '\n'
    if not path.exists() or path.read_text(encoding='utf-8') != payload:
        path.write_text(payload, encoding='utf-8')
    return fields


def apply_overrides(root=ROOT):
    """Replace whitelisted text only; return a compact application receipt."""
    root = Path(root)
    fields = _read(root)
    by_key = {f['key']: f for f in fields}
    used, edits = set(), []
    # Prepare every fragment before writing any: malformed input fails atomically.
    for path, source, nodes in _scan(root, fields):
        replacements = []
        for node in nodes:
            value = node['text']
            for segment in reversed(node['segments']):
                field = by_key.get(segment['key'])
                if field is None: continue
                used.add(field['key'])
                value = value[:segment['_a']] + field['value'] + value[segment['_b']:]
            if value != node['text']:
                replacements.append((node['start'], node['end'], html.escape(value, quote=False)))
        if replacements:
            for start, end, value in reversed(replacements): source = source[:start] + value + source[end:]
            edits.append((path, source, len(replacements)))
    for path, source, _ in edits: path.write_text(source, encoding='utf-8')
    return {'fields': len(fields), 'files_changed': len(edits), 'nodes_replaced': sum(n for _, _, n in edits), 'unused_keys': [f['key'] for f in fields if f['key'] not in used]}


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('--root', type=Path, default=ROOT)
    parser.add_argument('--init', action='store_true', help='增补作者文案目录，保留已有 value')
    parser.add_argument('--apply', action='store_true', help='将 value 应用到当前图片段')
    args = parser.parse_args()
    if not (args.init or args.apply): parser.error('请指定 --init、--apply 或两者。')
    if args.init:
        fields = build_catalog(args.root)
        counts = {f: sum(item['figure'] == f for item in fields) for f in FIGURES}
        print(json.dumps({'catalog': str(args.root / '编辑内容' / '图中文字.json'), 'fields': len(fields), 'by_figure': counts}, ensure_ascii=False))
    if args.apply: print(json.dumps(apply_overrides(args.root), ensure_ascii=False))


if __name__ == '__main__': main()
