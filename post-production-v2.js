/* Approved Cinema Legacy Post Production V2. New films only; all effects are bounded. */
const POST_CREW_MAP=new Map(POST_CREW.map(x=>[x.id,x]));
const POST_SP_MAP=new Map(POST_SCREENPLAYS.map(x=>[x.id,x]));
const POST_REL=new Map(POST_CHEMISTRY.map(x=>[x.crew+'|'+x.director,x]));
const POST_ROLE={C:'촬영감독',E:'편집감독',M:'음악감독'};
const POST_SCALE=[.75,1,1.25,1.5,2],POST_CREW_CAP=[1.8,3.25,3.6,4,4.5],POST_CAP=[1.5,3,4.5,6,8];
const POST_MODES=['감독판','극장판','공동 편집','영화제 출품판'];
const POST_GRAMMARS=[
 {name:'연속 편집',cost:0,days:0,d:[0,0,0],req:'항상 가능'},
 {name:'롱테이크',cost:.1,days:1,d:[.5,-.5,0],req:'모드 0·4, 점수 80 이상 2장면'},
 {name:'비선형',cost:.2,days:2,d:[.75,-.75,0],req:'서사 구조 75 이상, 주역 참여 2장면'},
 {name:'몽타주',cost:.15,days:1,d:[.25,0,.25],req:'모드 2 자료 2장면'},
 {name:'교차 편집',cost:.15,days:1,d:[-.5,.5,.25],req:'모드 1·3 자료 2장면'},
 {name:'미니멀 편집',cost:.1,days:1,d:[.5,-.5,0],req:'모드 0·4 자료 2장면'}
];
const POST_ENH=[
 {id:'music-min',cat:'음악',name:'절제형',cost:.35,days:2,d:[1,-.5,0],genres:['드라마','미스터리','공포','전기','로맨스']},
 {id:'music-mel',cat:'음악',name:'선율형',cost:.65,days:3,d:[-.5,1,0],genres:['로맨스','뮤지컬','어드벤처','판타지','스포츠']},
 {id:'sound-clear',cat:'음향',name:'명료형',cost:.25,days:1,d:[.5,0,.5],genres:['드라마','범죄','미스터리','코미디','시대극·역사']},
 {id:'sound-impact',cat:'음향',name:'몰입형',cost:.55,days:2,d:[-.5,1,.5],genres:['액션','전쟁','공포','SF','스릴러']},
 {id:'color-natural',cat:'색보정',name:'자연형',cost:.25,days:1,d:[.5,.5,0],genres:['드라마','로맨스','전기','스포츠','서부극']},
 {id:'color-style',cat:'색보정',name:'표현형',cost:.55,days:2,d:[.5,-.5,1],genres:['공포','판타지','SF','시대극·역사','스릴러']},
 {id:'vfx-repair',cat:'VFX',name:'보수형',cost:.4,days:2,d:[0,0,.75],genres:['SF','액션','판타지','전쟁','어드벤처']},
 {id:'vfx-spectacle',cat:'VFX',name:'스펙터클형',cost:1.2,days:3,d:[-.5,.75,1],genres:['SF','액션','판타지','전쟁','어드벤처']}
];
const postBlank=(mode=2)=>({mode,grammar:0,ending:'base',length:[0,0,0,0,0],enh:[]});
function postInit(f){f.postV2={version:2,seed:(Math.random()*4294967296)>>>0,offers:{},contracts:{},benefitUsed:{},coverage:null,coveragePlan:null,pickup:null,draft:null,preview:null,revised:false,locked:false,checkedEvents:[],events:[],pending:null,ledger:[],finalized:false,ready:false}}
function postState(f){const s=f?.postV2;return s?.version===2&&s.offers&&s.contracts&&s.benefitUsed&&Array.isArray(s.ledger)&&Array.isArray(s.checkedEvents)&&Array.isArray(s.events)?s:null}
function postProfile(f){return POST_SP_MAP.get(f?.screenplay?.id)}
const postScale=f=>d7State(f)?.scale??1;
const postPrice=(f,x)=>eraMoney(x*POST_SCALE[postScale(f)],f);
function postHash(seed,key){let h=seed>>>0;for(const x of String(key)){h=Math.imul(h^x.charCodeAt(0),16777619)>>>0}h^=h>>>16;return (h>>>0)/4294967296}
function postSpent(f,kind){return roundMoney(postState(f).ledger.filter(x=>x.kind===kind).reduce((a,x)=>a+x.cost,0))}
function postReserve(f){// Legacy cost and minimum marketing budget are already reserved by directorEventAvailableBudget.
 const mx=(n,fn)=>Math.max(...Array.from({length:n},(_,i)=>fn(i)));
 let r=mx(3,i=>styleQuote(f,'market',i).cost);
 if(['script','shoot','editFilm'].includes(f.phase))r+=mx(4,i=>styleQuote(f,'edit',i===3?0:i).cost+d7EditQuote(f,i).cost);
 if(f.phase==='script')r+=mx(3,i=>styleQuote(f,'prep',i).cost)+mx(3,i=>styleQuote(f,'script',i).cost);
 if(['script','shoot'].includes(f.phase))r+=Math.max(0,5-f.scenes.length-(f.take?1:0))*mx(5,i=>styleQuote(f,'shoot',i).cost);
 return r
}
// Casting budget is for actors. The approved per-scale crew and post caps
// are independent production envelopes. Every contract still enters actual film cost.
function postBudgetCap(f,kind){return Number(f.budget)>0?eraMoney((kind==='crew'?POST_CREW_CAP:POST_CAP)[postScale(f)],f):0}
function postAvailable(f,kind){return Math.max(0,roundMoney(postBudgetCap(f,kind)-postSpent(f,kind)))}
function postBudgetText(f,kind){return '총 한도 '+money(postBudgetCap(f,kind))+' · 계약/집행 '+money(postSpent(f,kind))+' · 잔여 '+money(postAvailable(f,kind))}

