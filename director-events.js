/* Director-specific production decisions, approved 2026-12-28.
   This subsystem never modifies actor/director ratings, genres, chemistry or tactical traits. */
function directorEvents(d){return d&&DIRECTOR_EVENTS_V1[d.id]||[]}
function directorEventInit(f){
 if(styleState(f)&&directorEvents(f.director).length)f.directorEventState={version:1,log:[],pending:null,integrity:0,integrityApplied:null,lastRetakes:0};
}
function directorEventState(f){
 const st=f?.directorEventState;
 return st?.version===1&&styleState(f)&&directorEvents(f.director).length?st:null;
}
function directorEventPhase(f){
 return f?.phase==='script'?'사전 제작':f?.phase==='shoot'?'촬영':f?.phase==='editFilm'?'후반 작업':null;
}
function directorEventPending(f){
 const st=directorEventState(f),p=st?.pending;
 if(!p||p.phase!==directorEventPhase(f)||p.boundary!==f.scenes.length)return null;
 return directorEvents(f.director).find(e=>e.id===p.id&&e.phase===p.phase)||null;
}
function directorEventEligible(f,e){
 const st=directorEventState(f),ops=styleState(f);if(!st||!ops||e.phase!==directorEventPhase(f)||st.log.length>=3||st.log.some(x=>x.phase===e.phase||x.id===e.id))return false;
 const n=f.scenes.length,prev=f.scenes[n-1],score=prev?.score??0,mode=prev?.mode,retries=st.lastRetakes||0;
 const nextSlots=spSceneSlots(f,n),fat=Math.max(0,...nextSlots.map(i=>ops.fatigue[i]||0));
 const scores=prev?.individual?.map(x=>x.score)||[],spread=scores.length?Math.max(...scores)-Math.min(...scores):0;
 const restUsed=ops.rests.includes(n);
 if(e.phase==='촬영'&&(n<1||n>4||f.take))return false;
 if(e.phase==='후반 작업'&&n!==5)return false;
 if(e.phase==='사전 제작'&&n!==0)return false;
 if(e.phase==='촬영'&&restUsed&&e.options.some(o=>o.fatigue<0))return false;
 switch(e.triggerCode){
  case 'P0':return ops.plan===0||ops.plan===1;
  case 'P1':return ops.plan===1||ops.plan===2||directorStyle(f.director).v[4]>=85||directorStyle(f.director).v[5]>=85;
  case 'P2':return f.cast.length===10&&f.cast.every(Boolean);
  case 'S0':return fat>=35&&!restUsed;
  case 'S1':return score<=82||retries>=1;
  case 'S2':return mode===3||mode===4||(f.productionCost||0)>=(typeof d7BaseCost==='function'?d7BaseCost(f):eraMoney(25,f))*.4;
  case 'S3':return n>=2&&score>=82&&retries===0;
  case 'S4':return n>=2&&[1,3,4].includes(mode)&&(retries>=1||score<=78);
  case 'S5':return n>=2&&(spread>=12||score<=78);
  case 'E0':return avg(f.scenes.map(x=>x.score))>=78;
  case 'E1':{const q=f.scenes.map(x=>x.score);return avg(q)<=88||Math.max(...q)-Math.min(...q)>=12;}
  case 'E2':return n===5;
  default:return false;
 }
}
function directorEventOffer(f){
 const st=directorEventState(f);if(!st)return null;
 const current=directorEventPending(f);if(current)return current;
 if(st.pending)st.pending=null;
 const pool=directorEvents(f.director).filter(e=>directorEventEligible(f,e));
 const e=pool.find(e=>e.priority==='대체 우선')||pool[0];
 if(!e)return null;
 st.pending={id:e.id,phase:e.phase,boundary:f.scenes.length};
 return e;
}
function directorEventPrepLocked(f){
 const s=directorEventState(f);return !!(directorEventPending(f)||s?.log.some(x=>x.phase==='사전 제작'));
}
// Discretionary production allowance, separate from casting, base production, crew, post and marketing.
const DIRECTOR_EVENT_CAP=[4.5,6,8,10,12];
function directorEventBudgetCap(f){
 const scale=typeof d7State==='function'?d7State(f)?.scale:undefined;
 return eraMoney(DIRECTOR_EVENT_CAP[scale]??DIRECTOR_EVENT_CAP[1],f);
}
function directorEventSpent(f){
 // Existing serialized subsystem ledgers are the source of truth; never charge/restore a second ledger.
 const d=directorEventState(f)?.log||[], g=typeof d7State==='function'?d7State(f)?.ledger||[]:[],
  a=typeof aeState==='function'?aeState(f)?.log||[]:[], s=typeof svState==='function'?svState(f)?.events||[]:[];
 return roundMoney([...d,...g.filter(x=>x.kind==='skill'||x.kind==='conflict'),...a,...s].reduce((sum,x)=>sum+Math.max(0,Number(x.cost)||0),0));
}
function directorEventAvailableBudget(f){
 return Math.max(0,roundMoney(directorEventBudgetCap(f)-directorEventSpent(f)));
}
function directorEventQuote(f,o){return eraMoney(o.cost,f)}
function directorEventAffordable(f,o){return directorEventQuote(f,o)<=directorEventAvailableBudget(f)+1e-8}
function directorEventChoose(i,id){
 const f=F(),st=directorEventState(f),ops=styleState(f),e=directorEventPending(f);
 if(!e||e.id!==id||!st||!ops||!Number.isInteger(i)||i<0||i>1||!directorEventEligible(f,e))return;
 const o=e.options[i];if(!directorEventAffordable(f,o))return;
 const cost=directorEventQuote(f,o),changes=[];
 // Log first and clear the exact pending ID, so repeated taps or restored saves cannot charge again.
 const entry={id:e.id,phase:e.phase,boundary:f.scenes.length,title:e.title,choice:i,label:o.label,cost,days:o.days,fatigue:o.fatigue,integrity:o.integrity,changes};
 st.log.push(entry);st.pending=null;
 f.productionCost=roundMoney((f.productionCost||0)+cost);ops.days+=o.days;
 if(e.phase==='촬영'&&o.fatigue){
  for(const j of spSceneSlots(f)){
   const before=ops.fatigue[j]||0,after=styleLimit(before+o.fatigue,0,100);ops.fatigue[j]=after;
   changes.push({slot:j,delta:after-before});
  }
  if(o.fatigue<0&&!ops.rests.includes(f.scenes.length))ops.rests.push(f.scenes.length);
 }
 st.integrity=st.log.reduce((sum,x)=>sum+x.integrity,0);
 update();
}
function directorEventIntegrity(f){
 const st=directorEventState(f);if(!st||st.integrityApplied!==null||!Array.isArray(f.stats))return;
 const before=f.stats[0],limit=styleLimit(st.integrity,-3,2);
 f.stats[0]=styleLimit(before+limit,0,100);
 st.integrityApplied=f.stats[0]-before;
}
function directorEventSigned(n){return n>0?'+'+n:String(n)}
function directorEventOptionHTML(e,o,i,f=null){
 const cost=f?directorEventQuote(f,o):o.cost;
 const effects='추가 '+money(cost)+' · 일정 '+directorEventSigned(o.days)+'일 · 참여 배우 피로 '+directorEventSigned(o.fatigue)+' · 작품성 '+directorEventSigned(o.integrity);
 const details='<small style="display:block;white-space:normal">'+esc(effects)+'</small><small class="good" style="display:block;white-space:normal">장점: '+esc(o.pros)+'</small><small class="muted" style="display:block;white-space:normal">단점: '+esc(o.cons)+'</small>';
 if(!f)return '<div class="card"><b>'+['A','B'][i]+'. '+esc(o.label)+'</b>'+details+'</div>';
 const affordable=directorEventAffordable(f,o);
 return '<button class="full" style="text-align:left;white-space:normal" '+(affordable?'':'disabled')+' data-director-event-choice="'+i+'" onclick="directorEventChoose('+i+','+esc(JSON.stringify(e.id))+')"><b>'+['A','B'][i]+'. '+esc(o.label)+'</b>'+details+(affordable?'':'<small class="muted">공용 제작 이벤트 예산 부족</small>')+'</button>';
}
function directorEventPanelHTML(f){
 const e=directorEventPending(f);if(!e)return '';
 return '<section class="card" data-director-event="'+esc(e.id)+'" aria-label="감독 고유 제작 이벤트" style="border-color:var(--gold)"><div class="eyebrow">감독 고유 제작 이벤트 · '+esc(e.phase)+'</div><h2>'+esc(e.title)+'</h2><p>'+esc(nameKR(f.director.name))+' 감독 · '+esc(e.profile)+'</p><p class="muted">'+esc(e.trigger)+'</p><p>이벤트 가용 예산 <b class="gold" data-director-event-budget>'+money(directorEventAvailableBudget(f))+'</b><br><small class="muted">총 '+money(directorEventBudgetCap(f))+' · 사용 '+money(directorEventSpent(f))+' · 감독 스킬/중재, 배우 및 현장 이벤트 공용</small></p>'+e.options.map((o,i)=>directorEventOptionHTML(e,o,i,f)).join('')+'<small>'+esc(e.scope)+' · 작품성은 편집 완료 시 합산 -3~+2 범위에서 한 번 적용됩니다.</small></section>';
}
function directorEventLogHTML(f){
 const st=directorEventState(f);if(!st||!st.log.length)return '';
 const total=roundMoney(st.log.reduce((s,x)=>s+x.cost,0)),days=st.log.reduce((s,x)=>s+x.days,0);
 return '<section class="card" data-director-event-log><h3>고유 제작 이벤트 '+st.log.length+'/3</h3><div class="row"><span>이벤트 추가비 <b>'+money(total)+'</b></span><span>추가 일정 <b>'+days+'일</b></span></div><p class="muted">작품성 '+(st.integrityApplied!==null?'실제 반영 '+directorEventSigned(st.integrityApplied):'예상 '+directorEventSigned(styleLimit(st.integrity,-3,2)))+'</p><details><summary>선택 기록</summary>'+st.log.map(x=>'<p><b>'+esc(x.title)+'</b><br><small>'+esc(x.label)+' · '+money(x.cost)+' · '+x.days+'일 · 작품성 '+directorEventSigned(x.integrity)+(x.changes?.length?' · 실측 배우 피로 '+x.changes.map(v=>directorEventSigned(v.delta)).join('/'):'')+'</small></p>').join('')+'</details></section>';
}
function directorEventCardHTML(d){
 const events=directorEvents(d);if(!events.length)return '';
 return '<section class="directorTraits" data-director-event-catalogue aria-label="감독 고유 제작 이벤트"><h3>고유 제작 이벤트 · '+events.length+'개</h3><small>영화당 최대 3개 · 조건에 따라 발생 · 비용은 2020년 기준</small>'+events.map(e=>'<details data-director-event-entry><summary>'+esc(e.phase+' · '+e.title)+(e.priority==='대체 우선'?' (대체)':'')+'</summary><p class="muted">'+esc(e.trigger)+'</p>'+e.options.map((o,i)=>directorEventOptionHTML(e,o,i)).join('')+'</details>').join('')+'</section>';
}

