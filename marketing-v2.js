/* Cinema Legacy Marketing & Distribution V2 — approved data, fictional market. */
const MD_D = new Map(MD_DATA.distributors.map(x=>[x.id,x])), MD_C = new Map(MD_DATA.campaigns.map(x=>[x.id,x]));
const MD_SELF={id:'SELF',name:'자가 배급 · 독립 에이전트',from:1990,to:2026,scope:'na',stats:[45,35,45,60,40,45,75,100],genres:Array(17).fill(65),access:[45,45,45,45,45,45],fee:0,mg:0,pa:0,window:90,films:'가상 독립 창구',special:'한정·플랫폼, 낮은 한도',source:''};
const MD_REG=MD_DATA.regions, MD_W=MD_DATA.weights, MD_RENT=[.50,.42,.45,.42,.36,.38];
const MD_SCOPE={global:[0,1,2,3,4,5],na:[0],eu:[1],kr:[2],jp:[3],stream:[0,1,2,3,4,5]};
const MD_MIN={wide:12,platform:3,limited:1.5,festival:2,event:8,hybrid:5,stream:.4};
const MD_TARGETS=MD_DATA.targets.map(x=>x[0]);
const MD_FEST=[['선댄스',1,.6,'S'],['베를린',2,.7,'B'],['칸',5,1,'C'],['베니스',9,.9,'V'],['토론토',9,.8,'T']];
const MD_EVENTP=[.30,.25,.20,.25,.20,.25,.20,.20,.20,.15];
const mdCl=(n,a,b)=>Math.max(a,Math.min(b,n)), mdRound=n=>Math.round((n+Number.EPSILON)*100)/100;
const mdHash=(seed,key)=>{let h=(Number(seed)||1)>>>0;for(const c of String(key)){h=Math.imul(h^c.charCodeAt(0),16777619)>>>0}h^=h>>>16;h=Math.imul(h,0x45d9f3b)>>>0;h^=h>>>16;return (h>>>0)/4294967296};
function mdState(f){return f?.marketingV2?.version===2?f.marketingV2:null}
function mdInit(f){if(!f||mdState(f))return;f.boxOfficeV2={version:2,stage:"brief"};f.marketingV2={version:2,seed:Math.floor(Math.random()*4294967295),stage:'brief',year:null,month:10,week:1,target:0,secondary:2,goal:1,budget:16,plan:'platform',offers:[],selected:null,split:0,campaigns:[],regionDeals:{},followups:{},incidentLog:[],checkedEvents:[],ledger:[],rightsLedger:[],days:0,negotiated:false,requery:false,changes:0,paidChanges:0,paExtra:0,adjust:{},festival:null,locked:false,notice:''}}
function mdPrep(f){let s=mdState(f);if(!s||s.snapshot||!Array.isArray(f.stats)||f.stats.length!==5)return;
 s.timeless=!!bxState(f);s.year=bxState(f)?2026:f.productionEra?Math.min(2026,+f.productionEra+9):2026;
 const [a,b,c,d,h]=f.stats,st=d7State(f),prof=d7Profile(f.director),noise=(axis,base)=>((mdHash(s.seed,'review'+axis)*2-1)*(st?prof.variance[axis]:base));
 const crit=clamp(Math.round(a*.48+c*.25+d*.27+noise(0,7)-d7Underfunded(f,0))),aud=clamp(Math.round(b*.5+c*.2+d*.15+h*.15+noise(1,8)-d7Underfunded(f,1)-(st?.edit?.festivalCut?2:0)));
 s.snapshot={stats:f.stats.slice(),crit,aud,hype:h,genre:f.genre,subGenre:f.subGenre||'',runtime:f.postV2?.plan?.runtime?.total||st?.edit?.runtime||115,identity:f.postV2?.identity?.slice()||[],cut:f.editMode,cast:f.cast.map(x=>x?.id),performance:JSON.stringify(f.performance),cost:mdRound(f.spent+d7BaseCost(f)+(f.productionCost||0)),era:bxState(f)?1:eraFactor(f.productionEra)};
 let rec=mdRecommend(f);s.target=rec[0];s.secondary=rec[1];s.goal=rec[0]===2?0:[1,6].includes(rec[0])?2:1;s.plan=rec[0]===2?'festival':rec[0]===6?'wide':'platform';s.month=s.goal===2?7:10;if(bxState(f))bxPrepare(f)
}
function mdCurrent(){const f=F(),s=mdState(f);return f?.phase==='marketing'&&s&&!s.locked&&s.snapshot?{f,s}:null}
function mdNotice(s,t){s.notice=t;update()}
function mdGroup(d,y){if(y>=2019&&['DIS','FOX','SL'].includes(d.id))return'DIS';if(['SON','SPC'].includes(d.id))return'SON';if(['UNI','FOC'].includes(d.id))return'UNI';if(y>=2008&&['WB','NL'].includes(d.id))return'WB';return d.id}
function mdName(d,y){if(d.id==='FOX')return y<2020?'20세기 폭스':'20세기 스튜디오';if(d.id==='SL')return y<2020?'폭스 서치라이트':'서치라이트';if(d.id==='SON'&&y===1990)return'컬럼비아 / 트라이스타';if(d.id==='CJ')return y<2018?'CJ 엔터테인먼트':'CJ ENM';if(d.id==='AMZ')return y<2023?'아마존 스튜디오':'아마존 MGM 스튜디오';return d.name}
function mdProfile(d,y){let stats=d.stats.slice(),access=d.access.slice();const n=y-d.from;let early=d.from>1990?(n<3?8:n<6?4:0):0;for(const i of [0,1,2,5])stats[i]=Math.max(0,stats[i]-early);stats[5]=Math.min(stats[5],y<2000?25:y<2005?40:y<2010?60:y<2015?80:100);if(d.id==='NF'&&y===2015){stats[1]-=15;access=access.map(x=>Math.max(0,x-15))}return {...d,stats,access}}
function mdFit(f,d){const i=MD_DATA.genreNames.indexOf(f.genre),j=MD_DATA.genreNames.indexOf(f.subGenre);return ((d.genres[i]??65)*(j>=0?.7:1)+(j>=0?d.genres[j]*.3:0))/100}
function mdTier(d){let a=d.stats,v=d.scope==='stream'?.45*a[1]+.35*a[5]+.2*a[6]:['eu','kr','jp'].includes(d.scope)?.5*Math.max(...d.access)+.25*a[2]+.25*a[6]:.4*a[0]+.3*a[1]+.2*a[2]+.1*a[6];return [v>=90?'S':v>=80?'A':v>=70?'B':'C',Math.round(v)]}
function mdRecommend(f){const s=mdState(f).snapshot,g=f.genre,ids=s.identity;return s.stats[4]>=83&&['SF','액션','판타지','전쟁','어드벤처'].includes(g)?[6,1]:s.crit>=80&&(ids.some(x=>/작가|배우|구조/.test(x))||g==='드라마')?[2,0]:['공포','스릴러','미스터리','SF'].includes(g)?[3,4]:['판타지','뮤지컬','어드벤처'].includes(g)?[5,0]:['로맨스','코미디'].includes(g)?[4,0]:[0,1]}
function mdTargetFit(f,t){let s=mdState(f).snapshot,g=f.genre,h=s.hype,b=s.stats[1];switch(t){case 0:return b>=75&&s.runtime<=145?1.1:b<65?.8:1;case 1:return h>=80?1.15:h<70?.65:1;case 2:return s.crit>=80&&s.identity.some(x=>/작가|배우|구조/.test(x))?1.15:s.crit>=80?1.1:.8;case 3:return ['공포','SF','미스터리','스릴러'].includes(g)||s.identity.includes('구조 실험 영화')?1.15:.8;case 4:return ['코미디','로맨스','판타지','공포','스릴러'].includes(g)?1.1:.85;case 5:return ['판타지','어드벤처','뮤지컬','코미디'].includes(g)?1.15:.60;case 6:return ['SF','액션','어드벤처','전쟁'].includes(g)?1.15:.65;case 7:return 1.1;default:return 1}}
function mdBidScore(f,d){const s=mdState(f).snapshot,fit=mdFit(f,d)*100,b=s.stats[1],h=s.hype,a=d.stats,art=s.identity.some(x=>/작가|배우|구조/.test(x));if(d.scope==='stream')return .30*h+.30*b+.25*fit+.15*a[5];if(d.scope==='global')return .40*h+.30*b+.20*fit+.10*a[0];if(d.scope==='na')return .40*s.crit+.25*fit+.20*a[3]+.15*(art?100:70);return .35*b+.30*fit+.20*Math.max(...d.access)+.15*s.crit}
function mdPlans(f,d,score){const s=mdState(f),q=s.snapshot;if(d.id==='SELF')return ['limited','platform'];if(d.scope==='stream')return ['stream'];let modes=['limited','platform','festival'];if((d.scope==='global'||['eu','kr','jp'].includes(d.scope))&&score>=76&&(q.stats[1]>=75||q.hype>=85))modes.push('wide');if(d.stats[0]>=75&&['SF','액션','어드벤처','전쟁','공포'].includes(f.genre))modes.push('event');if(s.year>=2015)modes.push('hybrid');return modes}
function mdBase(q){return 30+370*(q.hype/100)**3+490*(q.aud/100)**5+160*(q.stats[1]/100)**4}
function mdMakeOffer(f,d,extra=false){let s=mdState(f),p=bxState(f)?d:mdProfile(d,s.year),score=mdBidScore(f,p),fit=mdFit(f,p);if(d.id!=='SELF'&&(fit<.55||score<65||p.scope==='na'&&fit<.7&&s.snapshot.crit<82||mdHash(s.seed,'bid:'+d.id)>=mdCl(.35+(score-65)/55,.35,.95)))return null;
 const scope=MD_SCOPE[p.scope].slice(),base=mdBase(s.snapshot),rent=scope.reduce((v,r)=>v+base*MD_W[r]*(.25+.75*p.access[r]/100)*MD_RENT[r],0),mg=p.scope==='stream'?0:mdRound(p.mg*mdCl((score-55)/30,0,1)*mdCl(rent/Math.max(1,p.mg),0,1));
 const license=p.scope==='stream'?mdRound(Math.min(p.mg,(10+.24*base)*(.80+.20*fit))*(.9+.2*mdHash(s.seed,'lic:'+p.id))):0;
 return {id:p.id,score:Math.round(score),fee:p.fee,mg,pa:p.pa,window:p.window,regions:scope,plans:mdPlans(f,p,score),license,extra}}
function mdGenerate(f,extra=false){const s=mdState(f);let all=MD_DATA.distributors.filter(d=>(bxState(f)||d.from<=s.year&&s.year<=d.to)).map(d=>mdMakeOffer(f,d,extra)).filter(Boolean).sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id));let groups=new Set();all=all.filter(x=>{const g=mdGroup(MD_D.get(x.id),s.year);if(groups.has(g))return false;groups.add(g);return true});
 if(extra){const ids=new Set(s.offers.map(x=>x.id)),groups0=new Set(s.offers.filter(x=>x.id!=='SELF').map(x=>mdGroup(MD_D.get(x.id),s.year)));let add=all.find(x=>!ids.has(x.id)&&!groups0.has(mdGroup(MD_D.get(x.id),s.year)));if(add)s.offers.splice(Math.max(0,s.offers.length-1),0,add);return}
 let out=all.slice(0,3);let specialist=all.find(x=>!out.includes(x)&&!['global','stream'].includes(MD_D.get(x.id).scope))||all.find(x=>!out.includes(x));if(specialist)out.push(specialist);if(!out.some(x=>x.id==='SELF'))out.push(mdMakeOffer(f,MD_SELF));s.offers=out}
function mdSet(key,val){const x=mdCurrent();if(!x)return;let {f,s}=x;if(s.stage!=='brief'&&!['budget','target','secondary','goal','split','month','week','plan'].includes(key))return;
 if(key==='year'&&!bxState(f)&&s.stage==='brief'&&Number.isInteger(val)&&val>=1990&&val<=2026){s.year=val;s.campaigns=[];s.festival=null}
 else if(key==='month'&&Number.isInteger(val)&&val>=1&&val<=12){if(s.stage==='offers'){if(s.changes>=1||Math.min(Math.abs(val-s.month),12-Math.abs(val-s.month))>1)return;s.changes++}else if(s.stage!=='brief'){if(s.festival?.selected||s.paidChanges>=1||!mdCanSpend(f,.75))return;s.paidChanges++;mdCharge(s,'date',.75,7)}s.month=val}
 else if(key==='week'&&Number.isInteger(val)&&val>=1&&val<=4&&s.stage==='brief')s.week=val;
 else if(['target','secondary'].includes(key)&&Number.isInteger(val)&&val>=0&&val<8&&val!==s[key==='target'?'secondary':'target'])s[key]=val;
 else if(key==='goal'&&[0,1,2].includes(val))s.goal=val;
 else if(key==='budget'&&[8,16,30,45].includes(val)&&(s.selected!=='SELF'||val===8)&&val>=mdTotal(f))s.budget=val;
 else if(key==='split'&&[0,.5,1].includes(val))s.split=val;
 else if(key==='plan'&&mdOffer(s)?.plans.includes(val)){if(val!=='festival'&&s.festival?.selected)return mdNotice(s,'선정된 프리미어는 플랫폼 선공개 조건을 유지합니다.');s.plan=val}
 else return;update()}
function mdBid(){const x=mdCurrent();if(!x||x.s.stage!=='brief')return;mdGenerate(x.f);x.s.stage='offers';update()}
function mdRequery(){const x=mdCurrent();if(!x||x.s.stage!=='offers'||x.s.requery||!mdCanSpend(x.f,.25))return;x.s.requery=true;mdCharge(x.s,'requery',.25,3);mdGenerate(x.f,true);update()}
function mdOffer(s){return s.offers.find(o=>o.id===s.selected)}
function mdDistributor(s){let d=MD_D.get(s.selected)||MD_SELF;return s.timeless?d:mdProfile(d,s.year)}
function mdChoose(id){const x=mdCurrent();if(!x||x.s.stage!=='offers')return;const {s}=x,o=s.offers.find(v=>v.id===id);if(!o)return;s.selected=id;s.stage='plan';s.contractType=o.mg>0?'mg':'service';o.quotedMG=o.mg;s.plan=o.plans.includes(s.plan)?s.plan:o.plans[0];s.budget=id==='SELF'?8:s.budget;s.split=0;s.notice='';update()}
function mdContractType(mode){let x=mdCurrent();if(!x||x.s.stage!=='plan'||x.s.negotiated||!['mg','service'].includes(mode))return;const {s}=x,o=mdOffer(s);if(mdDistributor(s).scope==='stream'||mode==='mg'&&!o.quotedMG)return;s.contractType=mode;o.mg=mode==='service'?0:o.quotedMG;update()}
function mdNegotiate(type){const x=mdCurrent();if(!x||x.s.stage!=='plan'||x.s.negotiated||!mdCanSpend(x.f,.15)||!['fee','window','mg'].includes(type))return;const {s}=x,o=mdOffer(s),d=mdDistributor(s);if(d.id==='SELF'||d.scope==='stream'||type==='mg'&&s.contractType==='service')return;s.negotiated=true;mdCharge(s,'negotiation',.15,2);let p=mdCl(.35+(d.stats[7]-65)/100+(o.score-75)/100,.2,.8),yes=mdHash(s.seed,'negotiate:'+o.id+':'+type)<p;if(yes){if(type==='fee')o.fee=Math.max(.12,mdRound(o.fee-.02));if(type==='window')o.window=Math.min(120,o.window+15);if(type==='mg')o.mg=Math.min(d.mg,mdRound(o.mg*1.15))}mdNotice(s,yes?'협상 성공 · 변경된 조건 확정':'협상 불발 · 원래 제안 유지')}
function mdCharge(s,id,cost,days){if(s.ledger.some(x=>x.id===id))return false;s.ledger.push({id,cost:mdRound(cost),days});s.days+=days;return true}
function mdCampaignCost(s){return mdRound(s.campaigns.reduce((n,x)=>n+(x.cost??MD_C.get(x.id).cost),0)+(s.paExtra||0))}
function mdTotal(f){const s=mdState(f);return mdRound(mdCampaignCost(s)+s.ledger.reduce((n,x)=>n+x.cost,0))}
function mdCanSpend(f,v){return mdTotal(f)+v<=mdState(f).budget+.00001}
function mdCampaignOK(f,c){let s=mdState(f);if(!c||c.from>s.year||s.campaigns.some(x=>x.id===c.id))return false;if(c.id==='test'?s.campaigns.some(x=>x.id==='test'):s.campaigns.filter(x=>x.id!=='test').length>=6)return false;if(c.id==='imax'&&(s.plan!=='event'&&!['wide','hybrid'].includes(s.plan)||mdTargetFit(f,6)<1))return false;if(c.id==='festi'&&!s.festival?.selected&&!s.festival?.market)return false;if(c.id==='local'&&(s.plan==='stream'||!mdOffer(s)?.regions.length))return false;return mdCanSpend(f,c.cost)}
function mdToggleCampaign(id){let x=mdCurrent();if(!x||x.s.stage!=='plan')return;let {f,s}=x,c=MD_C.get(id),i=s.campaigns.findIndex(z=>z.id===id);if(!c)return;if(i>=0){s.campaigns.splice(i,1)}else if(mdCampaignOK(f,c)){s.campaigns.push({id,cost:c.cost,target:c.target,region:c.id==='local'?mdOffer(s).regions[0]:null})}else return mdNotice(s,'캠페인 조건 또는 홍보 예산을 확인하세요.');update()}
function mdPreset(goal){const x=mdCurrent();if(!x||x.s.stage!=='plan'||![0,1,2].includes(goal))return;let {f,s}=x;s.goal=goal;s.campaigns=[];const ids=goal===0?['press','community','trailer','poster','test','festi']:goal===1?['teaser','trailer','poster','digital','tv','community','test']:['trailer','tour','tv','poster','imax','digital','test'];for(const id of ids){const c=MD_C.get(id);if(mdCampaignOK(f,c))s.campaigns.push({id,cost:c.cost,target:c.target,region:id==='local'?mdOffer(s).regions[0]:null})}update()}
function mdCampaignTarget(c){return {광범위:-1,예술:2,스타:1,대중:0,컬트:3,현지:7,청년:4,스펙터클:6}[c.target]??0}
function mdExposure(f,d){let s=mdState(f),e=0,mismatch=0,counts={};for(const x of s.campaigns){const c=MD_C.get(x.id);if(!c||x.id==='test')continue;const t=mdCampaignTarget(c),m=t===-1?(.7*mdTargetFit(f,s.target)+.3*mdTargetFit(f,s.secondary)):mdTargetFit(f,t)*(t===s.target||t===s.secondary?1:.85);if(m<.85)mismatch++;
 const count=counts[t]=(counts[t]||0)+1,dup=count===1?1:count===2?.85:.65,era=['digital','viral'].includes(c.id)&&s.year<2010?.65:1;let v=x.cost*m*mdCl(c.reach/(1.4*Math.max(.01,c.cost)),.65,1.35)*era*(.65+.35*d.stats[2]/100)*dup;
 if(s.festival?.selected&&c.target==='예술')v*=1.10;if(s.adjust.adFactor!=null)v*=s.adjust.adFactor;if(c.id==='tour')v*=s.adjust.tourFactor??1;e+=v}
 e+=s.paExtra*.6;let loss=mdCl(.04*mismatch+(s.adjust.mismatch||0)-(s.campaigns.some(x=>x.id==='test')?.025:0),0,.12);
 return {effective:mdRound(e),awareness:1+.22*(1-Math.exp(-e/12)),loss}}
function mdPlanCost(f){const s=mdState(f),o=mdOffer(s),d=mdDistributor(s),c=mdCampaignCost(s);const pd=d.id==='SELF'||d.scope==='stream'?0:Math.min(o.pa,mdRound(c*s.split));return {c,pd,pp:mdRound(c-pd),other:mdRound(s.ledger.reduce((n,x)=>n+x.cost,0))}}
function mdCompetitors(f){if(bxState(f)?.rivals)return bxMarketRivals(f);let s=mdState(f),seed=s.seed;return [...MD_DATA.competitors].map((v,i)=>({v,i,order:mdHash(seed,'comp:'+s.year+':'+s.month+':'+i)})).sort((a,b)=>a.order-b.order).slice(0,3).map((x,i)=>({id:x.i,title:x.v[0],genre:x.v[1],scale:x.v[2],target:x.v[3],region:Math.floor(mdHash(seed,'comparea'+s.year+x.i)*6),week:1+Math.floor(mdHash(seed,'week'+s.year+s.month+x.i)*4),expect:+x.v[2].split('/')[1]}))}
function mdCompetitionByRegion(f){if(bxState(f))return Array(6).fill(1);let s=mdState(f),cs=mdCompetitors(f);return MD_REG.map((_,r)=>1-Math.min(.20,cs.filter(c=>c.region===r).reduce((v,c)=>{let target=[s.target,s.secondary].map(i=>MD_TARGETS[i].split('·')[0]);let t=target.some(x=>c.target.includes(x))?1:.5,g=c.genre.includes(f.genre)?1:f.subGenre&&c.genre.includes(f.subGenre)?.5:0,near=Math.abs(s.week-c.week),n=near===0?1:near===1?.5:near===2?.25:0;return v+.06*t*g*c.expect/100*n},0)))}
function mdCompetition(f,access=null){if(bxState(f))return 1;let s=mdState(f),reg=mdCompetitionByRegion(f);if(!access){const o=mdOffer(s);access=MD_REG.map((_,i)=>o?.regions.includes(i)||s.regionDeals[i]?1:0)}let t=access.reduce((v,n,i)=>v+n*MD_W[i],0);return t?access.reduce((v,n,i)=>v+n*MD_W[i]*reg[i],0)/t:1}

