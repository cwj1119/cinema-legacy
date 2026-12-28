/* Screenplay V1. Old saves fall back to the original formulas. No persistent actor/director data changes. */
const SP_TYPES={I:{name:'내면 연기',w:[.65,.10,.25,0]},P:{name:'카리스마',w:[.30,.55,.15,0]},A:{name:'신체 연기',w:[.20,.15,.10,.55]},R:{name:'변신 연기',w:[.35,.10,.55,0]},E:{name:'앙상블',w:[.45,.15,.35,.05]}};
const SP_LABELS=['완성도','독창성','캐릭터 깊이','서사 구조','상업성'];
const SP_CHANGES=[[0,-2,5,0,-2],[3,-2,-1,3,0],[-2,6,0,-3,-1]];
const SP_DIRECTIONS=['인물과 감정 중심','균형 잡힌 서사','실험적인 구조'];
const SP_MODES=['절제된 감정 연기','강렬한 대립과 클로즈업','배우 주도의 즉흥 연기','역동적인 움직임과 기술 연출','감독의 해석에 맡기기'];
const SP_BY_ID=new Map(SCREENPLAYS_V1.map(x=>[x.id,x]));
const spClamp=(v,min,max)=>Math.max(min,Math.min(max,v));
function spDrafts(genre,rng=Math.random){
 return SCREENPLAYS_V1.filter(x=>x.genre===genre).map(p=>{
  const v=p.values.slice();
  // Move points only; equal total and constrained axes, generated once on start.
  for(let k=0;k<4;k++){const a=Math.floor(rng()*5),b=Math.floor(rng()*5);if(a!==b&&v[a]>55&&v[b]<92){v[a]--;v[b]++}}
  return {id:p.id,values:v};
 });
}
function spProfile(f){const p=SP_BY_ID.get(f?.screenplay?.id);return f?.screenplay?.version===1&&p?.genre===f.genre?p:null}
function spState(f){return spProfile(f)?f.screenplay:null}
function spPick(id){const f=F(),offer=f?.screenplayOffers?.find(x=>x.id===id),p=SP_BY_ID.get(id);if(f?.phase!=='screenplay'||!offer||p?.genre!==f.genre)return;
 f.screenplay={version:1,id,values:offer.values.slice(),developed:null};f.phase='cast';delete f.screenplayOffers;update();window.scrollTo(0,0)}
function spValues(f){const st=spState(f);return st?.developed||st?.values}
function spDevelop(values,i){return values.map((v,j)=>spClamp(v+SP_CHANGES[i][j],0,95))}
function spQuality(v){return v[0]*.30+v[1]*.20+v[2]*.25+v[3]*.25}
function spScriptValue(v,d){return spClamp(Math.round(.60*spQuality(v)+.30*d.stats[0]+8),0,100)}
function spFinalize(f,i){const st=spState(f);if(!st)return null;if(!st.developed){st.developed=spDevelop(st.values,i);st.direction=i}return spScriptValue(st.developed,f.director)}
function spRole(f,i){return spProfile(f)?.roles[i]||null}
function spFit(a,r){if(!a||!r||!SP_TYPES[r.type])return null;return SP_TYPES[r.type].w.reduce((s,v,i)=>s+v*(a.stats[[0,2,3,4][i]]??0),0)}
function spActingStat(f,a,stat){const fit=spFit(a,spRole(f,a.slot));const base=a.stats[stat];return fit===null?base:base+spClamp(.35*(fit-base),-8,8)}
function spScene(f,i=f.scenes.length){return spProfile(f)?.scenes[i]||null}
function spSceneSlots(f,i=f.scenes.length){return spScene(f,i)?.slots||sceneSlots[i]||[]}
function spSceneModes(f,i=f.scenes.length){const scene=spScene(f,i);if(!scene)return null;
 // Same third-scene subgenre convention; prefer the subgenre's mode as secondary unless already primary.
 const g=validSubGenre(f);if(i===2&&g){const q=genreModePrefs[g]||[];return [scene.modes[0],q.find(m=>m!==scene.modes[0])??scene.modes[1]]}return scene.modes}
function spModeBonus(f,i){const p=spSceneModes(f);if(!p)return null;return i===p[0]?3:i===p[1]?1:0}
function spCommercial(f,d){const v=spValues(f);return v?d*.8+v[4]*.2:d}
function spDirectorForecast(f,d){const p=spProfile(f);if(!p)return null;const s=[2,1,2,4,1],v=spValues(f);return {script:spScriptValue(v,d),scene:Math.round(p.scenes.reduce((n,x)=>n+d.stats[s[x.modes[0]]],0)/5)}}
const spEscape=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function spMeters(v){return v.map((n,i)=>'<div class="row"><small>'+SP_LABELS[i]+'</small><b>'+n+'</b></div><div class="bar"><span style="width:'+n+'%"></span></div>').join('')}
function spRank(i){return i<2?'주연':i<4?'주요 조연':i<8?'일반 조연':'카메오'}
function spDetail(p,v){return spMeters(v)+'<details><summary>배역 10개 · 장면 5개 보기</summary>'+p.roles.map((r,i)=>'<p>'+spRank(i)+' · '+spEscape(r.name)+' · '+SP_TYPES[r.type].name+'</p>').join('')+p.scenes.map((s,i)=>'<p>'+ (i+1)+'. '+spEscape(s.name)+' · '+SP_MODES[s.modes[0]]+'<br><small>'+s.slots.map(j=>spEscape(p.roles[j].name)).join(' · ')+'</small></p>').join('')+'</details>'}
function spOfferHTML(f){return '<h2>각본 선택</h2><p class="muted">세 초안의 능력치 총합은 380점입니다. 배역과 촬영 장면이 달라지며 배우 예산은 변하지 않습니다.</p>'+f.screenplayOffers.map(o=>{const p=SP_BY_ID.get(o.id);return '<section class="card" data-sp-offer="'+p.id+'"><h3>'+spEscape(p.title)+'</h3><p>'+spEscape(p.type)+'</p>'+spDetail(p,o.values)+'<button class="primary full" onclick="spPick(\''+p.id+'\')">이 각본 선택</button></section>'}).join('')}
function spRoleText(f,i,a){const r=spRole(f,i);if(!r)return '';return ' · '+SP_TYPES[r.type].name+(a?' · 배역 '+Math.round(spFit(a,r)):'')}
function spSummary(f){const p=spProfile(f);if(!p)return '';return '<section class="card" data-sp-summary><h3>각본 · '+spEscape(p.title)+'</h3><p>'+spEscape(p.type)+(spState(f).developed?' · 개발 완료':' · 초안')+'</p><details><summary>각본 능력치와 배역 보기</summary>'+spDetail(p,spValues(f))+'</details></section>'}
function spDirectorHTML(f,d){const q=spDirectorForecast(f,d);return q?'<p data-sp-director class="good">예상 각본 '+q.script+' · 예정 연출 능력 평균 '+q.scene+'<br><small>초안 기준, 별도 점수 보너스 없음</small></p>':''}
function spDirectionHTML(f,i){const v=spValues(f);if(!v)return '';const d=spDevelop(v,i);return '<small style="display:block" data-sp-direction>'+SP_CHANGES[i].map((n,j)=>n?SP_LABELS[j]+' '+(n>0?'+':'')+n:'').filter(Boolean).join(' · ')+' · 예상 '+spScriptValue(d,f.director)+'</small>'}
