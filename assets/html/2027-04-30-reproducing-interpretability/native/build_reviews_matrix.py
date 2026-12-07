#!/usr/bin/env python3
"""Generate native, script-free review and related-work figures."""
from pathlib import Path
from collections import Counter, defaultdict
from html import escape
import json,re

BASE=Path(__file__).resolve().parents[1]
OUT=BASE/'native/figures'
OUT.mkdir(parents=True,exist_ok=True)
def esc(x):return escape(str(x if x is not None else ''),quote=True)
def field_name(x):return x.replace('_',' ').capitalize()
def day(x):return str(x)[:10]
def as_text(x):return x if isinstance(x,str) else json.dumps(x,ensure_ascii=False)
html=(BASE/'interactive/review_explorer.html').read_text()
data=json.loads(re.search(r'<script id="review-data" type="application/json">([\s\S]*?)</script>',html).group(1))
reviews={r['id']:r for r in data['reviews']}
papers={p['id']:p for p in data['papers']}
coding={r['note_id']:r for r in data['coding']}
notes={n['id']:n for n in data['reviews']+data['discussion']}
assert len(papers)==30 and len(reviews)==122 and len(data['discussion'])==435
assert Counter(m for c in coding.values() for m in c['modes'])=={'M':83,'I':3,'G':93,'C':53}
anchors=0
for rid,c in coding.items():
 for a in c['arguments']:
  assert reviews[rid]['content'][a['field']][a['start_char']:a['end_char']]==a['anchor']
  anchors+=1

def thread_root(n):
 seen=set()
 while n and n.get('parent') and n['id'] not in seen:
  seen.add(n['id'])
  if n['parent'] in reviews:return n['parent']
  n=notes.get(n['parent'])
 return None
threads=defaultdict(list);extras=defaultdict(list)
for n in data['discussion']:
 root=thread_root(n)
 (threads[root] if root else extras[n['paperId']]).append(n)
for arr in list(threads.values())+list(extras.values()):arr.sort(key=lambda n:n['created'])
roles={'official_review':'Official review','author_response':'Author response','reviewer_discussion':'Reviewer follow-up','decision_or_meta':'Decision / meta-review','other_comment':'Public comment'}
def role(n):return roles.get(n['role'],n['role'])
def relation(n):
 p=notes.get(n.get('parent'))
 return 'Replies to '+role(p).lower()+' · '+p['id'] if p else 'Replies to paper '+n['forumId']
def highlighted(raw,args):
 out=[];pos=0
 for a in sorted(args,key=lambda x:x['start_char']):
  s,e=a['start_char'],a['end_char']
  if s<pos:continue
  out.extend([esc(raw[pos:s]),'<mark>',esc(raw[s:e]),'</mark>']);pos=e
 return ''.join(out)+esc(raw[pos:])
def original_fields(n,highlights=False):
 parts=[]
 for key,v in n['content'].items():
  raw=as_text(v);aa=[a for a in coding[n['id']]['arguments'] if a['field']==key] if highlights else []
  parts.append('<div class="nf2-field"><h5>'+esc(field_name(key))+'</h5><div class="nf2-original">'+(highlighted(raw,aa) if aa else esc(raw))+'</div></div>')
 return ''.join(parts)
def provenance(n):return '<p class="nf2-meta">Created '+esc(day(n['created']))+' · Modified '+esc(day(n['modified']))+' · Archived '+esc(day(n['retrieved']))+'<br>Source note '+esc(n['id'])+' · '+esc(n['license'])+' · <a href="'+esc(n['url'])+'" target="_blank" rel="noopener">Read on OpenReview</a></p>'
def note_details(n):
 later='<span class="nf2-later">Later discussion · 2025</span>' if day(n['created'])>'2024-12-31' else ''
 title=n['content'].get('title','')
 return '<details class="nf2-message"><summary>'+esc(role(n))+' · '+esc(day(n['created']))+later+('</summary>' if not title else '<span class="nf2-note-title">'+esc(title)+'</span></summary>')+'<p class="nf2-meta">'+esc(relation(n))+'</p><div class="nf2-full">'+original_fields(n)+'</div>'+provenance(n)+'</details>'

