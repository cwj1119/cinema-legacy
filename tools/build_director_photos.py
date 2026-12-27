"""Resolve director portraits only, preserving existing actor assets and metadata."""
import concurrent.futures as cf
import hashlib, html, io, json, os, re, time, unicodedata
import urllib.parse as U
import urllib.request as R
import urllib.error as E
from pathlib import Path
from PIL import Image, ImageOps

ROOT=Path(__file__).resolve().parents[1]
DB=json.loads(re.search(r'<script[^>]*id="data"[^>]*>(.*?)</script>',(ROOT/'index.html').read_text(),re.S).group(1))
DIRECTORS=DB['directors']
OUT=ROOT/'director-photos.json'
ASSETS=ROOT/'assets'/'photos';ASSETS.mkdir(parents=True,exist_ok=True)
TOKEN=os.environ.get('TMDB_READ_TOKEN','').strip()
UA='CinemaLegacy/1.0 (github.com/cwj1119/cinema-legacy; director photo catalogue)'
def read(name):
    p=ROOT/name
    return json.loads(p.read_text()) if p.exists() else {}
prior=read('director-photos.json').get('profiles',{})
catalogues=[read(n).get('profiles',{}) for n in ['all-card-photos.json','cached-photos.json','tmdb-photos.json','image-catalogue.json']]
def norm(s):
    return ''.join(c for c in unicodedata.normalize('NFKD',str(s or '')).casefold() if c.isalnum() and not unicodedata.combining(c))
def req(url,headers=None,limit=16000000):
    for attempt in range(3):
        try:
            h={'User-Agent':UA,'Accept':'application/json, image/*'}
            h.update(headers or {})
            with R.urlopen(R.Request(url,headers=h),timeout=15) as r:
                b=r.read(limit+1)
            return b if len(b)<=limit else None
        except E.HTTPError as e:
            if e.code in (401,403,404,400,422):return None
            if e.code!=429 and e.code<500:return None
            time.sleep(min(4,2**attempt))
        except (OSError,ValueError):time.sleep(min(3,2**attempt))
    return None
def getjson(url,headers=None):
    try:return json.loads(req(url,headers,8000000) or b'{}')
    except (ValueError,TypeError):return {}
def api(path,**params):
    if not TOKEN:return {}
    return getjson('https://api.themoviedb.org/3'+path+('?' + U.urlencode(params) if params else ''),{'Authorization':'Bearer '+TOKEN,'Accept':'application/json'})
def wiki(host,**params):
    p={'action':'query','format':'json','formatversion':2,**params}
    return getjson('https://'+host+'/w/api.php?'+U.urlencode(p))
def plain(x):return html.unescape(re.sub(r'<[^>]+>','',str(x or ''))).strip()
def local(p):
    if not p or not re.fullmatch(r'\./assets/photos/[a-f0-9]{24}\.jpg',p.get('url','')):return None
    try:
        path=ROOT/p['url'][2:]
        with Image.open(path) as im:
            im.load()
            if min(im.size)<100:return None
            return {**p,'width':im.width,'height':im.height,'kind':'profile'}
    except Exception:return None
def save_image(d,p):
    if not p:return None
    if (v:=local(p)):return {**v,'directorId':d['id']}
    url=p.get('originalUrl') or p.get('url','')
    if not url.startswith(('https://image.tmdb.org/','https://upload.wikimedia.org/')):return None
    b=req(url,{'Accept':'image/*'})
    if not b:return None
    try:
        with Image.open(io.BytesIO(b)) as im:
            im=ImageOps.exif_transpose(im);im.load()
            if min(im.size)<100:return None
            im.thumbnail((900,1000))
            rgb=im.convert('RGB')
            dest=ASSETS/(hashlib.sha256((d['id']+'|'+url).encode()).hexdigest()[:24]+'.jpg')
            tmp=dest.with_suffix('.tmp')
            rgb.save(tmp,'JPEG',quality=87,optimize=True)
            tmp.replace(dest)
            result={**p,'url':'./assets/photos/'+dest.name,'originalUrl':url,'width':rgb.width,'height':rgb.height,'kind':'profile','directorId':d['id'],'position':'50% 24%'}
            if d['name'] in ('Coen Brothers','Dardenne Brothers'):result.update(fit='contain',position='50% 50%')
            return local(result)
    except Exception:return None
