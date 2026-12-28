"""Director decisions integrated regression using actual mobile game controls."""
import argparse, threading
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
p=argparse.ArgumentParser()
p.add_argument('--engine',choices=['chromium','webkit'],default='chromium')
a=p.parse_args()
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(Path(__file__).resolve().parent.parent)))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/'
with sync_playwright() as pw:
    browser=getattr(pw,a.engine).launch()
    page=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.route('**/*',lambda r:r.continue_() if r.request.url.startswith(url) else r.abort())
    page.goto(url+'?preview=directorCards',wait_until='domcontentloaded')
    page.wait_for_function("typeof DIRECTOR_DECISIONS_V2==='object'")
    page.locator('#app .photoChoice').first.click()
    page.locator('[data-d7-profile]').wait_for()
    if page.locator('#modal:not(.hide)').count():
        page.locator('#modal button').last.click()
    page.evaluate("""() => {
      const a=(v,m)=>{if(!v)throw Error(m)};
      const d=DB.directors.find(x=>x.name==='Martin Scorsese'),cs=[...new Map(DB.cards.map(c=>[personKey(c),c])).values()].slice(0,10);
      S.sound=false;view='game';S.film={title:'전략 검수',genre:'범죄',subGenre:'드라마',genreSystemVersion:1,budget:400,spent:30,cast:cs.map((c,i)=>({...c,stats:c.stats.map(v=>Math.min(v,60)),slot:i})),phase:'director',dirOffer:[d.id],dirSelected:d.id,active:[],scenes:[],take:null,retakes:0,skill:false,productionCost:0,months:[],contracts:[],awards:[],contractRevenue:0,productionEra:2020};
      hireDir(0);a(d7State(F())&&d7Fusion(F())===2,'new state and hybrid');closeModal();
      window.__resolveVanillaEvent=()=>{const e=directorEventPending(F());if(e)directorEventChoose(e.options.findIndex(o=>o.cost===0),e.id)};
    }""")
    page.locator('[onclick="d7ChooseScale(2)"]').click()
    page.evaluate("""() => {
      const a=(v,m)=>{if(!v)throw Error(m)};a(d7State(F()).scale===2&&d7BaseCost(F())===eraMoney(45,F()),'scale button');
      scriptChoice(1);if(directorEventPending(F())){__resolveVanillaEvent();scriptChoice(1)}
      a(F().phase==='shoot','script');
      const old=Math.random;Math.random=()=>.5;try{shoot(d7Profile(F().director).mode)}finally{Math.random=old}
      a(F().take&&!F().take.directorTrait,'first take');a(d7SkillAvailable(F()),'skill available: '+JSON.stringify({take:F().take.score,genre:F().take.directorGenreBonus,mode:F().take.mode,expected:d7Profile(F().director).mode,budget:directorEventAvailableBudget(F())}));
    }""")
    page.locator('[data-d7-skill]').click()
    page.evaluate("""() => {
      const a=(v,m)=>{if(!v)throw Error(m)},f=F();a(f.skill&&d7State(f).skill,'skill tapped');
      const cost=f.productionCost;skill();a(f.productionCost===cost,'double use blocked');
      accept();__resolveVanillaEvent();
      let offered=false;
      for(let n=1;n<4;n++){
       if(d7ConflictPending(f)){offered=true;break}
       const old=Math.random;Math.random=()=>.5;try{shoot(0)}finally{Math.random=old}
       a(f.take,'next shot');
       f.productionStyle.fatigue=f.cast.map(()=>100);accept();__resolveVanillaEvent();
       if(d7ConflictPending(f)){offered=true;break}
      }
      a(offered&&d7ConflictPending(f),'conflict offered');
    }""")
    page.locator('[data-d7-conflict] [onclick="d7ResolveConflict(1)"]').click()
    page.evaluate("""() => {
      const a=(v,m)=>{if(!v)throw Error(m)},f=F();a(!d7ConflictPending(f)&&d7State(f).conflict.choice===1,'conflict clicked');
      for(let i=f.scenes.length;i<5;i++){__resolveVanillaEvent();shoot(0);a(f.take,'continued shoot');accept();__resolveVanillaEvent();}
      a(f.phase==='editFilm','edit');
    }""")
    page.locator('[onclick="editFilm(3)"]').click()
    page.locator('[onclick="d7ChooseFestival(\'V\')"]').click()
    page.locator('[onclick="market(1)"]').click()
    result=page.evaluate("""() => {
      const a=(v,m)=>{if(!v)throw Error(m)},f=F(),st=d7State(f);a(st.edit.festivalCut&&st.festival==='V','festival and edit');
      a(Math.abs(f.cost-(f.spent+d7BaseCost(f)+f.productionCost+f.marketingCost))<.011,'cost once');
      for(let i=0;i<20&&f.phase==='release';i++){if(f.contract)contract(0);else month()}
      a(f.phase==='done'&&f.months.length===12&&f.result,'complete');
      return {scale:st.scale,skill:st.skill.name,conflict:st.conflict.choice,festival:st.festival,runtime:st.edit.runtime,result:f.result.score}
    }""")
    assert not errors,errors
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    print('DIRECTOR DECISIONS MOBILE PASSED',a.engine,result,flush=True)
    browser.close()
