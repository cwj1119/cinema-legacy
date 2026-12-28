const fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8'),data=html.match(/<script id="data"[^>]*>([\s\S]*?)<\/script>/)[1],src=html.match(/<script>([\s\S]*?)<\/script><\/body><\/html>/)[1],stop=src.lastIndexOf('syncChemistry();save();render();');
const sandbox={document:{getElementById:()=>({textContent:data})},localStorage:{getItem:()=>null,setItem:()=>{}},location:{pathname:'/',search:''},window:{scrollTo:()=>{}},URLSearchParams,console};
const ext=['screenplays-data.js','screenplays.js','director-events-data.js','director-events.js','actor-performance-data.js','actor-events.js','casting-strategy.js','shooting-v2.js'].map(p=>fs.readFileSync(p,'utf8')).join('\n');
const result=vm.runInNewContext(ext+'\n'+src.slice(0,stop)+'\n('+function(){
 const a=(v,m)=>{if(!v)throw Error(m)},sum=v=>v.reduce((s,n)=>s+n,0);
 update=()=>{};celebrate=()=>{};S.sound=false;
 a(SCREENPLAYS_V1.length===51&&new Set(SCREENPLAYS_V1.map(p=>p.id)).size===51,'count');
 a(genreNames.every(g=>spDrafts(g).length===3),'genres');
 let checks=0,total=0,min=Infinity,max=-Infinity,films=0,legacy=0,scoreDelta=0,deltaMin=Infinity,deltaMax=-Infinity,groups={};
 for(const c of DB.cards)for(const type of Object.keys(SP_TYPES))for(const stat of [0,2,3,4,0]){
  const r={type},fit=spFit(c,r),delta=.65*spClamp(.35*(fit-c.stats[stat]),-8,8);
  a(Number.isFinite(fit)&&fit>=0&&fit<=100&&Math.abs(delta)<=5.2+1e-9,'role cap');
  checks++;total+=delta;min=Math.min(min,delta);max=Math.max(max,delta)
 }
 const pool=[...new Map(DB.cards.map(c=>[personKey(c),c])).values()];
 const band=(tier)=>pool.filter(c=>tier.includes(c.tier));
 const profiles=[{n:'저예산',p:band('CDE'),budget:45},{n:'중간',p:band('BCD'),budget:70},{n:'스타',p:band('SA'),budget:180}];
 function mk(p,group,k,news){
  let remaining=group.budget;const cast=[];for(let i=0;i<10;i++){let idx=(k*11+i)%group.p.length;const c=group.p.slice(idx).concat(group.p.slice(0,idx)).find(x=>x.fee<=remaining+1e-8&&!cast.some(y=>personKey(y)===personKey(x)));if(c){remaining-=c.fee;cast.push({...c,slot:i})}else cast.push({id:'rookie'+i,name:'무명 신인 '+i,year:'NEW',tier:'E',cls:'ROOKIE',fee:0,stats:[36+i%8,12,35,40,45,60],genres:[],trait:'',slot:i})}
  const d=DB.directors[(k*7)%132],f={title:'TEST',genre:p.genre,subGenre:genreNames[(genreNames.indexOf(p.genre)+1)%17],genreSystemVersion:1,budget:group.budget,spent:sum(cast.map(c=>c.fee)),cast,phase:'script',director:d,scenes:[],take:null,retakes:0,active:[],skill:false,months:[],awards:[],contracts:[],contractRevenue:0,productionCost:0};
  if(news)f.screenplay={version:1,id:p.id,values:p.values.slice(),developed:null};
  styleInit(f);directorEventInit(f);d7Init(f);S.film=f;return f;
 }
 function resolve(f){const e=directorEventPending(f);if(e){const i=e.options.findIndex(o=>o.cost===0);directorEventChoose(i,e.id);a(!directorEventPending(f),'event');}if(d7ConflictPending(f))d7ResolveConflict(0)}
 function produce(f,i){resolve(f);scriptChoice(i);if(directorEventPending(f)){resolve(f);scriptChoice(i)}a(f.phase==='shoot','script phase');a(f.spent<=f.budget+1e-8,'casting budget');
  for(let n=0;n<5;n++){resolve(f);const ls=spSceneSlots(f,n);shoot(spSceneModes(f,n)?.[0]??genreModePrefs[sceneGenre(f)][0]);a(f.take&&Number.isFinite(f.take.score)&&f.take.individual.length===ls.length,'take');a(ls.every((j,k)=>f.take.individual[k].id===f.cast[j].id),'participants');accept()}
  resolve(f);editFilm(1);a(f.phase==='marketing','edit');market(1);for(let n=0;n<20&&f.phase==='release';n++){if(f.contract)contract(0);else month()}
  a(f.phase==='done'&&f.months.length===12&&f.result&&Number.isFinite(f.result.score)&&f.stats.every(Number.isFinite),'release');return f.result.score;
 }
 for(const [k,p] of SCREENPLAYS_V1.entries()){
  a(p.roles.length===10&&p.scenes.length===5&&p.values.length===5&&sum(p.values)===380,'profile');
  a(new Set(p.scenes.flatMap(s=>s.slots)).size===10,'all slots');
  for(let n=0;n<10;n++){const v=spDrafts(p.genre).find(x=>x.id===p.id).values;a(sum(v)===380&&v.every(x=>x>=55&&x<=92),'draft')}
  for(const [j,g] of profiles.entries()){
   const f=mk(p,g,k,true),v=f.screenplay.values.slice();const v2=JSON.parse(JSON.stringify(f));a(spProfile(v2).id===p.id,'save');
   Math.random=()=>.5;let val=produce(f,j);
   a(f.screenplay.values.every((x,i)=>x===v[i])&&f.screenplay.developed.every((x,i)=>x===spDevelop(v,j)[i]),'development once');
   const old=mk(p,g,k,false);Math.random=()=>.5;let baseline=produce(old,j);a(!spState(old),'legacy');legacy++;
   const diff=val-baseline;scoreDelta+=diff;deltaMin=Math.min(deltaMin,diff);deltaMax=Math.max(deltaMax,diff);(groups[g.n]??=[]).push(diff);films++;
  }
 }
 Math.random=()=>.5;
 return {screenplays:51,roles:510,scenes:255,roleChecks:checks,roleMean:total/checks,roleMin:min,roleMax:max,newFilms:films,legacyFilms:legacy,scoreMean:scoreDelta/films,scoreMin:deltaMin,scoreMax:deltaMax,groupMeans:Object.fromEntries(Object.entries(groups).map(([g,v])=>[g,sum(v)/v.length]))}
}.toString()+')()',sandbox,{timeout:120000});console.log(JSON.stringify(result));
