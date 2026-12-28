const fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8'),data=html.match(/<script id="data"[^>]*>([\s\S]*?)<\/script>/)[1],src=html.match(/<script>([\s\S]*?)<\/script><\/body><\/html>/)[1];const stop=src.lastIndexOf('syncChemistry();save();render();');
const sandbox={document:{getElementById:()=>({textContent:data})},localStorage:{getItem:()=>null,setItem:()=>{}},location:{pathname:'/',search:''},window:{},URLSearchParams,console};
const ext=fs.readFileSync('screenplays-data.js','utf8')+'\n'+fs.readFileSync('screenplays.js','utf8')+'\n'+fs.readFileSync('director-events-data.js','utf8')+'\n'+fs.readFileSync('director-events.js','utf8')+'\n'+fs.readFileSync('actor-performance-data.js','utf8')+'\n'+fs.readFileSync('actor-events.js','utf8')+'\n'+fs.readFileSync('casting-strategy.js','utf8')+'\n'+fs.readFileSync('shooting-v2.js','utf8');
const result=vm.runInNewContext(ext+'\n'+src.slice(0,stop)+'\n('+function(){
 const a=(v,m)=>{if(!v)throw Error(m)},eq=(x,y)=>Math.abs(x-y)<.011;
 update=()=>{};const original=Math.random;Math.random=()=>.5;
 const cast=[...new Map(DB.cards.map(c=>[personKey(c),c])).values()].slice(0,10).map((c,i)=>({...c,slot:i}));
 const make=d=>{const f={director:d,phase:'shoot',genre:'드라마',subGenre:'',cast:cast.map(c=>({...c})),budget:400,spent:30,productionCost:0,productionEra:2020,scenes:[],active:[],skill:false,take:null,retakes:0,months:[],awards:[],contractRevenue:0};styleInit(f);directorEventInit(f);d7Init(f);return f};
 const take=(f,p)=>({score:70,mode:p.mode,directorGenreBonus:0,individual:sceneSlots[f.scenes.length].map(i=>({id:f.cast[i].id,score:70}))});
 a(DB.directors.length===132&&Object.keys(DIRECTOR_DECISIONS_V2).length===132,'coverage');
 a(new Set(Object.values(DIRECTOR_DECISIONS_V2).map(p=>p.skill)).size===132,'unique skill names');
 for(const d of DB.directors){
  const p=d7Profile(d),f=make(d),st=d7State(f),q=d7SkillQuote(f);S.film=f;
  a(p&&p.film===d.film&&p.scale[0]<=p.scale[1]&&p.fusion[0]!==p.fusion[1]&&p.fests.length===2,'profile '+d.id);
  a(d7CardHTML(d).includes(p.skill),'card '+d.id);
  f.genre=genreNames[p.fusion[0]];f.subGenre=genreNames[p.fusion[1]];a(d7Fusion(f)===2&&directorSceneGenreBonus(f)<=7,'fusion '+d.id);
  f.subGenre='';a(d7Fusion(f)===0,'single genre');
  for(let i=0;i<5;i++){st.scale=i;a(eq(d7BaseCost(f),eraMoney(D7_SCALE_COST[i],f)),'base cost');a(d7Underfunded(f,0)>=0&&d7Underfunded(f,0)<=4,'scale cap');}
  st.scale=1;f.take=take(f,p);f.take.mode=(p.mode+1)%5;a(!d7SkillAvailable(f),'wrong mode');f.take.mode=p.mode;f.take.directorTrait={id:'fake'};a(!d7SkillAvailable(f),'trait stack');delete f.take.directorTrait;
  f.take.directorGenreBonus=7;a(d7SkillAvailable(f),'genre cap available');const before=f.take.score;skill();a(f.skill&&st.skill&&f.take.score-before<=1&&eq(f.productionCost,q.cost),'skill cap or fee '+d.id);let cost=f.productionCost;skill();a(eq(f.productionCost,cost)&&st.ledger.length===1,'double skill');
  const g=make(d);S.film=g;g.scenes=[{score:65},{score:65}];g.productionStyle.fatigue=g.cast.map(()=>100);a(d7ConflictOffer(g)&&d7ConflictPending(g),'conflict '+d.id);const slots=sceneSlots[2];d7ResolveConflict(1);a(!d7ConflictPending(g)&&g.directorDecisions.conflict&&g.productionStyle.fatigue.every((v,i)=>v===(slots.includes(i)?92:100)),'conflict scope');const days=g.productionStyle.days;styleRest();a(g.productionStyle.days===days&&!d7ConflictOffer(g),'rest or conflict stacking');
  g.phase='editFilm';d7EditApply(g,3);a(g.directorDecisions.edit.festivalCut&&g.directorDecisions.edit.runtime>0,'festival cut');let c=g.productionCost;d7EditApply(g,0);a(g.productionCost===c,'edit double charge');
  g.crit=92;a(d7AwardChance(g,72,6)<=72&&d7AwardChance(g,72,9)<=72,'award cap');g.crit=60;a(d7AwardChance(g,0,6)===0,'no automatic award');
  Math.random=()=>0;a(d7Noise(g,0,7)===-p.variance[0],'variance low');Math.random=()=>.999999;a(d7Noise(g,1,8)>p.variance[1]-.001,'variance high');Math.random=()=>.5;
 }
 const legacy=make(DB.directors[0]);delete legacy.directorDecisions;a(d7BaseCost(legacy)===eraMoney(25,legacy)&&!d7Fusion(legacy)&&!d7ConflictOffer(legacy),'legacy neutral');
 Math.random=original;return {directors:132,skills:132,checks:'fusion, scale, variance, conflict, edit, festival, legacy, caps'};
}.toString()+')()',sandbox,{timeout:120000});console.log(JSON.stringify(result));
