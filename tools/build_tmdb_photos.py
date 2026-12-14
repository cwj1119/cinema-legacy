"""Resolve game cards to TMDB people using names and film credits.
Only actual CDN images with a successful decode are published. No secrets in output."""
import concurrent.futures as cf
import io,json,os,re,sys,time,unicodedata,urllib.parse,urllib.request,urllib.error
from pathlib import Path
from PIL import Image
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'tmdb-photos.json'
DB=json.loads(re.search(r'<script[^>]*id="data"[^>]*>(.*?)</script>',(ROOT/'index.html').read_text(),re.S).group(1))
ACTIVE=DB['cards']+DB['directors']
ALL=ACTIVE+DB.get('retiredCards',[])
TOKEN=os.environ.get('TMDB_READ_TOKEN','').strip()
if not TOKEN:sys.exit('TMDB_READ_TOKEN is missing or empty.')
BASE='https://api.themoviedb.org/3'
UA='CinemaLegacy/1.0 (+https://github.com/cwj1119/cinema-legacy)'
def get(path,**params):
    url=BASE+path+('?' + urllib.parse.urlencode(params) if params else '')
    for i in range(4):
        try:
            with urllib.request.urlopen(urllib.request.Request(url,headers={'Authorization':'Bearer '+TOKEN,'Accept':'application/json','User-Agent':UA}),timeout=20) as r:return json.load(r)
        except urllib.error.HTTPError as e:
            if e.code in (401,403):raise RuntimeError('TMDB authentication failed: HTTP '+str(e.code)) from None
            if e.code==404:return {}
            if e.code!=429 and e.code<500:raise RuntimeError('TMDB request failed: HTTP '+str(e.code)) from None
            time.sleep(min(15,int(e.headers.get('Retry-After','2'))) if e.code==429 and e.headers.get('Retry-After','2').isdigit() else 2**i)
        except (OSError,ValueError):time.sleep(2**i)
    return {}
config=get('/configuration')
if not config.get('images',{}).get('secure_base_url'):sys.exit('TMDB configuration unavailable; no catalogue published.')
print('TMDB AUTHENTICATION PASS',flush=True)
CDN=config['images']['secure_base_url']
SIZE='h632' if 'h632' in config['images'].get('profile_sizes',[]) else 'original'
def norm(x):
    return re.sub(r'[^a-z0-9]+','',unicodedata.normalize('NFKD',str(x or '')).encode('ascii','ignore').decode().lower())
ALIASES={'Tony Leung':['Tony Leung Chiu-wai'],'Samuel L Jackson':['Samuel L. Jackson'],'Michael B Jordan':['Michael B. Jordan'],'Timothee Chalamet':['Timothée Chalamet'],'Penelope Cruz':['Penélope Cruz'],'Renee Zellweger':['Renée Zellweger'],'Stellan Skarsgard':['Stellan Skarsgård'],'Peter O’Toole':["Peter O'Toole"],'Lakeith Stanfield':['LaKeith Stanfield'],'Zoe Saldana':['Zoe Saldaña'],'Coen Brothers':['Joel Coen','Ethan Coen'],'Bong Joon-ho':['Bong Joon Ho'],'Park Chan-wook':['Park Chan Wook'],'Youn Yuh-jung':['Youn Yuh Jung'],'Lee Byung-hun':['Lee Byung Hun'],'Choi Min-sik':['Choi Min Sik'],'Song Kang-ho':['Song Kang Ho']}
def film_match(c,a):
    if norm(a.get('film')) not in {norm(c.get('title')),norm(c.get('original_title'))} or not a.get('film'):return False
    yr=str(a.get('filmYear') or '')
    return not yr or not c.get('release_date') or str(c['release_date'])[:4]==yr