function mdSeason(f){const s=mdState(f),n=s.month,g=f.genre;return n>=5&&n<=8?['액션','SF','판타지','어드벤처'].includes(g)?1.08:.95:n===9||n===10?['드라마','공포','스릴러','미스터리'].includes(g)?1.08:1:n>=11?['판타지','코미디','뮤지컬','드라마'].includes(g)?1.08:.96:n<=2?['공포','드라마'].includes(g)?1.03:.98:1.04}
function mdFestApply(id){let x=mdCurrent();if(!x||x.s.stage!=='plan'||x.s.festival||!MD_FEST[id]||x.s.plan!=='festival')return;let {f,s}=x,fest=MD_FEST[id],o=mdOffer(s),d=mdDistributor(s);if(!mdCanSpend(f,fest[2]))return;const q=s.snapshot,match=q.crit>=80&&(['드라마','시대극·역사','전기','미스터리'].includes(f.genre)||q.identity.some(x=>/작가|배우|구조/.test(x)));let p=mdCl(.15+.012*(q.crit-70)+.08*(match?1:0)+.05*d.stats[4]/100,.05,.60),selected=mdHash(s.seed,'festival:'+id)<p;mdCharge(s,'festival',fest[2],selected?9:14);s.festival={id,name:fest[0],code:fest[3],selected,market:!selected,prob:p};if(selected){s.month=fest[1];s.week=3}else s.plan='platform';mdNotice(s,selected?'프리미어 선정 · 지역 판권 문의 가능':'선정 불발 · 비경쟁 마켓 및 플랫폼 개봉으로 전환')}
function mdRegionOffer(f,r){const s=mdState(f),o=mdOffer(s);if(!o||o.regions.includes(r)||s.plan==='stream')return null;let list=MD_DATA.distributors.filter(d=>(bxState(f)||d.from<=s.year&&s.year<=d.to)&&d.scope!=='stream'&&d.id!==s.selected&&MD_SCOPE[d.scope].includes(r)).map(d=>bxState(f)?d:mdProfile(d,s.year)).sort((a,b)=>b.access[r]-a.access[r]||a.id.localeCompare(b.id));let d=list.find(d=>mdFit(f,d)>=.55)||list[0];if(!d)d={...MD_SELF,access:Array(6).fill(45)};let q=mdBase(s.snapshot)*MD_W[r]*(.25+.75*d.access[r]/100)*MD_RENT[r];return {id:d.id,name:mdName(d,s.year),region:r,fee:d.id==='SELF'?0:d.fee,access:d.access[r],fixed:mdRound(q*(.55+.2*mdHash(s.seed,'fixed:'+r))),pa:0}}
function mdRegion(r,kind){let x=mdCurrent();if(!x||x.s.stage!=='plan'||!Number.isInteger(r)||r<0||r>5||!['fixed','variable','none'].includes(kind))return;let s=x.s,o=mdRegionOffer(x.f,r);if(!o)return;if(kind==='none')delete s.regionDeals[r];else s.regionDeals[r]={...o,kind};update()}
function mdFollow(r,ch,mode,provider=null){let x=mdCurrent();if(!x||x.s.stage!=='plan'||!Number.isInteger(r)||r<0||r>5||!['home','svod','tv'].includes(ch)||!['none','fixed'].includes(mode))return;let {f,s}=x,o=mdOffer(s);if(ch==='svod'&&s.year<2015||s.plan==='stream'&&ch==='svod'||s.plan==='stream')return;const k=r+'|'+ch;if(mode==='none')delete s.followups[k];else{let d=ch==='svod'?(provider?MD_D.get(provider):MD_DATA.distributors.filter(x=>x.scope==='stream'&&x.from<=s.year&&s.year<=x.to).sort((a,b)=>mdFit(f,b)-mdFit(f,a))[0]):mdDistributor(s);if(!d||ch==='svod'&&(d.scope!=='stream'||d.from>s.year||d.to<s.year))return;let base=mdBase(s.snapshot)*MD_W[r],l=Math.min(d.mg||20,(10+.24*base)*(.8+.2*mdFit(f,d))),factor=ch==='svod'?.20+.25*mdHash(s.seed,k+d.id):ch==='home'?.10+.15*mdHash(s.seed,k):.08+.07*mdHash(s.seed,k);s.followups[k]={region:r,channel:ch,owner:ch==='svod'?d.id:'license',amount:mdRound(l*factor*clDealFactor(f)),day:Math.max(o.window,ch==='svod'?60:30),end:365,kind:'fixed'}}update()}
function mdEventConditions(f){const s=mdState(f),d=mdDistributor(s),ex=mdExposure(f,d),o=mdOffer(s),target=MD_TARGETS[s.target];return [ex.loss>=.04,mdCompetitors(f).filter(c=>c.target.includes(target.split('·')[0])||c.genre.includes(f.genre)).length>=2,s.plan==='event'&&d.stats[0]<90,(mdFit(f,d)>=.8||s.festival?.selected)&&!o.regions.includes(1),o.regions.length+Object.keys(s.regionDeals).length>=3,s.campaigns.some(x=>x.id==='tour')&&(styleState(f)?.fatigue?.some(x=>x>=35)||mdHash(s.seed,'touravailability')<.25),s.year>=2015&&s.plan!=='stream'&&Object.keys(s.followups).every(k=>!k.endsWith('|svod')),mdTargetFit(f,2)>=1.1&&s.snapshot.crit>=82&&['platform','festival','limited'].includes(s.plan),mdCampaignCost(s)>16,d.stats[6]<75]}
function mdEventCheck(f,stage){const s=mdState(f);if(s.pending!=null||s.checkedEvents.includes(stage)||s.incidentLog.length>=2)return false;s.checkedEvents.push(stage);const valid=mdEventConditions(f);let i=valid.findIndex((yes,i)=>yes&&!s.incidentLog.some(e=>e.id===i)&&mdHash(s.seed,'event:'+stage+':'+i)<MD_EVENTP[i]);if(i>=0){s.pending=i;return true}return false}
function mdEventChoice(i){let x=mdCurrent();if(!x||x.s.stage!=='plan'||x.s.pending==null||![0,1].includes(i))return;const {f,s}=x,e=s.pending,o=mdOffer(s),d=mdDistributor(s);let charge=[.7,.75,1.5,.8,.9,.4,0,1.2,mdRound(mdCampaignCost(s)*.10),.3][e],days=[4,7,3,5,3,2,0,0,0,2][e];if(i===0&&(!mdCanSpend(f,charge)||e===1&&(s.paidChanges>=1||s.festival?.selected)))return mdNotice(s,'예산 또는 일정 변경 횟수 한도 · 유지 선택 가능');if(i===0){mdCharge(s,'event:'+e,charge,days);switch(e){case 0:s.adjust.mismatch=(s.adjust.mismatch||0)-.04;break;case 1:s.month=s.month===12?1:s.month+1;s.paidChanges++;break;case 2:s.adjust.capacity=1;break;case 3:if(!o.regions.includes(1)){let r=mdRegionOffer(f,1);s.regionDeals[1]={...r,kind:'variable'}}break;case 4:s.adjust.delay=0;break;case 5:s.adjust.tourFactor=.8;break;case 6:{const r=o.regions[0],k=r+'|svod';if(!s.followups[k]){mdFollow(r,'svod','fixed');if(s.followups[k]){s.followups[k].amount=mdRound(s.followups[k].amount*1.15);s.followups[k].end=s.followups[k].day+365}}break}case 7:s.adjust.expand=true;break;case 8:s.adjust.adFactor=1;break;case 9:s.adjust.settle=-1;break}}else{switch(e){case 2:s.adjust.capacity=.85;break;case 4:s.adjust.delay=14;break;case 5:{let t=s.campaigns.find(x=>x.id==='tour');if(t)t.cost=mdRound(t.cost*.5);s.adjust.tourFactor=0;break}case 8:s.adjust.adFactor=.9;break;case 9:s.adjust.settle=1;break}}
 s.incidentLog.push({id:e,choice:i,cost:i===0?charge:0,days:i===0?days:0});s.pending=null;update()}
function mdRightsOverlap(a,b){return a.region===b.region&&a.channel===b.channel&&Math.max(a.start,b.start)<Math.min(a.end,b.end)}
function mdAddRight(list,r){if(!Number.isInteger(r.region)||r.region<0||r.region>5||!['theater','home','svod','tv'].includes(r.channel)||!(r.end>r.start)||list.some(a=>mdRightsOverlap(a,r)))return false;
 if(r.channel==='theater'&&list.some(a=>a.region===r.region&&a.channel==='svod'&&a.start===0))return false;
 if(r.channel==='svod'&&list.some(a=>a.region===r.region&&a.channel==='theater'&&r.start<(a.holdback||0)))return false;
 if(r.channel==='home'&&list.some(a=>a.region===r.region&&a.channel==='theater'&&r.start<(a.holdback||0)))return false;
 list.push(r);return true}
function mdBuildLedger(f){const s=mdState(f),o=mdOffer(s);if(!o)return null;const d=mdDistributor(s),list=[],cost=mdPlanCost(f);if(s.plan==='stream'){for(const r of o.regions)if(!mdAddRight(list,{region:r,channel:'svod',start:0,end:365,holdback:0,owner:d.id,kind:'direct',contract:'primary',amount:r===o.regions[0]?o.license:0}))return null}
 else{for(const r of o.regions)if(!mdAddRight(list,{region:r,channel:'theater',start:0,end:s.plan==='hybrid'&&s.followups[r+'|svod']?Math.max(45,s.followups[r+'|svod'].day):365,holdback:Math.max(30,o.window),owner:d.id,kind:'variable',contract:'primary',fee:o.fee,access:d.access[r]}))return null;
 for(const z of Object.values(s.regionDeals)){if(o.regions.includes(z.region))return null;if(!mdAddRight(list,{region:z.region,channel:'theater',start:0,end:365,holdback:90,owner:z.id,kind:z.kind,contract:'region:'+z.region,fee:z.fee,access:z.access,amount:z.kind==='fixed'?z.fixed:0}))return null}
 for(const z of Object.values(s.followups)){const r=list.find(v=>v.region===z.region&&v.channel==='theater');let start=Math.max(z.day,r?.holdback||0);if(start>=z.end||!mdAddRight(list,{region:z.region,channel:z.channel,start,end:z.end,owner:z.owner||'license',kind:'fixed',contract:'follow:'+z.region+':'+z.channel,amount:z.amount}))return null}}
 return list}
function mdDemand(f,ledger,rand=1,q=null){const s=mdState(f),o=mdOffer(s),d=mdDistributor(s);q=q||s.snapshot;const cost=mdPlanCost(f),ex=mdExposure(f,d),plan=MD_DATA.releasePlans[s.plan],bw=mdBase(q),access=Array(6).fill(0);for(const l of ledger)if(l.channel==='theater')access[l.region]=.25+.75*l.access/100;
 let t=access.reduce((v,n,i)=>v+n*MD_W[i],0);if(s.plan==='stream'||t===0)return {gross:0,region:Array(6).fill(0),base:bw,ex,access,season:mdSeason(f),competition:mdCompetition(f)};
 let fit=mdFit(f,d),g=Math.min(1.18*bw,bw*rand*t*ex.awareness*(.8+.2*fit)*mdSeason(f)*mdCompetition(f,access)*plan.factor*(1-ex.loss)),h=q.hype,b=q.stats[1],a=q.aud;
 if(['platform','festival'].includes(s.plan)&&h>=83&&b>=80)g*=.79;if(['platform','festival'].includes(s.plan)&&a<74)g*=.77;if(s.plan==='wide'&&a<72)g*=.88;if(s.plan==='wide'&&h<68)g*=.78;if(s.plan==='limited'&&bw>280)g*=.83;g*=s.snapshot.era;
 let competition=mdCompetition(f,access),by=mdCompetitionByRegion(f);return {gross:g,region:access.map((v,i)=>g*v*MD_W[i]*by[i]/(t*competition)),base:bw,ex,access,season:mdSeason(f),competition}}
function mdMonthly(f,demand,ledger){const s=mdState(f),p=MD_DATA.releasePlans[s.plan],sum=p.curve.reduce((a,b)=>a+b,0)||1,d=mdDistributor(s),out=Array.from({length:12},()=>Array(6).fill(0));
 for(let r=0;r<6;r++){let right=ledger.find(x=>x.region===r&&x.channel==='theater');if(!right)continue;let w=p.curve.map(x=>x/sum),maxFirst=mdCl(right.access/100,.25,1)*(s.adjust.capacity??1);if(s.adjust.expand){let move=w[0]*.10;w[0]-=move;w[1]+=move}let excess=w[0]*(1-maxFirst);w[0]-=excess;for(let i=1;i<=3;i++)w[i]+=excess*.1;
 if(s.adjust.delay&&r!==mdOffer(s).regions[0]){let move=w[0]*.45;w[0]-=move;w[1]+=move}
 for(let i=0;i<12;i++){if(i*30>=right.end)w[i]=0;else if((i+1)*30>right.end)w[i]*=(right.end-i*30)/30;out[i][r]=mdRound(demand.region[r]*w[i])}}
 return out}
function mdSettlement(f,grossByRegion,ledger){const s=mdState(f),o=mdOffer(s),cost=mdPlanCost(f),era=s.snapshot.era,receipts=[],rights=ledger.filter(x=>x.channel!=='theater'||x.kind==='fixed').reduce((n,x)=>n+(x.amount||0)*era,0);let mainRent=0,fee=0,other=0;
 for(const l of ledger){if(l.channel!=='theater')continue;let gross=grossByRegion[l.region]||0,rent=gross*MD_RENT[l.region],deduct=rent*l.fee,net=rent-deduct;if(l.kind==='fixed'){receipts.push({region:l.region,gross,rent,fee:deduct,payout:0,fixed:(l.amount||0)*era});continue}
 if(l.contract==='primary'){mainRent+=rent;fee+=deduct}else other+=net;receipts.push({region:l.region,gross,rent,fee:deduct,payout:l.contract==='primary'?null:net})}
 const mg=(s.plan==='stream'?0:o.mg)*era,pd=cost.pd*era,pay=mg+Math.max(0,mainRent-fee-pd-mg)+other,producerCost=(cost.pp+cost.other)*era+(s.productionFinal??s.snapshot.cost),delay=mdCl((mdDistributor(s).stats[6]>=85?1:mdDistributor(s).stats[6]>=75?2:3)+(s.adjust.settle||0),1,4);
 return {gross:mdRound(grossByRegion.reduce((a,b)=>a+b,0)),rights:mdRound(rights),receipts,mainRent:mdRound(mainRent),fee:mdRound(fee),pd:mdRound(pd),mg:mdRound(mg),other:mdRound(other),theater:mdRound(pay),producerCost:mdRound(producerCost),profit:mdRound(pay+rights-producerCost),delay,balanceDue:mdRound(Math.max(0,pay-mg)*delay/12)}}
function mdReady(f){let s=mdState(f),o=mdOffer(s);if(!o||!o.plans.includes(s.plan)&&!(s.plan==='platform'&&s.festival&&!s.festival.selected)||s.pending!=null)return '개봉 방식을 확인하세요.';if(mdTotal(f)>s.budget+.001||s.selected==='SELF'&&mdTotal(f)>8)return '예산 한도 초과';if(mdCampaignCost(s)<MD_MIN[s.plan]-.001)return '선택 개봉 방식의 최소 P&A를 충족하세요.';if(s.plan==='festival'&&!s.festival?.selected)return '영화제 선정 또는 플랫폼 전환이 필요합니다.';if(s.plan==='hybrid'&&!Object.values(s.followups).some(z=>z.channel==='svod'&&o.regions.includes(z.region)))return '단기 스트리밍 지역·계약을 선택하세요.';if(!mdBuildLedger(f))return '권리 중복 또는 창구 충돌';return ''}
function mdLock(){let x=mdCurrent();if(!x||x.s.stage!=='plan')return;const {f,s}=x,err=mdReady(f);if(err)return mdNotice(s,err);if(mdEventCheck(f,'campaign')){update();return}if(mdEventCheck(f,'release')){update();return}
 const led=mdBuildLedger(f);if(!led)return;const before=JSON.stringify(f.stats);f.marketing=s.goal;styleFinishStage(f,'market',s.goal);const vals=applyDirectorTraitStage(f,'market',s.goal,[s.snapshot.crit,s.snapshot.aud,s.snapshot.hype]);[f.crit,f.audience,f.hype]=vals;s.finalRating={...s.snapshot,crit:f.crit,aud:f.audience,hype:f.hype};s.productionFinal=mdRound(f.spent+d7BaseCost(f)+(f.productionCost||0));
 const demand=mdDemand(f,led,.8+.35*mdHash(s.seed,'market-demand'),s.finalRating);const releaseDate=new Date(Date.UTC(s.year,s.month-1,1+(s.week-1)*7));const calendar=s.campaigns.map(x=>({id:x.id,start:new Date(releaseDate.getTime()-Math.max(MD_C.get(x.id).days, x.id==='teaser'?56:x.id==='trailer'?28:7)*86400000).toISOString().slice(0,10),days:MD_C.get(x.id).days}));s.releasePlan={year:s.year,month:s.month,week:s.week,releaseDate:releaseDate.toISOString().slice(0,10),calendar,strategy:s.plan,regions:led.filter(x=>x.channel==='theater').map(x=>x.region),window:mdOffer(s).window,competition:mdCompetitors(f),curve:MD_DATA.releasePlans[s.plan].curve.slice(),demand,monthly:mdMonthly(f,demand,led),seed:s.seed,remainingDemand:demand.gross};
 s.rightsLedger=led;s.locked=true;s.stage='release';s.cost=mdPlanCost(f);f.marketingCost=mdRound((s.cost.pp+s.cost.other)*s.snapshot.era);f.cost=mdRound(s.productionFinal+f.marketingCost);f.pattern=MD_DATA.releasePlans[s.plan].name;f.contract=null;f.contractRevenue=0;s.grossByRegion=Array(6).fill(0);s.awardEligibility={festival:s.festival?.selected?s.festival.code:null,oscar:s.plan!=='stream'&&led.some(x=>x.region===0&&x.channel==='theater'&&x.end>=7),theater:s.plan!=='stream'};s.advance=mdRound((s.plan==='stream'?mdOffer(s).license:mdOffer(s).mg)*s.snapshot.era);if(bxState(f))bxLock(f);s.releasePlan.awardEligibility=s.awardEligibility;s.releasePlan.rightsLedger=led;f.phase='release';if(JSON.stringify(f.stats)!==before)throw Error('Marketing V2 must not change final scores');update()}
function mdLaterOffer(f){const s=mdState(f);if(s.plan==='stream'||s.laterDone||f.months.length<4)return null;for(const ch of (s.year>=2015?['svod','tv','home']:['tv','home']))for(let r=0;r<6;r++){if(s.rightsLedger.some(x=>x.region===r&&x.channel===ch))continue;const t=s.rightsLedger.find(x=>x.region===r&&x.channel==='theater'),start=Math.max(120,t?.holdback||0),value=mdRound(mdBase(s.finalRating)*MD_W[r]*(ch==='svod'?.14:ch==='tv'?.06:.08)*(.75+.5*mdHash(s.seed,'later'+r+ch)));return {region:r,channel:ch,start,end:365,owner:'license',kind:'fixed',contract:'later',amount:value}}return null}
function mdLaterChoice(i){let f=F(),s=mdState(f);if(!s?.locked||f.phase!=='release'||![0,1].includes(i)||!s.laterOffer)return;if(i===0&&!mdAddRight(s.rightsLedger,s.laterOffer))return;s.laterDone=true;s.laterOffer=null;update()}
function mdMonth(f){if(bxState(f)?.stage==='release'&&!bxState(f).committing)return bxAdvance(f);const s=mdState(f);if(!s?.locked||f.phase!=='release'||f.months.length>=12||s.laterOffer)return;let i=f.months.length,row=s.releasePlan.monthly[i],text=i===0?'첫 관객 평가 '+f.audience+'% · '+f.pattern:'배급 일정 및 지역별 실적 정산';const awardIndex=bxState(f)?(i===2?6:i===4?9:-1):i;if(!awState(f)&&(awardIndex===6||awardIndex===9)){let eligible=awardIndex===6?!!s.awardEligibility.festival:s.awardEligibility.oscar;if(eligible){const name=awardIndex===6?s.festival.name:'아카데미',st=d7State(f),same=awardIndex!==6||st?.festival===s.awardEligibility.festival;let chance=clamp((f.crit-65)*2,0,72);if(same)chance=d7AwardChance(f,chance,awardIndex);if(mdHash(s.seed,'award'+i)*100<chance){let top=svAwardCandidate(f);if(top)f.awards.push(name+' · '+(top.slot<2?'주연상':'조연상')+' · '+top.name);if(f.crit>90&&mdHash(s.seed,'picture'+i)<.55)f.awards.push(name+' · 작품상');text='수상 소식 · 다음 달 일부 수요가 이달로 이동';if(bxState(f))bxAwardPulse(f);else if(i<11)for(let r=0;r<6;r++){let move=mdRound(Math.min(row[r]*.2,s.releasePlan.monthly[i+1][r]));row[r]=mdRound(row[r]+move);s.releasePlan.monthly[i+1][r]=mdRound(s.releasePlan.monthly[i+1][r]-move)}}else text='시상식 결과 · 미수상'}else text='해당 경쟁부문 출품/극장 자격 없음'}
 for(let r=0;r<6;r++)s.grossByRegion[r]=mdRound(s.grossByRegion[r]+row[r]);let gross=mdRound(row.reduce((a,b)=>a+b,0));f.months.push({gross,text,regions:row.slice()});if(f.months.length===4&&!s.laterDone){s.laterOffer=mdLaterOffer(f);if(!s.laterOffer)s.laterDone=true}s.releasePlan.remainingDemand=Math.max(0,mdRound(s.releasePlan.demand.gross-f.months.reduce((a,b)=>a+b.gross,0)));if(f.months.length===12)mdFinish(f);update()}
function mdFinish(f){const s=mdState(f);if(!s?.locked||f.phase==='done'||f.months.length!==12||awPending(f))return;
 let r=mdSettlement(f,s.grossByRegion,s.rightsLedger);s.settlement=r;s.stage='done';if(bxState(f))bxFinalize(f,r);const score=f.stats.reduce((a,b)=>a+b,0),top=[...f.performance].sort((a,b)=>b.score-a.score)[0];let label=score>=445?'MASTERPIECE':r.gross>(bxState(f)?700:eraMoney(700,f))?'BOX OFFICE MONSTER':f.awards.length>=3?'AWARD SWEEPER':r.profit<0&&f.crit>=85?'BEAUTIFUL FAILURE':['platform','festival'].includes(s.plan)&&r.profit>0&&f.audience>=80?'SLEEPER HIT':score>=390?'DISTINGUISHED FILM':'STUDIO RELEASE';
 f.cost=r.producerCost;f.contractRevenue=r.rights;f.contracts=s.rightsLedger.filter(z=>z.channel!=='theater'||z.kind==='fixed').map(z=>({name:MD_REG[z.region]+' · '+z.channel,revenue:mdRound((z.amount||0)*s.snapshot.era)}));f.result={gross:r.gross,profit:r.profit,score,rights:r.rights,label,top};f.phase='done';S.history.unshift(JSON.parse(JSON.stringify(f)))}