ALIASES={
 'Alejandro González Iñárritu':['Alejandro G. Iñárritu','Alejandro Inarritu'],
 'Miloš Forman':['Milos Forman'],'Krzysztof Kieślowski':['Krzysztof Kieslowski'],
 'Hirokazu Kore-eda':['Hirokazu Koreeda'],'Hou Hsiao-hsien':['Hsiao-Hsien Hou','Hou Hsiao Hsien'],
 'Takeshi Kitano':['Beat Takeshi'],'Johnnie To':['Johnnie To Kei-Fung','Johnnie To Kei Fung'],
 'Jean-Pierre Jeunet':['Jean Pierre Jeunet'],'David O. Russell':['David O Russell'],
 'Steve McQueen':['Steve McQueen'],'Terry Gilliam':['Terence Gilliam'],
 'Paul Verhoeven':['Paul Verhoeven'],'Robert Rodriguez':['Robert Rodríguez'],
 'Woody Allen':['Woody Allen'],'Edward Yang':['Yang Dechang'],
 'Abbas Kiarostami':['Abbas Kiarostami'],'James Gunn':['James Gunn'],
}
FILMS={'Takeshi Kitano':{'Hana-bi','Hana Bi','Fireworks','HANA-BI'},'Johnnie To':{'The Mission','Cheung Fo','鎗火'},'Steve McQueen':{'12 Years a Slave'},'Krzysztof Kieślowski':{'Three Colors: Red','Trois couleurs : Rouge'},'Hirokazu Kore-eda':{'Shoplifters','Manbiki kazoku'},'Hou Hsiao-hsien':{'A City of Sadness','悲情城市'},'Jean-Pierre Jeunet':{'Amélie','Le Fabuleux Destin d’Amélie Poulain'}}
TEAMS={'Coen Brothers','Dardenne Brothers'}
def tmdb_photo(d):
    name=d['name']
    if name in TEAMS:return None
    allowed={norm(x) for x in [name,*ALIASES.get(name,[])]}
    films={norm(x) for x in [d['film'],*FILMS.get(name,[])]}
    found={}
    for q in [name,*ALIASES.get(name,[])]:
        for p in api('/search/person',query=q,include_adult='false',language='en-US').get('results',[]):
            if norm(p.get('name')) in allowed or norm(p.get('original_name')) in allowed:found[p['id']]=p
        if found:break
    ranked=[]
    for person,p in list(found.items())[:8]:
        c=api('/person/'+str(person)+'/movie_credits').get('crew',[])
        direct=[x for x in c if x.get('job')=='Director']
        match=sum(bool(films & {norm(x.get('title')),norm(x.get('original_title'))}) for x in direct)
        if match:ranked.append((match,len(direct),person,p))
    if not ranked:
        # For an alternate title, use a unique exact-name director with substantial directing credits.
        for person,p in list(found.items())[:8]:
            c=api('/person/'+str(person)+'/movie_credits').get('crew',[])
            direct=[x for x in c if x.get('job')=='Director']
            if len(direct)>=3 and p.get('known_for_department')=='Directing':
                ranked.append((0,len(direct),person,p))
        if len(ranked)!=1:return None
    ranked.sort(reverse=True,key=lambda x:(x[0],x[1]))
    if len(ranked)>1 and ranked[0][0]==ranked[1][0]:return None
    matched,_,pid,p=ranked[0]
    paths=[p.get('profile_path')]
    if not paths[0]:paths.extend(x.get('file_path') for x in api('/person/'+str(pid)+'/images').get('profiles',[])[:8])
    for path in paths:
        if not path or not re.fullmatch(r'/[A-Za-z0-9_.-]+\.(jpg|jpeg|png|webp)',path,re.I):continue
        item={'url':'https://image.tmdb.org/t/p/h632'+path,'source':'https://www.themoviedb.org/person/'+str(pid),'artist':'TMDB','license':'TMDB · 인물 프로필','personId':pid,'matchedName':p.get('name'),'matchingCredits':matched,'verification':'director_film_credit' if matched else 'unique_directing_credit'}
        if v:=save_image(d,item):return v
    return None
