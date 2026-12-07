from pathlib import Path
import json,csv,re,importlib.util,collections,hashlib,difflib
ROOT=Path(__file__).resolve().parents[2]
OUT=ROOT/'outputs/paper500_deduplicated_2026-09-13'
L=Path('project/literature/expansion_2026-08-28')
spec=importlib.util.spec_from_file_location('oldselect',L/'select_new_446.py');oldselect=importlib.util.module_from_spec(spec);spec.loader.exec_module(oldselect)
d=json.loads((OUT/'identity_analysis.json').read_text());papers=d['papers']
spec=importlib.util.spec_from_file_location('an',Path(__file__).parent/'analyze.py')
# Do not import analyze.py because it runs its analysis at import time.
def norm(s):return re.sub(r'[^a-z0-9]','',s.lower())
pool=list(csv.DictReader((L/'merged_output_full/merged_candidate_universe.csv').open(encoding='utf-8-sig')))
keys={k for x in papers for k in x['keys']}|{'arxiv:2507.21509','arxiv:2601.01828'}
titles={norm(x['title']) for x in papers}|{norm('Emergent Introspective Awareness in Large Language Models')}
excluded=collections.Counter();eligible=[]
for r in pool:
    aid=r['arxiv_id'].split('v')[0]
    if 'arXiv' not in r['sources'] or not aid:excluded['not_arxiv']+=1;continue
    if 'arxiv:'+aid in keys or norm(r['title']) in titles:excluded['existing_identity_or_title']+=1;continue
    if not ('2025-02-21'<=r['publication_date'][:10]<='2026-08-21'):excluded['outside_original_window']+=1;continue
    if oldselect.looks_like_non_empirical_overview(r['title']):excluded['overview_or_survey']+=1;continue
    if oldselect.looks_like_non_llm_primary(r['title']):excluded['non_llm_primary']+=1;continue
    family=oldselect.primary_family(r['retrieval_families'])
    if family=='unclassified':excluded['unclassified']+=1;continue
    if int(r['triage_score'])<oldselect.MIN_SCORE[family]:excluded['below_threshold']+=1;continue
    if not oldselect.family_title_gate(family,r['title'],r['abstract']):excluded['failed_title_gate']+=1;continue
    t=norm(r['title'])
    if any(difflib.SequenceMatcher(None,t,o).ratio()>=.94 for o in titles if abs(len(t)-len(o))<=max(8,.12*len(o))):excluded['near_existing_title']+=1;continue
    r=dict(r);r['family']=family;r['family_zh']=oldselect.FAMILY_ZH[family]
    # Outcome-independent deterministic order, not random draws or scientific null tests.
    r['selection_sort_key']=hashlib.sha256(('paper500-dedup-20260913|'+aid).encode()).hexdigest()
    eligible.append(r)
eligible.sort(key=lambda r:r['selection_sort_key'])
seen=set();unique=[]
for r in eligible:
    aid=r['arxiv_id'].split('v')[0]
    if aid in seen:continue
    seen.add(aid);unique.append(r)
result={'pool_n':len(pool),'eligible_n':len(unique),'eligible_by_family':dict(collections.Counter(r['family'] for r in unique)),'exclusion_counts':dict(excluded),'rule':'Original eligibility gates and date window; exclude known stable identities and near-identical titles; deduplicate arXiv ID; ascending SHA256(paper500-dedup-20260913|base arXiv ID). No audit outcomes or code availability used.','ranked':unique}
(OUT/'replacement_selection.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
print(json.dumps({k:v for k,v in result.items() if k!='ranked'},ensure_ascii=False,indent=2))
print(json.dumps([{k:r[k] for k in ['title','arxiv_id','publication_date','family','triage_score','landing_page_url','abstract']} for r in unique[:5]],ensure_ascii=False,indent=2))
