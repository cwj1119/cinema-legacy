"""Build a source-attributed image index for every person and card.
Unverified role images are not passed off as verified stills."""
import concurrent.futures as cf
import html, json, re, time, unicodedata, urllib.parse, urllib.request
from pathlib import Path

DB=json.loads(re.search(r'<script[^>]*id="data"[^>]*>(.*?)</script>',Path("index.html").read_text(),re.S).group(1))
PEOPLE=sorted(set(a["name"] for a in DB["cards"]+DB["directors"]))
WIKI={
"Tony Leung":"Tony Leung Chiu-wai","Samuel L Jackson":"Samuel L. Jackson","Michael B Jordan":"Michael B. Jordan",
"Timothee Chalamet":"Timothée Chalamet","Penelope Cruz":"Penélope Cruz","Renee Zellweger":"Renée Zellweger",
"Stellan Skarsgard":"Stellan Skarsgård","Peter O’Toole":"Peter O'Toole","Chris Evans":"Chris Evans (actor)",
"Kim Min-hee":"Kim Min-hee (actress)","Michael Mann":"Michael Mann (director)","George Miller":"George Miller (filmmaker)",
"Simon West":"Simon West (director)","David Leitch":"David Leitch (filmmaker)","Coen Brothers":"Coen brothers",
"Lakeith Stanfield":"LaKeith Stanfield","Zoe Saldana":"Zoe Saldaña","James Stewart":"James Stewart"
}
UA="CinemaLegacy/1.0 (https://github.com/cwj1119/cinema-legacy; public licensed photo catalogue)"
META=dict(prop="imageinfo",iiprop="url|extmetadata",iiurlwidth=480,iiextmetadatafilter="Artist|Attribution|LicenseShortName|LicenseUrl|NonFree",iiextmetadatalanguage="en")
def api(host,**params):
    url="https://"+host+"/w/api.php?"+urllib.parse.urlencode(dict(action="query",format="json",formatversion=2,maxlag=5,**params))
    for delay in (0,2,5):
        if delay: time.sleep(delay)
        try:
            with urllib.request.urlopen(urllib.request.Request(url,headers={"User-Agent":UA}),timeout=20) as r: obj=json.load(r)
            if "query" in obj:return obj["query"]
            if "error" not in obj:return {}
        except Exception: pass
    return {}
def resolve(q,title):
    links={x["from"]:x["to"] for k in ("normalized","redirects") for x in q.get(k,[])}
    for _ in range(6):
        if title not in links:break
        title=links[title]
    return next((p for p in q.get("pages",[]) if p.get("title")==title),{})
def plain(x):
    return html.unescape(re.sub(r"<[^>]*>","",str(x or ""))).strip()
def info(p,kind):
    i=(p.get("imageinfo") or [{}])[0];m=i.get("extmetadata",{})
    def val(k):return plain(m.get(k,{}).get("value",""))
    lic=val("LicenseShortName");artist=val("Attribution") or val("Artist");source=i.get("descriptionurl","");url=i.get("thumburl") or i.get("url","")
    if not re.match(r"^(CC BY(?:-SA)?\b|CC0\b|Public domain\b|PDM\b)",lic,re.I):return None
    if val("NonFree").lower()=="true" or not source.startswith("https://commons.wikimedia.org/") or not url.startswith("https://upload.wikimedia.org/wikipedia/commons/"):return None
    if not artist and lic.startswith("CC BY"):return None
    return dict(url=url,source=source,artist=artist,license=lic,kind=kind)
def batch(names):
    q=api("en.wikipedia.org",titles="|".join(WIKI.get(n,n) for n in names),redirects=1,prop="pageimages|pageprops|pageterms",piprop="name",pilicense="free",pilimit=50,wbptterms="description")
    candidates={}
    for n in names:
        p=resolve(q,WIKI.get(n,n));desc=" ".join(p.get("terms",{}).get("description",[]))
        if p.get("pageimage") and "disambiguation" not in p.get("pageprops",{}) and re.search(r"actor|actress|film|director|filmmaker|comedian|screenwriter|performer|cinema|producer|animation",desc,re.I):
            candidates[n]="File:"+p["pageimage"].replace("_"," ")
    if not candidates:return {}
    c=api("commons.wikimedia.org",titles="|".join(set(candidates.values())),redirects=1,**META)
    return {n:v for n,f in candidates.items() if (v:=info(resolve(c,f),"profile"))}
def norm(x):
    return re.sub(r"[^a-z0-9]+"," ",unicodedata.normalize("NFKD",x).encode("ascii","ignore").decode().lower()).strip()
def role(a):
    file=a.get("stillFile") if a.get("stillFilm")==a.get("film") else None
    if file:
        q=api("commons.wikimedia.org",titles="File:"+file,redirects=1,**META)
        return a["id"],info(resolve(q,"File:"+file),"role")
    n=a["name"].replace('"',"");f=a["film"].replace('"',"")
    q=api("commons.wikimedia.org",generator="search",gsrnamespace=6,gsrlimit=5,gsrsearch='intitle:"'+n+'" intitle:"'+f+'"',**META)
    for p in q.get("pages",[]):
        t=norm(p.get("title",""))
        if norm(n) in t and norm(f) in t and not re.search(r"poster|logo|award|premiere|festival|red carpet|cosplay|wax|drawing|fan art|illustration|screening",t):
            if v:=info(p,"role"):return a["id"],v
    return a["id"],None
profiles={}
for i in range(0,len(PEOPLE),30):
    profiles.update(batch(PEOPLE[i:i+30]))
    time.sleep(.5)
    print("profiles",len(profiles),"/",len(PEOPLE),flush=True)
roles={}
# Write a useful partial catalogue even if the role lookup phase is interrupted.
def output():
    Path("image-catalogue.json").write_text(json.dumps(dict(profiles=profiles,roles=roles,coverage=dict(people=len(PEOPLE),profiles=len(profiles),cards=len(DB["cards"]),rolePhotos=len(roles))),ensure_ascii=False,indent=2))
output()
with cf.ThreadPoolExecutor(max_workers=3) as pool:
    cards=[a for a in DB["cards"] if a.get("film")]
    for i,(id,v) in enumerate(pool.map(role,cards),1):
        if v:roles[id]=dict(v,film=cards[i-1]["film"])
        if i%20==0:output();print("role candidates",i,"/",len(cards),"matches",len(roles),flush=True)
output()
print("finished",len(profiles),len(roles),flush=True)
