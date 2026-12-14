"""Build source-attributed same-origin images for active and retired cards.

Three distinct categories: previously curated role still, TMDB person+movie tagged
candidate (not visually certified), and real person profile. Never mark a generic
film backdrop or poster as a character image. No secret is written to disk.
"""
import concurrent.futures as cf, hashlib, html, io, json, os, re, time, unicodedata
import urllib.parse, urllib.request, urllib.error
from pathlib import Path
from PIL import Image, ImageOps, ImageDraw

ROOT=Path(__file__).resolve().parents[1]
DB=json.loads(re.search(r'<script[^>]*id="data"[^>]*>(.*?)</script>',(ROOT/'index.html').read_text(),re.S).group(1))
ACTIVE=DB['cards']+DB['directors']
ALL=ACTIVE+DB.get('retiredCards',[])
OUT=ROOT/'all-card-photos.json'
ASSETS=ROOT/'assets'/'photos'
ASSETS.mkdir(parents=True,exist_ok=True)
TOKEN=os.environ.get('TMDB_READ_TOKEN','').strip()
if not re.fullmatch(r'[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+',TOKEN):raise SystemExit('Missing or invalid TMDB token')
UA='CinemaLegacy/1.0 (+https://github.com/cwj1119/cinema-legacy)'
def read(name,default):
    p=ROOT/name
    return json.loads(p.read_text()) if p.exists() else default
TMDB=read('tmdb-photos.json',{'profiles':{}})
CACHE=read('cached-photos.json',{'profiles':{},'roles':{}})
CAT=read('image-catalogue.json',{'profiles':{},'roles':{}})
EXT=read('external-stills.json',{'roles':{}})
API=read('api/images.json',{'roles':{}})
OLD=read('all-card-photos.json',{'roles':{},'profiles':{},'tagged':{},'annual':{}})
def api(path,**params):
    u='https://api.themoviedb.org/3'+path+('?' + urllib.parse.urlencode(params) if params else '')
    for i in range(4):
        try:
            req=urllib.request.Request(u,headers={'Authorization':'Bearer '+TOKEN,'Accept':'application/json','User-Agent':UA})
            with urllib.request.urlopen(req,timeout=18) as r:return json.load(r)
        except urllib.error.HTTPError as e:
            if e.code in (401,403):raise RuntimeError('TMDB authentication rejected: '+str(e.code)) from None
            if e.code in (400,404,410,422):return {}
            if e.code!=429 and e.code<500:return {}
            time.sleep(min(12,2**i))
        except (OSError,ValueError):time.sleep(min(8,2**i))
    return {}
cfg=api('/configuration')
CDN=cfg.get('images',{}).get('secure_base_url')
assert CDN and CDN.startswith('https://image.tmdb.org/'),'TMDB configuration failed'
print('TMDB AUTH PASS',flush=True)
probe=api('/person/6193/tagged_images',page=1)
print('TMDB tagged endpoint probe:',len(probe.get('results',[])),'results, pages',probe.get('total_pages',0),flush=True)
def norm(s):
    return re.sub(r'[\W_]+','', ''.join(c for c in unicodedata.normalize('NFKD',str(s or '')).casefold() if not unicodedata.combining(c)))
ALIASES={'Tony Leung':['Tony Leung Chiu-wai'],'Samuel L Jackson':['Samuel L. Jackson'],'Michael B Jordan':['Michael B. Jordan'],'Timothee Chalamet':['Timothée Chalamet'],'Penelope Cruz':['Penélope Cruz'],'Renee Zellweger':['Renée Zellweger'],'Stellan Skarsgard':['Stellan Skarsgård'],'Peter O’Toole':["Peter O'Toole"],'Lakeith Stanfield':['LaKeith Stanfield'],'Zoe Saldana':['Zoe Saldaña'],'Bong Joon-ho':['Bong Joon Ho'],'Park Chan-wook':['Park Chan Wook'],'Youn Yuh-jung':['Youn Yuh Jung'],'Lee Byung-hun':['Lee Byung Hun'],'Choi Min-sik':['Choi Min Sik'],'Song Kang-ho':['Song Kang Ho'],'Jun Ji-hyun':['Jun Ji Hyun','Gianna Jun','Jun Ji-hyun'],'Sol Kyung-gu':['Sul Kyung-gu','Sul Kyoung-gu','Sol Kyung Gu'],'Alejandro González Iñárritu':['Alejandro G. Iñárritu'],'Salma Hayek':['Salma Hayek Pinault'],'Leslie Cheung':['Leslie Cheung Kwok-wing']}
def titles_match(media,a):
    t=norm(a.get('film'))
    if not t or t not in {norm(media.get('title')),norm(media.get('original_title'))}:return False
    yr=str(a.get('filmYear') or '')
    release=str(media.get('release_date') or '')[:4]
    return not yr or not release or yr==release
def valid_local(p):
    if not p or not re.fullmatch(r'\./assets/photos/[a-f0-9]{24}\.jpg',p.get('url','')):return False
    f=ROOT/p['url'][2:]
    try:
        with Image.open(f) as im:im.verify()
        return f.stat().st_size>300
    except Exception:return False
