"""CINEMA LEGACY image index API builder. No image files are copied.
Openverse: openly licensed media; anonymous requests are rate limited.
Brave: optional, ONLY with a plan/order permitting persistent storage and display.
Search results are candidates, not visually verified character stills.
"""
import argparse,json,os,re,sys,time,unicodedata,urllib.parse,urllib.request,urllib.error
from pathlib import Path
from collections import defaultdict
from datetime import datetime,timezone

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/"api"/"images.json"
UA="CinemaLegacy/1.0 (+https://github.com/cwj1119/cinema-legacy)"
BLOCK=re.compile(r"\b(premiere|red carpet|festival|press conference|photocall|award ceremony|acceptance speech|cosplay|wax figure|fan art|poster|logo|interview|trailer reaction)\b",re.I)
def norm(s):
    return re.sub(r"[^a-z0-9]+"," ",unicodedata.normalize("NFKD",str(s or "")).encode("ascii","ignore").decode().lower()).strip()
def has(text,value):
    v=norm(value)
    return bool(v) and (" "+v+" ") in (" "+norm(text)+" ")
def https(v):
    try:
        u=urllib.parse.urlsplit(v or "")
        return u.scheme=="https" and bool(u.hostname) and not u.username and not u.password and len(v)<4000
    except (ValueError,TypeError):return False
def match(a,title,source,tagtext=""):
    # Actor and exact film title must appear together in metadata; not a face-recognition check.
    txt=" ".join((title,tagtext,urllib.parse.unquote(source)))
    return has(txt,a["name"]) and has(txt,a["film"]) and not BLOCK.search(txt)
def request_json(base,params,headers=None):
    req=urllib.request.Request(base+"?"+urllib.parse.urlencode(params),headers={"User-Agent":UA,"Accept":"application/json",**(headers or {})})
    with urllib.request.urlopen(req,timeout=20) as r:return json.load(r)
def openverse_results(a):
    q='"'+a["name"]+'" "'+a["film"]+'"'
    data=request_json("https://api.openverse.org/v1/images/",{"q":q,"page_size":20,"mature":"false"})
    for r in data.get("results",[]):
        url=r.get("url","");source=r.get("foreign_landing_url","");title=r.get("title","");lic=r.get("license","")
        tags=" ".join(t.get("name","") for t in r.get("tags",[]) if isinstance(t,dict))
        if not https(url) or not https(source) or lic not in ("cc0","pdm","by","by-sa","by-nc","by-nc-sa","by-nd","by-nc-nd"):continue
        if not match(a,title,source,tags):continue
        yield dict(url=url,source=source,title=title,artist=r.get("creator") or "",license=lic+" "+str(r.get("license_version") or ""),licenseUrl=r.get("license_url") or "",provider="openverse",kind="candidate",film=a["film"],filmYear=a.get("filmYear"))
def brave_results(a,key):
    data=request_json("https://api.search.brave.com/res/v1/images/search",{"q":'"'+a["name"]+'" "'+a["film"]+'" movie still',"count":20,"safesearch":"strict","search_lang":"en","country":"us"},{"X-Subscription-Token":key})
    for r in data.get("results",[]):
        url=(r.get("properties") or {}).get("url","");source=r.get("url","");title=r.get("title","")
        if not https(url) or not https(source) or not match(a,title,source):continue
        yield dict(url=url,source=source,title=title,artist="",license="외부 작품 사진 · 권리 미확인",provider="brave",kind="candidate",film=a["film"],filmYear=a.get("filmYear"))