const mdBtn=(label,call,disabled=false,cls='')=>'<button type="button" class="full '+cls+'" style="white-space:normal;overflow-wrap:anywhere;max-width:100%" '+(disabled?'disabled ':'')+'onclick="'+esc(call)+'">'+esc(label)+'</button>';
const mdSelect=(label,key,opts,val)=>'<label style="display:block;margin:8px 0">'+esc(label)+'<select data-md-field="'+key+'" onchange="mdSet(\''+key+'\','+(key==='plan'?'this.value':'+this.value')+')" style="width:100%">'+opts.map(([v,n])=>'<option value="'+esc(v)+'" '+(String(v)===String(val)?'selected':'')+'>'+esc(n)+'</option>').join('')+'</select></label>';
function mdMoney(f,v){return money(mdRound(v*mdState(f).snapshot.era))}
function mdMarketHTML(f){const s=mdState(f);if(!s?.snapshot)return '<section class="card"><h3>배급 브리핑을 준비하는 중입니다.</h3></section>';const q=s.snapshot;
 let h='<section class="card" data-marketing-v2><h2>마케팅 및 배급 V2</h2><p class="muted">완성된 영화의 점수는 잠겨 있습니다. 계약·개봉·관객 도달만 바뀝니다.</p><div class="grid"><div class="card"><small>평론 예상</small><b class="big">'+q.crit+'%</b></div><div class="card"><small>관객 예상</small><b class="big">'+q.aud+'%</b></div></div><p>완성 점수 '+q.stats.join(' / ')+' · '+q.runtime+'분 · '+esc(q.identity.join(' · ')||genreLabel(f))+'</p><p>제작 누적비 '+money(q.cost)+' · '+(bxState(f)?'시대 통합 시장':'개봉 시장 '+s.year+'년')+'</p>';
 if(s.notice)h+='<p class="gold" role="status">'+esc(s.notice)+'</p>';
 if(s.stage==='brief'){if(bxState(f))h+='<div class="card"><h3>인근 개봉 경쟁작</h3>'+bxMarketRivals(f).map(x=>'<p>'+esc(x.title+' · '+x.genre+' · '+x.releaseMonth+'월 '+x.week+'주 · 기대 '+x.hype)+'</p>').join('')+'<small>개봉 일정을 조정해 경쟁을 피할 수 있습니다.</small></div>';h+=(bxState(f)?'<p>시대 통합 시장 · 모든 시대의 배급사와 홍보 창구</p>':mdSelect('개봉 시장 연도 (배우 연도 룰렛과 별개)','year',Array.from({length:37},(_,i)=>[1990+i,1990+i+'년']),s.year))+mdSelect('개봉 월','month',Array.from({length:12},(_,i)=>[i+1,(i+1)+'월']),s.month)+mdSelect('개봉 주','week',Array.from({length:4},(_,i)=>[i+1,(i+1)+'주']),s.week)+mdSelect('주 관객','target',MD_TARGETS.map((v,i)=>[i,v]),s.target)+mdSelect('보조 관객','secondary',MD_TARGETS.map((v,i)=>[i,v]),s.secondary)+mdSelect('홍보 예산 한도','budget',[8,16,30,45].map(v=>[v,mdMoney(f,v)]),s.budget)+mdBtn('배급사 입찰 요청','mdBid()',false,'primary')+(bxState(f)?'<small>배우 카드 연도와 개봉 시즌은 별개입니다.</small>':'<small>시대별 실제 활동 범위로 업체 및 디지털 캠페인을 제한합니다.</small>')+'</section>';return h}
 if(s.stage==='offers'){h+=mdSelect('개봉 월 · ±4주 무료 조정 1회','month',Array.from({length:12},(_,i)=>[i+1,(i+1)+'월']),s.month);h+='<h3>배급사 제안</h3><p>계열사의 동일 권리 중복 입찰 제한 · 거절 여부 고정</p>';for(const o of s.offers){const d=bxState(f)?(MD_D.get(o.id)||MD_SELF):mdProfile(MD_D.get(o.id)||MD_SELF,s.year),tier=mdTier(d);h+='<div class="card" data-md-offer="'+esc(o.id)+'"><div class="row"><b>'+esc(mdName(d,s.year))+'</b><small>'+tier[0]+' · '+tier[1]+'</small></div><p>'+esc(d.special)+'</p><small>적합 '+Math.round(mdFit(f,d)*100)+' · '+esc(o.regions.map(r=>MD_REG[r]).join(' · '))+'</small><p>'+(d.scope==='stream'?'확정 라이선스 '+mdMoney(f,o.license):'수수료 '+Math.round(o.fee*100)+'% · MG '+mdMoney(f,o.mg)+' · P&amp;A 회수 상한 '+mdMoney(f,o.pa)+' · '+o.window+'일 창구')+'</p><details><summary>능력치 · 장르 적성 · 지역망</summary>'+MD_DATA.axes.map((v,i)=>'<div class="row"><span>'+esc(v)+'</span><b>'+d.stats[i]+'</b></div>').join('')+'<p>'+esc(MD_DATA.genreNames.map((v,i)=>v+' '+d.genres[i]).join(' · '))+'</p><p>'+esc(MD_REG.map((v,i)=>v+' '+d.access[i]).join(' · '))+'</p><p>'+esc(d.films)+'</p></details>'+mdBtn('이 제안으로 계약 준비','mdChoose('+JSON.stringify(o.id)+')',false,'primary')+'</div>'}
 h+=mdBtn('추가 문의 1회 · '+mdMoney(f,.25)+' · 3일','mdRequery()',s.requery||!mdCanSpend(f,.25))+'</section>';return h}
 if(s.stage!=='plan')return h+'</section>';
 const o=mdOffer(s),d=mdDistributor(s),c=mdPlanCost(f),ex=mdExposure(f,d),err=mdReady(f),ledger=mdBuildLedger(f);
 h+='<div class="card"><h3>'+esc(mdName(d,s.year))+'</h3><p>'+(d.scope==='stream'?'확정 라이선스 '+mdMoney(f,o.license):'수수료 '+Math.round(o.fee*100)+'% · MG '+mdMoney(f,o.mg)+' · 창구 '+o.window+'일')+'</p>';if(d.id!=='SELF'&&d.scope!=='stream')h+='<p>계약 방식: '+(s.contractType==='mg'?'MG+회수형':'서비스 배급형')+'</p>'+mdBtn('서비스 배급 · MG 없음','mdContractType("service")',s.negotiated||s.contractType==='service')+mdBtn('MG+회수형','mdContractType("mg")',s.negotiated||!o.quotedMG||s.contractType==='mg')+'<details><summary>조건 협상 (1회)</summary>'+[['fee','수수료 -2%p'],['window','창구 +15일'],['mg','MG +15%']].map(([k,v])=>mdBtn(v+' · '+mdMoney(f,.15)+' / 2일','mdNegotiate('+JSON.stringify(k)+')',s.negotiated)).join('')+'</details>';
 h+=mdSelect('개봉 전략','plan',o.plans.map(k=>[k,MD_DATA.releasePlans[k].name]),s.plan)+'<small>'+esc(MD_DATA.releasePlans[s.plan].note)+'</small>'+mdSelect('홍보 예산 한도','budget',(s.selected==='SELF'?[8]:[8,16,30,45]).map(v=>[v,mdMoney(f,v)]),s.budget)+mdSelect('배급사 P&A 분담 (회수 대상)','split',[[0,'제작사 전액'],[.5,'50% 분담'],[1,'배급사 최대 부담']],s.split)+'<small>제작사 부담 '+mdMoney(f,c.pp)+' · 배급사 회수 '+mdMoney(f,c.pd)+' · 기타 직접비 '+mdMoney(f,c.other)+'</small></div>';
 if(s.plan==='festival'&&!s.festival)h+='<div class="card"><h3>영화제 최초 공개</h3>'+MD_FEST.map((z,i)=>mdBtn(z[0]+' · '+z[1]+'월 · '+mdMoney(f,z[2]),'mdFestApply('+i+')',!mdCanSpend(f,z[2]))).join('')+'</div>';
 if(s.festival)h+='<p class="gold">'+esc(s.festival.name+' · '+(s.festival.selected?'선정':'불발 / 마켓 전환'))+'</p>';
 h+='<div class="card"><h3>관객과 캠페인</h3>'+mdSelect('주 관객','target',MD_TARGETS.map((v,i)=>[i,v]),s.target)+mdSelect('보조 관객','secondary',MD_TARGETS.map((v,i)=>[i,v]),s.secondary)+'<p>선택 캠페인 '+s.campaigns.length+' · 총 예산 '+mdMoney(f,mdTotal(f))+' / '+mdMoney(f,s.budget)+'</p>'+['작품성 중심','균형 홍보','스타·스펙터클'].map((v,i)=>mdBtn(v+' 프리셋','mdPreset('+i+')',false,s.goal===i?'primary':'')).join('')+'<details open><summary>캠페인 직접 편성 (최대 6개 + A/B)</summary>';
 for(const z of MD_DATA.campaigns){const selected=s.campaigns.some(x=>x.id===z.id);h+='<div class="card"><b>'+esc(z.name)+'</b><p class="muted">'+esc(z.note)+' · '+z.days+'일 · '+mdMoney(f,z.cost)+'</p>'+mdBtn(selected?'✓ 선택됨 · 취소':'추가','mdToggleCampaign('+JSON.stringify(z.id)+')',!selected&&!mdCampaignOK(f,z),selected?'primary':'')+'</div>'}
 h+='</details><p>예상 도달 '+Math.round((ex.awareness-1)*100)+'% · 기대 불일치 '+Math.round(ex.loss*100)+'% · 준비 '+Math.max(0,...s.campaigns.map(x=>MD_C.get(x.id).days))+'일 + 계약 조율 '+s.days+'일</p></div>';
 if(s.plan!=='stream'){h+='<details class="card" data-md-rights '+(typeof document!=='undefined'&&document.querySelector('[data-md-rights]')?.open?'open':'')+'><summary>해외 지역 판권 및 후속 창구</summary><p>1차 계약 지역은 중복 판매할 수 없습니다.</p>';for(let r=0;r<6;r++){const rr=mdRegionOffer(f,r),current=s.regionDeals[r];h+='<div class="card"><h3>'+MD_REG[r]+'</h3>';if(rr){h+='<small>'+esc(rr.name)+' · 접근 '+rr.access+'</small><p>'+esc(current?.kind==='fixed'?'확정 판매':current?.kind==='variable'?'변동 정산':'미판매')+'</p>'+mdBtn('고정 판매 '+mdMoney(f,rr.fixed),'mdRegion('+r+',"fixed")',current?.kind==='fixed')+mdBtn('변동 계약 '+Math.round(rr.fee*100)+'%','mdRegion('+r+',"variable")',current?.kind==='variable')+mdBtn('권리 보존','mdRegion('+r+',"none")',!current)}else h+='<p>1차 극장 계약 포함</p>';for(const [ch,label] of [['home',s.year<2000?'홈비디오 / VHS':s.year<2005?'DVD / 홈비디오':'PVOD / 홈비디오'],['svod','SVOD'],['tv','TV']]){if(ch==='svod'&&s.year<2015)continue;let v=s.followups[r+'|'+ch];if(ch==='svod'&&!v){for(const pr of MD_DATA.distributors.filter(x=>x.scope==='stream'&&x.from<=s.year&&s.year<=x.to))h+=mdBtn(mdName(pr,s.year)+' · 후속 SVOD 계약','mdFollow('+r+',"svod","fixed",'+JSON.stringify(pr.id)+')')}else h+=mdBtn(label+(v?' '+mdMoney(f,v.amount)+' · 계약 해제':' · 후속 라이선스 견적 및 예약'),'mdFollow('+r+','+JSON.stringify(ch)+','+JSON.stringify(v?'none':'fixed')+')')}h+='</div>'}h+='</details>'}
 h+='<div class="card"><h3>개봉 캘린더</h3>'+mdSelect('개봉 월 (변경 시 '+mdMoney(f,.75)+')','month',Array.from({length:12},(_,i)=>[i+1,(i+1)+'월']),s.month)+'<p>'+(bxState(f)?'시즌 ':s.year+'년 ')+s.month+'월 '+s.week+'주 · 경쟁 압력 '+Math.round((bxState(f)?bxPreviewPressure(f):1-mdCompetition(f))*100)+'%</p>'+mdCompetitors(f).map(x=>'<p class="muted">'+esc(x.title+' · '+x.genre+' · '+MD_REG[x.region]+' · '+(x.releaseMonth?x.releaseMonth+'월 ':'')+x.week+'주 · 기대 '+x.expect)+'</p>').join('')+'</div>';
 if(s.pending!=null){const event=MD_DATA.events[s.pending];h+='<div class="card" data-md-event><h3>'+esc(event[0])+'</h3><p>'+esc(event[1])+'</p>'+mdBtn(event[2],'mdEventChoice(0)')+mdBtn(event[3],'mdEventChoice(1)')+'</div>'}
 if(ledger){let forecast=[.835,.975,1.115].map(v=>{let q=mdDemand(f,ledger,v),by=bxState(f)?bxForecast(f,q,ledger):mdMonthly(f,q,ledger).reduce((a,row)=>a.map((x,i)=>x+row[i]),Array(6).fill(0));return mdSettlement(f,by,ledger)});h+='<div class="card"><h3>계약 전 예상 정산</h3>'+forecast.map((v,i)=>'<div class="row"><small>'+['하위 10%','중앙값','상위 10%'][i]+'</small><b>'+money(v.gross)+' / '+money(v.profit)+'</b></div>').join('')+'<small>극장 매출 / 제작사 예상 순손익 · 감독 홍보 준비비 및 돌발 상황의 최종 확정 전 추정</small><p>보장 수익 '+mdMoney(f,s.plan==='stream'?o.license:o.mg)+' · 최소 P&amp;A '+mdMoney(f,MD_MIN[s.plan])+'</p></div>'}
 h+='<p class="muted">'+esc(err||'이 계약과 홍보안을 잠그면 개봉이 시작됩니다. 기존 작품 점수는 변경되지 않습니다.')+'</p>'+mdBtn('최종 계약 및 개봉 확정','mdLock()',!!err,'primary')+'</section>';return h
}
function mdReleaseHTML(f){if(bxState(f)?.stage==='release')return bxReleaseHTML(f);const s=mdState(f);if(!s?.locked)return '';const o=mdOffer(s),gross=mdRound(f.months.reduce((a,b)=>a+b.gross,0));let h='<section class="card" data-md-release><h2>개봉 · '+f.months.length+'/12개월</h2><p>'+esc(mdName(mdDistributor(s),s.year))+' · '+esc(f.pattern)+' · '+s.releasePlan.releaseDate+'</p><div class="grid"><div class="card"><small>평론가 긍정</small><div class="big">'+f.crit+'%</div></div><div class="card"><small>관객 긍정</small><div class="big">'+f.audience+'%</div></div></div><div class="card"><small>누적 세계 극장 흥행</small><div class="big">'+money(gross)+'</div><p>MG / 라이선스 확정 '+money(s.advance)+'</p>'+f.months.map((m,i)=>'<div class="row"><small>'+(i+1)+'개월 차</small><b>'+money(m.gross)+'</b></div><div class="bar"><span style="width:'+Math.round(m.gross/Math.max(1,...f.months.map(x=>x.gross))*100)+'%"></span></div><small>'+esc(m.text)+'</small>').join('')+'</div>';
 if(s.plan==='stream')h+='<p>스트리밍 독점 · 극장 일반 매출 0 · 가상 도달지수 '+Math.round(s.releasePlan.demand.ex.awareness*mdDistributor(s).stats[5]/1.22)+'</p>';
 h+='<details><summary>지역별 누적 흥행 · 판권 원장</summary>'+MD_REG.map((r,i)=>'<p>'+r+' · '+money(s.grossByRegion[i])+'</p>').join('')+s.rightsLedger.map(x=>'<p class="muted">'+esc(MD_REG[x.region]+' · '+x.channel+' · '+x.start+'~'+x.end+'일 · '+x.kind)+'</p>').join('')+'</details>'+(s.laterOffer?'<div class="card" data-md-later><h3>후속 판권 제안</h3><p>'+esc(MD_REG[s.laterOffer.region]+' · '+s.laterOffer.channel)+' · '+mdMoney(f,s.laterOffer.amount)+'</p>'+mdBtn('확정 계약','mdLaterChoice(0)')+mdBtn('권리 보존','mdLaterChoice(1)')+'</div>':'')+mdBtn('다음 달 진행','month()',!!s.laterOffer,'primary')+'</section>';return h}
function mdResultHTML(f){let s=mdState(f),r=s?.settlement;if(!r)return '';return '<section class="card" data-md-result><h3>마케팅·배급 최종 정산</h3><p>'+esc(mdName(mdDistributor(s),s.year))+' · '+esc(MD_DATA.releasePlans[s.plan].name)+' · '+(bxState(f)?'시대 통합 시장':s.year+'년')+'</p><p>세계 극장 총매출 '+money(r.gross)+'<br>극장 수취 '+money(r.theater)+' (MG '+money(r.mg)+' 포함)<br>1차 대여료 '+money(r.mainRent)+' · 배급 수수료 '+money(r.fee)+'<br>배급사 P&amp;A 회수 약정 '+money(r.pd)+'<br>후속/고정 라이선스 '+money(r.rights)+'<br>제작사 직접 비용 '+money(r.producerCost)+'<br>최종 순이익 <b>'+money(r.profit)+'</b></p><p>기말 미수금 추정 '+money(r.balanceDue)+' (최종 손익에 포함)<br>정산 지연 '+r.delay+'개월</p><details><summary>권역별 매출 및 계약</summary>'+r.receipts.map(x=>'<div class="row"><span>'+MD_REG[x.region]+'</span><b>'+money(x.gross)+'</b></div>').join('')+s.rightsLedger.map(x=>'<p>'+esc(MD_REG[x.region]+' · '+x.channel+' · '+x.owner+' · '+x.kind)+'</p>').join('')+'</details><details><summary>캠페인·이벤트 기록</summary>'+s.campaigns.map(x=>'<p>'+esc(MD_C.get(x.id).name)+' · '+mdMoney(f,x.cost)+'</p>').join('')+s.incidentLog.map(x=>'<p>'+esc(MD_DATA.events[x.id][0]+' · '+MD_DATA.events[x.id][x.choice+2])+'</p>').join('')+'</details></section>'}

/* BOX OFFICE V2 — era-independent fictional slate. All currency is M USD.
   Market demand is bounded by the existing V2 demand envelope, not a new score bonus. */
const BX_DNA=['스타 흡인력','감독 브랜드','대중 접근성','감정적 여운','오락성','독창성','시각적 스펙터클','비평적 매력','재관람 가치','팬덤 형성력','추천 의향','국제 접근성'];
const BX_STUDIOS=['대작 전문','작가주의','저예산 전문','시상식 전문','상업영화','실험영화','글로벌 전문','균형형'];
const BX_STYLE=[
 [[2,6,7,10,11],150,95,86],[[0,1,9,12,14],28,78,91],[[8,5,9],9,65,76],[[0,14,16,11],38,74,91],
 [[2,3,4,5,10],75,87,78],[[0,6,7,9,13],14,65,85],[[2,6,7,10,11],105,89,82],[[0,1,3,4,5,15,16],48,80,83]];
// Regional order is the established distribution ledger: NA, Europe, Korea, Japan, other Asia, other.
const BX_MARKETS=[[44000,12,145,16],[36000,10,125,15],[3400,10,140,16],[3700,11,130,15],[72000,5.5,110,16],[22000,6.5,120,15]];
const BX_GENRE=[
 [1,1.12,1.13,1.05,.95,.98],[1.1,1.04,1.1,.94,.98,.99],[1.12,.98,1.07,.99,1.15,1.16],[.98,1.03,1.10,1.12,1.02,1.05],[1.13,1.03,1.07,.96,.93,1.02],[1.06,1.08,1.17,1.02,1.05,1.01],[1.14,1.06,1.03,1.1,1.14,1.05],[1.06,1.06,.96,1.17,1.1,1.07],[1.12,.99,1.08,1.01,1.05,1.13],[.99,1.10,1.12,1.10,1.02,.98],[1.10,1.06,1.03,1.12,1.14,1.14],[.99,1.10,1.09,.9,.98,.98],[1.12,1.05,.87,.85,.89,.95],[1.08,1.10,.95,1.04,.95,1.01],[.98,1.13,1.13,.98,1.02,1.02],[1.12,1.02,.97,1.10,1.03,1.05],[1.04,1.13,1.06,.98,.94,1.00]];
const BX_PATTERN=['초대형 블록버스터','장기 흥행','입소문 대박','초반 집중 후 급락','시상식 역주행','저예산 초대박','평단 호평·상업 부진','대규모 흥행 실패','안정적 흥행','지역 편중 흥행','컬트 팬덤','한정 개봉'];
const BX_ACH=['시대를 대표하는 명작','컬트 클래식 후보','장르 대표작','배우의 인생작 후보','감독 대표작 후보','기적의 흥행','초대형 블록버스터','장기 흥행','입소문 역주행','글로벌 흥행','지역의 발견','시상식 역주행','숨겨진 명작','수익률 기록','박스오피스 챔피언','역사적인 흥행 실패'];
// strategy: cost, capacity multiplier, demand multiplier, duration weeks. Effects consume remaining demand.
const BX_ACTIONS=[
 ['전국 확대',2.5,1.32,1.04,3],['핵심 도시 집중',.8,1.13,1.05,3],['추가 디지털 홍보',1.2,1,1.12,2],['관객 추천 캠페인',.5,1.04,1.08,3],['결말 해설 홍보',.35,1,1.06,2],['배우 인터뷰',.6,1,1.09,2],['감독 GV',.4,1.08,1.07,3],['특별관 확보',1.8,1.24,1.03,3],['상영 회차 조정',.3,1.15,1,2],['비용 절감',0,.85,.97,2],['현지화 홍보',.9,1.12,1.09,3],['해외 확대 협의',1.4,1.25,1.04,3],['재개봉 특별 상영',1.1,1.22,1.10,3],['팬 상영회',.25,1.08,1.07,2],['현 전략 유지',0,1,1,0]];
// Event definitions: trigger, probability, options, temporary natural impact, weeks.
const BX_EVENTS=[
 ['명장면 바이럴','signature',.24,3,2,1.10,2],['재관람 열풍','repeat',.21,1,13,1.09,3],['결말 논쟁','polar',.25,4,9,.94,2],['부정적 입소문','bad',.30,4,9,.90,2],['컬트 팬덤','cult',.20,13,6,1.08,3],
 ['배우 연기 화제','actor',.20,5,3,1.07,2],['스타 홍보 기회','star',.22,5,2,1.03,2],['감독 인터뷰 화제','critical',.20,6,3,1.05,2],['캐릭터 인기','fan',.22,13,2,1.08,2],['배우 팬덤 결집','star',.18,5,13,1.06,2],
 ['상영관 확대 제안','full',.33,0,1,1.04,2],['상영관 급감','empty',.30,8,9,.91,2],['매진 행렬','full',.25,0,8,1.06,2],['특별관 추가','spectacle',.23,7,8,1.03,2],['장기 상영 제안','legs',.24,1,8,1.03,3],
 ['경쟁작 흥행 부진','weakRival',.24,1,2,1.04,2],['경쟁작 돌풍','strongRival',.30,1,9,.90,2],['경쟁작 일정 변경','strongRival',.13,2,8,1.02,2],['연휴 특수','holiday',.20,0,8,1.06,2],['시장 침체','empty',.16,9,3,.92,2],
 ['해외 흥행 돌풍','foreign',.26,11,10,1.08,2],['현지화 기회','foreign',.22,10,1,1.04,2],['해외 상영망 지연','foreignLow',.20,10,9,.93,2],['현지 관객 반응 부진','foreignLow',.24,10,9,.91,2],['지역별 수요 재발견','foreign',.20,11,10,1.04,2],
 ['시상식 역주행','award',.55,12,6,1.13,3],['특별 재상영 제안','legs',.20,12,13,1.06,3],['2차 판권 협의','late',.20,9,14,1,1],['평단 재평가','criticalLate',.25,6,12,1.06,3],['팬 주도 상영','cultLate',.25,13,12,1.07,3]];
const BX_NAMES1=['검은','마지막','낯선','푸른','잃어버린','침묵의','붉은','새벽의','깊은','겨울의','빛의','고요한','먼','유리의','숨겨진','황금의'];
const BX_NAMES2=['도시','항해','증언','계절','왕국','기억','약속','경계','비밀','시간','정원','그림자','별','길','노래','바다'];
const bxState=f=>f?.boxOfficeV2?.version===2?f.boxOfficeV2:null;
const bxMean=a=>a.length?a.reduce((s,n)=>s+n,0)/a.length:70;
const bxScore=n=>Math.round(mdCl(n,0,100));
function bxDNA(f,q){const a=q.stats,cast=f.cast.filter(Boolean),p=f.performance||[],st=bxMean(cast.map(c=>c.stats?.[1]??65)),dr=f.director?.stats?.[7]??70,rt=q.runtime||115;
 const script=f.screenplay?.developed||f.screenplay?.values||[75,75,75,75,75],sig=(f.scenes||[]).filter(x=>x.signature).length,act=bxMean(p.map(x=>x.score??70)),art=q.identity?.some(x=>/작가|실험|구조/.test(x))?6:0;
 return [st,dr,a[1]*.6+(script[4]??75)*.4-Math.max(0,rt-130)*.25,act*.55+a[3]*.45,a[1]*.55+q.aud*.45,(script[1]??75)*.65+a[0]*.35+art,a[2]*.6+a[3]*.4,q.crit,a[0]*.35+a[3]*.35+q.aud*.3+sig*2,st*.3+(script[2]??75)*.35+q.aud*.35,q.aud,a[1]*.55+a[2]*.45].map(bxScore)}
