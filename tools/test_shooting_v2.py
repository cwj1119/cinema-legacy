"""Run screenplay game on 390px mobile browser, including reload and real UI decisions."""
import argparse, os, threading
from pathlib import Path
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright
p=argparse.ArgumentParser()
p.add_argument('--engine',choices=['chromium','webkit'],default='chromium')
p.add_argument('--url',default='')
p.add_argument('--system-chromium',action='store_true')
a=p.parse_args()
base=a.url.rstrip('/')+'/' if a.url else ''
if not base:
    srv=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(Path(__file__).resolve().parent.parent)))
    threading.Thread(target=srv.serve_forever,daemon=True).start()
    base=f'http://127.0.0.1:{srv.server_port}/'
with sync_playwright() as pw:
    kw={'executable_path':'/usr/bin/chromium','args':['--no-sandbox']} if a.system_chromium else {}
    browser=getattr(pw,a.engine).launch(**kw)
    page=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) else r.abort())
    page.goto(base+'screenplay-review.html',wait_until='domcontentloaded')
    assert page.locator('[data-sp-review]').count()==51
    page.locator('#genre').select_option('범죄')
    assert page.locator('[data-sp-review]').count()==3
    page.locator('#query').fill('권력의 그림자')
    assert page.locator('[data-sp-review]').count()==1
    page.goto(base+'index.html',wait_until='domcontentloaded')
    page.locator('#genre').select_option('범죄')
    page.locator('#subGenre').select_option('드라마')
    page.locator('#budget').select_option('180')
    page.locator('button[onclick="start()"]').click()
    page.evaluate("delete F().postV2;delete F().marketingV2;update()")  # Existing-save compatibility path; V2 is tested separately.
    assert page.evaluate("F().shootV2.version===2")
    page.locator('[data-sp-offer]').first.wait_for()
    assert page.locator('[data-sp-offer]').count()==3
    offers=page.evaluate('JSON.stringify(F().screenplayOffers)')
    page.reload(wait_until='domcontentloaded')
    assert page.evaluate('JSON.stringify(F().screenplayOffers)')==offers
    page.locator('[data-sp-offer="SP04"] button').click()
    assert page.evaluate("F().phase==='cast'&&spProfile(F()).id==='SP04'")
    # Set reproducible candidate offers, then use the actual assign controls.
    for i in range(10):
        page.evaluate("""i=>{const f=F(),c=DB.cards.filter(a=>a.year===1995&&a.fee<=10&&!f.cast.some(x=>x&&personKey(x)===personKey(a)))[0];f.draw=1995;f.offer=[c.id];choose(0)}""",i)
        btn=page.locator(f'button[onclick="assign({i})"]')
        assert '배역' in btn.inner_text()
        btn.click()
        if page.locator('#modal:not(.hide)').count():page.locator('#modal button').last.click()
    assert page.evaluate("F().phase==='title'&&F().cast.every(Boolean)&&F().spent<=F().budget")
    page.locator('#filmTitle').fill('각본 모바일 검수')
    page.locator('form button').click()
    page.evaluate("""()=>{const d=DB.directors.find(x=>x.name==='Martin Scorsese');F().dirOffer=[d.id];selectDirector(0)}""")
    page.locator('[data-sp-director]').wait_for()
    page.locator('button[onclick="hireDir(0)"]').click()
    if page.locator('#modal:not(.hide)').count():page.locator('#modal button').last.click()
    def resolve():
        for _ in range(4):
            if page.evaluate("!!directorEventPending(F())"):
                idx=page.evaluate("directorEventPending(F()).options.findIndex(o=>o.cost===0)")
                page.locator(f'[data-director-event-choice="{idx}"]').click()
            elif page.evaluate("d7ConflictPending(F())"):
                page.locator('[onclick="d7ResolveConflict(0)"]').click()
            elif page.evaluate("svBlocked(F())"):page.locator("[onclick='svEventChoose(1)']").click()
            else:break
    resolve()
    page.locator('button[onclick="scriptChoice(1)"]').click()
    if page.evaluate("F().phase==='script'"):
        resolve()
        page.locator('button[onclick="scriptChoice(1)"]').click()
    assert page.evaluate("F().phase==='shoot'&&spState(F()).developed.length===5")
    assert '권력의 질서' in page.locator('#app h2').inner_text()
    for n in range(5):
        resolve()
        assert page.locator('[data-sv-panel]').count()==1
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        if n==0:
            # Exercise actual event UI, including reload before choice and double tap guard.
            page.evaluate("F().shootV2.pending={id:'backup',scene:0};update()")
            page.reload(wait_until='domcontentloaded')
            assert page.locator('[data-sv-event]').count()==1
            page.locator("[onclick='svEventChoose(1)']").click()
            assert page.evaluate('F().shootV2.events.length===1')
        mode=page.evaluate('spSceneModes(F())[0]')
        page.locator(f'button[onclick="shoot({mode})"]').click()
        first=page.evaluate('F().take.score')
        for j in range(2 if n<2 else 1 if n==2 else 0):
            page.locator('button[onclick="retry()"]').click()
            assert page.locator('[data-sv-archive]').count()==1
            page.locator(f'button[onclick="shoot({mode})"]').click()
        if n==3:assert page.locator('button[onclick="retry()"]').is_disabled()
        ledger=page.evaluate('JSON.stringify([F().productionCost,styleState(F()).days,styleState(F()).fatigue])')
        page.reload(wait_until='domcontentloaded')
        page.locator('[onclick="svRecall(0)"]').click()
        assert page.evaluate('F().scenes.at(-1).score')==first
        assert page.evaluate('JSON.stringify([F().productionCost,styleState(F()).days,styleState(F()).fatigue])')==ledger
    resolve()
    page.locator('button[onclick="editFilm(1)"]').click()
    page.locator('button[onclick="market(1)"]').click()
    result=page.evaluate("""()=>{const f=F();for(let i=0;i<20&&f.phase==='release';i++){if(f.contract)contract(0);else month()}return {phase:f.phase,score:f.result.score,months:f.months.length,scenes:f.scenes.length,script:f.script,cost:f.cost}}""")
    assert result['phase']=='done' and result['months']==12 and result['scenes']==5
    page.reload(wait_until='domcontentloaded')
    assert page.evaluate("F().phase==='done'&&spState(F()).developed.length===5")
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
    assert page.locator('[data-sv-result]').count()==1
    assert page.evaluate('F().shootV2.retries===5 && F().performance.length===10 && F().performance.every(a=>Number.isFinite(a.score))')
    assert not errors,errors
    print('SHOOTING V2 MOBILE PASS',a.engine,result,flush=True)
    browser.close()
