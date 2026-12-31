"""Generate versioned fictional ratings from eligible, credited film/role evidence.
No external credits guessed; uncertain or missing genre evidence remains unproven.
"""
import json,re,collections,math,unicodedata
from pathlib import Path
R=Path(__file__).resolve().parent.parent
db=json.loads(re.search(r'<script id="data"[^>]*>(.*?)</script>',(R/'index.html').read_text(),re.S)[1])
annual=json.loads((R/'all-card-photos.json').read_text()).get('annual',{})
cards=db['cards']; G=db['genreSystem']['genres']; ix={g:i for i,g in enumerate(G)}
def norm(t):return re.sub(r'[^\w]','',str(t).casefold())
def identity(name):return "".join(c for c in unicodedata.normalize("NFKD",name).lower() if c.isalnum())
def person(c):return identity(c["id"].split(":",1)[1])
def tag(g):return {'모험':'어드벤처','호러':'공포'}.get(g,g)
def dump(x):return json.dumps(x,ensure_ascii=False,separators=(',',':'))
def year(c):return c['year'] if isinstance(c['year'],int) else c['filmYear']
def clip(x,a,b):return max(a,min(b,round(x)))

# The approved audit is the source of truth. Do not regenerate it from the old
# narrow credit snapshot or infer new ratings for missing film evidence.
approved=R/'tools/actor-genre-reaudit-07.json'
if approved.exists():
    payload=json.loads(approved.read_text())
    pool,data=payload['credits'],payload['data']
    assert set(data)=={c['id'] for c in cards}
    assert len(data)==1865 and len(G)==17 and pool[0] is None
    for c in cards:
        scores,proofs,cutoff=data[c['id']]
        assert len(scores)==len(proofs)==17 and cutoff==year(c)
        assert all(type(v) is int and 25<=v<=99 for v in scores)
        assert all(type(i) is int and 0<=i<len(pool) and (not i or pool[i][0]<=cutoff) for i in proofs)
    out='/* Actor genre V2: approved 2026-12-31 re-audit. Missing evidence retains previous score. */\nconst AGV2_CREDITS='+dump(pool)+';\nconst AGV2_DATA=Object.freeze('+dump(data)+');\n'
    (R/'actor-genre-v2.js').write_text(out)
    print('Approved audit',len(data),'cards',sum(len(x[0]) for x in data.values()),'ratings')
    raise SystemExit(0)

extra=json.loads((R/'tools/actor-genre-films-v2.json').read_text())
films=collections.defaultdict(set)
for g,titles in extra.items():
    for t in titles:films[norm(t)].add(g)
# Equivalent credits within one release year; avoid title collisions/remakes.
byfilm=collections.defaultdict(collections.Counter)
for c in cards:
    for g in c['genres']:
        if tag(g) in ix:byfilm[(norm(c['film']),c['filmYear'])][tag(g)]+=1
perf={}
for l in (R/'actor-performance-data.js').read_text().splitlines():
    if l.startswith('["'):
        k,v=json.loads(l.rstrip(','));perf[k]=v
