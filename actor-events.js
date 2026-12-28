/* Actor Events V1 — original game simulations, not claims of real on-set conduct.
   Film/role metadata stays in DB. A card-specific profile is keyed by immutable card ID.
   Evidence: curated performance reading, credited role model, or film/genre model. */
const AE_FAMILIES={
 M:{name:'인물 몰입',types:['I','R'],modes:[0,4],fatigue:60,options:[['인물 구축 리허설',.35,2,3,4],['짧은 대사 리허설',.10,1,1,2]]},
 I:{name:'심리 표현',types:['I','R'],modes:[0,1],fatigue:60,options:[['감정 흐름 추가 테이크',.15,1,3,3],['표정 중심 리허설',.03,0,1,1]]},
 Q:{name:'절제와 미세 표현',types:['I','E'],modes:[0,4],fatigue:65,options:[['정적과 시선을 강조',.05,1,1,3],['반응 타이밍 점검',0,0,1,1]]},
 D:{name:'대사 지배',types:['P','I'],modes:[1,4],fatigue:65,options:[['대사 호흡 추가 리허설',.12,1,2,3],['핵심 대사만 점검',.03,0,1,1]]},
 B:{name:'신체와 표정 표현',types:['A','E'],modes:[2,3],fatigue:55,options:[['움직임과 표정 리허설',.20,1,5,3],['짧은 동선 점검',.05,0,2,1]]},
 A:{name:'액션 수행',types:['A'],modes:[3],fatigue:50,options:[['안전 관리와 액션 리허설 확대',.60,2,8,3],['스턴트팀과 동선 분담',.25,1,3,1]]},
 U:{name:'즉흥과 반응',types:['E','P'],modes:[2],fatigue:60,options:[['대사 변주를 위한 추가 테이크',.08,1,3,3],['짧은 반응 연습',0,0,1,1]]},
 R:{name:'캐릭터 변신',types:['R','I'],modes:[0,4],fatigue:60,options:[['인물의 말투와 자세 구축',.30,2,4,4],['핵심 표현 방식 정리',.08,1,2,2]]},
 L:{name:'생활 밀착 연기',types:['I','E'],modes:[0,2],fatigue:65,options:[['일상적 행동 추가 테이크',.05,1,2,3],['자연스러운 호흡 점검',0,0,1,1]]},
 P:{name:'카리스마와 존재감',types:['P','E'],modes:[1,0],fatigue:65,options:[['권력 관계와 시선 리허설',.10,1,2,3],['기존 대사의 강약 점검',.02,0,1,1]]},
 E:{name:'앙상블 호흡',types:['E','I'],modes:[0,2,4],fatigue:65,options:[['상대 배우와 반응 호흡 조율',.04,1,2,3],['짧은 리액션 테이크',0,0,1,1]]},
 S:{name:'장면 집중력',types:['E','P','I'],modes:[1,2,0],fatigue:65,options:[['조연 중심 추가 테이크',.05,1,2,4],['짧은 표정 중심 테이크',0,0,1,1]]}
};
/* Hand-authored interpretations of the credited performance (not invented anecdotes).
   Exact card IDs take priority, then same actor+film for special cards. */