def review_card(rid,featured=False,arg_mode=None,relation_kind=None):
 r=reviews[rid];p=papers[r['paperId']];c=coding[rid]
 aa=[a for a in c['arguments'] if (not arg_mode or arg_mode in a['modes']) and (not relation_kind or a.get('I_relation')==relation_kind)]
 if not aa and relation_kind=='adjacent':aa=[a for a in c['arguments'] if a.get('I_relation')=='adjacent']
 if not aa:aa=c['arguments']
 a=aa[0] if aa else None
 snippet=''
 if a:
  raw=r['content'][a['field']];s=max(0,a['start_char']-180);e=min(len(raw),a['end_char']+240)
  excerpt=('…' if s else '')+esc(raw[s:a['start_char']])+'<mark>'+esc(a['anchor'])+'</mark>'+esc(raw[a['end_char']:e])+('…' if e<len(raw) else '')
  snippet='<div class="nf2-passage"><p class="nf2-label">Original review · '+esc(field_name(a['field']))+'</p><div class="nf2-original">'+excerpt+'</div></div><details class="nf2-coding"><summary>Our coding note · '+esc('/'.join(a['modes']))+(' · related to I' if a.get('I_relation')=='adjacent' else '')+'</summary><p class="nf2-meta">Our interpretation of the reviewer’s words; preserved in its original Chinese.</p><p lang="zh">'+esc(a['interpretation_zh'])+'</p></details>'
 people=', '.join(p['authors'])
 related=threads[rid]
 author=next((n for n in related if n['id']=={'X2kua0jJAr':'LvOcGi1Ekp','vUk311XrTu':'c1JedrBEcx'}.get(rid)),None) or next((n for n in related if n['role']=='author_response'),None)
 reply=''
 if author:
  raw='\n\n'.join(as_text(v) for k,v in author['content'].items() if k not in ('title','pdf'))
  reply='<div class="nf2-response"><p class="nf2-label">Author response · '+esc(day(author['created']))+'</p><p class="nf2-meta">'+esc(relation(author))+'</p><div class="nf2-original">'+esc(raw[:300])+('…' if len(raw)>300 else '')+'</div><details><summary>Read the complete original response</summary><div class="nf2-full">'+original_fields(author)+'</div>'+provenance(author)+'</details></div>'
 else:reply='<p class="nf2-meta">No author response is linked to this review in the saved discussion.</p>'
 return '<article class="nf2-reader"><p class="nf2-meta">'+esc(p['id'])+' · Review year '+str(p['year'])+' · '+esc(p['venue'])+'</p><h4>'+esc(p['title'])+'</h4><p class="nf2-links"><a href="'+esc(p['url'])+'" target="_blank" rel="noopener">Paper discussion</a> · <a href="'+esc(p['pdf'])+'" target="_blank" rel="noopener">Paper PDF</a></p><details class="nf2-abstract"><summary>What the paper studies · original abstract</summary><p class="nf2-meta">'+esc(people)+'</p><div class="nf2-original">'+esc(p['abstract'])+'</div></details><p class="nf2-meta nf2-review-head">Official review · '+esc(day(r['created']))+' · '+esc(', '.join(s.split('/')[-1] for s in r['signatures']))+'</p>'+snippet+'<details class="nf2-original-review"><summary>Read this complete original review · '+str(len(r['content']))+' fields</summary><div class="nf2-full">'+original_fields(r,True)+'</div>'+provenance(r)+'</details><h5 class="nf2-thread-heading">Author response and follow-up</h5>'+reply+'<details class="nf2-thread"><summary>Read the full reply chain · '+str(len(related))+' messages</summary><div class="nf2-thread-scroll">'+''.join(note_details(n) for n in related)+'</div></details></article>'

