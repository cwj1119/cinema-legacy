const fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto');
const html=fs.readFileSync('index.html','utf8'),data=html.match(/<script id="data"[^>]*>([\s\S]*?)<\/script>/)[1],src=html.match(/<script>([\s\S]*?)<\/script><\/body><\/html>/)[1],stop=src.lastIndexOf('syncChemistry();save();render();');
if(crypto.createHash('sha256').update(data).digest('hex')!=='ac6c238e92abebb971d831f97bdacc39836967a3da9d88928b51f0b0ae07bb27')throw Error('approved existing DB changed');
const ext=['screenplays-data.js','screenplays.js','director-events-data.js','director-events.js','actor-performance-data.js','actor-genre-v2.js','actor-events.js','casting-strategy.js','shooting-v2.js','crew-data.js','post-production-data.js','post-production-v2.js','distribution-data.js','marketing-v2.js'].map(p=>fs.readFileSync(p,'utf8')).join('\n');
const shard=process.env.BX_SHARD===undefined?-1:Number(process.env.BX_SHARD);if(![-1,0,1,2,3].includes(shard))throw Error('Invalid simulation shard');
const sandbox={BX_FROM:shard<0?0:shard*25000,BX_TO:shard<0?100000:(shard+1)*25000,document:{getElementById:()=>({textContent:data})},localStorage:{getItem:()=>null,setItem:()=>{}},location:{pathname:'/',search:''},window:{scrollTo:()=>{}},URLSearchParams,console,confirm:()=>true};
console.log(JSON.stringify(vm.runInNewContext(ext+'\n'+src.slice(0,stop)+'\n('+function(){
 const ok=(x,m)=>{if(!x)throw Error(m)};update=()=>{};celebrate=()=>{};S.sound=false;
 ok(DB.cards.length===1865&&DB.directors.length===132&&POST_CREW.length===130&&POST_CHEMISTRY.length===138&&POST_SCREENPLAYS.flatMap(p=>p.variants).length===102,'existing data');
 ok(MD_DATA.distributors.length===20&&MD_DATA.distributors.every(d=>d.stats.length===8&&d.genres.length===17&&d.access.length===6),'approved distribution data');
 ok(MD_DATA.campaigns.length===14&&Object.keys(MD_DATA.releasePlans).length===7&&MD_DATA.targets.length===8&&MD_DATA.competitors.length===12&&MD_DATA.events.length===10&&MD_DATA.festivals.length===5&&MD_DATA.rightsTypes.length===7,'exact approved design counts');
 let cast=[...new Map(DB.cards.map(c=>[personKey(c),c])).values()].filter(x=>x.fee<5).slice(0,10).map((c,slot)=>({...c,slot}));
 function make(k,legacy=false){let p=SCREENPLAYS_V1[k%51];let f={title:'MD QA',genre:p.genre,subGenre:'',genreSystemVersion:1,budget:180,spent:20,cast:cast.map(x=>({...x})),phase:'editFilm',script:82,director:DB.directors[k%132],scenes:p.scenes.map((x,i)=>({mode:x.modes[0],score:83+i,signature:false,individual:x.slots.map(j=>({id:cast[j].id,score:82+j%3,expected:80}))})),take:null,retakes:0,active:[],skill:false,months:[],awards:[],contracts:[],contractRevenue:0,productionCost:0,screenplay:{version:1,id:p.id,values:p.values.slice(),developed:p.values.slice()}};
 styleInit(f);d7Init(f);directorEventInit(f);aeInit(f);svInit(f);if(!legacy){postInit(f);f.postV2.checkedEvents=['entry','draft','delivery'];mdInit(f);f.marketingV2.seed=1234+k}S.film=f;editFilm(2);ok(f.phase==='marketing','edit '+k);return f}
 
 let wins=0,nom=0,films=0,paid=0,reloads=0;
 for(let k=0;k<51;k++){
  let f=make(k),s=mdState(f),b=bxState(f),frozen=JSON.stringify([f.stats,f.cast,f.director,f.performance]);
  mdBid();mdChoose('SELF');mdPreset(0);s.checkedEvents=['campaign','release'];mdLock();ok(f.phase==='release','release');
  for(let n=0;n<120&&f.phase==='release';n++){
   let z=awPending(f);if(z){
     let a=awState(f),r=awRound(f,z);
     if(r.stage==='brief'){let i=awCan(f,3)?3:0,spend=mdTotal(f);awAct(i);let after=mdTotal(f);awAct(i);ok(mdTotal(f)===after&&Math.abs(after-spend-AW_ACTIONS[i][2])<.011,'double spend');paid+=i!==0?1:0;}
     else if(r.stage==='nominees'){let n=mdTotal(f);awAdvance();ok(mdTotal(f)===n,'reveal cost');for(let cat of Object.values(r.categories)){ok(cat.nominees.some(x=>x.id===cat.winner)&&cat.nominees.length===5,'eligible winner');ok(Math.abs(cat.odds.reduce((n,z)=>n+z.prob,0)-1)<1e-8,'odds sum');}wins+=r.wins;nom+=r.nominations;let prev=JSON.stringify(f.awards);f=JSON.parse(JSON.stringify(f));S.film=f;s=mdState(f);b=bxState(f);ok(JSON.stringify(f.awards)===prev,'save migration');reloads++;}
     else if(r.stage==='ceremony')awSkip();else awAdvance();
   }else if(b.pending)bxChoose(14);else if(s.laterOffer)mdLaterChoice(1);else month();
  }
  ok(f.phase==='done'&&f.months.length===12,'finish '+k);
  ok(Object.keys(awState(f).rounds).length===9,'all shows');
  ok(JSON.stringify([f.stats,f.cast,f.director,f.performance])===frozen,'unchanged actors and final ratings');
  ok(Math.abs(f.result.gross-b.models[0].gross.reduce((n,x)=>n+x,0))<.05,'gross once');
  ok(Math.abs(f.result.profit-(s.settlement.theater+s.settlement.rights-s.settlement.producerCost))<.04,'profit once');
  ok(mdTotal(f)<=s.budget+.001&&awState(f).spent<=8,'budget');films++;
 }
 let festivalSelected=0,festivalRejected=0;
 for(let i=0;i<5;i++)for(let k=0;k<40;k++){
  let f=make(k),s=mdState(f);mdBid();mdChoose('SELF');s.plan='festival';s.budget=8;s.seed=k+1200;
  mdFestApply(i);let a=awState(f),r=a.festival;ok(r.id===i,'festival type');let spent=mdTotal(f);mdFestApply((i+1)%5);ok(mdTotal(f)===spent,'exclusive premiere');
  if(r.selected){festivalSelected++;awAdvance();awAdvance();awSkip();awAdvance();ok(r.stage==='done'&&Number.isFinite(r.wins),'festival ceremony')}else festivalRejected++;
 }
 // Same competitors and random draw, weak versus excellent player.
 let f=make(0),s=mdState(f);mdBid();mdChoose('SELF');awInit(f);let rates={};
 for(let q of [55,70,85,95]){s.snapshot.stats=Array(5).fill(q);s.snapshot.crit=q;s.snapshot.aud=q;s.snapshot.hype=q;let r=awOdds(f,AW_SHOW[8],'picture',{}).find(c=>c.id==='player');rates[q]=r.prob;}
 ok(rates[55]<rates[70]&&rates[70]<rates[85]&&rates[85]<rates[95]&&rates[95]<1,'monotonic but no guaranteed win');
 let oldSave=JSON.parse(JSON.stringify(f));delete oldSave.marketingV2;ok(awSummary(oldSave)==='', 'legacy marketing summary safe');
 ok(awCareerHTML().includes("data-awards-career")&&awCareerHTML().includes("인물별 수상 기록"),"career records");
 return {films,nom,wins,paid,reloads,festivalSelected,festivalRejected,rates};
 }.toString()+')()',sandbox,{timeout:600000})));
