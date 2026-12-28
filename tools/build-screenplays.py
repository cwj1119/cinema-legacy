"""Generate the review/runtime catalog from hand-authored original screenplay records."""
from pathlib import Path
import json
root=Path(__file__).resolve().parent.parent
rows=[]
for line in (root/'tools/screenplay-source.tsv').read_text().splitlines():
    g,title,typ,nums,roles,scenes=line.split('|')
    v=list(map(int,nums.split(',')))
    r=[{'name':n,'type':t} for n,t in (s.split(':') for s in roles.split(','))]
    sc=[{'name':n,'modes':list(map(int,m)),'slots':list(map(int,p))} for n,m,p in (s.split(':') for s in scenes.split(','))]
    assert len(r)==10 and len(sc)==5 and len(v)==5 and sum(v)==380 and all(55<=x<=92 for x in v)
    assert all(x['type'] in 'IPARE' for x in r)
    assert all(len(set(x['slots']))==len(x['slots']) and len(x['slots'])>=3 and len(set(x['modes']))==2 for x in sc)
    assert set(i for x in sc for i in x['slots'])==set(range(10))
    rows.append({'id':f'SP{len(rows)+1:02}','genre':g,'title':title,'type':typ,'values':v,'roles':r,'scenes':sc})
assert len(rows)==51 and len(set(x['title'] for x in rows))==51
assert all(sum(x['genre']==g for x in rows)==3 for g in set(x['genre'] for x in rows))
(root/'screenplays-data.js').write_text('/* Original fictional screenplays; canonical editorial source: tools/screenplay-source.tsv. */\nconst SCREENPLAYS_V1 = '+json.dumps(rows,ensure_ascii=False,separators=(',',':'))+';\n')
