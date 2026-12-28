"""Director production style regression; mobile Chromium and WebKit when installed."""
import argparse, json, os, threading
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from playwright.sync_api import sync_playwright
p=argparse.ArgumentParser()
p.add_argument('--url',default='')
p.add_argument('--engine',choices=['chromium','webkit'],default='chromium')
p.add_argument('--executable',default='')
args=p.parse_args()
if not args.url:
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(Path(__file__).resolve().parent.parent)))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    args.url=f'http://127.0.0.1:{server.server_port}/'
base=args.url.rstrip('/')+'/'
with sync_playwright() as p:
    engine=getattr(p,args.engine)
    browser=engine.launch(**({'executable_path':args.executable} if args.executable else {}))
    page=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,device_scale_factor=3)
    page.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) else r.abort())
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(base+'?preview=directorCards',wait_until='domcontentloaded')
    page.wait_for_function("typeof DIRECTOR_STYLE_V1 !== 'undefined'")
    page.locator('#app .photoChoice').first.click()
    page.locator('#galleryDetail [data-style-profile]').wait_for()
    assert page.locator('#galleryDetail [data-style-profile] .cinemaStat').count()==8
    result=page.evaluate("""() => {
      const assert=(v,m)=>{if(!v)throw Error(m)};
      const ds=DB.directors;
      assert(ds.length===132&&Object.keys(DIRECTOR_STYLE_V1).length===132,'director count');
      assert(new Set(ds.map(x=>directorStyle(x).v.join(','))).size===132,'unique vectors');
      for(const d of ds){
        let s=directorStyle(d);
        assert(s.v.length===8&&s.v.every(v=>Number.isInteger(v)&&v>=0&&v<=100)&&s.note&&s.name,d.name);
        const doc=new DOMParser().parseFromString(cinemaDetail(d,dst),'text/html');
        assert(doc.querySelectorAll('[data-style-profile] .cinemaStat').length===8,'card '+d.name);
        assert(doc.querySelectorAll('[data-director-trait]').length===2,'traits '+d.name);
      }
      assert(!cinemaDetail(DB.cards[0],ast).includes('data-style-profile='),'actor unaffected');
      const cast=DB.cards.filter((x,i,a)=>a.findIndex(y=>y.name===x.name)===i).slice(0,10).map((x,i)=>({...x,slot:i}));
      const make=d=>({title:'제작 스타일 검증',genre:'드라마',subGenre:'',genreSystemVersion:1,budget:200,spent:30,cast:cast.map(x=>({...x})),phase:'director',dirOffer:[d.id],dirSelected:d.id,active:[],scenes:[],take:null,retakes:0,skill:false,productionCost:0,months:[],awards:[],contractRevenue:0,productionEra:2020});
      const run=(name,plan,rest)=>{
        const d=ds.find(x=>x.name===name);
        S.film=make(d);view='game';S.sound=false;
        hireDir(0);
        // Isolate the original style formula; dedicated event regression covers new choices.
        delete F().directorEventState;
        delete F().directorDecisions;
        assert(F().phase==='script'&&styleState(F()),'hire '+name);
        styleChoosePrep(plan);
        assert(F().productionCost===0,'no premature cost');
        scriptChoice(1);
        const st=styleState(F());
        assert(st.log.length===2&&st.days>0&&st.cost>0,'prep');
        for(let n=0;n<5;n++){
          if(n===1&&rest&&Math.max(...st.fatigue)>0){
            const prev=st.fatigue.slice(),days=st.days;
            styleRest();styleRest();
            assert(st.days===days+1&&st.fatigue.every((v,i)=>v===Math.max(0,prev[i]-25)),'once rest');
          }
          const prev=st.cost;
          shoot(3);
          assert(F().take&&st.cost>prev,'take cost');
          assert(F().take.styleFatiguePenalty.every(n=>n>=0&&n<=3),'fatigue cap');
          if(n===0){const v=F().productionCost,price=styleRetryCost(F());retry();assert(Math.abs(F().productionCost-v-price)<1e-6,'retry cost');shoot(3)}
          accept();
        }
        assert(F().phase==='editFilm'&&st.fatigue.every(v=>v>=0&&v<=100),'shoot complete');
        editFilm(2);market(1);
        assert(F().phase==='release','release');
        assert(Math.abs(F().cost-(F().spent+eraMoney(25,F())+F().productionCost+F().marketingCost))<.011,'cost total');
        assert(st.log.some(x=>x.stage==='edit')&&st.log.some(x=>x.stage==='market'),'post stages');
        assert(document.querySelector('[data-style-panel]'),'release panel');
        const total=st.log.reduce((s,x)=>s+x.cost,0);
        assert(Math.abs(total-st.cost)<.011,'style ledger');
        return {name,plan,days:st.days,cost:st.cost,maxFatigue:Math.max(...st.fatigue),meanFatigue:avg(st.fatigue),events:st.log.length};
      };
      const old=Math.random;Math.random=()=>.5;
      try{
        let a=run('David Fincher',0,false),b=run('David Fincher',2,true),c=run('Clint Eastwood',0,false);
        assert(a.days!==c.days&&a.cost!==c.cost,'director strategy distinction');
        assert(b.meanFatigue<a.meanFatigue,'prep/rest benefit');
        const d=ds[0];S.film=make(d);S.film.director=d;S.film.phase='script';
        scriptChoice(1);shoot(0);assert(F().take.styleFatiguePenalty.every(x=>x===0)&&!styleState(F()),'legacy save safe');
        return {directors:ds.length,values:ds.length*8,scenarios:[a,b,c]};
      }finally{Math.random=old}
    }""")
    assert not errors,errors
    print('DIRECTOR STYLE VALIDATION PASSED',args.engine,json.dumps(result,ensure_ascii=False),flush=True)
    browser.close()
