"""Director event data and actual game-handler regression, desktop/mobile Chromium/WebKit."""
import argparse, json, threading
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
parser=argparse.ArgumentParser()
parser.add_argument('--url',default='')
parser.add_argument('--engine',choices=['chromium','webkit'],default='chromium')
args=parser.parse_args()
if not args.url:
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(Path(__file__).resolve().parent.parent)))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    args.url=f'http://127.0.0.1:{server.server_port}/'
base=args.url.rstrip('/')+'/'
with sync_playwright() as p:
    browser=getattr(p,args.engine).launch()
    page=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,device_scale_factor=3)
    errors=[]
    page.on('pageerror', lambda e:errors.append(str(e)))
    page.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) else r.abort())
    page.goto(base+'?preview=directorCards',wait_until='domcontentloaded')
    page.wait_for_function("typeof DIRECTOR_EVENTS_V1==='object'&&typeof DIRECTOR_STYLE_V1==='object'")
    page.locator('#app .photoChoice').first.click()
    page.locator('[data-director-event-catalogue]').wait_for()
    page.evaluate("""() => {
      const a=(ok,m)=>{if(!ok)throw Error(m)};
      const ds=DB.directors,all=Object.values(DIRECTOR_EVENTS_V1).flat();
      a(ds.length===132&&Object.keys(DIRECTOR_EVENTS_V1).length===132&&all.length===414,'director/event count');
      a(new Set(all.map(e=>e.id)).size===414&&all.reduce((n,e)=>n+e.options.length,0)===828,'unique IDs and options');
      a(Object.values(DIRECTOR_STYLE_V1).flatMap(x=>x.v).length===1056&&Object.values(DIRECTOR_TRAITS_V1).flat().length===264,'legacy count');
      const cast=DB.cards.filter((x,i,l)=>l.findIndex(y=>y.name===x.name)===i).slice(0,10).map((x,i)=>({...x,slot:i}));
      window.__makeEventFilm=(d,budget=250)=>({title:'이벤트 검수',genre:'드라마',subGenre:'',genreSystemVersion:1,budget,spent:30,cast:cast.map(x=>({...x})),phase:'director',dirOffer:[d.id],dirSelected:d.id,active:[],scenes:[],take:null,retakes:0,skill:false,productionCost:0,months:[],contracts:[],awards:[],contractRevenue:0,productionEra:2020});
      for(const d of ds){
       const list=directorEvents(d);a(list.length===3||list.length===4,d.name);
       a(new Set(list.map(e=>e.phase)).size===3,'phase coverage '+d.name);
       const doc=new DOMParser().parseFromString(cinemaDetail(d,dst),'text/html');
       a(doc.querySelectorAll('[data-director-event-entry]').length===list.length,'card '+d.name);
       a(doc.querySelectorAll('[data-style-profile] .cinemaStat').length===8&&doc.querySelectorAll('[data-director-trait]').length===2,'existing card '+d.name);
       for(const e of list){
        a(e.options.length===2&&e.options.some(o=>o.cost===0)&&e.options.every(o=>o.cost>=0&&o.days>=0&&o.fatigue>=-18&&o.fatigue<=8&&o.integrity>=-1&&o.integrity<=2),'options '+e.id);
        const f=__makeEventFilm(d);f.director=d;styleInit(f);directorEventInit(f);
        f.phase=e.phase==='사전 제작'?'script':e.phase==='촬영'?'shoot':'editFilm';
        const n=f.phase==='script'?0:f.phase==='shoot'?2:5;
        f.scenes=Array.from({length:n},()=>({score:e.triggerCode==='S3'||e.triggerCode==='E0'?85:78,mode:3,individual:[{score:60},{score:82}]}));
        f.productionStyle.fatigue=f.cast.map(()=>50);f.productionStyle.plan=1;f.directorEventState.lastRetakes=e.triggerCode==='S3'?0:1;
        a(directorEventEligible(f,e),'trigger '+e.id);
        f.directorEventState.log.push({id:e.id,phase:e.phase,integrity:1});
        a(!directorEventEligible(f,e),'once per phase '+e.id);
       }
      }
      a(!cinemaDetail(DB.cards[0],ast).includes('data-director-event-catalogue'),'actor unaffected');
      const f=__makeEventFilm(ds[0]);f.director=ds[0];styleInit(f);f.phase='script';
      a(!directorEventState(f)&&!directorEventOffer(f),'legacy saved game');
      S.sound=false;view='game';S.film=__makeEventFilm(ds.find(d=>d.name==='David Fincher'),70);hireDir(0);F().spent=F().budget;styleChoosePrep(1);
      a(directorEventAvailableBudget(F())>0,'fully spent cast budget independent');a(!!directorEventPending(F()),'prep offered');a(F().productionCost===0,'no premature event cost');
    }""")
    # Real mobile control: choose the paid or free option, then invoke normal game logic.
    if page.locator('#modal:not(.hide)').count():
        page.locator('#modal button').last.tap()
    assert page.locator('[data-director-event-budget]').is_visible()
    assert page.locator('[data-director-event] [data-director-event-choice="0"]').is_enabled()
    page.locator('[data-director-event] [data-director-event-choice="0"]').tap()
    page.evaluate("history.replaceState(null,'',location.pathname)")
    page.reload(wait_until='domcontentloaded')
    page.wait_for_function("typeof directorEventSpent==='function'&&F()?.directorEventState?.log?.length===1")
    result=page.evaluate("""() => {
      const a=(ok,m)=>{if(!ok)throw Error(m)},f=F(),st=directorEventState(f),ops=styleState(f);
      const cast=DB.cards.filter((x,i,l)=>l.findIndex(y=>y.name===x.name)===i).slice(0,10).map((x,i)=>({...x,slot:i}));
      window.__makeEventFilm=(d,budget=250)=>({title:'이벤트 검수',genre:'드라마',subGenre:'',genreSystemVersion:1,budget,spent:30,cast:cast.map(x=>({...x})),phase:'director',dirOffer:[d.id],dirSelected:d.id,active:[],scenes:[],take:null,retakes:0,skill:false,productionCost:0,months:[],contracts:[],awards:[],contractRevenue:0,productionEra:2020});
      a(st.log.length===1&&!directorEventPending(f),'prep click');let p=st.log[0];
      a(p.cost===1.27&&ops.days===3&&f.productionCost===p.cost,'approved Fincher prep amounts');a(directorEventSpent(f)===p.cost&&directorEventAvailableBudget(f)===roundMoney(directorEventBudgetCap(f)-p.cost),'paid choice survives reload');
      directorEventChoose(0,p.id);a(st.log.length===1&&f.productionCost===p.cost,'double tap');
      const plan=ops.plan;styleChoosePrep(2);a(ops.plan===plan,'prep locked');
      scriptChoice(1);a(f.phase==='shoot','script allowed');
      const old=Math.random;Math.random=()=>.5;
      try{
       for(let n=0;n<5;n++){
        let e=directorEventPending(f);
        if(e){const before=f.productionCost,days=ops.days,oldFat=ops.fatigue.slice(),o=e.options[0];
          directorEventChoose(0,e.id);a(Math.abs(f.productionCost-before-eraMoney(o.cost,f))<.011&&ops.days===days+o.days,'shoot ledger');
          a(ops.fatigue.every((v,i)=>v===Math.max(0,Math.min(100,oldFat[i]+(sceneSlots[n].includes(i)?o.fatigue:0)))),'individual fatigue');
        }
        if(d7ConflictPending(f))d7ResolveConflict(0);
        shoot(3);
        if(n===0){retry();shoot(3)}
        accept();
       }
       let e=directorEventPending(f);a(e?.phase==='후반 작업','post event');
       let cost=f.productionCost;editFilm(1);a(f.phase==='editFilm'&&f.productionCost===cost,'edit gate');
       directorEventChoose(0,e.id);a(st.log.length===3,'phase cap');
       editFilm(1);a(f.phase==='marketing'&&st.integrityApplied<=2&&st.integrityApplied>=-3,'integrity cap');
       const quality=f.stats[0];directorEventIntegrity(f);a(f.stats[0]===quality,'integrity once');
       market(1);a(f.phase==='release'&&Math.abs(f.cost-(f.spent+eraMoney(25,f)+f.productionCost+f.marketingCost))<.011,'no double booking');
      }finally{Math.random=old}
      const log=st.log.map(e=>({title:e.title,cost:e.cost,days:e.days}));
      // Validate budget and persisted pending ID with a JSON round-trip.
      let d=DB.directors.find(x=>x.name==='James Cameron');S.film=__makeEventFilm(d,35);hireDir(0);styleChoosePrep(1);
      d7State(F()).ledger.push({kind:'skill',cost:directorEventBudgetCap(F())});F().productionCost=directorEventBudgetCap(F());
      let pending=directorEventPending(F());a(pending&&!directorEventAffordable(F(),pending.options[0]),'budget guard');
      const snapshot=JSON.stringify(F());directorEventChoose(0,pending.id);a(JSON.stringify(F())===snapshot,'cannot bypass budget');
      S.film=JSON.parse(snapshot);a(directorEventPending(F())?.id===pending.id,'saved pending');
      directorEventChoose(1,pending.id);a(directorEventState(F()).log.length===1,'free fallback');
      let z=__makeEventFilm(DB.directors.find(x=>x.name==='Ingmar Bergman'));z.director=DB.directors.find(x=>x.name==='Ingmar Bergman');styleInit(z);directorEventInit(z);z.phase='shoot';z.scenes=[{score:80,mode:0,individual:[]}];z.productionStyle.fatigue=z.cast.map(()=>50);S.film=z;
      let recovery=directorEventOffer(z);a(recovery?.triggerCode==='S0','recovery offered');directorEventChoose(0,recovery.id);let fatigue=z.productionStyle.fatigue.slice(),days=z.productionStyle.days;
      styleRest();a(z.productionStyle.days===days&&z.productionStyle.fatigue.every((x,i)=>x===fatigue[i]),'no rest stacking');
      // Alternative event takes precedence over default when both qualify.
      let alt=__makeEventFilm(DB.directors.find(x=>x.name==='David Fincher'));alt.director=DB.directors.find(x=>x.name==='David Fincher');styleInit(alt);directorEventInit(alt);alt.phase='shoot';alt.scenes=[{score:75,mode:3},{score:75,mode:3}];alt.directorEventState.lastRetakes=1;
      a(directorEventOffer(alt)?.priority==='대체 우선','alternative priority');
      return {directors:132,events:414,options:828,log};
    }""")
    assert not errors,errors
    print('DIRECTOR EVENT VALIDATION PASSED',args.engine,json.dumps(result,ensure_ascii=False),flush=True)
    browser.close()
