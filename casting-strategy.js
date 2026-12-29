/* Cinema Legacy Casting Strategy V2. Advisory values reuse the existing screenplay,
   genre and acting formulas. Contracts alter only the actual paid fee; no new score modifier. */
const CV_LIMITS=Object.freeze({auditions:3,negotiations:3,replacements:1,swaps:2});
const cvName=a=>a.nameKo||nameKR(a.name);
function cvState(f){
 if(!f)return null;
 if(!f.castingV2)f.castingV2={version:2,auditions:[],negotiations:[],released:[],swaps:[],overhead:0,focus:null,swapFrom:null,quote:null};
 return f.castingV2;
}
function cvMutable(f){return !!f&&['cast','title'].includes(f.phase)&&!spinning}
function cvBlocked(f,a){return !!a&&(f?.castingV2?.released||[]).some(x=>x.person===personKey(a))||(f?.castingV2?.negotiations||[]).some(x=>!x.accepted&&x.id===a?.id)}
function cvRoleInfo(f,a,i,context=null){
 const r=spRole(f,i),fit=r?spFit(a,r):castingFit(a,f),genre=context?.genre??genreFit(a,f);
 const combined=r?fit*.75+genre*.25:fit;
 const slots=spProfile(f)?.scenes||sceneSlots.map(slots=>({slots}));
 const scenes=slots.map((s,n)=>({s,n})).filter(x=>x.s.slots.includes(i));
 const weight=scenes.length||1,base=a.stats[0],projected=r?spActingStat(f,{...a,slot:i},0):base;
 return {i,name:r?.name||roles[f.genre]?.[i]||'배역 '+(i+1),type:r?.type||null,fit,genre,combined,weight,projected,ticket:context?.ticket??genreTicket(a,f),stretch:fit<70||genre<65};
}
function cvChoices(f,a){return f.cast.map((v,i)=>!v?cvRoleInfo(f,a,i):null).filter(Boolean).sort((a,b)=>b.combined-a.combined||b.weight-a.weight||a.i-b.i)}
function cvAuditionCost(f,a){return roundMoney(Math.min(.20,Math.max(.02,castingFee(a,f)*.008)))}
function cvNegotiationTerms(f,a,i){
 const q=cvRoleInfo(f,a,i),st=f.castingV2,base=castingFee(a,f),audition=st?.auditions.some(x=>x.id===a.id&&x.slot===i);
 const chance=Math.round(clamp(50+(q.fit-70)*.65+(q.genre-70)*.25+(audition?8:0)-(i<2?4:0),30,85));
 const fee=roundMoney(base*.9);
 return {fee,base,chance,saving:roundMoney(base-fee)};
}
function cvSelectRole(i){const f=F();if(f?.phase!=='cast'||!f.selected||!Number.isInteger(i)||i<0||i>9||f.cast[i])return;cvState(f).focus={id:f.selected,slot:i};update()}
function cvSelected(f){const a=f?.selected&&f.offer?.includes(f.selected)?data(actor(f.selected)):null;return a&&affordable(a)?a:null}
function cvFocus(f,a){const q=f.castingV2?.focus;return q?.id===a.id&&!f.cast[q.slot]&&Number.isInteger(q.slot)&&q.slot>=0&&q.slot<10?q.slot:cvChoices(f,a)[0]?.i}
function cvAudition(i){
 const f=F(),a=cvSelected(f);if(!cvMutable(f)||f.phase!=='cast'||!a||!Number.isInteger(i)||i<0||i>9||f.cast[i])return;
 const st=cvState(f),fee=cvAuditionCost(f,a);if(st.auditions.length>=CV_LIMITS.auditions||st.auditions.some(x=>x.id===a.id&&x.slot===i)||f.spent+fee+castingFee(a,f)>f.budget+1e-8)return;
 st.auditions.push({id:a.id,slot:i,cost:fee});st.focus={id:a.id,slot:i};st.overhead=roundMoney(st.overhead+fee);f.spent=roundMoney(f.spent+fee);update();
}
function cvNegotiate(i){
 const f=F(),a=cvSelected(f);if(!cvMutable(f)||f.phase!=='cast'||!a||!Number.isInteger(i)||i<0||i>9||f.cast[i])return;
 const st=cvState(f),t=cvNegotiationTerms(f,a,i);
 if(st.negotiations.length>=CV_LIMITS.negotiations||st.negotiations.some(x=>x.id===a.id)||t.saving<=0||f.spent+t.fee>f.budget+1e-8)return;
 const accepted=Math.random()*100<t.chance;st.negotiations.push({id:a.id,slot:i,accepted,base:t.base,fee:accepted?t.fee:0,chance:t.chance});
 if(accepted){st.quote={id:a.id,slot:i,fee:t.fee};assign(i)}
 else{f.selected=null;st.focus=null;f.noOffer=!f.offer.some(id=>affordable(data(actor(id))));update()}
}
function cvContractFee(f,a,i){const st=f.castingV2,q=st?.quote;if(q&&q.id===a.id&&q.slot===i){st.quote=null;return q.fee}return castingFee(a,f)}
function cvRelease(i){
 const f=F();if(!cvMutable(f)||f.draw!==null||!Number.isInteger(i)||i<0||i>9||!f.cast[i]||f.cast[i].cls==='ROOKIE')return;
 const st=cvState(f);if(st.released.length>=CV_LIMITS.replacements)return;
 const a=f.cast[i],loss=roundMoney(a.fee*.25),refund=roundMoney(a.fee-loss);
 if(!confirm(cvName(a)+' 계약 해지 · 환급 '+money(refund)+' / 위약금 '+money(loss)+' · 재캐스팅 1회 기회를 사용합니다.'))return;
 st.released.push({id:a.id,person:personKey(a),slot:i,loss,refund});st.overhead=roundMoney(st.overhead+loss);f.spent=roundMoney(f.spent-refund);f.cast[i]=null;f.phase='cast';st.swapFrom=null;checkChem();update();
}
function cvSwap(i){
 const f=F();if(!cvMutable(f)||f.draw!==null||!Number.isInteger(i)||i<0||i>9||!f.cast[i])return;
 const st=cvState(f);if(st.swaps.length>=CV_LIMITS.swaps)return;
 if(st.swapFrom===i){st.swapFrom=null;update();return}
 if(!Number.isInteger(st.swapFrom)||!f.cast[st.swapFrom]){st.swapFrom=i;update();return}
 const j=st.swapFrom,first=f.cast[j],second=f.cast[i];f.cast[i]={...first,slot:i};f.cast[j]={...second,slot:j};st.swaps.push({from:j,to:i});st.swapFrom=null;const rs=checkChem();update();if(rs.length)celebrate(rs)
}
function cvReport(f){
 const rows=f.cast.map((a,i)=>a?{...cvRoleInfo(f,a,i),a}:null).filter(Boolean);
 const weighted=rows.reduce((s,q)=>s+q.weight,0)||1;
 const avg=rows.reduce((s,q)=>s+q.combined*q.weight,0)/weighted;
 const star=rows.filter(q=>['S','A'].includes(q.a.tier)).length,rookies=rows.filter(q=>q.a.cls==='ROOKIE').length;
 const leadCost=rows.filter(q=>q.i<2).reduce((s,q)=>s+q.a.fee,0),fees=rows.reduce((s,q)=>s+q.a.fee,0);
 const weak=rows.filter(q=>q.stretch).sort((a,b)=>b.weight-a.weight||a.fit-b.fit);
 const low=rows.filter(q=>['C','D','E'].includes(q.a.tier)&&q.fit>=75&&q.a.cls!=='ROOKIE');
 return {rows,avg,star,rookies,leadCost,fees,weak,low,remaining:roundMoney(f.budget-f.spent),overhead:f.castingV2?.overhead||0}
}
function cvPanel(f,final=false){
 if(!f?.cast?.some(Boolean))return '';
 const r=cvReport(f),st=f.castingV2,editable=!final&&cvMutable(f)&&f.draw===null,swap=st?.swapFrom;
 const label=r.star>=6?'올스타 중심':r.rookies>=3?'신인 중심':r.low.length>=3?'캐릭터 배우 중심':r.leadCost>r.fees*.6?'주연 집중':'균형형';
 const controls=q=>editable?'<div class="row" style="flex-wrap:wrap"><button class="small" data-cv-swap="'+q.i+'" onclick="cvSwap('+q.i+')" '+((st?.swaps.length||0)>=CV_LIMITS.swaps?'disabled':'')+'>'+(swap===q.i?'선택 취소':Number.isInteger(swap)?'이 배역과 교환':'배역 교환')+'</button>'+((st?.released.length||0)<1&&q.a.cls!=='ROOKIE'?'<button class="small" data-cv-release="'+q.i+'" onclick="cvRelease('+q.i+')">계약 해지 · 환급 '+money(roundMoney(q.a.fee-roundMoney(q.a.fee*.25)))+'</button>':'')+'</div>':'';
 return '<section class="card" data-cv-report><h3>캐스팅 분석 · '+label+'</h3><p>장면 비중 가중 종합 적합도 <b>'+Math.round(r.avg)+'</b> · 잔여 '+money(r.remaining)+'<br><small>배우 계약 '+money(r.fees)+' · 오디션/위약금 '+money(r.overhead)+' · 신인 '+r.rookies+'명 · 주연 계약 '+money(r.leadCost)+'</small></p><p class="muted">'+(r.weak.length?'주의 배역: '+esc(r.weak.slice(0,3).map(x=>x.name).join(' · ')):'현재 배역에 뚜렷한 적합도 위험 없음')+(r.low.length?' · 실속형 조연/배우 '+r.low.length+'명':'')+'</p><details '+(editable&&Number.isInteger(swap)?'open':'')+'><summary>배역별 분석'+(editable?' 및 재편성 · 교환 '+(st?.swaps.length||0)+'/2 · 해지 '+(st?.released.length||0)+'/1':'')+'</summary>'+r.rows.map(q=>'<div style="margin:10px 0"><b>'+esc(q.name)+' · '+esc(cvName(q.a))+'</b><br><small>배역 '+Math.round(q.fit)+' · 장르 '+Math.round(q.genre)+' · '+q.weight+'장면 · '+money(q.a.fee)+(final&&Number.isFinite(f.performance?.find(x=>x.slot===q.i)?.score)?' · 실제 연기 '+f.performance.find(x=>x.slot===q.i).score:'')+(q.stretch?' · 의외의 캐스팅 위험':'')+'</small>'+controls(q)+'</div>').join('')+'</details><small>기존 점수 산식의 진단 지표이며 별도 앙상블 보너스 없음.</small></section>'
}
function cvCandidate(f,a){
 const choices=cvChoices(f,a);if(!choices.length)return '';
 const i=cvFocus(f,a),q=choices.find(x=>x.i===i)||choices[0],st=f.castingV2,t=cvNegotiationTerms(f,a,q.i),test=st?.auditions.find(x=>x.id===a.id&&x.slot===q.i),fee=cvAuditionCost(f,a),p=aeProfile(a);
 const roleScenes=(spProfile(f)?.scenes||[]).filter(s=>s.slots.includes(q.i));
 const event=p&&q.type&&p.types.includes(q.type)&&q.fit>=(p.minFit||65)&&(!p.support&&p.family!=='S'||q.i>=2)&&(!p.main||q.i<4)&&(!p.genres||p.genres.includes(f.genre));
 const matchingScenes=event?roleScenes.filter(s=>s.modes.some(m=>p.modes.includes(m))).length:0;
 const canTest=!test&&(st?.auditions.length||0)<3&&f.spent+fee+t.base<=f.budget+1e-8;
 const canNeg=(st?.negotiations.length||0)<3&&!st?.negotiations.some(x=>x.id===a.id)&&t.saving>0;
 return '<section class="card" data-cv-candidate><h3>캐스팅 디렉터 리포트</h3><p>추천: '+esc(choices[0].name)+' · 종합 '+Math.round(choices[0].combined)+'<br><small>배역 '+Math.round(q.fit)+' · 장르 '+Math.round(q.genre)+' · 티켓파워 '+Math.round(q.ticket)+' · 예상 기존 배역 보정 '+(q.projected-a.stats[0]>=0?'+':'')+(q.projected-a.stats[0]).toFixed(1)+'</small></p><label>검토할 배역<select data-cv-role onchange="cvSelectRole(+this.value)">'+choices.map(x=>'<option value="'+x.i+'" '+(x.i===q.i?'selected':'')+'>'+esc(x.name)+' · 종합 '+Math.round(x.combined)+' · '+x.weight+'장면</option>').join('')+'</select></label><p class="'+(q.stretch?'muted':'good')+'">'+(q.stretch?'변칙 캐스팅: 낮은 적합도/장르 적성으로 기존 촬영 산식에 불리할 수 있습니다.':'안정적인 배역 적합도')+' · 계약 후 잔여 '+money(roundMoney(f.budget-f.spent-t.base))+'</p><button class="full" data-cv-audition onclick="cvAudition('+q.i+')" '+(canTest?'':'disabled')+'>오디션 '+money(fee)+' · '+(st?.auditions.length||0)+'/3</button>'+(test?'<p class="good" data-cv-audition-result>카메라 테스트: '+esc(roleScenes.map(x=>x.name).join(' · ')||'기존 장면 구성')+'<br>고유 이벤트 배역 조건 '+(event?'충족 가능 · 권장 촬영 방식 일치 '+matchingScenes+'/'+roleScenes.length+'장면 (피로 조건 별도)':'미충족 또는 해당 없음')+' · 협상 수락 확률 +8%p (상한 적용)</p>':'<small>오디션은 장면 및 고유 이벤트 활용 가능성을 확인합니다. 연기 점수 추가 없음.</small>')+'<button class="full" data-cv-negotiate onclick="cvNegotiate('+q.i+')" '+(canNeg?'':'disabled')+'>10% 할인 협상 · '+money(t.fee)+' · 수락 '+t.chance+'% ('+(st?.negotiations.length||0)+'/3)</button><small>성공 시 선택 배역 즉시 계약, 실패 시 해당 카드 포기. 기본 계약은 아래 배역 버튼으로 확정.</small></section>'
}
function cvNotice(f){const x=f.castingV2?.negotiations.at(-1);return x&&!x.accepted?'<p class="muted" data-cv-rejected>최근 협상 결렬: '+esc(cvName(data(actor(x.id))))+' · 해당 카드 이번 영화에서 제외</p>':''}