def store(p):
    if valid_local(p):return p
    if not p:return None
    u=p.get('url','')
    if not u.startswith('https://'):return None
    # Deterministic URL-based filename avoids duplicate writes for repeat credits.
    key=hashlib.sha256(u.encode()).hexdigest()[:24]+'.jpg'
    file=ASSETS/key
    out={**p,'originalUrl':u,'url':'./assets/photos/'+key}
    if valid_local(out):return out
    for agent,ref in [(UA,p.get('source','')),('Mozilla/5.0',p.get('source','')),('Mozilla/5.0','')]:
        try:
            headers={'User-Agent':agent,'Accept':'image/*'}
            if ref:headers['Referer']=ref
            with urllib.request.urlopen(urllib.request.Request(u,headers=headers),timeout=12) as r:b=r.read(16_000_001)
            if len(b)>16_000_000:continue
            with Image.open(io.BytesIO(b)) as im:
                im.load()
                if min(im.size)<100:continue
                im.thumbnail((1000,1000))
                buf=io.BytesIO()
                im.convert('RGB').save(buf,'JPEG',quality=82,optimize=True)
                jpg=buf.getvalue()
            # Atomic write, including parallel duplicate source requests.
            temp=file.with_name(file.name+'.'+str(os.getpid())+'.'+str(__import__('threading').get_ident())+'.tmp')
            temp.write_bytes(jpg);temp.replace(file)
            return out
        except Exception:continue
    return None
def image_path(path,size='w780'):
    return CDN+size+path if isinstance(path,str) and re.fullmatch(r'/[a-zA-Z0-9_.-]+\.(jpg|jpeg|png|webp)',path,re.I) else ''
def exact_role(a):
    candidates=[a.get('roleImage'),OLD['roles'].get(a['id']),CACHE['roles'].get(a['id']),*(a.get('roleAlternates') or []),EXT['roles'].get(a['id']),API['roles'].get(a['id']),CAT['roles'].get(a['id'])]
    for p in candidates:
        if not p or p.get('kind')!='role' or p.get('film')!=a.get('film') or (p.get('filmYear') and p['filmYear']!=a.get('filmYear')):continue
        if v:=store(p):return a['id'],{**v,'filmYear':a.get('filmYear')}
    return a['id'],None
groups={}
for a in ALL:groups.setdefault(a['name'],[]).append(a)
active_ids={a['id'] for a in ACTIVE}
roles={}
profiles={}
tagged={}
annual={}
unmatched={}
def progress():
    def count(cards):
        return dict(cards=len(cards),curated=sum(a['id'] in roles for a in cards),tagged=sum(a['id'] not in roles and a['id'] in tagged for a in cards),profileOnly=sum(a['id'] not in roles and a['id'] not in tagged and a['name'] in profiles for a in cards),missing=sum(a['id'] not in roles and a['id'] not in tagged and a['name'] not in profiles for a in cards))
    c={'actors':count(DB['cards']),'directors':count(DB['directors']),'retired':count(DB.get('retiredCards',[])),'people':len(groups),'localProfiles':len(profiles)}
    OUT.write_text(json.dumps(dict(schemaVersion=1,provider='TMDB and attributed curated stills',roles=roles,tagged=tagged,profiles=profiles,annual=annual,coverage=c,unmatched=unmatched),ensure_ascii=False,separators=(',',':')))
    print('COVERAGE',json.dumps(c),flush=True)
def person(name,cards):
    existing=TMDB['profiles'].get(name,{})
    if existing.get('personId'):return existing['personId'],existing
    allowed={norm(x) for x in [name]+ALIASES.get(name,[])}
    if name=='Coen Brothers':return None,{}
    # Try exact person search, validate at least one film against the roster.
    hits={}
    for q in [name]+ALIASES.get(name,[]):
        for p in api('/search/person',query=q,include_adult='false',language='en-US').get('results',[]):
            if norm(p.get('name')) in allowed or norm(p.get('original_name')) in allowed:hits[p['id']]=p
    ranked=[]
    for id,p in list(hits.items())[:8]:
        credits=api('/person/'+str(id)+'/movie_credits')
        n=sum(any(titles_match(c,a) for c in credits.get('crew' if a['id'].startswith('D:') else 'cast',[])) for a in cards)
        if n:ranked.append((n,id,p))
    ranked.sort(key=lambda x:x[0],reverse=True)
    if ranked and (len(ranked)==1 or ranked[0][0]>ranked[1][0]):
        _,id,p=ranked[0];return id,p
    # Match exact film title and release year, then check actual cast/crew.
    matched={}
    for a in cards[:4]:
        if not a.get('film'):continue
        q={'query':a['film'],'include_adult':'false','language':'en-US'}
        if a.get('filmYear'):q['year']=a['filmYear']
        for movie in api('/search/movie',**q).get('results',[])[:6]:
            if not titles_match(movie,a):continue
            cs=api('/movie/'+str(movie['id'])+'/credits')
            for p in cs.get('crew' if a['id'].startswith('D:') else 'cast',[]):
                if norm(p.get('name')) in allowed or norm(p.get('original_name')) in allowed:matched[p['id']]=p
        if len(matched)==1:
            id,p=next(iter(matched.items()));return id,p
    return None,{}