def links_for(mode,adjacent=False):
 selected=[r for r in reviews.values() if (any(a.get('I_relation')=='adjacent' for a in coding[r['id']]['arguments']) if adjacent else mode in coding[r['id']]['modes'])]
 by=defaultdict(list)
 for r in selected:by[r['paperId']].append(r)
 groups=[]
 for pid,rs in sorted(by.items()):
  groups.append('<div class="nf2-list-row"><strong>'+esc(papers[pid]['title'])+'</strong><span>'+esc(pid)+' · '+str(papers[pid]['year'])+'</span><div>'+''.join('<a href="#nf2-review-'+esc(r['id'])+'">Review '+str(i+1)+' · '+esc(day(r['created']))+'</a>' for i,r in enumerate(sorted(rs,key=lambda r:r['created'])))+'</div></div>')
 return '<details class="nf2-browser"><summary>Browse all matching papers · '+str(len(by))+' papers / '+str(len(selected))+' reviews</summary><div class="nf2-list">'+''.join(groups)+'</div></details>'

STYLE=r'''<style>
.nf-2{--nf-ink:#183a48;--nf-teal:#176c64;--nf-line:#d6e3df;--nf-pale:#edf6f2;background:#fff;color:var(--nf-ink);font:16px/1.6 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;border:1px solid var(--nf-line);border-radius:14px;padding:26px;margin:24px 0;overflow-wrap:anywhere}.nf-2 *{box-sizing:border-box}.nf-2 h3{font:30px/1.2 Georgia,serif;margin:7px 0 13px;color:var(--nf-ink)}.nf-2 h4{font:24px/1.25 Georgia,serif;margin:5px 0 10px;color:var(--nf-ink)}.nf-2 h5{font-size:16px;margin:0 0 8px}.nf-2 p{margin:0 0 11px}.nf-2 a{color:var(--nf-teal);text-underline-offset:3px}.nf-2 .nf2-kicker,.nf-2 .nf2-meta,.nf-2 .nf2-label,.nf-2 .nf2-links{font-size:14px}.nf-2 .nf2-kicker{font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--nf-teal)}.nf-2 .nf2-meta{color:#4c6570;margin-top:9px}.nf-2 .nf2-intro{color:#45616a;max-width:880px}.nf-2 .nf2-radio{position:absolute;width:1px;height:1px;opacity:0;overflow:hidden}.nf-2 .nf2-tabs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px;margin:20px 0 17px}.nf-2 .nf2-tabs label{padding:12px;border:1px solid #b9cec8;border-radius:8px;cursor:pointer;line-height:1.35;display:grid;grid-template-columns:27px 1fr;gap:4px 6px;background:#fff}.nf-2 .nf2-tabs b{font-size:22px;grid-row:1/3}.nf-2 .nf2-tabs strong{font-size:16px}.nf-2 .nf2-tabs small{font-size:14px;color:#4c6570}.nf-2 #nf2-M:checked~.nf2-tabs label[for=nf2-M],.nf-2 #nf2-I:checked~.nf2-tabs label[for=nf2-I],.nf-2 #nf2-G:checked~.nf2-tabs label[for=nf2-G],.nf-2 #nf2-C:checked~.nf2-tabs label[for=nf2-C]{background:#e8f5ef;border-color:var(--nf-teal);box-shadow:inset 0 0 0 1px var(--nf-teal)}.nf-2 #nf2-M:focus-visible~.nf2-tabs label[for=nf2-M],.nf-2 #nf2-I:focus-visible~.nf2-tabs label[for=nf2-I],.nf-2 #nf2-G:focus-visible~.nf2-tabs label[for=nf2-G],.nf-2 #nf2-C:focus-visible~.nf2-tabs label[for=nf2-C]{outline:3px solid #c28a42;outline-offset:3px}.nf-2 .nf2-panel{display:none}.nf-2 #nf2-M:checked~.nf2-panels .nf2-panel-M,.nf-2 #nf2-I:checked~.nf2-panels .nf2-panel-I,.nf-2 #nf2-G:checked~.nf2-panels .nf2-panel-G,.nf-2 #nf2-C:checked~.nf2-panels .nf2-panel-C{display:block}.nf-2 .nf2-question{font-size:18px;font-weight:650;border-left:3px solid var(--nf-teal);padding:8px 14px;margin-bottom:16px}.nf-2 .nf2-reader{padding:18px 20px;border:1px solid var(--nf-line);border-radius:10px;background:#fff}.nf-2 details{margin-top:12px}.nf-2 summary{font-size:15px;font-weight:650;cursor:pointer;line-height:1.5}.nf-2 summary:hover{color:var(--nf-teal)}.nf-2 a:focus-visible,.nf-2 summary:focus-visible,.nf-2 label:focus-visible{outline:3px solid #c28a42;outline-offset:3px}.nf-2 details[open]>summary{margin-bottom:10px}.nf-2 .nf2-original{white-space:pre-wrap;font-size:16px;line-height:1.65}.nf-2 .nf2-abstract .nf2-original{max-height:260px;overflow:auto;padding-right:8px}.nf-2 .nf2-review-head{border-top:1px solid var(--nf-line);padding-top:14px}.nf-2 .nf2-passage{padding:14px 17px;background:#f0f7f3;border-left:3px solid var(--nf-teal);margin:12px 0}.nf-2 .nf2-label{font-weight:700;color:var(--nf-teal)}.nf-2 mark{background:#fff0b0;color:#183a48;padding:1px 0}.nf-2 .nf2-coding{font-size:15px}.nf-2 .nf2-original-review{border:1px solid var(--nf-line);border-radius:6px;padding:10px 13px}.nf-2 .nf2-full{max-height:500px;overflow:auto;padding-right:9px}.nf-2 .nf2-field{margin:15px 0}.nf-2 .nf2-field h5{font-size:14px;font-weight:700;color:var(--nf-teal)}.nf-2 .nf2-thread-heading{margin:23px 0 10px}.nf-2 .nf2-response{background:#f2f5f9;border-left:3px solid #536c91;padding:14px 17px}.nf-2 .nf2-response>.nf2-original{font-size:15px}.nf-2 .nf2-response .nf2-label{color:#345578}.nf-2 .nf2-thread-scroll{max-height:500px;overflow:auto;padding-right:8px}.nf-2 .nf2-message{padding:10px 13px;border:1px solid var(--nf-line);border-radius:6px;background:#fff}.nf-2 .nf2-note-title{display:block;font-size:14px;font-weight:400;color:#4c6570;margin-top:4px}.nf-2 .nf2-later{font-size:14px;margin-left:5px;color:#705b31;background:#fff2d6;padding:2px 5px;border-radius:4px}.nf-2 .nf2-browser,.nf-2 .nf2-all{border-top:1px solid var(--nf-line);padding-top:14px;margin-top:19px}.nf-2 .nf2-list{max-height:340px;overflow:auto;padding:4px 10px 4px 1px}.nf-2 .nf2-list-row{padding:10px 0;border-bottom:1px solid var(--nf-line)}.nf-2 .nf2-list-row>strong{display:block;font-size:15px}.nf-2 .nf2-list-row>span{font-size:14px;color:#4c6570}.nf-2 .nf2-list-row a{display:inline-block;font-size:14px;padding:4px 8px 4px 0;margin-right:9px}.nf-2 .nf2-record{display:none;border-top:3px solid var(--nf-teal);padding-top:18px;margin-top:24px;scroll-margin-top:28px}.nf-2 .nf2-record:target{display:block}.nf-2 .nf2-record-label{font-size:14px;font-weight:700;color:var(--nf-teal);margin-bottom:9px}.nf-2 .nf2-related{margin:17px 0;padding:13px;border:1px solid #d5ddeb;border-radius:8px}.nf-2 .nf2-related>summary{color:#345578}.nf-2 .nf2-bottom{font-size:14px;color:#4c6570;border-top:1px solid var(--nf-line);padding-top:13px;margin-top:20px}.nf-2 .nf2-paper-discussion{display:none;margin-top:20px;padding-top:15px;border-top:3px solid var(--nf-teal)}.nf-2 .nf2-paper-discussion:target{display:block}.nf-2 .nf2-all-paper{padding:8px 0;border-bottom:1px solid var(--nf-line)}.nf-2 .nf2-all-paper a{display:inline-block;margin:5px 12px 5px 0;font-size:14px}
@media(max-width:700px){.nf-2{padding:17px 13px;border-radius:9px}.nf-2 h3{font-size:27px}.nf-2 h4{font-size:22px}.nf-2 .nf2-tabs{grid-template-columns:repeat(2,minmax(0,1fr))}.nf-2 .nf2-reader{padding:14px 12px}.nf-2 .nf2-passage,.nf-2 .nf2-response{padding:12px}.nf-2 .nf2-full,.nf-2 .nf2-thread-scroll{max-height:420px}}
</style>'''
head='<section class="nf nf-2" aria-label="Original peer-review evidence">'+STYLE+'<p class="nf2-kicker">30 papers · 122 official reviews · 2020–2024</p><h3>Read the question behind the category</h3><p class="nf2-intro">Choose a kind of check to follow a real review. Read the original concern, the paper’s abstract, and the authors’ response without leaving this page.</p>'
head+=''.join('<input class="nf2-radio" type="radio" name="nf2-mode" id="nf2-'+m+'"'+(' checked' if m=='I' else '')+'>' for m in 'MIGC')
labels=[('M','Measurement',83,30),('I','Independence',3,3),('G','Scope',93,29),('C','Causal comparison',53,25)]
head+='<div class="nf2-tabs" aria-label="Choose a kind of check">'+''.join('<label for="nf2-'+m+'"><b>'+m+'</b><strong>'+name+'</strong><small>'+str(n)+' reviews · '+str(p)+' papers</small></label>' for m,name,n,p in labels)+'</div><div class="nf2-panels">'
features={'M':('qNombcMig1','Does the measurement establish the property being claimed?'),'I':('X2kua0jJAr','Did evaluation objects already enter the method’s memory or selection?'),'G':('LJmhZM51Dy','Which settings and kinds of input does the result cover?'),'C':('vUk311XrTu','Does a control isolate the contribution of the proposed component?')}
panels=[]
for m,(rid,q) in features.items():
 body='<div class="nf2-panel nf2-panel-'+m+'"><p class="nf2-question">'+q+'</p>'
 if m=='I':body+='<p class="nf2-meta"><strong>Direct I: 3 reviews across 3 papers.</strong> These concerns trace evaluation objects or related versions into memory, tuning, or training.</p>'
 body+=review_card(rid,True,m)+links_for(m)
 if m=='I':
  body+='<details class="nf2-related"><summary>Related independence questions · 14 reviews / 9 papers</summary><p class="nf2-meta">Dataset-level vocabularies and prior information raise neighboring questions. These 14 reviews are counted separately from the 3 direct-I reviews.</p>'+review_card('vUk311XrTu',True,relation_kind='adjacent')+links_for('I',True)+'</details>'
 body+='</div>';panels.append(body)