# Interpretative skill affinity only strengthens evidence of a genre already credited.
styles={'M':{'드라마','전기','시대극·역사'},'I':{'드라마','로맨스','스릴러','공포'},'Q':{'드라마','로맨스','미스터리','스릴러'},'D':{'드라마','범죄','전기','시대극·역사'},'B':{'코미디','액션','판타지','스포츠','뮤지컬'},'A':{'액션','어드벤처','SF','전쟁','서부극','스포츠'},'U':{'코미디','로맨스'},'R':{'전기','시대극·역사','드라마','공포','판타지'},'L':{'드라마','로맨스','코미디'},'P':{'범죄','스릴러','액션','서부극'},'E':{'드라마','코미디','로맨스'},'S':{'범죄','드라마','코미디'}}
# Dated editorial anchors already agreed or intentionally reviewed. Title proves cutoff.
anchors={
'Jim Carrey':[(1994,'The Mask',{'코미디':98,'판타지':92}),(1996,'The Cable Guy',{'스릴러':86}),(1998,'The Truman Show',{'드라마':97,'SF':90}),(1999,'Man on the Moon',{'전기':94}),(2003,'Bruce Almighty',{'판타지':95,'로맨스':84}),(2004,'Eternal Sunshine of the Spotless Mind',{'로맨스':97,'드라마':98,'SF':94})],
'Arnold Schwarzenegger':[(1984,'The Terminator',{'액션':99,'SF':96}),(1987,'Predator',{'어드벤처':91}),(1988,'Twins',{'코미디':78})],
'Robin Williams':[(1987,'Good Morning, Vietnam',{'코미디':98}),(1989,'Dead Poets Society',{'드라마':95}),(1997,'Good Will Hunting',{'드라마':98}),(2002,'One Hour Photo',{'스릴러':93})],
'Adam Sandler':[(1995,'Billy Madison',{'코미디':94}),(1998,'The Wedding Singer',{'코미디':97,'로맨스':84}),(2002,'Punch-Drunk Love',{'드라마':93,'로맨스':94}),(2019,'Uncut Gems',{'범죄':94,'스릴러':95,'드라마':95})],
'Tom Hanks':[(1988,'Big',{'코미디':95,'판타지':88}),(1993,'Sleepless in Seattle',{'로맨스':90}),(1994,'Forrest Gump',{'드라마':99}),(1998,'Saving Private Ryan',{'전쟁':96})],
'Bruce Willis':[(1988,'Die Hard',{'액션':98}),(1997,'The Fifth Element',{'SF':92}),(1999,'The Sixth Sense',{'드라마':94,'미스터리':94,'스릴러':94})],
'Heath Ledger':[(1999,'10 Things I Hate About You',{'로맨스':88,'코미디':84}),(2005,'Brokeback Mountain',{'로맨스':97,'드라마':98}),(2008,'The Dark Knight',{'범죄':98,'스릴러':98,'액션':95})],
'Matthew McConaughey':[(2003,'How to Lose a Guy in 10 Days',{'로맨스':91,'코미디':90}),(2013,'Dallas Buyers Club',{'드라마':98,'전기':97}),(2014,'Interstellar',{'SF':94})],
'Jackie Chan':[(1985,'Police Story',{'액션':99,'코미디':96,'어드벤처':94}),(2009,'Shinjuku Incident',{'드라마':86,'범죄':88})],
'Song Kang-ho':[(2000,'Joint Security Area',{'드라마':94}),(2003,'Memories of Murder',{'범죄':96,'스릴러':96,'드라마':97}),(2009,'Thirst',{'공포':91}),(2019,'Parasite',{'드라마':99,'스릴러':98,'코미디':94})],
'Daniel Day-Lewis':[(1989,'My Left Foot',{'전기':97,'드라마':98}),(1992,'The Last of the Mohicans',{'어드벤처':94,'로맨스':92,'전쟁':92}),(2007,'There Will Be Blood',{'드라마':99}),(2012,'Lincoln',{'시대극·역사':98,'전기':99})],
'Kate Winslet':[(1995,'Sense and Sensibility',{'로맨스':90,'시대극·역사':88}),(1997,'Titanic',{'로맨스':96}),(2004,'Eternal Sunshine of the Spotless Mind',{'로맨스':98,'SF':94})],
'Meryl Streep':[(1979,'Kramer vs. Kramer',{'드라마':97}),(1982,"Sophie's Choice",{'드라마':99,'시대극·역사':94}),(1995,'The Bridges of Madison County',{'로맨스':97}),(2006,'The Devil Wears Prada',{'코미디':94}),(2008,'Mamma Mia!',{'뮤지컬':92})],
'Robert De Niro':[(1974,'The Godfather Part II',{'범죄':98}),(1976,'Taxi Driver',{'드라마':98,'스릴러':95}),(1980,'Raging Bull',{'스포츠':98,'전기':98}),(1988,'Midnight Run',{'코미디':91,'액션':89})],
'Al Pacino':[(1972,'The Godfather',{'범죄':98,'드라마':97}),(1975,'Dog Day Afternoon',{'범죄':99,'스릴러':97}),(1992,'Scent of a Woman',{'드라마':99})],
'Tom Cruise':[(1986,'Top Gun',{'액션':91}),(1988,'Rain Man',{'드라마':92}),(1989,'Born on the Fourth of July',{'전기':94,'전쟁':92}),(1996,'Jerry Maguire',{'로맨스':94,'코미디':90}),(1996,'Mission: Impossible',{'액션':96,'스릴러':92}),(2018,'Mission: Impossible – Fallout',{'액션':99})],
'Julia Roberts':[(1990,'Pretty Woman',{'로맨스':96,'코미디':92}),(2000,'Erin Brockovich',{'드라마':97,'전기':95})],
'Harrison Ford':[(1977,'Star Wars',{'SF':96,'어드벤처':94}),(1981,'Raiders of the Lost Ark',{'어드벤처':99,'액션':97}),(1985,'Witness',{'스릴러':93,'로맨스':87})],
'Anthony Hopkins':[(1991,'The Silence of the Lambs',{'스릴러':99,'범죄':97,'공포':96}),(1993,'The Remains of the Day',{'드라마':98,'로맨스':94})],
'Leonardo DiCaprio':[(1993,"What's Eating Gilbert Grape",{'드라마':93}),(1997,'Titanic',{'로맨스':95}),(2002,'Catch Me If You Can',{'범죄':92,'코미디':88}),(2006,'The Departed',{'범죄':96,'스릴러':95}),(2010,'Inception',{'SF':95}),(2013,'The Wolf of Wall Street',{'코미디':96,'전기':96}),(2015,'The Revenant',{'어드벤처':94,'서부극':94})],
}
# Use card identity and exact role, not the actor's present-day fame.
credits=collections.defaultdict(list)
for c in cards:
    y=c['filmYear']; cutoff=year(c)
    if y>cutoff:continue
    film=c['film']; direct=[tag(g) for g in c['genres'] if tag(g) in ix]
    verified=set(direct)|set(byfilm[(norm(film),y)])|films[norm(film)]
    p=perf.get(c['id']);sty=p[1] if p and norm(p[0])==norm(film) else None
    # Secondary genres are not necessarily central to this particular role.
    for g in verified:
        st=c['stats']; role=bool(c.get('roleName')); specialized=g in styles.get(sty,set())
        skill=.64*st[0]+.24*st[3]+.12*(st[4] if g in {'액션','스포츠','어드벤처','전쟁','서부극'} else st[2])
        primary=bool(direct and direct[0]==g and (g!='드라마' or len(direct)>1))
        score=68+.25*(skill-50)+(5 if primary else 2)+(3 if specialized else 0)+(1 if role else 0)
        if c['cls'] in {'ICONIC','TRANSFORMATION','CLASSIC LEGEND','MODERN LEGEND'}:score+=2
        if c.get('awardYear',9999)<=cutoff and c.get('awardName'):score+=2
        if y>=2026:score=min(score,89)
        credits[person(c)].append((y,film,g,clip(score,68,96),('2026 잠정 대표작' if y>=2026 else '대표작') if g in direct else ('2026 잠정 장르 보완' if y>=2026 else '작품 장르 보완')))
    for f in [*c.get('yearFilms',[]),*annual.get(c['id'],[])]:
        fy=f.get('filmYear',f.get('year',y))
        if not isinstance(fy,int) or fy>cutoff:continue
        title=f.get('title','')
        for g in set(byfilm[(norm(title),fy)])|films[norm(title)]:
            credits[person(c)].append((fy,title,g,clip(72+.13*(c['stats'][0]-60)+(1 if f.get('character') else 0),69,84),'동년 출연작'))
