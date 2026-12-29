const fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8'),data=html.match(/<script id="data"[^>]*>([\s\S]*?)<\/script>/)[1],src=html.match(/<script>([\s\S]*?)<\/script><\/body><\/html>/)[1],stop=src.lastIndexOf('syncChemistry();save();render();');
const ext=['screenplays-data.js','screenplays.js','director-events-data.js','director-events.js','actor-performance-data.js','actor-genre-v2.js','actor-events.js','casting-strategy.js','shooting-v2.js'].map(p=>fs.readFileSync(p,'utf8')).join('\n');
const sandbox={document:{getElementById:()=>({textContent:data})},localStorage:{getItem:()=>null,setItem:()=>{}},location:{pathname:'/',search:''},window:{scrollTo:()=>{}},URLSearchParams,console,confirm:()=>true};
console.log(JSON.stringify(vm.runInNewContext(ext+'\n'+src.slice(0,stop)+'\n('+function(){
 const ok=(b,m)=>{if(!b)throw Error(m)},eq=(a,b)=>Math.abs(a-b)<.011;update=()=>{};celebrate=()=>{};S.sound=false;
 const raw=JSON.stringify(DB);const originalGenreProfile=genreProfile,profileCache=new WeakMap();genreProfile=a=>{if(!a)return originalGenreProfile(a);if(!profileCache.has(a))profileCache.set(a,originalGenreProfile(a));return profileCache.get(a)};let cross=0,fitMin=100,fitMax=0;
 const make=(p,budget=180)=>({title:'QA',genre:p.genre,genreSystemVersion:1,budget,spent:0,cast:Array(10).fill(null),phase:'cast',draw:null,offer:[],selected:null,active:[],director:null,screenplay:{version:1,id:p.id,values:p.values.slice(),developed:null},actorRerolls:3,scenes:[],take:null,retakes:0,skill:false,months:[],awards:[],contracts:[],contractRevenue:0,productionCost:0});
 for(const p of SCREENPLAYS_V1){let f=make(p);for(const a of DB.cards){const context={genre:genreFit(a,f),ticket:genreTicket(a,f)};for(let i=0;i<10;i++){const q=cvRoleInfo(f,a,i,context);ok(Number.isFinite(q.fit)&&q.fit>=0&&q.fit<=100&&q.weight>=1&&q.name===p.roles[i].name&&eq(q.fit,spFit(a,p.roles[i])),'cross');fitMin=Math.min(fitMin,q.fit);fitMax=Math.max(fitMax,q.fit);cross++}}}
 const p=SCREENPLAYS_V1[3],f=make(p);S.film=f;const a=DB.cards.find(a=>a.id==='1992:Steve Buscemi'),b=DB.cards.find(x=>personKey(x)!==personKey(a)&&x.fee>1);
 const select=x=>{f.draw=x.year;f.offer=[x.id];f.selected=x.id};
 select(a);const fee=cvAuditionCost(f,a);cvAudition(2);cvAudition(2);ok(eq(f.spent,fee)&&f.castingV2.auditions.length===1,'audition once');
 const copy=JSON.parse(JSON.stringify(f));S.film=copy;ok(copy.castingV2.auditions.length===1&&cvCandidate(copy,a).includes('카메라 테스트'),'reload');S.film=f;
 Math.random=()=>0;const terms=cvNegotiationTerms(f,a,2);cvNegotiate(2);ok(f.cast[2]?.id===a.id&&eq(f.cast[2].fee,terms.fee)&&eq(f.spent,fee+terms.fee),'negotiated');
 select(b);Math.random=()=>.999;cvNegotiate(0);ok(!f.selected&&!affordable(b)&&!f.cast[0],'rejected');
 f.draw=null;f.offer=[];const c=DB.cards.find(c=>!cvBlocked(f,c)&&personKey(c)!==personKey(a)&&c.fee>1);select(c);assign(0);const initial=f.spent;cvSwap(0);cvSwap(2);ok(f.cast[0].id===a.id&&f.cast[0].slot===0&&eq(f.spent,initial),'swap');cvRelease(2);ok(!f.cast[2]&&eq(f.spent,initial-roundMoney(c.fee-roundMoney(c.fee*.25)))&&cvBlocked(f,c),'release');
 cvRelease(0);ok(f.cast[0]&&f.castingV2.released.length===1,'release limit');ok(eq(f.spent,f.cast.filter(Boolean).reduce((s,a)=>s+a.fee,0)+f.castingV2.overhead),'ledger');
 const legacy=make(p);delete legacy.screenplay;S.film=legacy;const old=JSON.stringify(legacy);ok(cvRoleInfo(legacy,a,0).fit===castingFit(a,legacy)&&JSON.stringify(legacy)===old,'legacy read');
 // Same 20-card year offers for all strategies; one candidate per draw, original fees.
 const groups={};let films=0;
 for(const [k,p] of SCREENPLAYS_V1.entries())for(const budget of [70,110,180]){
  const offers=Array.from({length:10},(_,i)=>DB.cards.filter(a=>a.year===1990+(k*7+i*3)%37).slice(0,20));
  for(const policy of ['star','fit','value']){
   const f=make(p,budget);S.film=f;
   for(let i=0;i<10;i++){
    const candidates=offers[i].filter(a=>affordable(a));const score=a=>{const q=cvRoleInfo(f,a,i);return policy==='star'?ovr(a):policy==='fit'?q.fit: q.fit+q.genre*.2-Math.log1p(a.fee)*4};
    candidates.sort((a,b)=>score(b)-score(a));if(!candidates.length)continue;
    const a=candidates[0];f.draw=a.year;f.offer=offers[i].map(x=>x.id);f.selected=a.id;assign(i);if(f.phase==='title')break;
   }
   if(f.phase!=='title')fill(false);
   ok(f.cast.length===10&&f.cast.every(Boolean)&&f.spent<=budget+.001,'budget');
   const r=cvReport(f),g=groups[policy]??={films:0,fit:0,spend:0,rookies:0};g.films++;g.fit+=r.avg;g.spend+=f.spent;g.rookies+=r.rookies;films++;
  }
 }
 for(const g of Object.values(groups))for(const k of ['fit','spend','rookies'])g[k]=Math.round(g[k]/g.films*100)/100;
 ok(JSON.stringify(DB)===raw,'unchanged DB');return {cross,fitMin,fitMax,films,groups,ledger:true,legacy:true};
}.toString()+')()',sandbox,{timeout:240000})));
