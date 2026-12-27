"""Verify actual runtime-selected candidates: local JPEG decode or reachable external role photo.
Never treat a director portrait as a missing actor role photo. Keep real failures visible.
"""
from pathlib import Path
import concurrent.futures, io, json, time, urllib.request
from PIL import Image

rows=json.loads(Path('photo-resolver-audit.json').read_text())
def test_once(url):
    try:
        if url.startswith('./assets/photos/'):
            with Image.open(Path(url[2:])) as im:
                assert im.format=='JPEG'
                im.load()
                assert im.width>0 and im.height>0
            return True
        if not url.startswith('https://'):
            return False
        req=urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0','Accept':'image/*'})
        with urllib.request.urlopen(req,timeout=15) as resp:
            data=resp.read(25_000_001)
        if len(data)>25_000_000:
            return False
        with Image.open(io.BytesIO(data)) as im:
            im.load()
            return im.width>0 and im.height>0
    except Exception:
        return False

def test(url):
    # Do not mask broken files or URLs: each remote candidate must actually decode.
    # Retry transient CDN/rate-limit failures before trying the next curated still.
    for attempt in range(1 if url.startswith('./assets/photos/') else 3):
        if test_once(url):
            return True
        if attempt < 2 and url.startswith('https://'):
            time.sleep(1.5 * (attempt + 1))
    return False

# Try the primary first; only test fallback candidates for cards with failed primary.
checked={}
with concurrent.futures.ThreadPoolExecutor(max_workers=16) as pool:
    for i in range(max(len(r['candidates']) for r in rows)):
        pending=[r for r in rows if not r.get('loaded') and i<len(r['candidates'])]
        urls=set(r['candidates'][i]['url'] for r in pending)-checked.keys()
        checked.update(zip(urls,pool.map(test,urls)))
        for r in pending:
            u=r['candidates'][i]['url']
            if checked[u]:
                r['loaded']=u
actors=[r for r in rows if not r['director']]
directors=[r for r in rows if r['director']]
missing=[r['id'] for r in rows if not r.get('loaded')]
summary={'cards':len(rows),'actors':len(actors),'directorCards':len(directors),'actorRoleLoaded':sum(bool(r.get('loaded')) for r in actors),'directorProfileLoaded':sum(bool(r.get('loaded')) for r in directors),'missing':missing}
Path('image-audit.json').write_text(json.dumps({'summary':summary,'cards':rows},ensure_ascii=False,indent=2))
print(summary,flush=True)
assert not missing, 'Actual photo missing or unreachable: '+', '.join(missing)
