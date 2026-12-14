"""Cache real, attributed Commons portraits and existing film photos.
Exact film photos and profile fallbacks are separately counted. No invented URLs."""
import concurrent.futures as cf
import hashlib, html, io, json, re, time, urllib.parse, urllib.request
from pathlib import Path
from PIL import Image

ROOT=Path(__file__).resolve().parents[1]
DB=json.loads(re.search(r'<script[^>]*id="data"[^>]*>(.*?)</script>',(ROOT/'index.html').read_text(),re.S).group(1))
ACTIVE=DB['cards']+DB['directors']
ALL=ACTIVE+DB.get('retiredCards',[])
PEOPLE=sorted({a['name'] for a in ALL})
CAT=json.loads((ROOT/'image-catalogue.json').read_text())
API=json.loads((ROOT/'api/images.json').read_text())
EXT=json.loads((ROOT/'external-stills.json').read_text()).get('roles',{})
OUT=ROOT/'assets'/'photos'
OUT.mkdir(parents=True,exist_ok=True)
INDEX=ROOT/'cached-photos.json'
OLD=json.loads(INDEX.read_text()) if INDEX.exists() else {'profiles':{},'roles':{}}
UA='CinemaLegacy/1.1 (https://github.com/cwj1119/cinema-legacy; public image catalogue)'
ALIASES={'Tony Leung':'Tony Leung Chiu-wai','Samuel L Jackson':'Samuel L. Jackson','Michael B Jordan':'Michael B. Jordan','Timothee Chalamet':'Timothée Chalamet','Penelope Cruz':'Penélope Cruz','Renee Zellweger':'Renée Zellweger','Stellan Skarsgard':'Stellan Skarsgård','Peter O’Toole':"Peter O'Toole",'Chris Evans':'Chris Evans (actor)','Kim Min-hee':'Kim Min-hee (actress)','Michael Mann':'Michael Mann (director)','George Miller':'George Miller (filmmaker)','Simon West':'Simon West (director)','David Leitch':'David Leitch (filmmaker)','Coen Brothers':'Coen brothers','Lakeith Stanfield':'LaKeith Stanfield','Zoe Saldana':'Zoe Saldaña','Bong Joon-ho':'Bong Joon-ho','Park Chan-wook':'Park Chan-wook'}
PERSON=re.compile(r'actor|actress|film|director|filmmaker|comedian|screenwriter|performer|cinema|producer|animation',re.I)
def req(url,accept='application/json',ua=UA):
    return urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':ua,'Accept':accept}),timeout=14)
def api(host,**params):
    url='https://'+host+'/w/api.php?'+urllib.parse.urlencode(dict(action='query',format='json',formatversion=2,**params))
    for delay in (0,1,3):
        if delay:time.sleep(delay)
        try:
            with req(url) as r:
                j=json.load(r)
            if 'query' in j:return j['query']
        except Exception:pass
    return {}
def resolve(q,title):
    aliases={x['from']:x['to'] for k in ('normalized','redirects') for x in q.get(k,[])}
    for _ in range(6):
        if title not in aliases:break
        title=aliases[title]
    return next((p for p in q.get('pages',[]) if p.get('title')==title),{})
def plain(x):return html.unescape(re.sub('<[^>]*>','',str(x or ''))).strip()
def cached(p):
    if not p or not p.get('url','').startswith('./assets/photos/'):return False
    f=ROOT/p['url'][2:]
    return f.is_file() and f.stat().st_size>300
def store(p):
    if cached(p):return p
    if not p or not p.get('url','').startswith('https://'):return None
    url=p['url']
    key=hashlib.sha256(url.encode()).hexdigest()[:24]+'.jpg'
    file=OUT/key
    if not file.exists():
        for agent in (UA,'Mozilla/5.0'):
            try:
                with req(url,'image/*',agent) as r: b=r.read(18_000_001)
                if len(b)>18_000_000:continue
                with Image.open(io.BytesIO(b)) as im:
                    im.load()
                    if min(im.size)<80:continue
                    im.thumbnail((720,720))
                    im.convert('RGB').save(file,'JPEG',quality=84,optimize=True)
                break
            except Exception:continue
    if not file.exists() and p.get('originalFile','').startswith('https://upload.wikimedia.org/') and p['originalFile']!=url:
        return store({**p,'url':p['originalFile'],'originalFile':''})
    if file.exists():return {**p,'originalUrl':url,'url':'./assets/photos/'+key}
    return None
