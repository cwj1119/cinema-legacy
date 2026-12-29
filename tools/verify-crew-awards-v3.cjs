const fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto');
const html=fs.readFileSync('index.html','utf8'),data=html.match(/<script id="data"[^>]*>([\s\S]*?)<\/script>/)[1],src=html.match(/<script>([\s\S]*?)<\/script><\/body><\/html>/)[1],stop=src.lastIndexOf('syncChemistry();save();render();');
if(crypto.createHash('sha256').update(data).digest('hex')!=='ac6c238e92abebb971d831f97bdacc39836967a3da9d88928b51f0b0ae07bb27')throw Error('approved existing DB changed');
const ext=['screenplays-data.js','screenplays.js','director-events-data.js','director-events.js','actor-performance-data.js','actor-events.js','casting-strategy.js','shooting-v2.js','crew-data.js','post-production-data.js','post-production-v2.js','distribution-data.js','marketing-v2.js'].map(p=>fs.readFileSync(p,'utf8')).join('\n');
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
 
 const counts={};let repeats=0,draws=0;const template=make(0);
 for(let k=0;k<1200;k++){
  let f=JSON.parse(JSON.stringify(template));S.film=f;f.genre=SCREENPLAYS_V1[k%51].genre;f.director=DB.directors[k%132];f.phase='script';postInit(f);f.scenes=[];f.postV2.seed=(k*2654435761)>>>0;
  for(const role of ['C','E','M']){
   let ids=postOffers(f,role);ok(ids.length===5&&new Set(ids).size===5,'five unique');
   for(const id of ids)counts[id]=(counts[id]||0)+1;
   const prev=S.history[0]?.postV2?.offers[role]||[];repeats+=ids.filter(x=>prev.includes(x)).length;draws+=5;
   const cost=f.productionCost;f.phase=role==='C'?'script':'editFilm';postReroll(role);
   let second=postOffers(f,role);ok(second.length===5&&second.every(id=>!ids.includes(id))&&f.productionCost===cost,'free distinct reroll');
   postReroll(role);ok(JSON.stringify(second)===JSON.stringify(postOffers(f,role)),'one reroll');
   let saved=JSON.parse(JSON.stringify(f));ok(JSON.stringify(postOffers(saved,role))===JSON.stringify(second),'save stable');
   f.phase='script';
  }
  S.history=[JSON.parse(JSON.stringify(f)),...S.history].slice(0,2);
 }
 ok(Object.keys(counts).length===130,'all appear');
 ok(repeats===0,'no immediate repeat');
 ok(POST_CREW_MAP.get('M11').ovr===93&&POST_CREW_MAP.get('M11').tier==='S'&&POST_CREW_MAP.get('M13').ovr===92&&POST_CREW_MAP.get('M13').tier==='S','approved promotions');
 let f=make(0);mdBid();mdChoose('SELF');awInit(f);
 const show=AW_SHOW.at(-1);ok(show[3].at(-1)==='picture'&&['leadM','leadF','supportM','supportF'].every(k=>show[3].includes(k)),'categories and order');
 const actors=[DB.cards.find(c=>awGender(c)==='M'),DB.cards.find(c=>awGender(c)==='F')];
 f.cast=[...actors,...actors];f.performance=f.cast.map((c,slot)=>({...c,slot,count:3,score:90-slot}));
 for(const k of ['leadM','leadF','supportM','supportF'])ok(awPeople(f,k).length===1&&awGender(f.cast[awPeople(f,k)[0].slot])===k.slice(-1),'gender');
 return {draws,unique:Object.keys(counts).length,min:Math.min(...Object.values(counts)),max:Math.max(...Object.values(counts)),repeats};
 }.toString()+')()',sandbox,{timeout:600000})));