function bxAudiences(d,q,g){const affinity=[d[2],d[0],d[7],d[5],d[3],(d[2]+d[4])/2,d[6],d[11]];return affinity.map((a,i)=>({expect:bxScore(q.hype*.65+a*.35),satisfaction:bxScore(q.aud*.65+a*.35+([8,5,9].includes(g)&&i===3?4:0))}))}
function bxPick(a,seed,key){return a[Math.min(a.length-1,Math.floor(mdHash(seed,key)*a.length))]}
function bxPrepare(f){const b=bxState(f),s=mdState(f);if(b.rivals)return;const seed=s.seed,used=new Set(f.cast.filter(Boolean).map(personKey)),dirs=new Set([f.director?.id]),titles=new Set([f.title]),pool=DB.cards.slice(),out=[];if(f.director)used.add(personKey(f.director));
 for(let i=0;i<8;i++){const st=BX_STYLE[i],g=bxPick(st[0],seed,'genre'+i),genre=MD_DATA.genreNames[g],cost=mdRound(st[1]*(.75+.5*mdHash(seed,'cost'+i))),dirPool=DB.directors.filter(d=>!dirs.has(d.id)&&!used.has(personKey(d))&&d.genres?.includes(genre)),d=bxPick(dirPool.length?dirPool:DB.directors.filter(d=>!dirs.has(d.id)&&!used.has(personKey(d))),seed,'director'+i);dirs.add(d.id);used.add(personKey(d));let cast=[],feeLeft=cost*.48;
 for(let j=0;j<3;j++){let candidates=pool.filter(c=>!used.has(personKey(c))&&c.genres?.includes(genre)&&c.stats[1]>=st[2]-22&&c.stats[1]<=st[2]+12&&c.fee<=feeLeft/(3-j));if(!candidates.length)candidates=pool.filter(c=>!used.has(personKey(c))&&c.fee<=feeLeft/(3-j));let c=bxPick(candidates,seed,'cast'+i+':'+j);used.add(personKey(c));feeLeft-=c.fee;cast.push({id:c.id,name:c.name,year:c.year,fee:c.fee,stats:c.stats.slice(),person:personKey(c)})}
 let title=bxPick(BX_NAMES1,seed,'title1'+i)+' '+bxPick(BX_NAMES2,seed,'title2'+i);while(titles.has(title))title+=' II';titles.add(title);
 let star=bxMean(cast.map(c=>c.stats[1])),crit=bxScore(st[3]+(bxMean(d.stats)-82)*.30+(mdHash(seed,'crit'+i)-.5)*24),aud=bxScore(.45*crit+.55*st[2]+(mdHash(seed,'aud'+i)-.5)*22),hype=bxScore(st[2]*.6+star*.4+(mdHash(seed,'hype'+i)-.5)*14),dis=bxPick(MD_DATA.distributors.filter(x=>x.scope!=='stream'&&x.genres[g]>=70),seed,'dis'+i)||MD_DATA.distributors[i],offset=Math.floor(mdHash(seed,'offset'+i)*10)-2;
 out.push({id:'BX-'+seed+'-'+i,title,studio:i,genre,g,cost,cast,director:{id:d.id,name:d.name},crit,aud,hype,star,distributor:dis.id,offset,seasonWeek:((s.month-1)*4+s.week-1+offset+48)%48,week:Math.max(1,Math.min(4,s.week+offset)),region:dis.access.indexOf(Math.max(...dis.access)),target:MD_TARGETS[i%8],access:dis.access.map((v,r)=>MD_SCOPE[dis.scope].includes(r)?v:Math.round(v*.55)),marketing:mdRound(cost*(i===0||i===4||i===6?.22:.12)),plan:i===0||i===4||i===6?'wide':i===2?'limited':'platform'})}
 b.rivals=out;b.dna=bxDNA(f,s.snapshot);b.audiences=bxAudiences(b.dna,s.snapshot,Math.max(0,MD_DATA.genreNames.indexOf(f.genre)))}
function bxOffset(f,x){let s=mdState(f);return ((x.seasonWeek-((s.month-1)*4+s.week-1)+72)%48)-24}
function bxMarketRivals(f){let s=mdState(f);return bxState(f).rivals.map(x=>({...x,offset:bxOffset(f,x),week:x.seasonWeek%4+1,releaseMonth:Math.floor(x.seasonWeek/4)+1,expect:x.hype,scale:'가상/'+x.hype})).sort((a,b)=>Math.abs(a.offset)-Math.abs(b.offset)).slice(0,4)}
function bxPreviewPressure(f){return Math.min(.2,bxMarketRivals(f).reduce((n,x)=>n+(x.genre===f.genre?.06:.025)*x.hype/100/(1+Math.abs(x.offset)),0))}
const BX_OPEN={wide:.17,event:.23,hybrid:.19,platform:.045,festival:.055,limited:.075,stream:0};
const BX_MONTHS=[4,4,5,4,4,5];
function bxModel(id,g,plan,cap,access,expect,sat,dna,runtime,offset=0,season=10){
 let opening=BX_OPEN[plan]??.08;return {id,g,plan,cap:cap.slice(),remaining:cap.slice(),access:access.slice(),expect,sat,dna,runtime,offset,season,opening,prev:Array(6).fill(0),screens:Array(6).fill(0),gross:Array(6).fill(0),admissions:0,history:[],effects:[],peak:0}}
function bxWeekDemand(m,r,w,seed){let age=w-m.offset-(m.regionDelay?.[r]||0);if(age<0||age>=26||m.remaining[r]<=0)return 0;let wom=mdCl((m.sat-m.expect)*.45+(m.sat-70)*.35,-25,25),hold=mdCl(.62+wom*.012,.30,.91),platform=['platform','festival','limited'].includes(m.plan),value;
 if(age===0)value=m.cap[r]*m.opening*(.88+.24*mdHash(seed,m.id+'open'+r));else if(age<=3&&platform)value=Math.max(m.prev[r]*mdCl(.95+wom*.02,.48,1.48),m.cap[r]*m.opening*.32)* (age===3?.9:1);else value=m.prev[r]*hold;
 if(age>0&&m.prev[r]===0)value=m.cap[r]*m.opening*Math.pow(hold,age)*.6;
 let effect=m.effects.filter(e=>w<e.until).reduce((a,e)=>a*e.demand,1);return Math.min(m.remaining[r],value*mdCl(effect,.72,1.30)*(age===0?1: .95+.10*mdHash(seed,m.id+':'+w+':'+r)))}
function bxWeek(models,w,seed,limits=null){const rows=models.map(m=>({id:m.id,gross:Array(6).fill(0),screens:Array(6).fill(0),admit:0,occupancy:0}));
 for(let r=0;r<6;r++){let [market,ticket,seats,hours]=BX_MARKETS[r];let candidates=models.map((m,i)=>{let age=w-m.offset-(m.regionDelay?.[r]||0);if(age<0||age>=26||limits&&i===0&&w*7>=limits[r])return {i,want:0,demand:0,seatcap:1};let demand=bxWeekDemand(m,r,w,seed);if(!demand)return {i,want:0,demand:0,seatcap:1};let shows=Math.max(2,Math.floor(hours*60/(m.runtime+25))),seatcap=shows*seats*7,screenFactor=m.effects.filter(e=>w<e.until&&(e.region===undefined||e.region===r)).reduce((n,e)=>n*e.capacity,age===0?(m.initialCapacity??1):age<5?(m.expansion??1):1),want=Math.min(market*.30*m.access[r]/100,Math.max(1,Math.ceil(demand*1e6/(ticket*seatcap*.55)))*mdCl(screenFactor,.65,1.5));return {i,want,demand,seatcap}});
 let total=candidates.reduce((q,z)=>q+z.want,0),available=market*.28,share=total>available?available/total:1;let activeDemand=candidates.reduce((q,z)=>q+z.demand,0),byGenre={};for(let z of candidates)if(z.demand)byGenre[models[z.i].g]=(byGenre[models[z.i].g]||0)+z.demand;
 for(let z of candidates){let m=models[z.i],row=rows[z.i],same=Math.max(0,(byGenre[m.g]||0)-z.demand),other=Math.max(0,activeDemand-z.demand-same),crowd=Math.min(.18,(same*.11+other*.025)/Math.max(3,z.demand+3)),screens=Math.floor(z.want*share),days=limits&&z.i===0?mdCl(limits[r]-w*7,0,7):7,cap=Math.floor(screens*z.seatcap*days/7),admit=Math.max(0,Math.min(cap,Math.floor(z.demand*(1-crowd)*1e6/ticket),Math.floor(m.remaining[r]*1e6/ticket))),gross=Math.min(m.remaining[r],Math.floor(admit*ticket/10000)/100);m.remaining[r]=Math.max(0,mdRound(m.remaining[r]-gross));m.gross[r]=mdRound(m.gross[r]+gross);m.prev[r]=gross;m.screens[r]=screens;m.admissions+=admit;row.gross[r]=gross;row.screens[r]=screens;row.admit+=admit;row.occupancy+=cap?admit/cap:0}}
 for(let i=0;i<models.length;i++){let row=rows[i],m=models[i];row.total=mdRound(row.gross.reduce((a,b)=>a+b,0));row.occupancy=mdRound(row.occupancy/Math.max(1,row.screens.filter(x=>x>0).length)*100);m.peak=Math.max(m.peak,row.total);m.history.push(row.total)}
 return rows}
function bxBuildModels(f,q,demand,led){let b=bxState(f),s=mdState(f),dna=bxDNA(f,q),audiences=bxAudiences(dna,q,Math.max(0,MD_DATA.genreNames.indexOf(f.genre))),g=Math.max(0,MD_DATA.genreNames.indexOf(f.genre)),access=MD_REG.map((_,i)=>led.find(z=>z.region===i&&z.channel==='theater')?.access||0);
 let cap=demand.region.map((n,i)=>n*BX_GENRE[g][i]),sum=cap.reduce((a,c)=>a+c,0);cap=cap.map(n=>mdRound(sum? n*demand.gross/sum:0));let delta=demand.gross-cap.reduce((a,c)=>a+c,0);if(cap.some(x=>x>0))cap[cap.indexOf(Math.max(...cap))]=mdRound(cap[cap.indexOf(Math.max(...cap))]+delta);
 let weights=audiences.map((_,i)=>i===s.target?.35:i===s.secondary?.20:.075),sat=audiences.reduce((n,a,i)=>n+a.satisfaction*weights[i],0),expect=audiences.reduce((n,a,i)=>n+a.expect*weights[i],0);expect=mdCl(expect+(demand.ex.awareness-1)*15,0,100);
 let models=[bxModel('player',g,s.plan,cap,access,expect,sat,dna,q.runtime,0,s.month)],limits=MD_REG.map((_,i)=>led.find(z=>z.region===i&&z.channel==='theater')?.end||0);models[0].initialCapacity=s.adjust.capacity??1;models[0].expansion=s.adjust.expand?1.12:1;models[0].regionDelay=MD_REG.map((_,r)=>s.adjust.delay&&r!==mdOffer(s).regions[0]?Math.ceil(s.adjust.delay/7):0);
 for(let x of b.rivals){let base=mdBase({hype:x.hype,aud:x.aud,stats:[x.crit,x.aud]})*(.55+.30*mdHash(s.seed,'rivalPotential'+x.id))*(1+.12*(1-Math.exp(-x.marketing/12))),cap=MD_W.map((v,i)=>mdRound(base*v*(.25+.75*x.access[i]/100)*BX_GENRE[x.g][i]));models.push(bxModel(x.id,x.g,x.plan,cap,x.access,x.hype,x.aud,[x.star,x.crit,x.aud,x.aud,x.aud,x.crit,x.hype,x.crit,x.aud,x.star,x.aud,x.aud],115,bxOffset(f,x),s.month))}
 return {models,limits,dna,audiences}}
function bxForecast(f,q,led){let {models,limits}=bxBuildModels(f,mdState(f).snapshot,q,led);for(let w=0;w<26;w++)bxWeek(models,w,mdState(f).seed,limits);return models[0].gross}
function bxLock(f){let b=bxState(f),s=mdState(f),q=s.finalRating,led=s.rightsLedger;Object.assign(b,bxBuildModels(f,q,s.releasePlan.demand,led));b.stage='release';b.week=0;
 b.rows=[];b.events=[];b.pending=null;b.spend=0;b.peakRank=99;b.rank1=0;b.top10=0;b.monthRow=Array(6).fill(0);b.admissions=0;b.awardPulse=false;s.releasePlan.monthly=Array.from({length:12},()=>Array(6).fill(0));s.releasePlan.releaseDate=s.month+'월 '+s.week+'주';s.releasePlan.year=null;s.releasePlan.calendar=s.releasePlan.calendar.map(x=>({...x,start:'개봉 '+Math.max(x.days,x.id==='teaser'?56:x.id==='trailer'?28:7)+'일 전'}));
}
function bxAwardPulse(f){let b=bxState(f);if(b?.models){b.awardPulse=true;b.models[0].effects.push({capacity:1.12,demand:1.20,until:b.week+3})}}
function bxConditions(f,row){let b=bxState(f),m=b.models[0],d=b.dna,prev=m.history.at(-2)||row.total,foreign=row.gross.slice(1).reduce((n,x)=>n+x,0),rmax=Math.max(0,...b.models.slice(1).map(x=>x.history.at(-1)||0));return {signature:f.scenes?.some(x=>x.signature)&&m.sat>=75,repeat:d[8]>=82&&m.sat>=80,polar:Math.abs(m.sat-m.expect)>=13,bad:m.sat<m.expect-10,cult:d[5]>=80&&m.sat>=74,actor:b.dna[3]>=83,star:d[0]>=82,critical:d[7]>=85,fan:d[9]>=82,full:row.occupancy>=72,empty:row.occupancy<38, spectacle:d[6]>=84,legs:b.week>=5&&row.total>=prev*.82,weakRival:rmax<row.total*.75,strongRival:rmax>row.total*1.1,holiday:[1,5,6,7,8,11,12].includes(mdState(f).month),foreign:foreign>row.total*.40,foreignLow:foreign<row.total*.20&&b.limits.slice(1).some(Boolean),award:b.awardPulse,late:b.week>=12,criticalLate:b.week>=10&&d[7]>=85,cultLate:b.week>=12&&d[5]>=80}}
function bxEvent(f,row){let b=bxState(f),s=mdState(f);if(b.events.length>=5||b.pending||b.week>=26||!row.total||[...b.models[0].remaining].every(x=>x<=.01)||b.events.at(-1)?.week>=b.week-1)return;let c=bxConditions(f,row),ids=BX_EVENTS.map((e,i)=>i).filter(i=>c[BX_EVENTS[i][1]]&&!b.events.some(x=>x.id===i)&&mdHash(s.seed,'bx-event:'+b.week+':'+i)<BX_EVENTS[i][2]);if(ids.length){let id=ids.sort((a,z)=>mdHash(s.seed,'bx-order'+b.week+a)-mdHash(s.seed,'bx-order'+b.week+z))[0],e=BX_EVENTS[id];b.pending={id,week:b.week};b.models[0].effects.push({capacity:1,demand:e[5],until:b.week+e[6]})}}
function bxChoose(action){let f=F(),b=bxState(f),s=mdState(f);if(!b?.pending||f.phase!=='release')return;let e=BX_EVENTS[b.pending.id];if(![e[3],e[4],14].includes(action))return;let a=BX_ACTIONS[action],cost=a[1];if(b.spend+cost>8||!mdCanSpend(f,cost))return;let id='bx:'+b.pending.id;if(!mdCharge(s,id,cost,0))return;b.spend=mdRound(b.spend+cost);b.models[0].effects.push({capacity:a[2],demand:a[3],until:b.week+a[4]});b.events.push({...b.pending,action,cost});b.pending=null;update()}
function bxAdvance(f=F(),fast=false){let b=bxState(f),s=mdState(f);if(!b||f.phase!=='release'||b.pending||s.laterOffer)return;
 if(b.week>=26||s.plan==='stream'){if(s.plan==='stream'&&b.week<26){let n=BX_MONTHS[f.months.length]||0;for(let j=0;j<n;j++){bxWeek(b.models,b.week,s.seed,b.limits);b.week++}}b.committing=true;try{mdMonth(f)}finally{b.committing=false;save()}return}
 let n=fast&&b.week>=4?Math.min(4,26-b.week):1;for(let j=0;j<n&&f.phase==='release'&&!b.pending&&!s.laterOffer;j++){let rows=bxWeek(b.models,b.week,s.seed,b.limits),row=rows[0];b.week++;b.admissions+=row.admit;b.monthRow=b.monthRow.map((v,i)=>mdRound(v+row.gross[i]));let chart=rows.map((v,i)=>({id:v.id,gross:v.gross[0],world:v.total,title:i===0?f.title:b.rivals[i-1].title})).filter(v=>v.gross>0).sort((a,z)=>z.gross-a.gross||z.world-a.world||a.id.localeCompare(z.id));let rank=row.gross[0]>0?chart.findIndex(x=>x.id==='player')+1:0;if(rank){b.rank1+=rank===1?1:0;b.top10+=rank<=10?1:0;b.peakRank=Math.min(b.peakRank,rank)}b.rows.push({...row,rank,chart});bxEvent(f,row);
 let boundary=BX_MONTHS.slice(0,f.months.length+1).reduce((a,c)=>a+c,0);if(b.week===boundary){s.releasePlan.monthly[f.months.length]=b.monthRow.slice();b.monthRow=Array(6).fill(0);b.committing=true;try{mdMonth(f)}finally{b.committing=false}if(b.awardPulse&&!b.pending)bxEvent(f,row);break}}
 update()}
function bxFinalize(f,r){let b=bxState(f),m=b.models[0],h=m.history,peak=m.peak,open=h[0]||0,late=h.slice(4).reduce((a,c)=>a+c,0),first=h.slice(0,4).reduce((a,c)=>a+c,0),roi=r.profit/Math.max(1,r.producerCost),crit=f.crit,aud=f.audience,share=Math.max(...m.gross)/Math.max(1,r.gross),rise=h.some((v,i)=>i>0&&i<8&&v>(h[i-1]||.01)*1.15&&v>.5);let p=r.gross===0?11:r.gross>=450?0:r.producerCost>=90&&roi<-.4?7:r.producerCost<=30&&roi>=2?5:b.awardPulse&&late>first?4:crit>=85&&roi<0?6:open>3&&h[1]<open*.50?3:rise&&roi>0?2:late>first*1.8&&roi>0?1:share>.80&&b.limits.filter(Boolean).length>1?9:b.dna[5]>=84&&r.gross<100?10:r.gross<25?11:8;
 b.pattern=mdState(f).plan==='stream'?'스트리밍 독점 (극장 패턴 제외)':BX_PATTERN[p];let flags=[crit>=93&&aud>=87,b.dna[5]>=85&&b.dna[9]>=81,crit>=90&&b.dna[4]>=87,Math.max(0,...(f.performance||[]).map(x=>x.score||0))>=95,crit>=93,b.pattern===BX_PATTERN[5],r.gross>=450,late>first*1.8&&r.gross>30,rise&&roi>0,m.gross.filter(x=>x>=15).length>=4,share>.8&&r.gross>30,b.awardPulse&&late>first,crit>=87&&roi<0,roi>=2,b.rank1>=2,roi<-.5&&r.producerCost>=90];b.achievements=BX_ACH.filter((_,i)=>flags[i]);b.legacy={version:1,asOf:'개봉 1년',potential:bxScore(crit*.4+aud*.25+b.dna[5]*.2+b.dna[9]*.15),futureCheckpoints:[5,10],provisional:true};b.roi=mdRound(roi*100);b.committing=false;b.stage='done';b.rivals.forEach((x,i)=>{let m=b.models[i+1];x.gross=mdRound(m.gross.reduce((a,c)=>a+c,0));x.regionalGross=m.gross.slice();x.admissions=m.admissions;x.weekly=m.history.slice()})}
function bxReleaseHTML(f){let b=bxState(f),s=mdState(f),m=b.models[0],row=b.rows.at(-1),gross=mdRound(m.gross.reduce((a,c)=>a+c,0));let h='<section class="card" data-md-release data-bx-release><h2>BOX OFFICE V2 · '+(s.plan==='stream'?'스트리밍 독점':b.week+'/26주')+'</h2><p>'+s.month+'월 '+s.week+'주 개봉 · 정산 '+f.months.length+'/12개월</p><div class="grid"><div class="card"><small>세계 극장 매출</small><b class="big">'+money(gross)+'</b></div><div class="card"><small>관객 수</small><b class="big">'+Math.round(m.admissions/10000).toLocaleString()+'만</b></div></div><p>관객 기대 '+Math.round(m.expect)+' · 만족 '+Math.round(m.sat)+' · 현재 북미 순위 '+(row?.rank||'–')+'</p><details><summary>흥행 DNA 및 관객층</summary>'+BX_DNA.map((x,i)=>'<p>'+x+' · '+b.dna[i]+'</p>').join('')+b.audiences.map((x,i)=>'<p>'+esc(MD_TARGETS[i])+' · 기대 '+x.expect+' / 만족 '+x.satisfaction+'</p>').join('')+'</details>';
 if(row){h+='<h3>북미 주간 박스오피스 · 이번 경쟁군</h3>'+row.chart.map((x,i)=>'<div class="row"><span>'+ (i+1)+'. '+esc(x.title)+'</span><b>'+money(x.gross)+'</b></div>').join('')+'<details><summary>지역별 관객 · 상영관 · 매출</summary>'+MD_REG.map((x,i)=>'<p>'+x+' · '+row.screens[i].toLocaleString()+' 스크린 · '+money(row.gross[i])+'</p>').join('')+'</details><details><summary>주간 흥행 기록</summary>'+b.rows.map((x,i)=>'<div class="row"><small>'+(i+1)+'주</small><b>'+money(x.total)+'</b></div>').join('')+'</details>'}
 h+='<details><summary>가상 경쟁 제작사 및 출연진</summary>'+b.rivals.map(x=>'<div class="card"><b>'+esc(x.title)+'</b><p>'+BX_STUDIOS[x.studio]+' · '+esc(x.genre)+' · '+money(x.cost)+' · '+esc(MD_D.get(x.distributor)?.name||'')+'</p><p>'+esc(nameKR(x.director.name))+' / '+esc(x.cast.map(c=>nameKR(c.name)+' ('+c.year+')').join(' · '))+'</p><small>기대 '+x.hype+' · 평론 '+x.crit+' · 관객 '+x.aud+'</small></div>').join('')+'</details>';
 if(b.pending){let e=BX_EVENTS[b.pending.id];h+='<div class="card" data-bx-event><h3>'+e[0]+'</h3><p>추가 투자 한도 '+money(Math.max(0,Math.min(8-b.spend,s.budget-mdTotal(f))))+' · 계약 변경 없이 남은 수요만 활용</p>'+[...new Set([e[3],e[4],14])].map(i=>mdBtn(BX_ACTIONS[i][0]+' · '+money(BX_ACTIONS[i][1])+(i===14?'':' · '+BX_ACTIONS[i][4]+'주 / 상영 '+Math.round((BX_ACTIONS[i][2]-1)*100)+'% / 수요 '+Math.round((BX_ACTIONS[i][3]-1)*100)+'%'),'bxChoose('+i+')',b.spend+BX_ACTIONS[i][1]>8||!mdCanSpend(f,BX_ACTIONS[i][1]))).join('')+'</div>'}
 if(s.laterOffer)h+='<div class="card" data-md-later><h3>후속 판권 제안</h3><p>'+esc(MD_REG[s.laterOffer.region]+' · '+s.laterOffer.channel)+' · '+money(s.laterOffer.amount)+'</p>'+mdBtn('확정 계약','mdLaterChoice(0)')+mdBtn('권리 보존','mdLaterChoice(1)')+'</div>';
 h+='<p>현장 대응 지출 '+money(b.spend)+' · 누적 정산 '+f.months.length+'/12개월</p>'+mdBtn(b.week<26&&s.plan!=='stream'?'다음 주 진행':'다음 달 정산','month()',!!b.pending||!!s.laterOffer,'primary')+(b.week>=4&&b.week<26&&s.plan!=='stream'?mdBtn('최대 4주 자동 진행 (이벤트 발생 시 중단)','bxAdvance(F(),true)',!!b.pending||!!s.laterOffer):'')+'</section>';return h}