function postDedicatedSpent(f){return (postState(f)?.ledger||[]).filter(x=>x.funding==='post-v2').reduce((sum,x)=>sum+x.cost,0)}
function postCharge(f,kind,key,label,cost,days,slots=[],fatigue=0){
 const s=postState(f),ops=styleState(f);if(!s||s.ledger.some(x=>x.key===key)||!Number.isFinite(cost)||cost<0||cost>postAvailable(f,kind)+1e-8)return false;
 s.ledger.push({kind,key,label,cost,days,slots:slots.slice(),fatigue,funding:"post-v2"});
 if(ops){styleRecord(f,'post-v2',label,{cost,days,load:fatigue});for(const j of slots)ops.fatigue[j]=clamp((ops.fatigue[j]||0)+fatigue,0,100)}
 else f.productionCost=roundMoney((f.productionCost||0)+cost);
 return true
}
const postGenre=(c,g)=>[94,90,86][c.genres.indexOf(g)]??68;
function postFit(f,c){let q=postGenre(c,f.genre),sub=f.subGenre&&f.subGenre!==f.genre?f.subGenre:null;return sub?.length?q*.7+postGenre(c,sub)*.3:q}
function postFee(f,c,chem=false){return eraMoney(c.fee*(chem ? .92 : 1),f)}
function postPair(f,c){return POST_REL.get(c.id+'|'+f.director?.id)}
function postOffers(f,role){
 const s=postState(f);if(!s||!POST_ROLE[role]||!f.director)return [];
 const existing=(s.offers[role]||[]).filter(id=>POST_CREW_MAP.get(id)?.role===role);
 if(existing.length>=5||s.contracts[role])return existing;
 const pool=POST_CREW.filter(c=>c.role===role),available=postAvailable(f,'crew'),price=c=>postFee(f,c,!!postPair(f,c));
 const recent=new Set((typeof S!=='undefined'&&Array.isArray(S.history)?S.history.slice(0,2):[]).flatMap(x=>[...(x.postV2?.offers?.[role]||[]),...(x.postV2?.previousOffers?.[role]||[])]));
 const excluded=new Set(s.previousOffers?.[role]||[]),chosen=existing.slice(),reroll=s.rerolls?.[role]||0;
 const rank=pool.slice().sort((a,b)=>price(a)-price(b)),low=new Set(rank.slice(0,Math.ceil(rank.length*.4)).map(c=>c.id));
 const hash=(id,n)=>{let h=Math.imul(s.seed^Math.imul(n+1,0x9e3779b9)^Math.imul(reroll+1,0x85ebca6b),0x27d4eb2d);return postHash(h>>>0,role+id)};
 function pick(kind){
  let candidates=pool.filter(c=>!chosen.includes(c.id)&&!excluded.has(c.id)&&(!kind||low.has(c.id)));
  if(!candidates.length)candidates=pool.filter(c=>!chosen.includes(c.id)&&(!kind||low.has(c.id)));
  if(kind&&candidates.some(c=>price(c)<=available))candidates=candidates.filter(c=>price(c)<=available);
  if(candidates.some(c=>!recent.has(c.id)))candidates=candidates.filter(c=>!recent.has(c.id));else if(kind){const alt=rank.filter(c=>!chosen.includes(c.id)&&!excluded.has(c.id)&&!recent.has(c.id)&&price(c)<=available);if(alt.length)candidates=alt.slice(0,Math.max(1,Math.ceil(rank.length*.4)))}
  const weight=c=>kind?1:Math.exp((postFit(f,c)-80)/18)*(.7+c.ovr/150)*(price(c)<=available?1.25:.55)*(postPair(f,c)?1.3:1);
  let total=candidates.reduce((n,c)=>n+weight(c),0),r=hash('draw',chosen.length)*total;
  for(const c of candidates){r-=weight(c);if(r<=0)return c.id}return candidates.at(-1).id;
 }
 if(!chosen.length)chosen.push(pick(true));
 while(chosen.length<5)chosen.push(pick(false));
 s.offers[role]=chosen;return chosen
}
function postReroll(role){
 const f=F(),s=postState(f);if(!s||!postRoleOpen(f,role)||s.contracts[role]||s.rerolls?.[role]||s.pending||directorEventPending(f))return;
 (s.previousOffers??={})[role]=postOffers(f,role).slice();(s.rerolls??={})[role]=1;delete s.offers[role];if(s.selected)delete s.selected[role];postOffers(f,role);update()
}
function postRoleOpen(f,r){return r==='C'?f.phase==='script'&&!f.scenes.length:['E','M'].includes(r)&&f.phase==='editFilm'&&!postState(f)?.locked}
function postHire(role,id,chem=false){const f=F(),s=postState(f);if(!s||!postRoleOpen(f,role)||Object.prototype.hasOwnProperty.call(s.contracts,role)||directorEventPending(f)||s.pending)return;
 if(id==='house'){s.contracts[role]={id:'house',chem:false,fee:0};update();return}
 const c=POST_CREW_MAP.get(id);if(!c||c.role!==role||!postOffers(f,role).includes(id)||chem&&!postPair(f,c))return;
 const fee=postFee(f,c,chem);if(fee>postAvailable(f,'crew')+1e-8)return;
 if(!postCharge(f,'crew','hire:'+role,c.name+' 계약',fee,0))return;
 s.contracts[role]={id,chem:!!chem,fee};update()
}
function postHouse(f,role){const s=postState(f);if(s&&!Object.prototype.hasOwnProperty.call(s.contracts,role))s.contracts[role]={id:'house',chem:false,fee:0}}
function postCrew(f,role){const x=postState(f)?.contracts[role];return x&&!x.chem&&!postState(f).benefitUsed[role]?POST_CREW_MAP.get(x.id):null}
function postCrewReady(f,c){return c&&c.stats[c.skill]>=80&&postFit(f,c)>=80}
function postShotQuote(f,i,q){const s=postState(f),c=postCrew(f,'C'),n=f.scenes.length,sc=postProfile(f)?.scenes[n],slots=spSceneSlots(f,n),scale=postScale(f);if(!s||s.dpEnabled===false||!postCrewReady(f,c)||!sc||f.retakes)return q;
 const m=i,w=sc.weight,d=sc.difficulty,a=slots.length,p=slots.includes(0)||slots.includes(1),both=slots.includes(0)&&slots.includes(1),j=n+1,has=(...xs)=>xs.includes(m);
 const ok=c.rule?c.rule.split(',').map(Number).includes(m)&&d>=75:[has(0,4)&&(w>=24||d>=85),has(3,4)&&d>=80,has(1,4)&&d>=75,m===3&&[3,4].includes(j),m===3&&d>=85,has(0,4)&&j>=2&&j<=4,has(1,4)&&both,has(0,4)&&[1,5].includes(j),has(3,4)&&j>=2&&j<=4,m===4&&[1,5].includes(j),m===0&&w>=20,m===3&&a>=4,has(2,4)&&p,has(4,1)&&a>=3,has(1,3)&&[3,4].includes(j),m===4&&p,m===3&&d>=80&&scale>=2,has(0,4)&&j<=3,m===3&&w>=24,has(2,3)&&p,m===4&&j<=4,has(2,3)&&d>=70,has(4,1)&&d>=75,has(0,4)&&scale<=2,has(2,3)&&scale<=2,has(0,4)&&[2,3].includes(j),has(3,2)&&d>=75,m===4&&a>=3,has(2,4)&&j>=2,has(0,4)&&p][+c.id.slice(1)-1];
 if(!ok)return q;
 const next={...q};if(c.effect==='fatigue')next.load=Math.max(0,q.load-2);else next.days=Math.max(1,q.days-1);
 if(next.load!==q.load||next.days!==q.days)s.benefitUsed.C={id:c.id,scene:n+1,effect:c.effect};
 return next
}
function postFatigueOK(f,slots,load){const ops=styleState(f);return !!ops&&slots.every(j=>f.cast[j]&&(ops.fatigue[j]||0)+load<=80)}
function postCoveragePick(id){const f=F(),s=postState(f),p=postProfile(f);if(!s||!p||f.phase!=='shoot'||f.scenes.length!==4||f.take||s.coverage||directorEventPending(f)||d7ConflictPending(f)||svBlocked(f))return;
 if(id==='base'){s.coveragePlan=null;update();return}
 const v=p.variants.find(x=>x.id===id);if(!v||!postFatigueOK(f,p.slots,2)||postPrice(f,.12)>postAvailable(f,'post'))return;
 s.coveragePlan=id;update()
}
function postAcceptCoverage(f){const s=postState(f),p=postProfile(f);if(!s||!p||f.scenes.length!==4||!s.coveragePlan||s.coverage)return;
 const v=p.variants.find(x=>x.id===s.coveragePlan);if(v&&f.take?.mode===v.mode&&postFatigueOK(f,p.slots,2)&&postCharge(f,'post','coverage','대안 결말 '+v.id+' 촬영',postPrice(f,.12),1,p.slots,2))s.coverage=v.id;
 s.coveragePlan=null
}
function postEndAvailable(f,id){const s=postState(f);return id==='base'||s.coverage===id||s.pickup?.ending===id}
function postRuntime(f,p){const a=postProfile(f),total=a.runtime+(postScale(f)-1)*3+[8,-8,0,4][p.mode];
 const raw=POST_RATIOS[f.genre].map((x,i)=>total*(.65*x+.35*a.scenes[i].weight)/100),mins=raw.map(Math.floor),left=total-mins.reduce((a,b)=>a+b,0);
 raw.map((v,i)=>[v-mins[i],i]).sort((a,b)=>b[0]-a[0]||a[1]-b[1]).slice(0,left).forEach(x=>mins[x[1]]++);
 return {base:total,mins:mins.map((v,i)=>v+p.length[i]),total:total+p.length.reduce((a,b)=>a+b,0)}
}
function postEvidence(f){const p=postProfile(f);return f.scenes.map((s,i)=>({mode:s.mode,score:s.score,weight:p.scenes[i].weight,difficulty:p.scenes[i].difficulty,slots:spSceneSlots(f,i),n:i+1}))}
function postGrammarScene(f,id,x){switch(id){case 1:return [0,4].includes(x.mode)&&x.score>=80;case 2:return (spValues(f)||[])[3]>=75&&x.slots.some(j=>j<2);case 3:return x.mode===2;case 4:return [1,3].includes(x.mode);case 5:return [0,4].includes(x.mode);default:return false}}
function postGrammarCount(f,id){return id===0?2:postEvidence(f).filter(x=>postGrammarScene(f,id,x)).length}
function postGrammarOK(f,id){return !!POST_GRAMMARS[id]&&(postGrammarCount(f,id)>=2||postState(f).pickup?.grammar===id&&postGrammarCount(f,id)===1)}
function postEditBenefit(f,d){let c=postCrew(f,'E');if(!postCrewReady(f,c))return false;const e=postEvidence(f),v=spValues(f),g=d.grammar,adj=d.length.some(Boolean),cont=g===0&&adj,cross=g===4,mont=g===3,non=g===2,min=g===5,long=g===1,has=(...ms)=>e.some(x=>ms.includes(x.mode)),inc=(...ns)=>e.some(x=>ns.includes(x.n));
 const ok=c.rule?c.rule.split(',').map(Number).includes(g)&&e.some(x=>x.score>=75):[(cross||mont)&&e.some(x=>x.weight>=24),(cont||cross)&&inc(4),(non||mont)&&v[1]>=75,(non||cross)&&inc(3)&&inc(4),(cont||cross)&&inc(2,3),(cross||cont)&&postScale(f)>=2,(mont||cross)&&inc(4),(non||cross)&&v[3]>=75,(mont||cross)&&has(2,3),cross&&has(3),(non||min)&&has(4),(non||cross)&&!!f.subGenre,(non||cross)&&inc(3),(mont||cross)&&has(1),(non||cross)&&v[4]>=65,mont&&v[1]>=75,(cont||long)&&e.some(x=>x.slots.includes(0)&&x.slots.includes(1)),(cont||cross)&&e.some(x=>x.slots.length>=4),cont||cross,mont||cross][+c.id.slice(1)-1];
 return !!ok
}
function postMusicBenefit(f,d,o){const c=postCrew(f,'M');if(!postCrewReady(f,c)||o.cat!=='음악')return false;const e=postEvidence(f),v=spValues(f),mel=o.id==='music-mel',min=o.id==='music-min',both=min||mel,mode=d.mode,end=d.ending,g=d.grammar,scale=postScale(f),has=(...ms)=>e.some(x=>ms.includes(x.mode)),two=e.filter(x=>x.slots.includes(0)&&x.slots.includes(1)).length;
 if(c.rule)return (c.rule==='min'?min:mel)&&e.some(x=>x.score>=75);
 return !![mel&&two>=2,mel&&[0,3].includes(mode),both&&scale>=2,mel&&(scale>=2||f.genre==='판타지'||f.subGenre==='판타지'),both&&['B','base'].includes(end),both&&e.some(x=>x.difficulty>=85),mel&&[2,3].includes(mode),min&&e.filter(x=>x.mode===0).length>=2,mel&&[f.genre,f.subGenre].some(x=>['판타지','공포','코미디'].includes(x)),mel&&[1,2].includes(mode),min&&['A','base'].includes(end),both&&['A','base'].includes(end),min&&v[1]>=75,min&&has(1),min&&has(4),both&&has(3),mel&&['base','B'].includes(end),min&&[0,3].includes(mode),min&&[2,0].includes(mode),min&&[2,5].includes(g),min&&[1,5].includes(g),min&&[3,2].includes(g),both&&v[2]>=75,both&&scale<=2,mel&&has(2),both&&[0,4].includes(e[4]?.mode),mel&&has(3),mel&&e[3]?.difficulty>=80,min&&two>=2,both&&scale<=3][+c.id.slice(1)-1]
}
function postEnhOK(f,o){return o.id==='vfx-repair'?postProfile(f).scenes.some(x=>x.difficulty>=75):o.id==='vfx-spectacle'?postEvidence(f).some(x=>x.mode===3&&x.difficulty>=85):true}
function postAdjOK(f,i,n){return Number.isInteger(i)&&i>=0&&i<5&&[-4,0,4].includes(n)&&(!(n<0)||postProfile(f).scenes[i].weight<24&&!f.scenes[i].signature)}
function postPlan(f,d){const p=postProfile(f),r=postRuntime(f,d),q=svQuality(f),delta=[0,0,0];let cost=0,days=0,editBenefit=false,musicBenefit=false;
 const add=a=>a.forEach((v,i)=>delta[i]+=v);
 const adj=d.length.filter(Boolean).length;cost+=adj*.05;days+=adj;d.length.forEach((x,i)=>{if(x<0)add(f.scenes[i].score<=q-6?[0,.5,0]:[-.5,.25,0]);if(x>0)add(f.scenes[i].score>=q+5&&p.scenes[i].weight>=24?[.5,-.25,0]:[0,-.5,0])});
 const grammar=POST_GRAMMARS[d.grammar];cost+=grammar.cost;days+=grammar.days;add(grammar.d);
 if(days>0&&postEditBenefit(f,d)){days--;editBenefit=true}
 const end=p.variants.find(x=>x.id===d.ending);if(end)add(end.delta);
 for(const id of d.enh){const o=POST_ENH.find(x=>x.id===id);if(!o)continue;const match=o.genres.includes(f.genre)?1:o.genres.includes(f.subGenre) ? .5 : 0;add(o.d.map(x=>x>0?x*match:x));let c=o.cost;if(postMusicBenefit(f,d,o)){c=Math.max(0,c-.1);musicBenefit=true}cost+=c;days+=o.days}
 const x=r.total-r.base;if(x>8)delta[1]-=Math.min(2,Math.ceil((x-8)/4));if(x< -8)delta[0]-=Math.min(2,Math.ceil((-x-8)/4));
 if(postState(f).pickup?.delta)add(postState(f).pickup.delta);
 return {cost:postPrice(f,cost),days,delta,editBenefit,musicBenefit,runtime:r}
}
function postDraftValid(f,d){return d&&Number.isInteger(d.mode)&&d.mode>=0&&d.mode<=(d7State(f)?3:2)&&Array.isArray(d.length)&&d.length.length===5&&d.length.filter(Boolean).length<=2&&d.length.every((v,i)=>postAdjOK(f,i,v))&&postGrammarOK(f,d.grammar)&&postEndAvailable(f,d.ending)&&Array.isArray(d.enh)&&d.enh.length<=2&&new Set(d.enh).size===d.enh.length&&d.enh.every(id=>{let o=POST_ENH.find(x=>x.id===id);return o&&postEnhOK(f,o)})&&new Set(d.enh.map(id=>POST_ENH.find(x=>x.id===id).cat)).size===d.enh.length}
function postCanEdit(f){const s=postState(f);return !!s&&f.phase==='editFilm'&&!s.locked&&!s.ready&&!s.pending&&!directorEventPending(f)&&!d7ConflictPending(f)}
function postChange(type,value,index){const f=F(),s=postState(f);if(!postCanEdit(f))return;const d=JSON.parse(JSON.stringify(s.draft||postBlank()));
 if(type==='mode')d.mode=value;else if(type==='grammar')d.grammar=value;else if(type==='ending')d.ending=value;else if(type==='length'&&Number.isInteger(index)&&index>=0&&index<5)d.length[index]=value;else if(type==='enh'){if(!POST_ENH.some(x=>x.id===value))return;d.enh=d.enh.includes(value)?d.enh.filter(x=>x!==value):[...d.enh.filter(id=>POST_ENH.find(x=>x.id===id).cat!==POST_ENH.find(x=>x.id===value).cat),value]}else return;
 if(!postDraftValid(f,d)){s.notice='촬영 자료·선택 조건을 충족하지 못했습니다.';update();return}if(postPlan(f,d).cost>postAvailable(f,'post')+1e-8){s.notice='가용 후반 예산을 초과합니다. 다른 추가 작업을 해제하세요.';update();return}s.notice='';s.draft=d;update()
}
function postClearEnh(cat){const f=F(),s=postState(f);if(!postCanEdit(f))return;const d=JSON.parse(JSON.stringify(s.draft||postBlank()));d.enh=d.enh.filter(id=>POST_ENH.find(x=>x.id===id)?.cat!==cat);s.draft=d;s.notice='';update()}
function postPickupQuote(f,kind,target,scene){const s=postState(f),p=postProfile(f),e=postEvidence(f);if(!s||!p||s.pickup||!svState(f)||svState(f).retries>=5||!Number.isInteger(scene)||scene<0||scene>4)return null;
 let slots=e[scene].slots.slice(0,2),data={kind,scene,slots,cost:0,days:0,fatigue:0,delta:[0,0,0]};
 if(kind==='ending'){if(scene!==4||!p.variants.some(x=>x.id===target)||postEndAvailable(f,target))return null;data={...data,slots:p.slots,ending:target,cost:.55,days:2,fatigue:6}}
 else if(kind==='reaction'){const valid=target===0?f.scenes[scene].score<=svQuality(f)-6:POST_GRAMMARS[target]&&postGrammarCount(f,target)===1&&!postGrammarScene(f,target,e[scene])&&(target!==2||(spValues(f)||[])[3]>=75);if(!valid)return null;data={...data,grammar:target||undefined,cost:.35,days:1,fatigue:4,delta:target?[0,0,0]:[.25,0,0]}}
 else if(kind==='insert'&&e[scene].difficulty>=85&&e[scene].mode===3)data={...data,cost:.65,days:2,fatigue:4,delta:[0,.25,0]};else return null;
 data.cost=postPrice(f,data.cost);return postFatigueOK(f,data.slots,data.fatigue)?data:null
}
function postPickup(kind,target,scene){const f=F(),s=postState(f);if(!postCanEdit(f))return;const p=postPickupQuote(f,kind,target,scene),reserved=s.draft?postPlan(f,s.draft).cost:0;if(!p||p.cost+reserved>postAvailable(f,'post')+1e-8||!postCharge(f,'post','pickup','편집실 추가 촬영',p.cost,p.days,p.slots,p.fatigue))return;s.pickup=p;svState(f).retries++;update()}
function postDelta(base,raw,primary){const lim=[2,2,1];let result=base.map((v,i)=>Math.max(0,Math.min(100,v+Math.max(-lim[i],Math.min(lim[i],Math.sign(raw[i])*Math.floor(Math.abs(raw[i])+.5)))))-v);
 while(result.reduce((a,b)=>a+b,0)>1){const i=[0,1,2].filter(j=>result[j]>0).sort((a,b)=>(a===primary)-(b===primary)||result[b]-result[a]||a-b)[0];result[i]--}return result}