def build(args):
    db=json.loads(re.search(r'<script[^>]*id="data"[^>]*>(.*?)</script>',(ROOT/"index.html").read_text(),re.S).group(1))
    cards=db["cards"]; old=json.loads(OUT.read_text()) if OUT.exists() else {}
    oldroles=old.get("roles",{});oldattempts=old.get("attempts",{})
    roles={};attempts={};groups=defaultdict(list)
    key=os.environ.get("BRAVE_SEARCH_API_KEY","")
    if args.provider=="brave" and (not key or os.environ.get("BRAVE_STORAGE_AUTHORIZED")!="true"):
        sys.exit("Brave requires repository secret BRAVE_SEARCH_API_KEY and explicit storage authorization BRAVE_STORAGE_AUTHORIZED=true. No paid requests made.")
    for a in cards:
        group="|".join((a["name"],a["film"],str(a.get("filmYear") or "")))
        groups[group].append(a)
        p=a.get("roleImage")
        if p and p.get("film")==a["film"] and https(p.get("url")) and https(p.get("source")):
            roles[a["id"]]={**p,"provider":"existing-direct","kind":"role"}
        else:
            p=oldroles.get(a["id"])
            if p and p.get("film")==a["film"] and p.get("filmYear")==a.get("filmYear") and https(p.get("url")) and https(p.get("source")):
                roles[a["id"]]=p
    for k in groups:
        if k in oldattempts:attempts[k]=oldattempts[k]
    def write(status,requests=0):
        entries={}
        for a in cards:
            p=roles.get(a["id"])
            entries[a["id"]]={"name":a["name"],"film":a["film"],"filmYear":a.get("filmYear"),"status":"direct_link" if p and p.get("kind")=="role" else "search_candidate" if p else "missing"}
        cov={"cards":len(cards),"directLinks":sum(e["status"]=="direct_link" for e in entries.values()),"searchCandidates":sum(e["status"]=="search_candidate" for e in entries.values()),"missing":sum(e["status"]=="missing" for e in entries.values()),"requestsThisRun":requests}
        OUT.parent.mkdir(exist_ok=True)
        OUT.write_text(json.dumps({"schemaVersion":1,"updatedAt":datetime.now(timezone.utc).isoformat(),"runStatus":status,"provider":args.provider,"coverage":cov,"roles":roles,"cards":entries,"attempts":attempts},ensure_ascii=False,separators=(",",":")))
        print(json.dumps(cov),flush=True)
    # Reuse a matching actor/film/year across an Oscar card and a release-year card.
    for group,members in groups.items():
        p=next((roles[a["id"]] for a in members if a["id"] in roles),None)
        if p:
            for a in members:roles.setdefault(a["id"],{**p,"film":a["film"],"filmYear":a.get("filmYear")})
    write("seeded")
    if args.provider=="seed":return
    limit=max(0,min(args.limit,1170 if args.provider=="brave" else 150))
    pending=sorted(groups.items(),key=lambda kv:(not any(a.get("cls")=="OSCAR" for a in kv[1]),kv[0]))
    n=0;status="completed"
    for group,members in pending:
        if n>=limit:break
        if all(a["id"] in roles for a in members):continue
        if attempts.get(group,{}).get(args.provider) in ("no_match","matched") and not args.retry:continue
        a=members[0];n+=1
        try:
            found=next(iter(openverse_results(a) if args.provider=="openverse" else brave_results(a,key)),None)
        except urllib.error.HTTPError as e:
            print("provider HTTP",e.code,flush=True)
            if e.code in (401,403,429):status="rate_limited" if e.code==429 else "provider_error";break
            status="partial_provider_error"
            if e.code>=500:time.sleep(5)
            continue
        except (OSError,ValueError,TimeoutError) as e:
            print("provider unavailable",type(e).__name__,flush=True);status="partial_provider_error";continue
        attempts.setdefault(group,{})[args.provider]="matched" if found else "no_match"
        if found:
            for c in members:roles.setdefault(c["id"],dict(found,filmYear=c.get("filmYear")))
        if n%10==0:write("partial",n)
        time.sleep(3.2 if args.provider=="openverse" else 1.1)
    write(status,n)
def self_test():
    a={"name":"Leonardo DiCaprio","film":"The Revenant"}
    assert match(a,"Leonardo DiCaprio in The Revenant","https://example.org/still")
    assert not match(a,"Leonardo DiCaprio The Revenant premiere","https://example.org/still")
    assert not match(a,"Leonardo DiCaprio in Titanic","https://example.org/still")
    assert https("https://example.org/still.jpg") and not https("javascript:alert(1)")
    print("PASS metadata matching, event-photo exclusion, URL validation")
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--provider",choices=["seed","openverse","brave"],default="seed");p.add_argument("--limit",type=int,default=20);p.add_argument("--retry",action="store_true");p.add_argument("--self-test",action="store_true");args=p.parse_args()
    if args.self_test:self_test()
    else:build(args)