const bxOriginalResultHTML=mdResultHTML;
mdResultHTML=function(f){let h=bxOriginalResultHTML(f),b=bxState(f);if(b?.stage!=='done')return h;return h+'<section class="card" data-bx-result><h3>BOX OFFICE V2 최종 성적표</h3><p>'+esc(b.pattern)+' · ROI '+b.roi+'% · 관객 '+Math.round(b.admissions/10000)+'만 · 북미 1위 '+b.rank1+'주</p><p>'+esc(b.achievements.join(' · ')||'특별 업적 없음')+'</p><p>1년 유산 잠재력 '+b.legacy.potential+' / 100 · 5년·10년 평가는 향후 커리어 시간 경과에 예약</p><details><summary>경쟁작 최종 흥행</summary>'+b.rivals.slice().sort((a,c)=>c.gross-a.gross).map(x=>'<p>'+esc(x.title)+' · '+money(x.gross)+'</p>').join('')+'</details></section>'}


/* AWARDS V2 — timeless fictional competition; amounts in existing marketing units.
   The festival premiere is exclusive. Award calendar is compressed relative to release,
   not a claim about the real organizations' dates or qualification rules. */
const AW_FEMALE=new Set(["Adriana Barraza", "Alicia Silverstone", "Amy Adams", "Amy Ryan", "Anamaria Marinca", "Angela Bassett", "Angelina Jolie", "Anjelica Huston", "Anna Paquin", "Anne Hathaway", "Anne Parillaud", "Annette Bening", "Audrey Hepburn", "Audrey Tautou", "Bae Doona", "Björk", "Brenda Blethyn", "Brigitte Lin", "Cameron Diaz", "Carey Mulligan", "Carrie-Anne Moss", "Cate Blanchett", "Catherine Deneuve", "Catherine Keener", "Catherine Zeta-Jones", "Cecilia Roth", "Charlize Theron", "Chloë Sevigny", "Christina Ricci", "Claire Danes", "Claire Foy", "Connie Nielsen", "Constance Wu", "Courtney Love", "Demi Moore", "Diane Keaton", "Diane Lane", "Dianne Wiest", "Elisabeth Shue", "Ellen Burstyn", "Elsie Fisher", "Emily Blunt", "Emily Watson", "Emma Stone", "Emma Thompson", "Eva Green", "Faye Wong", "Felicity Huffman", "Fernanda Montenegro", "Frances McDormand", "Gabourey Sidibe", "Geena Davis", "Glenn Close", "Gong Li", "Gwyneth Paltrow", "Halle Berry", "Helen Hunt", "Helen Mirren", "Helena Bonham Carter", "Hilary Swank", "Holly Hunter", "Imelda Staunton", "Irène Jacob", "Isabelle Huppert", "Jamie Lee Curtis", "Jennifer Connelly", "Jennifer Hudson", "Jennifer Lopez", "Jeon Do-yeon", "Jeon Jong-seo", "Jessica Lange", "Joan Allen", "Joanna Kulig", "Jodie Foster", "Joey Wong", "Judi Dench", "Judy Davis", "Julia Roberts", "Julianne Moore", "Julie Christie", "Julie Delpy", "Julie Walters", "Juliette Binoche", "Juliette Lewis", "Jun Ji-hyun", "Kang Soo-yeon", "Kate Hudson", "Kate Winslet", "Katharine Hepburn", "Kathy Bates", "Kati Outinen", "Keira Knightley", "Kim Basinger", "Kim Hye-ja", "Kim Ok-vin", "Kirsten Dunst", "Kristen Stewart", "Kristin Scott Thomas", "Lady Gaga", "Laura Dern", "Laura Harring", "Laura Linney", "Lee Young-ae", "Linda Hamilton", "Lindsay Lohan", "Lorraine Bracco", "Lucy Liu", "Lupita Nyong'o", "Maggie Cheung", "Maggie Smith", "Marcia Gay Harden", "Maria Bello", "Marianne Jean-Baptiste", "Marion Cotillard", "Marisa Tomei", "Meg Ryan", "Megan Fox", "Melissa Leo", "Melissa McCarthy", "Mercedes Ruehl", "Meryl Streep", "Michelle Pfeiffer", "Michelle Williams", "Michelle Yeoh", "Miho Nakayama", "Milla Jovovich", "Mira Sorvino", "Mo'Nique", "Moon So-ri", "Mélanie Laurent", "Naomi Watts", "Natalie Portman", "Neve Campbell", "Nicole Kidman", "Olivia Colman", "Pam Grier", "Patricia Clarkson", "Penelope Cruz", "Pernilla August", "Rachel McAdams", "Rachel Weisz", "Reese Witherspoon", "Regina King", "Renee Zellweger", "Rinko Kikuchi", "Robin Wright", "Sakura Ando", "Sally Field", "Salma Hayek", "Sandra Bullock", "Saoirse Ronan", "Scarlett Johansson", "Sharon Stone", "Shim Eun-ha", "Shu Qi", "Sibel Kekilli", "Sigourney Weaver", "Sissy Spacek", "Sophie Marceau", "Sophie Okonedo", "Susan Sarandon", "Tang Wei", "Thomasin McKenzie", "Thora Birch", "Tilda Swinton", "Toni Collette", "Tran Nu Yen Khe", "Uma Thurman", "Vera Farmiga", "Viola Davis", "Whitney Houston", "Whoopi Goldberg", "Winona Ryder", "Yalitza Aparicio", "Zhang Ziyi", "Zoe Saldana", "Zooey Deschanel", "갤 가돗", "그레타 리", "김민희", "김태리", "나오미 스콧", "나오미 왓츠", "나오미 해리스", "나탈리 포트만", "노에미 메를랑", "니콜 키드먼", "다니엘 데드와일러", "다니엘라 베가", "다이앤 크루거", "다프네 킨", "더바인 조이 랜돌프", "데미 무어", "데이지 리들리", "레나테 레인스베", "레베카 퍼거슨", "레슬리 맨빌", "레아 세두", "레이디 가가", "레이첼 맥아담스", "레이첼 지글러", "레일라 하타미", "로라 던", "로리 멧캐프", "로자먼드 파이크", "로즈 번", "루니 마라", "루브나 아자발", "루스 네가", "루피타 뇽오", "르네 젤위거", "리즈 위더스푼", "릴리 글래드스톤", "릴리 로즈 뎁", "마가렛 퀄리", "마고 로비", "마리아 바칼로바", "마리아나 스피바크", "마리옹 코티야르", "마이키 매디슨", "매리앤 장바티스트", "메리 J. 블라이즈", "메릴 스트립", "멜리사 레오", "멜리사 맥카시", "모니카 바바로", "미셸 윌리엄스", "미아 고스", "미아 와시코브스카", "밀라 쿠니스", "밀리 앨콕", "바네사 커비", "베레니스 베조", "브리 라슨", "비르지니 에피라", "비올라 데이비스", "비키 크립스", "사레 바야트", "산드라 블록", "산드라 휠러", "샐리 필드", "샐리 호킨스", "샤를로트 갱스부르", "샤를리즈 테론", "샬롯 램플링", "서기", "세실 드 프랑스", "세이디 싱크", "소피 오코네도", "쉐일린 우들리", "스칼렛 요한슨", "스테파니 수", "시드니 플래니건", "시얼샤 로넌", "신시아 에리보", "아가타 쿠레샤", "아가트 루셀", "아나 데 아르마스", "아네트 베닝", "아델 에넬", "아델 엑사르코풀로스", "아리아나 그란데", "아리아나 드보즈", "아만다 사이프리드", "아콰피나", "안 도르발", "안야 테일러조이", "안저뉴 엘리스 테일러", "안젤리나 졸리", "알라나 하임", "알리시아 비칸데르", "알마 포이스티", "앤 다우드", "앤 해서웨이", "앨리슨 윌리엄스", "앨리슨 재니", "야스나 주리치치", "양자경", "언저뉴 엘리스테일러", "에마뉘엘 리바", "에밀리 블런트", "에이미 매디건", "에이미 아담스", "엘 패닝", "엘레나 아나야", "엘리자베스 데비키", "엘리자베스 모스", "엘리자베스 올슨", "엠마 스톤", "엠마 왓슨", "엠마 톰슨", "옐레나 랴도바", "오브리 플라자", "옥타비아 스펜서", "올리비아 콜먼", "올리비아 쿡", "우미 모사쿠", "윤여정", "윤정희", "이자벨 위페르", "인데 나바레트", "일라이자 스캔런", "잉가 입스도테르 릴리아스", "자오 타오", "자오슈전", "자흐라 아미르 에브라히미", "재클린 호세", "재키 위버", "전도연", "제니퍼 로렌스", "제니퍼 로페즈", "제니퍼 제이슨 리", "제시 버클리", "제시카 차스테인", "제이미 리 커티스", "젠데이아", "조 샐다나", "조디 코머", "조디 포스터", "조민수", "조여정", "조이 살다나", "조이 크래비츠", "주디 덴치", "줄리 델피", "줄리아 가너", "줄리아 로버츠", "줄리안 무어", "줄리앤 무어", "줄리엣 비노쉬", "체이스 인피니티", "카를라 소피아 가스콘", "캐리 멀리건", "캐서린 클린치", "커스틴 던스트", "커트리나 밸프", "케리 콘던", "케이트 블란쳇", "케이트 윈슬렛", "케이트 허드슨", "케일리 스패니", "쿠벤자네 월리스", "크리스틴 밀리오티", "크리스틴 스튜어트", "크리스틴 위그", "클레어 포이", "클로이 모레츠", "키이라 나이틀리", "타라지 P. 헨슨", "탕웨이", "테야나 테일러", "테일러 러셀", "틸다 스윈튼", "패트리샤 아퀘트", "페넬로페 크루즈", "페르난다 토레스", "펠리시티 존스", "프란시스 맥도먼드", "프랜시스 맥도먼드", "프랭키 코리오", "플로렌스 퓨", "헤일리 스타인펠드", "헬레나 본햄 카터", "헬레나 젱겔", "헬렌 헌트", "홀리 헌터", "홍 차우"]);
const AW_MALE=new Set(["Aamir Khan", "Aaron Eckhart", "Adam Driver", "Adam Sandler", "Adrien Brody", "Ahn Sung-ki", "Al Pacino", "Alan Arkin", "Alan Rickman", "Albert Finney", "Alec Baldwin", "Alexandre Rodrigues", "Alfred Molina", "Andy Garcia", "Andy Lau", "Andy Serkis", "Anthony Hopkins", "Anthony Mackie", "Anthony Wong", "Antonio Banderas", "Arnold Schwarzenegger", "Ben Affleck", "Ben Foster", "Ben Kingsley", "Ben Stiller", "Benicio del Toro", "Benoît Magimel", "Bill Murray", "Bill Paxton", "Billy Bob Thornton", "Bob Gunton", "Brad Pitt", "Bradley Cooper", "Branko Đurić", "Brendan Fraser", "Brendan Gleeson", "Bruce Willis", "Bruno Ganz", "Burt Reynolds", "Casey Affleck", "Chadwick Boseman", "Charlie Chaplin", "Chazz Palminteri", "Choi Min-sik", "Chow Yun-fat", "Chris Cooper", "Chris Hemsworth", "Chris Pine", "Chris Tucker", "Christian Bale", "Christoph Waltz", "Christopher Plummer", "Christopher Walken", "Cillian Murphy", "Clint Eastwood", "Clive Owen", "Colin Farrell", "Colin Firth", "Cuba Gooding Jr.", "Daniel Auteuil", "Daniel Craig", "Daniel Day-Lewis", "Daniel Kaluuya", "Daniel Radcliffe", "Danny DeVito", "David Carradine", "David Strathairn", "David Thewlis", "Dennis Hopper", "Denzel Washington", "Djimon Hounsou", "Don Cheadle", "Donnie Yen", "Dustin Hoffman", "Ed Harris", "Eddie Murphy", "Edward Furlong", "Edward Norton", "Elijah Wood", "Elliot Page", "Emile Hirsch", "Eric Bana", "Ethan Hawke", "Ewan McGregor", "Forest Whitaker", "Frank Langella", "Gabriel Byrne", "Gael García Bernal", "Gary Oldman", "Gary Sinise", "Ge You", "Gene Hackman", "Geoffrey Rush", "George Clooney", "Gerard Butler", "Guy Pearce", "Gérard Depardieu", "Ha Jung-woo", "Haley Joel Osment", "Han Suk-kyu", "Harrison Ford", "Harvey Keitel", "Hayden Christensen", "Heath Ledger", "Henry Cavill", "Hugh Grant", "Hugh Jackman", "Hugo Weaving", "Humphrey Bogart", "Ian McKellen", "Irrfan Khan", "J. K. 시몬스", "Jack Black", "Jack Lemmon", "Jack Nicholson", "Jack Palance", "Jackie Chan", "Jackie Earle Haley", "Jake Gyllenhaal", "James Coburn", "James Cromwell", "James McAvoy", "James Woods", "Jamie Bell", "Jamie Foxx", "Jang Dong-gun", "Jared Leto", "Jason Momoa", "Jason Statham", "Javier Bardem", "Javier Cámara", "Jaye Davidson", "Jean Reno", "Jean-Claude Van Damme", "Jean-Louis Trintignant", "Jeff Bridges", "Jeff Daniels", "Jeff Goldblum", "Jeremy Irons", "Jeremy Renner", "Jet Li", "Jim Broadbent", "Jim Carrey", "Jim Caviezel", "Joaquin Phoenix", "Joe Pesci", "John C. Reilly", "John Cusack", "John David Washington", "John Goodman", "John Krasinski", "John Malkovich", "John Travolta", "John Turturro", "Johnny Depp", "Jon Voight", "Joseph Gordon-Levitt", "Josh Brolin", "Josh Hartnett", "Jude Law", "Kazunari Ninomiya", "Keanu Reeves", "Ken Watanabe", "Kevin Bacon", "Kevin Costner", "Kevin Spacey", "Kim Yoon-seok", "Koji Yakusho", "Laurence Fishburne", "Leandro Firmino", "Lee Byung-hun", "Lee Joon-gi", "Leon Lai", "Leonardo DiCaprio", "Leslie Cheung", "Liam Neeson", "Lily Franky", "Macaulay Culkin", "Mads Mikkelsen", "Mahershala Ali", "Mark Ruffalo", "Mark Wahlberg", "Marlon Brando", "Martin Landau", "Masahiro Motoki", "Mathieu Amalric", "Matt Damon", "Mel Gibson", "Michael B Jordan", "Michael Caine", "Michael Clarke Duncan", "Michael Douglas", "Michael Fassbender", "Michael J. Fox", "Michael Keaton", "Michael Sheen", "Michael Stuhlbarg", "Mickey Rourke", "Mike Myers", "Miki Manojlović", "Morgan Freeman", "N. T. 라마 라오 주니어", "Nathan Lane", "Nick Nolte", "Nicolas Cage", "Nigel Hawthorne", "Oliver Reed", "Owen Wilson", "Patrick Fugit", "Patrick Swayze", "Paul Dano", "Paul Giamatti", "Paul Newman", "Pete Postlethwaite", "Peter Stormare", "Philip Seymour Hoffman", "Pierce Brosnan", "Ralph Fiennes", "Rami Malek", "Raul Julia", "Ray Liotta", "Ricardo Darín", "Richard E. Grant", "Richard Farnsworth", "Richard Gere", "Richard Jenkins", "River Phoenix", "Robert Carlyle", "Robert De Niro", "Robert Downey Jr.", "Robert Duvall", "Robert Forster", "Robert Patrick", "Robert Pattinson", "Roberto Benigni", "Robin Williams", "Romain Duris", "Rowan Atkinson", "Russell Crowe", "Ryan Gosling", "Ryan Reynolds", "Sacha Baron Cohen", "Sam Elliott", "Sam Neill", "Sam Rockwell", "Sam Worthington", "Samuel L Jackson", "Samuel L. Jackson", "Saïd Taghmaoui", "Sean Astin", "Sean Bean", "Sean Connery", "Sean Penn", "Sergi López", "Sharlto Copley", "Shia LaBeouf", "Shin Ha-kyun", "Simon Pegg", "Sol Kyung-gu", "Song Kang-ho", "Stanley Tucci", "Stephen Chow", "Stephen Lang", "Stephen Rea", "Steve Buscemi", "Steve Carell", "Steve Martin", "Steven Yeun", "Sylvester Stallone", "Tadanobu Asano", "Tahar Rahim", "Takeshi Kaneshiro", "Takeshi Kitano", "Terence Stamp", "Terrence Howard", "Thomas Haden Church", "Tim Robbins", "Tim Roth", "Timothee Chalamet", "Timothy Spall", "Tobey Maguire", "Tom Cruise", "Tom Hanks", "Tom Wilkinson", "Tommy Lee Jones", "Toni Servillo", "Tony Leung", "Tony Leung Ka-fai", "Tyrin Turner", "Ulrich Mühe", "Ulrich Thomsen", "Val Kilmer", "Viggo Mortensen", "Vin Diesel", "Vincent Cassel", "Warren Beatty", "Wesley Snipes", "Will Ferrell", "Will Smith", "Willem Dafoe", "William H. Macy", "William Hurt", "Won Bin", "Woody Harrelson", "Wu Nien-jen", "Yoo Ah-in", "Yoo Ji-tae", "Yuya Yagira", "Zach Galifianakis", "Zachary Quinto", "Zain Al Rafeea", "Zhang Fengyi", "가이 피어스", "게리 올드만", "게리 올드먼", "게자 뢰리히", "견자단", "공유", "곽도원", "글렌 파월", "김윤석", "나우엘 페레스 비스카야르트", "니시지마 히데토시", "니콜라스 케이지", "니콜라스 홀트", "닉 놀테", "다니엘 데이 루이스", "다니엘 래드클리프", "다니엘 브륄", "다니엘 칼루야", "다니엘 크레이그", "데미안 비치르", "데브 파텔", "데이브 존스", "데이비드 오옐러워", "데이비드 존슨", "데이비드 코렌스웻", "덴젤 워싱턴", "델로이 린도", "드니 라방", "드웨인 존슨", "디에고 칼바", "딜런 오브라이언", "라이언 고슬링", "라이언 레이놀즈", "랄프 파인즈", "람 차란", "레슬리 오덤 주니어", "레오나르도 디카프리오", "로건 레먼", "로먼 그리핀 데이비스", "로버트 다우니 주니어", "로버트 듀발", "로버트 드 니로", "로버트 레드포드", "로버트 패틴슨", "루카 마리넬리", "루카스 헤지스", "리암 니슨", "리즈 아메드", "마이클 B. 조던", "마이클 섀넌", "마이클 세라", "마이클 케인", "마이클 키튼", "마이클 패스벤더", "마일스 케이턴", "마일스 텔러", "마크 라이런스", "마크 러팔로", "마크 월버그", "마티아스 쇼에나에츠", "마틴 프리먼", "마허샬라 알리", "매즈 미켈슨", "매튜 맥커너히", "맷 데이먼", "바그너 모라", "바크하드 압디", "박해일", "배리 키오건", "뱅상 랭동", "뱅상 카셀", "베네딕트 컴버배치", "베니시오 델 토로", "벤 멘델슨", "벤 스틸러", "벤 애플렉", "벤 킹슬리", "벤 포스터", "보 번햄", "브라이언 크랜스턴", "브라이언 타이리 헨리", "브래드 피트", "브래들리 쿠퍼", "브렌던 글리슨", "브렌던 프레이저", "브루스 던", "브루스 윌리스", "비고 모텐슨", "빌 나이", "빌 머레이", "빌 스카스가드", "사무엘 L. 잭슨", "사샤 바론 코헨", "샘 록웰", "샤이아 라보프", "샤하브 호세이니", "세바스찬 스탠", "송강호", "숀 펜", "수라즈 샤르마", "스텔란 스카스가드", "스티브 카렐", "스티븐 연", "시무 리우", "실베스터 스탤론", "아담 드라이버", "아담 샌들러", "아론 에크하트", "아미 해머", "아미르 자디디", "안데르스 다니엘센 리", "안셀 엘고트", "안토니오 반데라스", "알 파치노", "알렉산더 스카스가드", "알렉세이 세레브랴코프", "앙투안 올리비에 필롱", "애덤 드라이버", "애드리언 브로디", "앤드류 가필드", "앤드류 스콧", "앤디 샘버그", "앤디 서키스", "앤서니 이폴리토", "앤서니 홉킨스", "앨버트 브룩스", "야쿠쇼 코지", "양조위", "에단 호크", "에덴 담브린", "에드가 라미레즈", "에드워드 노튼", "에디 레드메인", "에디 머피", "에이사 버터필드", "오마르 시", "오스카 아이작", "오스틴 버틀러", "원빈", "월튼 고긴스", "윌 스미스", "윌렘 대포", "유라 보리소프", "유아인", "이드리스 엘바", "이르판 칸", "이병헌", "이정재", "자레드 레토", "자파 잭슨", "장 뒤자르댕", "장 루이 트랭티냥", "잭 에프론", "잭 오코넬", "제레미 레너", "제레미 스트롱", "제레미 앨런 화이트", "제시 아이젠버그", "제시 플레먼스", "제이미 폭스", "제이슨 모모아", "제이슨 스타뎀", "제이콥 엘로디", "제이콥 트렘블레이", "제이크 질렌할", "제임스 갠돌피니", "제임스 맥어보이", "제임스 프랭코", "제프 브리지스", "제프리 라이트", "제프리 러시", "조 페시", "조나 힐", "조너선 프라이스", "조니 뎁", "조셉 고든 레빗", "조쉬 오코너", "조엘 에저턴", "조지 맥케이", "조지 클루니", "존 데이비드 워싱턴", "존 마가로", "존 말코비치", "존 호크스", "짐 캐리", "찰스 멜튼", "채닝 테이텀", "채드윅 보스먼", "최민식", "최우식", "치웨텔 에지오포", "커트 러셀", "케이시 애플렉", "켈빈 해리슨 주니어", "코디 스밋맥피", "콜린 파렐", "콜린 퍼스", "콜먼 도밍고", "쿠로카와 소야", "쿠퍼 호프먼", "크리스 에반스", "크리스 프랫", "크리스 헴스워스", "크리스찬 베일", "크리스토퍼 플러머", "크리스토프 왈츠", "크리스티안 프리델", "클라에스 방", "클래런스 매클린", "키 호이 콴", "키아누 리브스", "키어런 컬킨", "킬리언 머피", "킹슬리 벤어디르", "태런 에저턴", "토니 레볼로리", "토니 세르빌로", "토미 리 존스", "톰 크루즈", "톰 하디", "톰 행크스", "톰 홀랜드", "트레반테 로즈", "트로이 코처", "티모시 샬라메", "티모시 스폴", "패트릭 스튜어트", "페드로 파스칼", "페이만 모아디", "페터 지모니셰크", "폴 다노", "폴 레이시", "폴 메스칼", "폴 지아마티", "프랑수아 클뤼제", "필립 세이모어 호프먼", "하비에르 바르뎀", "하정우", "할루크 빌기네르", "해리슨 포드", "호아킨 피닉스", "황정민", "후쿠야마 마사하루", "휴 그랜트", "휴 잭맨", "휴 키스번"]);
function awGender(x){if(/^rookie[0-9]+$/.test(x?.id||""))return Number(x.id.slice(6))%2?"F":"M";return AW_FEMALE.has(x?.name)?"F":AW_MALE.has(x?.name)?"M":null}
const awActing=k=>/^(lead|support)[MF]$/.test(k);
const awBase=k=>awActing(k)?k.slice(0,-1):k;
const awOrder=ks=>ks.filter(k=>k!=="picture").concat(ks.includes("picture")?["picture"]:[]);
const AW_CATS={picture:'작품상',director:'감독상',lead:'주연상 (기존 기록)',support:'조연상 (기존 기록)',leadM:'남우주연상',leadF:'여우주연상',supportM:'남우조연상',supportF:'여우조연상',ensemble:'앙상블상',writing:'각본상',camera:'촬영상',edit:'편집상',music:'음악상'};
const AW_FEST=[
 ['선댄스','독립·신인·각본', ['picture','writing','director','ensemble'],['드라마','코미디','미스터리'],.6],
 ['베를린','사회적 메시지·실험', ['picture','director','lead','writing'],['드라마','전쟁','시대극·역사'],.7],
 ['칸','작가주의·독창성', ['picture','director','lead','support','writing'],['드라마','미스터리','스릴러'],1],
 ['베니스','영상미·연기', ['picture','director','lead','camera'],['드라마','전기','시대극·역사'],.9],
 ['토론토','관객 선택·입소문', ['picture'],['드라마','코미디','뮤지컬'],.8]
];
const AW_SHOW=[
 ['critics','뉴욕·LA 평론가 협회상',1,['picture','director','lead','support','writing'],'평론·작가주의'],
 ['choice','크리틱스 초이스',2,['picture','director','lead','support','ensemble','writing','camera','edit','music'],'평론과 기술 완성도'],
 ['globe','골든글로브',3,['picture','director','lead','support','music'],'화제성·연기'],
 ['sag','SAG 배우조합상',4,['lead','support','ensemble'],'연기와 앙상블'],
 ['dga','DGA 감독조합상',5,['director'],'연출력'],
 ['pga','PGA 제작자조합상',6,['picture'],'작품성과 관객 지지'],
 ['wga','WGA 작가조합상',7,['writing'],'각본'],
 ['bafta','BAFTA',8,['picture','director','lead','support','writing','camera','edit','music'],'작품성과 기술'],
 ['oscar','아카데미 시상식',9,Object.keys(AW_CATS).filter(k=>!['lead','support'].includes(k)),'전 부문 종합 경쟁']
];
// Each game-mode jury uses the same four acting branches; old records keep their original labels.
for(const z of AW_FEST)z[2]=awOrder(z[2].flatMap(k=>k==='lead'||k==='support'?[k+'M',k+'F']:[k]));
for(const z of AW_SHOW)z[3]=awOrder(z[3].flatMap(k=>k==='lead'||k==='support'?[k+'M',k+'F']:[k]));
const AW_ACTIONS=[
 ['none','무캠페인',0,[],0],
 ['fyc','FYC 광고',.8,['picture','director','lead','support','writing','camera','edit','music','ensemble'],3],
 ['screen','특별 시사회',.65,['picture','ensemble','writing'],5],
 ['actor','배우 인터뷰',.45,['lead','support','ensemble'],6],
 ['director','감독 Q&A',.4,['director','picture','writing'],5],
 ['critic','평론가 집중 홍보',.35,['picture','writing','camera','edit','music'],4],
 ['focus','특정 부문 집중',.55,[],8]
];
const AW_HEAD=['평론가 재평가','경쟁작의 막판 추격','캠페인 피로','관객 입소문','조합의 관심','기술 부문 재조명'];
const awMean=a=>a.length?a.reduce((s,n)=>s+n,0)/a.length:65;
const awClamp=n=>mdCl(n,35,99);
function awState(f){return f?.awardsV2?.version===2?f.awardsV2:null}
function awInit(f){
 const s=mdState(f);if(!s||f.phase==='done')return null;
 if(!awState(f)){f.awardsV2={version:2,rounds:{},campaigns:[],momentum:{},festival:null,spent:0,pulse:0,legacyAwards:(f.awards||[]).slice(),startMonth:s.locked?(f.months?.length||0):0,relicense:false};
 if(s.festival&&!s.locked)f.awardsV2.festival={id:s.festival.id,selected:s.festival.selected,prob:s.festival.prob,stage:s.festival.selected?'brief':'rejected',event:Math.floor(mdHash(s.seed,'festjury')*AW_HEAD.length)};
 }
 return awState(f)
}
function awEligible(f,id){
 const s=mdState(f);if(!s)return false;const led=s.rightsLedger||[];
 const na=led.some(x=>x.channel==='theater'&&x.region===0&&x.end>=7);
 const eu=led.some(x=>x.channel==='theater'&&x.region===1&&x.end>=7);
 // Simulated qualification: streaming-only excluded from theatrical and guild races.
 if(s.plan==='stream')return false;
 if(id==='bafta')return eu||na;
 if(id==='critics'||id==='choice'||id==='globe')return na||eu;
 return na;
}
function awPeople(f,k){
 const list=(f.performance||[]).filter(x=>x.slot<8&&(x.count===undefined||x.count>=2));
 if(awActing(k)||k==='lead'||k==='support')return list.filter(x=>(awBase(k)==='lead'?x.slot<2:x.slot>=2)&&(!awActing(k)||awGender(f.cast?.[x.slot]||x)===k.slice(-1))).sort((x,y)=>y.score-x.score);
 return list;
}
function awCrew(f,k){const role={camera:'C',edit:'E',music:'M'}[k],st=f.postV2?.contracts||{};const aliases={camera:['cinematographer','camera','cinema'],edit:['editor','edit'],music:['composer','music']}[k]||[];const c=aliases.map(x=>st[x]).find(Boolean)||st[role];return c&&typeof POST_CREW_MAP!=='undefined'?POST_CREW_MAP.get(c.id):null}
function awPlayer(f,k){
 const q=mdState(f).finalRating||mdState(f).snapshot,a=q.stats,p=awPeople(f,k),crew=awCrew(f,k),top=p[0],crit=q.crit,aud=q.aud;
 const base=awBase(k);if(['lead','support'].includes(base)&&!top)return null;
 const writer=Number(f.script)||a[0],tech=k==='camera'?a[3]:k==='edit'?(a[0]+a[3])/2:(a[0]+a[1])/2;
 let score={picture:.45*crit+.25*a[0]+.15*a[3]+.15*aud,director:.55*a[3]+.30*crit+.15*(f.director?.stats?.[7]||a[3]),lead:top?.score,support:top?.score,ensemble:.65*awMean(p.map(x=>x.score))+.35*a[2],writing:.55*writer+.45*a[0],camera:.65*tech+.35*(crew?awMean(crew.stats):tech),edit:.65*tech+.35*(crew?awMean(crew.stats):tech),music:.65*tech+.35*(crew?awMean(crew.stats):tech)}[base];
 let person=['lead','support'].includes(base)?nameKR(top.name):k==='director'?nameKR(f.director?.name||'감독'):crew?nameKR(crew.name):'';
 return {id:'player',title:f.title,person,score:awClamp(score),crit,aud,hype:q.hype,genre:f.genre};
}
function awRivals(f,k){
 const s=mdState(f),b=bxState(f),pool=b?.rivals||mdCompetitors(f).map((c,i)=>({id:'legacy-'+i,title:c.title,crit:72+i*4,aud:c.expect||75,hype:c.expect||75,genre:c.genre,cast:[]}));
 return pool.map((x,i)=>{
 const cast=x.cast||[],base=awBase(k),gender=k.slice(-1);
 // Keep the existing box office cast unchanged; missing acting slots are fictional award-only supporting cast.
 const acting=awActing(k),group=cast.filter((c,j)=>(base==='lead'?j<2:j>=2)&&awGender(c)===gender);
 const actor=acting?group[0]:cast[base==='support'?1:0],noise=(mdHash(s.seed,'awcraft:'+x.id+k)-.5)*18;
 const perf=actor?awMean(actor.stats):x.crit;
 let score={picture:.65*x.crit+.35*x.aud,director:x.crit,lead:.7*perf+.3*x.crit,support:.7*perf+.3*x.crit,ensemble:.55*awMean(cast.map(c=>awMean(c.stats)))+.45*x.crit,writing:x.crit,camera:.75*x.crit+.25*x.hype,edit:.85*x.crit+.15*x.aud,music:.65*x.crit+.35*x.aud}[base];
 return {id:String(x.id),title:x.title,person:['lead','support'].includes(base)?actor?nameKR(actor.name):((gender==='F'?['엘라','마라','니나','리아','소피','클라라','에바','미라']:['레온','루카','노아','이안','라파엘','아론','테오','밀로'])[i%8]+' '+(base==='lead'?'벨':'로렌')+' (가상)'):k==='director'&&x.director?nameKR(x.director.name):'',score:awClamp(score+noise),crit:x.crit,aud:x.aud,hype:x.hype,genre:x.genre};
 })
}
function awScore(f,show,k,c,round){
 const s=mdState(f),a=awState(f),festival=show[0]==='festival',id=show[0],ix=a.festival?.id;
 let v=c.score,weight=id==='globe'?.24:id==='pga'||(festival&&ix===4)?.30:id==='critics'||festival?.23:.10;
 v=v*(1-weight)+weight*(id==='globe'?c.hype:id==='pga'||(festival&&ix===4)?c.aud:c.crit);
 if(festival){const fest=AW_FEST[ix];if(fest?.[2]&&fest[3].includes(c.genre))v+=3;if(c.id==='player'){const p=d7Profile(f.director);if(p&&MD_FEST[ix])v+=d7FestivalAffinity(MD_FEST[ix][3],p)*.45;if(ix===0&&s.snapshot.cost<35)v+=4;}}
 const prior=a.momentum[c.id+'|'+k]||0;
 v+=Math.min(5,prior)*1.1;
 if(c.id==='player'){
 const campaign=round?.action;
 if(campaign){const ac=AW_ACTIONS[campaign.i],matches=ac[0]==='focus'?campaign.target===k:ac[3].includes(awBase(k));if(matches)v+=ac[4]/(1+.28*a.campaigns.filter(x=>x.i===campaign.i).length);}
 v+=Math.min(2.5,(mdDistributor(s)?.stats?.[4]||50)/40);
 if(round?.event===2)v-=2;if(round?.event===0&&['picture','director','writing'].includes(k))v+=2;if(round?.event===3&&k==='picture')v+=2;if(round?.event===4&&['lead','support','ensemble'].includes(awBase(k)))v+=2;if(round?.event===5&&['camera','edit','music'].includes(k))v+=2;
 }else if(round?.event===1)v+=2;
 return v;
}
function awOdds(f,show,k,round,only=null){
 const p=awPlayer(f,k),list=[...(p?[p]:[]),...awRivals(f,k)].filter(c=>!only||only.includes(c.id));
 return list.map(c=>({...c,rating:awScore(f,show,k,c,round)})).sort((x,y)=>y.rating-x.rating||x.id.localeCompare(y.id)).map((c,i,all)=>({...c,prob:Math.exp((c.rating-all[0].rating)/7)/all.reduce((n,z)=>n+Math.exp((z.rating-all[0].rating)/7),0)}))
}
function awNominate(f,show,round){
 const seed=mdState(f).seed;round.categories={};round.predictions={};
 for(const k of awOrder(show[3])){
 const all=awOdds(f,show,k,round);round.predictions[k]=all.map(c=>({id:c.id,prob:c.prob}));let nominees=all.map(c=>({...c,v:c.rating+(mdHash(seed,'awNom:'+show[0]+k+c.id)-.5)*20})).sort((x,y)=>y.v-x.v).slice(0,5);
 round.categories[k]={nominees:nominees.map(c=>({id:c.id,title:c.title,person:c.person})),winner:null};
 }
 round.stage='nominees';
}
function awResolve(f,show,round){
 const a=awState(f),seed=mdState(f).seed;
 if(round.stage!=='nominees')return;
 for(const [k,cat] of Object.entries(round.categories)){
 let odds=awOdds(f,show,k,round,cat.nominees.map(c=>c.id)),r=mdHash(seed,'awWin:'+show[0]+k),winner=odds[odds.length-1];
 for(const c of odds){r-=c.prob;if(r<=0){winner=c;break}}
 cat.winner=winner.id;cat.odds=odds.map(c=>({id:c.id,prob:c.prob}));
 a.momentum[winner.id+'|'+k]=(a.momentum[winner.id+'|'+k]||0)+1;
 if(winner.id==='player')f.awards.push(show[1]+' · '+(show[0]==='festival'&&k==='picture'?['심사위원 대상','황금곰상','황금종려상','황금사자상','관객상'][a.festival.id]:AW_CATS[k])+(winner.person?' · '+winner.person:''));
 }
 round.stage='result';round.wins=Object.values(round.categories).filter(c=>c.winner==='player').length;
 round.nominations=Object.values(round.categories).filter(c=>c.nominees.some(x=>x.id==='player')).length;
}
function awFestShow(a){const z=AW_FEST[a.festival.id];return ['festival',z[0],0,z[2],z[1]]}
function awFestPick(id){
 const x=mdCurrent();if(!x||x.s.stage!=='plan'||x.s.festival||x.s.plan!=='festival'||!AW_FEST[id]||!mdCanSpend(x.f,AW_FEST[id][4]))return;
 const {f,s}=x,a=awInit(f),z=AW_FEST[id],q=s.snapshot,p=d7Profile(f.director);
 let prob=mdCl(.19+(q.crit-70)*.014+(z[3].includes(f.genre)?.10:0)+(p?d7FestivalAffinity(MD_FEST[id][3],p)*.012:0)+(id===0&&q.cost<35?.10:0),.06,.80);
 const selected=mdHash(s.seed,'festival:'+id)<prob;
 if(!mdCharge(s,'festival',z[4],selected?9:14))return;
 s.festival={id,name:z[0],code:MD_FEST[id][3],selected,market:!selected,prob};
 a.festival={id,selected,prob,stage:selected?'brief':'rejected',event:Math.floor(mdHash(s.seed,'festjury')*AW_HEAD.length)};
 if(selected){s.month=MD_FEST[id][1];s.week=3}else s.plan='platform';
 update()
}
function awPending(f){
 const a=awState(f),s=mdState(f);if(!a||!s?.locked||f.phase!=='release')return null;
 return AW_SHOW.find(z=>z[2]<=f.months.length&&z[2]>a.startMonth&&awEligible(f,z[0])&&!(z[0]==='oscar'&&a.legacyAwards?.some(x=>x.includes('아카데미')))&&a.rounds[z[0]]?.stage!=='done')||null;
}
function awRound(f,show){const a=awState(f);return a.rounds[show[0]]||{stage:'brief',event:Math.floor(mdHash(mdState(f).seed,'awEvent'+show[0])*AW_HEAD.length)}}
function awCan(f,i){const a=awState(f),ac=AW_ACTIONS[i];return !!ac&&a.spent+ac[2]<=8.001&&mdCanSpend(f,ac[2])}
function awAct(i,target){
 const f=F(),a=awState(f),show=awPending(f);if(!show||!awCan(f,i))return;
 let r=awRound(f,show);if(r.stage!=='brief'||(i===6&&!show[3].includes(target)))return;
 const ac=AW_ACTIONS[i];if(!mdCharge(mdState(f),'aw:'+show[0],ac[2],0))return;
 r.action={i,target};a.spent=mdRound(a.spent+ac[2]);a.campaigns.push({id:show[0],i,target,cost:ac[2]});awNominate(f,show,r);a.rounds[show[0]]=r;update()
}
function awBoost(f,wins){
 if(!wins)return;const a=awState(f),b=bxState(f),s=mdState(f),m=b?.models?.[0];if(!m||b.week>=26||s.plan==='stream')return;
 const gain=Math.min(.08-a.pulse,.012*wins);if(gain<=0)return;a.pulse+=gain;
 for(let r=0;r<6;r++){if(!b.limits[r]||b.week*7>=b.limits[r])continue;let add=mdRound(m.cap[r]*gain);m.cap[r]+=add;m.remaining[r]+=add;/* a new audience can return after a quiet week */if(b.week>0)m.prev[r]=Math.max(m.prev[r],add*.2)}
 bxAwardPulse(f)
}
function awAdvance(){
 const f=F(),a=awState(f),s=mdState(f);if(!a)return;
 if(f.phase==='marketing'&&a.festival?.selected){
 const r=a.festival,show=awFestShow(a);
 if(r.stage==='brief')awNominate(f,show,r);else if(r.stage==='nominees'){awResolve(f,show,r);awBegin(r)}else if(r.stage==='ceremony')awNext(r);else if(r.stage==='result')r.stage='done';update();return}
 const show=awPending(f);if(!show)return;
 const r=a.rounds[show[0]];if(!r)return;
 if(r.stage==='nominees'){awResolve(f,show,r);awBegin(r);awBoost(f,r.wins);if(show[0]==='oscar'&&r.wins&&!a.relicense&&!s.laterOffer){a.relicense=true;/* quote only previously unsold rights */for(const ch of (s.year>=2015?['svod','tv','home']:['tv','home'])){for(let region=0;region<6;region++){if(s.rightsLedger.some(x=>x.region===region&&x.channel===ch)||s.rightsLedger.some(x=>x.region===region&&x.channel==='theater'&&x.holdback>=365))continue;s.laterOffer={region,channel:ch,start:Math.max(270,s.rightsLedger.find(x=>x.region===region&&x.channel==='theater')?.holdback||0),end:365,owner:'license',kind:'fixed',contract:'award-later',amount:mdRound(mdBase(s.finalRating)*MD_W[region]*.055*(1+Math.min(.3,.06*r.wins)))};break}if(s.laterOffer)break}}}
 else if(r.stage==='ceremony')awNext(r);else if(r.stage==='result')r.stage='done';update()
}
function awCurrentCeremony(){
 const f=F(),a=awState(f);if(!a)return null;
 const show=f.phase==='marketing'&&a.festival?.selected?awFestShow(a):awPending(f);
 const r=show?.[0]==='festival'?a.festival:a.rounds[show?.[0]];
 return r?.stage==='ceremony'?{f,show,r}:null
}
function awBegin(r){r.stage='ceremony';r.revealIndex=0;r.revealed=false}
function awNext(r){if(!r.revealed)return;r.revealIndex++;r.revealed=false;if(r.revealIndex>=Object.keys(r.categories).length)r.stage='result'}
let awTimer=null,awAudio=null;
function awSound(kind){
 if(typeof S==='undefined'||!S.sound||typeof window==='undefined')return;
 try{
  const A=window.AudioContext||window.webkitAudioContext;if(!A)return;
  awAudio??=new A();awAudio.resume().catch(()=>{});const a=awAudio,t=a.currentTime;
  // Procedural non-musical percussion / crowd claps, no prerecorded music.
  const n=kind==='roll'?32:24;
  for(let i=0;i<n;i++){
   const duration=kind==='roll'?.055:.12,b=a.createBuffer(1,Math.ceil(a.sampleRate*duration),a.sampleRate),v=b.getChannelData(0);
   for(let j=0;j<v.length;j++)v[j]=(Math.random()*2-1)*Math.exp(-j/v.length*5);
   const src=a.createBufferSource(),g=a.createGain(),filter=a.createBiquadFilter();filter.type='bandpass';filter.frequency.value=kind==='roll'?800:1800;filter.Q.value=.8;src.buffer=b;src.connect(filter);filter.connect(g);g.connect(a.destination);g.gain.value=kind==='roll'?.16:.10;
   src.start(t+(kind==='roll'?i*.09:i*.06+Math.random()*.07))
  }
 }catch(e){}
}
function awReveal(){
 const x=awCurrentCeremony();if(!x||x.r.revealed||awTimer)return;
 const {r}=x,index=r.revealIndex,root=document.querySelector('[data-aw-stage]');if(!root)return;
 if(S.sound){try{const A=window.AudioContext||window.webkitAudioContext;if(A){awAudio??=new A();awAudio.resume().catch(()=>{})}}catch(e){}}
 const cards=[...root.querySelectorAll('[data-aw-nominee]')],button=root.querySelector('[onclick="awReveal()"]');button.disabled=true;
 const label=root.querySelector('[data-aw-envelope]');label.textContent='후보 발표 중…';
 const times=[];cards.forEach((c,i)=>times.push(setTimeout(()=>{if(root.isConnected)c.style.visibility='visible'},i*240)));
 times.push(setTimeout(()=>{if(root.isConnected){label.textContent='봉투를 개봉합니다…';awSound('roll')}},Math.max(0,cards.length*240)));
 awTimer={r,times};times.push(setTimeout(()=>{
  awTimer=null;const now=awCurrentCeremony();if(!now||now.r!==r||r.revealIndex!==index||r.revealed)return;
  r.revealed=true;if(root.isConnected)awSound('clap');update()
 },4400))
}
function awSkip(){
 if(awTimer){awTimer.times.forEach(clearTimeout);awTimer=null}
 const x=awCurrentCeremony();if(!x)return;x.r.stage='result';x.r.revealIndex=Object.keys(x.r.categories).length;x.r.revealed=true;update()
}
function awStage(f,show,r){
 const keys=awOrder(Object.keys(r.categories)),k=keys[r.revealIndex],cat=r.categories[k];if(!cat)return mdBtn('전체 결과','awSkip()',false,'primary');
 const winner=cat.nominees.find(c=>c.id===cat.winner),favorite=cat.odds?.slice().sort((a,b)=>b.prob-a.prob)[0],upset=favorite&&favorite.id!==cat.winner;
 const style='<style>@keyframes awGold{0%{transform:scale(.96);opacity:.4}100%{transform:scale(1);opacity:1}}.aw-stage{border:1px solid #a98942;background:radial-gradient(ellipse at top,#34291c,#111 65%);padding:14px;border-radius:12px;color:#fff}.aw-stage .aw-winner{border:2px solid #e7be68;background:#3d301b;animation:awGold .55s ease-out}.aw-stage .aw-person{border:1px solid #665941;border-radius:8px;padding:10px;margin:7px 0;overflow-wrap:anywhere}.aw-stage button{min-height:44px}@media(prefers-reduced-motion:reduce){.aw-stage .aw-winner{animation:none}}</style>';
 let h=style+'<div class="aw-stage" data-aw-stage><p class="gold">'+(r.revealIndex+1)+' / '+keys.length+'</p><h2>'+esc(AW_CATS[k])+'</h2><p data-aw-envelope aria-live="polite">'+(r.revealed?'그리고 수상자는…':'후보 소개 및 봉투 개봉')+'</p>';
 h+=cat.nominees.map(c=>'<div data-aw-nominee class="aw-person '+(r.revealed&&c.id===cat.winner?'aw-winner':'')+'" style="visibility:'+(r.revealed?'visible':'hidden')+'"><b>'+esc(c.person||c.title)+'</b>'+(c.person?'<div>'+esc(c.title)+'</div>':'')+'<small>'+ (c.id==='player'?'우리 영화 · ':'')+Math.round((cat.odds?.find(z=>z.id===c.id)?.prob||0)*100)+'%'+(r.revealed&&c.id===cat.winner?' · 🏆 수상':'')+'</small></div>').join('');
 if(r.revealed){h+='<h3 aria-live="polite" class="gold">🏆 '+esc(winner?.person||winner?.title||'')+'</h3><p>'+esc(upset?'이변! 예상 1위 후보를 제치고 수상했습니다.':winner?.id==='player'?'관객석의 박수! 우리 영화가 수상했습니다.':'예상 선두가 트로피를 차지했습니다.')+'</p>'+mdBtn(r.revealIndex===keys.length-1?'전체 결과 보기':'다음 부문','awAdvance()',false,'primary')}
 else h+=mdBtn('후보 공개 · 봉투 개봉','awReveal()',false,'primary','data-aw-reveal');
 return h+mdBtn('연출 스킵 · 전체 결과','awSkip()')+'</div>'
}
function awTable(f,show,r){
 return Object.entries(r.categories||{}).map(([k,cat])=>'<div class="card"><b>'+AW_CATS[k]+'</b>'+cat.nominees.map(c=>{let p=(cat.odds||awOdds(f,show,k,r,cat.nominees.map(z=>z.id))).find(x=>x.id===c.id)?.prob||0;return '<p style="overflow-wrap:anywhere" class="'+(cat.winner===c.id?'gold':'')+'">'+(cat.winner===c.id?'🏆 ':'')+esc(c.title+(c.person?' · '+c.person:''))+(c.id==='player'?' · 우리 영화':'')+' · '+Math.round(p*100)+'%</p>'}).join('')+'</div>').join('')
}
function awPanel(f,show,r){
 const a=awState(f),s=mdState(f),fest=show[0]==='festival';
 let h='<section class="card" data-awards-v2><div class="eyebrow">AWARDS SEASON V2</div><h2>'+esc(show[1])+'</h2><p>'+esc(show[4])+' · '+AW_HEAD[r.event]+'</p><small>게임용 시즌 · 남녀 주연·조연 부문 분리</small>';
 if(r.stage==='brief'){
 if(fest)return h+'<p>경쟁 부문 초청 확률 '+Math.round(a.festival.prob*100)+'% · 프리미어 확정</p>'+mdBtn('경쟁 부문 후보 발표','awAdvance()',false,'primary')+'</section>';
 h+='<p>시상식 캠페인 가용 '+mdMoney(f,Math.max(0,Math.min(8-a.spent,s.budget-mdTotal(f))))+' · 누적 '+mdMoney(f,a.spent)+'</p><h3>예상 판세 (후보 발표 전)</h3>'+awOdds(f,show,show[3][0],r).slice(0,5).map(c=>{const past=AW_SHOW.filter(z=>z[2]<show[2]).reverse().map(z=>a.rounds[z[0]]?.predictions?.[show[3][0]]).find(Boolean),prior=past?.find(x=>x.id===c.id),delta=prior?Math.round((c.prob-prior.prob)*100):0;return '<div class="row"><span>'+esc(c.title)+'</span><b>'+Math.round(c.prob*100)+'%'+(prior?' ('+(delta>0?'+':'')+delta+'%p)':'')+'</b></div>'}).join('')+'<h3>캠페인 전략 선택</h3>'+AW_ACTIONS.slice(0,6).map((ac,i)=>mdBtn(ac[1]+' · '+mdMoney(f,ac[2]),'awAct('+i+')',!awCan(f,i))).join('')+'<details><summary>특정 부문 집중</summary>'+show[3].map(k=>mdBtn(AW_CATS[k]+' · '+mdMoney(f,AW_ACTIONS[6][2]),'awAct(6,"'+k+'")',!awCan(f,6))).join('')+'</details>';
 }else if(r.stage==='nominees'){h+='<h3>후보 명단 확정</h3><p>부문별 후보가 무대에서 순서대로 공개됩니다.</p>'+mdBtn('시상식 입장','awAdvance()',false,'primary')}
 else if(r.stage==='ceremony')h+=awStage(f,show,r);
 else if(r.stage==='result')h+='<h3>'+r.nominations+'개 후보 · '+r.wins+'개 수상</h3>'+awTable(f,show,r)+mdBtn('시상식 종료 · 다음 일정','awAdvance()',false,'primary');
 return h+'</section>'
}
function awSummary(f){const a=awState(f);if(!a||!mdState(f))return '';let rounds=AW_SHOW.filter(z=>a.rounds[z[0]]?.stage==='done'),nom=rounds.reduce((n,z)=>n+a.rounds[z[0]].nominations,0),wins=rounds.reduce((n,z)=>n+a.rounds[z[0]].wins,0);
 return '<section class="card" data-awards-summary><h3>시상식 레이스 · '+wins+'개 수상 / '+nom+'개 후보</h3><p>캠페인 '+money(a.spent*(mdState(f).snapshot.era||1))+' · 극장 추가 수요 최대 '+Math.round(a.pulse*100)+'%</p>'+ (a.festival?'<p>'+AW_FEST[a.festival.id][0]+' · '+(a.festival.selected?'경쟁 부문 '+(a.festival.wins||0)+'관왕':'선정 불발')+'</p>':'')+AW_SHOW.map(z=>{const r=a.rounds[z[0]];return '<p>'+esc(z[1])+' · '+(r?.stage==='done'?r.nominations+'후보 / '+r.wins+'수상':!awEligible(f,z[0])?'자격 없음':z[2]<=a.startMonth?'기존 저장 (경과)':'개봉 '+z[2]+'개월 차')+'</p>'}).join('')+ (f.phase==='done'?'<details><summary>전체 후보 및 수상 기록</summary>'+(a.festival?.selected&&a.festival.categories?'<h4>'+AW_FEST[a.festival.id][0]+'</h4>'+awTable(f,awFestShow(a),a.festival):'')+rounds.map(z=>'<h4>'+z[1]+'</h4>'+awTable(f,z,a.rounds[z[0]])).join('')+'</details>':'')+'</section>'
}
// Integration: one source of truth for tournament state, charge ledger and receipts.
const awOldFest=mdFestApply,awOldMarket=mdMarketHTML,awOldLock=mdLock,awOldMonth=mdMonth,awOldAdvance=bxAdvance,awOldRelease=mdReleaseHTML,awOldResult=mdResultHTML,awOldLater=mdLaterOffer;
mdFestApply=awFestPick;
mdMarketHTML=function(f){const a=awInit(f),h=awOldMarket(f);if(!a)return h;if(a.festival?.selected&&a.festival.stage!=='done')return awPanel(f,awFestShow(a),a.festival);let preview='';const st=mdState(f);if(st.stage==='plan'&&st.plan==='festival'&&!st.festival)preview='<section class="card"><h3>영화제 출품 가이드</h3><p>한 작품당 경쟁 프리미어 1회 · 선정 불발 시 플랫폼 개봉 전환</p>'+AW_FEST.map((z,i)=>'<p><b>'+z[0]+'</b> · '+z[1]+' · '+z[2].length+'개 시상 부문</p>').join('')+'</section>';return preview+h+(a.festival?'<section class="card"><h3>영화제 결과</h3><p>'+AW_FEST[a.festival.id][0]+' · '+(a.festival.selected?(a.festival.wins||0)+'관왕':'선정 불발 · 플랫폼 전환')+'</p></section>':'')};
mdLock=function(){const f=F(),a=awInit(f);if(a?.festival?.selected&&a.festival.stage!=='done')return;awOldLock();if(f.phase==='release'&&a?.festival?.wins&&!a.festival.pulsed){a.festival.pulsed=true;awBoost(f,a.festival.wins);update()}};
mdMonth=function(f){awInit(f);if(awPending(f))return;return awOldMonth(f)};
bxAdvance=function(f=F(),fast=false){awInit(f);if(awPending(f))return;return awOldAdvance(f,fast)};
mdReleaseHTML=function(f){awInit(f);const z=awPending(f);return z?awPanel(f,z,awRound(f,z)):awOldRelease(f)+awSummary(f)};
function awCareerHTML(){
 const films=S.history.filter(x=>awState(x)),board=new Map(),filmRows=[];
 for(const f of films){
   const a=awState(f),rounds=[...(a.festival?.categories?[a.festival]:[]),...Object.values(a.rounds)],tot={title:f.title,noms:0,wins:0,oscar:a.rounds.oscar?.wins||0};
   for(const r of rounds)for(const [k,c] of Object.entries(r.categories||{})){
    if(c.nominees.some(x=>x.id==='player'))tot.noms++;
    if(c.winner!=='player')continue;tot.wins++;
    const person=c.nominees.find(x=>x.id==='player')?.person;if(!person)continue;const key=k+'|'+person,rec=board.get(key)||{name:person,category:k,wins:0};rec.wins++;board.set(key,rec)
   }
   filmRows.push(tot)
 }
 if(!films.length)return '';
 return '<section class="card" data-awards-career><h3>명예의 전당 · 시상식 기록</h3><p>'+films.length+'편 · '+filmRows.reduce((n,x)=>n+x.noms,0)+'개 후보 · '+filmRows.reduce((n,x)=>n+x.wins,0)+'개 수상</p><h4>최다 수상 작품</h4>'+filmRows.sort((a,b)=>b.wins-a.wins||b.oscar-a.oscar||b.noms-a.noms).slice(0,10).map(x=>'<div class="row"><span>'+esc(x.title)+'</span><b>'+x.wins+'관왕 · 오스카 '+x.oscar+'</b></div>').join('')+'<h4>인물별 수상 기록</h4>'+[...board.values()].sort((a,b)=>b.wins-a.wins||a.name.localeCompare(b.name)).slice(0,20).map(x=>'<p>'+esc(x.name)+' · '+AW_CATS[x.category]+' '+x.wins+'회</p>').join('')+'</section>'
}
mdResultHTML=function(f){const career=typeof view!=='undefined'&&view==='history'&&[...S.history].sort((a,b)=>b.result.score-a.result.score)[0]===f?awCareerHTML():'';return career+awOldResult(f)+awSummary(f)};
mdLaterOffer=function(f){let r=awOldLater(f),a=awState(f);if(r&&a){let wins=Object.values(a.rounds).reduce((n,x)=>n+(x.wins||0),0);r.amount=mdRound(r.amount*(1+Math.min(.2,.035*wins)))}return r};