body=head+''.join(panels)+'</div><details class="nf2-all"><summary>Browse the complete collection · all 30 papers and 122 official reviews</summary><p class="nf2-meta">Select a review to open its original text and reply chain below. Every official review is included, including those without an M/I/G/C code.</p><div class="nf2-list">'
for pid,p in sorted(papers.items()):
 rr=sorted([r for r in reviews.values() if r['paperId']==pid],key=lambda r:r['created'])
 body+='<div class="nf2-all-paper"><strong>'+esc(pid)+' · '+esc(p['title'])+'</strong><div>'+''.join('<a href="#nf2-review-'+esc(r['id'])+'">Review '+str(i+1)+' · '+('/'.join(coding[r['id']]['modes']) or 'no mode code')+'</a>' for i,r in enumerate(rr))+'</div>'
 if extras[pid]:body+='<a href="#nf2-paper-discussion-'+esc(pid)+'">Paper-level discussion and decisions · '+str(len(extras[pid]))+'</a>'
 body+='</div>'
body+='</div></details>'
for rid,r in reviews.items():body+='<div class="nf2-record" id="nf2-review-'+esc(rid)+'"><p class="nf2-record-label">Selected source record · '+esc(rid)+'</p>'+review_card(rid)+'</div>'
for pid,arr in extras.items():body+='<section class="nf2-paper-discussion" id="nf2-paper-discussion-'+esc(pid)+'"><h4>'+esc(papers[pid]['title'])+'</h4><p class="nf2-meta">Paper-level discussion and decisions · these messages are not assigned to an individual review chain.</p><div class="nf2-thread-scroll">'+''.join(note_details(n) for n in arr)+'</div></section>'
body+='<p class="nf2-bottom">Categories overlap: a review can raise several concerns. Highlighting and category assignments are our later coding. The archive contains 122 official reviews and 435 discussion records; one later discussion from 2025 is marked in its source card. Original words remain separate from our coding notes.</p></section>'
(OUT/'figure-2.html').write_text(body)

