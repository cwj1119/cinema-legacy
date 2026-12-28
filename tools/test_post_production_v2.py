"""Post V2 on mobile Chromium and WebKit; real UI controls, seeded film fixture."""
import argparse, threading
from pathlib import Path
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright
p=argparse.ArgumentParser()
p.add_argument('--engine',choices=['chromium','webkit'],default='chromium')
p.add_argument('--url',default='')
a=p.parse_args()
base=a.url.rstrip('/')+'/' if a.url else ''
if not base:
    srv=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(Path(__file__).resolve().parent.parent)))
    threading.Thread(target=srv.serve_forever,daemon=True).start()
    base=f'http://127.0.0.1:{srv.server_port}/'
with sync_playwright() as pw:
    browser=getattr(pw,a.engine).launch()
    page=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) else r.abort())
    page.goto(base+'index.html',wait_until='domcontentloaded')
    page.wait_for_function("typeof POST_CREW!=='undefined'&&POST_CREW.length===80")
    page.locator('#genre').select_option('드라마')
    page.locator('#budget').select_option('180')
    page.locator('button[onclick="start()"]').click()
    assert page.evaluate("F().postV2.version===2")
    page.locator('[data-sp-offer="SP01"] button').click()
    for i in range(10):
        page.evaluate("""i=>{const f=F(),c=DB.cards.filter(a=>a.year===1995&&a.fee<=5&&!f.cast.some(x=>x&&personKey(x)===personKey(a)))[0];f.draw=1995;f.offer=[c.id];choose(0)}""",i)
        page.locator(f'button[onclick="assign({i})"]').click()
        if page.locator('#modal:not(.hide)').count():page.locator('#modal button').last.click()
    page.locator('#filmTitle').fill('후반 제작 모바일 검수')
    page.locator('form button').click()
    page.evaluate("()=>{const d=DB.directors.find(x=>x.name==='Denis Villeneuve');F().dirOffer=[d.id];selectDirector(0)}")
    page.locator('button[onclick="hireDir(0)"]').click()
    if page.locator('#modal:not(.hide)').count():page.locator('#modal button').last.click()
    def resolve():
        for _ in range(8):
            if page.evaluate("!!directorEventPending(F())"):
                idx=page.evaluate("directorEventPending(F()).options.findIndex(o=>o.cost===0)")
                page.locator(f'[data-director-event-choice="{idx}"]').click()
            elif page.evaluate("d7ConflictPending(F())"):page.locator('[onclick="d7ResolveConflict(0)"]').click()
            elif page.evaluate("svBlocked(F())"):page.locator("[onclick='svEventChoose(1)']").click()
            elif page.evaluate("!!postState(F())?.pending"):
                eid=page.evaluate("postState(F()).pending")
                page.locator('[data-post-event] button').last.click()
                assert page.evaluate("!postState(F()).pending")
            else:break
    def width():
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),page.evaluate('[document.documentElement.scrollWidth,innerWidth]')
    resolve()
    panel=page.locator('[data-post-role="C"]')
    assert panel.locator('[data-post-candidate]').count()==3
    offers=page.evaluate('JSON.stringify(F().postV2.offers.C)')
    page.reload(wait_until='domcontentloaded')
    assert page.evaluate('JSON.stringify(F().postV2.offers.C)')==offers
    panel.locator('[data-post-candidate]').first.locator('button').click()
    panel.locator('[data-post-candidate]').first.get_by_text('일반 계약',exact=False).click()
    assert page.evaluate("F().postV2.contracts.C.id!=='house'")
    width()
    page.locator('button[onclick="scriptChoice(1)"]').click()
    if page.evaluate("F().phase==='script'"):
        resolve();page.locator('button[onclick="scriptChoice(1)"]').click()
    for n in range(5):
        resolve()
        if n==4:
            # Reproducibly exercise coverage after previous fatigue, not a fabricated shot score.
            page.evaluate("styleState(F()).fatigue=Array(10).fill(10);update()")
            page.locator('[data-post-coverage] button').nth(1).click()
            mode=page.evaluate("postProfile(F()).variants[0].mode")
        else:mode=page.evaluate('spSceneModes(F())[0]')
        page.locator(f'button[onclick="shoot({mode})"]').click()
        page.locator('button[onclick="accept()"]').click()
    resolve()
    assert page.evaluate("F().phase==='editFilm'&&F().postV2.coverage==='A'")
    page.locator('[data-post-v2]').wait_for()
    width()
    # Actual UI: crew, edit mode, alternative ending, technical option, test screening.
    for role in ('E','M'):
        panel=page.locator(f'[data-post-role="{role}"]')
        panel.get_by_text('무료 기본 제작팀',exact=True).click()
    page.locator('[onclick=\'postChange("mode",0)\']').click()
    page.locator('[onclick=\'postChange("ending","A")\']').click()
    page.locator('[onclick=\'postChange("enh","music-min")\']').click()
    assert page.evaluate("F().postV2.draft.ending==='A'&&F().postV2.draft.enh.includes('music-min')")
    # Director-specific preview suppression is valid; otherwise run preview and revise.
    preview=page.locator('[onclick="postPreview()"]')
    if preview.is_enabled():
        preview.click();resolve()
        if page.evaluate("!F().postV2.preview") and preview.is_enabled():preview.click();resolve()
        if page.evaluate("!!F().postV2.preview"):
            page.locator('[onclick="postRevise()"]').click()
            assert page.evaluate("F().postV2.revised")
    draft=page.evaluate("JSON.stringify(F().postV2.draft)")
    page.reload(wait_until='domcontentloaded')
    assert page.evaluate("JSON.stringify(F().postV2.draft)")==draft
    width()
    for _ in range(5):
        if page.evaluate("F().phase!=='editFilm'"):break
        resolve()
        page.locator('[data-post-finalize]').click()
    assert page.evaluate("F().phase==='marketing'&&F().postV2.finalized&&F().postV2.delta.reduce((a,b)=>a+b,0)<=1")
    after=page.evaluate("JSON.stringify([F().stats,F().productionCost,F().postV2.ledger])")
    page.reload(wait_until='domcontentloaded')
    assert page.evaluate("JSON.stringify([F().stats,F().productionCost,F().postV2.ledger])")==after
    page.evaluate("delete F().marketingV2;update()")  # Old-market save with Post V2 data retained.
    page.locator('button[onclick="market(1)"]').click()
    page.evaluate("()=>{for(let i=0;i<20&&F().phase==='release';i++){if(F().contract)contract(0);else month()}}")
    assert page.evaluate("F().phase==='done'&&F().performance.length===10")
    page.locator('[data-post-result]').wait_for()
    assert page.locator('[data-post-result]').count()==1
    width()
    page.reload(wait_until='domcontentloaded')
    assert page.evaluate("F().phase==='done'&&F().postV2.finalized&&S.history[0].postV2.finalized")
    assert not errors,errors
    print('POST V2 MOBILE PASS',a.engine,page.evaluate("JSON.stringify({crew:Object.values(F().postV2.contracts),ending:F().postV2.draft.ending,delta:F().postV2.delta,runtime:F().postV2.plan.runtime.total,identity:F().postV2.identity})"),flush=True)
    browser.close()