/* CINEMA LEGACY — Release & Studio Career V3.
 * Old film/box-office schemas remain readable. One financial ledger per film.
 * All money in the existing million-dollar game units. All competitors and reviews fictional.
 */
const CL_STUDIOS=['아틀라스 픽처스','모자이크 필름','랜턴 인디','크라운 클래식스','메리디언 엔터테인먼트','프리즘 아트하우스','오비트 글로벌','하버 스튜디오'];
const CL_TRAJECTORIES={
 burst:['초반 폭발형',1.32,.82,.92],word:['입소문 성장형',.78,1.20,1.22],
 prestige:['평단·시상식형',.83,1.12,1.16],cult:['컬트·팬덤형',.78,1.07,1.26],
 crash:['기대 미달·급락형',1.14,.72,.80],steady:['안정 장기형',.98,1.08,1.08],
 global:['글로벌 확산형',.91,1.13,1.12],normal:['일반 상영형',1,1,1]
};
const CL_ACTIONS=[
 {id:'hold',name:'현 전략 유지',cost:0,cap:1,demand:1,days:1,tip:'비용 없이 자연 입소문을 확인'},
 {id:'talk',name:'관객 추천 캠페인',cost:.35,cap:1.04,demand:1.13,days:2,tip:'만족도가 높은 관객의 입소문 활용'},
 {id:'screen',name:'상영관 추가 협상',cost:.85,cap:1.30,demand:1.05,days:2,tip:'높은 좌석 점유율에 대응'},
 {id:'critic',name:'감독 GV·평론 집중',cost:.45,cap:1.10,demand:1.14,days:3,tip:'평단 및 작품성 중심 관객 공략'},
 {id:'digital',name:'디지털 광고 집중',cost:.70,cap:1.04,demand:1.19,days:2,tip:'기대 대비 만족이 낮으면 효율 감소'},
 {id:'fan',name:'배우·팬 특별 상영',cost:.30,cap:1.12,demand:1.12,days:2,tip:'대표 연기와 팬덤을 활용'},
 {id:'region',name:'현지 시장 집중 확대',cost:.65,cap:1.32,demand:1.15,days:3,tip:'상영권이 있는 해외 지역 하나에 집중'},
 {id:'retreat',name:'비용 방어·상영 축소',cost:0,cap:.85,demand:.97,days:2,tip:'추가 지출 없이 상영관 축소'}
];
const clSum=a=>a.reduce((n,v)=>n+(Number(v)||0),0);
const clCopy=x=>JSON.parse(JSON.stringify(x));
const clStudio=()=>typeof S!=='undefined'&&S.studioV3?.version===3&&Array.isArray(S.studioV3.catalog)&&Array.isArray(S.studioV3.ledger)?S.studioV3:null;
const clRelease=f=>f?.releaseV3?.version===3?f.releaseV3:null;
function clModeAllowed(){return !F()||F().phase==='done'}
function clCreateStudio(name='Cinema Legacy Studios'){
 if(!clModeAllowed()||clStudio())return false;
 S.studioV3={version:3,name:String(name||'Cinema Legacy Studios').trim().slice(0,40)||'Cinema Legacy Studios',year:1,cash:300,debt:0,credit:100,reputation:50,serial:0,catalog:[],ledger:[],relations:{},genres:{},rivals:CL_STUDIOS.map((name,i)=>({name,id:i,wins:0,losses:0,ties:0,gross:0,points:0,films:0,last:''})),sequel:null,mode:'career'};
 return true
}
function clChooseMode(mode){if(!clModeAllowed()||!['single','career'].includes(mode))return;if(mode==='career'&&!clStudio())clCreateStudio();if(clStudio())clStudio().mode=mode;update()}
function clRenameStudio(){const c=clStudio();if(!c||!clModeAllowed())return;const n=document.querySelector('[data-cl-name]')?.value?.trim();if(n){c.name=n.slice(0,40);update()}}
const clMaxScale=budget=>({45:1,70:2,110:3,180:4})[budget]??1;
const clReserve=budget=>budget+[12,25,45,75,120][clMaxScale(budget)]+100;
const clCapital=c=>Math.max(0,c.cash)+Math.max(0,c.credit-c.debt);
function clCanStart(c,budget){return c&&!c.insolvent&&clCapital(c)>=clReserve(budget)+3}
function clAttach(f,c=clStudio()){
 if(!f||!c||c.mode!=='career'||f.studioV3||!clCanStart(c,f.budget))return false;
 const parent=c.catalog.find(x=>x.id===c.sequel);f.studioV3={version:3,id:'CL-'+(++c.serial),year:c.year,reserve:clReserve(f.budget),maxScale:clMaxScale(f.budget),parent:parent?.id||null,series:parent?.series||parent?.id||null,reputation:c.reputation,genreLevel:c.genres[f.genre]||0,settled:false};
 c.sequel=null;return true
}
function clCash(c,key,amount,label){
 if(!Number.isFinite(amount)||c.ledger.some(x=>x.key===key))return false;
 c.cash=mdRound(c.cash+amount);c.ledger.push({key,year:c.year,amount:mdRound(amount),label});
 if(c.cash<0){const loan=Math.min(-c.cash,Math.max(0,c.credit-c.debt));if(loan>0){c.cash=mdRound(c.cash+loan);c.debt=mdRound(c.debt+loan);c.ledger.push({key:key+':loan',year:c.year,amount:mdRound(loan),label:'신용 한도에서 자동 대출'})}}
 c.insolvent=c.cash<0||c.debt>c.credit;return true
}
function clRestructure(){const c=clStudio();if(!c||!clModeAllowed()||c.recapitalized||clCanStart(c,45)||!confirm('투자자에게 향후 흑자 순수익 25%를 지급하는 조건으로 $200M를 유치합니까? 평판은 8 감소합니다.'))return;
 if(clCash(c,'emergency-equity',200,'긴급 외부 투자 유치')){c.recapitalized=true;c.equity=.25;c.reputation=Math.max(0,c.reputation-8)}update()}