matrix=json.loads((BASE/'interactive/related_matrix.json').read_text())
assert len(matrix['rows'])==11 and len(matrix['columns'])==7
symbols={'yes':'✓','partial':'△','unreported':'—'}
meanings={'yes':'Demonstrated','partial':'Partial or different level','unreported':'Not documented in the consulted material'}
MSTYLE=r'''<style>
.nf-matrix{--nfm-ink:#183a48;--nfm-teal:#176c64;--nfm-line:#d6e3df;background:#fff;color:var(--nfm-ink);font:16px/1.6 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;border:1px solid var(--nfm-line);border-radius:14px;padding:26px;margin:24px 0}.nf-matrix *{box-sizing:border-box}.nf-matrix h3{font:30px/1.2 Georgia,serif;margin:7px 0 13px;color:var(--nfm-ink)}.nf-matrix h4{font:23px/1.25 Georgia,serif;margin:3px 0 12px}.nf-matrix p{margin:0 0 12px}.nf-matrix a{color:var(--nfm-teal);text-underline-offset:3px}.nf-matrix .nfm-kicker{font-size:14px;color:var(--nfm-teal);font-weight:700;letter-spacing:.06em;text-transform:uppercase}.nf-matrix .nfm-intro{color:#45616a;max-width:850px}.nf-matrix .nfm-legend{display:flex;gap:10px 24px;flex-wrap:wrap;font-size:14px;margin:17px 0}.nf-matrix .nfm-legend strong{font-size:23px;vertical-align:middle;margin-right:5px}.nf-matrix .nfm-scroll{overflow-x:auto;border:1px solid var(--nfm-line);border-radius:8px}.nf-matrix table{width:100%;min-width:950px;border-collapse:collapse;margin:0;table-layout:fixed;font-size:15px}.nf-matrix thead th{background:#edf6f2;color:var(--nfm-ink);font-size:14px;line-height:1.35;font-weight:650;text-align:center;padding:14px 8px;border-bottom:1px solid #b6cfc7;vertical-align:bottom}.nf-matrix thead th:first-child{width:205px;text-align:left;padding-left:14px}.nf-matrix tbody th{font-size:15px;text-align:left;font-weight:650;line-height:1.35;padding:13px 14px;background:#fff;overflow-wrap:anywhere}.nf-matrix tbody th small{display:block;font-size:14px;font-weight:400;color:#4c6570;margin-top:4px}.nf-matrix td{padding:6px;text-align:center}.nf-matrix tr>*{border-bottom:1px solid var(--nfm-line)}.nf-matrix tr:last-child>*{border-bottom:0}.nf-matrix tbody tr:nth-child(even)>*{background:#f7faf8}.nf-matrix .nfm-symbol{display:inline-flex;width:43px;height:43px;align-items:center;justify-content:center;border:1px solid transparent;border-radius:7px;text-decoration:none;font-size:25px;font-weight:750;line-height:1}.nf-matrix .nfm-symbol.yes{color:#176c64}.nf-matrix .nfm-symbol.partial{color:#536c91}.nf-matrix .nfm-symbol.unreported{color:#6a777c}.nf-matrix .nfm-symbol:hover{background:#e8f5ef;border-color:#9ec2b5}.nf-matrix a:focus-visible,.nf-matrix summary:focus-visible{outline:3px solid #c28a42;outline-offset:3px}.nf-matrix .nfm-source{display:none;margin-top:18px;padding:19px 21px;background:#edf6f2;border-left:4px solid var(--nfm-teal);border-radius:0 8px 8px 0;scroll-margin-top:25px}.nf-matrix .nfm-source:target{display:block}.nf-matrix .nfm-source .nfm-status{font-size:14px;font-weight:700;color:var(--nfm-teal);margin-bottom:6px}.nf-matrix .nfm-source .nfm-location{font-size:14px;color:#45616a}.nf-matrix .nfm-note{font-size:14px;color:#4c6570;margin-top:14px}.nf-matrix details{margin-top:16px;border-top:1px solid var(--nfm-line);padding-top:12px}.nf-matrix summary{font-size:15px;cursor:pointer;font-weight:650}.nf-matrix .nfm-definitions{display:grid;grid-template-columns:1fr 1fr;gap:16px 24px;padding-top:14px}.nf-matrix .nfm-definitions p{font-size:15px}.nf-matrix .nfm-definitions strong{display:block;margin-bottom:4px;color:var(--nfm-teal)}.nf-matrix .nfm-ref-list{padding-left:21px;font-size:15px}.nf-matrix .nfm-ref-list li{margin:8px 0}.nf-matrix tbody tr.nfm-this-study>*{border-top:2px solid #9bb9b0;background:#edf6f2}
@media(max-width:700px){.nf-matrix{padding:17px 13px;border-radius:9px}.nf-matrix h3{font-size:27px}.nf-matrix .nfm-definitions{grid-template-columns:1fr}.nf-matrix .nfm-source{padding:15px}.nf-matrix table{min-width:900px}.nf-matrix thead th:first-child{width:180px}}
</style>'''
result='<section class="nf nf-matrix" aria-label="Related-work capability comparison">'+MSTYLE+'<p class="nfm-kicker">11 approaches · 7 activities</p><h3>What does each approach help a researcher do?</h3><p class="nfm-intro">Read across a row to see its emphasis. Select any symbol to open the supporting reason and source below the table; select a column title for its definition.</p><div class="nfm-legend"><span><strong>✓</strong> Demonstrated</span><span><strong>△</strong> Partial or different level</span><span><strong>—</strong> Not documented here</span></div><div class="nfm-scroll" tabindex="0" aria-label="Comparison table; scroll horizontally on a narrow screen"><table><thead><tr><th scope="col">Approach</th>'
for c in matrix['columns']:result+='<th scope="col"><a href="#nfm-definition-'+esc(c['id'])+'">'+esc(c['label'])+'</a></th>'
result+='</tr></thead><tbody>'
def matrix_source(u):return 'EVIDENCE_INDEX.html#skill-tests' if u.startswith('../blog_v10_') else u
for r in matrix['rows']:
 result+='<tr'+(' class="nfm-this-study"' if r['id']=='this-study' else '')+'><th scope="row"><a href="'+esc(matrix_source(r['url']))+'"'+(' target="_blank" rel="noopener"' if r['url'].startswith('http') else '')+'>'+esc(r['name'])+'</a><small>'+esc(r['kind'])+'</small></th>'
 for c in matrix['columns']:
  cell=r['cells'][c['id']];key='nfm-source-'+r['id']+'-'+c['id'];label=r['name']+' · '+c['label']+' · '+meanings[cell['status']]
  result+='<td><a class="nfm-symbol '+cell['status']+'" href="#'+esc(key)+'" aria-label="'+esc(label)+'">'+symbols[cell['status']]+'</a></td>'
 result+='</tr>'
