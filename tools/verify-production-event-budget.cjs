const fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto');
const html=fs.readFileSync('index.html','utf8'),data=html.match(/<script id="data"[^>]*>([\s\S]*?)<\/script>/)[1],src=html.match(/<script>([\s\S]*?)<\/script><\/body><\/html>/)[1],stop=src.lastIndexOf('syncChemistry();save();render();');
const ext=['screenplays-data.js','screenplays.js','director-events-data.js','director-events.js','actor-performance-data.js','actor-events.js','casting-strategy.js','shooting-v2.js','crew-data.js','post-production-data.js','post-production-v2.js','distribution-data.js','marketing-v2.js'].map(p=>fs.readFileSync(p,'utf8')).join('\n');
const sandbox={document:{getElementById:()=>({textContent:data})},localStorage:{getItem:()=>null,setItem:()=>{}},location:{pathname:'/',search:''},window:{scrollTo:()=>{}},URLSearchParams,console,confirm:()=>true};
console.log(JSON.stringify(vm.runInNewContext(ext+'\n'+src.slice(0,stop)+'\n('+function(){
  const ok=(v,m)=>{if(!v)throw Error(m)};update=()=>{};celebrate=()=>{};S.sound=false;
  const pool=DB.cards.filter(x=>Number.isFinite(x.fee));
  const cache=new Map();function castFor(k,scale){const key=k+'|'+scale;if(cache.has(key))return cache.get(key);const out=[],target=[.35,1,2,3.5,6][scale];for(let i=0;i<10;i++){let a=pool.filter(x=>!out.some(z=>personKey(z)===personKey(x))&&x.fee>=target*.5&&x.fee<=target*1.5).sort((a,b)=>ovr(b)-ovr(a));let c=a[(k*11+i*17)%Math.min(a.length,120)];out.push({...c,slot:i})}cache.set(key,out);return out}
  const aggregates=DIRECTOR_EVENT_CAP.map(()=>({films:0,freeProf:0,paidProf:0,paidCost:0,freePositive:0,paidPositive:0,postProf:0,postCost:0,postPositive:0,paidThree:0}));
  function make(k,scale,seed){let p=SCREENPLAYS_V1[k],cast=castFor(k,scale);let f={title:'budget QA',genre:p.genre,subGenre:'',genreSystemVersion:1,budget:70,spent:roundMoney(cast.reduce((a,c)=>a+c.fee,0)),cast:cast.map(x=>({...x})),phase:'script',script:65+(k*7%32),director:DB.directors[(k*5+scale*23)%132],scenes:[],take:null,retakes:0,active:[],skill:false,months:[],awards:[],contracts:[],contractRevenue:0,productionCost:0,screenplay:{version:1,id:p.id,values:p.values.slice(),developed:p.values.slice()}};
    styleInit(f);d7Init(f);d7State(f).scale=scale;directorEventInit(f);aeInit(f);svInit(f);postInit(f);mdInit(f);f.postV2.seed=seed;f.marketingV2.seed=seed;f.postV2.checkedEvents=['entry','draft','delivery'];S.film=f;return f}
  const seedMath=seed=>{let n=seed;Math.random=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296)};

  const raw=JSON.stringify([DIRECTOR_EVENTS_V1,DIRECTOR_STYLE_V1,DIRECTOR_TRAITS_V1,DB]);
  let count=0;
  for(const d of DB.directors)for(const e of directorEvents(d))for(let scale=0;scale<5;scale++){
    const f=make(0,scale,100);f.director=d;styleInit(f);d7Init(f);d7State(f).scale=scale;directorEventInit(f);
    f.spent=f.budget;f.productionCost=999;f.phase=e.phase==='사전 제작'?'script':e.phase==='촬영'?'shoot':'editFilm';
    const n=f.phase==='script'?0:f.phase==='shoot'?2:5;
    f.scenes=Array.from({length:n},()=>({score:['S3','E0'].includes(e.triggerCode)?85:78,mode:3,individual:[{score:60},{score:82}]}));
    f.productionStyle.fatigue=f.cast.map(()=>50);f.productionStyle.plan=1;f.directorEventState.lastRetakes=e.triggerCode==='S3'?0:1;
    for(const era of [1990,2020,2026]){f.productionEra=era;ok(e.options.every(o=>directorEventAffordable(f,o)),'all fresh choices affordable '+e.id);count+=2}
    f.directorEventState.pending={id:e.id,phase:e.phase,boundary:n};
    const i=e.options.findIndex(o=>o.cost>0),cost=directorEventQuote(f,e.options[i]);
    ok(directorEventEligible(f,e),'eligible '+e.id);S.film=f;directorEventChoose(i,e.id);
    ok(directorEventSpent(f)===cost&&f.productionCost===roundMoney(999+cost),'charged once '+e.id);
    directorEventChoose(i,e.id);ok(f.productionCost===roundMoney(999+cost),'no repeat');
    const saved=JSON.parse(JSON.stringify(f));ok(directorEventSpent(saved)===cost&&directorEventAvailableBudget(saved)===roundMoney(directorEventBudgetCap(saved)-cost),'save');
  }
  for(let scale=0;scale<5;scale++){
    const f=make(0,scale,100),cap=directorEventBudgetCap(f);f.spent=f.budget;
    d7State(f).ledger=[{kind:'skill',cost:1},{kind:'conflict',cost:.25},{kind:'edit',cost:20}];
    aeState(f).log=[{cost:.5}];svState(f).events=[{cost:.25}];directorEventState(f).log=[{cost:1}];
    f.productionCost=1000;ok(directorEventSpent(f)===3&&directorEventAvailableBudget(f)===roundMoney(cap-3),'shared allowance exact');
    directorEventState(f).log.push({cost:cap});ok(directorEventAvailableBudget(f)===0&&d7Affordable(f,0)&&!d7Affordable(f,.01),'exhausted and free');
    delete f.directorEventState;delete f.actorEvents;delete f.shootV2;delete f.directorDecisions;ok(directorEventSpent(f)===0&&directorEventAvailableBudget(f)>0,'legacy defaults');
  }
  function run(k,scale,paid){
    const seed=10001+k*31+scale*171;seedMath(seed);const f=make(k,scale,seed),p=spProfile(f);f.productionStyle.plan=1;
    const e=directorEventOffer(f);ok(!!e,'prep offered');const i=e.options.findIndex(o=>paid?o.cost>0:o.cost===0);directorEventChoose(i,e.id);const charged=directorEventSpent(f);ok(paid?charged>0:charged===0,'actual event choice');
    postHire('C','house');f.phase='editFilm';f.scenes=p.scenes.map((x,i)=>({mode:x.modes[0],score:65+(k*7+i)%32,signature:false,individual:x.slots.map(j=>({id:f.cast[j].id,score:65+(k*7+j)%32,expected:80}))}));
    for(const r of ['E','M'])postHire(r,'house');editFilm(2);ok(f.phase==='marketing','edit finished');
    const m=mdState(f),b=bxState(f);ok(Math.abs(m.snapshot.cost-(f.spent+d7BaseCost(f)+f.productionCost))<.011,'actual cost once');
    mdBid();mdChoose('SELF');mdPreset(0);m.checkedEvents=['campaign','release'];for(let r=1;r<6;r++)mdRegion(r,'variable');mdFollow(0,'tv','fixed');ok(!mdReady(f),'release ready');mdLock();
    for(let n=0;n<110&&f.phase==='release';n++){if(awPending(f)){let z=awPending(f),r=awRound(f,z);if(r.stage==='brief')awAct(0);else if(r.stage==='ceremony')awSkip();else awAdvance()}else if(b.pending)bxChoose(14);else if(m.laterOffer)mdLaterChoice(1);else month()}
    ok(f.phase==='done'&&b.week===26&&f.months.length===12,'26 weeks/12 months');const z=m.settlement;ok(Math.abs(z.profit-(z.theater+z.rights-z.producerCost))<.04&&Number.isFinite(z.profit),'settlement');S.history=[];return {profit:z.profit,producerCost:z.producerCost,charged};
  }
  for(let k=0;k<51;k++)for(let scale=0;scale<5;scale++){let a=run(k,scale,false),b=run(k,scale,true),r=aggregates[scale];ok(Math.abs(b.producerCost-a.producerCost-b.charged)<.03,'no extra reserve charge');r.films++;r.freeProf+=a.profit;r.paidProf+=b.profit;r.paidCost+=b.charged;r.freePositive+=a.profit>=0;r.paidPositive+=b.profit>=0;}
  ok(JSON.stringify([DIRECTOR_EVENTS_V1,DIRECTOR_STYLE_V1,DIRECTOR_TRAITS_V1,DB])===raw,'database preserved');
  return {choiceChecks:count,paidTransactions:414*5,films:510,byScale:aggregates.map((r,i)=>({scale:i,cap:DIRECTOR_EVENT_CAP[i],films:r.films,freeMeanProfit:roundMoney(r.freeProf/r.films),paidMeanProfit:roundMoney(r.paidProf/r.films),paidMeanCost:roundMoney(r.paidCost/r.films),positive:[r.freePositive,r.paidPositive]}))};
}.toString()+')()',sandbox,{timeout:360000})));
