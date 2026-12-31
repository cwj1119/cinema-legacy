"""Touch casting and dated genre evidence on deployed mobile Chromium/WebKit."""
import argparse,threading
from pathlib import Path
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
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
    opts=pw.devices['iPhone 13'] if a.engine=='webkit' else {'viewport':{'width':390,'height':844},'is_mobile':True,'has_touch':True}
    page=browser.new_page(**opts)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) else r.abort())
    page.goto(base+'index.html?genre-v2',wait_until='domcontentloaded')
    page.wait_for_function("typeof AGV2_DATA!=='undefined'&&Object.keys(AGV2_DATA).length===1865")
    page.locator('#genre').select_option('로맨스')
    page.locator('#budget').select_option('180')
    page.locator('button[onclick="start()"]').tap()
    page.locator('[data-sp-offer] button').first.tap()
    for yr,romance in [(1994,76),(2004,94),(2020,94)]:
        page.evaluate("y=>{const f=F();f.draw=y;f.offer=[y+':Jim Carrey'];update()}",yr)
        page.locator('button[onclick="choose(0)"]').tap()
        summary=page.locator('#assignment .genreDetail summary')
        summary.tap()
        assert str(yr) in summary.inner_text()
        matrix=page.locator('#assignment .genreMatrix')
        assert matrix.locator(':scope > div').count()==17
        row=matrix.locator(':scope > div').filter(has=page.get_by_text('로맨스',exact=True))
        assert row.locator('b').inner_text()==str(romance),(yr,row.inner_text())
        assert ('Eternal Sunshine' in row.inner_text())==(yr>=2004)
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        if yr<2020:page.locator('#assignment button[onclick="F().selected=null;update()"]').tap()
    page.locator('button[onclick="assign(0)"]').tap()
    assert page.evaluate("F().cast[0].id==='2020:Jim Carrey'&&genreFit(F().cast[0],F())===94")
    spent=page.evaluate('F().spent')
    page.reload(wait_until='domcontentloaded')
    assert page.evaluate("F().cast[0].id==='2020:Jim Carrey'&&genreFit(F().cast[0],F())===94")
    assert page.evaluate('F().spent')==spent
    assert not errors,errors
    print(a.engine,'touch evidence, casting, reload, budget passed')
    browser.close()