for name,rows in anchors.items():
    for y,t,gs in rows:
        for g,v in gs.items():credits[identity(name)].append((y,t,g,v,'연도별 성취'))
pool=[None]; poolids={}; data={}
for c in cards:
    cutoff=year(c); st=c['stats']; scores=[]; proofs=[]
    for g in G:
        # Transferable skill is an estimate, not filmography evidence.
        physical=g in {'액션','스포츠','어드벤처','전쟁','서부극'}
        expressive=g in {'드라마','전기','시대극·역사','로맨스','스릴러','미스터리','공포'}
        base=37+.20*st[3]+.14*(st[4] if physical else st[0] if expressive else st[2])
        if g=='뮤지컬':base-=12
        if g in {'스포츠','서부극','전쟁','전기','시대극·역사'}:base-=4
        v=clip(base,25,69); proof=0
        eligible=[e for e in credits[person(c)] if e[0]<=cutoff and e[2]==g]
        if eligible:
            best=max(eligible,key=lambda e:(e[3],e[4]=='연도별 성취',e[0]))
            # Distinct credited films modestly reward repeated achievement, never generic high OVR.
            distinct=len({(e[0],norm(e[1])) for e in eligible if e[3]>=78})
            v=max(v,min(96,best[3]+min(3,max(0,distinct-1))))
            manual=[e for e in eligible if e[4]=='연도별 성취']
            if manual:
                m=max(manual,key=lambda e:(e[0],e[3]))
                if m[3]>=v or person(c) in {identity('Jim Carrey'),identity('Arnold Schwarzenegger')}:
                    best=m;v=m[3]
            entry=(best[0],best[1],best[4])
            if entry not in poolids:poolids[entry]=len(pool);pool.append(entry)
            proof=poolids[entry]
        scores.append(v);proofs.append(proof)
    data[c['id']]=[scores,proofs,cutoff]
assert len(data)==1865 and sum(len(x[0]) for x in data.values())==31705
out='/* Actor genre V2: fictional, dated credit-derived ratings. Generated by tools/build-actor-genre-v2.py. */\nconst AGV2_CREDITS='+dump(pool)+';\nconst AGV2_DATA=Object.freeze('+dump(data)+');\n'
(R/'actor-genre-v2.js').write_text(out)
print('cards',len(data),'scores',sum(len(x[0]) for x in data.values()),'proofs',sum(bool(p) for x in data.values() for p in x[1]),'credits',len(pool)-1)
print('distribution',collections.Counter('95+' if v>=95 else '85–94' if v>=85 else '70–84' if v>=70 else '<70' for x in data.values() for v in x[0]))