result+='</tbody></table></div><p class="nfm-note">The symbols compare documented activities, not success rates. “—” marks an unreported activity within the consulted material, not an inability. Interpretability focus is a domain choice. No total score is assigned.</p>'
for c in matrix['columns']:
 result+='<section class="nfm-source" id="nfm-definition-'+esc(c['id'])+'"><p class="nfm-status">Column definition</p><h4>'+esc(c['label'])+'</h4><p>'+esc(c['definition'])+'</p></section>'
for r in matrix['rows']:
 for c in matrix['columns']:
  cell=r['cells'][c['id']];key='nfm-source-'+r['id']+'-'+c['id'];src=matrix_source(cell['source'])
  result+='<section class="nfm-source" id="'+esc(key)+'"><p class="nfm-status">'+symbols[cell['status']]+' '+esc(meanings[cell['status']])+'</p><h4>'+esc(r['name'])+' · '+esc(c['label'])+'</h4><p>'+esc(cell['reason'])+'</p><p class="nfm-location">Source location: '+esc(cell.get('source_location','Consulted primary source'))+'</p><a href="'+esc(src)+'"'+(' target="_blank" rel="noopener"' if src.startswith('http') else '')+'>Read the source</a></section>'
result+='<details><summary>Read all column definitions</summary><div class="nfm-definitions">'+''.join('<p><strong>'+esc(c['label'])+'</strong>'+esc(c['definition'])+'</p>' for c in matrix['columns'])+'</div></details><details><summary>Sources for all 11 approaches</summary><ol class="nfm-ref-list">'+''.join('<li><a href="'+esc(matrix_source(r['url']))+'"'+(' target="_blank" rel="noopener"' if r['url'].startswith('http') else '')+'>'+esc(r['name'])+'</a> · '+esc(r['kind'])+'</li>' for r in matrix['rows'])+'</ol></details><p class="nfm-note">Execution-evidence checking is distinct from evaluation independence (I). The former checks what ran; the latter asks whether evaluation objects influenced method selection.</p></section>'
(OUT/'matrix.html').write_text(result)
for path in [OUT/'figure-2.html',OUT/'matrix.html']:
 s=path.read_text()
 assert not re.search(r'<(?:script|iframe|svg)\b',s,re.I)
 ids=re.findall(r'\bid="([^"]+)"',s)
 assert len(ids)==len(set(ids)),[v for v,n in Counter(ids).items() if n>1]
 targets=re.findall(r'href="#([^"]+)"',s)
 assert set(targets)<=set(ids)
assert len(re.findall(r'id="nf2-review-[^"]+"',body))==122
assert len(re.findall(r'id="nfm-source-[^"]+"',result))==77
print(json.dumps({'status':'passed','review_records':len(reviews),'papers':len(papers),'discussion_records':len(data['discussion']),'exact_source_anchors':anchors,'matrix_rows':len(matrix['rows']),'matrix_columns':len(matrix['columns']),'matrix_source_cards':77,'scripts':0,'iframes':0,'old_svg':0,'all_fragment_targets_present':True,'files':{p.name:p.stat().st_size for p in [OUT/'figure-2.html',OUT/'matrix.html']}},ensure_ascii=False))