function clRepay(){const c=clStudio();if(!c||!clModeAllowed()||c.cash<=10||!c.debt)return;const amount=mdRound(Math.min(c.debt,c.cash-10));if(clCash(c,'repay:'+c.serial+':'+c.year+':'+c.ledger.length,-amount,'대출 원금 상환'))c.debt=mdRound(c.debt-amount);update()}
function clAbandon(f){const c=clStudio(),p=f?.studioV3;if(!c||!p||p.settled||f.phase==='done')return;
 const s=mdState(f),cost=mdRound((f.spent||0)+(f.productionCost||0)+(s?.locked?(d7BaseCost(f)+mdPlanCost(f).pp+mdPlanCost(f).other):s?.snapshot?d7BaseCost(f)+mdTotal(f):f.scenes?.length?d7BaseCost(f):0));
 if(clCash(c,p.id+':abandon',-cost,'제작 중단: '+(f.title||'미완성작')))c.reputation=Math.max(0,c.reputation-5);p.settled=true
}
function clLegacy(f){
 const b=bxState(f),s=mdState(f);if(!b||!Array.isArray(b.dna)||!f.result||!s?.finalRating)return null;
 const q=s.finalRating,awards=f.awards?.length||0,sig=(f.scenes||[]).filter(x=>x.signature).length;
 const potential=bxScore(q.crit*.39+q.aud*.24+b.dna[5]*.20+b.dna[9]*.17+Math.min(5,awards*.6+sig*.4));
 return {potential,initial:bxScore(q.crit*.48+q.aud*.32+b.dna[9]*.20),seed:s.seed,crit:q.crit,aud:q.aud,original:b.dna[5],fan:b.dna[9],sig,awards,profit:f.result.profit,gross:f.result.gross,checkpoints:[]}
}
function clMilestone(l,age){
 const old=l.checkpoints.find(x=>x.age===age);if(old)return old;
 const undervalued=l.profit<0&&l.crit>=79?4:0,noise=(mdHash(l.seed,'legacy:'+age)-.5)*(age===5?9:14);
 const score=bxScore(l.initial+(l.potential-l.initial)*(age===5?.65:1)+undervalued+(l.original>=85?2:0)+noise);
 const label=score>=92?'시대를 대표하는 명작':score>=85&&l.fan>=78?'컬트 클래식':score>=85?'장기 재평가 호평':score>=76?'장르의 스테디셀러':score>=65?'기록 보존작':'잊혀진 작품';
 const royalty=mdRound(Math.min(12,Math.max(0,(score-66)*.16+l.gross*.008)*(age===10?.8:1)));
 const r={age,score,label,royalty};l.checkpoints.push(r);return r
}
function clTick(c){
 const year=++c.year;let income=0;
 for(const x of c.catalog){const age=year-x.year;if(age<2||age>10)continue;
 const l=x.legacy;if(!l)continue;const annual=mdRound(Math.min(4,(l.gross*.004+Math.max(0,l.potential-65)*.045)*Math.pow(.85,age-2)));
 income+=annual;if(age===5||age===10){const event=clMilestone(l,age);income+=event.royalty;}
 }
 clCash(c,'year:'+year,mdRound(income-2-c.debt*.06),'연간 카탈로그 순수입 (운영비 2 및 이자 차감)')
}
function clWaitYear(){const c=clStudio();if(!c||!clModeAllowed()||!c.catalog.length||c.insolvent&&c.cash<0&&!c.catalog.some(x=>c.year-x.year<10))return;clTick(c);update()}
function clLegacyPreview(age){const f=F();if(f?.phase!=='done'||f.studioV3||![5,10].includes(age))return;const l=f.legacyV3||(f.legacyV3=clLegacy(f));if(!l)return;clMilestone(l,5);if(age===10)clMilestone(l,10);const h=S.history.find(x=>mdState(x)?.seed===mdState(f)?.seed&&x.title===f.title);if(h)h.legacyV3=clCopy(l);update()}
function clSelectSequel(id){const c=clStudio();if(!c||!clModeAllowed())return;c.sequel=c.catalog.some(x=>x.id===id)?id:null;update()}
function clCareerFinish(f){
 const c=clStudio(),p=f.studioV3;if(!c||!p||p.settled||!f.result)return;
 if(c.catalog.some(x=>x.id===p.id)||c.ledger.some(x=>x.key===p.id+':film')){p.settled=true;return}
 const r=f.result,b=bxState(f);if(!clCash(c,p.id+':film',r.profit,'영화 정산: '+f.title))return;
 if(c.equity&&r.profit>0)clCash(c,p.id+':equity',-mdRound(r.profit*c.equity),'투자자 이익 배분');
 const delta=mdCl(Math.round((f.crit-75)*.20+(f.audience-75)*.13+Math.min(4,(f.awards?.length||0)*.5)+mdCl(r.profit/Math.max(1,f.cost)*4,-7,5)),-10,7);
 c.reputation=mdCl(c.reputation+delta,0,100);c.genres[f.genre]=Math.min(10,(c.genres[f.genre]||0)+1);
 for(const id of new Set([f.director?.id,...(f.cast||[]).map(x=>x?.id),...Object.values(f.postV2?.contracts||{}).map(x=>x.id)].filter(id=>id&&id!=='house'&&!id.startsWith('rookie'))))c.relations[id]=Math.min(10,(c.relations[id]||0)+1);
 const record={id:p.id,year:p.year,title:f.title,genre:f.genre,profit:r.profit,cost:f.cost,gross:r.gross,awards:f.awards.length,legacy:clCopy(f.legacyV3),series:p.series||p.id,parent:p.parent,repDelta:delta,crit:f.crit};
 c.catalog.push(record);for(const x of b?.rivals||[]){const v=c.rivals[x.studio];if(!v)continue;v.films++;v.gross=mdRound(v.gross+x.gross);v.last=x.title;if(r.gross>x.gross)v.wins++;else if(r.gross<x.gross)v.losses++;else v.ties++;v.points=mdCl(v.points+(r.gross<x.gross?1:-1),-10,10)}
 p.settled=true;clTick(c);p.after={cash:c.cash,debt:c.debt,reputation:c.reputation,year:c.year,repDelta:delta}
}
function clDealFactor(f){
 const p=f.studioV3,c=clStudio();if(!p||!c)return 1;
 const recent=c.catalog.slice(-3),success=recent.length?recent.filter(x=>x.profit>0).length/recent.length:.5;
 return mdCl(.70+(p.reputation-50)*.003+(.15*(success-.5)),.48,.90)
}
const clOldRegionOffer=mdRegionOffer;
mdRegionOffer=function(f,r){const o=clOldRegionOffer(f,r);return o&&f.studioV3?{...o,fixed:mdRound(o.fixed*clDealFactor(f))}:o};
function clTrajectory(m){
 const d=m.dna,s=m.sat,e=m.expect;
 if(m.plan==='stream')return 'normal';
 if(e>=82&&s<e-12)return 'crash';
 if(d[7]>=84&&d[2]<79)return 'prestige';
 if(d[5]>=82&&d[9]>=76&&e<82)return 'cult';
 if(s>=79&&s>e+5)return 'word';
 if(d[6]>=82&&e>=80)return 'burst';
 if(d[11]>=81&&s>=75)return 'global';
 if(s>=76)return 'steady';return 'normal'
}
const clOldDemand=bxWeekDemand;
bxWeekDemand=function(m,r,w,seed){
 if(!m.trajectory||m.trajectory==='normal')return clOldDemand(m,r,w,seed);
 const age=w-m.offset-(m.regionDelay?.[r]||0);if(age<0||age>=26||m.remaining[r]<=0)return 0;
 const t=CL_TRAJECTORIES[m.trajectory],original=m.opening;
 // V2's demand cap is still the hard ceiling; real changes occur in opening, legs and region-specific effects.
 let adjusted={...m,opening:original*t[1],effects:m.effects.filter(e=>e.region===undefined||e.region===r)};
 let v=clOldDemand(adjusted,r,w,seed);
 if(age>0)v*=age<=4?t[2]:t[3];
 if(m.trajectory==='word'&&age<=4&&age>0)v=Math.max(v,m.cap[r]*original*.35);
 if(m.trajectory==='global'&&r>0&&age>=2&&age<=5)v*=1.08;
 return Math.min(m.remaining[r],v)
};
// Keep localized effects from boosting any other market, including when using the ordinary trajectory.
const clDemandV3=bxWeekDemand;
bxWeekDemand=function(m,r,w,seed){return clDemandV3(m.effects.some(e=>e.region!==undefined)?{...m,effects:m.effects.filter(e=>e.region===undefined||e.region===r)}:m,r,w,seed)};
const clOldBuild=bxBuildModels;
bxBuildModels=function(f,q,demand,led){
 const out=clOldBuild(f,q,demand,led),c=clStudio(),p=f.studioV3;
 for(let i=0;i<out.models.length;i++){let m=out.models[i];m.trajectory=clTrajectory(m);if(i){m.studio=i-1;m.moves=[];const rivalry=p&&c?.rivals[i-1];if(rivalry){let factor=1+mdCl(rivalry.points*.007,-.06,.06);m.cap=m.cap.map(v=>mdRound(v*factor));m.remaining=m.cap.slice()}}}
 return out
};
const clOldWeek=bxWeek;
function clRivalMoves(models,w,seed){
 const player=models[0];if(!player.trajectory)return;
 for(const m of models.slice(1)){if(!Array.isArray(m.moves)||m.moves.some(x=>x.week===w)||w-m.offset<1||w-m.offset>12||m.moves.length>=3||m.moves.at(-1)?.week>=w-2)continue;
  const last=m.history.at(-1)||0,ours=player.history.at(-1)||0;if(last<=.05||mdHash(seed,'cl-rival:'+m.id+':'+w)>.42)continue;
  let name,capacity,demand;if(last<ours*.7&&m.g===player.g){name='동일 장르 집중 광고';capacity=1.05;demand=1.13}else if(last>ours*1.25&&m.sat>=75){name='흥행세 활용 상영 확대';capacity=1.16;demand=1.06}else if(m.sat<m.expect-10){name='손실 방어 상영 축소';capacity=.84;demand=.96}else{continue}
  m.moves.push({week:w,name});m.effects.push({capacity,demand,until:w+2});
 }
}
bxWeek=function(models,w,seed,limits=null){clRivalMoves(models,w,seed);return clOldWeek(models,w,seed,limits)};
const clOldBid=mdBidScore;
mdBidScore=function(f,d){const base=clOldBid(f,d),p=f.studioV3;return p?mdCl(base+mdCl((p.reputation-50)*.06+p.genreLevel*.22,-3,5),0,100):base};
const clOldExposure=mdExposure;
mdExposure=function(f,d){const e=clOldExposure(f,d),p=f.studioV3,c=clStudio(),x=p?.parent&&c?.catalog.find(x=>x.id===p.parent);if(x){const repeat=c.catalog.filter(z=>z.series===x.series).length;e.awareness*=1+mdCl((x.crit-70)*.002+(x.profit>0?.025:0)-Math.max(0,repeat-2)*.015,-.03,.055)}return e};
function clReview(f){
 const s=mdState(f),b=bxState(f),q=s?.finalRating||s?.snapshot;if(!q||!b)return [];
 const a=q.stats,top=[...(f.performance||[])].sort((x,y)=>y.score-x.score)[0],sig=(f.scenes||[]).filter(x=>x.signature).length,crew=awCrew(f,'music'),rt=q.runtime||115,d=b.dna||bxDNA(f,q);
 const strength=(n,high,mid,low)=>n>=85?high:n>=72?mid:low;
 const rows=[
 ['프레임 저널',.55*q.crit+.25*a[0]+.20*d[5],strength(a[0],'주제 의식과 서사가 밀도 있게 맞물린다.','주제는 선명하지만 일부 장면의 밀도가 다르다.','주제 의식보다 산만한 서사가 앞선다.')+' '+strength(d[5],'독창적인 형식이 인상적이다.','익숙한 영화 문법을 활용한다.','새로운 해석의 여지는 적다.')],
 ['퍼포먼스 리뷰',.55*q.crit+.45*(top?.score||a[2]),top?nameKR(top.name)+'의 연기('+top.score+'점)가 '+strength(top.score,'이야기의 중심을 확실히 붙든다.','인물의 감정을 설득력 있게 전한다.','장면 몰입을 충분히 살리지 못한다.'):'앙상블의 완성도가 관람 인상을 좌우한다.'],
 ['컷 앤 사운드',.55*q.crit+.25*a[3]+.20*(crew?.ovr||a[0]),strength(a[3],'영상 연출과 편집 호흡이 정교하다.','일관된 연출이 이야기를 뒷받침한다.','연출의 기복이 집중을 방해한다.')+(crew?' '+crew.name+'의 음악이 후반 제작에 참여했다.':'')+(rt>145?' 긴 러닝타임은 진입 장벽이 될 수 있다.':'')],
 ['관객석 매거진',.6*q.aud+.4*a[1],strength(q.aud,'입소문을 부를 만한 대중적 매력이 있다.','장르 관객에게는 만족스러운 선택이다.','기대와 실제 관람 경험 사이에 간극이 있다.')+(sig?' 시그니처 장면 '+sig+'개가 기억에 남는다.':'')]
 ];
 return rows.map(([name,score,quote],i)=>({name,score:bxScore(score+(mdHash(s.seed,'cl-review:'+i)-.5)*8),quote}))
}
function clEnsure(f){
 const b=bxState(f),s=mdState(f);if(!b?.models||!s?.locked)return null;
 if(!clRelease(f))f.releaseV3={version:3,startWeek:b.week,decisions:[],reviews:clReview(f),spend:0,notices:[],rival:b.rivals.map((x,i)=>({i,weight:(x.g===b.models[0].g?30:0)+x.hype-4*Math.abs(bxOffset(f,x))})).sort((x,y)=>y.weight-x.weight)[0]?.i??0};
 return clRelease(f)
}
const clOldLock=bxLock;
bxLock=function(f){clOldLock(f);clEnsure(f)};
function clWeekOpen(f){
 const b=bxState(f),s=mdState(f),v=clEnsure(f);
 return !!v&&f.phase==='release'&&s.plan!=='stream'&&b.week<26&&!b.pending&&!s.laterOffer&&!awPending(f)&&!v.decisions.some(x=>x.week===b.week)&&b.models[0].remaining.some((x,i)=>x>.05&&b.week*7<b.limits[i])
}
function clQuote(f,id){
 const b=bxState(f),s=mdState(f),v=clRelease(f),a=CL_ACTIONS.find(x=>x.id===id);if(!b?.models||!s||!v||!a)return null;
 const m=b.models[0],row=b.rows.at(-1),d=b.dna,count=v.decisions.filter(x=>x.id===id&&x.week>=b.week-4).length;
 let fit=id==='talk'?m.sat/85:id==='screen'?(row?mdCl(row.occupancy/65,.40,1.2):.8):id==='critic'?d[7]/85:id==='fan'?d[9]/85:id==='digital'?mdCl((m.sat-m.expect+25)/25,.45,1.25):1;
 let region=id==='region'?m.remaining.map((x,i)=>({i,x:i>0&&b.week*7<b.limits[i]?x:0})).sort((a,z)=>z.x-a.x)[0]:null;
 let fatigue=1/(1+count*.40),cost=a.cost,rel=f.studioV3&&clStudio()?.relations[f.director?.id];if(id==='critic'&&rel>=2)cost=mdRound(cost*.9);
 let effect={capacity:1+(a.cap-1)*fit*fatigue,demand:1+(a.demand-1)*fit*fatigue,until:b.week+a.days};if(region?.x>0)effect.region=region.i;
 let allowed=(!region||region.x>0)&&b.spend+cost<=8.001&&mdCanSpend(f,cost);
 return {a,cost,effect,allowed,region:region?.x>0?MD_REG[region.i]:null,fit,fatigue}
}
function clProject(f,quote){
 const b=bxState(f),s=mdState(f);if(!quote||!quote.allowed)return null;
 function estimate(withEffect){let models=clCopy(b.models);if(withEffect)models[0].effects.push(quote.effect);let totals=Array(6).fill(0);for(let w=b.week;w<Math.min(26,b.week+Math.min(3,quote.a.days));w++){const row=bxWeek(models,w,s.seed,b.limits)[0];totals=totals.map((n,i)=>n+row.gross[i])}return totals}
 const a=estimate(false),z=estimate(true),diff=z.map((n,i)=>n-a[i]);const gross=clSum(diff),net=diff.reduce((n,x,i)=>{const r=s.rightsLedger.find(r=>r.channel==='theater'&&r.region===i);return n+(r&&r.kind!=='fixed'?x*MD_RENT[i]*(1-(r.fee||0)):0)},0);
 return {gross:mdRound(gross),net:mdRound(net-quote.cost)}
}
function clDecide(id,week){
 const f=F(),b=bxState(f),s=mdState(f),v=clEnsure(f);if(!clWeekOpen(f)||week!==b.week)return;
 const q=clQuote(f,id);if(!q?.allowed)return;const projection=clProject(f,q);
 if(!mdCharge(s,'cl-week:'+week,q.cost,0))return;
 b.spend=mdRound(b.spend+q.cost);v.spend=mdRound(v.spend+q.cost);b.models[0].effects.push(q.effect);
 v.decisions.push({week,id,name:q.a.name,cost:q.cost,region:q.region,projection,at:clSum(b.models[0].gross)});update()
}
// Additional natural incidents scored against real weekly performance, not a fresh random rating.
BX_EVENTS.push(
 ['초반 기대와 실제 만족의 간극','clOverhype',.32,4,9,.93,2],
 ['관객 리뷰의 추천 급증','clSurprise',.29,3,13,1.09,2],
 ['경쟁사의 맞불 캠페인','clCounter',.35,1,2,.94,2],
 ['평론가의 숨은 명작 추천','clHidden',.27,6,12,1.10,3],
 ['핵심 지역 좌석 부족','clBottleneck',.30,0,8,1.02,2],
 ['광고 소재 피로 누적','clFatigue',.32,9,3,.94,2],
 ['해외 관객의 뒤늦은 발견','clOverseas',.24,10,11,1.08,3],
 ['상영 감소에도 팬덤 유지','clCultLegs',.26,13,12,1.08,3]
);
const clOldConditions=bxConditions;
bxConditions=function(f,row){const conditions=clOldConditions(f,row),b=bxState(f),m=b.models[0],v=clRelease(f);
 if(!v)return conditions;
 const prev=b.rows.at(-2),foreign=clSum(row.gross.slice(1)),moves=b.models.slice(1).flatMap(z=>z.moves||[]);
 return {...conditions,clOverhype:b.week<=4&&m.expect-m.sat>=10,clSurprise:b.week<=8&&m.sat-m.expect>=6,clCounter:moves.some(z=>z.week===b.week-1&&z.name.includes('맞불')||z.week===b.week-1&&z.name.includes('동일 장르')),clHidden:b.week>=5&&b.dna[7]>=84&&row.total<15,clBottleneck:row.occupancy>=80&&clSum(m.remaining)>row.total,clFatigue:v.decisions.filter(x=>x.id==='digital'&&x.week>=b.week-4).length>=2,clOverseas:b.week>=4&&foreign>row.total*.45,clCultLegs:b.week>=6&&b.dna[5]>=80&&b.dna[9]>=76&&prev&&row.total>=prev.total*.75}
};

