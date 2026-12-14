"""Index external film-still links, without downloading or republishing image files.
Only accept images whose source explicitly identifies both actor and film.
The linked images remain subject to the original rights holders' terms.
"""
import json,re,unicodedata,urllib.request,urllib.parse,urllib.error,urllib.robotparser,time
from html.parser import HTMLParser
from pathlib import Path
from collections import defaultdict
from html import unescape

DB=json.loads(re.search(r'<script[^>]*id="data"[^>]*>(.*?)</script>',Path("index.html").read_text(),re.S).group(1))
BASE="https://www.atogt.com"
UA="CinemaLegacyLinkIndex/1.0 (+https://github.com/cwj1119/cinema-legacy)"
class Images(HTMLParser):
    def __init__(self):super().__init__(convert_charrefs=True);self.images=[]
    def handle_starttag(self,tag,attrs):
        if tag=="img":self.images.append(dict(attrs))
def norm(s):
    return re.sub(r"[^a-z0-9]+","",unicodedata.normalize("NFKD",unescape(str(s))).encode("ascii","ignore").decode().lower())
def fetch(url):
    req=urllib.request.Request(url,headers={"User-Agent":UA,"Accept":"text/html,*/*;q=0.1"})
    with urllib.request.urlopen(req,timeout=25) as r:return r.read(15_000_000).decode("utf-8","replace")
def collect(url):
    p=Images();p.feed(fetch(url));return p.images
def external(src,page):
    url=urllib.parse.urljoin(page,src)
    u=urllib.parse.urlparse(url)
    if u.scheme=="https" and u.hostname in ("www.atogt.com","atogt.com") and re.search(r"\.(jpg|jpeg|png|webp)$",u.path,re.I):
        return url
    return None
def record(a,url,page,alt):
    return dict(url=url,source=page,film=a["film"],kind="role",artist="",license="ATOGT · 외부 작품 사진 (권리 미확인)",caption=alt)
groups=defaultdict(list)
for a in DB["cards"]:groups[norm(a["name"])].append(a)
outpath=Path("external-stills.json")
previous=json.loads(outpath.read_text()) if outpath.exists() else {}
out={k:v for k,v in previous.get("roles",{}).items() if any(a["id"]==k and a.get("film")==v.get("film") for a in DB["cards"])}
def output():
    outpath.write_text(json.dumps(dict(roles=out,coverage=dict(cards=len(DB["cards"]),externalLinks=len(out)),source=BASE),ensure_ascii=False,indent=2))
# These are public human-readable pages; no login, paid content, or access-control bypass.
# Respect explicit crawler restrictions or HTTP denial; do not retry blocked pages.
rp=urllib.robotparser.RobotFileParser()
try:rp.parse(fetch(BASE+"/robots.txt").splitlines());robots_available=True
except urllib.error.HTTPError as e:robots_available=e.code==404
except Exception:robots_available=False
def allowed(url):
    return robots_available and rp.can_fetch(UA,url)
for cat in ["actor","actress","sup-actor","sup-actress"]:
    page=BASE+"/askoscar/nominations-by-category.php?"+urllib.parse.urlencode(dict(cat=cat,origin="noms-by-cat",yr=1))
    if not allowed(page):
        print("not permitted",page,flush=True);continue
    try:imgs=collect(page)
    except Exception as e:
        print("source unavailable",cat,type(e).__name__,str(e)[:150],flush=True);continue
    n=0
    for img in imgs:
        alt=img.get("alt","");src=img.get("src","")
        # Source caption example: 'Winner Leonardo DiCaprio in The Revenant, ...'
        m=re.match(r"^\s*(?:Winner\s+)?(.+?)\s+in\s+(.+)$",alt,re.I)
        if not m:continue
        url=external(src,page)
        if not url or not allowed(url):continue
        actor,film=m.groups();f=norm(film)
        for a in groups.get(norm(actor),[]):
            title=norm(a["film"])
            # Avoid matching titles which are only prefixes of different films.
            # Exact film title or title followed by the studio credit delimiter.
            parts=re.split(r",\s+|;\s+|\s+\|\s+",film)
            candidates=[norm(", ".join(parts[:i])) for i in range(1,len(parts)+1)]
            if title not in candidates and title!=f:continue
            if a.get("roleImage") or a["id"] in out:continue
            out[a["id"]]=record(a,url,page,alt);n+=1
    print(cat,"images",len(imgs),"new links",n,flush=True)
    output();time.sleep(1)
output()
print("external links",len(out),flush=True)