WIKI={'Steve McQueen':'Steve McQueen (director)','Dardenne Brothers':'Dardenne brothers','Coen Brothers':'Coen brothers','Johnnie To':'Johnnie To','Robert Rodriguez':'Robert Rodriguez','Paul Verhoeven':'Paul Verhoeven (film director)','James Gunn':'James Gunn','James Ivory':'James Ivory','Edward Yang':'Edward Yang'}
def commons_file(d,file):
    if not file:return None
    if not file.startswith('File:'):file='File:'+file
    pages=wiki('commons.wikimedia.org',titles=file,redirects=1,prop='imageinfo',iiprop='url|extmetadata',iiurlwidth=720,iiextmetadatafilter='Artist|Attribution|LicenseShortName|LicenseUrl|NonFree|ImageDescription').get('query',{}).get('pages',[])
    for page in pages:
        for inf in page.get('imageinfo',[]):
            m=inf.get('extmetadata',{})
            license=plain(m.get('LicenseShortName',{}).get('value'))
            artist=plain(m.get('Attribution',{}).get('value') or m.get('Artist',{}).get('value'))
            desc=plain(m.get('ImageDescription',{}).get('value'))
            if m.get('NonFree',{}).get('value')=='true' or not re.match(r'^(CC BY(?:-SA)?\b|CC0\b|Public domain\b|PDM\b)',license,re.I):continue
            if not artist and not re.match(r'^(CC0|Public domain|PDM)',license,re.I):continue
            if d['name']=='Dardenne Brothers':
                full=page.get('title','')+' '+desc
                if not re.search(r'dardenne',full,re.I) or not re.search(r'brothers|fr[eè]res|jean[ -]pierre.*luc|luc.*jean[ -]pierre',full,re.I):continue
            if d['name']=='Coen Brothers' and not re.search(r'coen brothers|coen.*ethan|ethan.*joel',page.get('title','')+' '+desc,re.I):continue
            url=inf.get('thumburl') or inf.get('url')
            source=inf.get('descriptionurl','')
            if not url or not source.startswith('https://commons.wikimedia.org/'):continue
            p={'url':url,'source':source,'artist':artist,'license':license,'licenseUrl':m.get('LicenseUrl',{}).get('value',''),'matchedName':d['name'],'verification':'wikipedia_article_commons_licensed_profile'}
            if v:=save_image(d,p):return v
    return None
def wiki_photo(d):
    name=d['name']
    titles=[WIKI.get(name,name),name,*ALIASES.get(name,[])]
    for title in dict.fromkeys(titles):
        q=wiki('en.wikipedia.org',titles=title,redirects=1,prop='pageimages|pageprops|pageterms',piprop='name|original',pilicense='free',wbptterms='description')
        for page in q.get('query',{}).get('pages',[]):
            desc=' '.join(page.get('terms',{}).get('description',[]))
            if page.get('missing') or 'disambiguation' in page.get('pageprops',{}) or not page.get('pageimage'):continue
            if desc and not re.search(r'director|filmmaker|screenwriter|film|cinema',desc,re.I):continue
            if name=='Steve McQueen' and 'director' not in page.get('title','').lower() and 'filmmaker' not in desc.lower():continue
            if v:=commons_file(d,page['pageimage']):return v
    if name=='Dardenne Brothers':
        q=wiki('commons.wikimedia.org',list='search',srsearch='Dardenne brothers Jean-Pierre Luc Cannes',srnamespace=6,srlimit=15)
        for p in q.get('query',{}).get('search',[]):
            if v:=commons_file(d,p.get('title')):return v
    return None
def resolve(d):
    ident=d['id']
    for p in [prior.get(ident),*(c.get(d['name']) for c in catalogues)]:
        if v:=save_image(d,p):
            if d['name'] in TEAMS:v['fit']='contain'
            return v
    if TOKEN:
        if v:=tmdb_photo(d):return v
    return wiki_photo(d)
profiles={};missing=[]
with cf.ThreadPoolExecutor(max_workers=8) as ex:
    fs={ex.submit(resolve,d):d for d in DIRECTORS}
    for f in cf.as_completed(fs):
        d=fs[f]
        try:p=f.result()
        except Exception as e:
            print('Resolver exception:',d['name'],type(e).__name__,flush=True);p=None
        if p:
            profiles[d['id']]=p
            print('PHOTO',d['name'],p.get('verification','existing catalogue'),p['width'],p['height'],flush=True)
        else:
            missing.append(d['id']);print('MISSING',d['name'],flush=True)
ordered={d['id']:profiles[d['id']] for d in DIRECTORS if d['id'] in profiles}
assert all(local(p) for p in ordered.values())
result={'schemaVersion':1,'provider':'Existing local profiles, TMDB and licensed Wikimedia Commons','profiles':ordered,'coverage':{'directors':len(DIRECTORS),'local':len(ordered),'missing':len(missing)},'missing':sorted(missing)}
OUT.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print('DIRECTOR COVERAGE',result['coverage'],flush=True)
