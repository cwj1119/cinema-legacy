/* Shooting V2 — approved scene weights/difficulties, no additive score bonuses. */
const SV_TABLE=`15/15/20/28/22|60/60/67/80/67
15/20/18/25/22|59/77/64/79/71
16/20/16/28/20|64/75/61/81/68
15/19/17/29/20|70/73/63/82/68
15/22/18/28/17|65/86/69/81/64
15/17/20/30/18|65/67/67/87/66
16/19/20/30/15|66/73/80/93/64
17/21/15/30/17|82/87/63/96/62
14/20/18/30/18|77/83/64/96/66
16/16/21/25/22|60/71/67/70/66
15/17/22/27/19|61/72/64/72/64
16/17/20/26/21|60/74/64/75/66
15/18/20/29/18|70/74/76/87/72
16/17/20/29/18|71/74/75/83/73
15/20/18/28/19|70/75/65/83/72
17/19/19/28/17|67/73/65/82/67
16/20/18/28/18|64/84/72/82/63
16/19/20/29/16|71/84/67/86/61
17/20/18/29/16|81/86/70/85/65
16/18/21/28/17|65/73/69/85/66
17/19/19/27/18|68/71/66/78/68
16/19/18/30/17|66/83/66/96/66
16/17/21/29/17|67/72/67/78/68
16/21/18/29/16|81/87/69/95/65
18/19/17/28/18|69/74/67/85/68
17/18/20/27/18|67/74/68/82/68
17/20/17/29/17|81/75/68/95/66
16/19/20/29/16|65/74/70/86/64
16/17/22/28/17|65/71/69/77/67
15/20/20/28/17|65/74/70/82/66
17/20/17/29/17|82/84/68/95/67
16/19/21/28/16|65/83/71/94/65
16/20/18/30/16|81/85/65/96/65
17/21/15/29/18|82/86/62/95/67
16/20/19/28/17|71/75/65/82/66
15/17/21/27/20|61/72/68/76/65
15/19/18/30/18|70/73/65/96/67
16/20/18/27/19|65/75/65/82/67
17/17/20/27/19|82/72/66/81/68
14/22/17/30/17|70/86/64/96/73
17/20/18/29/16|73/85/65/95/71
16/18/20/30/16|80/75/66/96/71
16/20/18/29/17|66/75/65/83/67
16/19/18/28/19|65/74/64/81/67
16/17/21/27/19|61/72/68/73/67
16/21/17/29/17|80/86/63/95/66
15/21/18/30/16|80/85/65/96/65
14/21/19/29/17|70/85/66/95/67
15/19/21/28/17|65/73/68/82/66
16/18/22/27/17|66/73/69/80/67
16/17/21/25/21|61/72/68/71/69`.split('\n').map((r,i)=>{const [w,d]=r.split('|').map(s=>s.split('/').map(Number));return [`SP${String(i+1).padStart(2,'0')}`,w.map((weight,j)=>({weight,difficulty:d[j]}))]});
const SV_PROFILES=new Map(SV_TABLE);
const svClamp=(v,l,h)=>Math.max(l,Math.min(h,v));
function svInit(f){f.shootV2={version:2,seed:Math.floor(Math.random()*4294967296),focus:Array(10).fill(75),archives:[],retries:0,checked:[],events:[],pending:null}}
function svState(f){const s=f?.shootV2;return s?.version===2&&SV_PROFILES.has(f?.screenplay?.id)?s:null}
function svScene(f,n=f.scenes.length){return svState(f)?SV_PROFILES.get(f.screenplay.id)?.[n]:null}
function svSpread(f,i){return [5,8,12,10,7][i]*(svScene(f)?svClamp(1+(svScene(f).difficulty-75)/150,.90,1.12):1)}
function svActorNoise(f,slot){const s=svState(f);return rand(-8,8)*(s?svClamp(1-(s.focus[slot]-75)/150,.9,1.1):1)}
function svCanRetry(f){return f.retakes<2&&(!svState(f)||svState(f).retries<5)}
function svClone(x){return JSON.parse(JSON.stringify(x))}
function svArchive(f){const s=svState(f);if(!s||!f.take)return;const n=f.scenes.length,a=s.archives[n]??=[];f.take.svId??=a.length;const copy=svClone(f.take);a[f.take.svId]=copy}
function svRecall(n){const f=F(),s=svState(f),a=s?.archives[f.scenes.length];if(f?.phase!=='shoot'||!Number.isInteger(n)||!a?.[n]||svBlocked(f))return;svArchive(f);f.take=svClone(a[n]);accept()}
function svOnShot(f){if(!svState(f))return;f.take.signature=false;f.take.trait='';recordDirectorTrait(f,f.take.directorTrait);svArchive(f)}
function svOnAccept(f){const s=svState(f),sc=svScene(f);if(!s||!sc)return;const t=f.take;
 const good=t.individual.filter(a=>a.score>=93),match=t.chemistry?.value>0||genreModeBonus(f,t.mode)>0||t.directorTrait||t.actorEvent?.applied>0;
 t.signature=!!(t.score>=94&&good.length&&(sc.weight>=24||sc.difficulty>=85)&&match&&f.scenes.filter(x=>x.signature).length<2&&Math.random()<.15);
 t.signatureActors=t.signature?good.map(x=>x.id):[];t.trait=t.signature?'시그니처 씬 · 최종 확정':'';
 t.careerMoments=t.individual.filter(a=>a.score>=90&&a.score-a.expected>=8).map(a=>a.id);
 for(const a of t.individual){const slot=f.cast.findIndex(x=>x.id===a.id);if(slot>=0)s.focus[slot]=svClamp(s.focus[slot]+svClamp(Math.round((a.score-a.expected)/3),-5,5),60,90)}
 t.weight=sc.weight;t.difficulty=sc.difficulty;svArchive(f);
}
function svQuality(f){const mean=avg(f.scenes.map(x=>x.score));if(!svState(f)||f.scenes.length!==5)return mean;const w=f.scenes.reduce((v,x,i)=>v+x.score*svScene(f,i).weight/100,0);return mean+svClamp(w-mean,-2,2)}
function svPerformance(f){if(!svState(f))return null;return f.cast.map(a=>{const rows=f.scenes.map((s,i)=>({s,v:s.individual.find(x=>x.id===a.id),w:svScene(f,i).weight})).filter(x=>x.v);const scores=rows.map(x=>x.v.score),weight=rows.reduce((v,x)=>v+x.w,0);return {name:a.name,slot:a.slot,id:a.id,score:weight?Math.round(rows.reduce((v,x)=>v+x.v.score*x.w,0)/weight):0,mean:rows.length?Math.round(avg(scores)):0,highest:Math.max(0,...scores),lowest:rows.length?Math.min(...scores):0,count:rows.length,weight,consistency:rows.length?Math.max(...scores)-Math.min(...scores):0,careerMoments:rows.filter(x=>x.s.careerMoments?.includes(a.id)).length,signatureScenes:rows.filter(x=>x.s.signatureActors?.includes(a.id)).length,actorEvents:rows.filter(x=>x.s.actorEvent?.id===a.id&&x.s.actorEvent.applied>0).length}})}
function svAwardCandidate(f){const a=[...f.performance];return svState(f)?a.filter(x=>x.slot<8&&x.count>=2).sort((a,b)=>b.score-a.score||a.consistency-b.consistency||b.weight-a.weight||a.slot-b.slot)[0]:a.sort((a,b)=>b.score-a.score)[0]}
const SV_EVENTS=[
 ['backup','백업 검증 오류',c=>c.d>=80&&c.n>=2,/백업|데이터|파일|저장/,['추가 검증 장비 투입',.25,1,0],['수동 검증',0,2,0]],
 ['power','세트 전력 점검',c=>c.d>=85&&c.mode===3,/전력|전기|발전기/,['예비 전력 확보',.45,0,0],['설비 복구 대기',0,1,0]],
 ['permit','촬영 허가 일정 조정',c=>c.days>=20,/허가|로케이션|장소/,['대체 공간 확보',.30,1,0],['허가 완료 대기',0,2,0]],
 ['transport','장비 운송 지연',c=>c.n>=2&&c.cost>=c.base*.4,/운송|물류|장비 지연/,['대체 운송',.35,0,0],['일정 재배치',0,1,3]],
 ['media','저장 매체 교체',c=>c.retries>=2,/매체|카드|백업|데이터|저장/,['예비 매체 확보',.20,0,0],['현장 장비 점검',0,1,0]],
 ['safety','안전 점검 중단',c=>c.d>=85&&c.fatigue>=60,/안전|스턴트|부상/,['전문팀 추가 점검',.35,1,0],['점검 및 회복',0,2,-10]],
 ['review','리뷰 모니터 점검',c=>c.previous>=1,/모니터|리뷰|재생|장비 점검/,['교체 모니터 확보',.18,0,0],['기존 장비 복구',0,1,0]],
 ['overtime','스태프 일정 재조정',c=>c.days>=25,/초과|일정|휴식|스태프/,['교대 인력 확보',.40,0,0],['일정 연장 및 회복',0,2,-8]]
];
function svBlocked(f){return !!svState(f)?.pending}
function svBoundaryBusy(f){const s=svState(f);return !!(s&&(s.pending||s.events.some(x=>x.scene===f.scenes.length)))}
function svRoll(s,n,salt){let x=(s.seed^Math.imul(n+1,0x9e3779b1)^salt)>>>0;x=Math.imul(x^(x>>>16),0x21f0aaad);x=Math.imul(x^(x>>>15),0x735a2d97);return ((x^(x>>>15))>>>0)/4294967296}
function svOffer(f){const s=svState(f),sc=svScene(f),ops=styleState(f),n=f.scenes.length;if(!s||!sc||!ops||f.phase!=='shoot'||s.pending||s.checked.includes(n))return;s.checked.push(n);
 if(s.events.length>=2||directorEventPending(f)||d7ConflictPending(f)||directorEventState(f)?.log.some(x=>x.boundary===n&&x.phase==='촬영')||d7State(f)?.conflict?.boundary===n||[0,1,2,3,4].some(i=>aeCandidates(f,i).length))return;
 const c={d:sc.difficulty,n,mode:[0,1,2,3,4].sort((a,b)=>genreModeBonus(f,b)-genreModeBonus(f,a))[0],days:ops.days,cost:f.productionCost||0,base:d7BaseCost(f),retries:s.retries,fatigue:Math.max(...ops.fatigue),previous:Math.max(0,(s.archives[n-1]?.length||1)-1)};
 const existing=directorEventState(f)?.log.filter(x=>x.phase==='촬영').map(x=>JSON.stringify(x)).join(' ')||'';
 const options=SV_EVENTS.filter(e=>e[2](c)&&!s.events.some(x=>x.id===e[0])&&!e[3].test(existing));if(options.length&&svRoll(s,n,124)<.45)s.pending={scene:n,id:options[Math.floor(svRoll(s,n,987)*options.length)][0]};
}
function svEventChoose(i){const f=F(),s=svState(f),p=s?.pending,ops=styleState(f),e=SV_EVENTS.find(x=>x[0]===p?.id);if(!e||!ops||f.phase!=='shoot'||f.take||p.scene!==f.scenes.length||![0,1].includes(i))return;
 const [label,price,days,fatigue]=e[4+i];
 const cost=eraMoney(price,f);if(cost>directorEventAvailableBudget(f)+1e-8)return;styleRecord(f,'field-event',e[1]+' · '+label,{days,cost,load:0});const slots=spSceneSlots(f);ops.fatigue=ops.fatigue.map((v,j)=>slots.includes(j)?svClamp(v+fatigue,0,100):v);if(fatigue<0&&!ops.rests.includes(p.scene))ops.rests.push(p.scene);s.events.push({...p,label,name:e[1],cost,days,fatigue});s.pending=null;update()
}
function svPanel(f){const s=svState(f),sc=svScene(f);if(!s||!sc)return '';const ops=styleState(f),e=SV_EVENTS.find(x=>x[0]===s.pending?.id);return '<section class="card" data-sv-panel><h3>촬영 계획 V2</h3><p>중요도 <b>'+sc.weight+'%</b> · 난이도 <b>'+sc.difficulty+'/100</b> · 재촬영 '+s.retries+'/5</p><p class="muted">장면 점수에 별도 가산하지 않습니다. 몰입도는 연기 편차에만 반영됩니다.</p>'+spSceneSlots(f).map(j=>'<div class="row"><small>'+esc(f.cast[j].nameKo||nameKR(f.cast[j].name))+'</small><small>피로 '+(ops?.fatigue[j]||0)+' · 몰입 '+s.focus[j]+'</small></div>').join('')+(e?'<div data-sv-event><h4>'+esc(e[1])+'</h4>'+[0,1].map(i=>{const [label,p,d,v]=e[4+i],cost=eraMoney(p,f);return '<button class="full" '+(cost>directorEventAvailableBudget(f)+1e-8?'disabled':'')+' onclick="svEventChoose('+i+')">'+esc(label)+'<small style="display:block">'+money(cost)+' · +'+d+'일 · 참여 배우 피로 '+(v>0?'+':'')+v+'</small></button>'}).join('')+'</div>':'')+'</section>'}
function svModeHTML(f,i){if(!svState(f))return '';const spread=svSpread(f,i),ds=[2,1,2,4,1][i],stat=[0,2,3,4,0][i],ps=participants(),ops=styleState(f),base=avg(ps.map(a=>{const p=Math.min(3,Math.max(0,Math.floor(((ops?.fatigue[a.slot]||0)-35)/15)+1));return spActingStat(f,a,stat)*.65+a.stats[0]*.18+f.director.stats[2]*.17-p+genreDelta(a,f)+genreModeBonus(f,i)}))*.72+f.director.stats[ds]*.28+sceneChemistry(ps,f).value+directorSceneGenreBonus(f);return '<small class="muted" style="display:block">예상 중심 '+Math.round(clamp(base))+' · 일반 변동 약 ±'+Math.round(spread+6)+' (이벤트 제외)</small>'}
function svTakePanel(f){const s=svState(f),a=s?.archives[f.scenes.length];if(!a?.length)return '';return '<section class="card" data-sv-archive><h3>테이크 보관함 · '+a.length+'/3</h3><p class="muted">이전 컷을 확정해도 사용한 비용·날짜·피로·스킬은 돌아오지 않습니다.</p>'+a.map((t,j)=>{const v=f.take?.svId===j?f.take:t;return '<div class="row" style="flex-wrap:wrap"><span>테이크 '+(j+1)+' · '+v.score+'점 · '+esc(modes[v.mode])+'</span><button class="small" onclick="svRecall('+j+')" '+(svBlocked(f)?'disabled':'')+'>이 컷 확정</button></div>'}).join('')+'</section>'}
function svResultHTML(f){const s=svState(f);if(!s||!f.performance)return '';return '<section class="card" data-sv-result><h3>최종 촬영 리포트</h3><p>촬영 평균 '+avg(f.scenes.map(x=>x.score)).toFixed(1)+' → 중요도 반영 '+svQuality(f).toFixed(1)+' · 재촬영 '+s.retries+'/5</p>'+f.scenes.map((x,i)=>'<div class="row"><small>'+esc(spScene(f,i).name)+' · '+svScene(f,i).weight+'%</small><b>'+x.score+(x.signature?' ✦':'')+'</b></div>').join('')+'<h4>배우별 퍼포먼스</h4>'+[...f.performance].sort((a,b)=>b.score-a.score||a.slot-b.slot).map(a=>'<div class="row"><small>'+esc(nameKR(a.name))+' · '+a.count+'장면 · 최고 '+a.highest+' / 편차 '+a.consistency+(a.careerMoments?' · 인생 연기 '+a.careerMoments:'')+(a.signatureScenes?' · 명장면 '+a.signatureScenes:'')+(a.actorEvents?' · 고유 이벤트 '+a.actorEvents:'')+'</small><b>'+a.score+'</b></div>').join('')+(s.events.length?'<h4>현장 이벤트</h4>'+s.events.map(e=>'<p class="muted">'+esc(e.name+' · '+e.label)+' · '+money(e.cost)+' · '+e.days+'일</p>').join(''):'')+'</section>'}