const AE_CURATED_ROWS=[
 ['1992:Daniel Day-Lewis','B','신체와 환경의 일체화','야외 환경 속 인물의 신체 표현을 정교화',['신체 적응 리허설',.35,2,5,3],['짧은 동선 점검',.10,1,2,1]],
 ['1993:Daniel Day-Lewis','M','억눌린 분노의 축적','억울함과 가족 관계에 집중'],
 ['2002:Daniel Day-Lewis','P','압도적인 악역의 존재감','위협적 대사와 권력 관계'],
 ['2007:Daniel Day-Lewis','M','인물의 목소리 찾기','야망과 집착을 목소리로 표현'],
 ['2012:Daniel Day-Lewis','D','사려 깊은 설득의 리듬','설득과 내적 긴장의 균형'],
 ['2017:Daniel Day-Lewis','Q','완벽주의자의 거리감','정교한 시선과 절제된 반응'],
 ['1992:Tom Cruise','D','법정 대사의 고조','논쟁 속 대사 리듬과 감정 고조'],
 ['1996:Tom Cruise','A','긴박한 동선의 정밀화','액션 장면의 리듬과 신체 수행'],
 ['1999:Tom Cruise','D','공적 언어와 사적 불안','과장된 자기표현 뒤 감정 변화'],
 ['2002:Tom Cruise','A','추격 장면의 공간 감각','추격 동선과 시간 감각'],
 ['2004:Tom Cruise','Q','냉정한 인물의 정적','절제된 시선과 긴장'],
 ['2008:Tom Cruise','B','외형과 표정의 과장','코미디적 변신과 몸짓'],
 ['2018:Tom Cruise','A','액션 시퀀스 정밀화','신체 수행과 안전한 액션 리허설'],
 ['1994:Jim Carrey','B','만화적 신체 표현','과장된 표정과 슬랩스틱'],
 ['1995:Jim Carrey','B','표정의 과감한 변주','극단적 몸짓과 코미디 리듬'],
 ['1997:Jim Carrey','U','거짓말과 진실의 리듬','즉각적인 표정과 대사 반응'],
 ['1998:Jim Carrey','I','웃음 뒤에 숨겨진 불안','희극에서 심리극으로 전환'],
 ['1999:Jim Carrey','R','무대 인격의 재구성','공적 인격과 사적 정체성'],
 ['2004:Jim Carrey','Q','내면으로 수렴하는 감정','이별과 기억의 절제된 표현'],
 ['1995:Meryl Streep','Q','감정의 미세한 변화','말하지 않은 선택과 여운'],
 ['2002:Meryl Streep','I','일상 속 누적된 불안','관계와 내면의 감정 변화'],
 ['2006:Meryl Streep','P','침묵으로 장악하는 장면','낮은 목소리와 정적인 권위',['낮은 목소리와 정적을 강조',.05,1,1,3]],
 ['2008:Meryl Streep','D','확신에 찬 논쟁','확신과 의심의 대사 대비'],
 ['2011:Meryl Streep','R','공적 인물의 목소리','말투와 몸짓을 활용한 인물 구축'],
 ['1992:Steve Buscemi','S','조연의 예상 밖 존재감','범죄 군상극의 독특한 대사 리듬',['대사 리듬을 살린 추가 테이크',.03,1,2,4]],
 ['1996:Steve Buscemi','S','불안한 대화의 리듬','짧은 대사 속 긴장과 익살'],
 ['1997:Philip Seymour Hoffman','S','짧은 등장, 깊은 여운','소외감과 좌절의 표정 표현'],
 ['1999:Philip Seymour Hoffman','I','감정적 개입의 순간','관계 속 공감과 긴장'],
 ['2005:Philip Seymour Hoffman','R','독특한 발성과 자세','말투와 신체적 인물 구축'],
 ['2008:Philip Seymour Hoffman','D','확신과 모호함의 대립','논쟁 속 어조와 반응'],
 ['2012:Philip Seymour Hoffman','P','설득하는 권위','카리스마와 불안의 대비'],
 ['1995:Val Kilmer','Q','절제된 긴장감','범죄극의 반응 연기'],
 ['1995:Robert De Niro','Q','범죄극의 절제된 집중','감정과 시선의 거리 조절'],
 ['1990:Robert De Niro','P','조용한 위압감','범죄 조직의 권력과 감정 절제'],
 ['1992:Al Pacino','D','격렬한 독백의 구조','대사 호흡과 감정 고조'],
 ['1993:Al Pacino','I','후회와 자기 성찰','과거와 현재의 대비'],
 ['1995:Al Pacino','D','추적자의 언어적 긴장','대립과 수사 장면의 속도'],
 ['1991:Anthony Hopkins','Q','정적인 위압감','시선과 침묵의 긴장'],
 ['1993:Ralph Fiennes','P','냉혹한 권위의 대비','권력과 무심한 표정'],
 ['1994:Gary Oldman','P','감정 폭발의 타이밍','긴장과 감정 전환'],
 ['2017:Gary Oldman','R','공적 인물의 변신','목소리와 신체적 표현'],
 ['2000:Tony Leung','Q','침묵의 감정 전달','시선과 간격으로 전달되는 관계'],
 ['2002:Tony Leung','I','이중 정체성의 불안','절제된 심리와 대립'],
 ['2007:Javier Bardem','Q','냉정한 위협','낮은 목소리와 정적'],
 ['2008:Heath Ledger','U','예측 불가능한 긴장','말투와 반응 리듬의 변주'],
 ['2014:Jake Gyllenhaal','M','강박적인 집착','말투와 집중력의 인물 구축'],
 ['2010:Natalie Portman','B','불안과 신체 표현','움직임과 심리적 압박'],
 ['1990:Kathy Bates','P','친밀함과 위협의 대비','대화 속 권력 관계와 감정 전환'],
 ['1991:Jackie Chan','A','액션과 코미디의 리듬','움직임과 안전한 동선의 조화'],
 ['1994:Tom Hanks','L','일상의 진정성','자연스러운 행동과 정서적 연결'],
 ['1993:Tom Hanks','I','감정의 점진적 변화','인물의 내적 고통과 관계'],
 ['2000:Russell Crowe','P','말보다 앞서는 존재감','권위와 정서의 대비'],
 ['2001:Russell Crowe','I','고립된 내면','심리적 갈등의 변화'],
 ['2007:Casey Affleck','Q','불안한 관찰자의 시선','침묵과 미세한 반응'],
 ['2009:Jeff Bridges','L','지친 인물의 생활감','일상적인 몸짓과 낮은 목소리'],
 ['2010:Colin Firth','D','말을 되찾는 호흡','대사 호흡과 감정의 축적'],
 ['2010:Christian Bale','R','인물의 신체적 변주','말투와 몸짓을 통한 인물 구축'],
 ['2013:Cate Blanchett','I','자기 이미지의 붕괴','자기 표현과 불안의 대비'],
 ['2014:Michael Keaton','I','무대와 현실 사이','정체성과 심리적 압박'],
 ['2016:Viola Davis','D','억눌린 감정의 발화','긴 대사와 관계의 갈등'],
 ['2019:Joaquin Phoenix','R','웃음과 고통의 대비','표정과 신체적 불안'],
 ['2005:Joaquin Phoenix','R','무대 인물의 재구성','발성과 신체 표현'],
 ['2002:Adrien Brody','Q','생존의 정적','절제된 감정과 신체적 반응'],
 ['2015:Leonardo DiCaprio','B','환경에 반응하는 신체','생존 장면의 비언어 표현'],
 ['2012:Leonardo DiCaprio','P','화려한 권위와 위협','대사와 시선으로 긴장 구축'],
 ['2013:Leonardo DiCaprio','D','과장된 설득의 리듬','과감한 대사와 몸짓'],
 ['2004:Leonardo DiCaprio','I','완벽주의와 불안','집착의 심리적 변화'],
 ['2016:Emma Stone','B','움직임과 감정의 리듬','음악과 몸짓의 조율'],
 ['2016:Ryan Gosling','Q','감정의 여백','말과 침묵의 대비'],
 ['2011:Ryan Gosling','Q','침묵과 행동의 대비','비언어적 긴장'],
 ['2009:Song Kang-ho','I','욕망과 죄책감의 충돌','심리적 갈등과 감정 변화'],
 ['2003:Song Kang-ho','L','생활감 속 긴장','자연스러운 행동과 반응'],
 ['2019:Song Kang-ho','L','일상 뒤의 계층 갈등','생활 밀착형 감정 표현'],
 ['CLASSIC:Marlon Brando','P','낮은 목소리의 권위','정적인 카리스마와 가족 관계'],
 ['CLASSIC:Humphrey Bogart','Q','냉소 뒤의 연민','절제된 대사와 감정'],
 ['CLASSIC:Audrey Hepburn','L','자연스러운 호기심','가벼운 몸짓과 정서적 호흡'],
 ['CLASSIC:Katharine Hepburn','D','권력 관계의 언어','논쟁과 대사 지배'],
 ['CLASSIC:Charlie Chaplin','B','말 없는 감정의 몸짓','무성 표현과 희극·비극의 균형'],
 ['MODERN:Robert De Niro','M','고립된 인물의 시점','인물 내면의 고립과 긴장'],
 ['MODERN:Al Pacino','Q','권력과 감정의 단절','표정과 침묵의 변화'],
 ['MODERN:Jack Nicholson','U','반항적 에너지','대사와 앙상블 반응'],
 ['MODERN:Daniel Day-Lewis','M','인물의 목소리 찾기','야망과 집착을 목소리로 표현'],
 ['MODERN:Meryl Streep','R','기억의 감정적 층위','말투와 심리적 갈등'],
 ['MODERN:Denzel Washington','D','연설과 인물의 변화','대사의 설득력과 인물의 성장'],
 ['MODERN:Anthony Hopkins','Q','정적인 위압감','시선과 침묵의 긴장'],
 ['MODERN:Tom Hanks','L','일상의 진정성','행동과 정서적 연결'],
 ['MODERN:Leonardo DiCaprio','D','과장된 설득의 리듬','과감한 대사와 몸짓'],
 ['MODERN:Cate Blanchett','I','자기 이미지의 붕괴','자기 표현과 불안의 대비']
];
const AE_CURATED=new Map(AE_CURATED_ROWS.map(r=>[r[0],r]));
const AE_CACHE=new Map();
function aeFamily(a){
 const g=a.genres||[],c=a.cls||'',r=String(a.roleName||'').toLowerCase(),t=a.trait||'',note=(a.balanceRationale||'')+' '+(a.note||'');
 if(/캐릭터 변신|변신|노화|발성|말투/.test(t+' '+note)||c==='TRANSFORMATION')return 'R';
 if(/스턴트|액션 특화/.test(t)||g.includes('액션')&&a.stats[4]>=85)return 'A';
 if(/씬 스틸러/.test(t)||c==='SCENE STEALER')return 'S';
 if(/즉흥|애드리브/.test(note))return 'U';
 if(/침묵|절제|미세|눈빛/.test(note))return 'Q';
 if(/독백|대사|연설/.test(note))return 'D';
 if(/몰입|집착/.test(note))return 'M';
 if(/카리스마|존재감|위압/.test(note))return 'P';
 if(/심리|내면|갈등/.test(note))return 'I';
 if(/생활|사실주의/.test(note))return 'L';
 if(/detective|agent|officer|captain|president|king|queen|doctor|judge|senator|boss|colonel|general/.test(r))return 'P';
 if(/음악|뮤지컬|스포츠/.test(g.join(' ')))return 'B';
 if(g.includes('코미디'))return a.stats[4]>=80?'B':'U';
 if(g.includes('액션'))return 'A';
 if(g.includes('로맨스'))return 'Q';
 if(g.some(x=>['스릴러','공포','호러','미스터리'].includes(x)))return 'I';
 if(g.includes('범죄'))return a.stats[2]>=85?'P':'E';
 if(c==='CHARACTER ACTOR'||/조연|단역/.test(a.affinity||''))return 'E';
 if(c==='BREAKOUT')return 'L';
 return a.stats[3]>=90?'M':'L';
}
// Each cue is individually authored. Technique plans implement the cue; no extra
// passive or genre score is introduced, and there is no tier-based gain.
const AE_REFINED_PLANS=[
 {match:/수어|손짓|언어 없이|대사 없이|말 없는|비언어|눈과 내적|말보다 행동|말이 아닌/,label:'비언어 표현',action:'시선·손짓 동선 리허설',short:'핵심 반응 큐 점검',types:['I','A'],modes:[0,3],cost:.12,days:1,load:3,gain:3,fit:68,limit:60},
 {match:/퍼포먼스 캡처|기계적 몸짓|인공적.*동작|인공적.*몸짓|기계적 발성/,label:'정밀 동작',action:'동작과 표정 동기화 테스트',short:'동작 기준점 점검',types:['A','R'],modes:[3,4],cost:.32,days:2,load:5,gain:4,fit:70,limit:52},
 {match:/음악|노래|연주|무용|춤|공연|피아노|드럼|지휘 동작|박자|재즈|발성과 무대/,label:'공연 리듬',action:'음악·동작 타이밍 맞춤',short:'핵심 박자 리허설',types:['A','R'],modes:[2,3],cost:.23,days:1,load:5,gain:3,fit:68,limit:55},
 {match:/액션|무술|격투|권투|추격|훈련 동작|경주|스턴트|고난도|신체적 수행|동선의 정밀|정밀한 동작/,label:'동선 제어',action:'안전 감독과 동선별 리허설',short:'스턴트팀과 간단한 동선 점검',types:['A'],modes:[3],cost:.37,days:2,load:7,gain:3,fit:68,limit:50},
 {match:/시대별|시기별|여러 인물|두 인물|다른 인물|정체성의 변화|외형|분장|노화|신체적 변화|다른 자아|말투와 자세|말투와 몸짓 차이|목소리와 자세/,label:'인물 변주',action:'인물별 자세·발성 분리 리허설',short:'말투와 자세 핵심 비교',types:['R','I'],modes:[0,4],cost:.30,days:2,load:4,gain:4,fit:70,limit:58},
 {match:/법정|연설|설득|논증|협상|정치적 논쟁|독백|방송 발성|운문|설명|발화/,label:'대사 설계',action:'대사의 호흡·강약 추가 테이크',short:'핵심 문장 발성 점검',types:['P','I'],modes:[1,4],cost:.13,days:1,load:2,gain:3,fit:68,limit:65},
 {match:/농담|유머|코미디|풍자|재치|엉뚱|즉각적 반응/,label:'반응 리듬',action:'상대 반응과 대사 간격 변주',short:'짧은 반응 큐 맞춤',types:['E','P'],modes:[2,1],cost:.08,days:1,load:2,gain:3,fit:65,limit:63},
 {match:/침묵|정적|시선|여백|절제|무표정|말없는|작은 표정|조용한 반응/,label:'미세 표현',action:'시선·표정 유지 클로즈업',short:'표정과 시선만 점검',types:['I','E'],modes:[0,4],cost:.06,days:1,load:1,gain:3,fit:65,limit:65},
 {match:/권위|위압|권력|주도권|통제적|지도자|카리스마/,label:'주도권 구현',action:'인물 간 거리와 발성 조율',short:'시선과 대사 강약 점검',types:['P','E'],modes:[1,0],cost:.10,days:1,load:2,gain:3,fit:68,limit:65},
 {match:/일상|생활|돌봄|가족.*행동|현실감|관찰자/,label:'생활 연기',action:'소품과 일상 행동 중심 추가 테이크',short:'일상 행동의 호흡 점검',types:['I','E'],modes:[0,2],cost:.05,days:1,load:2,gain:3,fit:65,limit:65},
 {match:/상실|고립|불안|후회|죄책감|정서|갈등|감정|절박|분노|사랑/,label:'감정 흐름',action:'인물의 감정 전후를 연결한 테이크',short:'감정 전환 리허설',types:['I','R'],modes:[0,1],cost:.15,days:1,load:3,gain:3,fit:65,limit:60}
];
function aeRefinedProfile(a,row){
 const [film,family,cue,evidence,source]=row,p=AE_FAMILIES[family];
 // Choose technique from authored cue, not from tier or arbitrary hash. The family supplies
 // fallback role types; intersect/union with technique where compatible to keep reachability.
 const t=AE_REFINED_PLANS.find(x=>x.match.test(cue)&&x.types.some(y=>p.types.includes(y))&&x.modes.some(y=>p.modes.includes(y)));
 const plan=t||{action:p.options[0][0],short:p.options[1][0],types:p.types,modes:p.modes,cost:p.options[0][1],days:p.options[0][2],load:p.options[0][3],gain:p.options[0][4],fit:65,limit:p.fatigue,label:p.name};
 const typeMatches=p.types.filter(x=>plan.types.includes(x)),modeMatches=p.modes.filter(x=>plan.modes.includes(x));
 const types=typeMatches.length?typeMatches:p.types,modes=modeMatches.length?modeMatches:p.modes;
 const support=family==='S';
 const gain=evidence==='provisional'?Math.min(2,plan.gain):support?4:Math.min(4,plan.gain);
 const cost=support?Math.min(.06,plan.cost):plan.cost;
 const light=Math.round(cost*100/3)/100;
 const lightDays=plan.days>1?1:0,lightLoad=Math.max(1,Math.floor(plan.load/2));
 const options=[
 {label:cue+' · '+plan.action,cost,days:plan.days,fatigue:plan.load,gain},
 {label:cue+' · '+plan.short,cost:light,days:lightDays,fatigue:lightLoad,gain:1},
 {label:'기존 촬영 계획 유지',cost:0,days:0,fatigue:0,gain:0}];
 return {id:a.id,film,role:a.roleName||'',family,name:cue,focus:'《'+filmKR(film)+'》'+(a.roleName?' · '+a.roleName:'')+' — '+cue+' (가상 촬영 제안)',evidence,source,technique:plan.label,types,modes,support,fatigue:Math.min(plan.limit,p.fatigue),minFit:a.id==='2005:Hayden Christensen'?65:plan.fit,options};
}

