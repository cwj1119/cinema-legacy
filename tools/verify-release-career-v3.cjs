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
 ok(Object.keys(RW_PROFILES).length===132&&DB.directors.every(d=>RW_PROFILES[d.id]?.basis),'132 screenplay profiles');
 let cast=[...new Map(DB.cards.map(c=>[personKey(c),c])).values()].filter(x=>x.fee<5).slice(0,10).map((c,slot)=>({...c,slot}));
 function make(k,legacy=false){let p=SCREENPLAYS_V1[k%51];let f={title:'MD QA',genre:p.genre,subGenre:'',genreSystemVersion:1,budget:180,spent:20,cast:cast.map(x=>({...x})),phase:'editFilm',script:82,director:DB.directors[k%132],scenes:p.scenes.map((x,i)=>({mode:x.modes[0],score:83+i,signature:false,individual:x.slots.map(j=>({id:cast[j].id,score:82+j%3,expected:80}))})),take:null,retakes:0,active:[],skill:false,months:[],awards:[],contracts:[],contractRevenue:0,productionCost:0,screenplay:{version:1,id:p.id,values:p.values.slice(),developed:p.values.slice()}};
 styleInit(f);d7Init(f);directorEventInit(f);aeInit(f);svInit(f);if(!legacy){postInit(f);f.postV2.checkedEvents=['entry','draft','delivery'];mdInit(f);f.marketingV2.seed=1234+k}S.film=f;editFilm(2);ok(f.phase==='marketing','edit '+k);return f}
 
 const counts={},results=[];let paid=0,changed=0,projected=0,reloads=0,totalIncidents=0,rivalMoves=0;
 // All film attributes preserved; real distribution, 26 weeks and awards.
 for(let k=0;k<24;k++){
  S.history=[];delete S.studioV3;S.film=null;if(k%2===0)ok(clCreateStudio('QA studio'),'career');let f=make(k),s=mdState(f),b=bxState(f);f.budget=70;
  if(k%2===0)ok(clAttach(f),'attach');
  const frozen=JSON.stringify([f.stats,f.performance,f.cast,f.director]);
  mdBid();mdChoose('SELF');mdPreset(0);s.checkedEvents=['campaign','release'];
  if(k%3===0)mdRegion(1,'variable');mdLock();ok(f.phase==='release','lock');let m=b.models[0],v=clRelease(f);ok(v.reviews.length===4&&v.reviews.every(x=>Number.isFinite(x.score)&&x.quote),'grounded reviews');
  counts[m.trajectory]=(counts[m.trajectory]||0)+1;
  for(let n=0;n<160&&f.phase==='release';n++){
   const show=awPending(f);
   if(show){const r=awRound(f,show);if(r.stage==='brief')awAct(0);else if(r.stage==='ceremony')awSkip();else awAdvance();continue}
   if(b.pending){bxChoose(14);continue}
   if(s.laterOffer){mdLaterChoice(1);continue}
   if(clWeekOpen(f)&&b.week<12&&k%3!==1){
    const id=CL_ACTIONS[(k+b.week)%CL_ACTIONS.length].id,q=clQuote(f,id),week=b.week;
    if(q.allowed){const snap=JSON.stringify(b.models),before=mdTotal(f),p=clProject(f,q);ok(JSON.stringify(b.models)===snap&&p&&Number.isFinite(p.net),'pure projection');projected++;
     clDecide(id,week);ok(Math.abs(mdTotal(f)-before-q.cost)<.011&&v.decisions.at(-1).id===id,'weekly expense');let after=mdTotal(f);clDecide(id,week);ok(mdTotal(f)===after&&v.decisions.filter(x=>x.week===week).length===1,'double click');if(q.cost)paid++;if(Math.abs(p.gross)>.01)changed++;
     if(week===2){f=clCopy(f);S.film=f;s=mdState(f);b=bxState(f);v=clRelease(f);ok(v.decisions.some(x=>x.week===week)&&mdTotal(f)===after,'resume decision');reloads++}
    }
   }
   month()
  }
  ok(f.phase==='done'&&b.week===26&&f.months.length===12,'settlement '+k);
  for(const x of f.releaseFeedbackV4?.entries||[]){ok(x.weeks.length>0&&x.weeks.every(w=>w.total===b.rows[w.week].total&&Math.abs(w.gross-(w.total-w.base))<.011&&Number.isFinite(w.payout)),'actual impact audit');ok(s.ledger.filter(l=>l.id===(x.id.startsWith('strategy:')?'cl-week:'+x.week:'bx:'+x.id.split(':')[1])).length===1,'one charge');}
  ok(JSON.stringify([f.stats,f.performance,f.cast,f.director])===frozen,'original ratings');
  const r=s.settlement;ok(Math.abs(r.profit-(r.theater+r.rights-r.producerCost))<.04,'profit exactly once');
  ok(mdTotal(f)<=s.budget+.001&&b.spend<=8.001,'shared budget');ok(Math.abs(v.spend-v.decisions.reduce((n,x)=>n+x.cost,0))<.011,'weekly ledger');
  ok(b.models.every(z=>z.remaining.every(x=>x>=0)),'no negative demand');ok(f.legacyV3&&Number.isFinite(f.legacyV3.potential),'legacy');
  totalIncidents+=b.events.length;rivalMoves+=b.models.slice(1).flatMap(x=>x.moves).length;
  if(f.studioV3){let c=clStudio();ok(c.catalog.length===1&&c.ledger.filter(x=>x.key===f.studioV3.id+':film').length===1,'career settlement once');let cash=c.cash;mdFinish(f);ok(c.cash===cash,'repeat finish');
   const x=c.catalog[0];for(let i=0;i<10;i++)clTick(c);ok(x.legacy.checkpoints.length===2&&x.legacy.checkpoints.map(x=>x.age).join(',')==='5,10','legacy aging');let expected=300+c.ledger.reduce((n,x)=>n+x.amount,0);ok(Math.abs(c.cash-expected)<.03,'studio cash ledger');ok(c.rivals.every(x=>x.films===1),'persistent rivalry');ok(c.genres[f.genre]===1&&Object.keys(c.relations).length>0,'career growth');
   let f2={budget:45,genre:f.genre,phase:'screenplay',spent:3,productionCost:0};if(clCanStart(c,45)){clSelectSequel(x.id);ok(clAttach(f2)&&f2.studioV3.parent===x.id,'sequel');clAbandon(f2);let after=c.cash;clAbandon(f2);ok(c.cash===after,'abandon once');}
  }else{ok(!clStudio(),'standalone untouched');clLegacyPreview(10);ok(f.legacyV3.checkpoints.length===2,'single legacy preview')}
  results.push(r.profit)
 }
 ok(paid>10&&changed>10&&projected>30&&rivalMoves>10&&totalIncidents>10,'decisions meaningful');
 // Repeat a single studio portfolio under commercial financing rather than resetting cash.
 S.film=null;S.history=[];delete S.studioV3;ok(clCreateStudio('Portfolio QA'),'portfolio create');let c=clStudio(),portfolio=[],sequence=[];
 for(let k=0;k<8;k++){
  if(!clCanStart(c,45)){clRestructure();if(!clCanStart(c,45))break}
  let f=make(28+k),s=mdState(f),b=bxState(f);f.budget=45;
  if(k&&k%3===0)c.sequel=c.catalog[0].id;
  ok(clAttach(f),'portfolio attach');mdBid();
  const offer=s.offers.find(o=>o.id!=='SELF'&&o.plans.includes('platform'))||s.offers.find(o=>o.id==='SELF');
  mdChoose(offer.id);mdSet('plan','platform');mdPreset(0);
  for(let r=0;r<6;r++){mdRegion(r,'fixed');mdFollow(r,'tv','fixed');mdFollow(r,'svod','fixed');}
  s.checkedEvents=['campaign','release'];mdLock();ok(f.phase==='release','portfolio release');
  for(let n=0;n<160&&f.phase==='release';n++){const show=awPending(f);if(show){let r=awRound(f,show);if(r.stage==='brief')awAct(0);else if(r.stage==='ceremony')awSkip();else awAdvance()}else if(b.pending)bxChoose(14);else if(s.laterOffer)mdLaterChoice(0);else{if(clWeekOpen(f)&&b.week<5){const opts=CL_ACTIONS.map(a=>clQuote(f,a.id)).filter(q=>q.allowed).map(q=>({q,p:clProject(f,q)})).filter(x=>x.p.net>.1).sort((a,z)=>z.p.net-a.p.net);if(opts.length)clDecide(opts[0].q.a.id,b.week)}month()}}
  ok(f.phase==='done'&&c.catalog.length===k+1,'portfolio finish');portfolio.push(f.result.profit);sequence.push(c.cash);
 }
 ok(portfolio.length===8&&c.catalog.length===8&&c.rivals.every(x=>x.films===8),'sustained portfolio');
 ok(Math.abs(c.cash-(300+clSum(c.ledger.map(x=>x.amount))))<.04,'portfolio financial ledger');
 ok(c.catalog[0].legacy.checkpoints.some(x=>x.age===5),'portfolio milestone');
 const portfolioSummary={films:portfolio.length,profit:mdRound(clSum(portfolio)),cash:c.cash,debt:c.debt,reputation:c.reputation,sequence};
 // Exercise every individual rewrite with a fresh pre-production state; ensure base data untouched.
 const baseScripts=JSON.stringify(SCREENPLAYS_V1);
 for(let i=0;i<132;i++){const f=make(i),p=SCREENPLAYS_V1[i%51];S.film=f;f.phase='script';f.screenplay={version:1,id:p.id,values:p.values.slice(),developed:null};f.productionCost=0;
  const q=rwQuote(f,2);ok(q&&q.delta.some(x=>x>0)&&q.delta.some(x=>x<0),'rewrite tradeoff');
  rwChoose(2);ok(f.screenplay.rewriteV4?.choice===2,'rewrite applied');const cost=f.productionCost;rwChoose(2);ok(f.productionCost===cost&&d7State(f).ledger.filter(x=>x.kind==='rewrite').length===1,'rewrite once');
  ok(spValues(f).join()===q.vals.join()&&spScene(f,f.screenplay.rewriteV4.sceneIndex).modes[0]===f.screenplay.rewriteV4.mode,'rewrite overlay');
  const val=spFinalize(f,1);ok(Number.isFinite(val)&&JSON.stringify(SCREENPLAYS_V1)===baseScripts,'screenplay originals');
 }
 // V5 acceptance, independent festivals, automatic weekly operation and reception archive.
 let v5Invited=0,v5Rejected=0,v5Comments=0,v5AutoCost=0,v5Shows=0;
 for(let i=0;i<12;i++){
  S.film=null;S.history=[];delete S.studioV3;
  const f=make(i),s=mdState(f);mdBid();mdChoose('SELF');mdPreset(0);s.checkedEvents=['campaign','release'];
  const initial=mdTotal(f);v5Prepare(f);ok(f.festivalV5.rounds.length===5&&mdTotal(f)===initial,'auto submissions no extra charge');const before=JSON.stringify(f.festivalV5);v5Prepare(f);ok(JSON.stringify(f.festivalV5)===before,'idempotent submissions');
  v5Invited+=f.festivalV5.rounds.filter(x=>x.selected).length;v5Rejected+=f.festivalV5.rounds.filter(x=>!x.selected).length;
  mdLock();ok(f.phase==='release','V5 lock');v5Sync(f);
  const frozen=JSON.stringify([f.stats,f.performance,f.cast,f.director]);let count=0;
  for(let n=0;n<180&&f.phase==='release';n++){
   const r=v5FestPending(f),show=awPending(f);if(r){if(r.stage==='ceremony')awSkip();else awAdvance();continue}
   if(show){const round=awRound(f,show);if(round.stage==='brief')awAct(0);else if(round.stage==='ceremony')awSkip();else awAdvance();continue}
   if(bxState(f).pending&&v5Major(f)){bxChoose(14);continue}if(s.laterOffer){mdLaterChoice(1);continue}v5Advance(4);count++;
  }
  ok(f.phase==='done'&&f.months.length===12&&bxState(f).week===26,'V5 completed');ok(JSON.stringify([f.stats,f.performance,f.cast,f.director])===frozen,'V5 ratings unchanged');
  ok(f.festivalV5.rounds.every(r=>!r.selected||r.stage==='done'&&Number.isFinite(r.wins)),'independent festivals complete');
  for(const r of f.festivalV5.rounds.filter(x=>x.selected)){v5Shows++;if([1,2,3].includes(r.id))ok(new Set(Object.values(r.categories).map(x=>x.winner)).size===Object.keys(r.categories).length,'festival exclusivity per show')}
  const v=f.receptionV5,ev=v6Facets(f,s.finalRating);ok(v.critics.length===7&&v.audience.length>0&&new Set(v.audience.map(x=>x.text)).size===v.audience.length,'unique reception');
  ok(v.reviewVersion===6&&v.critics.every(x=>x.version===6&&x.text.length>100&&x.evidenceKeys.every(k=>ev.some(y=>y.key===k)))&&new Set(v.critics.map(x=>x.score)).size>=3,'independent grounded long reviews');
  ok(v.audience.every(x=>x.persona&&x.week>0&&x.stars>=.5&&x.stars<=5&&ev.some(y=>y.key===x.evidence)),'grounded review references');
  ok(v.autoSpend<=2.001&&mdTotal(f)<=s.budget+.001&&bxState(f).spend<=8.001,'automatic cost caps');
  ok(Math.abs(s.settlement.profit-(s.settlement.theater+s.settlement.rights-s.settlement.producerCost))<.04,'V5 profit exactly once');
  ok(S.history[0].receptionV5.audience.length===v.audience.length,'archive saved');
  const stable=JSON.stringify(v.audience);v5Sync(f);ok(JSON.stringify(v.audience)===stable,'reload idempotence');
  ok(new Set(v.audience.map(x=>x.persona)).size>=9&&new Set(v.audience.map(x=>x.stars)).size>=3,'audience diversity');v5Comments+=v.audience.length;v5AutoCost+=v.autoSpend;
 }
 ok(v5Invited>0&&v5Rejected>0&&v5Shows===v5Invited,'festival balance');
 console.log(JSON.stringify({v5Films:12,v5Invited,v5Rejected,v5Shows,v5Comments,v5AutoCost}));

 // Actual candidate distributions for five festivals and Oscar. 24 scenarios × 5,000 draws.
 // Seeded draw helper is identical to awResolve, no external random approximation.
 let draws=0,upsets=0,expectedUpsets=0,maxError=0,binExpected=0,binActual=0,elite=[],genreWeights=new Set();
 for(let ix=0;ix<6;ix++){
  let film=make(ix),s=mdState(film),a=awInit(film);mdBid();mdChoose('SELF');
  const r={id:ix,circuitV4:true,circuitV5:true,jury:fvJury(film,ix%5),stage:'brief',event:0};
  const show=ix<5?v5FestShow(r):AW_SHOW[8];
  if(ix<5)genreWeights.add(V6_FEST_WEIGHTS[ix].join(','));
  for(const quality of [55,75,90,100]){
   s.snapshot.stats=Array(5).fill(quality);s.snapshot.crit=quality;s.snapshot.aud=quality;
   film.script=quality;film.performance.forEach(x=>x.score=quality);film.scenes.forEach(x=>x.score=quality);film.screenplay.developed=Array(5).fill(quality);
   const odds=ix<5?v5WithFest(film,r,()=>awOdds(film,show,'picture',r)):awOdds(film,show,'picture',r);
   ok(odds.every(x=>Number.isFinite(x.prob)&&x.prob>0)&&Math.abs(odds.reduce((n,x)=>n+x.prob,0)-1)<1e-10,'finite probabilities');
   const player=odds.find(x=>x.id==='player');ok(player&&player.prob>0,'100 score or any eligible film never zero');if(quality===100)elite.push(player.prob);
   const counts=new Map(odds.map(x=>[x.id,0]));
   for(let n=1;n<=5000;n++){const winner=v6Pick(odds,mdHash(n+ix*17576+quality*997,'awWin:'+show[0]+':picture'));counts.set(winner.id,counts.get(winner.id)+1);draws++;if(winner.prob<.08&&odds[0].prob>=.35)upsets++;if(winner.prob<.05)binActual++}
   expectedUpsets+=5000*odds.filter(x=>x.prob<.08&&odds[0].prob>=.35).reduce((n,x)=>n+x.prob,0);
   binExpected+=5000*odds.filter(x=>x.prob<.05).reduce((n,x)=>n+x.prob,0);
   maxError=Math.max(maxError,...odds.map(x=>Math.abs(counts.get(x.id)/5000-x.prob)));
   if(ix<5&&quality===100){
    v5WithFest(film,r,()=>{awNominate(film,show,r);awResolve(film,show,r);const html=awTable(film,show,r);ok(!/\d+%/.test(html),'no numeric award odds');for(const [k,cat] of Object.entries(r.categories))for(const id of cat.excluded||[])ok(v6CatOutlook(film,show,k,r,cat,id,true).includes('심사 제외'),'excluded not zero')});}
  }
 }
 ok(draws===120000&&genreWeights.size===5&&maxError<.035&&Math.abs(upsets-expectedUpsets)/draws<.006&&Math.abs(binActual-binExpected)/draws<.006,'calibrated actual award draw');
 ok(elite.every(p=>p>.4),'excellent work competitive');
 const low=make(5),lq=mdState(low).snapshot;low.scenes.forEach(x=>x.score=55);low.performance.forEach(x=>x.score=55);lq.stats=Array(5).fill(60);low.script=60;v6Rate(low,lq,100);ok(lq.crit<90,'no perfect critic inflation from raw 100');
 console.log(JSON.stringify({v6Draws:draws,maxError,upsets,expectedUpsets,lowOddsWins:binActual,lowOddsExpected:binExpected,elite,weakRaw100:lq.crit}));

 // Financing loss, emergency recap once, and repayment accounting.
 S.film=null;delete S.studioV3;clCreateStudio('Stress');const stress=clStudio();clCash(stress,'loss',-390,'stress loss');ok(stress.debt===90&&stress.cash===0&&!clCanStart(stress,45),'funding limit');clRestructure();let rec=stress.cash;clRestructure();ok(stress.cash===rec&&stress.equity===.25&&clCanStart(stress,45),'single recap');clRepay();ok(stress.debt===0&&Math.abs(stress.cash-(300+clSum(stress.ledger.map(x=>x.amount))))<.03,'repay ledger');
 delete S.studioV3;S.film=null;
 // Model trajectories produce distinct actual curves at fixed demand; no cap inflation.
 const profiles={};for(const id of Object.keys(CL_TRAJECTORIES)){
  const m=bxModel('player',1,'platform',[100,0,0,0,0,0],[90,0,0,0,0,0],79,82,Array(12).fill(80),110,0);m.trajectory=id;
  for(let w=0;w<26;w++)bxWeek([m],w,444,[365,0,0,0,0,0]);ok(clSum(m.gross)<=100.01,'cap');profiles[id]=[m.history[0],m.history[1],clSum(m.history.slice(4))];
 }ok(new Set(Object.values(profiles).map(JSON.stringify)).size>=6,'distinct curves');
 // Old saved active film: lazy migration without changing scores or completed rows, and legacy summary with no marketing.
 let f=make(0);mdBid();mdChoose('SELF');mdPreset(0);mdState(f).checkedEvents=['campaign','release'];mdLock();month();const hist=JSON.stringify(bxState(f).rows);delete f.releaseV3;clEnsure(f);ok(JSON.stringify(bxState(f).rows)===hist&&f.releaseV3.startWeek===1,'old save migration');
 return {films:results.length,paid,changed,projected,reloads,totalIncidents,rivalMoves,trajectories:counts,profiles,profit:{min:Math.min(...results),max:Math.max(...results),mean:mdRound(clSum(results)/results.length)},career:true,portfolio:portfolioSummary};
 }.toString()+')()',sandbox,{timeout:600000})));
