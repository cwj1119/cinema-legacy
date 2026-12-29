const fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto');
const html=fs.readFileSync('index.html','utf8'),data=html.match(/<script id="data"[^>]*>([\s\S]*?)<\/script>/)[1],src=html.match(/<script>([\s\S]*?)<\/script><\/body><\/html>/)[1],stop=src.lastIndexOf('syncChemistry();save();render();');
const ext=['screenplays-data.js','screenplays.js','director-events-data.js','director-events.js','actor-performance-data.js','actor-events.js','casting-strategy.js','shooting-v2.js','crew-data.js','post-production-data.js','post-production-v2.js','distribution-data.js','marketing-v2.js'].map(p=>fs.readFileSync(p,'utf8')).join('\n');
const sandbox={document:{getElementById:()=>({textContent:data})},localStorage:{getItem:()=>null,setItem:()=>{}},location:{pathname:'/',search:''},window:{scrollTo:()=>{}},URLSearchParams,console,confirm:()=>true};
console.log(JSON.stringify(vm.runInNewContext(ext+'\n'+src.slice(0,stop)+'\n('+function(){
  const ok=(v,m)=>{if(!v)throw Error(m)};update=()=>{};celebrate=()=>{};S.sound=false;
  const old=[.65,1.25,2,3,4.5],newCaps=POST_CREW_CAP.slice(),newPost=POST_CAP.slice();
  const roles=['C','E','M'],groups=roles.map(r=>POST_CREW.filter(x=>x.role===r));
  ok(groups.map(x=>x.length).join(',')==='50,30,50'&&POST_CHEMISTRY.length===138,'roster');
  const totals=[];for(const c of groups[0])for(const e of groups[1])for(const m of groups[2])totals.push(roundMoney(c.fee+e.fee+m.fee));
  const combos=newCaps.map((cap,i)=>({scale:i,old:totals.filter(x=>x<=old[i]).length,new:totals.filter(x=>x<=cap).length}));
  const raw=JSON.stringify([POST_CREW,POST_CHEMISTRY,DB]);
  const pool=DB.cards.filter(x=>Number.isFinite(x.fee));
  const cache=new Map();function castFor(k,scale){const key=k+'|'+scale;if(cache.has(key))return cache.get(key);const out=[],target=[.35,1,2,3.5,6][scale];for(let i=0;i<10;i++){let a=pool.filter(x=>!out.some(z=>personKey(z)===personKey(x))&&x.fee>=target*.5&&x.fee<=target*1.5).sort((a,b)=>ovr(b)-ovr(a));let c=a[(k*11+i*17)%Math.min(a.length,120)];out.push({...c,slot:i})}cache.set(key,out);return out}
  const aggregates=newCaps.map(()=>({films:0,freeProf:0,paidProf:0,paidCost:0,freePositive:0,paidPositive:0,postProf:0,postCost:0,postPositive:0,paidThree:0}));
  function make(k,scale,seed){let p=SCREENPLAYS_V1[k],cast=castFor(k,scale);let f={title:'budget QA',genre:p.genre,subGenre:'',genreSystemVersion:1,budget:70,spent:roundMoney(cast.reduce((a,c)=>a+c.fee,0)),cast:cast.map(x=>({...x})),phase:'script',script:65+(k*7%32),director:DB.directors[(k*5+scale*23)%132],scenes:[],take:null,retakes:0,active:[],skill:false,months:[],awards:[],contracts:[],contractRevenue:0,productionCost:0,screenplay:{version:1,id:p.id,values:p.values.slice(),developed:p.values.slice()}};
    styleInit(f);d7Init(f);d7State(f).scale=scale;directorEventInit(f);aeInit(f);svInit(f);postInit(f);mdInit(f);f.postV2.seed=seed;f.marketingV2.seed=seed;f.postV2.checkedEvents=['entry','draft','delivery'];S.film=f;return f}
  const seedMath=seed=>{let n=seed;Math.random=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296)};
  function run(k,scale,kind){const seed=10001+k*31+scale*171;seedMath(seed);const f=make(k,scale,seed),p=spProfile(f),s=postState(f),base=postAvailable(f,'crew');
    const options=roles.map(r=>postOffers(f,r).map(id=>POST_CREW_MAP.get(id)));
    // Pick the highest combined OVR affordable from the actual fixed candidate lists.
    let best=null;for(const c of options[0])for(const e of options[1])for(const m of options[2]){const a=[c,e,m],fee=roundMoney(a.reduce((n,x)=>n+postFee(f,x),0)),score=a.reduce((n,x)=>n+x.ovr,0);if(fee<=base&&(!best||score>best.score))best={a,fee,score}}
    ok(best,'affordable three crew');
    postHire('C',kind==='free'?'house':best.a[0].id);
    f.phase='editFilm';f.scenes=p.scenes.map((x,i)=>({mode:x.modes[0],score:65+(k*7+i)%32,signature:false,individual:x.slots.map(j=>({id:f.cast[j].id,score:65+(k*7+j)%32,expected:80}))}));
    for(let i=1;i<3;i++)postHire(roles[i],kind==='free'?'house':best.a[i].id);
    ok(roles.every(r=>s.contracts[r]),'all contracts');if(kind!=='free')ok(postSpent(f,'crew')===best.fee,'exact fees');
    if(kind==='post'){postChange('mode',2);for(const cat of ['음악','음향']){const o=POST_ENH.filter(x=>x.cat===cat&&postEnhOK(f,x)).sort((a,b)=>b.cost-a.cost)[0];postChange('enh',o.id)}}
    const costBefore=f.productionCost;editFilm(2);ok(f.phase==='marketing'&&s.finalized,'finished edit');ok(s.delta.reduce((a,b)=>a+b,0)<=1,'score cap');
    const m=mdState(f),b=bxState(f);ok(Math.abs(m.snapshot.cost-(f.spent+d7BaseCost(f)+f.productionCost))<.011,'actual cost once');
    mdBid();mdChoose('SELF');mdPreset(0);m.checkedEvents=['campaign','release'];for(let r=1;r<6;r++)mdRegion(r,'variable');mdFollow(0,'tv','fixed');ok(!mdReady(f),'release ready');mdLock();
    for(let n=0;n<110&&f.phase==='release';n++){if(awPending(f)){let z=awPending(f),r=awRound(f,z);if(r.stage==='brief')awAct(0);else if(r.stage==='ceremony')awSkip();else awAdvance()}else if(b.pending)bxChoose(14);else if(m.laterOffer)mdLaterChoice(1);else month()}
    ok(f.phase==='done'&&b.week===26&&f.months.length===12,'actual 26 weeks/12 months');
    const z=m.settlement;ok(Math.abs(z.profit-(z.theater+z.rights-z.producerCost))<.04,'settlement');
    const charged=postSpent(f,'crew')+postSpent(f,'post');ok(charged<=newCaps[scale]+newPost[scale]+.01&&Number.isFinite(z.profit),'budget and profit');
    S.history=[];return {profit:z.profit,producerCost:z.producerCost,charged,gross:z.gross,stats:JSON.stringify(f.stats)}
  }
  for(let k=0;k<51;k++)for(let scale=0;scale<5;scale++){let a=run(k,scale,'free'),b=run(k,scale,'paid'),c=run(k,scale,'post'),r=aggregates[scale];ok(a.charged===0&&Math.abs(b.producerCost-a.producerCost-b.charged)<.03&&Math.abs(c.producerCost-a.producerCost-c.charged)<.03,'only spent budget enters cost');ok(a.stats===b.stats&&Math.abs(a.gross-b.gross)<.03&&Math.abs(a.profit-b.profit-b.charged)<.04,'crew alone no score or revenue inflation');
    r.films++;r.freeProf+=a.profit;r.paidProf+=b.profit;r.postProf+=c.profit;r.paidCost+=b.charged;r.postCost+=c.charged;r.freePositive+=a.profit>=0;r.paidPositive+=b.profit>=0;r.postPositive+=c.profit>=0;r.paidThree++;}
  ok(JSON.stringify([POST_CREW,POST_CHEMISTRY,DB])===raw,'preserved database');
  return {combinations:totals.length,combos,films:51*5*3,byScale:aggregates.map((r,i)=>({scale:i,films:r.films,freeMeanProfit:roundMoney(r.freeProf/r.films),paidMeanProfit:roundMoney(r.paidProf/r.films),paidMeanCost:roundMoney(r.paidCost/r.films),postMeanProfit:roundMoney(r.postProf/r.films),postMeanCost:roundMoney(r.postCost/r.films),positive:[r.freePositive,r.paidPositive,r.postPositive]}))};
}.toString()+')()',sandbox,{timeout:360000})));