function aeProfile(a){
 if(!a||!a.id||!a.film||a.cls==='ROOKIE')return null;
 if(AE_CACHE.has(a.id))return AE_CACHE.get(a.id);
 const row=AE_CURATED.get(a.id),refined=AE_PERFORMANCE_V2.get(a.id);
 if(!row&&refined&&refined[0]===a.film){const p=aeRefinedProfile(a,refined);AE_CACHE.set(a.id,p);return p}
 const family=row?.[1]||aeFamily(a),p=AE_FAMILIES[family];
 const role=a.roleName||'',film=a.film,subject=filmKR(film);
 const evidence=row?'performance-reading':role?'credited-role-model':'film-genre-model';
 const name=row?.[2]||subject+' · '+p.name+' ('+(a.nameKo||nameKR(a.name))+')';
 const focus=row?.[3]||'대표작 '+subject+(role?'의 '+role+' 배역':'의 장르')+'와 기존 카드의 연기 성향을 참고한 가상 연출 제안';
 const raw=[row?.[4]||p.options[0],row?.[5]||p.options[1],['기존 촬영 계획 유지',0,0,0,0]];
 const options=raw.map(([label,cost,days,fatigue,gain])=>({label,cost,days,fatigue,gain}));
 const conditions={
 '2007:Daniel Day-Lewis':{genres:['드라마','범죄','시대극·역사'],main:true},
 'MODERN:Daniel Day-Lewis':{genres:['드라마','범죄','시대극·역사'],main:true},
 '2018:Tom Cruise':{genres:['액션']},
 '1992:Steve Buscemi':{genres:['범죄','코미디'],support:true,types:['E','P']},
 '1997:Philip Seymour Hoffman':{genres:['드라마','로맨스'],support:true,types:['I','E']},
 '2006:Meryl Streep':{types:['P'],modes:[0,1],genres:['드라마','코미디']}
 }[a.id]||{};
 const out={id:a.id,family,name,focus,film,role,evidence,types:p.types,modes:p.modes,fatigue:p.fatigue,options,...conditions};
 AE_CACHE.set(a.id,out);return out;
}
function aeEvidence(p){return p.evidence==='interview'?'공개 인터뷰 참고 · 가상 촬영 제안':p.evidence==='provisional'?'2026 등록 정보 기반 잠정 설계 · 실제 연기/배역 미검증':p.evidence==='performance-reading'?'개별 작품·배역 해석 · 실제 촬영 사실 아님':p.evidence==='credited-role-model'?'기존 배역·필모그래피 기반 모델 · 개별 제작 자료 미검증':'대표작·장르 기반 모델 · 배역/제작 자료 미검증'}
function aeInit(f){f.actorEvents={version:1,log:[]}}
function aeState(f){return f?.actorEvents?.version===1&&Array.isArray(f.actorEvents.log)?f.actorEvents:null}
function aeCost(f,o){return eraMoney(o.cost,f)}
function aeAffordable(f,o){return aeCost(f,o)===0||aeCost(f,o)<=directorEventAvailableBudget(f)+1e-8}
function aeBoundaryOK(f){
 const st=aeState(f),ops=styleState(f),n=f?.scenes?.length;
 return !!(st&&ops&&f.phase==='shoot'&&!f.take&&!f.retakes&&st.log.length<2&&!st.log.some(e=>e.scene===n)&&!directorEventPending(f)&&!d7ConflictPending(f)&&!(typeof svBoundaryBusy==='function'&&svBoundaryBusy(f))&&!ops.rests.includes(n)&&d7State(f)?.conflict?.boundary!==n&&!directorEventState(f)?.log.some(x=>x.boundary===n&&x.phase==='촬영'));
}
function aeEligible(f,slot,mode){
 if(!aeBoundaryOK(f)||!Number.isInteger(slot)||!Number.isInteger(mode)||!spSceneSlots(f).includes(slot)||directorTraitFor(f,'shoot',mode,f.scenes.length+1))return false;
 const a=f.cast[slot],p=aeProfile(a),r=spRole(f,slot),fit=spFit(a,r),ops=styleState(f);
 if(!p||!p.modes.includes(mode)||!r||!p.types.includes(r.type)||fit<(p.minFit||65)||ops.fatigue[slot]>=p.fatigue||aeState(f).log.some(e=>e.id===a.id))return false;
 if((p.family==='S'||p.support)&&slot<2||p.main&&slot>3||p.genres&&!p.genres.includes(sceneGenre(f)))return false;
 return true;
}
function aeCandidates(f,mode){
 return spSceneSlots(f).filter(slot=>aeEligible(f,slot,mode)).sort((a,b)=>spFit(f.cast[b],spRole(f,b))-spFit(f.cast[a],spRole(f,a))||a-b);
}
function aeChoose(slot,mode,i){
 const f=F();if(!aeEligible(f,slot,mode)||!Number.isInteger(i)||i<0||i>2)return;
 const a=f.cast[slot],p=aeProfile(a),o=p.options[i];if(!aeAffordable(f,o))return;
 const e={id:a.id,slot,scene:f.scenes.length,mode,name:p.name,label:o.label,cost:aeCost(f,o),days:o.days,fatigue:o.fatigue,gain:o.gain,applied:0,accepted:false};
 aeState(f).log.push(e);
 // Single synchronous transaction; normal shoot remains unchanged for legacy callers.
 styleRecord(f,'actor-event',p.name+' · '+o.label,{cost:e.cost,days:e.days,load:0});
 shoot(mode,e);
}
function aeApply(f,e,individual){
 if(!e||!aeState(f)?.log.includes(e)||e.scene!==f.scenes.length)return null;
 const target=individual.find(x=>x.id===e.id);if(!target)return null;
 const before=target.score;target.score=clamp(before+e.gain);e.applied=target.score-before;
 const st=styleState(f);st.fatigue[e.slot]=clamp((st.fatigue[e.slot]||0)+e.fatigue);
 return {id:e.id,name:e.name,label:e.label,applied:e.applied,cost:e.cost,days:e.days,fatigue:e.fatigue};
}
function aeAccept(f){const e=aeState(f)?.log.find(x=>x.scene===f.scenes.length);if(e)e.accepted=!!f.take?.actorEvent&&f.take.actorEvent.id===e.id}
function aeDetails(a){const p=aeProfile(a);return p?'<section class="directorTraits" data-actor-profile><h3>배우 고유 연기 특성</h3><b>'+esc(p.name)+'</b><p class="muted">'+esc(p.focus)+'</p><small>'+esc(aeEvidence(p))+' · 배역 '+esc(p.types.map(t=>SP_TYPES[t].name).join(' / '))+' · 배역 적합도 '+(p.minFit||65)+' 이상 · 피로 '+p.fatigue+' 미만 · 해당 테이크 개인 연기만 최대 +'+p.options[0].gain+'</small>'+ (p.source?'<p><a href="'+esc(p.source)+'" target="_blank" rel="noopener noreferrer">연기 방식 참고 자료</a></p>':'')+'</section>':''}
function aePanel(f){
 if(!aeBoundaryOK(f))return '';
 let found=[];
 for(let mode=0;mode<5;mode++)for(const slot of aeCandidates(f,mode))found.push({slot,mode});
 if(!found.length)return '';
 return '<section class="card" data-actor-events><h3>배우 전용 촬영 이벤트 · '+(2-aeState(f).log.length)+'회 남음</h3><p class="muted">일반 촬영을 선택해도 됩니다. 이벤트는 해당 배우·배역·촬영 방식에만 적용되며 감독 추가 스킬과 중첩되지 않습니다.</p>'+found.map(({slot,mode})=>{
 const a=f.cast[slot],p=aeProfile(a);
 return '<details data-actor-candidate="'+slot+':'+mode+'"><summary style="white-space:normal">'+esc(a.nameKo||nameKR(a.name))+' · '+esc(p.name)+' · '+esc(modes[mode])+'</summary><p>'+esc(p.focus)+'</p><small>'+esc(aeEvidence(p))+'</small>'+p.options.map((o,i)=>'<button class="full" data-actor-choice="'+slot+':'+mode+':'+i+'" '+(aeAffordable(f,o)?'':'disabled')+' onclick="aeChoose('+slot+','+mode+','+i+')">'+esc(o.label)+'<small style="display:block;white-space:normal">추가 '+money(aeCost(f,o))+' · +'+o.days+'일 · 개인 피로 +'+o.fatigue+' · 개인 연기 최대 +'+o.gain+(aeAffordable(f,o)?'':' · 가용 예산 부족')+'</small></button>').join('')+'</details>'
 }).join('')+'</section>';
}
function aeTakeHTML(f){const e=f.take?.actorEvent;return e?'<p class="good" data-actor-take>'+esc(e.name)+' · 개인 연기 +'+e.applied+' · '+esc(e.label)+' · 추가 '+money(e.cost)+' · +'+e.days+'일 · 피로 +'+e.fatigue+'</p>':''}
function aeLogHTML(f){const st=aeState(f);if(!st?.log.length)return '';return '<details class="card" data-actor-log><summary>배우 이벤트 기록 ('+st.log.length+')</summary>'+st.log.map(e=>'<p>'+esc(e.name)+' · '+esc(e.label)+' · 장면 '+(e.scene+1)+' · '+money(e.cost)+' · +'+e.days+'일 · 피로 +'+e.fatigue+' · '+(e.accepted?'확정 컷 개인 연기 +'+e.applied:f.take?.actorEvent?.id===e.id?'촬영 중':'미채택 / 비용 유지')+'</p>').join('')+'</details>'}