def process(item):
    name,cards=item
    pid,p=person(name,cards)
    prof=None
    old=OLD['profiles'].get(name)
    for c in [old,TMDB['profiles'].get(name),p and {'url':image_path(p.get('profile_path'),'h632'),'source':'https://www.themoviedb.org/person/'+str(pid),'kind':'profile','artist':'TMDB','license':'TMDB · 인물 프로필','personId':pid},CACHE['profiles'].get(name),CAT['profiles'].get(name)]:
        if c and (prof:=store(c)):break
    if pid and not prof:
        for im in api('/person/'+str(pid)+'/images').get('profiles',[])[:5]:
            if prof:=store({'url':image_path(im.get('file_path'),'h632'),'source':'https://www.themoviedb.org/person/'+str(pid),'kind':'profile','artist':'TMDB','license':'TMDB · 인물 프로필','personId':pid}):break
    found={}
    yearly={}
    if not pid:return name,prof,found,yearly,'person_unresolved'
    credits=api('/person/'+str(pid)+'/movie_credits')
    cast=credits.get('cast',[])
    # Annual film credits are metadata, not separate cards; preserve curated lists.
    for a in cards:
        if not isinstance(a.get('year'),int) or a['id'].startswith('D:'):continue
        yr=str(a['year'])
        listfilms=[]
        seen={norm(a.get('film'))}
        for c in cast:
            title=c.get('title') or c.get('original_title')
            ch=c.get('character','')
            if str(c.get('release_date',''))[:4]!=yr or not title or norm(title) in seen or re.search(r'archive footage|uncredited',ch,re.I):continue
            seen.add(norm(title));listfilms.append({'title':title,'movieId':c.get('id'),'character':ch})
        if listfilms:yearly[a['id']]=listfilms
    todo=[a for a in cards if not a['id'].startswith('D:') and a['id'] not in roles and a.get('film')]
    for a in todo[:]:
        old=OLD['tagged'].get(a['id'])
        if old and old.get('film')==a.get('film') and old.get('personId')==pid and valid_local(old):
            found[a['id']]=old;todo.remove(a)
    if not todo or not probe.get('results'):return name,prof,found,yearly,None
    # Match by credit movie ID; never treat the film's generic backdrop as proof.
    movies={a['id']:{c['id'] for c in cast if titles_match(c,a)} for a in todo}
    bycard={a['id']:[] for a in todo}
    for page in range(1,21):
        j=api('/person/'+str(pid)+'/tagged_images',page=page)
        for im in j.get('results',[]):
            media=im.get('media') or {}
            if (im.get('media_type') or media.get('media_type') or 'movie')!='movie':continue
            if im.get('image_type') not in ('backdrop','still'):continue
            if im.get('iso_639_1'):continue
            for a in todo:
                if media.get('id') in movies[a['id']] or titles_match(media,a):
                    bycard[a['id']].append(im)
        if page>=min(20,j.get('total_pages',0)) or all(bycard.values()):break
    for a in todo:
        ims=sorted(bycard[a['id']],key=lambda im:(im.get('vote_count',0)>0,im.get('vote_average',0),im.get('width',0)),reverse=True)
        for im in ims[:5]:
            media=im['media']
            q={'url':image_path(im.get('file_path')),'source':'https://www.themoviedb.org/person/'+str(pid)+'/images','film':a['film'],'filmYear':a.get('filmYear'),'kind':'tagged','artist':'TMDB','license':'TMDB · 인물 및 작품 태그 일치 · 배역 육안 확인 전','personId':pid,'movieId':media.get('id'),'verification':'person_movie_tag'}
            if v:=store(q):found[a['id']]=v;break
    return name,prof,found,yearly,None
with cf.ThreadPoolExecutor(max_workers=10) as ex:
    for id,p in ex.map(exact_role,ALL):
        if p:roles[id]=p
print('Curated local role images',len(roles),flush=True)
progress()
order=sorted(groups.items(),key=lambda kv:(not any(a['id'] in active_ids for a in kv[1]),kv[0]))
with cf.ThreadPoolExecutor(max_workers=10) as ex:
    fs={ex.submit(process,i):i[0] for i in order}
    for i,f in enumerate(cf.as_completed(fs),1):
        name=fs[f]
        try:
            _,p,t,y,error=f.result()
            if p:profiles[name]=p
            tagged.update(t);annual.update(y)
            if error:unmatched[name]=error
        except RuntimeError:raise
        except Exception as e:unmatched[name]=type(e).__name__
        if i%50==0:progress()
progress()
# Report explicit gap per card, independently of image loading.
missing=[{'id':a['id'],'name':a['name'],'film':a.get('film'),'filmYear':a.get('filmYear'),'status':'tagged' if a['id'] in tagged else 'profile' if a['name'] in profiles else 'missing'} for a in DB['cards'] if a['id'] not in roles]
(ROOT/'card-photo-gaps.json').write_text(json.dumps(missing,ensure_ascii=False,indent=2))
