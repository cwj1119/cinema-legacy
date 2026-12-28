"""Mobile UI + actor event persistence, cost, retry and existing flow."""
import argparse, threading
from pathlib import Path
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright
p=argparse.ArgumentParser()
p.add_argument('--engine', choices=['chromium','webkit'],default='chromium')
p.add_argument('--url',default='')
p.add_argument('--system-chromium',action='store_true')
args=p.parse_args()
base=args.url.rstrip('/')+'/' if args.url else ''
if not base:
    srv=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(Path(__file__).resolve().parent.parent)))
    threading.Thread(target=srv.serve_forever,daemon=True).start()
    base=f'http://127.0.0.1:{srv.server_port}/'
with sync_playwright() as pw:
    kw={'executable_path':'/usr/bin/chromium','args':['--no-sandbox']} if args.system_chromium else {}
    browser=getattr(pw,args.engine).launch(**kw)
    opts=pw.devices['iPhone 13'] if args.engine=='webkit' else {'viewport':{'width':390,'height':844},'is_mobile':True,'has_touch':True}
    page=browser.new_page(**opts)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    if not args.url:page.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) else r.abort())
    page.goto(base+'index.html?actor-events-v2',wait_until='domcontentloaded')
    assert page.evaluate("DB.cards.length===1865 && AE_PERFORMANCE_V2.size===1777 && DB.cards.every(a=>aeProfile(a)) && [...AE_PERFORMANCE_V2].every(([id,row])=>aeProfile(actor(id)).name===row[2])")
    page.locator('#genre').select_option('범죄')
    page.locator('#budget').select_option('180')
    page.locator('button[onclick="start()"]').click()
    page.evaluate("delete F().postV2;delete F().marketingV2;update()")  # Existing-save compatibility path; V2 is tested separately.
    page.evaluate("delete F().shootV2;save()")
    assert page.evaluate('!!aeState(F())')
    page.locator('[data-sp-offer="SP04"] button').click()
    for i in range(10):
        page.evaluate("""i=>{const f=F(),a=i===2?actor('1992:Steve Buscemi'):DB.cards.find(c=>c.year===1995&&c.fee<=4&&!f.cast.some(x=>x&&personKey(x)===personKey(c)));f.draw=a.year;f.offer=[a.id];choose(0)}""",i)
        assert page.locator('[data-actor-profile]').count()==1
        page.locator(f'button[onclick="assign({i})"]').click()
        if page.locator('#modal:not(.hide)').count():page.locator('#modal button').last.click()
    page.locator('#filmTitle').fill('배우 이벤트 QA')
    page.locator('form button').click()
    page.evaluate("""()=>{F().dirOffer=[DB.directors.find(d=>d.name==='Martin Scorsese').id];selectDirector(0)}""")
    page.locator('button[onclick="hireDir(0)"]').click()
    if page.locator('#modal:not(.hide)').count():page.locator('#modal button').last.click()
    def resolve():
        for _ in range(5):
            if page.evaluate('!!directorEventPending(F())'):
                i=page.evaluate('directorEventPending(F()).options.findIndex(o=>o.cost===0)')
                page.locator(f'[data-director-event-choice="{i}"]').click()
            elif page.evaluate('d7ConflictPending(F())'):page.locator('[onclick="d7ResolveConflict(0)"]').click()
            else:break
    resolve()
    page.locator('button[onclick="scriptChoice(1)"]').click()
    if page.evaluate("F().phase==='script'"):
        resolve();page.locator('button[onclick="scriptChoice(1)"]').click()
    visited=0;retries=0
    for n in range(5):
        resolve()
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        events=page.locator('[data-actor-candidate]')
        if events.count() and not retries:
            detail=events.first
            detail.locator('summary').click()
            c=detail.locator('button:not([disabled])').first
            assert c.count()
            before=page.evaluate('F().productionCost')
            c.click()
            assert page.evaluate('!!F().take.actorEvent && aeState(F()).log.length===1')
            assert page.evaluate('F().productionCost')>=before
            assert page.locator('[data-actor-take]').count()==1
            page.reload(wait_until='domcontentloaded')
            assert page.evaluate('!!F().take.actorEvent && aeState(F()).log.length===1')
            page.locator('button[onclick="retry()"]').click()
            assert page.locator('[data-actor-candidate]').count()==0
            page.locator('button[onclick^="shoot("]').first.click()
            assert page.evaluate('!F().take.actorEvent')
            retries+=1;visited+=1
        elif events.count():
            detail=events.first;detail.locator('summary').click()
            detail.locator('button:not([disabled])').first.click();visited+=1
        else:page.locator('button[onclick^="shoot("]').first.click()
        page.locator('button[onclick="accept()"]').click()
    resolve()
    assert visited>=1 and retries==1
    page.locator('button[onclick="editFilm(1)"]').click()
    page.locator('button[onclick="market(1)"]').click()
    for _ in range(20):
        if page.evaluate("F().phase==='done'"):break
        if page.evaluate('!!F().contract'):page.locator('button[onclick="contract(0)"]').click()
        else:page.locator('button[onclick="month()"]').click()
    assert page.evaluate("F().phase==='done' && F().scenes.length===5 && F().months.length===12")
    assert page.locator('[data-actor-log]').count()==1
    assert not errors,errors
    print(args.engine,'mobile PASS',page.evaluate('JSON.stringify({events:aeState(F()).log,score:F().result.score})'))
    browser.close()
