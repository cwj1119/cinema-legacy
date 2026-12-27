"""Director trait regression: 264 rules, card rendering, real production handlers."""
import argparse, json, time
from playwright.sync_api import sync_playwright
parser=argparse.ArgumentParser()
parser.add_argument('--url',default='http://127.0.0.1:8000/')
args=parser.parse_args()
base=args.url.rstrip('/')+'/'
with sync_playwright() as p:
    browser=p.chromium.launch()
    page=browser.new_page(viewport={'width':390,'height':844})
    # Test only game-origin requests; photos remain permitted on the same origin.
    page.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) else r.abort())
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(base+'?preview=directorCards',wait_until='domcontentloaded')
    page.wait_for_function("typeof DIRECTOR_TRAITS_V1 !== 'undefined'",timeout=30000)
    page.wait_for_function("directorPhotos.coverage!==null && allCardPhotos.coverage!==null",timeout=30000)
    page.wait_for_function("document.querySelectorAll('#app .photoCard').length===24",timeout=30000)
    page.get_by_role('button',name='다음',exact=True).wait_for()
    page.locator('#app .photoChoice').first.click()
    page.locator('#galleryDetail [data-director-trait]').first.wait_for()
    assert page.locator('#galleryDetail [data-director-trait]').count()==2
    assert page.locator('#galleryDetail .directorTrait').first.inner_text().find('발동:')>=0
    cards=page.evaluate("""() => {
        const seen=new Set(),names=new Set();let checks=0;
        const assert=(v,m)=>{if(!v)throw Error(m);checks++};
        for(const a of DB.directors){
            const ts=directorTraits(a);assert(ts.length===2,a.name);
            const doc=new DOMParser().parseFromString(cinemaDetail(a,dst),'text/html');
            assert(doc.querySelectorAll('[data-director-trait]').length===2,'detail '+a.name);
            for(const t of ts){
                assert(!seen.has(t.id)&&!names.has(t.name),'duplicate trait '+t.id);seen.add(t.id);names.add(t.name);
                const f={director:a,productionCost:0},v=Array(directorTraitMetrics[t.stage].length).fill(70);
                assert(directorTraitFor(f,t.stage,t.choice,t.scene)===t,'trigger '+t.id);
                assert(!directorTraitFor(f,t.stage,(t.choice+1)%directorTraitChoices[t.stage].length,t.scene),'wrong choice '+t.id);
                if(t.stage==='shoot')assert(!directorTraitFor(f,t.stage,t.choice,t.scene%5+1),'wrong scene '+t.id);
                const r=directorTraitValue(f,t,v);
                assert(r.values[t.metric]===70+t.boost,'boost '+t.id);
                if(t.penalty!=null)assert(r.values[t.penalty]===69,'penalty '+t.id);
                assert(r.entry.cost===eraMoney(t.cost,f),'cost '+t.id);
                const cap=v.slice();cap[t.metric]=100;const cr=directorTraitValue(f,t,cap);
                assert(cr.values[t.metric]===100&&cr.entry.cost===0&&cr.entry.changes.length===0,'cap '+t.id);
                recordDirectorTrait(f,r.entry);recordDirectorTrait(f,r.entry);
                assert(f.directorTraitLog.length===1&&f.productionCost===r.entry.cost,'one-time '+t.id);
                assert(!directorTraitFor(f,t.stage,t.choice,t.scene),'reuse '+t.id);
                assert(doc.body.textContent.includes(t.name)&&doc.body.textContent.includes(directorTraitCondition(t)),'card text '+t.id);
            }
        }
        assert(seen.size===264&&DB.directors.length===132,'coverage');
        assert(!cinemaDetail(DB.cards[0],ast).includes('data-director-trait='),'actor unaffected');
        return {directors:DB.directors.length,traits:seen.size,ruleChecks:checks,photos:directorPhotos.coverage.local};
    }""")
    print('DIRECTOR CARD & RULE AUDIT',json.dumps(cards,ensure_ascii=False),flush=True)
    assert cards['photos']==132
    # End-to-end production using deterministic RNG in an isolated browser context.
    # Seed a completed casting only; all actual script/shoot/accept/retake/edit/market handlers run.
    reports=[]
    for name in ['Christopher Nolan','David Fincher','Michael Bay']:
        result=page.evaluate("""name=>{
            let checks=0;const assert=(v,m)=>{if(!v)throw Error(name+': '+m);checks++};
            let a=DB.directors.find(d=>d.name===name),ts=directorTraits(a),shot=ts[0],other=ts[1];
            let seen=new Set(),pool=DB.cards.filter(x=>x.stats[0]<86&&!seen.has(x.name)&&seen.add(x.name)).slice(0,10);
            const make=(dir)=>({title:'테스트 영화',genre:'드라마',subGenre:'',genreSystemVersion:1,budget:200,spent:30,cast:pool.map((x,i)=>({...x,slot:i})),phase:'script',director:dir,active:[],scenes:[],take:null,retakes:0,skill:false,productionCost:0,months:[],awards:[],contractRevenue:0});
            const oldRandom=Math.random;Math.random=()=>.5;
            function run(dir,check){
                S.film=make(dir);if(!check)S.film.directorTraitLog=ts.map(t=>({id:t.id,name:t.name,stage:t.stage,changes:[],cost:0}));view='game';S.sound=false;render();
                if(check&&other.stage==='script')assert(document.querySelector('[onclick="scriptChoice('+other.choice+')"]').textContent.includes(other.name),'script hint');
                scriptChoice(other.stage==='script'?other.choice:1);
                const script=F().script;
                for(let n=1;n<=5;n++){
                    const choice=n===shot.scene?shot.choice:0;
                    if(check&&n===shot.scene)assert(document.querySelector('[onclick="shoot('+choice+')"]').textContent.includes(shot.name),'shoot hint');
                    shoot(choice);
                    if(check&&n===shot.scene){
                        assert(F().take.directorTrait?.id===shot.id,'shot trigger');
                        assert(F().directorTraitLog?.some(t=>t.id===shot.id)!==true,'unaccepted not recorded');
                        let q=F().take.score;skill();assert(F().take.score===q&&!F().skill,'no skill stacking');
                        assert(document.querySelector('[onclick="skill()"]').disabled,'disabled skill button');
                        retry();assert(!F().take&&!directorTraitLog(F()).some(t=>t.id===shot.id),'retry not recorded');
                        shoot(choice);assert(F().take.directorTrait?.id===shot.id,'retry recompute');
                    }else if(!check&&n===shot.scene){retry();shoot(choice);}
                    accept();
                }
                if(check&&other.stage==='edit')assert(document.querySelector('[onclick="editFilm('+other.choice+')"]').textContent.includes(other.name),'edit hint');
                editFilm(other.stage==='edit'?other.choice:2);
                if(check&&other.stage==='market')assert(document.querySelector('[onclick="market('+other.choice+')"]').textContent.includes(other.name),'market hint');
                market(other.stage==='market'?other.choice:1);
                return {script,phase:F().phase,stats:F().stats.slice(),scores:F().scenes.map(s=>s.score),crit:F().crit,audience:F().audience,hype:F().hype,cost:F().cost,productionCost:F().productionCost,log:directorTraitLog(F()).map(l=>({...l}))};
            }
            try{
                const baseline=run(a,false),actual=run(a,true);
                assert(actual.phase==='release','release phase');
                assert(actual.log.length===2&&actual.log.some(l=>l.id===other.id),'both traits');
                const log=actual.log.find(l=>l.id===shot.id);
                assert(actual.scores[shot.scene-1]-baseline.scores[shot.scene-1]===(log.changes.find(c=>c.metric==='장면 점수')?.delta||0),'actual scene effect');
                assert(actual.productionCost-baseline.productionCost===log.cost,'accepted cost only');
                assert(actual.cost-baseline.cost===log.cost,'cost included in release');
                if(other.stage==='script')assert(actual.script-baseline.script===2,'script delta');
                if(other.stage==='edit')assert(actual.stats[other.metric]>=baseline.stats[other.metric],'edit payoff');
                if(other.stage==='market')assert(actual.log.some(l=>l.stage==='market'&&l.changes.some(c=>c.delta>0)),'market payoff');
                const count=actual.log.length;market(1);assert(directorTraitLog(F()).length===count,'no replay stage');
                assert(document.querySelectorAll('.directorTraitEntry').length===2,'release log visible');
                return {director:name,checks,baseline,actual};
            }finally{Math.random=oldRandom}
        }""",name)
        reports.append(result)
        print('DIRECTOR GAME AUDIT',name,json.dumps(result,ensure_ascii=False),flush=True)
    assert not errors,errors
    browser.close()
    print('DIRECTOR TRAIT VALIDATION PASSED',flush=True)