def verify(path):
    if not isinstance(path,str) or not re.fullmatch(r'/[A-Za-z0-9_.-]+\.(jpg|jpeg|png|webp)',path,re.I):return None
    for size in dict.fromkeys([SIZE,'w185','original']):
        url=CDN+size+path
        try:
            with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':UA,'Accept':'image/*'}),timeout=12) as r:
                data=r.read(12_000_001)
            if len(data)>12_000_000:continue
            with Image.open(io.BytesIO(data)) as im:
                im.load()
                if min(im.size)<60:continue
                return url,im.width,im.height
        except Exception:continue
    return None
groups={}
for a in ALL:groups.setdefault(a['name'],[]).append(a)
def resolve(item):
    name,cards=item
    names=[name]+ALIASES.get(name,[])
    # A two-director team is not equivalent to a portrait of one member.
    if name=='Coen Brothers':return name,None,'team_requires_group_photo'
    allowed={norm(n) for n in names}
    candidates={}
    for q in names:
        for p in get('/search/person',query=q,include_adult='false',language='en-US').get('results',[]):
            if norm(p.get('name')) in allowed or norm(p.get('original_name')) in allowed:
                candidates[p['id']]=p
        if candidates:break
    if not candidates:return name,None,'no_exact_name'
    ranked=[]
    for p in list(candidates.values())[:6]:
        if len(candidates)==1:
            score=sum(film_match(c,a) for c in p.get('known_for',[]) for a in cards)
        else:
            credits=get('/person/'+str(p['id'])+'/movie_credits')
            score=sum(any(film_match(c,a) for c in credits.get('crew' if a['id'].startswith('D:') else 'cast',[])) for a in cards)
        ranked.append((score,p))
    ranked.sort(key=lambda t:t[0],reverse=True)
    score,p=ranked[0]
    if len(ranked)>1 and (score==0 or score==ranked[1][0]):return name,None,'ambiguous_name'
    if score==0:
        credits=get('/person/'+str(p['id'])+'/movie_credits')
        score=sum(any(film_match(c,a) for c in credits.get('crew' if a['id'].startswith('D:') else 'cast',[])) for a in cards)
    if score==0:return name,None,'no_matching_film_credit'
    paths=[p.get('profile_path')]
    verified=verify(paths[0])
    if not verified:
        images=get('/person/'+str(p['id'])+'/images').get('profiles',[])
        paths.extend(i.get('file_path') for i in images[:8])
        for path in dict.fromkeys(paths[1:]):
            if verified:=verify(path):break
    if not verified:return name,None,'no_decodable_profile'
    url,w,h=verified
    return name,dict(url=url,source='https://www.themoviedb.org/person/'+str(p['id']),artist='TMDB',license='TMDB · 인물 프로필',kind='profile',personId=p['id'],matchedName=p.get('name'),matchingCredits=score,width=w,height=h),None
old=json.loads(OUT.read_text()) if OUT.exists() else {}
profiles={n:p for n,p in old.get('profiles',{}).items() if n in groups and p.get('matchingCredits',0)>0 and p.get('personId') and p.get('url','').startswith(CDN)}
failures={}
def write():
    def coverage(cards):
        n=sum(a['name'] in profiles for a in cards)
        return {'cards':len(cards),'profiles':n,'missing':len(cards)-n}
    result=dict(schemaVersion=1,provider='TMDB',profiles=profiles,coverage={'people':len(groups),'matchedPeople':len(profiles),'actors':coverage(DB['cards']),'directors':coverage(DB['directors']),'retired':coverage(DB.get('retiredCards',[]))},unmatched=failures)
    OUT.write_text(json.dumps(result,ensure_ascii=False,separators=(',',':')))
    print('TMDB COVERAGE',json.dumps(result['coverage']),flush=True)
# Prioritize people in the reported screenshot and active roster.
order=['Frances McDormand','Daniel Kaluuya','Will Smith','Benedict Cumberbatch']
pending=sorted(((n,a) for n,a in groups.items() if n not in profiles),key=lambda kv:(order.index(kv[0]) if kv[0] in order else 4,not any(a in ACTIVE for a in kv[1]),kv[0]))
with cf.ThreadPoolExecutor(max_workers=8) as pool:
    futures={pool.submit(resolve,item):item[0] for item in pending}
    for i,f in enumerate(cf.as_completed(futures),1):
        n=futures[f]
        try:
            name,p,reason=f.result()
            if p:profiles[name]=p
            else:failures[name]=reason
        except RuntimeError:raise
        except Exception as e:failures[n]=type(e).__name__
        if i%50==0:write()
write()