const postPrimary=i=>i===1?1:i===2?2:0;
const POST_EVENTS=[
 {id:'music',stage:'delivery',title:'음악 납품 승인 지연',re:/음악|음향|music|sound/i,cat:'음악',cost:.25,days:1,freeDays:0,a:'오리지널 가상 녹음 일정 재배치',b:'무료 기본 음악으로 회귀'},
 {id:'subtitle',stage:'draft',title:'자막 표시 길이 초과',re:/자막|번역|언어|subtitle/i,cost:.15,days:1,freeDays:1,a:'자막 타이밍 검수',b:'자막 간결화'},
 {id:'color',stage:'delivery',title:'색 공간 매핑 오류',re:/색|인화|포맷|color/i,cat:'색보정',cost:.2,days:1,freeDays:0,a:'색 마스터 재출력',b:'무료 기본 색으로 복귀'},
 {id:'vfx',stage:'delivery',title:'VFX 마스터 해상도 불일치',re:/합성|렌더|효과|vfx/i,cat:'VFX',cost:.35,days:2,freeDays:0,a:'렌더 재검증',b:'무료 VFX 기본안'},
 {id:'credits',stage:'delivery',title:'크레딧 명세 누락',re:/납품|QC|문서|계약|credit/i,cost:.10,days:0,freeDays:1,a:'크레딧 서식 검수',b:'제작진 직접 대조'},
 {id:'format',stage:'draft',title:'상영 포맷 호환성',re:/화면비|마스터|포맷|format/i,cost:.25,days:1,freeDays:2,a:'추가 마스터',b:'표준 호환 포맷'},
 {id:'access',stage:'delivery',title:'접근성 트랙 미비',re:/자막|접근성|음향|access/i,cost:.15,days:0,freeDays:1,a:'별도 작업자 확보',b:'기본팀 작업'}
];
function postEventEligible(f,e){const s=postState(f),d=s.draft||postBlank(),r=postRuntime(f,d),has=id=>d.enh.includes(id);
 const logs=[...(directorEventState(f)?.log||[]),...(svState(f)?.events||[]),...s.events];if(logs.some(x=>e.re.test([x.title,x.label,x.id,x.name].join(' '))))return false;
 switch(e.id){case 'music':return d.enh.some(id=>id.startsWith('music-'));case 'subtitle':return r.total>=120||d.grammar===2;case 'color':return has('color-style');case 'vfx':return d.enh.some(id=>id.startsWith('vfx-'));case 'credits':return Object.values(s.contracts).filter(x=>x.id!=='house').length>=2;case 'format':return d.mode===3||r.total>=125;case 'access':return true;default:return false}
}
function postCheckEvent(f,stage){const s=postState(f);if(!s||s.pending||s.checkedEvents.includes(stage)||directorEventPending(f))return !!s?.pending;
 s.checkedEvents.push(stage);const old=(directorEventState(f)?.log||[]).filter(x=>x.phase==='후반 작업').length;if(old+s.events.length>=2)return false;
 const e=POST_EVENTS.find(e=>e.stage===stage&&postEventEligible(f,e)&&postHash(s.seed,'event:'+e.id)<.2);if(e)s.pending=e.id;return !!s.pending
}
function postEventChoice(id,i){const f=F(),s=postState(f),e=POST_EVENTS.find(x=>x.id===id);if(!s||f.phase!=='editFilm'||s.pending!==id||!e||![0,1].includes(i))return;
 const d=s.draft||postBlank(),q=i===0?postPrice(f,e.cost):0;if(i===0&&postPlan(f,d).cost+q>postAvailable(f,'post')+1e-8)return;
 if(!postCharge(f,'post','event:'+id,e.title,q,i===0?e.days:e.freeDays))return;
 if(i===1&&e.cat){d.enh=d.enh.filter(id=>POST_ENH.find(o=>o.id===id).cat!==e.cat);s.draft=d}
 s.events.push({id,title:e.title,choice:i,label:i===0?e.a:e.b,cost:q,days:i===0?e.days:e.freeDays});s.pending=null;update()
}
function postPreviewAllowed(f){const s=postState(f);return s&&!s.preview&&!s.pending&&!/(시사회|관객 반응|preview|screening)/i.test((directorEventState(f)?.log||[]).map(x=>x.title+' '+x.label).join(' '))}
function postPreview(){const f=F(),s=postState(f);if(!postCanEdit(f)||!postPreviewAllowed(f)||!s.draft||!postDraftValid(f,s.draft))return;
 const q=postPrice(f,.25),plan=postPlan(f,s.draft);if(q+plan.cost>postAvailable(f,'post')+1e-8)return;
 if(postCheckEvent(f,'draft')){update();return}
 if(!postCharge(f,'post','preview','테스트 시사회',q,1))return;
 s.preview={estimate:postDelta([80,80,80],plan.delta,postPrimary(s.draft.mode)).slice(0,2).map((v,i)=>v+Math.floor(postHash(s.seed,'preview'+i)*5)-2),runtime:plan.runtime.total,ending:s.draft.ending,readability:s.draft.ending==='A'?'열린 결말 · 해석 여백에 따른 이해 부담':s.draft.ending==='B'?'해소형 결말 · 인과관계 명료': '기본 결말 · 각본 원안 유지',pace:plan.runtime.total>plan.runtime.base?'기준보다 길어짐':plan.runtime.total<plan.runtime.base?'기준보다 짧아짐':'기준 분량 유지'};s.locked=true;update()
}
function postRevise(){const f=F(),s=postState(f);if(!s||f.phase!=='editFilm'||!s.preview||s.revised||s.pending||s.ready)return;s.revised=true;s.locked=false;update()}
function postPrepareFinish(f,i){const s=postState(f);if(!s)return true;if(s.ready)return s.draft.mode===i;if(!postProfile(f)||s.pending||!Number.isInteger(i)||i<0||i>(d7State(f)?3:2))return false;
 const d=s.draft||(s.draft=postBlank(i));if(!s.locked&&d.mode!==i)d.mode=i;if(d.mode!==i||!postDraftValid(f,d))return false;
 if(postCheckEvent(f,'draft')||postCheckEvent(f,'delivery')){update();return false}
 let q=postPlan(f,d);if(q.cost>postAvailable(f,'post')+1e-8){s.locked=false;update();return false}
 if(!postCharge(f,'post','final-plan','편집 V2 확정',q.cost,q.days))return false;
 postHouse(f,'E');postHouse(f,'M');
 if(q.editBenefit)s.benefitUsed.E={effect:'editDays'};if(q.musicBenefit)s.benefitUsed.M={effect:'musicCost'};s.plan=q;s.ready=true;s.locked=true;return true
}
function postFinalize(f){const s=postState(f);if(!s||!s.ready||s.finalized)return;
 const base=[f.stats[0],f.stats[1],f.stats[3]],delta=postDelta(base,s.plan.delta,postPrimary(s.draft.mode));
 [0,1,3].forEach((k,i)=>f.stats[k]+=delta[i]);s.delta=delta;s.base=base;s.finalized=true;
 const d7=d7State(f);if(d7?.edit)d7.edit.runtime=s.plan.runtime.total;
 const v=spValues(f),a=f.stats;const tags=[['작가주의 영화',a[0]*.7+v[1]*.3],['배우 중심 영화',a[2]*.7+v[2]*.3],['시각적 영화',a[3]*.8+a[0]*.2],['대중 오락 영화',a[1]*.8+a[4]*.2],['구조 실험 영화',v[1]*.7+a[0]*.3],['서사 몰입 영화',v[3]*.6+a[2]*.4]];s.identity=tags.sort((a,b)=>b[1]-a[1]).slice(0,2).map(x=>x[0])
}
function postBtn(label,action,disabled=false,extra=''){return '<button class="full" style="white-space:normal;text-align:left" '+(disabled?'disabled ':'')+extra+' onclick="'+esc(action)+'">'+label+'</button>'}
const postVec=v=>v.map(x=>x>0?'+'+x:String(x)).join(' / ');
function postInspect(role,id){const f=F(),s=postState(f);if(!s||!postRoleOpen(f,role)||s.contracts[role]||!postOffers(f,role).includes(id))return;(s.selected??={})[role]=s.selected[role]===id?null:id;update()}
function postCrewCard(f,c,detail=false){const pair=postPair(f,c),fee=postFee(f,c),full=cost=>cost>postAvailable(f,'crew')+1e-8;
 let h='<div class="card" data-post-candidate="'+c.id+'"><div class="row"><b>'+esc(c.name)+'</b><b>'+c.tier+' · '+c.ovr+'</b></div><small>'+money(fee)+' · 장르 적성 '+Math.round(postFit(f,c))+' · '+esc(c.genres.join(' / '))+'</small>';
 h+=postBtn(detail?'상세 닫기':'상세 및 계약 조건','postInspect('+JSON.stringify(c.role)+','+JSON.stringify(c.id)+')',false,'aria-expanded="'+Boolean(detail)+'"');if(detail)h+='<div><p>'+esc(c.films)+'</p><div class="cinemaStats">'+c.labels.map((x,i)=>'<div class="cinemaStat"><b>'+c.stats[i]+'</b><span>'+esc(x)+'</span></div>').join('')+'</div><p><b>'+esc(c.trait)+'</b><br><small>'+esc(c.description)+'</small></p>';
 if(detail&&pair)h+='<p class="gold">협업 케미스트리 · '+esc(pair.films)+'<br><small>호흡 계약: 8% 할인, 고유 특성 대신 적용</small></p>';
 if(detail)h+='</div>';
 if(full(fee))h+='<p class="muted">남은 제작진 계약 예산 부족 · 무료 기본팀은 선택 가능</p>';
 h+=postBtn('일반 계약 · '+money(fee),'postHire('+JSON.stringify(c.role)+','+JSON.stringify(c.id)+',false)',full(fee),'data-post-hire="normal"');
 if(pair)h+=postBtn('호흡 계약 · '+money(postFee(f,c,true)),'postHire('+JSON.stringify(c.role)+','+JSON.stringify(c.id)+',true)',full(postFee(f,c,true)),'data-post-hire="chem"');
 return h+'</div>'
}
function postCrewPanel(f,role){const s=postState(f);if(!s)return '';const c=s.contracts[role],p=c&&POST_CREW_MAP.get(c.id);
 if(c)return '<section class="card" data-post-role="'+role+'"><h3>'+POST_ROLE[role]+' · 계약 확정</h3><p>'+esc(p?.name||'기본 제작팀')+' · '+money(c.fee)+' '+(c.chem?'· 호흡 계약':'')+'</p>'+(p?'<small>'+esc(p.trait)+(s.benefitUsed[role]?' · 발동 완료':'')+'</small>':'')+'</section>';
 const ids=postOffers(f,role),sel=s.selected?.[role];return '<section class="card" data-post-role="'+role+'"><h3>'+POST_ROLE[role]+' 영입</h3><p>공유 제작진 계약 예산 · 배우 섭외비와 별도<br><b class="gold" data-post-budget="crew">'+postBudgetText(f,'crew')+'</b></p><small>세 직군이 계약 예산을 공유합니다. 후보 5명 또는 무료팀 중 한 명 확정. 확정 후 변경 불가. 사용한 계약비만 실제 제작비에 합산됩니다.</small>'+postBtn(s.rerolls?.[role]?'재추첨 사용 완료':'후보 재추첨 (1회)', 'postReroll('+JSON.stringify(role)+')',!!s.rerolls?.[role]||!!s.pending||directorEventPending(f),'data-post-reroll')+postBtn('무료 기본 제작팀','postHire('+JSON.stringify(role)+',"house")',false,'data-post-hire="house"')+ids.map(id=>postCrewCard(f,POST_CREW_MAP.get(id),sel===id)).join('')+'</section>'
}
function postBeforeShootHTML(f){const s=postState(f);return s&&postProfile(f)?postCrewPanel(f,'C'):''}
function postToggleDP(){const f=F(),s=postState(f);if(!s||f.phase!=='shoot'||f.take||!postCrew(f,'C')||directorEventPending(f)||d7ConflictPending(f)||svBlocked(f))return;s.dpEnabled=s.dpEnabled===false;update()}
function postCoverageHTML(f){const s=postState(f),p=postProfile(f);if(!s||!p||f.take)return '';const c=postCrew(f,'C'),dp=c?'<section class="card"><h3>'+esc(c.name)+' · 촬영 효율</h3><small>'+esc(c.condition)+' · 해당 장면 1회 적용</small>'+postBtn(s.dpEnabled===false?'효율 적용 켜기':'효율 적용 끄기','postToggleDP()')+'</section>':'';if(f.scenes.length!==4)return dp;return dp+'<section class="card" data-post-coverage><h3>마지막 장면 · 대안 결말 커버리지</h3><small>추가 '+money(postPrice(f,.12))+' · +1일 · 참여 배우 2명 피로 +2. 지정 촬영 모드의 최종 테이크 채택 시만 비용 반영.</small>'+postBtn((!s.coveragePlan?'✓ ':'')+'기본 결말만 촬영','postCoveragePick("base")')+p.variants.map(x=>postBtn((s.coveragePlan===x.id?'✓ ':'')+esc(x.label+' · '+x.text)+'<small style="display:block">'+esc(modes[x.mode])+'</small>','postCoveragePick('+JSON.stringify(x.id)+')',!postFatigueOK(f,p.slots,2)||postPrice(f,.12)>postAvailable(f,'post'))).join('')+'</section>'}
function postEventHTML(f){const s=postState(f),e=POST_EVENTS.find(x=>x.id===s.pending);if(!e)return '';const q=postPrice(f,e.cost);return '<section class="card" data-post-event="'+e.id+'"><h3>'+esc(e.title)+'</h3><p>별도 점수·피로 보너스 없음</p>'+postBtn(esc(e.a)+' · '+money(q)+' / +'+e.days+'일','postEventChoice('+JSON.stringify(e.id)+',0)',postPlan(f,s.draft||postBlank()).cost+q>postAvailable(f,'post'))+postBtn(esc(e.b)+' · 무료 / +'+e.freeDays+'일','postEventChoice('+JSON.stringify(e.id)+',1)')+'</section>'}
function postPickupHTML(f){const s=postState(f),p=postProfile(f);if(s.pickup)return '<p>추가 촬영 완료 · '+esc(s.pickup.kind)+' · 재촬영 '+svState(f).retries+'/5</p>';
 if(!svState(f)||svState(f).retries>=5)return '<p class="muted">추가 촬영 불가 · 재촬영 한도 소진</p>';
 let h='';const add=(kind,target,scene,label)=>{const data=postPickupQuote(f,kind,target,scene);if(!data)return;h+=postBtn(esc(label)+' · '+money(data.cost)+' / +'+data.days+'일 / 피로 +'+data.fatigue,'postPickup('+JSON.stringify(kind)+','+JSON.stringify(target)+','+scene+')',data.cost+postPlan(f,s.draft||postBlank()).cost>postAvailable(f,'post'))};
 for(const x of p.variants)add('ending',x.id,4,'대안 결말 '+x.id+' 조각');
 for(let i=0;i<5;i++){add('reaction',0,i,'장면 '+(i+1)+' 반응·연결 숏');add('insert',0,i,'장면 '+(i+1)+' 공간 인서트');for(let g=1;g<6;g++)if(postGrammarCount(f,g)===1)add('reaction',g,i,'장면 '+(i+1)+' '+POST_GRAMMARS[g].name+' 자료 보완')}
 return '<details><summary>편집실 추가 촬영 · 남은 재촬영 '+(5-svState(f).retries)+'회</summary><p>최대 1회. 참여 배우 피로 80 이하 조건. 확정 테이크·개인 성적 불변.</p>'+(h||'<p>현재 해금 가능한 추가 촬영 없음</p>')+'</details>'
}
const POST_MODE_HELP=['감독의 의도를 살리고 장면에 여유를 줍니다. 기존 공식에서 작품성 +3, 기본 상영시간 +8분.','극장 관객에게 이해하기 쉬운 흐름으로 압축합니다. 기존 공식에서 대중성 +4, 기본 상영시간 -8분.','감독과 편집진이 균형을 맞춥니다. 기본 상영시간 유지, 추가 편집판 점수 없음.','감독 의도의 편집에 영화제용 구성을 더합니다. 기본 상영시간 +4분, 감독판 기반 작품성; 관객 평가에 불리할 수 있습니다.'];
const POST_GRAMMAR_HELP=['시간 순서대로 사건을 전달해 쉽게 이해하도록 합니다.','컷을 적게 써 장면의 감정과 공간을 오래 보여줍니다. 관객이 느리다고 느낄 수 있습니다.','시간 순서를 바꿔 관객이 사건의 연결을 직접 해석하게 합니다. 독창적이지만 이해가 어려울 수 있습니다.','짧은 장면들을 이어 정보와 감정을 압축합니다. 리듬과 영상 표현에 유리합니다.','동시에 일어나는 사건을 번갈아 보여 긴장감을 만듭니다. 전개가 빨라지는 대신 여운이 줄 수 있습니다.','불필요한 정보와 컷을 줄이고 여백을 강조합니다. 작품성에 유리하지만 관객 취향이 갈립니다.'];
function postOptionImpact(f,d){const q=postPlan(f,d),p=postProfile(f),runtime=q.runtime.total;return '예상 '+runtime+'분 · 추가 작업비 '+money(q.cost)+' · '+q.days+'일 · 후반 작업 예상 후반 작업 원시 변화 (작품성 / 대중성 / 연출, 최종 상한 적용) '+postVec(q.delta)+' (최종 상한 적용)'}
function postGrammarHelp(f,d,i){const g=POST_GRAMMARS[i],test={...d,grammar:i},count=postGrammarCount(f,i),ok=postGrammarOK(f,i);return POST_GRAMMAR_HELP[i]+' '+(ok?'현재 촬영 자료 적합':'현재 촬영 자료 '+count+'/2 · 추가 자료 필요')+' · '+(postEditBenefit(f,test)?'편집감독 특성으로 일정 절감 · ':'')+postOptionImpact(f,test)}
function postEditHTML(f){const s=postState(f),p=postProfile(f);if(!s||!p)return '';
 if(s.pending)return postEventHTML(f);
 const changed=postCheckEvent(f,'entry');if(changed)return postEventHTML(f);
 if(s.draft&&!postDraftValid(f,s.draft)&&!s.ready){s.draft=postBlank();s.locked=false;s.notice='유효하지 않은 가안을 기본으로 복구했습니다. 기존 지출은 유지됩니다.'}const d=s.draft||postBlank(),q=postPlan(f,d),locked=s.locked,avail=postAvailable(f,'post');
 let h='<section class="card" data-post-v2><h2>후반 제작 V2</h2><p>'+esc(p.title)+' · 배우 섭외비·제작진 계약 별도<br><b data-post-budget="post" class="gold">'+postBudgetText(f,'post')+'</b></p><small>신규 점수 영향: 작품성 / 대중성 / 연출 ±2 / ±2 / ±1, 순증 최대 +1.</small>'+(s.notice?'<p class="gold">'+esc(s.notice)+'</p>':'')+'</section>';
 if(!locked)h+=postCrewPanel(f,'E')+postCrewPanel(f,'M');
 h+='<section class="card"><h3>편집판</h3>';
 for(let i=0;i<(d7State(f)?4:3);i++)h+=postBtn((d.mode===i&&s.draft?'✓ ':'')+POST_MODES[i]+d7EditHint(f,i)+'<small style="display:block">'+esc(POST_MODE_HELP[i]+' '+postOptionImpact(f,{...d,mode:i}))+'</small>','postChange("mode",'+i+')',locked);
 if(!s.draft)h+='<p class="muted">기본 편집으로 빠르게 완료</p>'+POST_MODES.slice(0,d7State(f)?4:3).map((v,i)=>postBtn(v+' · 추가 작업 없음','editFilm('+i+')')).join('');
 h+='</section><section class="card"><h3>러닝타임 '+q.runtime.total+'분</h3><small>최대 두 장면의 길이를 4분씩 조정합니다. 낮은 점수 장면을 줄이면 이야기가 빨라질 수 있고, 잘 찍은 중요 장면을 늘리면 작품성이 올라갈 수 있습니다. 중요 장면이나 명장면은 단축할 수 없습니다. 지나치게 늘리면 대중성, 지나치게 줄이면 작품성에 불이익이 있으며 실제 상영시간이 극장의 하루 상영 횟수에도 영향을 줍니다.</small>';
 p.scenes.forEach((x,i)=>{h+='<div class="card"><b>'+esc(x.name)+'</b><p>'+q.runtime.mins[i]+'분 · 중요도 '+x.weight+'% · 난도 '+x.difficulty+' · 촬영 '+f.scenes[i].score+'점</p><p><small>'+esc(f.scenes[i].signature?'명장면: 단축 불가':x.weight>=24?'중요 장면: 단축 불가':f.scenes[i].score<=svQuality(f)-6?'현재 상대적으로 낮은 촬영 점수: 단축 시 대중성에 유리':'단축하면 작품성이 떨어질 수 있습니다.')+' · '+esc(f.scenes[i].score>=svQuality(f)+5&&x.weight>=24?'연장하면 작품성에 유리한 장면':'연장하면 호흡이 늘어 대중성에 불리할 수 있습니다.')+'</small></p><div class="row">'+[-4,0,4].map(n=>'<button '+(locked||!postAdjOK(f,i,n)||n!==0&&d.length.filter(Boolean).length>=2&&!d.length[i]?'disabled ':'')+'onclick="postChange(\'length\','+n+','+i+')">'+(d.length[i]===n?'✓ ':'')+(n===0?'기본':(n>0?'+':'')+n+'분')+'</button>').join('')+'</div></div>'});
 h+='</section><section class="card"><h3>편집 문법</h3>'+POST_GRAMMARS.map((g,i)=>postBtn((d.grammar===i?'✓ ':'')+esc(g.name)+' · '+money(postPrice(f,g.cost))+' / '+g.days+'일<small style="display:block">'+esc(postGrammarHelp(f,d,i))+' · 필요 자료: '+esc(g.req)+'</small>','postChange("grammar",'+i+')',locked||!postGrammarOK(f,i))).join('')+'</section>';
 h+='<section class="card"><h3>결말 선택</h3>'+postBtn((d.ending==='base'?'✓ ':'')+esc(p.base)+' · 기본 결말','postChange("ending","base")',locked)+p.variants.map(x=>postBtn((d.ending===x.id?'✓ ':'')+esc(x.label+' · '+x.text)+'<small style="display:block">'+(postEndAvailable(f,x.id)?'촬영 자료 확보':'미확보 · 추가 촬영 필요')+' · '+postVec(x.delta)+'</small>','postChange("ending",'+JSON.stringify(x.id)+')',locked||!postEndAvailable(f,x.id))).join('')+'</section>';
 h+='<section class="card"><h3>음악 · 음향 · 색보정 · 특수효과</h3><p>기본 작업 무료. 추가 작업 최대 2개, 같은 분야 중복 불가. 실제 영화 음악은 재생하지 않습니다.</p><p>남은 후반 작업 예산 '+money(Math.max(0,avail-q.cost))+'</p>'+(s.notice?'<p class="gold" role="status">'+esc(s.notice)+'</p>':'')+['음악','음향','색보정','VFX'].map(cat=>postBtn((d.enh.some(id=>POST_ENH.find(x=>x.id===id)?.cat===cat)?'':'✓ ')+cat+' · 무료 기본 작업','postClearEnh('+JSON.stringify(cat)+')',locked)).join('')+POST_ENH.map(o=>postBtn((d.enh.includes(o.id)?'✓ ':'')+o.cat+' · '+o.name+' · '+money(postPrice(f,o.cost))+' / '+o.days+'일<small style="display:block">적성 '+esc(o.genres.join(' / '))+' · '+postVec(o.d)+'</small>','postChange("enh",'+JSON.stringify(o.id)+')',locked||!postEnhOK(f,o)||d.enh.length>=2&&!d.enh.some(id=>POST_ENH.find(x=>x.id===id).cat===o.cat))).join('')+'</section>';
 if(!locked)h+='<section class="card"><h3>추가 촬영</h3>'+postPickupHTML(f)+'</section>';
 h+='<section class="card"><h3>최종 검수</h3><p>미집행 비용 '+money(q.cost)+' · +'+q.days+'일 · 예상 후반 작업 원시 변화 (작품성 / 대중성 / 연출, 최종 상한 적용) '+postVec(q.delta)+'</p>'+(q.editBenefit||q.musicBenefit?'<small>제작진 특성 절감 적용</small>':'');
 if(s.preview)h+='<p>테스트 시사회: 작품성 예상 '+postVec([s.preview.estimate[0]])+' / 대중성 예상 '+postVec([s.preview.estimate[1]])+' · '+s.preview.runtime+'분 · 오차 ±2</p><small>'+esc(s.preview.pace||'')+' · '+esc(s.preview.readability||'')+'</small>'+(!s.revised?postBtn('시사회 후 가안 1회 수정','postRevise()'):'<small>수정 기회 사용</small>');
 else h+=postBtn('테스트 시사회 · '+money(postPrice(f,.25))+' / +1일','postPreview()',locked||!s.draft||!postPreviewAllowed(f)||q.cost+postPrice(f,.25)>avail);
 h+=postBtn('최종 편집 확정 · 개봉 전략으로','postFinish()',!s.draft||q.cost>avail,'data-post-finalize')+'</section>';
 return h
}
function postResultHTML(f){const s=postState(f);if(!s?.finalized)return '';const p=postProfile(f);return '<section class="card" data-post-result><h3>영화의 정체성</h3><p class="gold">'+esc(s.identity.join(' · '))+'</p><p>'+esc(POST_MODES[s.draft.mode])+' · '+s.plan.runtime.total+'분 · '+esc(POST_GRAMMARS[s.draft.grammar].name)+' · '+esc(s.draft.ending==='base'?p.base:p.variants.find(x=>x.id===s.draft.ending).label)+'</p><p>후반 Δ 작품성 / 대중성 / 연출: '+postVec(s.delta)+'</p><p>제작진 '+Object.entries(s.contracts).map(([r,c])=>esc(POST_ROLE[r]+' '+(POST_CREW_MAP.get(c.id)?.name||'기본팀'))).join(' · ')+'</p><small>계약 '+money(postSpent(f,'crew'))+' · 후반 '+money(postSpent(f,'post'))+' · 새 연기·시상식 점수 없음</small><details><summary>후반 작업 내역</summary>'+s.ledger.map(x=>'<p>'+esc(x.label)+' · '+money(x.cost)+' / '+x.days+'일</p>').join('')+'</details></section>'}

function postFinish(){const f=F(),s=postState(f);if(s?.draft)editFilm(s.draft.mode)}
