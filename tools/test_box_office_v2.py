"""Marketing V2 end-to-end mobile Chromium / WebKit through real editing and release."""
import argparse, threading
from pathlib import Path
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright
p=argparse.ArgumentParser()
p.add_argument('--engine',choices=['chromium','webkit'],default='chromium')
p.add_argument('--url',default='')
p.add_argument('--career',action='store_true')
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
    page.wait_for_function("typeof POST_CREW!=='undefined'&&POST_CREW.length===130")
    page.locator('#genre').select_option('드라마')
    page.locator('[data-cl-studio]').wait_for()
    if a.career:
        page.locator("""[onclick='clChooseMode("career")']""").tap()
        assert page.evaluate("S.studioV3.mode==='career'&&S.studioV3.cash===300")
    page.locator('#budget').select_option('70' if a.career else '180')
    page.locator('button[onclick="start()"]').click()
    assert page.evaluate("F().postV2.version===2")
    assert page.evaluate('!!F().studioV3')==a.career
    page.locator('[data-sp-offer="SP01"] button').click()
    for i in range(10):
        page.evaluate("""i=>{const f=F(),c=DB.cards.filter(a=>a.year===1995&&a.fee<=5&&!f.cast.some(x=>x&&personKey(x)===personKey(a)))[0];f.draw=1995;f.offer=[c.id];choose(0)}""",i)
        page.locator(f'button[onclick="assign({i})"]').click()
        if page.locator('#modal:not(.hide)').count():page.locator('#modal button').last.click()
    page.locator('#filmTitle').fill('마케팅 배급 모바일 검수')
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
    page.locator('[data-rw-panel]').wait_for()
    before_rw=page.evaluate('F().productionCost')
    page.locator('[data-rw-choice="1"]').tap()
    assert page.evaluate('F().screenplay.rewriteV4.choice===1 && F().productionCost>0')
    rewrite=page.evaluate('JSON.stringify(F().screenplay.rewriteV4)')
    page.reload(wait_until='domcontentloaded')
    assert page.evaluate('JSON.stringify(F().screenplay.rewriteV4)')==rewrite
    assert page.evaluate('F().directorDecisions.ledger.filter(x=>x.kind==="rewrite").length===1')
    panel=page.locator('[data-post-role="C"]')
    assert panel.locator('[data-post-candidate]').count()==5
    offers=page.evaluate('JSON.stringify(F().postV2.offers.C)')
    page.reload(wait_until='domcontentloaded')
    assert page.evaluate('JSON.stringify(F().postV2.offers.C)')==offers
    panel.locator('[data-post-reroll]').tap()
    assert panel.locator('[data-post-reroll]').is_disabled()
    assert not set(__import__('json').loads(offers)) & set(page.evaluate('F().postV2.offers.C'))
    panel.locator('[data-post-candidate]').first.get_by_text('상세 및 계약 조건',exact=True).click()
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
    page.locator('[data-marketing-v2]').wait_for()
    assert page.evaluate("F().marketingV2.version===2&&F().marketingV2.snapshot.stats.length===5")
    frozen=page.evaluate("JSON.stringify([F().stats,F().performance,F().postV2])")
    assert page.locator('[data-md-field="year"]').count()==0
    assert page.evaluate("F().boxOfficeV2.rivals.length===8")
    page.locator('[data-md-field="month"]').select_option('3')
    page.locator('[onclick="mdBid()"]').click()
    page.locator('[data-md-offer="SELF"]').wait_for()
    assert page.evaluate("F().marketingV2.timeless&&F().marketingV2.snapshot.era===1")
    offers=page.evaluate("JSON.stringify(F().marketingV2.offers)")
    page.reload(wait_until='domcontentloaded')
    assert page.evaluate("JSON.stringify(F().marketingV2.offers)")==offers
    page.locator('[data-md-offer="SELF"] button').click()
    page.locator('[data-md-field="plan"]').select_option('platform')
    # All three festivals through actual touch controls, using a deterministic accepted seed.
    mark=page.evaluate("JSON.stringify(F())")
    for fid,label in [(1,'황금곰상'),(2,'황금종려상'),(3,'황금사자상')]:
        if fid!=1:page.evaluate("(saved)=>{S.film=JSON.parse(saved);update()}",mark)
        page.evaluate("(i)=>{const s=mdState(F());while(mdHash(s.seed,'festival:'+i)>=fvProbability(F(),i))s.seed++;update()}",fid)
        button=page.locator(f'[data-fv-entry] [onclick="mdFestApply({fid})"]')
        assert button.is_enabled()
        button.tap()
        assert page.evaluate("F().marketingV2.plan==='platform' && F().awardsV2.festival.selected")
        page.locator('[data-fv-brief]').wait_for()
        page.locator('[data-awards-v2] [onclick="awAdvance()"]').tap()
        page.locator('[data-awards-v2] [onclick="awAdvance()"]').tap()
        assert page.evaluate("Object.keys(F().awardsV2.festival.categories).at(-1)==='picture'")
        assert page.evaluate("new Set(Object.values(F().awardsV2.festival.categories).map(x=>x.winner)).size===Object.keys(F().awardsV2.festival.categories).length")
        if fid==2:
            page.evaluate("F().awardsV2.festival.revealIndex=Object.keys(F().awardsV2.festival.categories).length-1;update()")
            assert page.locator('[data-aw-stage] h2').inner_text()==label
            page.locator('[onclick="awReveal()"]').tap()
            page.locator('.aw-winner').wait_for(timeout=7000)
        page.locator('[onclick="awSkip()"]').tap()
        assert label in page.locator('[data-awards-v2]').inner_text()
        page.locator('[data-awards-v2] [onclick="awAdvance()"]').tap()
        assert page.evaluate("F().awardsV2.festival.stage==='done'")
        width()
    page.reload(wait_until='domcontentloaded')
    assert page.evaluate("F().awardsV2.festival.id===3 && F().awardsV2.festival.stage==='done'")
    page.locator('[onclick="mdPreset(0)"]').click()
    assert page.evaluate("F().marketingV2.campaigns.length>0")
    rights=page.locator('details').filter(has=page.get_by_text('해외 지역 판권 및 후속 창구',exact=True))
    rights.locator('summary').click()
    page.locator("""[onclick='mdRegion(1,"fixed")']""").click()
    page.locator("""[onclick='mdFollow(0,"tv","fixed")']""").click()
    width()
    saved=page.evaluate("JSON.stringify(F().marketingV2)")
    page.reload(wait_until='domcontentloaded')
    assert page.evaluate("JSON.stringify(F().marketingV2)")==saved
    for _ in range(5):
        if page.evaluate("F().phase!=='marketing'"):break
        if page.locator('[data-md-event]').count():page.locator('[data-md-event] button').last.click()
        page.locator('[onclick="mdLock()"]').click()
    assert page.evaluate("F().phase==='release'&&F().marketingV2.locked")
    assert page.evaluate("JSON.stringify([F().stats,F().performance,F().postV2])")==frozen
    before=page.evaluate("JSON.stringify(F().marketingV2.rightsLedger)")
    page.reload(wait_until='domcontentloaded')
    assert page.evaluate("JSON.stringify(F().marketingV2.rightsLedger)")==before
    width()
    page.locator('[data-cl-weekly]').wait_for()
    assert page.locator('[data-cl-reviews]').count()==1
    assert page.locator('[data-cl-action]').count()==8
    before_week=page.evaluate('mdTotal(F())')
    paid_action=page.locator('[data-cl-action="talk"] button')
    assert paid_action.is_enabled()
    paid_action.tap()
    assert page.evaluate('F().releaseV3.decisions.length===1&&F().releaseV3.decisions[0].id==="talk"')
    page.locator('[data-fv-feedback]').wait_for()
    assert page.evaluate('F().releaseFeedbackV4.entries[0].expected.total>=0')
    after_week=page.evaluate('mdTotal(F())')
    assert after_week>before_week
    page.evaluate('clDecide("talk",0)')
    assert page.evaluate('mdTotal(F())')==after_week
    page.reload(wait_until='domcontentloaded')
    assert page.locator('[data-cl-selected]').count()==1
    assert page.evaluate('F().releaseV3.decisions.length===1')
    page.locator('[data-md-release] [onclick="month()"]').tap()
    assert page.evaluate('F().releaseFeedbackV4.entries[0].weeks.length===1 && F().releaseFeedbackV4.entries[0].weeks[0].total===F().boxOfficeV2.rows[0].total')
    assert '실제 누적 추가 매출' in page.locator('[data-fv-feedback]').inner_text()
    played_ceremony=False
    for _ in range(150):
        if page.evaluate("F().phase==='done'"):break
        if page.locator('[data-awards-v2]').count():
            if page.locator('[onclick="awAct(0)"]').count():
                paid=page.locator('[onclick="awAct(3)"]')
                if paid.count() and paid.is_enabled():paid.tap()
                else:page.locator('[onclick="awAct(0)"]').tap()
                previous=page.evaluate('JSON.stringify(F().awardsV2)')
                page.reload(wait_until='domcontentloaded')
                assert page.evaluate('JSON.stringify(F().awardsV2)')==previous
            elif page.locator('[data-aw-stage]').count():
                if not played_ceremony:
                    page.locator('[onclick="awReveal()"]').tap()
                    page.locator('[data-aw-envelope]').wait_for()
                    assert not page.locator('.aw-winner').count()
                    page.locator('.aw-winner').wait_for(timeout=7000)
                    assert page.locator('[data-aw-nominee]').count()==5
                    page.reload(wait_until='domcontentloaded')
                    assert page.locator('.aw-winner').count()==1
                    played_ceremony=True
                page.locator('[onclick="awSkip()"]').tap()
            else:page.locator('[data-awards-v2] [onclick="awAdvance()"]').tap()
            width()
            continue
        if page.locator('[data-bx-event]').count():
            page.locator('[data-bx-event] button').last.tap()
            assert page.evaluate('F().releaseFeedbackV4.entries.at(-1).id.startsWith("event:")')
        if page.locator('[data-md-later]').count():page.locator('[data-md-later] button').first.click()
        page.locator('[data-md-release] [onclick="month()"]').click()
    assert played_ceremony
    assert page.evaluate("F().phase==='done'&&F().months.length===12&&F().result&&F().marketingV2.settlement&&F().boxOfficeV2.week===26")
    page.locator('[data-bx-result]').wait_for()
    width()
    page.reload(wait_until='domcontentloaded')
    assert played_ceremony
    assert page.evaluate("F().phase==='done'&&F().marketingV2.settlement&&S.history[0].marketingV2.stage==='done'")
    assert page.evaluate('Object.keys(F().awardsV2.rounds).length===9 && F().awardsV2.spent<=8')
    assert page.locator('[data-cl-legacy]').count()==1
    if a.career:
        assert page.evaluate("S.studioV3.catalog.length===1&&S.studioV3.ledger.filter(x=>x.key.endsWith(':film')).length===1")
        budget=page.evaluate('S.studioV3.cash')
        page.reload(wait_until='domcontentloaded')
        assert page.evaluate('S.studioV3.cash')==budget
        for _ in range(5):page.locator('[onclick="clWaitYear()"]').tap()
        assert page.evaluate('S.studioV3.catalog[0].legacy.checkpoints.some(x=>x.age===5)')
        page.locator('[onclick^="clSelectSequel("]').first.tap()
        assert page.evaluate('S.studioV3.sequel===S.studioV3.catalog[0].id')
        page.locator('[onclick="next()"]').tap()
        assert page.locator('[data-cl-studio]').count()==1
        page.locator('#budget').select_option('45')
        if page.evaluate('clCanStart(clStudio(),45)'):
            page.locator('[onclick="start()"]').tap()
            assert page.evaluate('F().studioV3.parent===S.studioV3.catalog[0].id')
        page.get_by_role('button',name='명예의 전당',exact=True).tap()
    else:
        page.locator('[onclick="clLegacyPreview(10)"]').tap()
        assert page.evaluate('F().legacyV3.checkpoints.length===2&&!S.studioV3')
        page.get_by_role('button',name='명예의 전당',exact=True).tap()
    page.locator('[data-awards-career]').wait_for()
    width()
    assert not errors,errors
    print('BOX OFFICE V2 MOBILE PASS',a.engine,page.evaluate("JSON.stringify({distributor:S.history[0].marketingV2.selected,rights:S.history[0].marketingV2.rightsLedger.length,profit:S.history[0].result.profit,months:S.history[0].months.length})"),flush=True)
    browser.close()
