"""Post V2 on mobile Chromium and WebKit; real UI controls, seeded film fixture."""
import argparse, threading
from pathlib import Path
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright
p=argparse.ArgumentParser()
p.add_argument('--engine',choices=['chromium','webkit'],default='chromium')
p.add_argument('--url',default='')
p.add_argument('--crew-case',choices=['standard','tight-paid','tight-free','tight-premium'],default='standard')
p.add_argument('--executable',default='')
a=p.parse_args()
base=a.url.rstrip('/')+'/' if a.url else ''
if not base:
    srv=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(Path(__file__).resolve().parent.parent)))
    threading.Thread(target=srv.serve_forever,daemon=True).start()
    base=f'http://127.0.0.1:{srv.server_port}/'
with sync_playwright() as pw:
    browser=getattr(pw,a.engine).launch(**({'executable_path':a.executable} if a.executable else {}))
    page=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) else r.abort())
    page.goto(base+'index.html',wait_until='domcontentloaded')
    page.wait_for_function("typeof POST_CREW!=='undefined'&&POST_CREW.length===130")
    page.locator('#genre').select_option('드라마')
    page.locator('#budget').select_option('180' if a.crew_case=='standard' else '70')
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
    if a.crew_case!='standard':
        # Valid equivalent maxed-out casting-budget save; leave all other production state intact.
        page.evaluate("""()=>{const f=F();f.cast[0].fee+=f.budget-f.spent;f.spent=f.budget;F().postV2.seed=42;update()}""")
        assert page.evaluate('directorEventAvailableBudget(F())===directorEventBudgetCap(F())')
    if a.crew_case=='tight-premium':
        assert page.evaluate("postAvailable(F(),'crew')===3.25&&postAvailable(F(),'post')===3")
        chosen=page.evaluate('''()=>{const f=F(),p=['C','E','M'].map(r=>postOffers(f,r).map(id=>POST_CREW_MAP.get(id)));let best=null;for(const c of p[0])for(const e of p[1])for(const m of p[2]){const a=[c,e,m],fee=a.reduce((n,x)=>n+postFee(f,x),0),score=a.reduce((n,x)=>n+x.ovr,0);if(fee<=postAvailable(f,'crew')+1e-8&&(!best||score>best.score))best={ids:a.map(x=>x.id),fee,score}}return best}''')
        assert chosen['fee']>1.25
        assert '3.25' in page.locator('[data-post-budget="crew"]').inner_text()
    panel=page.locator('[data-post-role="C"]')
    assert panel.locator('[data-post-candidate]').count()==5
    offers=page.evaluate('JSON.stringify(F().postV2.offers.C)')
    page.reload(wait_until='domcontentloaded')
    assert page.evaluate('JSON.stringify(F().postV2.offers.C)')==offers
    def hire(role,paid):
        panel=page.locator(f'[data-post-role="{role}"]')
        before=page.evaluate('F().productionCost||0')
        if paid:
            candidate=panel.locator(f'[data-post-candidate="{chosen["ids"][["C","E","M"].index(role)]}"]') if a.crew_case=='tight-premium' else panel.locator('[data-post-candidate]').first
            candidate.get_by_text('상세 및 계약 조건',exact=True).tap()
            assert candidate.get_by_text('상세 닫기',exact=True).is_visible()
            button=candidate.locator('[data-post-hire="normal"]')
            assert button.is_enabled(), panel.inner_text()
            button.tap()
        else:
            assert panel.locator('[data-post-hire="house"]').is_enabled()
            panel.locator('[data-post-hire="house"]').tap()
        contract=page.evaluate(f'F().postV2.contracts.{role}')
        assert (contract['id']!='house')==paid
        assert abs(page.evaluate('F().productionCost||0')-before-contract['fee'])<.011
        page.reload(wait_until='domcontentloaded')
        assert page.evaluate(f'F().postV2.contracts.{role}')==contract
    hire('C',a.crew_case!='tight-free')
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
        hire(role,a.crew_case in ('tight-paid','tight-premium'))
    if a.crew_case=='tight-premium':
        assert abs(page.evaluate("postSpent(F(),'crew')")-chosen['fee'])<.011
        assert page.evaluate("postAvailable(F(),'crew')>=0")
        assert '3.0' in page.locator('[data-post-budget="post"]').inner_text()
    page.locator('[onclick=\'postChange("mode",0)\']').click()
    page.locator('[onclick=\'postChange("ending","A")\']').click()
    page.locator('[onclick=\'postChange("enh","music-min")\']').click()
    assert page.evaluate("F().postV2.draft.ending==='A'&&F().postV2.draft.enh.includes('music-min')")
    page.get_by_role('button',name='음향 · 명료형',exact=False).tap()
    assert page.evaluate("F().postV2.draft.enh.includes('sound-clear')")
    page.get_by_role('button',name='음향 · 무료 기본 작업',exact=False).tap()
    assert page.evaluate("!F().postV2.draft.enh.includes('sound-clear')")
    if a.crew_case=='tight-premium':
        # Two paid departments + final cut, not a free-only smoke test.
        page.get_by_role('button',name='음악 · 선율형',exact=False).tap()
        page.get_by_role('button',name='음향 · 몰입형',exact=False).tap()
        assert page.evaluate("F().postV2.draft.enh.includes('music-mel')&&F().postV2.draft.enh.includes('sound-impact')")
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
    print('POST V2 MOBILE PASS',a.engine,a.crew_case,page.evaluate("JSON.stringify({crew:Object.values(F().postV2.contracts),ending:F().postV2.draft.ending,delta:F().postV2.delta,runtime:F().postV2.plan.runtime.total,identity:F().postV2.identity})"),flush=True)
    browser.close()