function clAudienceText(f){
 const b=bxState(f),m=b.models[0],row=b.rows.at(-1),prior=b.rows.at(-2),change=prior?.total?Math.round((row.total/prior.total-1)*100):null;
 return {text:!row?'첫 주 관객 반응을 기다리는 중입니다.':m.sat>=m.expect+6?'예상보다 좋은 관람 경험이 추천으로 이어지고 있습니다.':m.sat<m.expect-8?'높은 기대에 비해 관람 만족도가 낮아 이탈이 발생하고 있습니다.':m.sat>=78?'관객 만족도가 안정적으로 유지됩니다.':'관객층의 선택이 엇갈리고 있습니다.',change,notice:row&&prior&&change!==null?change>=15?'상영 2주 이상에서 흥행 반등':change<=-45?'주간 매출 급락 · 투자 회수 위험':'주간 매출 변동 '+(change>0?'+':'')+change+'%':''}
}
function clReviewHTML(f,v){
 const b=bxState(f),a=clAudienceText(f);
 return '<section class="card" data-cl-reviews><h3>평론과 관객의 목소리</h3><small>게임용 가상 매체 · 실제 완성 점수와 촬영 결과에 근거</small>'+v.reviews.map(x=>'<p><b>'+esc(x.name)+' · '+x.score+'/100</b><br>'+esc(x.quote)+'</p>').join('')+'<p class="gold">'+esc(a.text)+'</p>'+(a.notice?'<p>'+esc(a.notice)+'</p>':'')+'<details><summary>관객층별 기대와 만족</summary>'+b.audiences.map((x,i)=>'<p>'+esc(MD_TARGETS[i])+' · 기대 '+x.expect+' / 만족 '+x.satisfaction+' · '+(x.satisfaction-x.expect>=5?'추천 확산':x.satisfaction-x.expect<=-5?'이탈 위험':'안정')+'</p>').join('')+'</details></section>'
}
function clWeeklyHTML(f,v){
 const b=bxState(f),s=mdState(f),m=b.models[0],row=b.rows.at(-1),chosen=v.decisions.find(x=>x.week===b.week),rival=b.rivals[v.rival],rm=b.models[v.rival+1],remaining=Math.max(0,Math.min(8-b.spend,s.budget-mdTotal(f)));
 let h='<section class="card" data-cl-weekly><h2>개봉 '+(b.week<26?b.week+1+'주 차':'후속 정산')+' · 흥행 전략실</h2><p class="gold">흥행 성향 · '+esc(CL_TRAJECTORIES[m.trajectory]?.[0]||'기존 흥행 모형')+'</p><p>현장 대응 잔여 '+money(remaining)+' · 지출 '+money(v.spend)+' · 미도달 수요 '+money(clSum(m.remaining))+'</p>';
 if(row)h+='<div class="grid"><div class="card"><small>지난 주 세계 매출</small><b>'+money(row.total)+'</b></div><div class="card"><small>좌석 점유율</small><b>'+row.occupancy+'%</b></div></div>';
 if(rival&&rm){const moves=b.models.slice(1).flatMap(x=>(x.moves||[]).filter(z=>z.week>=b.week-2).map(z=>CL_STUDIOS[x.studio]+' · '+z.name));h+='<div class="card"><h3>라이벌 · '+esc(CL_STUDIOS[rival.studio])+'</h3><p>'+esc(rival.title)+' · '+esc(rival.genre)+'</p><div class="row"><span>우리 영화 누적</span><b>'+money(clSum(m.gross))+'</b></div><div class="row"><span>라이벌 누적</span><b>'+money(clSum(rm.gross))+'</b></div>'+moves.slice(0,4).map(x=>'<small style="display:block">'+esc(x)+'</small>').join('')+'</div>'}
 if(b.rows.length){const rows=b.rows.slice(-6),max=Math.max(.01,...rows.map(x=>x.total));h+='<details open><summary>최근 6주 세계 흥행 추이</summary>'+rows.map((x,i)=>'<div class="row"><small>'+ (b.week-rows.length+i+1)+'주</small><b>'+money(x.total)+'</b></div><div class="bar"><span style="width:'+Math.max(0,Math.min(100,x.total/max*100))+'%"></span></div>').join('')+'</details>'}
 if(clWeekOpen(f)){h+='<h3>이번 주 의사결정 (선택 1회)</h3><small>미선택 시 현 전략 유지. 예측은 향후 1~3주의 극장 수입 변화이며 돌발 이벤트·MG 회수 기준은 반영하지 않습니다.</small>';
  for(const a of CL_ACTIONS){const q=clQuote(f,a.id),est=clProject(f,q);h+='<div class="card" data-cl-action="'+a.id+'"><div class="row"><b>'+esc(a.name)+'</b><b>'+money(q.cost)+'</b></div><small>'+esc(a.tip+(q.region?' · '+q.region:'')+(q.fatigue<1?' · 반복 피로':'') )+'</small>'+(est?'<p>예상 세계 매출 증분 '+money(est.gross)+' · 비용 차감 배급 수입 변화 '+money(est.net)+'</p>':'<p class="muted">예산·판권 또는 상영 조건 미충족</p>')+mdBtn('이 전략 선택','clDecide("'+a.id+'",'+b.week+')',!q.allowed)+'</div>'}
 }else if(chosen)h+='<p data-cl-selected role="status">이번 주 선택 확정 · '+esc(chosen.name)+' · '+money(chosen.cost)+'</p>';
 else if(b.pending)h+='<p>기존 돌발 이벤트를 먼저 해결하세요.</p>';else h+='<p>현재는 추가 극장 대응이 가능하지 않습니다.</p>';
 if(v.decisions.length)h+='<details><summary>주간 전략 기록 '+v.decisions.length+'회</summary>'+v.decisions.slice().reverse().map(x=>'<p>'+(x.week+1)+'주 · '+esc(x.name)+' · '+money(x.cost)+'</p>').join('')+'</details>';
 if(!b.pending&&!s.laterOffer)h+=mdBtn(b.week<26&&s.plan!=='stream'?'전략실에서 다음 주로':'전략실에서 다음 달로','month()',false,'primary');
 return h+'</section>'
}
const clOldRelease=bxReleaseHTML;
bxReleaseHTML=function(f){const v=clEnsure(f);if(!v)return clOldRelease(f);return clWeeklyHTML(f,v)+clReviewHTML(f,v)+clOldRelease(f)};
const clOldFinish=mdFinish;
mdFinish=function(f){const was=f.phase;clOldFinish(f);if(was==='done'||f.phase!=='done')return;
 f.legacyV3=clLegacy(f);if(f.studioV3&&f.legacyV3)clCareerFinish(f);
 const h=S.history.find(x=>x.title===f.title&&mdState(x)?.seed===mdState(f)?.seed);if(h){h.legacyV3=clCopy(f.legacyV3);if(f.studioV3)h.studioV3=clCopy(f.studioV3)}
};
function clLegacyHTML(f){
 const l=f.legacyV3||clLegacy(f);if(!l)return '';
 const c=clStudio(),p=f.studioV3,x=p&&c?.catalog.find(z=>z.id===p.id),v=x?.legacy||l;
 let h='<section class="card" data-cl-legacy><h3>영화 유산 및 재평가</h3><p>개봉 당시 평가 '+v.initial+' · 장기 잠재력 '+v.potential+'</p>';
 for(const age of [5,10]){const event=v.checkpoints.find(z=>z.age===age);h+=event?'<p><b>'+age+'년 · '+esc(event.label)+' · '+event.score+'/100</b>'+(x?' · 재개봉·판권 순수입 '+money(event.royalty):'')+'</p>':'<p>'+age+'년 평가 '+(x?'· 커리어 '+(x.year+age)+'년 차 도달 시 자동 평가':'· 아직 미평가')+'</p>'}
 if(!p&&typeof F==='function'&&f===F())h+=mdBtn('5년 후 재평가','clLegacyPreview(5)',!!v.checkpoints.find(z=>z.age===5))+mdBtn('10년 후 재평가','clLegacyPreview(10)',!!v.checkpoints.find(z=>z.age===10));
 if(p?.after)h+='<p>제작사 평판 변화 '+(p.after.repDelta>=0?'+':'')+p.after.repDelta+' · 결산 당시 현금 '+money(p.after.cash)+' · 부채 '+money(p.after.debt)+'</p>';
 return h+'</section>'
}
const clOldResult=mdResultHTML;
mdResultHTML=function(f){return clOldResult(f)+clLegacyHTML(f)};
function clStudioHTML(){
 const c=clStudio(),open=clModeAllowed();let h='<section class="card" data-cl-studio><h2>제작사 커리어</h2>';
 h+=mdBtn('단편 플레이'+(!c||c.mode==='single'?' · 선택됨':''),'clChooseMode("single")',!open,(!c||c.mode==='single')?'primary':'')+mdBtn('제작사 커리어'+(c?.mode==='career'?' · 선택됨':''),'clChooseMode("career")',!open,c?.mode==='career'?'primary':'');
 if(!c)return h+'<p>선택 시 초기 자본 $300M과 신용 한도 $100M의 독립 제작사를 시작합니다. 기존 영화 기록은 유지됩니다.</p></section>';
 h+='<h3>'+esc(c.name)+' · '+c.year+'년 차</h3><div class="grid"><div class="card"><small>현금</small><b class="big">'+money(c.cash)+'</b></div><div class="card"><small>부채</small><b>'+money(c.debt)+'</b></div><div class="card"><small>평판</small><b>'+c.reputation+'/100</b></div><div class="card"><small>제작 가능 자본</small><b>'+money(clCapital(c))+'</b></div></div>';
 if(c.insolvent)h+='<p class="gold">신용 여력 소진 · 단편 모드는 이용 가능. 카탈로그 수입 및 대출 상환으로 복구될 수 있습니다.</p>';if(open&&!clCanStart(c,45)&&!c.recapitalized)h+=mdBtn('긴급 투자 유치 $200M · 향후 흑자 수익 25% 배분','clRestructure()');if(c.equity)h+='<p>외부 투자자 이익 배분 '+Math.round(c.equity*100)+'%</p>';
 if(open){h+='<label>제작사 이름<input data-cl-name maxlength="40" value="'+esc(c.name)+'"></label>'+mdBtn('이름 변경','clRenameStudio()')+mdBtn('대출 원금 상환','clRepay()',!c.debt||c.cash<=10)+mdBtn('1년 경과 · 카탈로그 정산','clWaitYear()',!c.catalog.length);
 if(c.mode==='career'){h+='<small>커리어 판권 선판매 견적은 제작사의 평판과 최근 수익성에 따라 할인됩니다.</small><p>신규 프로젝트 자금 유보 한도 (실제 지출은 결산 때 한 번만 반영)</p>'+[45,70,110,180].map(n=>'<small style="display:block">'+money(n)+' 배우 예산 · '+money(clReserve(n))+' 유보 · '+(clCanStart(c,n)?'제작 가능':'자본 부족')+'</small>').join('')}
 }
 if(c.catalog.length){h+='<details open><summary>제작사 필모그래피 '+c.catalog.length+'편</summary>'+c.catalog.slice().reverse().map(x=>'<div class="card"><b>'+esc(x.title)+'</b><p>'+x.year+'년 · '+esc(x.genre)+' · 손익 '+money(x.profit)+' · 수상 '+x.awards+'회</p>'+x.legacy.checkpoints.map(k=>'<p>'+k.age+'년 · '+esc(k.label)+' · '+k.score+'</p>').join('')+(open&&c.mode==='career'?mdBtn(c.sequel===x.id?'속편 기획 선택됨':'이 작품의 속편 기획','clSelectSequel("'+x.id+'")',c.sequel===x.id):'')+'</div>').join('')+'</details>'}
 if(c.sequel)h+='<p class="gold">다음 작품: '+esc(c.catalog.find(x=>x.id===c.sequel)?.title||'')+'의 속편'+mdBtn('독립 작품으로 변경','clSelectSequel("")')+'</p>';
 h+='<details><summary>경쟁 제작사 통산 대결</summary>'+c.rivals.map(x=>'<p>'+esc(x.name)+' · 우리 영화 '+x.wins+'승 '+x.losses+'패 '+x.ties+'무'+(x.last?' · 최근 경쟁작 '+esc(x.last):'')+'</p>').join('')+'</details><details><summary>장르 경험 및 협업 관계</summary>'+Object.entries(c.genres).map(([k,v])=>'<p>'+esc(k)+' · '+v+'편</p>').join('')+Object.entries(c.relations).sort((a,b)=>b[1]-a[1]).slice(0,12).map(([id,n])=>'<p>'+esc(nameKR((actor(id)||dir(id)||POST_CREW_MAP.get(id))?.name||id))+' · 협업 '+n+'회</p>').join('')+'</details><details><summary>제작사 현금 장부</summary>'+c.ledger.slice(-20).reverse().map(x=>'<p>'+x.year+'년 · '+esc(x.label)+' · '+money(x.amount)+'</p>').join('')+'</details>';
 return h+'</section>'
}
// Main game functions are declared in the inline script after this asset. Install only after it has loaded.
function clInstallUI(){
 if(clInstallUI.done)return;clInstallUI.done=true;
 const oldGame=game,oldStart=start,oldNew=newProduction,oldScale=d7ChooseScale;
 game=function(){const f=F(),h=oldGame();return !f||f.phase==='done'?clStudioHTML()+h:f.studioV3?'<section class="card" data-cl-project><b>커리어 '+esc(clStudio()?.name||'제작사')+' · '+f.studioV3.year+'년 · 자금 유보 '+money(f.studioV3.reserve)+'</b><small>중도 포기 시 이미 사용한 비용은 제작사 장부에 반영됩니다.</small></section>'+h:h};
 start=function(){const c=clStudio(),career=c?.mode==='career',budget=Number(document.getElementById('budget')?.value);if(career&&!clCanStart(c,budget)){alert('제작사 자금 부족: 더 작은 배우 예산을 선택하거나 단편 모드로 전환하세요.');return}
  const prior=F();oldStart();const f=F();if(career&&f&&f!==prior){clAttach(f,c);update()}
 };
 newProduction=function(){const prior=F();oldNew();if(prior&&F()!==prior&&prior.phase!=='done'){clAbandon(prior);update()}};
 d7ChooseScale=function(i){const p=F()?.studioV3;if(p&&i>p.maxScale){alert('커리어 자금 유보 한도에 맞는 제작 규모를 선택하세요.');return}return oldScale(i)};
 if(typeof render==='function')render()
}
if(typeof document!=='undefined'&&typeof document.addEventListener==='function')document.addEventListener('DOMContentLoaded',clInstallUI,{once:true});