def batch(names):
    q=api('en.wikipedia.org',titles='|'.join(ALIASES.get(n,n) for n in names),redirects=1,prop='pageimages|pageprops|pageterms',piprop='name|thumbnail',pithumbsize=480,pilicense='free',pilimit=50,wbptterms='description')
    files={}
    for n in names:
        p=resolve(q,ALIASES.get(n,n))
        desc=' '.join(p.get('terms',{}).get('description',[]))
        if p.get('pageimage') and 'disambiguation' not in p.get('pageprops',{}) and PERSON.search(desc):
            files[n]='File:'+p['pageimage'].replace('_',' ')
    # Independent source: Wikidata P18 tied to the English Wikipedia sitelink.
    missing=[n for n in names if n not in files]
    if missing:
        try:
            titles={ALIASES.get(n,n).replace('_',' '):n for n in missing}
            url='https://www.wikidata.org/w/api.php?'+urllib.parse.urlencode(dict(action='wbgetentities',sites='enwiki',titles='|'.join(titles),props='claims|descriptions|sitelinks',languages='en',sitefilter='enwiki',redirects='yes',format='json'))
            with req(url) as r: wd=json.load(r)
            for ent in wd.get('entities',{}).values():
                title=ent.get('sitelinks',{}).get('enwiki',{}).get('title')
                n=titles.get(title)
                if not n:continue
                desc=ent.get('descriptions',{}).get('en',{}).get('value','')
                if not PERSON.search(desc):continue
                claims=ent.get('claims',{})
                if not any(x.get('mainsnak',{}).get('datavalue',{}).get('value',{}).get('id')=='Q5' for x in claims.get('P31',[])):continue
                for x in claims.get('P18',[]):
                    val=x.get('mainsnak',{}).get('datavalue',{}).get('value')
                    if isinstance(val,str) and val:files[n]='File:'+val;break
        except Exception as e:print('Wikidata fallback unavailable',type(e).__name__,flush=True)
    if not files:return {}
    c=api('commons.wikimedia.org',titles='|'.join(dict.fromkeys(files.values())),redirects=1,prop='imageinfo',iiprop='url|extmetadata',iiurlwidth=480,iiextmetadatafilter='Artist|Attribution|LicenseShortName|LicenseUrl|NonFree',iiextmetadatalanguage='en')
    out={}
    for n,f in files.items():
        p=resolve(c,f);i=(p.get('imageinfo') or [{}])[0];m=i.get('extmetadata',{})
        val=lambda k:plain(m.get(k,{}).get('value'))
        license=val('LicenseShortName');artist=val('Attribution') or val('Artist')
        if val('NonFree').lower()=='true' or not re.match(r'^(CC BY(?:-SA)?\b|CC0\b|Public domain\b|PDM\b)',license,re.I):continue
        if license.startswith('CC BY') and not artist:continue
        url=i.get('thumburl') or i.get('url','');source=i.get('descriptionurl','')
        if not url.startswith('https://upload.wikimedia.org/wikipedia/commons/') or not source.startswith('https://commons.wikimedia.org/'):continue
        out[n]=dict(url=url,source=source,artist=artist,license=license,licenseUrl=val('LicenseUrl'),originalFile=i.get('url',''),kind='profile')
    return out
profiles={n:p for n,p in OLD.get('profiles',{}).items() if n in PEOPLE and cached(p)}
roles={a['id']:OLD['roles'][a['id']] for a in ALL if a['id'] in OLD.get('roles',{}) and cached(OLD['roles'][a['id']]) and OLD['roles'][a['id']].get('film')==a.get('film')}
def role(a):
    candidates=[a.get('roleImage'),*(a.get('roleAlternates') or []),API['roles'].get(a['id']),EXT.get(a['id']),CAT['roles'].get(a['id'])]
    # Cache only freely licensed media; other existing role links are left intact in the original catalogue.
    for p in candidates:
        if p and p.get('kind')=='role' and p.get('film')==a.get('film') and (not p.get('filmYear') or p['filmYear']==a.get('filmYear')) and re.match(r'^(CC BY(?:-SA)?\b|CC0\b|Public domain\b|PDM\b)',p.get('license',''),re.I):
            if x:=store(p):return a['id'],x
    return a['id'],None
def write():
    def count(cards):
        return {'cards':len(cards),'localRole':sum(a['id'] in roles for a in cards),'localPhoto':sum(a['id'] in roles or a['name'] in profiles for a in cards),'missing':sum(a['id'] not in roles and a['name'] not in profiles for a in cards)}
    coverage={'people':len(PEOPLE),'profiles':len(profiles),'actors':count(DB['cards']),'directors':count(DB['directors']),'retired':count(DB.get('retiredCards',[]))}
    INDEX.write_text(json.dumps(dict(schemaVersion=1,profiles=profiles,roles=roles,coverage=coverage),ensure_ascii=False,separators=(',',':')))
    print(json.dumps(coverage),flush=True)
with cf.ThreadPoolExecutor(max_workers=5) as pool:
    for id,p in pool.map(role,[a for a in ALL if a['id'] not in roles]):
        if p:roles[id]=p
    initial=[(n,CAT['profiles'][n]) for n in PEOPLE if n not in profiles and n in CAT['profiles']]
    for (n,p),v in zip(initial,pool.map(store,[p for n,p in initial])):
        if v:profiles[n]=v
    write()
    remaining=[n for n in PEOPLE if n not in profiles]
    for i in range(0,len(remaining),25):
        candidates=batch(remaining[i:i+25])
        for n,p in zip(candidates,pool.map(store,candidates.values())):
            if p:profiles[n]=p
        write()
        time.sleep(.4)
write()
