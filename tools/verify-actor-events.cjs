const fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8'),data=html.match(/<script id="data"[^>]*>([\s\S]*?)<\/script>/)[1],src=html.match(/<script>([\s\S]*?)<\/script><\/body><\/html>/)[1],stop=src.lastIndexOf('syncChemistry();save();render();');
const sandbox={document:{getElementById:()=>({textContent:data})},localStorage:{getItem:()=>null,setItem:()=>{}},location:{pathname:'/',search:''},window:{scrollTo:()=>{}},URLSearchParams,console};
const ext=['screenplays-data.js','screenplays.js','director-events-data.js','director-events.js','actor-performance-data.js','actor-events.js','casting-strategy.js','shooting-v2.js'].map(p=>fs.readFileSync(p,'utf8')).join('\n');
console.log(JSON.stringify(vm.runInNewContext(ext+'\n'+src.slice(0,stop)+'\n('+function(){
 const ok=(v,m)=>{if(!v)throw Error(m)};
 update=()=>{};celebrate=()=>{};S.sound=false;Math.random=()=>.5;
 const raw=JSON.stringify(DB),counts={},families={},available=new Set();
 ok(AE_CURATED.size===88&&AE_PERFORMANCE_V2.size===1777,'coverage');
 ok([...AE_PERFORMANCE_V2].every(([id,r])=>!AE_CURATED.has(id)&&DB.cards.some(c=>c.id===id&&c.film===r[0])&&r[2].length>=5),'individual card data');
 for(const c of DB.cards){
  const p=aeProfile(c);ok(p&&p.id===c.id&&p.options.length===3&&p.focus&&p.film===c.film,'profile '+c.id);
  ok(p.options.every(o=>o.gain>=0&&o.gain<=4&&o.cost>=0&&o.fatigue>=0&&o.days>=0),'option cap');
  ok(p.evidence!=='provisional'||p.options.every(o=>o.gain<=2),'provisional cap');
  ok(AE_CURATED.has(c.id)||p.name===AE_PERFORMANCE_V2.get(c.id)[2],'no generic fallback');
  ok(p.options[2].cost===0&&p.options[2].gain===0,'free baseline');
  counts[p.evidence]=(counts[p.evidence]||0)+1;families[p.family]=(families[p.family]||0)+1;
  if(SCREENPLAYS_V1.some(s=>s.roles.some((r,j)=>p.types.includes(r.type)&&spFit(c,r)>=(p.minFit||65)&&(!p.support&&p.family!=='S'||j>=2)&&(!p.main||j<4)&&(!p.genres||p.genres.includes(s.genre))&&s.scenes.some(sc=>sc.slots.includes(j)))))available.add(c.id);
 }
 ok(counts.provisional===50&&available.size===DB.cards.length,'provisional and eligibility coverage '+available.size+' '+counts.provisional+' '+DB.cards.filter(c=>!available.has(c.id)).map(c=>c.id).join(','));
 ok(JSON.stringify(DB)===raw,'data untouched');
 ok(AE_CURATED_ROWS.every(r=>DB.cards.some(c=>c.id===r[0])),'unknown curated id');
 let filmCount=0,enabled=0,lowEvents=0,gainSum=0,artDelta=0,artMin=999,artMax=-999,events=0,paid=0;
 const pool=[...new Map(DB.cards.map(c=>[personKey(c),c])).values()];
 function make(p,group,k){
  const budget=group==='CDE'?70:group==='BCD'?110:180,cast=[];let rem=budget;
  const cards=pool.filter(c=>group.includes(c.tier));
  for(let j=0;j<10;j++){let n=(k*13+j*9)%cards.length;let c=cards.slice(n).concat(cards.slice(0,n)).find(c=>c.fee<=rem&&!cast.some(x=>personKey(x)===personKey(c)));if(!c)c={id:'rookie'+j,name:'신인'+j,year:'NEW',tier:'E',cls:'ROOKIE',fee:0,stats:[40,12,35,40,45,60],genres:[],trait:''};cast.push({...c,slot:j});rem-=c.fee}
  const f={title:'QA',genre:p.genre,genreSystemVersion:1,budget,spent:budget-rem,cast,phase:'script',director:DB.directors[(k*7)%132],scenes:[],take:null,retakes:0,active:[],skill:false,months:[],awards:[],contracts:[],contractRevenue:0,productionCost:0,screenplay:{version:1,id:p.id,values:p.values.slice(),developed:null}};
  styleInit(f);directorEventInit(f);d7Init(f);aeInit(f);S.film=f;return f;
 }
 function resolve(f){if(directorEventPending(f)){const e=directorEventPending(f);directorEventChoose(e.options.findIndex(o=>o.cost===0),e.id)}if(d7ConflictPending(f))d7ResolveConflict(0)}
 function produce(f,use){
  S.film=f;resolve(f);scriptChoice(1);if(f.phase==='script'){resolve(f);scriptChoice(1)}ok(f.phase==='shoot','script');
  for(let n=0;n<5;n++){
   resolve(f);
   let mode=spSceneModes(f)[0],slot=-1,choice=-1;
   // Same mode for control and experiment; test event applicability and normal fallback.
   if(use){for(const j of aeCandidates(f,mode)){const p=aeProfile(f.cast[j]);const i=p.options.findIndex(o=>o.gain>0&&aeAffordable(f,o));if(i>=0){slot=j;choice=i;break}}}
   if(slot>=0){
    const cost=f.productionCost,days=styleState(f).days,log=aeState(f).log.length,o=aeProfile(f.cast[slot]).options[choice],quote=aeCost(f,o);
    aeChoose(slot,mode,choice);ok(f.take?.actorEvent&&aeState(f).log.length===log+1,'event take');
    const e=aeState(f).log.at(-1);ok(e.cost===quote&&e.applied<=4&&e.applied>=0,'cost and gain');
    ok(f.productionCost>=cost+quote-.011&&styleState(f).days>=days+o.days,'ledger');
    const old=f.productionCost;aeChoose(slot,mode,choice);ok(f.productionCost===old,'double tap');
    if(e.applied>0){ok(!d7SkillAvailable(f),'director stack');const score=f.take.score;skill();ok(f.take.score===score,'skill bypass')}
    events++;paid+=quote>0;gainSum+=e.applied;lowEvents+=['C','D','E'].includes(f.cast[slot].tier);enabled++;
   }else shoot(mode);
   ok(f.take&&f.take.individual.length===spSceneSlots(f).length,'scene');
   accept();ok(aeState(f).log.length<=2,'film cap');
  }
  resolve(f);editFilm(1);ok(f.phase==='marketing','edit');market(1);
  for(let n=0;n<20&&f.phase==='release';n++){if(f.contract)contract(0);else month()}
  ok(f.phase==='done'&&Number.isFinite(f.result.score),'release');
  return f.stats[0];
 }
 for(const [k,p] of SCREENPLAYS_V1.entries())for(const group of ['CDE','BCD','SA']){
  const f=make(p,group,k),copy=JSON.parse(JSON.stringify(f)),baseline=produce(copy,false),withAE=produce(f,true);
  filmCount++;const delta=withAE-baseline;artDelta+=delta;artMin=Math.min(artMin,delta);artMax=Math.max(artMax,delta);
  ok(f.actorEvents.log.every(e=>e.accepted),'accepted');ok(new Set(f.actorEvents.log.map(e=>e.id)).size===f.actorEvents.log.length,'actor cap');
  ok(Math.abs(delta)<=3,'art drift '+delta);
 }
 // Specific regression: retry consumes event exactly once; original charge persists.
 let f=make(SCREENPLAYS_V1.find(p=>p.genre==='범죄'&&p.roles.some((r,j)=>j>=2&&['E','P'].includes(r.type))), 'CDE',7);
 resolve(f);scriptChoice(1);if(f.phase==='script'){resolve(f);scriptChoice(1)}
 let testedRetry=false;
 for(let n=0;n<5;n++){resolve(f);let m=spSceneModes(f)[0],j=aeCandidates(f,m).find(j=>aeProfile(f.cast[j]).options.some(o=>o.gain&&aeAffordable(f,o)));
  if(j!==undefined&&!testedRetry){let i=aeProfile(f.cast[j]).options.findIndex(o=>o.gain&&aeAffordable(f,o));aeChoose(j,m,i);const e=aeState(f).log.at(-1),old=f.productionCost;retry();ok(f.productionCost>=old&&!aeBoundaryOK(f),'retry charge and lock');shoot(m);ok(!f.take.actorEvent,'no replay');accept();ok(!e.accepted,'rejected ledger');testedRetry=true;}
  else{shoot(m);accept()}
 }
 return {cards:DB.cards.length,counts,families,eligibleCards:available.size,films:filmCount,pairedFilms:filmCount*2,events,paidEvents:paid,lowEvents,meanPersonalGain:gainSum/events,meanArtDelta:artDelta/filmCount,artMin,artMax,testedRetry};
}.toString()+')()',sandbox,{timeout:120000})));
