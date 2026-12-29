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
 if(bxState(f))v6Rate(f,s.snapshot,crit);let rec=mdRecommend(f);s.target=rec[0];s.secondary=rec[1];s.goal=rec[0]===2?0:[1,6].includes(rec[0])?2:1;s.plan=rec[0]===2?'festival':rec[0]===6?'wide':'platform';s.month=s.goal===2?7:10;if(bxState(f))bxPrepare(f)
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
 else if(key==='plan'&&mdOffer(s)?.plans.includes(val)){if(s.festival?.selected&&val==='stream')return mdNotice(s,'선정된 영화제 프리미어 이후 극장 개봉을 유지하세요.');s.plan=val}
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
function mdReady(f){let s=mdState(f),o=mdOffer(s);if(!o||!o.plans.includes(s.plan)&&!(s.plan==='platform'&&s.festival&&!s.festival.selected)||s.pending!=null)return '개봉 방식을 확인하세요.';if(mdTotal(f)>s.budget+.001||s.selected==='SELF'&&mdTotal(f)>8)return '예산 한도 초과';if(mdCampaignCost(s)<MD_MIN[s.plan]-.001)return '선택 개봉 방식의 최소 홍보비를 충족하세요.';if(s.plan==='festival'&&!s.festival?.selected)return '영화제 선정 또는 플랫폼 전환이 필요합니다.';if(s.plan==='hybrid'&&!Object.values(s.followups).some(z=>z.channel==='svod'&&o.regions.includes(z.region)))return '단기 스트리밍 지역·계약을 선택하세요.';if(!mdBuildLedger(f))return '권리 중복 또는 창구 충돌';return ''}
function mdLock(){let x=mdCurrent();if(!x||x.s.stage!=='plan')return;const {f,s}=x,err=mdReady(f);if(err)return mdNotice(s,err);if(mdEventCheck(f,'campaign')){update();return}if(mdEventCheck(f,'release')){update();return}
 const led=mdBuildLedger(f);if(!led)return;const before=JSON.stringify(f.stats);f.marketing=s.goal;styleFinishStage(f,'market',s.goal);const vals=applyDirectorTraitStage(f,'market',s.goal,[s.snapshot.crit,s.snapshot.aud,s.snapshot.hype]);[f.crit,f.audience,f.hype]=vals;s.finalRating={...s.snapshot,crit:f.crit,aud:f.audience,hype:f.hype};if(bxState(f)&&s.snapshot.v6Raw!=null){v6Rate(f,s.finalRating,s.snapshot.v6Raw+(f.crit-s.snapshot.crit));f.crit=s.finalRating.crit} s.productionFinal=mdRound(f.spent+d7BaseCost(f)+(f.productionCost||0));
 const demand=mdDemand(f,led,.8+.35*mdHash(s.seed,'market-demand'),s.finalRating);const releaseDate=new Date(Date.UTC(s.year,s.month-1,1+(s.week-1)*7));const calendar=s.campaigns.map(x=>({id:x.id,start:new Date(releaseDate.getTime()-Math.max(MD_C.get(x.id).days, x.id==='teaser'?56:x.id==='trailer'?28:7)*86400000).toISOString().slice(0,10),days:MD_C.get(x.id).days}));s.releasePlan={year:s.year,month:s.month,week:s.week,releaseDate:releaseDate.toISOString().slice(0,10),calendar,strategy:s.plan,regions:led.filter(x=>x.channel==='theater').map(x=>x.region),window:mdOffer(s).window,competition:mdCompetitors(f),curve:MD_DATA.releasePlans[s.plan].curve.slice(),demand,monthly:mdMonthly(f,demand,led),seed:s.seed,remainingDemand:demand.gross};
 s.rightsLedger=led;s.locked=true;s.stage='release';s.cost=mdPlanCost(f);f.marketingCost=mdRound((s.cost.pp+s.cost.other)*s.snapshot.era);f.cost=mdRound(s.productionFinal+f.marketingCost);f.pattern=MD_DATA.releasePlans[s.plan].name;f.contract=null;f.contractRevenue=0;s.grossByRegion=Array(6).fill(0);s.awardEligibility={festival:s.festival?.selected?s.festival.code:null,oscar:s.plan!=='stream'&&led.some(x=>x.region===0&&x.channel==='theater'&&x.end>=7),theater:s.plan!=='stream'};s.advance=mdRound((s.plan==='stream'?mdOffer(s).license:mdOffer(s).mg)*s.snapshot.era);if(bxState(f))bxLock(f);s.releasePlan.awardEligibility=s.awardEligibility;s.releasePlan.rightsLedger=led;f.phase='release';if(JSON.stringify(f.stats)!==before)throw Error('Marketing V2 must not change final scores');update()}
function mdLaterOffer(f){const s=mdState(f);if(s.plan==='stream'||s.laterDone||f.months.length<4)return null;for(const ch of (s.year>=2015?['svod','tv','home']:['tv','home']))for(let r=0;r<6;r++){if(s.rightsLedger.some(x=>x.region===r&&x.channel===ch))continue;const t=s.rightsLedger.find(x=>x.region===r&&x.channel==='theater'),start=Math.max(120,t?.holdback||0),value=mdRound(mdBase(s.finalRating)*MD_W[r]*(ch==='svod'?.14:ch==='tv'?.06:.08)*(.75+.5*mdHash(s.seed,'later'+r+ch)));return {region:r,channel:ch,start,end:365,owner:'license',kind:'fixed',contract:'later',amount:value}}return null}
function mdLaterChoice(i){let f=F(),s=mdState(f);if(!s?.locked||f.phase!=='release'||![0,1].includes(i)||!s.laterOffer)return;if(i===0&&!mdAddRight(s.rightsLedger,s.laterOffer))return;s.laterDone=true;s.laterOffer=null;update()}
function mdMonth(f){if(bxState(f)?.stage==='release'&&!bxState(f).committing)return bxAdvance(f);const s=mdState(f);if(!s?.locked||f.phase!=='release'||f.months.length>=12||s.laterOffer)return;let i=f.months.length,row=s.releasePlan.monthly[i],text=i===0?'첫 관객 평가 '+f.audience+'% · '+f.pattern:'배급 일정 및 지역별 실적 정산';const awardIndex=bxState(f)?(i===2?6:i===4?9:-1):i;if(!awState(f)&&(awardIndex===6||awardIndex===9)){let eligible=awardIndex===6?!!s.awardEligibility.festival:s.awardEligibility.oscar;if(eligible){const name=awardIndex===6?s.festival.name:'아카데미',st=d7State(f),same=awardIndex!==6||st?.festival===s.awardEligibility.festival;let chance=clamp((f.crit-65)*2,0,72);if(same)chance=d7AwardChance(f,chance,awardIndex);if(mdHash(s.seed,'award'+i)*100<chance){let top=svAwardCandidate(f);if(top)f.awards.push(name+' · '+(top.slot<2?'주연상':'조연상')+' · '+top.name);if(f.crit>90&&mdHash(s.seed,'picture'+i)<.55)f.awards.push(name+' · 작품상');text='수상 소식 · 다음 달 일부 수요가 이달로 이동';if(bxState(f))bxAwardPulse(f);else if(i<11)for(let r=0;r<6;r++){let move=mdRound(Math.min(row[r]*.2,s.releasePlan.monthly[i+1][r]));row[r]=mdRound(row[r]+move);s.releasePlan.monthly[i+1][r]=mdRound(s.releasePlan.monthly[i+1][r]-move)}}else text='시상식 결과 · 미수상'}else text='해당 경쟁부문 출품/극장 자격 없음'}
 for(let r=0;r<6;r++)s.grossByRegion[r]=mdRound(s.grossByRegion[r]+row[r]);let gross=mdRound(row.reduce((a,b)=>a+b,0));f.months.push({gross,text,regions:row.slice()});if(f.months.length===4&&!s.laterDone){s.laterOffer=mdLaterOffer(f);if(!s.laterOffer)s.laterDone=true}s.releasePlan.remainingDemand=Math.max(0,mdRound(s.releasePlan.demand.gross-f.months.reduce((a,b)=>a+b.gross,0)));if(f.months.length===12)mdFinish(f);update()}
function mdFinish(f){const s=mdState(f);if(!s?.locked||f.phase==='done'||f.months.length!==12||awPending(f))return;
 let r=mdSettlement(f,s.grossByRegion,s.rightsLedger);s.settlement=r;s.stage='done';if(bxState(f))bxFinalize(f,r);const score=f.stats.reduce((a,b)=>a+b,0),top=[...f.performance].sort((a,b)=>b.score-a.score)[0];let label=score>=445?'MASTERPIECE':r.gross>(bxState(f)?700:eraMoney(700,f))?'BOX OFFICE MONSTER':f.awards.length>=3?'AWARD SWEEPER':r.profit<0&&f.crit>=85?'BEAUTIFUL FAILURE':['platform','festival'].includes(s.plan)&&r.profit>0&&f.audience>=80?'SLEEPER HIT':score>=390?'DISTINGUISHED FILM':'STUDIO RELEASE';
 f.cost=r.producerCost;f.contractRevenue=r.rights;f.contracts=s.rightsLedger.filter(z=>z.channel!=='theater'||z.kind==='fixed').map(z=>({name:MD_REG[z.region]+' · '+z.channel,revenue:mdRound((z.amount||0)*s.snapshot.era)}));f.result={gross:r.gross,profit:r.profit,score,rights:r.rights,label,top};f.phase='done';S.history.unshift(JSON.parse(JSON.stringify(f)))}
const mdBtn=(label,call,disabled=false,cls='',attr='')=>'<button type="button" class="full '+cls+'" style="white-space:normal;overflow-wrap:anywhere;max-width:100%" '+(disabled?'disabled ':'')+(attr?attr+' ':'')+'onclick="'+esc(call)+'">'+esc(label)+'</button>';
const mdSelect=(label,key,opts,val)=>'<label style="display:block;margin:8px 0">'+esc(label)+'<select data-md-field="'+key+'" onchange="mdSet(\''+key+'\','+(key==='plan'?'this.value':'+this.value')+')" style="width:100%">'+opts.map(([v,n])=>'<option value="'+esc(v)+'" '+(String(v)===String(val)?'selected':'')+'>'+esc(n)+'</option>').join('')+'</select></label>';
function mdMoney(f,v){return money(mdRound(v*mdState(f).snapshot.era))}
function mdMarketHTML(f){const s=mdState(f);if(!s?.snapshot)return '<section class="card"><h3>배급 브리핑을 준비하는 중입니다.</h3></section>';const q=s.snapshot;
 let h='<section class="card" data-marketing-v2><h2>마케팅 및 배급 V2</h2><p class="muted">완성된 영화의 점수는 잠겨 있습니다. 계약·개봉·관객 도달만 바뀝니다.</p><div class="grid"><div class="card"><small>평론 예상</small><b class="big">'+q.crit+'%</b></div><div class="card"><small>관객 예상</small><b class="big">'+q.aud+'%</b></div></div><p>완성 점수 '+q.stats.join(' / ')+' · '+q.runtime+'분 · '+esc(q.identity.join(' · ')||genreLabel(f))+'</p><p>제작 누적비 '+money(q.cost)+' · '+(bxState(f)?'시대 통합 시장':'개봉 시장 '+s.year+'년')+'</p>';
 if(s.notice)h+='<p class="gold" role="status">'+esc(s.notice)+'</p>';
 if(s.stage==='brief'){if(bxState(f))h+='<div class="card"><h3>인근 개봉 경쟁작</h3>'+bxMarketRivals(f).map(x=>'<p>'+esc(x.title+' · '+x.genre+' · '+x.releaseMonth+'월 '+x.week+'주 · 기대 '+x.hype)+'</p>').join('')+'<small>개봉 일정을 조정해 경쟁을 피할 수 있습니다.</small></div>';h+=(bxState(f)?'<p>시대 통합 시장 · 모든 시대의 배급사와 홍보 창구</p>':mdSelect('개봉 시장 연도 (배우 연도 룰렛과 별개)','year',Array.from({length:37},(_,i)=>[1990+i,1990+i+'년']),s.year))+mdSelect('개봉 월','month',Array.from({length:12},(_,i)=>[i+1,(i+1)+'월']),s.month)+mdSelect('개봉 주','week',Array.from({length:4},(_,i)=>[i+1,(i+1)+'주']),s.week)+mdSelect('주 관객','target',MD_TARGETS.map((v,i)=>[i,v]),s.target)+mdSelect('보조 관객','secondary',MD_TARGETS.map((v,i)=>[i,v]),s.secondary)+mdSelect('홍보 예산 한도','budget',[8,16,30,45].map(v=>[v,mdMoney(f,v)]),s.budget)+mdBtn('배급사 입찰 요청','mdBid()',false,'primary')+(bxState(f)?'<small>배우 카드 연도와 개봉 시즌은 별개입니다.</small>':'<small>시대별 실제 활동 범위로 업체 및 디지털 캠페인을 제한합니다.</small>')+'</section>';return h}
 if(s.stage==='offers'){h+=mdSelect('개봉 월 · ±4주 무료 조정 1회','month',Array.from({length:12},(_,i)=>[i+1,(i+1)+'월']),s.month);h+='<h3>배급사 제안</h3><p>계열사의 동일 권리 중복 입찰 제한 · 거절 여부 고정</p>';for(const o of s.offers){const d=bxState(f)?(MD_D.get(o.id)||MD_SELF):mdProfile(MD_D.get(o.id)||MD_SELF,s.year),tier=mdTier(d);h+='<div class="card" data-md-offer="'+esc(o.id)+'"><div class="row"><b>'+esc(mdName(d,s.year))+'</b><small>'+tier[0]+' · '+tier[1]+'</small></div><p>'+esc(d.special)+'</p><small>적합 '+Math.round(mdFit(f,d)*100)+' · '+esc(o.regions.map(r=>MD_REG[r]).join(' · '))+'</small><p>'+(d.scope==='stream'?'확정 라이선스 '+mdMoney(f,o.license):'수수료 '+Math.round(o.fee*100)+'% · 최소 보장금 '+mdMoney(f,o.mg)+' · 배급사 홍보비 회수 상한 '+mdMoney(f,o.pa)+' · '+o.window+'일 창구')+'</p><details><summary>능력치 · 장르 적성 · 지역망</summary>'+MD_DATA.axes.map((v,i)=>'<div class="row"><span>'+esc(v)+'</span><b>'+d.stats[i]+'</b></div>').join('')+'<p>'+esc(MD_DATA.genreNames.map((v,i)=>v+' '+d.genres[i]).join(' · '))+'</p><p>'+esc(MD_REG.map((v,i)=>v+' '+d.access[i]).join(' · '))+'</p><p>'+esc(d.films)+'</p></details>'+mdBtn('이 제안으로 계약 준비','mdChoose('+JSON.stringify(o.id)+')',false,'primary')+'</div>'}
 h+=mdBtn('추가 문의 1회 · '+mdMoney(f,.25)+' · 3일','mdRequery()',s.requery||!mdCanSpend(f,.25))+'</section>';return h}
 if(s.stage!=='plan')return h+'</section>';
 const o=mdOffer(s),d=mdDistributor(s),c=mdPlanCost(f),ex=mdExposure(f,d),err=mdReady(f),ledger=mdBuildLedger(f);
 h+='<div class="card"><h3>'+esc(mdName(d,s.year))+'</h3><p>'+(d.scope==='stream'?'확정 라이선스 '+mdMoney(f,o.license):'수수료 '+Math.round(o.fee*100)+'% · 최소 보장금 '+mdMoney(f,o.mg)+' · 창구 '+o.window+'일')+'</p>';if(d.id!=='SELF'&&d.scope!=='stream')h+='<p>계약 방식: '+(s.contractType==='mg'?'최소 보장금 지급 후 수익 회수':'서비스 배급형')+'</p>'+mdBtn('서비스 배급 · 최소 보장금 없음','mdContractType("service")',s.negotiated||s.contractType==='service')+mdBtn('최소 보장금 지급 후 수익 회수','mdContractType("mg")',s.negotiated||!o.quotedMG||s.contractType==='mg')+'<details><summary>조건 협상 (1회)</summary>'+[['fee','수수료 -2%p'],['window','창구 +15일'],['mg','최소 보장금 +15%']].map(([k,v])=>mdBtn(v+' · '+mdMoney(f,.15)+' / 2일','mdNegotiate('+JSON.stringify(k)+')',s.negotiated)).join('')+'</details>';
 h+=mdSelect('개봉 전략','plan',o.plans.map(k=>[k,MD_DATA.releasePlans[k].name]),s.plan)+'<small>'+esc(MD_DATA.releasePlans[s.plan].note)+'</small>'+mdSelect('홍보 예산 한도','budget',(s.selected==='SELF'?[8]:[8,16,30,45]).map(v=>[v,mdMoney(f,v)]),s.budget)+mdSelect('배급사의 홍보비 부담 비율','split',[[0,'제작사 전액'],[.5,'50% 분담'],[1,'배급사 최대 부담']],s.split)+'<small>제작사 직접 홍보비 '+mdMoney(f,c.pp)+' · 배급사 선지출 '+mdMoney(f,c.pd)+' · 기타 직접비 '+mdMoney(f,c.other)+'</small><p><small>배급사가 대신 낸 홍보비는 무료 지원금이 아닙니다. 극장 수익에서 먼저 회수하고 남은 금액을 정산합니다. 최소 보장금은 이후 수익과 중복 지급되지 않습니다.</small></p></div>';
 
 if(s.festival)h+='<p class="gold">'+esc(s.festival.name+' · '+(s.festival.selected?'선정':'불발 / 마켓 전환'))+'</p>';
 h+='<div class="card"><h3>관객과 캠페인</h3>'+mdSelect('주 관객','target',MD_TARGETS.map((v,i)=>[i,v]),s.target)+mdSelect('보조 관객','secondary',MD_TARGETS.map((v,i)=>[i,v]),s.secondary)+'<p>선택 캠페인 '+s.campaigns.length+' · 총 예산 '+mdMoney(f,mdTotal(f))+' / '+mdMoney(f,s.budget)+'</p>'+['작품성 중심','균형 홍보','스타·스펙터클'].map((v,i)=>mdBtn(v+' 프리셋','mdPreset('+i+')',false,s.goal===i?'primary':'')).join('')+'<details open><summary>캠페인 직접 편성 (최대 6개 + A/B)</summary>';
 for(const z of MD_DATA.campaigns){const selected=s.campaigns.some(x=>x.id===z.id);h+='<div class="card"><b>'+esc(z.name)+'</b><p class="muted">'+esc(z.note)+' · '+z.days+'일 · '+mdMoney(f,z.cost)+'</p>'+mdBtn(selected?'✓ 선택됨 · 취소':'추가','mdToggleCampaign('+JSON.stringify(z.id)+')',!selected&&!mdCampaignOK(f,z),selected?'primary':'')+'</div>'}
 h+='</details><p>예상 도달 '+Math.round((ex.awareness-1)*100)+'% · 기대 불일치 '+Math.round(ex.loss*100)+'% · 준비 '+Math.max(0,...s.campaigns.map(x=>MD_C.get(x.id).days))+'일 + 계약 조율 '+s.days+'일</p></div>';
 if(s.plan!=='stream'){h+='<details class="card" data-md-rights '+(typeof document!=='undefined'&&document.querySelector('[data-md-rights]')?.open?'open':'')+'><summary>해외 배급권 판매 및 TV·온라인 계약</summary><p>지역별 극장 상영 권리를 판매합니다. 확정 판매는 계약 수익을 확보하지만 그 지역 흥행 추가 수익은 포기합니다. 확보된 금액은 최종 정산에 포함되고 지금 당장 제작 예산이 늘어나지는 않습니다. 수익 배분은 흥행에 따라 받으며 보장은 없습니다. 보유는 아직 판매하지 않아 해당 지역 극장 매출이 발생하지 않을 수 있습니다. TV·온라인 권리는 극장 상영권과 별도로 계약합니다.</p>';for(let r=0;r<6;r++){const rr=mdRegionOffer(f,r),current=s.regionDeals[r];h+='<div class="card"><h3>'+MD_REG[r]+'</h3>';if(rr){h+='<small>'+esc(rr.name)+' · 상영망 '+rr.access+'/100</small><p>흥행 수익 배분 시 현 시점 예상 제작사 극장 수입 '+mdMoney(f,mdBase(s.snapshot)*MD_W[r]*(.25+.75*rr.access/100)*MD_RENT[r]*(1-rr.fee))+' (흥행 결과에 따라 변동, 보장 없음)</p><p>'+esc(current?.kind==='fixed'?'확정 판매':current?.kind==='variable'?'변동 정산':'미판매')+'</p>'+mdBtn('확정 금액 판매 '+mdMoney(f,rr.fixed)+' · 추가 극장 수익 없음','mdRegion('+r+',"fixed")',current?.kind==='fixed')+mdBtn('흥행 수익 배분 · 배급 수수료 '+Math.round(rr.fee*100)+'%','mdRegion('+r+',"variable")',current?.kind==='variable')+mdBtn('판매하지 않기','mdRegion('+r+',"none")',!current)}else h+='<p>1차 극장 계약 포함</p>';for(const [ch,label] of [['home',s.year<2000?'홈비디오 / VHS':s.year<2005?'DVD / 홈비디오':'PVOD / 홈비디오'],['svod','SVOD'],['tv','TV']]){if(ch==='svod'&&s.year<2015)continue;let v=s.followups[r+'|'+ch];if(ch==='svod'&&!v){for(const pr of MD_DATA.distributors.filter(x=>x.scope==='stream'&&x.from<=s.year&&s.year<=x.to))h+=mdBtn(mdName(pr,s.year)+' · 후속 SVOD 계약','mdFollow('+r+',"svod","fixed",'+JSON.stringify(pr.id)+')')}else h+=mdBtn(label+(v?' '+mdMoney(f,v.amount)+' · 계약 해제':' · 방영·온라인 공개권 판매 견적'),'mdFollow('+r+','+JSON.stringify(ch)+','+JSON.stringify(v?'none':'fixed')+')')}h+='</div>'}h+='</details>'}
 h+='<div class="card"><h3>개봉 캘린더</h3>'+mdSelect('개봉 월 (변경 시 '+mdMoney(f,.75)+')','month',Array.from({length:12},(_,i)=>[i+1,(i+1)+'월']),s.month)+'<p>'+(bxState(f)?'시즌 ':s.year+'년 ')+s.month+'월 '+s.week+'주 · 경쟁 압력 '+Math.round((bxState(f)?bxPreviewPressure(f):1-mdCompetition(f))*100)+'%</p>'+mdCompetitors(f).map(x=>'<p class="muted">'+esc(x.title+' · '+x.genre+' · '+MD_REG[x.region]+' · '+(x.releaseMonth?x.releaseMonth+'월 ':'')+x.week+'주 · 기대 '+x.expect)+'</p>').join('')+'</div>';
 if(s.pending!=null){const event=MD_DATA.events[s.pending];h+='<div class="card" data-md-event><h3>'+esc(event[0])+'</h3><p>'+esc(event[1])+'</p>'+mdBtn(event[2],'mdEventChoice(0)')+mdBtn(event[3],'mdEventChoice(1)')+'</div>'}
 if(ledger){let forecast=[.835,.975,1.115].map(v=>{let q=mdDemand(f,ledger,v),by=bxState(f)?bxForecast(f,q,ledger):mdMonthly(f,q,ledger).reduce((a,row)=>a.map((x,i)=>x+row[i]),Array(6).fill(0));return mdSettlement(f,by,ledger)});h+='<div class="card"><h3>계약 전 예상 정산</h3>'+forecast.map((v,i)=>'<div class="row"><small>'+['하위 10%','중앙값','상위 10%'][i]+'</small><b>'+money(v.gross)+' / '+money(v.profit)+'</b></div>').join('')+'<small>극장 매출 / 제작사 예상 순손익 · 감독 홍보 준비비 및 돌발 상황의 최종 확정 전 추정</small><p>보장 수익 '+mdMoney(f,s.plan==='stream'?o.license:o.mg)+' · 최소 홍보비 '+mdMoney(f,MD_MIN[s.plan])+'</p></div>'}
 h+='<p class="muted">'+esc(err||'이 계약과 홍보안을 잠그면 개봉이 시작됩니다. 기존 작품 점수는 변경되지 않습니다.')+'</p>'+mdBtn('최종 계약 및 개봉 확정','mdLock()',!!err,'primary')+'</section>';return h
}
function mdReleaseHTML(f){if(bxState(f)?.stage==='release')return bxReleaseHTML(f);const s=mdState(f);if(!s?.locked)return '';const o=mdOffer(s),gross=mdRound(f.months.reduce((a,b)=>a+b.gross,0));let h='<section class="card" data-md-release><h2>개봉 · '+f.months.length+'/12개월</h2><p>'+esc(mdName(mdDistributor(s),s.year))+' · '+esc(f.pattern)+' · '+s.releasePlan.releaseDate+'</p><div class="grid"><div class="card"><small>평론가 긍정</small><div class="big">'+f.crit+'%</div></div><div class="card"><small>관객 긍정</small><div class="big">'+f.audience+'%</div></div></div><div class="card"><small>누적 세계 극장 흥행</small><div class="big">'+money(gross)+'</div><p>MG / 라이선스 확정 '+money(s.advance)+'</p>'+f.months.map((m,i)=>'<div class="row"><small>'+(i+1)+'개월 차</small><b>'+money(m.gross)+'</b></div><div class="bar"><span style="width:'+Math.round(m.gross/Math.max(1,...f.months.map(x=>x.gross))*100)+'%"></span></div><small>'+esc(m.text)+'</small>').join('')+'</div>';
 if(s.plan==='stream')h+='<p>스트리밍 독점 · 극장 일반 매출 0 · 가상 도달지수 '+Math.round(s.releasePlan.demand.ex.awareness*mdDistributor(s).stats[5]/1.22)+'</p>';
 h+='<details><summary>지역별 누적 흥행 · 판권 원장</summary>'+MD_REG.map((r,i)=>'<p>'+r+' · '+money(s.grossByRegion[i])+'</p>').join('')+s.rightsLedger.map(x=>'<p class="muted">'+esc(MD_REG[x.region]+' · '+x.channel+' · '+x.start+'~'+x.end+'일 · '+x.kind)+'</p>').join('')+'</details>'+(s.laterOffer?'<div class="card" data-md-later><h3>추가 방영·온라인 공개권 제안</h3><p>'+esc(MD_REG[s.laterOffer.region]+' · '+s.laterOffer.channel)+' · '+mdMoney(f,s.laterOffer.amount)+'</p>'+mdBtn('확정 계약','mdLaterChoice(0)')+mdBtn('권리 보존','mdLaterChoice(1)')+'</div>':'')+mdBtn('다음 달 진행','month()',!!s.laterOffer,'primary')+'</section>';return h}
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
function bxChoose(action){let f=F(),b=bxState(f),s=mdState(f);if(!b?.pending||f.phase!=='release')return;let e=BX_EVENTS[b.pending.id];if(![e[3],e[4],14].includes(action))return;let a=BX_ACTIONS[action],cost=a[1];if(b.spend+cost>8||!mdCanSpend(f,cost))return;let id='bx:'+b.pending.id;if(!mdCharge(s,id,cost,0))return;b.spend=mdRound(b.spend+cost);const incident=b.pending.id,effect={capacity:a[2],demand:a[3],until:b.week+a[4]};fvRecord(f,'event:'+incident,e[0]+' · '+a[0],cost,effect,a[4],a[0],1);b.events.push({...b.pending,action,cost});b.pending=null;update();fvFocus()}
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
 if(s.laterOffer)h+='<div class="card" data-md-later><h3>추가 방영·온라인 공개권 제안</h3><p>'+esc(MD_REG[s.laterOffer.region]+' · '+s.laterOffer.channel)+' · '+money(s.laterOffer.amount)+'</p>'+mdBtn('확정 계약','mdLaterChoice(0)')+mdBtn('권리 보존','mdLaterChoice(1)')+'</div>';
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
const awBase=k=>({grand:'picture',jury:'picture',art:'camera',young:'lead'}[k]||(awActing(k)?k.slice(0,-1):k));
const awOrder=ks=>ks.filter(k=>!['picture','grand','jury'].includes(k)).concat(['jury','grand','picture'].filter(k=>ks.includes(k)));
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
 ['fyc','시상식 투표권자 대상 홍보',.8,['picture','director','lead','support','writing','camera','edit','music','ensemble'],3],
 ['screen','특별 시사회',.65,['picture','ensemble','writing'],5],
 ['actor','배우 인터뷰',.45,['lead','support','ensemble'],6],
 ['director','감독 질의응답',.4,['director','picture','writing'],5],
 ['critic','평론가 집중 홍보',.35,['picture','writing','camera','edit','music'],4],
 ['focus','특정 수상 부문 집중 홍보',.55,[],8]
];
const AW_HEAD=['평론가 재평가','경쟁작의 막판 추격','캠페인 피로','관객 입소문','조합의 관심','기술 부문 재조명'];
const awMean=a=>a.length?a.reduce((s,n)=>s+n,0)/a.length:65;
const awClamp=n=>mdCl(Number.isFinite(n)?n:65,35,99);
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
 const writer=Number(f.script)||a[0],tech=awBase(k)==='camera'?a[3]:k==='edit'?(a[0]+a[3])/2:(a[0]+a[1])/2;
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
 if(festival){if(a.festival.circuitV4){const j=a.festival.jury;v+=(c.crit-c.aud)*j.art/100+(k==='director'||k==='writing'?(c.score-75)*j.craft/10:0);if(k==='picture'||k==='grand'||k==='jury')v+= (c.crit-75)*j.original/100;}const fest=AW_FEST[ix];if(fest?.[2]&&fest[3].includes(c.genre))v+=3;if(c.id==='player'){const p=d7Profile(f.director);if(p&&MD_FEST[ix])v+=d7FestivalAffinity(MD_FEST[ix][3],p)*.45;if(ix===0&&s.snapshot.cost<35)v+=4;}}
 const prior=round?.circuitV5?0:a.momentum[c.id+'|'+k]||0;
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
 return v6Odds(list.map(c=>({...c,rating:awScore(f,show,k,c,round)})),show[0]==='festival'?3.5:4.1)
}
function awNominate(f,show,round){
 const seed=mdState(f).seed;round.categories={};round.predictions={};
 for(const k of awOrder(show[3])){
 const all=awOdds(f,show,k,round);round.predictions[k]=all.map(c=>({id:c.id,prob:c.prob}));let nominees=all.map(c=>({...c,v:c.rating+(mdHash(seed,'awNom:'+show[0]+(round.circuitV5?':'+round.id:'')+k+c.id)-.5)*7})).sort((x,y)=>y.v-x.v).slice(0,show[0]==='festival'&&awState(f).festival.circuitV4?all.length:5);
 round.categories[k]={nominees:nominees.map(c=>({id:c.id,title:c.title,person:c.person})),winner:null};
 }
 round.stage='nominees';
}
function awResolve(f,show,round){
 const a=awState(f),seed=mdState(f).seed;
 if(round.stage!=='nominees')return;
 const used=new Set(),strict=show[0]==='festival'&&a.festival.circuitV4&&[1,2,3].includes(a.festival.id);
 const order=strict?Object.keys(round.categories).reverse():Object.keys(round.categories);
 for(const k of order){const cat=round.categories[k];
 let eligible=cat.nominees.map(c=>c.id).filter(id=>!strict||!used.has(id));if(!eligible.length)eligible=cat.nominees.map(c=>c.id);let odds=awOdds(f,show,k,round,eligible),r=mdHash(seed,'awWin:'+show[0]+(round.circuitV5?':'+round.id:'')+k),winner=v6Pick(odds,r);cat.forecast=awOdds(f,show,k,round,cat.nominees.map(c=>c.id)).map(c=>({id:c.id,prob:c.prob}));cat.excluded=cat.nominees.filter(c=>!eligible.includes(c.id)).map(c=>c.id)
 cat.winner=winner.id;used.add(winner.id);cat.odds=odds.map(c=>({id:c.id,prob:c.prob}));
 if(!round.circuitV5)a.momentum[winner.id+'|'+k]=(a.momentum[winner.id+'|'+k]||0)+1;
 if(winner.id==='player')f.awards.push(show[1]+' · '+awLabel(show,k,a.festival)+(winner.person?' · '+winner.person:''));
 }
 round.stage='result';round.wins=Object.values(round.categories).filter(c=>c.winner==='player').length;
 round.nominations=Object.values(round.categories).filter(c=>c.nominees.some(x=>x.id==='player')).length;
}
function awFestShow(a){const z=AW_FEST[a.festival.id];return ['festival',z[0]+' 국제 영화제',0,a.festival.circuitV4?(FV_RULES[a.festival.id]?.keys||z[2]):z[2],z[1]]}
function awFestPick(id){
 const x=mdCurrent();if(!x||!fvEligible(x.f,id))return;
 const {f,s}=x,a=awInit(f),z=AW_FEST[id],q=s.snapshot,p=d7Profile(f.director);
 let prob=fvProbability(f,id);
 const selected=mdHash(s.seed,'festival:'+id)<prob;
 if(!mdCharge(s,'festival',z[4],selected?9:14))return;
 s.festival={id,name:z[0],code:MD_FEST[id][3],selected,market:!selected,prob};
 a.festival={id,selected,prob,stage:selected?'brief':'rejected',event:Math.floor(mdHash(s.seed,'festjury')*AW_HEAD.length)};
 if(selected){a.festival.circuitV4=true;a.festival.jury=fvJury(f,id);s.month=MD_FEST[id][1];s.week=4}else if(s.plan==='festival')s.plan='platform';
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
 const winner=cat.nominees.find(c=>c.id===cat.winner),favorite=cat.odds?.slice().sort((a,b)=>b.prob-a.prob)[0],upset=favorite&&favorite.id!==cat.winner&&(cat.odds?.find(x=>x.id===cat.winner)?.prob??1)<.08&&favorite.prob>=.35;
 const style='<style>@keyframes awGold{0%{transform:scale(.96);opacity:.4}100%{transform:scale(1);opacity:1}}.aw-stage{border:1px solid #a98942;background:radial-gradient(ellipse at top,#34291c,#111 65%);padding:14px;border-radius:12px;color:#fff}.aw-stage .aw-winner{border:2px solid #e7be68;background:#3d301b;animation:awGold .55s ease-out}.aw-stage .aw-person{border:1px solid #665941;border-radius:8px;padding:10px;margin:7px 0;overflow-wrap:anywhere}.aw-stage button{min-height:44px}@media(prefers-reduced-motion:reduce){.aw-stage .aw-winner{animation:none}}</style>';
 let h=style+'<div class="aw-stage" data-aw-stage><p class="gold">'+(r.revealIndex+1)+' / '+keys.length+'</p><h2>'+esc(awLabel(show,k,awState(f).festival))+'</h2><p data-aw-envelope aria-live="polite">'+(r.revealed?'그리고 수상자는…':'후보 소개 및 봉투 개봉')+'</p>';
 h+=cat.nominees.map(c=>'<div data-aw-nominee class="aw-person '+(r.revealed&&c.id===cat.winner?'aw-winner':'')+'" style="visibility:'+(r.revealed?'visible':'hidden')+'"><b>'+esc(c.person||c.title)+'</b>'+(c.person?'<div>'+esc(c.title)+'</div>':'')+'<small>'+ (c.id==='player'?'우리 영화 · ':'')+v6CatOutlook(f,show,k,r,cat,c.id,false)+(r.revealed&&c.id===cat.winner?' · 🏆 수상':'')+'</small></div>').join('');
 if(r.revealed){h+='<h3 aria-live="polite" class="gold">🏆 '+esc(winner?.person||winner?.title||'')+'</h3><p>'+esc(upset?'이변! 예상 1위 후보를 제치고 수상했습니다.':winner?.id==='player'?'관객석의 박수! 우리 영화가 수상했습니다.':favorite?.id===cat.winner?'예상 선두가 트로피를 차지했습니다.':'치열한 경쟁 끝에 심사위원의 선택을 받았습니다.')+'</p>'+mdBtn(r.revealIndex===keys.length-1?'전체 결과 보기':'다음 부문','awAdvance()',false,'primary')}
 else h+=mdBtn('후보 공개 · 봉투 개봉','awReveal()',false,'primary','data-aw-reveal');
 return h+mdBtn('연출 스킵 · 전체 결과','awSkip()')+'</div>'
}
function awTable(f,show,r){
 return Object.entries(r.categories||{}).map(([k,cat])=>'<div class="card"><b>'+awLabel(show,k,awState(f).festival)+'</b>'+cat.nominees.map(c=>{let p=v6CatOutlook(f,show,k,r,cat,c.id,!!cat.winner);return '<p style="overflow-wrap:anywhere" class="'+(cat.winner===c.id?'gold':'')+'">'+(cat.winner===c.id?'🏆 ':'')+esc(c.title+(c.person?' · '+c.person:''))+(c.id==='player'?' · 우리 영화':'')+' · '+esc(p)+'</p>'}).join('')+'</div>').join('')
}
function awPanel(f,show,r){
 const a=awState(f),s=mdState(f),fest=show[0]==='festival';
 let h='<section class="card" data-awards-v2><div class="eyebrow">AWARDS SEASON V6</div><h2>'+esc(show[1])+'</h2><p>'+esc(show[4])+' · '+AW_HEAD[r.event]+'</p><small>'+(fest?'공식 경쟁 부문 기반 · 가상 폐막식':'게임용 시즌 · 남녀 주연·조연 부문 분리')+'</small>';
 if(r.stage==='brief'){
 if(fest)return h+fvBrief(f,show,r)+mdBtn('경쟁 부문 공개 · 폐막식 준비','awAdvance()',false,'primary')+'</section>';
 h+='<p>시상식 홍보 가능 금액 '+mdMoney(f,Math.max(0,Math.min(8-a.spent,s.budget-mdTotal(f))))+' · 누적 '+mdMoney(f,a.spent)+'</p><h3>예상 판세 (후보 발표 전)</h3>'+awOdds(f,show,show[3][0],r).slice(0,5).map(c=>{const past=AW_SHOW.filter(z=>z[2]<show[2]).reverse().map(z=>a.rounds[z[0]]?.predictions?.[show[3][0]]).find(Boolean),prior=past?.find(x=>x.id===c.id),delta=prior?Math.round((c.prob-prior.prob)*100):0;return '<div class="row"><span>'+esc(c.title)+'</span><b>'+esc(v6Outlook(c.prob))+(prior&&Math.abs(delta)>=8?' · '+(delta>0?'판세 상승':'판세 하락'):'')+'</b></div>'}).join('')+'<h3>캠페인 전략 선택</h3>'+AW_ACTIONS.slice(0,6).map((ac,i)=>mdBtn(ac[1]+' · '+mdMoney(f,ac[2]),'awAct('+i+')',!awCan(f,i))).join('')+'<details><summary>특정 수상 부문 집중 홍보</summary>'+show[3].map(k=>mdBtn(AW_CATS[k]+' · '+mdMoney(f,AW_ACTIONS[6][2]),'awAct(6,"'+k+'")',!awCan(f,6))).join('')+'</details>';
 }else if(r.stage==='nominees'){h+='<h3>'+(fest?'경쟁작 심사 완료':'후보 명단 확정')+'</h3><p>부문별 경쟁작이 무대에서 순서대로 공개됩니다.</p>'+mdBtn('시상식 입장','awAdvance()',false,'primary')}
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
mdMarketHTML=function(f){const a=awInit(f),h=awOldMarket(f);if(!a)return h;if(a.festival?.selected&&a.festival.stage!=='done')return awPanel(f,awFestShow(a),a.festival);return fvEntryHTML(f)+h+(a.festival?'<section class="card"><h3>영화제 결과</h3><p>'+AW_FEST[a.festival.id][0]+' · '+(a.festival.selected?(a.festival.wins||0)+'관왕':'선정 불발 · 기존 개봉 계획 진행')+'</p></section>':'')};
mdLock=function(){const f=F(),a=awInit(f);if(a?.festival?.selected&&a.festival.stage!=='done')return;awOldLock();if(f.phase==='release'&&a?.festival?.wins&&!a.festival.pulsed){a.festival.pulsed=true;awBoost(f,a.festival.wins);update()}};
mdMonth=function(f){awInit(f);if(awPending(f))return;return awOldMonth(f)};
bxAdvance=function(f=F(),fast=false){awInit(f);if(awPending(f))return;return awOldAdvance(f,fast)};
mdReleaseHTML=function(f){awInit(f);const z=awPending(f);return z?fvFeedbackHTML(f)+awPanel(f,z,awRound(f,z)):awOldRelease(f)+awSummary(f)};
function awCareerHTML(){
 const films=S.history.filter(x=>awState(x)),board=new Map(),filmRows=[];
 for(const f of films){
   const a=awState(f),rounds=[...(a.festival?.categories?[a.festival]:[]),...Object.values(a.rounds),...(f.festivalV5?.rounds||[]).filter(x=>!x.legacy&&x.categories)],tot={title:f.title,noms:0,wins:0,oscar:a.rounds.oscar?.wins||0};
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
 {id:'critic',name:'감독과의 대화·평론 홍보',cost:.45,cap:1.10,demand:1.14,days:3,tip:'평단 및 작품성 중심 관객 공략'},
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
 b.spend=mdRound(b.spend+q.cost);v.spend=mdRound(v.spend+q.cost);fvRecord(f,'strategy:'+week,q.a.name,q.cost,q.effect,q.a.days,q.a.tip,q.fit*q.fatigue);
 v.decisions.push({week,id,name:q.a.name,cost:q.cost,region:q.region,projection,at:clSum(b.models[0].gross)});update();fvFocus()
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
bxReleaseHTML=function(f){const v=clEnsure(f);if(!v)return clOldRelease(f);return fvFeedbackHTML(f)+clWeeklyHTML(f,v)+clReviewHTML(f,v)+clOldRelease(f)};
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

// Release V4: deterministic outcome + marginal revenue audit; projections never mutate live state.
const FV_RULES={
 0:{min:60,premiere:'미공개 신작 · 독립영화 경쟁',keys:AW_FEST[0][2]},
 1:{min:60,premiere:'월드 또는 인터내셔널 프리미어 · 게임에서는 미공개 신작으로 통일',keys:['art','writing','support','lead','director','jury','grand','picture'],labels:{art:'은곰상 예술 공헌상',writing:'은곰상 각본상',support:'은곰상 조연 연기상',lead:'은곰상 주연 연기상',director:'은곰상 감독상',jury:'은곰상 심사위원상',grand:'은곰상 심사위원대상',picture:'황금곰상'}},
 2:{min:60,premiere:'제작국 외 공개·타 국제영화제 상영 금지 · 게임에서는 월드 프리미어',keys:['writing','leadM','leadF','director','jury','grand','picture'],labels:{writing:'각본상',leadM:'남우주연상',leadF:'여우주연상',director:'감독상',jury:'심사위원상',grand:'그랑프리',picture:'황금종려상'}},
 3:{min:60,premiere:'월드 프리미어 필수 · 이전 공개·온라인·영화제 상영 금지',keys:['writing','leadM','leadF','director','jury','grand','picture'],labels:{writing:'각본상',leadM:'볼피컵 남우주연상',leadF:'볼피컵 여우주연상',director:'은사자상 감독상',jury:'특별 심사위원상',grand:'은사자상 심사위원대상',picture:'황금사자상'}},
 4:{min:60,premiere:'북미 최초 공개 우선 · 관객 투표',keys:['picture']}
};
function awLabel(show,k,festival){return show[0]==='festival'?((festival.circuitV4?FV_RULES[festival.id]?.labels?.[k]:null)||(k==='picture'?['심사위원 대상','황금곰상','황금종려상','황금사자상','관객상'][festival.id]:AW_CATS[k])):AW_CATS[k]}
function fvEligible(f,id){const s=mdState(f),r=FV_RULES[id];return !!(s?.stage==='plan'&&!s.locked&&!s.festival&&r&&s.plan!=='stream'&&s.snapshot.runtime>=r.min&&mdCanSpend(f,AW_FEST[id][4]))}
function fvProbability(f,id){const s=mdState(f),q=s.snapshot,p=d7Profile(f.director),z=AW_FEST[id];return mdCl(.29+(q.crit-70)*.018+(z[3].includes(f.genre)?.12:0)+(p?d7FestivalAffinity(MD_FEST[id][3],p)*.012:0)+(id===0&&q.cost<35?.10:0),.08,.86)}
function fvJury(f,id){const seed=mdState(f).seed;return {art:Math.round(12+mdHash(seed,'jury-art:'+id)*18),craft:Math.round(-2+mdHash(seed,'jury-craft:'+id)*4),original:Math.round(8+mdHash(seed,'jury-original:'+id)*18),members:['엘리사 모로 · 감독','다니엘 베르크 · 평론가','소라 벨 · 배우','마테오 린 · 작가','아미나 레예스 · 제작자']}}
function fvEntryHTML(f){const s=mdState(f),a=awState(f);if(!s||s.stage!=='plan'||s.locked)return '';if(s.festival)return '<section class="card" data-fv-entry><h3>국제 영화제 · '+esc(s.festival.name)+'</h3><p>'+ (s.festival.selected?'프리미어 사용 완료 · 폐막식 '+(a.festival?.stage==='done'?'완료':'진행 중'):'경쟁 초청 불발 · 기존 유효한 개봉 방식 유지')+'</p></section>';
 return '<section class="card" data-fv-entry><h2>국제 영화제 출품</h2><p>배급 방식과 별개 · 미공개 장편의 경쟁 프리미어 한 곳 선택 · 출품하지 않아도 개봉 가능</p>'+AW_FEST.map((z,i)=>'<div class="card"><h3>'+z[0]+' · '+MD_FEST[i][1]+'월</h3><p>'+FV_RULES[i].premiere+'</p><small>초청 예상 '+v6InviteOutlook(fvProbability(f,i))+' · '+mdMoney(f,z[4])+' · '+(fvEligible(f,i)?'자격 충족':'예산·상영시간·극장 개봉 조건 확인')+'</small>'+mdBtn('경쟁 부문 출품','mdFestApply('+i+')',!fvEligible(f,i))+'</div>').join('')+'</section>'}
function fvBrief(f,show,r){const id=r.id,j=r.jury||fvJury(f,id),q=mdState(f).finalRating||mdState(f).snapshot;return '<div data-fv-brief><p class="gold">경쟁 부문 공식 초청 · 프리미어 / 기자 시사회</p><p>'+FV_RULES[id].premiere+'</p><h3>가상 국제 심사위원단</h3><p>'+j.members.map(esc).join(' / ')+'</p><p>작품성 가중 '+j.art+' · 형식 독창성 '+j.original+' · 기술 성향 '+j.craft+'</p><p>심사 중점: '+V6_FEST_TASTE[id]+'</p><h3>현지 가상 평론</h3><p>'+q.crit+'/100 · '+(q.crit>=85?'완성도와 독창성에 호평, 최고상 경쟁권':q.crit>=72?'작품의 개성을 인정하지만 경쟁작과 접전':'일부 장면의 성취에도 전체 완성도에 엇갈린 반응')+'</p><h3>경쟁작 특별 공개</h3>'+awOdds(f,show,'picture',r).map(c=>'<p>'+esc(c.title)+' · 평론 '+c.crit+' · 최고상 판세 '+esc(v6Outlook(c.prob))+'</p>').join('')+'<small>게임에서는 경쟁작 전원 공개, 동일 작품 중복 수상 없이 심사하며 공식 부문의 신인상·예외적 공동 수상은 생략합니다.</small></div>'}
function fvLog(f){return f.releaseFeedbackV4||(f.releaseFeedbackV4={version:1,entries:[]})}
function fvPair(f,models,w,effectId){const s=mdState(f),b=bxState(f),a=clCopy(models),z=clCopy(models);a[0].effects=a[0].effects.filter(e=>e.feedbackId!==effectId);const base=bxWeek(a,w,s.seed,b.limits)[0],withAction=bxWeek(z,w,s.seed,b.limits)[0];return {base,withAction}}
function fvPayout(f,base,actual,prior){const s=mdState(f),x=mdSettlement(f,prior.map((n,i)=>mdRound(n+base.gross[i])),s.rightsLedger),y=mdSettlement(f,prior.map((n,i)=>mdRound(n+actual.gross[i])),s.rightsLedger);return mdRound(y.theater-x.theater)}
function fvRecord(f,id,name,cost,effect,duration,description,fit){const b=bxState(f),s=mdState(f),m=b.models[0],log=fvLog(f);if(log.entries.some(x=>x.id===id))return;
 const roll=mdHash(s.seed,'feedback:'+id),neutral=effect.capacity===1&&effect.demand===1,defensive=effect.capacity<1||effect.demand<1;
 const chance=mdCl(.57+(fit-1)*.25+(m.sat-m.expect)*.007,.27,.79);
 const status=neutral?'유지':defensive?'방어':roll<chance?'성공':roll<chance+.24?'부분 성공':'실패';
 const factor=neutral||defensive?1:status==='성공'?1.20:status==='부분 성공'?.50:-.18;
 const e={...effect,feedbackId:id,capacity:1+(effect.capacity-1)*factor,demand:1+(effect.demand-1)*factor};m.effects.push(e);
 const pair=fvPair(f,b.models,b.week,id),prior=m.gross.slice(),payout=fvPayout(f,pair.base,pair.withAction,prior);
 log.entries.push({id,name,cost,week:b.week,until:b.week+Math.max(1,duration),description,status,chance,capacity:e.capacity,demand:e.demand,region:e.region,expected:{base:pair.base.total,total:pair.withAction.total,contribution:mdRound(pair.withAction.total-pair.base.total),payout,occupancy:pair.withAction.occupancy,screens:clSum(pair.withAction.screens),baseScreens:clSum(pair.base.screens)},weeks:[]});
}
// Tick only actual simulation, not forecast clones. Each contribution is marginal vs that one action omitted.
const fvOldWeek=bxWeek;
bxWeek=function(models,w,seed,limits=null){const f=typeof F==='function'?F():null,b=bxState(f),entries=f?.releaseFeedbackV4?.entries;if(!entries||models!==b?.models)return fvOldWeek(models,w,seed,limits);
 const active=entries.filter(x=>w>=x.week&&w<x.until&&!x.weeks.some(y=>y.week===w)),prior=models[0].gross.slice(),baselines=active.map(x=>{const clone=clCopy(models);clone[0].effects=clone[0].effects.filter(e=>e.feedbackId!==x.id);return fvOldWeek(clone,w,seed,limits)[0]});
 const rows=fvOldWeek(models,w,seed,limits),actual=rows[0];active.forEach((x,i)=>{const base=baselines[i];x.weeks.push({week:w,base:base.total,total:actual.total,gross:mdRound(actual.total-base.total),payout:fvPayout(f,base,actual,prior),occupancy:actual.occupancy,screens:clSum(actual.screens)})});return rows};
const fvSign=n=>(n>0?'+':n<0?'−':'')+money(Math.abs(n));
function fvFeedbackHTML(f){const list=f.releaseFeedbackV4?.entries||[];const notes=f.releaseFeedbackV4?.notes||[];if(!list.length&&!notes.length)return '';const b=bxState(f),latest=list.at(-1);
 function item(x){const a=x.expected,actual=clSum(x.weeks.map(w=>w.gross)),payout=clSum(x.weeks.map(w=>w.payout)),net=mdRound(payout-x.cost),roi=x.cost?Math.round(net/x.cost*100):null;return '<div class="card" data-fv-impact="'+esc(x.id)+'"><h3>'+esc(x.name)+' · '+x.status+'</h3><p>'+esc(x.description)+' — '+(fvStory(x))+'</p><p>지출 '+money(x.cost)+' · 수요 배율 '+Math.round(x.demand*100)+'% · 상영 요청 배율 '+Math.round(x.capacity*100)+'%</p><p>다음 주 예상 매출 <b>'+money(a.base)+' → '+money(a.total)+' ('+fvSign(a.contribution)+')</b> · 예상 점유율 '+a.occupancy+'% · 예상 스크린 '+a.baseScreens+' → '+a.screens+'</p><p class="gold">'+(x.weeks.length?'실제 누적 추가 매출 '+fvSign(actual)+' · 제작사 수취 증분 '+fvSign(payout)+' · 순기여 '+fvSign(net)+' · ROI '+(roi===null?'비용 없음':roi+'%'):'실제 기여도: 다음 주 진행 시 확정')+'</p>'+x.weeks.map(w=>'<small style="display:block">'+(w.week+1)+'주 · 미실행 대비 '+money(w.base)+' → '+money(w.total)+' ('+fvSign(w.gross)+')</small>').join('')+'</div>'}
 return '<section class="card" data-fv-feedback aria-live="polite"><style>@keyframes fvEnter{from{opacity:.3;transform:translateY(8px)}to{opacity:1;transform:none}}[data-fv-impact]{animation:fvEnter .35s ease-out;overflow-wrap:anywhere}@media(prefers-reduced-motion:reduce){[data-fv-impact]{animation:none}}</style><h2>선택 결과'+(latest?' · '+(latest.week+1)+'주 차':'')+'</h2>'+notes.slice(-1).map(fvNoteHTML).join('')+(latest?item(latest):'')+'<details><summary>선택 이력 & 투자 효율 비교 ('+list.length+')</summary>'+list.slice(0,-1).reverse().map(item).join('')+notes.slice(0,-1).reverse().map(fvNoteHTML).join('')+'<small>동일 주차·동일 경쟁 조건에서 해당 선택만 제거한 모의 대비값입니다. 다른 선택도 영향을 줄 수 있어 기여도는 합산하지 않으며 MG·배급 회수 조건을 반영한 당시 누적 수취 증분입니다.</small></details></section>'}

const RW_PROFILES=Object.freeze({"D:Martin Scorsese":{"intervention":84,"adaptation":90,"respect":76,"axes":[2,3],"proposal":"인물의 도덕적 선택과 죄책감","basis":"좋은 친구들·카지노의 인물 동선과 편집"},"D:Steven Spielberg":{"intervention":66,"adaptation":85,"respect":86,"axes":[0,4],"proposal":"사건의 인과와 관객의 공감","basis":"쥬라기 공원·E.T.의 시각적 서사"},"D:Francis Ford Coppola":{"intervention":94,"adaptation":92,"respect":60,"axes":[2,3],"proposal":"가족의 권력 구조와 비극적 결말","basis":"대부·지옥의 묵시록"},"D:Christopher Nolan":{"intervention":96,"adaptation":94,"respect":57,"axes":[3,1],"proposal":"시간 순서와 정보 공개","basis":"덩케르크·인셉션"},"D:Quentin Tarantino":{"intervention":98,"adaptation":94,"respect":45,"axes":[1,3],"proposal":"대사의 리듬과 비선형 장르 변주","basis":"펄프 픽션·킬 빌"},"D:Akira Kurosawa":{"intervention":91,"adaptation":94,"respect":68,"axes":[3,2],"proposal":"집단과 개인의 선택을 재배치","basis":"7인의 사무라이·란"},"D:Stanley Kubrick":{"intervention":97,"adaptation":95,"respect":48,"axes":[1,3],"proposal":"주제에 맞춰 원작의 시점 재구성","basis":"2001 스페이스 오디세이·샤이닝"},"D:Ingmar Bergman":{"intervention":95,"adaptation":94,"respect":55,"axes":[2,1],"proposal":"인물의 침묵과 관계의 균열","basis":"페르소나·가을 소나타"},"D:Billy Wilder":{"intervention":96,"adaptation":96,"respect":65,"axes":[0,2],"proposal":"대사의 복선과 결말의 역전","basis":"뜨거운 것이 좋아·아파트 열쇠를 빌려드립니다"},"D:Alfred Hitchcock":{"intervention":84,"adaptation":90,"respect":72,"axes":[3,0],"proposal":"관객만 아는 정보와 긴장","basis":"현기증·이창"},"D:James Cameron":{"intervention":91,"adaptation":91,"respect":63,"axes":[4,3],"proposal":"기술적 위기와 감정적 동기","basis":"터미네이터 2·아바타"},"D:Wong Kar-wai":{"intervention":98,"adaptation":88,"respect":42,"axes":[2,1],"proposal":"기억 조각과 미완의 관계","basis":"화양연화·중경삼림"},"D:Paul Thomas Anderson":{"intervention":96,"adaptation":95,"respect":48,"axes":[2,3],"proposal":"인물의 결핍과 복합적인 관계망","basis":"매그놀리아·팬텀 스레드"},"D:Andrei Tarkovsky":{"intervention":96,"adaptation":92,"respect":43,"axes":[1,2],"proposal":"시간과 상징의 연결","basis":"잠입자·거울"},"D:Federico Fellini":{"intervention":97,"adaptation":92,"respect":44,"axes":[1,2],"proposal":"기억과 환상의 교차","basis":"8과 1/2·아마코드"},"D:David Fincher":{"intervention":70,"adaptation":87,"respect":87,"axes":[3,0],"proposal":"수사 논리와 긴장 정보의 통제","basis":"소셜 네트워크·나를 찾아줘"},"D:Bong Joon-ho":{"intervention":93,"adaptation":94,"respect":64,"axes":[3,2],"proposal":"계급 갈등과 장르 전환","basis":"기생충·괴물"},"D:Sergio Leone":{"intervention":86,"adaptation":87,"respect":64,"axes":[3,1],"proposal":"복수와 긴 침묵의 극적 대비","basis":"석양의 무법자·원스 어폰 어 타임 인 아메리카"},"D:Yasujiro Ozu":{"intervention":91,"adaptation":92,"respect":68,"axes":[2,0],"proposal":"가족의 일상과 생략","basis":"동경 이야기·만춘"},"D:Denis Villeneuve":{"intervention":77,"adaptation":90,"respect":82,"axes":[3,1],"proposal":"세계관의 밀도와 내면의 동기","basis":"듄·블레이드 러너 2049"},"D:Ridley Scott":{"intervention":65,"adaptation":81,"respect":78,"axes":[4,3],"proposal":"시각적 세계와 갈등의 규모","basis":"에이리언·글래디에이터"},"D:Coen Brothers":{"intervention":96,"adaptation":95,"respect":65,"axes":[0,1],"proposal":"우연과 인과의 역설","basis":"파고·노인을 위한 나라는 없다"},"D:Peter Jackson":{"intervention":88,"adaptation":91,"respect":73,"axes":[3,4],"proposal":"원작 세계관을 영화적 사건으로 압축","basis":"반지의 제왕·킹콩"},"D:David Lynch":{"intervention":98,"adaptation":91,"respect":40,"axes":[1,3],"proposal":"꿈의 논리와 불확실한 시점","basis":"멀홀랜드 드라이브·이레이저헤드"},"D:Michael Mann":{"intervention":85,"adaptation":88,"respect":74,"axes":[2,3],"proposal":"직업적 신념과 행동의 현실성","basis":"히트·콜래트럴"},"D:Ang Lee":{"intervention":81,"adaptation":91,"respect":82,"axes":[2,0],"proposal":"억압된 감정과 문화적 갈등","basis":"브로크백 마운틴·라이프 오브 파이"},"D:Alfonso Cuarón":{"intervention":90,"adaptation":92,"respect":68,"axes":[1,3],"proposal":"인물의 경험과 공간을 연결","basis":"그래비티·로마"},"D:Guillermo del Toro":{"intervention":91,"adaptation":90,"respect":66,"axes":[1,2],"proposal":"환상적 은유와 인간적 선택","basis":"판의 미로·퍼시픽 림"},"D:Wes Anderson":{"intervention":96,"adaptation":91,"respect":52,"axes":[1,3],"proposal":"대칭적 구조와 액자 서사","basis":"그랜드 부다페스트 호텔·문라이즈 킹덤"},"D:Spike Lee":{"intervention":90,"adaptation":90,"respect":65,"axes":[2,1],"proposal":"사회적 충돌과 다중 목소리","basis":"똑바로 살아라·말콤 X"},"D:Park Chan-wook":{"intervention":94,"adaptation":94,"respect":61,"axes":[3,2],"proposal":"시점 반전과 감정의 역설","basis":"헤어질 결심·올드보이"},"D:Alejandro González Iñárritu":{"intervention":88,"adaptation":90,"respect":63,"axes":[3,2],"proposal":"교차하는 인물과 주관적 시간","basis":"버드맨·레버넌트"},"D:Pedro Almodóvar":{"intervention":98,"adaptation":94,"respect":51,"axes":[2,1],"proposal":"욕망과 가족 관계의 전환","basis":"그녀에게·페인 앤 글로리"},"D:Martin McDonagh":{"intervention":96,"adaptation":95,"respect":65,"axes":[2,0],"proposal":"극적 대사와 도덕적 역설","basis":"쓰리 빌보드·이니셰린의 밴시"},"D:Terrence Malick":{"intervention":99,"adaptation":88,"respect":36,"axes":[1,2],"proposal":"내면 독백과 시간의 파편","basis":"트리 오브 라이프·씬 레드 라인"},"D:Robert Altman":{"intervention":94,"adaptation":87,"respect":49,"axes":[2,3],"proposal":"중첩되는 대사와 앙상블","basis":"내슈빌·숏 컷"},"D:Sidney Lumet":{"intervention":66,"adaptation":86,"respect":91,"axes":[2,0],"proposal":"긴 리허설을 전제로 인물의 논리 검증","basis":"12인의 성난 사람들·네트워크"},"D:Clint Eastwood":{"intervention":51,"adaptation":77,"respect":94,"axes":[0,2],"proposal":"과잉 설명을 걷어내고 원안의 효율 유지","basis":"밀리언 달러 베이비·그랜 토리노"},"D:Lee Chang-dong":{"intervention":93,"adaptation":95,"respect":72,"axes":[2,1],"proposal":"사회적 맥락과 인물의 내적 모순","basis":"버닝·시"},"D:Zhang Yimou":{"intervention":70,"adaptation":85,"respect":80,"axes":[1,3],"proposal":"이미지로 권력과 희생을 표현","basis":"영웅·홍등"},"D:Tim Burton":{"intervention":68,"adaptation":82,"respect":72,"axes":[1,2],"proposal":"소외된 인물과 고딕적 은유","basis":"가위손·배트맨"},"D:Kathryn Bigelow":{"intervention":68,"adaptation":83,"respect":84,"axes":[3,0],"proposal":"위기 속 선택과 행동의 사실성","basis":"허트 로커·제로 다크 서티"},"D:Greta Gerwig":{"intervention":92,"adaptation":93,"respect":66,"axes":[2,4],"proposal":"대화와 성장의 주체성","basis":"레이디 버드·바비"},"D:Sam Mendes":{"intervention":68,"adaptation":85,"respect":86,"axes":[3,2],"proposal":"인물의 긴장과 공연적 구조","basis":"1917·아메리칸 뷰티"},"D:Rob Reiner":{"intervention":60,"adaptation":83,"respect":89,"axes":[4,2],"proposal":"관객이 공감하는 관계와 성장","basis":"스탠 바이 미·해리가 샐리를 만났을 때"},"D:Danny Boyle":{"intervention":77,"adaptation":85,"respect":75,"axes":[3,4],"proposal":"속도와 주관적 경험의 연결","basis":"트레인스포팅·슬럼독 밀리어네어"},"D:Sofia Coppola":{"intervention":91,"adaptation":89,"respect":65,"axes":[2,1],"proposal":"고립감과 말하지 못하는 감정","basis":"사랑도 통역이 되나요·마리 앙투아네트"},"D:George Miller":{"intervention":89,"adaptation":90,"respect":66,"axes":[3,4],"proposal":"행동으로 전달하는 세계관","basis":"매드 맥스 분노의 도로·퓨리오사"},"D:Edgar Wright":{"intervention":94,"adaptation":91,"respect":60,"axes":[3,1],"proposal":"시청각 복선과 리듬","basis":"베이비 드라이버·새벽의 황당한 저주"},"D:Richard Linklater":{"intervention":97,"adaptation":92,"respect":56,"axes":[2,1],"proposal":"일상의 대화와 시간 경과","basis":"비포 시리즈·보이후드"},"D:John Woo":{"intervention":81,"adaptation":84,"respect":67,"axes":[2,4],"proposal":"의리와 희생의 대립","basis":"영웅본색·페이스 오프"},"D:Sam Raimi":{"intervention":84,"adaptation":84,"respect":73,"axes":[1,4],"proposal":"공포와 코미디의 리듬","basis":"이블 데드·스파이더맨"},"D:Robert Zemeckis":{"intervention":87,"adaptation":88,"respect":76,"axes":[3,4],"proposal":"시간적 인과와 감정적 결말","basis":"백 투 더 퓨처·포레스트 검프"},"D:Thomas Vinterberg":{"intervention":90,"adaptation":90,"respect":70,"axes":[2,0],"proposal":"집단 속 억압과 감정 폭발","basis":"셀레브레이션·어나더 라운드"},"D:Lars von Trier":{"intervention":98,"adaptation":91,"respect":40,"axes":[1,2],"proposal":"형식적 규칙과 심리적 파열","basis":"도그빌·멜랑콜리아"},"D:Mike Leigh":{"intervention":99,"adaptation":91,"respect":35,"axes":[2,1],"proposal":"배우 탐색으로 인물의 과거를 재구성","basis":"비밀과 거짓말·세상의 모든 계절"},"D:Ken Loach":{"intervention":76,"adaptation":87,"respect":90,"axes":[2,0],"proposal":"사회적 현실과 일상적 대화","basis":"나 다니엘 블레이크·케스"},"D:David Cronenberg":{"intervention":96,"adaptation":92,"respect":58,"axes":[1,2],"proposal":"신체 변화와 정체성의 은유","basis":"플라이·크래시"},"D:Michael Bay":{"intervention":63,"adaptation":73,"respect":68,"axes":[4,3],"proposal":"스펙터클에 맞춰 행동의 목표 재배치","basis":"트랜스포머·더 록"},"D:Luc Besson":{"intervention":91,"adaptation":85,"respect":65,"axes":[4,2],"proposal":"단순명료한 목표와 독특한 인물","basis":"제5원소·레옹"},"D:Ron Howard":{"intervention":60,"adaptation":83,"respect":90,"axes":[0,4],"proposal":"실제 사건의 이해 가능성과 서사 압축","basis":"아폴로 13·뷰티풀 마인드"},"D:Guy Ritchie":{"intervention":90,"adaptation":85,"respect":59,"axes":[3,4],"proposal":"범죄 인물들의 교차와 빠른 대사","basis":"스내치·록 스탁 앤 투 스모킹 배럴즈"},"D:Jon Favreau":{"intervention":77,"adaptation":82,"respect":77,"axes":[4,2],"proposal":"가족 관객용 인물 동기와 유머","basis":"정글북·아이언맨"},"D:Steven Soderbergh":{"intervention":78,"adaptation":88,"respect":78,"axes":[3,1],"proposal":"구조적 압축과 다중 시점","basis":"트래픽·로건 럭키"},"D:James Mangold":{"intervention":81,"adaptation":89,"respect":82,"axes":[2,0],"proposal":"고전 장르의 인물 중심 갈등","basis":"로건·포드 V 페라리"},"D:Darren Aronofsky":{"intervention":92,"adaptation":91,"respect":57,"axes":[2,1],"proposal":"집착과 주관적 감각의 상승","basis":"블랙 스완·레퀴엠"},"D:George Lucas":{"intervention":90,"adaptation":84,"respect":61,"axes":[4,1],"proposal":"신화적 세계와 영웅의 성장","basis":"스타워즈·THX 1138"},"D:Peter Weir":{"intervention":73,"adaptation":86,"respect":87,"axes":[2,3],"proposal":"환경이 인물의 선택을 제한하는 방식","basis":"트루먼 쇼·마스터 앤드 커맨더"},"D:Frank Darabont":{"intervention":91,"adaptation":94,"respect":90,"axes":[2,0],"proposal":"원작의 인간적 주제와 감정적 결말","basis":"쇼생크 탈출·그린 마일"},"D:M. Night Shyamalan":{"intervention":95,"adaptation":90,"respect":56,"axes":[3,1],"proposal":"반전의 단서와 정보 공개","basis":"식스 센스·언브레이커블"},"D:Ari Aster":{"intervention":93,"adaptation":90,"respect":53,"axes":[2,1],"proposal":"가족사와 불안의 단계별 폭발","basis":"유전·미드소마"},"D:Jordan Peele":{"intervention":95,"adaptation":92,"respect":57,"axes":[1,3],"proposal":"장르 장치에 사회적 은유 삽입","basis":"겟 아웃·어스"},"D:Robert Eggers":{"intervention":91,"adaptation":91,"respect":69,"axes":[1,2],"proposal":"시대 언어와 민속적 상징","basis":"더 위치·라이트하우스"},"D:Ryan Coogler":{"intervention":88,"adaptation":90,"respect":74,"axes":[2,4],"proposal":"공동체의 갈등과 인물의 책임","basis":"크리드·블랙 팬서"},"D:Chloé Zhao":{"intervention":94,"adaptation":89,"respect":51,"axes":[2,1],"proposal":"비전문 배우의 삶을 반영","basis":"노매드랜드·더 라이더"},"D:Gus Van Sant":{"intervention":83,"adaptation":85,"respect":65,"axes":[1,3],"proposal":"서사 생략과 반복 시점","basis":"엘리펀트·제리"},"D:Jane Campion":{"intervention":91,"adaptation":93,"respect":74,"axes":[2,1],"proposal":"인물의 욕망과 권력 관계","basis":"피아노·파워 오브 도그"},"D:John Carpenter":{"intervention":84,"adaptation":86,"respect":77,"axes":[3,1],"proposal":"제한된 공간의 위협과 규칙","basis":"할로윈·괴물"},"D:Brian De Palma":{"intervention":83,"adaptation":86,"respect":70,"axes":[3,1],"proposal":"관객 시점과 오해의 설계","basis":"캐리·블로우 아웃"},"D:Gore Verbinski":{"intervention":76,"adaptation":82,"respect":76,"axes":[1,4],"proposal":"장르 세계의 기이한 규칙","basis":"캐리비안의 해적·랭고"},"D:Nancy Meyers":{"intervention":95,"adaptation":89,"respect":72,"axes":[2,4],"proposal":"생활 속 관계와 대사의 세부","basis":"사랑할 때 버려야 할 아까운 것들·로맨틱 홀리데이"},"D:Adam McKay":{"intervention":92,"adaptation":87,"respect":52,"axes":[3,1],"proposal":"사회적 풍자와 설명 장치","basis":"빅쇼트·돈 룩 업"},"D:James Wan":{"intervention":80,"adaptation":83,"respect":76,"axes":[3,4],"proposal":"위협의 단계적 공개","basis":"컨저링·아쿠아맨"},"D:Taika Waititi":{"intervention":91,"adaptation":86,"respect":48,"axes":[2,4],"proposal":"즉흥 유머와 비극의 대비","basis":"조조 래빗·토르 라그나로크"},"D:Rian Johnson":{"intervention":94,"adaptation":93,"respect":61,"axes":[3,1],"proposal":"추리의 공정한 단서와 장르 전복","basis":"나이브스 아웃·루퍼"},"D:Alex Garland":{"intervention":96,"adaptation":92,"respect":58,"axes":[1,3],"proposal":"과학 개념과 윤리적 갈등","basis":"엑스 마키나·서던 리치"},"D:Roland Emmerich":{"intervention":86,"adaptation":78,"respect":62,"axes":[4,3],"proposal":"재난의 규모와 생존자 목표","basis":"인디펜던스 데이·2012"},"D:Orson Welles":{"intervention":98,"adaptation":95,"respect":42,"axes":[3,1],"proposal":"다층 시점과 권력의 해석","basis":"시민 케인·악의 손길"},"D:John Ford":{"intervention":74,"adaptation":86,"respect":85,"axes":[2,3],"proposal":"공동체와 개인의 윤리","basis":"수색자·역마차"},"D:David Lean":{"intervention":82,"adaptation":93,"respect":83,"axes":[3,2],"proposal":"대서사의 시간 압축과 인물의 선택","basis":"아라비아의 로렌스·닥터 지바고"},"D:Damien Chazelle":{"intervention":91,"adaptation":91,"respect":62,"axes":[3,2],"proposal":"예술적 야망과 감정의 리듬","basis":"위플래쉬·라라랜드"},"D:John McTiernan":{"intervention":60,"adaptation":79,"respect":88,"axes":[3,4],"proposal":"액션의 공간 논리와 목표","basis":"다이 하드·프레데터"},"D:Tony Scott":{"intervention":67,"adaptation":77,"respect":79,"axes":[4,3],"proposal":"행동의 긴장과 시각적 리듬","basis":"탑건·맨 온 파이어"},"D:Mel Gibson":{"intervention":85,"adaptation":86,"respect":70,"axes":[3,2],"proposal":"극한 상황의 신념과 희생","basis":"브레이브하트·아포칼립토"},"D:Woody Allen":{"intervention":98,"adaptation":93,"respect":56,"axes":[2,1],"proposal":"대화로 드러나는 자기기만","basis":"애니 홀·미드나잇 인 파리"},"D:Michael Haneke":{"intervention":94,"adaptation":93,"respect":70,"axes":[1,2],"proposal":"관객의 도덕적 판단을 유보","basis":"아무르·하얀 리본"},"D:Edward Yang":{"intervention":97,"adaptation":95,"respect":65,"axes":[2,3],"proposal":"도시 속 관계와 세대의 시간","basis":"하나 그리고 둘·고령가 소년 살인사건"},"D:Abbas Kiarostami":{"intervention":98,"adaptation":93,"respect":42,"axes":[1,2],"proposal":"현실과 허구의 경계 드러내기","basis":"클로즈업·체리 향기"},"D:Barry Jenkins":{"intervention":90,"adaptation":93,"respect":79,"axes":[2,1],"proposal":"내밀한 감정과 정체성의 성장","basis":"문라이트·빌 스트리트가 말할 수 있다면"},"D:Roman Polanski":{"intervention":78,"adaptation":90,"respect":83,"axes":[3,2],"proposal":"폐쇄 공간의 심리와 위험","basis":"차이나타운·피아니스트"},"D:Miloš Forman":{"intervention":75,"adaptation":88,"respect":84,"axes":[2,3],"proposal":"집단 제도와 개인의 자유","basis":"뻐꾸기 둥지 위로 날아간 새·아마데우스"},"D:Bernardo Bertolucci":{"intervention":91,"adaptation":92,"respect":68,"axes":[2,1],"proposal":"욕망과 역사적 권력의 충돌","basis":"마지막 황제·순응자"},"D:William Friedkin":{"intervention":72,"adaptation":82,"respect":85,"axes":[3,0],"proposal":"위협의 현실성과 제도적 갈등","basis":"프렌치 커넥션·엑소시스트"},"D:Oliver Stone":{"intervention":94,"adaptation":91,"respect":55,"axes":[3,1],"proposal":"역사적 자료와 다층적 사건","basis":"JFK·플래툰"},"D:Rob Marshall":{"intervention":59,"adaptation":80,"respect":88,"axes":[4,3],"proposal":"공연 장면과 사건 흐름 연결","basis":"시카고·게이샤의 추억"},"D:Krzysztof Kieślowski":{"intervention":96,"adaptation":96,"respect":66,"axes":[3,2],"proposal":"윤리적 선택과 우연의 구조","basis":"세 가지 색·데칼로그"},"D:Hirokazu Kore-eda":{"intervention":94,"adaptation":93,"respect":68,"axes":[2,0],"proposal":"일상의 관계와 말하지 못한 감정","basis":"어느 가족·그렇게 아버지가 된다"},"D:Hou Hsiao-hsien":{"intervention":90,"adaptation":89,"respect":65,"axes":[1,2],"proposal":"역사적 사건을 생략과 관찰로 재배치","basis":"비정성시·자객 섭은낭"},"D:Asghar Farhadi":{"intervention":97,"adaptation":96,"respect":70,"axes":[3,2],"proposal":"사실 공개 순서와 도덕적 모호함","basis":"씨민과 나데르의 별거·세일즈맨"},"D:Yorgos Lanthimos":{"intervention":94,"adaptation":91,"respect":52,"axes":[1,2],"proposal":"세계의 기괴한 규칙과 인간 행동","basis":"송곳니·더 랍스터"},"D:Terry Gilliam":{"intervention":95,"adaptation":87,"respect":53,"axes":[1,3],"proposal":"환상과 제도 비판의 시각적 서사","basis":"브라질·12 몽키즈"},"D:Steve McQueen":{"intervention":76,"adaptation":88,"respect":82,"axes":[2,1],"proposal":"신체 경험과 역사적 맥락","basis":"노예 12년·헝거"},"D:Alexander Payne":{"intervention":94,"adaptation":92,"respect":77,"axes":[2,4],"proposal":"결함 있는 인물과 씁쓸한 유머","basis":"사이드웨이·홀드오버스"},"D:Todd Haynes":{"intervention":88,"adaptation":92,"respect":81,"axes":[1,2],"proposal":"시대적 제약과 숨겨진 욕망","basis":"캐롤·파 프롬 헤븐"},"D:Sean Baker":{"intervention":96,"adaptation":90,"respect":48,"axes":[2,1],"proposal":"거리의 실제 생활과 예측 불가한 관계","basis":"탠저린·플로리다 프로젝트"},"D:Jonathan Glazer":{"intervention":93,"adaptation":92,"respect":55,"axes":[1,3],"proposal":"이미지와 소리로 감춘 윤리적 의미","basis":"언더 더 스킨·존 오브 인터레스트"},"D:Paul Greengrass":{"intervention":71,"adaptation":84,"respect":84,"axes":[3,0],"proposal":"실제 사건의 긴장과 현장 행동","basis":"본 얼티메이텀·유나이티드 93"},"D:Jean-Pierre Jeunet":{"intervention":87,"adaptation":86,"respect":65,"axes":[1,4],"proposal":"작은 사건의 시각적 복선","basis":"아멜리에·델리카트슨"},"D:Christopher McQuarrie":{"intervention":92,"adaptation":91,"respect":70,"axes":[3,4],"proposal":"액션 목표와 정보의 명확한 연결","basis":"미션 임파서블 폴아웃·데드 레코닝"},"D:James Gunn":{"intervention":93,"adaptation":89,"respect":61,"axes":[2,4],"proposal":"앙상블의 상처와 장르 유머","basis":"가디언즈 오브 갤럭시·더 수어사이드 스쿼드"},"D:Paul Verhoeven":{"intervention":81,"adaptation":89,"respect":73,"axes":[1,3],"proposal":"장르 외피를 통한 권력 풍자","basis":"로보캅·스타쉽 트루퍼스"},"D:Takeshi Kitano":{"intervention":94,"adaptation":88,"respect":52,"axes":[1,3],"proposal":"정적 순간과 돌발적 사건의 대비","basis":"소나티네·하나비"},"D:Jacques Audiard":{"intervention":92,"adaptation":91,"respect":65,"axes":[2,3],"proposal":"인물의 신체적 변화와 생존 감정","basis":"예언자·러스트 앤 본"},"D:Johnnie To":{"intervention":79,"adaptation":85,"respect":66,"axes":[3,2],"proposal":"공간적 대립과 도덕적 선택","basis":"흑사회·익사일"},"D:Dardenne Brothers":{"intervention":92,"adaptation":92,"respect":67,"axes":[2,0],"proposal":"일상 행동 속의 윤리적 선택","basis":"로제타·자전거 탄 소년"},"D:James Ivory":{"intervention":82,"adaptation":94,"respect":93,"axes":[2,0],"proposal":"문학 원작의 사회적 관계와 시대 언어","basis":"하워즈 엔드·남아 있는 나날"},"D:David O. Russell":{"intervention":91,"adaptation":88,"respect":53,"axes":[2,4],"proposal":"배우 간 긴장과 즉흥 대화","basis":"실버라이닝 플레이북·아메리칸 허슬"},"D:Luca Guadagnino":{"intervention":86,"adaptation":89,"respect":70,"axes":[2,1],"proposal":"욕망의 감각적 묘사와 관계의 변화","basis":"콜 미 바이 유어 네임·서스페리아"},"D:Fernando Meirelles":{"intervention":75,"adaptation":87,"respect":80,"axes":[3,1],"proposal":"여러 인물의 사건 교차와 사회적 맥락","basis":"시티 오브 갓·콘스탄트 가드너"},"D:Cameron Crowe":{"intervention":94,"adaptation":90,"respect":68,"axes":[2,4],"proposal":"음악과 기억을 매개로 감정적 성장","basis":"올모스트 페이머스·제리 맥과이어"},"D:Robert Rodriguez":{"intervention":91,"adaptation":83,"respect":56,"axes":[4,1],"proposal":"독립 제작에 맞춘 장르적 사건 압축","basis":"엘 마리아치·씬 시티"},"D:Wolfgang Petersen":{"intervention":65,"adaptation":84,"respect":87,"axes":[3,4],"proposal":"폐쇄 공간의 위기와 집단적 선택","basis":"특전 U보트·트로이"}});
const RW_NAMES=['원안 유지','부분 수정','전면 재작성'];
function rwQuote(f,i){const p=RW_PROFILES[f.director?.id],base=f.screenplay?.values;if(!p||!base||![0,1,2].includes(i))return null;
 const scale=i===0?0:i===1?1:1.9,fit=mdCl((p.adaptation-75)/20,.2,1.1),shift=Math.round(scale*(2+fit*2)),delta=Array(5).fill(0);
 if(i){delta[p.axes[0]]=shift;delta[p.axes[1]]=Math.max(1,Math.round(shift*.48));const loss=[0,1,2,3,4].filter(k=>!p.axes.includes(k)).sort((a,b)=>base[b]-base[a]);delta[loss[0]]=-Math.round(shift*(i===2?.85:.60));delta[loss[1]]=-Math.round(shift*(i===2?.55:.35));if(i===2&&p.respect>=85)delta[loss[2]]=-2;}
 const vals=base.map((x,j)=>spClamp(x+delta[j],0,95));return {i,vals,delta:vals.map((x,j)=>x-base[j]),cost:eraMoney(i===0?0:i===1?.45+.007*p.intervention:1.1+.017*p.intervention,f),days:i===0?0:i===1?4+Math.round(p.intervention/25):12+Math.round(p.intervention/8),profile:p}}
function rwChoose(i){const f=F(),q=rwQuote(f,i);if(!q||f.phase!=='script'||f.screenplay.rewriteV4||f.screenplay.developed||!d7State(f)||!d7Affordable(f,q.cost)||directorEventPending(f))return;
 const axis=q.profile.axes[0],type=['P','R','I','E','A'][axis],mode=[1,4,0,2,3][axis];const sceneIndex=axis===3?2:axis===4?3:axis===1?4:1;
 f.screenplay.rewriteV4={version:1,choice:i,values:q.vals,delta:q.delta,cost:q.cost,days:q.days,proposal:q.profile.proposal,sceneIndex,mode,roleIndex:axis===2?1:axis===4?2:0,type};
 d7Charge(f,'rewrite',RW_NAMES[i],q.cost,q.days);update()}
const rwOldSpent=directorEventSpent;
directorEventSpent=function(f){return roundMoney(rwOldSpent(f)+(d7State(f)?.ledger||[]).filter(x=>x.kind==='rewrite').reduce((n,x)=>n+x.cost,0))};
const rwOldProfile=spProfile;
spProfile=function(f){const p=rwOldProfile(f),r=f?.screenplay?.rewriteV4;if(!p||!r||!r.choice)return p;
 return {...p,roles:p.roles.map((x,j)=>j===r.roleIndex&&r.choice===2?{...x,type:r.type}:x),scenes:p.scenes.map((x,j)=>j===r.sceneIndex||(r.choice===2&&j===4)?{...x,modes:[r.mode,x.modes.find(m=>m!==r.mode)??((r.mode+1)%5)]}:x)}};
const rwOldValues=spValues;
spValues=function(f){return f?.screenplay?.developed||f?.screenplay?.rewriteV4?.values||rwOldValues(f)};
const rwOldFinalize=spFinalize;
spFinalize=function(f,i){const st=spState(f);if(st?.rewriteV4&&!st.developed){st.developed=spDevelop(st.rewriteV4.values,i);st.direction=i;}return rwOldFinalize(f,i)};
const rwOldScene=svScene;
svScene=function(f,n=f.scenes.length){const scene=rwOldScene(f,n),r=f.screenplay?.rewriteV4;return scene&&r?.choice===2&&(n===r.sceneIndex||n===4)?{...scene,difficulty:Math.min(100,scene.difficulty+4)}:scene};
function rwPanel(f){const p=RW_PROFILES[f.director?.id],r=f.screenplay?.rewriteV4;if(!p||!spState(f))return '';const d=f.phase==='script'&&!f.screenplay.developed;
 return '<section class="card" data-rw-panel><h2>감독의 각본 개발 회의</h2><h3>'+esc(nameKR(f.director.name))+'</h3><p>개입 성향 '+p.intervention+' · 각색 능력 '+p.adaptation+' · 원안 존중 '+p.respect+'</p><p>대표작 근거: '+esc(p.basis)+'</p><p class="gold">감독 제안: '+esc(p.proposal)+'</p>'+(r?'<p data-rw-confirm>확정 · '+RW_NAMES[r.choice]+' · '+money(r.cost)+' · '+r.days+'일</p><p>'+r.delta.map((v,j)=>SP_LABELS[j]+' '+(v>=0?'+':'')+v).join(' · ')+'</p><p>'+ (r.choice?'장면 '+(r.sceneIndex+1)+'의 주 연출 → '+SP_MODES[r.mode]+(r.choice===2?' · 배역 '+(r.roleIndex+1)+' 연기 성격 → '+SP_TYPES[r.type].name+' · 추가 장면 난이도 +4':''):'기존 장면 및 배역 유지')+'</p>':d?RW_NAMES.map((name,i)=>{const q=rwQuote(f,i);return '<div class="card"><b>'+name+'</b><p>'+q.delta.map((x,j)=>SP_LABELS[j]+' '+(x>=0?'+':'')+x).join(' · ')+'</p><p>'+money(q.cost)+' · '+q.days+'일 · '+(i===0?'기존 각본 유지':i===1?'핵심 장면 연출 수정':'장면 및 연기 성격 변경 · 촬영 난이도 증가')+'</p>'+mdBtn('이 방향 확정','rwChoose('+i+')',!d7Affordable(f,q.cost),'primary','data-rw-choice="'+i+'"')+'</div>'}).join(''):'기존 저장 · 원안 기준')+'<small>게임용 해석 및 평가이며 실제 감독이 해당 가상 각본을 수정했다는 뜻이 아닙니다. 점수는 각본/연기/촬영 기존 공식에만 연결합니다.</small></section>'}
const rwOldReview=clReview;
clReview=function(f){const a=rwOldReview(f),r=f.screenplay?.rewriteV4;if(r?.choice&&a.length)a[0].quote+=' 감독의 각본 수정 방향: '+r.proposal+'.';return a};
const fvOldResultV4=mdResultHTML;
mdResultHTML=function(f){return fvOldResultV4(f)+fvFeedbackHTML(f)+(f.screenplay?.rewriteV4?rwPanel(f):'')};
function rwInstall(){if(rwInstall.done)return;rwInstall.done=true;const old=game,oldChoice=scriptChoice;game=function(){const f=F(),h=old();return f?.phase==='script'&&!directorEventPending(f)?rwPanel(f)+h:h};scriptChoice=function(i){const f=F();if(f?.phase==='script'&&spState(f)&&!f.screenplay.rewriteV4&&!f.screenplay.developed){rwChoose(0)}return oldChoice(i)};if(typeof render==='function')render()}
if(typeof document!=='undefined'&&typeof document.addEventListener==='function')document.addEventListener('DOMContentLoaded',rwInstall,{once:true});
function fvFocus(){if(typeof document!=='undefined'&&typeof document.querySelector==='function')document.querySelector('[data-fv-feedback]')?.scrollIntoView?.({block:'start',behavior:'instant'})}
function fvStory(x){const n=x.name,subject=/상영|회차|전국 확대|도시|특별관/.test(n)?'극장 편성 담당자':/평론|GV|감독/.test(n)?'시사회에 참석한 평론가와 관객':/배우|팬/.test(n)?'배우 팬덤':/해외|현지/.test(n)?'해외 배급 파트너':/디지털|광고/.test(n)?'온라인 광고 이용자':'관객 추천 네트워크';
 return x.status==='성공'?subject+'의 참여가 목표 이상으로 늘어났습니다.':x.status==='실패'?subject+'의 반응이 저조해 추가 노출이 오히려 역효과를 냈습니다.':x.status==='부분 성공'?subject+' 일부만 응답해 예상 효과에 미치지 못했습니다.':x.status==='방어'?'노출을 줄이고 추가 투자 없이 운영합니다.':'추가 지출 없이 현재 흐름을 확인합니다.'}
function fvNoteHTML(n){return '<div class="card" data-fv-note><h3>'+esc(n.title)+'</h3><p>'+esc(n.text.replace(/수상 판세 [0-9]+% → [0-9]+%/g,'수상 판세 변동'))+'</p></div>'}
function fvNote(f,n){const log=fvLog(f);(log.notes||(log.notes=[])).push(n)}
const fvOldLaterChoice=mdLaterChoice;
mdLaterChoice=function(i){const f=F(),s=mdState(f),offer=s?.laterOffer;if(!offer)return fvOldLaterChoice(i);const before=s.rightsLedger.length;fvOldLaterChoice(i);if(s.laterOffer===null) {fvNote(f,{title:i===0?'판권 계약 성사':'판권 보존',text:i===0?'추가 고정 라이선스 '+mdMoney(f,offer.amount)+' 확보 · 추가 지출 없음 · 극장 매출과 중복 정산하지 않습니다.':'제안 '+mdMoney(f,offer.amount)+' 포기 · 권리 보존 · 이번 선택의 확정 수취 0'});update();fvFocus()}};
const fvOldAct=awAct;
awAct=function(i,target){const f=F(),show=awPending(f);if(!show||!AW_ACTIONS[i])return fvOldAct(i,target);const key=target||show[3][0],r=awRound(f,show);if(r.stage!=='brief')return fvOldAct(i,target);const odds=awOdds(f,show,key,r).find(x=>x.id==='player')?.prob||0;fvOldAct(i,target);const after=awState(f)?.rounds[show[0]];if(after?.stage==='nominees'&&after.action?.i===i&&r.stage==='nominees'){const next=awOdds(f,show,key,after).find(x=>x.id==='player')?.prob||0;fvNote(f,{title:show[1]+' · '+AW_ACTIONS[i][1],text:'지출 '+mdMoney(f,AW_ACTIONS[i][2])+' · '+AW_CATS[key]+' 수상 판세 '+v6Outlook(odds)+' → '+v6Outlook(next)+' · 실제 후보 '+Object.values(after.categories).filter(c=>c.nominees.some(n=>n.id==='player')).length+'개 · 수상 여부는 폐막 발표에서 확정'});update();fvFocus()}};
const fvOldAdvanceV4=bxAdvance;
bxAdvance=function(f=F(),fast=false){const prior=bxState(f)?.week;const result=fvOldAdvanceV4(f,fast);if(prior!==bxState(f)?.week&&f.releaseFeedbackV4?.entries?.length)fvFocus();return result};

// V5 · five independent fictional festival invitations. No extra automatic fees or premiere calendar overrides.
const V5_FEST_ORDER=[0,1,2,3,4];
function v5Prepare(f){
 const s=mdState(f),a=awInit(f);if(!s||!a||s.stage!=='plan'||s.locked||f.festivalV5)return;
 const rounds=V5_FEST_ORDER.map((id,i)=>{
  const prob=fvProbability(f,id),eligible=(s.snapshot.runtime||0)>=FV_RULES[id].min,selected=eligible&&mdHash(s.seed,'v5:invite:'+id)<prob;
  if(a.festival?.id===id)return {id,legacy:true,selected:a.festival.selected,prob:a.festival.prob,stage:'legacy',due:i+1};
  return {id,circuitV4:true,circuitV5:true,prob,eligible,selected,stage:selected?'brief':eligible?'rejected':'ineligible',due:i+1,event:Math.floor(mdHash(s.seed,'v5:jury:'+id)*AW_HEAD.length),jury:fvJury(f,id)};
 });
 f.festivalV5={version:1,rounds};
 if(s.plan==='festival'&&!s.festival){
  const r=rounds.find(x=>x.selected);s.festival={id:r?.id??0,name:r?AW_FEST[r.id][0]:'국제 영화제',code:r?MD_FEST[r.id][3]:null,selected:!!r,market:!r,prob:r?.prob||0,autoV5:true};
  if(!r)s.plan='platform';
 }
}
function v5FestPending(f){return f?.phase==='release'&&f.festivalV5?.rounds.find(r=>!r.legacy&&r.selected&&r.stage!=='done'&&r.due<=f.months.length)||null}
function v5FestShow(r){return awFestShow({festival:r})}
function v5WithFest(f,r,fn){const a=awState(f),old=a.festival;a.festival=r;try{return fn()}finally{a.festival=old}}
const v5OldPending=awPending;
awPending=function(f){const r=v5FestPending(f);return r?v5FestShow(r):v5OldPending(f)};
const v5OldRound=awRound;
awRound=function(f,show){return show[0]==='festival'?v5FestPending(f)||awState(f).festival:v5OldRound(f,show)};
const v5OldCeremony=awCurrentCeremony;
awCurrentCeremony=function(){const f=F(),r=v5FestPending(f);return r?(r.stage==='ceremony'?{f,r,show:v5FestShow(r)}:null):v5OldCeremony()};
const v5OldAwAdvance=awAdvance;
awAdvance=function(){const f=F(),r=v5FestPending(f);if(!r)return v5OldAwAdvance();
 const show=v5FestShow(r);v5WithFest(f,r,()=>{if(r.stage==='brief')awNominate(f,show,r);else if(r.stage==='nominees'){awResolve(f,show,r);awBegin(r)}
 else if(r.stage==='ceremony')awNext(r);else if(r.stage==='result'){r.stage='done';r.finishedWeek=bxState(f)?.week||0;if(!r.pulsed){r.pulsed=true;awBoost(f,r.wins)}}});v5Sync(f);update();
};
const v5OldAwAct=awAct;
awAct=function(i,target){if(v5FestPending(F()))return;return v5OldAwAct(i,target)};
const v5OldBrief=fvBrief;
fvBrief=function(f,show,r){const h=v5OldBrief(f,show,r);return r.circuitV5?h.replace(FV_RULES[r.id].premiere,'게임용 통합 시즌 · 여러 영화제의 독립 초청 허용').replace('프리미어 / 기자 시사회','기자 시사회'):h};
const v5OldScore=awScore;
awScore=function(f,show,k,c,r){const score=v5OldScore(f,show,k,c,r);return r?.circuitV5?score+(mdHash(mdState(f).seed,'v5:festival taste:'+r.id+':'+c.id+':'+k)-.5)*10:score};
function v5FestivalHTML(f,full=false){
 const circuit=f.festivalV5;if(!circuit)return '';
 return '<section class="card" data-v5-festivals><h3>국제 영화제 자동 출품 · 5곳</h3><small>게임 속 통합 시즌 · 최초 공개 독점 규정 완화 · 자동 출품료 없음</small>'+circuit.rounds.map(r=>{
 const t=r.legacy?awState(f)?.festival||r:r, label=t.stage==='done'?'폐막 · '+(t.wins||0)+'개 수상':t.selected?(t.stage==='brief'?'초청 · '+r.due+'개월 차 예정':'심사 진행'):t.stage==='ineligible'?'장편 자격 없음':'초청 불발';
 return '<div class="row"><span>'+AW_FEST[r.id][0]+'</span><b>'+label+'</b></div>'+(full&&t.categories?'<details><summary>'+AW_FEST[r.id][0]+' 경쟁작과 수상 내역</summary>'+v5WithFest(f,t,()=>awTable(f,v5FestShow(t),t))+'</details>':'')}).join('')+'</section>'
}
const v5OldFVEntry=fvEntryHTML;
fvEntryHTML=function(f){if(!v5BrowserActive||!bxState(f))return v5OldFVEntry(f);const s=mdState(f);if(!s||s.stage!=='plan')return '';return f.festivalV5?v5FestivalHTML(f):'<section class="card" data-v5-entry><h3>국제 영화제 자동 출품</h3><p>개봉 확정 시 선댄스·베를린·칸·베니스·토론토에 모두 자동 출품합니다. 개별 초청 및 폐막 시상은 개봉 후 순서대로 진행됩니다. 게임에서는 독점 최초 공개 규정을 완화하며 별도 출품료를 청구하지 않습니다.</p></section>'};
const v5OldReady=mdReady;
mdReady=function(f){const s=mdState(f);if(v5BrowserActive&&s?.plan==='festival'&&!s.festival){const original=s.plan;s.plan=mdOffer(s)?.plans.includes('platform')?'platform':original;try{const r=v5OldReady(f);return r==='영화제 선정 또는 플랫폼 전환이 필요합니다.'?'':r}finally{s.plan=original}}return v5OldReady(f)};

// Reception is a deterministic interpretation of measured production evidence, not a second rating bonus.
const V5_MEDIA=[['프레임 비평','작품성',0],['연기 저널','연기',2],['이야기의 기술','각본',0],['카메라와 컷','영상·편집',3],['사운드 스크린','음악',3],['극장가 리뷰','대중성',1],['독립영화 통신','독창성',0]];
const V5_VOICES=['필름노트','오늘의극장','야간상영','엔딩크레딧','무비산책','컷마다','극장열두시','프레임수집','다시보기','팝콘일기','시네마일지','관객석'];
function v5Evidence(f){
 const s=mdState(f),q=s?.finalRating||s?.snapshot;if(!q)return [];
 const out=[],add=(key,topic,score,good,bad)=>{if(Number.isFinite(score))out.push({key,topic,score:Math.round(score),good,bad})},a=q.stats;
 add('story','각본',f.script||a[0],'이야기의 전개와 주제가 설득력을 갖췄다.','이야기의 연결이 매끄럽지 않아 집중하기 어려웠다.');
 add('direction','연출',a[3],nameKR(f.director?.name||'감독')+' 감독의 장면 연출이 작품의 분위기를 단단히 잡는다.','장면마다 연출의 밀도가 고르지 않다.');
 add('commercial','대중성',a[1],'이야기를 따라가기 수월하고 몰입감이 좋다.','장르에서 기대했던 재미를 찾기 어려웠다.');
 (f.performance||[]).filter(x=>Number.isFinite(x.score)&&f.cast?.[x.slot]).forEach(x=>{const c=f.cast[x.slot],n=nameKR(c.name),role=spRole(f,x.slot)?.name||('배역 '+(x.slot+1));add('actor:'+x.slot,'연기',x.score,n+'의 '+role+' 연기가 인물에게 설득력을 준다.',n+'의 '+role+' 연기는 감정선이 충분히 전달되지 않았다.')});
 (f.scenes||[]).forEach((x,i)=>{const n=spScene(f,i)?.name||'장면 '+(i+1);add('scene:'+i,'영상·편집',x.score,(x.signature?'명장면으로 남은 ':'')+n+' 장면의 표현이 인상 깊다.',n+' 장면은 전체 흐름에서 다소 힘이 빠진다.')});
 const rw=f.screenplay?.rewriteV4;if(rw?.choice)add('rewrite','각본',f.script||a[0],nameKR(f.director.name)+'의 각본 수정('+rw.proposal+')이 영화의 색깔을 뚜렷하게 만든다.','각본 수정 방향('+rw.proposal+')이 원안의 균형을 흔든 듯하다.');
 const cs=(f.scenes||[]).map((x,i)=>sceneChemistry(spSceneSlots(f,i).map(j=>f.cast?.[j]).filter(Boolean),f)).filter(x=>x.value>0);
 if(cs.length){const i=(f.scenes||[]).findIndex((x,j)=>sceneChemistry(spSceneSlots(f,j).map(k=>f.cast?.[k]).filter(Boolean),f).value>0),ps=spSceneSlots(f,i).map(j=>f.cast[j]).filter(Boolean).map(x=>nameKR(x.name));add('chem','연기',a[2],ps.slice(0,3).join('·')+'의 공동 장면에서 연기 호흡이 돋보인다.','공동 장면의 연기 호흡이 기대만큼 자연스럽지 않았다.')};
 const post=f.postV2,d=post?.draft,p=postProfile(f);
 for(const [role,topic] of [['C','영상·편집'],['E','영상·편집'],['M','음악']]){const crew=POST_CREW_MAP.get(post?.contracts?.[role]?.id);if(!crew)continue;const score=role==='M'?(a[0]+a[3]+awMean(crew.stats))/3:role==='E'?(a[0]+a[3]+awMean(crew.stats))/3:(a[3]+awMean(crew.stats))/2;add('crew:'+role,topic,score,nameKR(crew.name)+'의 '+POST_ROLE[role].replace('감독','')+' 작업이 영화의 결을 살린다.',nameKR(crew.name)+'의 '+POST_ROLE[role].replace('감독','')+' 작업은 작품과 완전히 어우러지지는 않는다.')}
 if(d&&p){const end=d.ending==='base'?p.base:p.variants.find(x=>x.id===d.ending)?.label;const grammar=POST_GRAMMARS[d.grammar]?.name;
 add('grammar','영상·편집',a[3],grammar+' 방식이 장면의 호흡을 살린다.',grammar+' 방식 탓에 흐름을 따라가기 쉽지 않았다.');
 if(end)add('ending','각본',a[0],end+' 결말은 이야기를 되돌아보게 한다.',end+' 결말에는 납득하기 어려운 면이 있었다.');
 const music=POST_ENH.find(x=>d.enh?.includes(x.id)&&x.cat==='음악');if(music)add('music','음악',(a[0]+a[3])/2,music.name+' 음악 연출이 장면의 분위기를 살렸다.',music.name+' 음악 연출은 일부 장면에서 지나치게 느껴졌다.');
 }
 if(d&&!out.some(x=>x.topic==='음악'))add('music:basic','음악',(a[0]+a[3])/2,'기본 음악과 소리의 배치가 장면에 자연스럽게 어울린다.','기본 음악과 소리의 배치가 장면을 충분히 살리지 못했다.');
 const rt=q.runtime||115,base=p?.runtime||115,pace=mdCl(a[1]-Math.max(0,rt-base-4)*.65-Math.max(0,base-rt-12)*.35,25,100);
 add('runtime','대중성',pace,rt+'분의 상영시간이 영화의 완성도에 어울린다.',rt+'분의 상영시간은 이야기의 호흡에 비해 부담스럽다.');
 add('art','작품성',a[0],'작품 전체에 일관된 주제 의식이 느껴진다.','주제 의식과 장면 구성 사이의 간극이 아쉽다.');
 add('original','독창성',bxState(f)?.dna?.[5]||spValues(f)?.[1]||a[0],'익숙한 장르 안에서도 새로운 표현을 찾아냈다.','장르적 관습을 벗어나는 장면이 드물다.');
 return out
}
function v5Critics(f,e){const s=mdState(f),q=s.finalRating||s.snapshot;return V5_MEDIA.map(([name,topic,axis],i)=>{
 const pool=e.filter(x=>x.topic===topic),all=pool.length?pool:e,rank=all.slice().sort((a,b)=>b.score-a.score),best=rank[0],weak=rank.at(-1);
 const score=Math.round(mdCl(q.crit*.57+q.stats[axis]*.22+awMean(all.map(x=>x.score))*.21+(mdHash(s.seed,'v5:critic:'+i)-.5)*16,15,100));
 const main=score>=76?best:weak,other=e.filter(x=>x.key!==main.key).sort((a,b)=>a.score-b.score)[i%Math.min(5,Math.max(1,e.length-1))];
 return {name,topic,score,text:(main.score>=76?main.good:main.bad)+(other&&other.score<76?' '+other.bad:''),evidence:main.key}
 })}
function v5Audience(f,e,week,previous){
 const b=bxState(f),s=mdState(f),q=s.finalRating||s.snapshot,m=b?.models?.[0],row=b?.rows?.[week-1],past=b?.rows?.[week-2],seen=new Set(previous.map(x=>x.text)),out=[];
 const mood=mdCl(q.aud+(m?((m.sat-m.expect)*.18):0)+(past?.total&&row?.total?mdCl((row.total/past.total-1)*4,-4,4):0),15,99);
 for(let j=0;j<3;j++){const n=(week*3+j),idx=Math.floor(mdHash(s.seed,'v5:aud:'+n)*e.length),tone=j===0?10:j===1?-12:0;
 for(let t=0;t<e.length*2;t++){const facet=e[(idx+t)%e.length],value=mdCl(mood*.55+facet.score*.45+tone+(mdHash(s.seed,'v5:stars:'+n)-.5)*16,10,100),stars=Math.round(mdCl(value/20,.5,5)*2)/2,positive=stars>=3.5&&facet.score>=72;
 const suffix=['',' 개인적으로 '+(positive?'다시 보고 싶다.':'기대에는 못 미쳤다.'),positive?' 극장을 나오고도 계속 생각났다.':' 보고 나서도 아쉬움이 남는다.',positive?' 이 부분 때문에 추천할 만하다.':' 이 부분은 취향이 갈릴 것 같다.'][Math.floor((n+t)/e.length)%4];
 const text=(positive?facet.good:facet.bad)+suffix;if(seen.has(text))continue;seen.add(text);
 out.push({week,user:V5_VOICES[n%V5_VOICES.length]+String(10+Math.floor(mdHash(s.seed,'v5:user:'+n)*89)),stars,text,likes:Math.round(Math.max(1,Math.min(3000,(row?.admit||m?.admissions||1000)*.0003))*(.3+mdHash(s.seed,'v5:likes:'+n))),evidence:facet.key});break}
 }return out
}
function v5News(f){const b=bxState(f),q=mdState(f)?.finalRating||mdState(f)?.snapshot,rows=b?.rows||[],news=[];
 if(!q)return news;
 news.push({key:'opening',week:0,title:q.crit>=85?'평단의 호평으로 출발':q.crit<68?'첫 평론에서 혹평이 이어지다':'엇갈리는 첫 평론',text:'가상 매체의 종합 평가 '+q.crit+'점 · 관객 초기 만족 '+q.aud+'점.'});
 rows.forEach((r,i)=>{const p=rows[i-1];if(!i&&r.total>0)news.push({key:'first',week:1,title:r.rank===1?'개봉 첫 주 북미 1위':'첫 주 흥행 성적 공개',text:'세계 극장 매출 '+money(r.total)+' · '+r.admit.toLocaleString()+'명 관람.'});
 else if(p?.total&&r.total>p.total*1.15&&r.total>.1)news.push({key:'rise:'+i,week:i+1,title:'입소문 흥행 역주행',text:'전주 '+money(p.total)+' → '+money(r.total)+' · '+Math.round((r.total/p.total-1)*100)+'% 상승.'});
 else if(p?.total>.5&&r.total<p.total*.48)news.push({key:'fall:'+i,week:i+1,title:'극장가에서 빠르게 힘을 잃다',text:'전주 대비 '+Math.round((1-r.total/p.total)*100)+'% 감소. 실제 주간 매출 기준.'});
 });
 for(const x of b?.events||[]){const e=BX_EVENTS[x.id];if(e)news.push({key:'event:'+x.id,week:x.week,title:e[0],text:'배급팀 대응: '+BX_ACTIONS[x.action][0]+' · 추가 비용 '+money(x.cost)})}
 for(const r of f.festivalV5?.rounds||[])if(r.stage==='done')news.push({key:'fest:'+r.id,week:r.finishedWeek??r.due*4,title:AW_FEST[r.id][0]+(r.wins?' 수상 소식':' 경쟁 부문 폐막'),text:r.wins?'우리 영화 '+r.wins+'개 부문 수상.':'수상에는 이르지 못했다.'});
 for(const [id,r] of Object.entries(awState(f)?.rounds||{}))if(r.stage==='done')news.push({key:'aw:'+id,week:(AW_SHOW.find(x=>x[0]===id)?.[2]||0)*4,title:(AW_SHOW.find(x=>x[0]===id)?.[1]||id)+(r.wins?' 수상':' 결과 발표'),text:r.nominations+'개 후보 · '+r.wins+'개 수상'});
 const upcoming=awPending(f);if(upcoming){const r=awRound(f,upcoming);if(r?.stage==='nominees'||r?.stage==='ceremony'){const count=Object.values(r.categories||{}).filter(c=>c.nominees.some(x=>x.id==='player')).length,prob=r.predictions?.picture?.find(x=>x.id==='player')?.prob;news.push({key:'race:'+upcoming[1],week:b?.week||0,title:upcoming[1]+' 판세 공개',text:count+'개 부문 경쟁 진입'+(prob!=null?' · 작품상 초기 판세 '+v6Outlook(prob):'')+' · 결과는 발표 전입니다.'})}}
 if(f.result)news.push({key:'settlement',week:52,title:f.result.profit<0?'제작비 회수에 실패하다':'제작비 회수에 성공하다',text:'최종 극장 매출 '+money(f.result.gross)+' · 순손익 '+money(f.result.profit)});
 return news.sort((a,b)=>b.week-a.week);
}
function v5Sync(f){const s=mdState(f),b=bxState(f);if(!s?.locked||!b?.models)return null;
 const until=Math.min(26,s.plan==='stream'?f.months.length:b.rows.length);let v=f.receptionV5;
 if(v?.version===1&&v.reviewVersion!==6&&f.phase!=='done'){v.critics=v6Critics(f);v.reviewVersion=6}if(v?.version===1&&v.through>=until){v.news=v5News(f);return v}const e=v5Evidence(f);if(!e.length)return null;
 if(!v||v.version!==1)v=f.receptionV5={version:1,reviewVersion:6,critics:v6Critics(f),audience:[],through:0,autoSpend:0,auto:[],news:[]};
 for(let w=v.through+1;w<=until;w++){if(s.plan==='stream'||b.rows[w-1]?.admit>0)v.audience.push(...v6Audience(f,w,v.audience));v.through=w}
 v.news=v5News(f);return v
}

const V5_MAJOR=new Set([2,3,10,11,12,14,16,20,22,23,25,26,28,30,32,33,34,36]);
function v5Major(f){const p=bxState(f)?.pending;return !!p&&V5_MAJOR.has(p.id)}
function v5Auto(f){
 const b=bxState(f),v=v5Sync(f);if(!v||!clWeekOpen(f)||b.week<1||b.week%3!==1||v.auto.some(x=>x.week===b.week))return;
 const options=CL_ACTIONS.filter(a=>a.cost>0).map(a=>{const q=clQuote(f,a.id);return {q,p:q?.allowed?clProject(f,q):null}}).filter(x=>x.p&&x.q.cost+v.autoSpend<=2.001&&x.p.net>.15&&x.p.gross>.2).sort((a,b)=>b.p.net-a.p.net);
 const opt=options[0];if(opt){const before=clRelease(f).decisions.length;clDecide(opt.q.a.id,b.week);if(clRelease(f).decisions.length>before){v.autoSpend=mdRound(v.autoSpend+opt.q.cost);v.auto.push({week:b.week,name:opt.q.a.name,cost:opt.q.cost});return}}
 v.auto.push({week:b.week,name:'기본 홍보 유지',cost:0})
}
function v5Advance(limit=4){
 const f=F(),b=bxState(f),s=mdState(f);if(f?.phase!=='release'||!b||!s||awPending(f)||s.laterOffer||v5Major(f))return;
 for(let i=0;i<Math.min(4,Math.max(1,limit));i++){
  if(f.phase!=='release'||awPending(f)||s.laterOffer||v5Major(f))break;
  if(b.pending)bxChoose(14); // routine incident: no additional spend, natural impact preserved
  if(b.pending)break;
  v5Auto(f);const before=b.week,months=f.months.length;bxAdvance(f,false);
  v5Sync(f);if(b.week===before&&f.months.length===months)break;
 }
 v5Sync(f);const h=S.history.find(x=>mdState(x)?.seed===s.seed&&x.title===f.title);if(f.phase==='done'&&h)h.receptionV5=clCopy(f.receptionV5);update();
 if(typeof document!=='undefined')document.querySelector?.('[data-v5-release]')?.scrollIntoView?.({block:'start'});
}
function v5ReviewsHTML(f,archive=false){
 const v=v5Sync(f);if(!v)return '';const q=mdState(f).finalRating||mdState(f).snapshot,mean=v.audience.length?v.audience.reduce((n,x)=>n+x.stars,0)/v.audience.length:0;
 const latest=v.audience.slice(-6).reverse(),critics=v.critics;
 const bins=Array.from({length:10},(_,i)=>v.audience.filter(x=>Math.round(x.stars*2)===i+1).length),max=Math.max(1,...bins);
 const histogram=v.audience.length?'<div data-v6-stars aria-label="가상 관객 표본 별점 분포" style="display:flex;gap:5px;align-items:end;height:70px;margin:8px 0">'+bins.map((n,i)=>'<div style="flex:1;text-align:center;min-width:0"><div title="'+((i+1)/2)+'점 · '+n+'명" style="height:'+Math.max(2,Math.round(45*n/max))+'px;background:#a88c51;border-radius:3px"></div><small>'+((i+1)/2)+'</small></div>').join('')+'</div>':'';
 const style='<style>.v5-review{border-top:1px solid #ffffff23;padding:12px 0;overflow-wrap:anywhere}.v5-score{font-size:1.5rem;font-weight:700}.v5-stars{color:#e9bb6a;letter-spacing:1px}.v5-feed button{min-height:44px}.v5-news{border-left:3px solid #a79877;padding-left:12px;margin:12px 0}.v5-review p{margin:6px 0}</style>';
 const audienceItem=x=>'<article class="v5-review" data-v5-comment><div class="row"><b>'+esc(x.user)+(x.persona?' · '+esc(x.persona):'')+'</b><span class="v5-stars">'+('★'.repeat(Math.floor(x.stars)))+(x.stars%1?'½':'')+' '+x.stars.toFixed(1)+'</span></div><p>'+esc(x.text)+'</p><small>개봉 '+x.week+'주 차 · 공감 '+x.likes.toLocaleString()+'</small></article>';
 const reviewItem=x=>'<article class="v5-review" data-v5-critic data-v6-review><div class="row"><b>'+esc(x.name)+'</b><b class="'+(x.score>=80?'good':x.score<65?'':'gold')+'">'+x.score+'/100</b></div><small>'+esc(x.topic)+' 전문</small><p>'+esc(x.text)+'</p></article>';
 return style+'<section class="card v5-feed" data-v5-reviews><h2>'+esc(f.title)+' · 관람 기록</h2><p>'+esc(genreLabel(f))+' · '+(q.runtime||115)+'분 · '+esc(nameKR(f.director?.name||'감독 미상'))+'</p><small>게임 속 가상 매체와 관객의 평가입니다. 매체마다 평가 기준과 취향이 다르며 실제 인물의 발언이 아닙니다.</small><div class="grid"><div class="card"><small>평론가 평가</small><div class="v5-score">'+q.crit+'/100</div></div><div class="card"><small>관객 만족도</small><div class="v5-score">'+q.aud+'/100</div></div><div class="card"><small>표본 평균 별점</small><div class="v5-score">'+(mean?mean.toFixed(1)+'/5':'공개 전')+'</div></div></div>'+histogram+'<h3>전문 평론</h3>'+critics.slice(0,3).map(reviewItem).join('')+'<details '+(archive?'open':'')+'><summary>나머지 전문 매체 ('+(critics.length-3)+')</summary>'+critics.slice(3).map(reviewItem).join('')+'</details><h3>관객 한줄평 · '+v.audience.length+'개</h3>'+(latest.length?latest.map(audienceItem).join(''):'<p>첫 관객 반응은 실제 개봉 성적이 집계된 후 공개됩니다.</p>')+(v.audience.length>6?'<details><summary>이전 한줄평 '+(v.audience.length-6)+'개</summary>'+v.audience.slice(0,-6).reverse().map(audienceItem).join('')+'</details>':'')+'</section>'
}
function v5NewsHTML(f,full=false){const v=f.receptionV5;if(!v)return '';const news=v.news||[];const item=x=>'<article class="v5-news" data-v5-news><small>'+(x.week===0?'시사회':x.week===52?'1년 결산':'개봉 '+x.week+'주 전후')+'</small><h3>'+esc(x.title)+'</h3><p>'+esc(x.text)+'</p></article>';
 return '<section class="card"><h2>영화계 소식</h2><small>게임 내 실제 흥행·수상 기록에 기반한 가상 기사</small>'+news.slice(0,4).map(item).join('')+(news.length>4?'<details '+(full?'open':'')+'><summary>이전 소식 '+(news.length-4)+'건</summary>'+news.slice(4).map(item).join('')+'</details>':'')+'</section>'}
function v5IncidentHTML(f){const b=bxState(f),s=mdState(f),p=b.pending;if(!p||!v5Major(f))return '';const e=BX_EVENTS[p.id];
 return '<section class="card" data-bx-event data-v5-major><h2>제작자의 결단 · '+esc(e[0])+'</h2><p>현재 상황: '+(e[5]>1?'관심과 수요가 늘어나고 있습니다.':e[5]<1?'기존 수요가 줄어드는 상황입니다.':'현재 시장의 변화를 지켜보고 있습니다.')+' 자연 발생 효과는 이미 반영됐습니다. 대응 여부를 결정하세요.</p><p>추가 투자 가능 '+money(Math.max(0,Math.min(8-b.spend,s.budget-mdTotal(f))))+'</p>'+[...new Set([e[3],e[4],14])].map(i=>{const a=BX_ACTIONS[i];return '<div class="card"><b>'+esc(a[0])+'</b><p>'+money(a[1])+' · '+(i===14?'추가 비용 없이 자연 흐름 유지':a[4]+'주 · 목표 상영 요청 '+Math.round((a[2]-1)*100)+'% · 목표 수요 '+Math.round((a[3]-1)*100)+'% · 실패 가능')+'</p>'+mdBtn('이 대응 선택','bxChoose('+i+')',b.spend+a[1]>8||!mdCanSpend(f,a[1]))+'</div>'}).join('')+'</section>'
}
function v5RightsHTML(f){const s=mdState(f),o=s?.laterOffer;if(!o)return '';return '<section class="card" data-md-later><h2>추가 공개권 판매 제안</h2><p>'+esc(MD_REG[o.region])+' · '+({svod:'온라인 구독 서비스',tv:'TV 방영',home:'가정용 영상'}[o.channel]||o.channel)+' · '+money(o.amount)+'</p><p>판매하면 확정 수익을 정산에 포함합니다. 거절하면 이 권리는 보유하지만 이번 제안의 수익은 받지 못합니다.</p>'+mdBtn('확정 금액 판매','mdLaterChoice(0)',false,'primary')+mdBtn('판매하지 않기','mdLaterChoice(1)')+'</section>'}
function v5ReleaseHTML(f){const b=bxState(f),s=mdState(f),v=v5Sync(f);if(!v||!b?.models)return v5OldReleaseHTML(f);
 const r=v5FestPending(f),show=awPending(f),m=b.models[0],last=b.rows.at(-1);
 const top='<section class="card" data-v5-release data-md-release><h2>'+esc(f.title)+' · 개봉 이후</h2><p>'+ (b.week<26&&s.plan!=='stream'?'개봉 '+b.week+'주 경과':'개봉 '+f.months.length+'개월 경과')+' · 정산 '+f.months.length+'/12개월</p><div class="grid"><div class="card"><small>세계 극장 누적 매출</small><b class="big">'+money(clSum(m.gross))+'</b></div><div class="card"><small>관객</small><b class="big">'+Math.round(m.admissions/10000).toLocaleString()+'만 명</b></div></div>'+(last?'<p>최근 주간 매출 '+money(last.total)+' · 북미 '+(last.rank?last.rank+'위':'순위권 밖')+'</p>':'<p>첫 주 성적을 기다리고 있습니다.</p>')+'<p>배급팀이 일상 홍보를 자동 운영합니다. 주요 사건·시상식·추가 계약에서만 멈춥니다.</p>'+mdBtn((b.week>=26||s.plan==='stream'?'최대 4개월':'최대 4주')+' 진행 · 주요 사건에서 정지','v5Advance(4)',!!show||v5Major(f)||!!s.laterOffer,'primary','data-v5-run')+mdBtn(b.week>=26||s.plan==='stream'?'1개월씩 살펴보기':'1주씩 살펴보기','v5Advance(1)',!!show||v5Major(f)||!!s.laterOffer,'','data-v5-one')+'</section>';
 let urgent=show?(r?v5WithFest(f,r,()=>awPanel(f,show,r)):awPanel(f,show,awRound(f,show))):v5IncidentHTML(f)+v5RightsHTML(f);
 let chart='<details class="card"><summary>흥행 상세 기록 및 경쟁작</summary>'+b.rows.slice().reverse().map((x,i)=>'<p>'+(b.rows.length-i)+'주 · '+money(x.total)+' · 북미 '+(x.rank||'–')+'위 · 좌석 점유율 '+x.occupancy+'%</p>').join('')+b.rivals.map((x,i)=>'<p>'+esc(x.title)+' · '+esc(x.genre)+' · 누적 '+money(clSum(b.models[i+1]?.gross||[]))+'</p>').join('')+'</details>';
 let auto='<details class="card"><summary>자동 배급 운영 · 사용 '+money(v.autoSpend)+'</summary><p>예상 수익이 양수일 때만 투자하며 자동 추가 투자 한도는 $2M입니다. 전체 기존 예산 한도도 적용합니다.</p>'+v.auto.slice().reverse().map(x=>'<p>'+(x.week+1)+'주 · '+esc(x.name)+' · '+money(x.cost)+'</p>').join('')+'</details>';
 let impact=fvFeedbackHTML(f),lastEvent=b.events.at(-1),immediate=!!impact&&lastEvent?.week===b.week&&V5_MAJOR.has(lastEvent.id);return top+urgent+(immediate?impact:'')+v5NewsHTML(f)+v5ReviewsHTML(f)+v5FestivalHTML(f)+chart+auto+(impact&&!immediate?'<details class="card"><summary>대응 결과와 실제 수익 기여도</summary>'+impact+'</details>':'')+awSummary(f)
}
const v5OldReleaseHTML=mdReleaseHTML;
mdReleaseHTML=function(f){return v5BrowserActive&&bxState(f)?.models?v5ReleaseHTML(f):v5OldReleaseHTML(f)};
let v5ArchiveIndex=-1;
function v5Archive(f){const v=v5Sync(f);if(!v)return '';const index=S.history.findIndex(x=>x===f||mdState(x)?.seed===mdState(f)?.seed&&x.title===f.title),p=f.studioV3,x=p&&clStudio()?.catalog.find(z=>z.id===p.id),legacy=x?.legacy||f.legacyV3;
 return '<details class="card" id="v5-archive-'+index+'" data-v5-archive '+(index===v5ArchiveIndex||f===F()?'open':'')+'><summary>영화 기록관 · '+esc(f.title)+'</summary>'+(index>=0&&v5ArchiveIndex!==index?mdBtn('이 영화의 기록 페이지 열기','v5OpenArchive('+index+')',false,'','data-v5-open-film'):'')+'<h2>'+esc(f.title)+'</h2><p>'+esc(genreLabel(f))+' · 감독 '+esc(nameKR(f.director?.name||''))+'</p><p>총 제작·홍보 비용 '+money(f.cost)+' · 극장 매출 '+money(f.result?.gross||0)+' · 순손익 '+money(f.result?.profit||0)+'</p><p>역대 작품 점수 '+(1+S.history.filter(x=>x.result?.score>f.result?.score).length)+'위 · 세계 극장 매출 '+(1+S.history.filter(x=>x.result?.gross>f.result?.gross).length)+'위</p><h3>출연진과 연기 기록</h3>'+ (f.cast||[]).filter(Boolean).map(c=>'<p>'+esc(nameKR(c.name))+' · '+esc(spRole(f,c.slot)?.name||'배역 '+(c.slot+1))+' · '+(f.performance?.find(x=>x.slot===c.slot)?.score??'미기록')+'</p>').join('')+'<h3>제작진</h3>'+Object.entries(f.postV2?.contracts||{}).map(([role,c])=>'<p>'+esc(POST_ROLE[role]||role)+' · '+esc(nameKR(POST_CREW_MAP.get(c.id)?.name||'기본 제작팀'))+'</p>').join('')+'<h3>대표 장면</h3>'+(f.scenes||[]).map((s,i)=>'<p>'+esc(spScene(f,i)?.name||'장면 '+(i+1))+' · '+s.score+'점'+(s.signature?' · 명장면':'')+'</p>').join('')+v5ReviewsHTML(f,true)+v5NewsHTML(f,true)+v5FestivalHTML(f,true)+'<h3>수상 기록</h3>'+((f.awards||[]).length?f.awards.map(x=>'<p>'+esc(x)+'</p>').join(''):'<p>수상 기록 없음</p>')+(legacy?'<h3>시간에 따른 재평가</h3><p>개봉 당시 '+legacy.initial+'/100</p>'+legacy.checkpoints.map(k=>'<p>'+k.age+'년 후 · '+esc(k.label)+' · '+k.score+'/100 ('+(k.score>=legacy.initial?'+':'')+(k.score-legacy.initial)+')</p><div class="bar"><span style="width:'+k.score+'%"></span></div>').join('')+'<small>초기 평론·관객 평가와 독창성, 팬층, 명장면, 수상, 장기 재발견 가능성이 반영됩니다.</small>':'')+'</details>'
}
function v5CloseArchive(){v5ArchiveIndex=-1;view='history';render();window.scrollTo(0,0)}
function v5OpenArchive(index){if(!S.history[index])return;v5ArchiveIndex=index;view='history';render();document.getElementById('v5-archive-'+index)?.scrollIntoView?.({block:'start'})}
const v5OldResult=mdResultHTML;
mdResultHTML=function(f){return (v5BrowserActive?v5Archive(f):'')+v5OldResult(f)};
const v5OldStudio=clStudioHTML;
clStudioHTML=function(){const h=v5OldStudio(),c=clStudio();if(!c?.catalog.length)return h;return h+'<details class="card"><summary>제작사 영화 기록관</summary>'+c.catalog.slice().reverse().map(x=>{const i=S.history.findIndex(f=>f.studioV3?.id===x.id);return i>=0?mdBtn(x.title+' · 관람 기록 열기','v5OpenArchive('+i+')'):''}).join('')+'</details>'};
const V5_TERMS=[['P&A','배급·홍보비'],['MG','최소 보장금'],['FYC','시상식 홍보'],['ROI','투자 수익률'],['SVOD','구독형 온라인 공개'],['PVOD','유료 온라인 대여'],['VFX','시각 특수효과'],['GV','관객과의 대화'],['프리미어','최초 공개'],['픽업 촬영','보완 촬영'],['홀드오버','다음 주 상영 유지'],['파이널 컷','최종 편집 결정권'],['백엔드','흥행 추가 수익 배분'],['편집 문법','장면을 연결하는 편집 방식'],['러닝타임','상영시간'],['가안','임시 편집본'],['명예의 전당','명예의 전당']];
function v5Plain(root){if(!root||typeof document.createTreeWalker!=='function')return;const walker=document.createTreeWalker(root,4);let n;while(n=walker.nextNode()){if(['SCRIPT','STYLE','TEXTAREA'].includes(n.parentElement?.tagName))continue;let x=n.nodeValue;for(const [a,b] of V5_TERMS)if(a!==b)x=/^[A-Z&/]+$/.test(a)?x.replace(new RegExp('\\b'+a+'\\b','g'),b):x.replaceAll(a,b);if(x!==n.nodeValue)n.nodeValue=x}}
let v5BrowserActive=false;
function v5Install(){if(v5BrowserActive)return;v5BrowserActive=true;
 const oldLock=mdLock,oldUpdate=update,oldRender=render;
 mdLock=function(){const f=F();if(f?.phase==='marketing'&&bxState(f)&&mdState(f)?.stage==='plan'&&!mdState(f).locked){v5Prepare(f);if(mdState(f).plan==='festival'&&!mdState(f).festival?.selected)mdState(f).plan='platform'}const result=oldLock();if(f?.phase==='release'){v5Sync(f);update()}return result};
 update=function(){const f=F();if(mdState(f)?.locked&&bxState(f)?.models){v5Sync(f);if(f.phase==='done'){const h=S.history.find(x=>mdState(x)?.seed===mdState(f).seed&&x.title===f.title);if(h)h.receptionV5=clCopy(f.receptionV5)}}return oldUpdate()};
 render=function(){if(view!=='history')v5ArchiveIndex=-1;oldRender();const root=document.getElementById('app');if(view==='history'&&v5ArchiveIndex>=0&&S.history[v5ArchiveIndex])root.innerHTML=mdBtn('전체 영화 기록으로 돌아가기','v5CloseArchive()',false,'','data-v5-close-film')+v5Archive(S.history[v5ArchiveIndex]);v5Plain(root);if(view==='game'&&F()?.phase==='release'&&root){const nodes=[...root.querySelectorAll('[data-style-panel],[data-d7-panel]')];if(nodes.length){const details=document.createElement('details');details.className='card';const summary=document.createElement('summary');summary.textContent='제작 과정 및 감독 전략 기록';details.append(summary);nodes.forEach(n=>details.append(n));root.append(details)}}};render()
}
if(typeof document!=='undefined'&&typeof document.addEventListener==='function')document.addEventListener('DOMContentLoaded',v5Install,{once:true});

// V6: evaluation uses measured craft, with independent editorial/observer tastes.
// The same normalized distribution drives forecasts and the deterministic award draw.
function v6Odds(list,temperature=4.1){
 const sorted=list.map(c=>({...c,rating:Number.isFinite(c.rating)?c.rating:65})).sort((a,b)=>b.rating-a.rating||String(a.id).localeCompare(String(b.id)));
 if(!sorted.length)return [];
 const weights=sorted.map(c=>Math.exp((c.rating-sorted[0].rating)/temperature)),total=weights.reduce((a,b)=>a+b,0);
 let p=weights.map(x=>x/total);
 // Decisive races have bounded cumulative long-shot mass, not a forced upset or guaranteed favorite.
 if(p[0]>=.35){const tail=p.map(x=>x<.08),mass=p.reduce((n,x,i)=>n+(tail[i]?x:0),0),cap=.055+.045*Math.max(0,(.45-p[0])/.10);
 if(mass>cap)p=p.map((x,i)=>tail[i]?x*cap/mass:x*(1-cap)/(1-mass));}
 return sorted.map((c,i)=>({...c,prob:p[i]}));
}
function v6Pick(odds,u){
 let left=u;for(const c of odds){left-=c.prob;if(left<0)return c}return odds.at(-1);
}
function v6InviteOutlook(p){return p>=.65?'초청 전망 밝음':p>=.35?'초청 경합 중':'초청 전망 낮음'}
function v6Outlook(p){return !Number.isFinite(p)?'전망 미확정':p>=.55?'유력한 수상 후보':p>=.30?'강력한 경쟁 후보':p>=.14?'경합 중':p>=.055?'다크호스':'수상 가능성 낮음'}
function v6CatOutlook(f,show,k,r,cat,id,revealed){
 if(revealed&&cat.winner){
  const c=cat.odds?.find(z=>z.id===id);
  if(!c&&(cat.excluded?.includes(id)||show[0]==='festival'&&cat.odds?.length))return '다른 부문 수상으로 심사 제외';
  if(c)return v6Outlook(c.prob);
 }
 const p=(cat.forecast||awOdds(f,show,k,r,cat.nominees.map(z=>z.id))).find(z=>z.id===id)?.prob;
 return v6Outlook(p);
}
// Artistic quality, directing, performance, originality, social theme, audience — distinct jury models.
// These are fictional simulation weights, not actual festival rules.
const V6_FEST_WEIGHTS=[
 [.25,.15,.15,.20,.15,.10], // Sundance
 [.25,.15,.15,.15,.25,.05], // Berlin
 [.30,.25,.15,.20,.05,.05], // Cannes
 [.30,.20,.20,.20,.05,.05], // Venice
 [.25,.10,.20,.10,.10,.25]  // Toronto
];
const V6_FEST_TASTE=['독립적 시선·각본·새로운 형식','사회적 메시지·실험적 표현','작가의 시선·연출·독창성','영상 언어·연기·예술적 완성도','관객의 공감·연기·영화적 경험'];
const v6Num=(x,fallback=70)=>Number.isFinite(x)?x:fallback;
const v6Mean=(x,d=70)=>{const a=x.filter(Number.isFinite);return a.length?a.reduce((n,z)=>n+z,0)/a.length:d};
function v6Metrics(f,q){
 const a=q.stats||[70,70,70,70,70],p=f.performance||[],sc=f.scenes||[],sv=spValues(f)||[],post=f.postV2,d=post?.draft;
 const art=v6Num(a[0]),commercial=v6Num(a[1]),direct=v6Num(a[3]),ensemble=v6Num(a[2]),story=v6Num(f.script,art);
 const acting=v6Mean(p.filter(x=>x.slot<8).map(x=>x.score),ensemble),scene=v6Mean(sc.map(x=>x.score),direct);
 const tech=(role,base)=>{const c=POST_CREW_MAP.get(post?.contracts?.[role]?.id);return c?base*.72+v6Mean(c.stats,base)*.28:base};
 const original=.55*v6Num(sv[1],art)+.45*art,theme=.6*v6Num(sv[0],story)+.4*art;
 const pace=mdCl(commercial-Math.max(0,(q.runtime||115)-(postProfile(f)?.runtime||115)-5)*.45-Math.max(0,(postProfile(f)?.runtime||115)-(q.runtime||115)-12)*.30,20,100);
 return {art,story:.55*story+.45*art,direction:.70*direct+.30*scene,acting,chem:.6*acting+.4*ensemble,visual:tech('C',.55*scene+.45*direct),edit:tech('E',.45*art+.30*scene+.25*pace),music:tech('M',.6*art+.4*direct),pace,original,theme,audience:v6Num(q.aud,commercial),scene};
}
const V6_MEDIA=[
 {name:'프레임 비평',topic:'작가주의·연출',w:{art:.25,direction:.35,original:.25,theme:.15},facets:['direction','scene','original','theme','ending']},
 {name:'연기 저널',topic:'연기·앙상블',w:{acting:.60,chem:.25,direction:.10,story:.05},facets:['actor','chem','scene']},
 {name:'이야기의 기술',topic:'서사·각본',w:{story:.45,theme:.25,original:.15,pace:.15},facets:['story','rewrite','ending','theme','original']},
 {name:'카메라와 컷',topic:'촬영·편집',w:{visual:.40,edit:.35,scene:.15,direction:.10},facets:['camera','edit','scene','grammar']},
 {name:'사운드 스크린',topic:'음악·감각',w:{music:.60,scene:.15,visual:.15,art:.10},facets:['music','scene','camera']},
 {name:'극장가 리뷰',topic:'몰입·대중성',w:{pace:.35,audience:.35,acting:.15,story:.15},facets:['runtime','pace','actor','ending']},
 {name:'독립영화 통신',topic:'독창성·주제',w:{original:.35,theme:.30,art:.20,story:.15},facets:['original','theme','rewrite','ending','direction']}
];
function v6Weighted(m,w){return Object.entries(w).reduce((n,[k,v])=>n+v*v6Num(m[k]),0)}
function v6MediaScores(f,q,raw){
 const m=v6Metrics(f,q),seed=mdState(f).seed,craft=v6Mean([m.art,m.story,m.direction,m.acting,m.scene,m.original,m.theme,m.edit]);
 return V6_MEDIA.map((x,i)=>{
  const taste=v6Weighted(m,x.w),bias=(mdHash(seed,'v6:media:'+i)-.5)*15;
  let n=.43*v6Num(raw)+.57*taste+bias;
  // Above 90, exceptional ratings require exceptional craft, not accumulated promotional modifiers.
  if(n>90)n=90+(n-90)*(.65+Math.max(0,craft-90)*.035);
  const cap=craft>=97&&raw>=99?100:craft>=94?99:craft>=90?97:craft>=85?94:91;
  return Math.round(mdCl(n,15,cap));
 });
}
function v6Rate(f,q,raw){
 q.v6Raw=v6Num(raw,q.crit);q.v6Scores=v6MediaScores(f,q,q.v6Raw);
 q.crit=Math.round(v6Mean(q.v6Scores));return q.crit;
}
function v6FestMetrics(f,c){
 if(c.id==='player'){
  const q=mdState(f).finalRating||mdState(f).snapshot,m=v6Metrics(f,q);
  return [v6Num(c.crit),m.direction,m.acting,m.original,m.theme,v6Num(c.aud)];
 }
 const x=bxState(f)?.rivals?.find(z=>String(z.id)===c.id),seed=mdState(f).seed,dir=x?.director&&DB.directors.find(z=>z.id===x.director.id);
 const noise=k=>(mdHash(seed,'v6:rival:'+c.id+':'+k)-.5)*12;
 const acting=x?.cast?.length?v6Mean(x.cast.map(a=>v6Num(a.stats?.[1],c.crit))):c.crit;
 return [c.crit,.75*c.crit+.25*v6Num(dir?.stats?.[7],c.crit),.65*c.crit+.35*acting,c.crit+noise('original'),c.crit+noise('theme'),c.aud].map(x=>mdCl(v6Num(x),25,100));
}
const v6PreviousScore=awScore;
awScore=function(f,show,k,c,r){
 const base=awBase(k),a=awState(f),festival=show[0]==='festival';
 if(festival){
  const id=r?.id??a?.festival?.id??0,m=v6FestMetrics(f,c),w=V6_FEST_WEIGHTS[id]||V6_FEST_WEIGHTS[0],quality=m.reduce((n,x,i)=>n+x*w[i],0);
  const jury=r?.jury||a?.festival?.jury,shift=(mdHash(mdState(f).seed,'v6:jury:'+id+':'+c.id+':'+k)-.5)*4;
  const craft=['picture','grand','jury'].includes(k)?quality:.78*v6Num(c.score)+.22*quality;
  const taste=jury?mdCl((m[3]-m[0])*((jury.original||15)-17)/100+(m[1]-m[0])*v6Num(jury.craft,0)/40,-2,2):0;
  return craft+taste+shift+(AW_FEST[id]?.[3].includes(c.genre)?1.2:0)+(c.id==='player'&&id===0&&mdState(f).snapshot.cost<35?1.5:0);
 }
 // Existing budget-controlled campaigns and guild emphasis are retained. Prior completed guild races only.
 let n=v6PreviousScore(f,show,k,c,r);
 if(show[0]==='oscar'){
  const relevant={picture:['pga','bafta','choice','globe'],director:['dga','bafta'],lead:['sag','bafta','globe'],support:['sag','bafta','globe'],writing:['wga','bafta'],camera:['bafta','choice'],edit:['bafta','choice'],music:['bafta','globe'],ensemble:['sag','choice']}[base]||[];
  let linked=0;for(const id of relevant){const prev=a?.rounds?.[id];if(prev?.stage!=='done')continue;const cat=prev.categories?.[k]||prev.categories?.[base];if(cat?.winner===c.id)linked+=id==='pga'||id==='dga'||id==='sag'||id==='wga'?1.7:1.0}
  n+=Math.min(5,linked);
 }
 return v6Num(n,v6Num(c.score));
};
// Evidence dictionary: names are obtained exclusively from this film's cast, credits and screenplay.
function v6Facets(f,q){
 const m=v6Metrics(f,q),out=[],add=(kind,key,label,score,extra={})=>out.push({kind,key,label,score:v6Num(score),...extra});
 const director=nameKR(f.director?.name||'연출진');
 add('direction','direction',director+'의 연출',m.direction);
 add('story','story','각본의 인물과 이야기',m.story);
 add('theme','theme','영화의 주제 의식',m.theme);
 add('original','original','장르를 해석하는 방식',m.original);
 add('pace','pace','이야기의 속도',m.pace);
 add('runtime','runtime',(q.runtime||115)+'분의 상영시간',m.pace);
 for(const p of f.performance||[]){const c=f.cast?.[p.slot];if(!c||!Number.isFinite(p.score))continue;const name=nameKR(c.name);
  add('actor','actor:'+p.slot,name+'의 연기',p.score,{name,role:spRole(f,p.slot)?.name||'배역 '+(p.slot+1),slot:p.slot})}
 for(const [i,x] of (f.scenes||[]).entries()){if(!Number.isFinite(x.score))continue;const name=spScene(f,i)?.name||'장면 '+(i+1);
  add('scene','scene:'+i,'「'+name+'」 장면',x.score,{signature:!!x.signature})}
 const pair=(f.scenes||[]).map((x,i)=>({i,actors:spSceneSlots(f,i).map(j=>f.cast?.[j]).filter(Boolean)})).filter(x=>x.actors.length>=2)
  .map(x=>({...x,value:sceneChemistry(x.actors,f)?.value||0})).sort((a,b)=>b.value-a.value)[0];
 if(pair&&pair.value>0)add('chem','chem',pair.actors.slice(0,2).map(x=>nameKR(x.name)).join('와 ')+'의 호흡',mdCl(m.chem+pair.value*.3,0,100));
 else add('chem','chem','배우들의 앙상블',m.chem);
 const rw=f.screenplay?.rewriteV4;if(rw?.choice)add('rewrite','rewrite',director+'의 각본 수정',m.story,{detail:rw.proposal||'수정안'});
 const post=f.postV2,d=post?.draft,profile=postProfile(f);
 for(const [role,kind,metric,label] of [['C','camera','visual','촬영'],['E','edit','edit','편집'],['M','music','music','음악']]){
  const crew=POST_CREW_MAP.get(post?.contracts?.[role]?.id);add(kind,'crew:'+role,crew?nameKR(crew.name)+'의 '+label:'영화의 '+label,m[metric],{name:crew?nameKR(crew.name):null});
 }
 if(d&&profile){
  const end=d.ending==='base'?profile.base:profile.variants.find(x=>x.id===d.ending)?.label;
  if(end)add('ending','ending','「'+end+'」 결말',m.story);
  const gram=POST_GRAMMARS[d.grammar]?.name;if(gram)add('grammar','grammar',gram+' 편집',m.edit);
 }
 return out;
}
function v6FacetSentence(x,variant=0){
 const name=x.label,good=x.score>=80,weak=x.score<65;
 const phrases={
  actor:good?['인물의 내면이 쉽게 읽히지 않으면서도 설득력 있다.','배역 자체에 집중하게 만드는 연기다.','다른 출연진과 대조되는 존재감이 있다.']:['배역의 감정선을 충분히 납득시키지 못한다.','인물보다 연기하고 있다는 사실이 먼저 의식된다.','캐릭터의 변화에 더 많은 설득력이 필요하다.'],
  scene:good?['단독으로 기억해 둘 만한 완결성을 갖는다.','장면 구성의 의도가 분명하게 전달된다.','영화의 인상을 결정짓는 중요한 대목이다.']:['앞뒤 장면과 비교할 때 완성도가 떨어진다.','극적 무게에 비해 인상이 약하다.','극의 흐름에 충분히 기여하지 못한다.'],
  music:good?['영상의 분위기와 별개로 귀에 남는다.','감정의 강도를 자연스럽게 조절한다.','영화의 정체성을 만드는 중요한 요소다.']:['영화의 정서와 충분히 맞물리지 않는다.','장면이 요구하는 정서를 더 섬세하게 다룰 필요가 있다.','감각적인 인상을 강화하지 못한다.'],
  camera:good?['장면을 읽는 즐거움을 높인다.','화면을 통한 이야기 전달이 효과적이다.','시각적 완성도의 핵심이다.']:['시각적인 인상에 비해 전달력은 약하다.','장면마다 전달되는 힘이 고르지 않다.','화면의 목적을 더 명확하게 잡을 필요가 있다.'],
  edit:good?['장면 사이의 관계를 자연스럽게 이어 준다.','장면의 길이와 긴장감을 균형 있게 조율한다.','전체 구조를 명료하게 만든다.']:['장면 사이의 리듬이 일정하지 않다.','전체 흐름을 더 조밀하게 정리할 필요가 있다.','장면의 강약을 충분히 구분하지 못한다.'],
  runtime:good?['서사를 따라가기 적절하다.','집중을 잃지 않고 볼 수 있는 구성이다.','상영시간만큼 충분한 볼거리를 갖췄다.']:['서사의 밀도에 비해 부담스럽다.','일부 관객에게 집중력의 장벽이 될 수 있다.','영화의 호흡이 관객의 인내를 요구한다.'],
  default:good?['작품의 시선을 선명하게 만든다.','영화의 주된 의도와 자연스럽게 맞물린다.','작품을 추천할 만한 중요한 이유다.']:['의도에 비해 구현된 결과가 아쉽다.','영화 전체와의 균형에서 의문이 남는다.','완성도를 제약하는 지점이다.']
 };
 const list=phrases[x.kind]||phrases.default;
 // Medium performance is neither praised as flawless nor described as a disaster.
 return v6Particle(name,'은','는')+' '+(x.score>=65&&x.score<80?['의도는 이해되지만 구현의 밀도에 아쉬움이 남는다.','제 역할은 하지만 결정적인 인상을 남기지는 않는다.','다른 부분과 비교해 호불호가 갈릴 만하다.'][variant%3]:list[variant%list.length]);
}
function v6Critics(f){
 const s=mdState(f),q=s.finalRating||s.snapshot,facets=v6Facets(f,q),scores=q.v6Scores||v6MediaScores(f,q,q.v6Raw??q.crit),seed=s.seed;
 return V6_MEDIA.map((media,i)=>{
  const relevant=facets.filter(x=>media.facets.includes(x.kind)),pool=relevant.length?relevant:facets;
  const rank=pool.slice().sort((a,b)=>b.score-a.score||a.key.localeCompare(b.key)),best=rank[0],worst=rank.at(-1);
  const distinct=facets.filter(x=>x.key!==best.key&&x.key!==worst.key),contrast=distinct.sort((a,b)=>a.score-b.score)[i%Math.min(4,Math.max(1,distinct.length))]||worst;
  const score=scores[i],v=Math.floor(mdHash(seed,'v6:prose:'+i)*3),name='《'+f.title+'》',genre=genreLabel(f),runtime=q.runtime||115;
  const tier=score>=90?0:score>=80?1:score>=65?2:3;
 const stance=[
 ['올해의 영화 목록에서 빠지기 어려운 작품이다.','작가의 시선이 살아 있는 수작이다.','감독의 야심과 결과 사이에 간극이 있다.','작가의 의도만으로 영화가 성립하지는 않는다.'],
 ['배우의 실제 성취가 영화의 등급을 끌어올렸다.','배역을 살려 낸 출연진의 공이 크다.','개인의 성취와 앙상블의 온도 차가 크다.','배우의 역량을 충분히 끌어내지 못한 결과다.'],
 ['이야기를 만드는 기술에서 단연 돋보인다.','각본의 장점이 영화에 남아 있다.','좋은 발상과 완성된 서사는 별개의 문제다.','이야기의 구조부터 다시 검토할 필요가 있다.'],
 ['화면 자체가 영화의 존재 이유가 된다.','시각적 성취가 영화를 떠받친다.','정교한 대목과 거친 대목이 교차한다.','영상 언어가 서사를 충분히 뒷받침하지 못한다.'],
 ['청각적 표현까지 빠짐없이 감상할 가치가 있다.','음악과 화면의 관계가 인상적인 작품이다.','소리의 성취가 다른 부분까지 보완하지는 못한다.','음악과 영상의 결합이 기대에 못 미친다.'],
 ['폭넓은 추천이 가능한 올해의 강력한 작품이다.','취향이 맞는 관객에게 충분히 추천할 만하다.','관객층에 따라 반응이 갈릴 가능성이 크다.','일반 관객에게 추천하기는 쉽지 않다.'],
 ['새로운 표현을 기대하는 관객에게 놓치기 아까운 작품이다.','익숙한 장르에서 자기만의 시선을 찾았다.','실험적 선택이 모두 성과로 이어진 것은 아니다.','새로운 시도만으로 완성도의 부족을 상쇄하기 어렵다.']
 ][i][tier];
  const primary=v6FacetSentence(score>=80?best:worst,v),secondary=v6FacetSentence(score>=80?(worst.key!==best.key?worst:contrast):best,(v+1)%3);
  const extra=[
   (best.signature?'실제 촬영에서 명장면으로 기록된 '+best.label+'에 주목할 만하다.':null),
   (best.role?best.name+'이 맡은 '+best.role+'의 실제 연기 성과가 이 평가의 중심이다.':null),
   (pool.find(x=>x.kind==='rewrite')?.detail?'선택된 수정 방향은 '+pool.find(x=>x.kind==='rewrite').detail+'이다.':null),
   (pool.find(x=>x.kind==='grammar')?'최종본의 '+pool.find(x=>x.kind==='grammar').label+'도 화면의 연결을 판단하는 근거다.':null),
   (pool.find(x=>x.kind==='music')?.name?'음악을 맡은 '+pool.find(x=>x.kind==='music').name+'의 작업도 별도로 고려했다.':null),
   null,null
  ][i];
  const texts=[
    [name+'에서 중요한 것은 사건보다 그것을 바라보는 연출의 관점이다.',primary,secondary,stance],
    ['이 '+genre+' 영화는 배우들이 인물을 얼마나 납득시키는지로 평가할 가치가 있다.',primary,secondary,stance],
    ['이야기의 설계와 완성된 영화 사이의 관계를 살펴보았다.',primary,secondary,stance],
    ['화면과 장면 사이의 연결이 '+name+'의 인상을 결정한다.',primary,secondary,stance],
    ['음악과 영상이 각각 독립적으로 존재하는지, 하나의 영화로 결합하는지가 관건이다.',primary,secondary,stance],
    [runtime+'분 분량의 '+genre+' 영화가 얼마나 다양한 관객을 붙잡을 수 있을지 살펴보았다.',primary,secondary,stance],
    [name+'이 익숙한 장르와 다른 시선을 얼마나 제시하는지에 주목했다.',primary,secondary,stance]
  ];
  return {name:media.name,topic:media.topic,score,text:(extra?[...texts[i].slice(0,3),extra,texts[i][3]]:texts[i]).join(' '),evidence:(score>=80?best:worst).key,evidenceKeys:[best.key,worst.key],version:6};
 });
}
const V6_PERSONAS=[
 ['작가주의 팬',['direction','original','theme','ending'],.1,'montage'],
 ['일반 관객',['runtime','pace','story','ending'],0,'sunday'],
 ['배우 팬',['actor','chem'],.6,'starstruck'],
 ['장르 마니아',['pace','original','scene'],.15,'genreclub'],
 ['음악 애호가',['music','scene'],.2,'soundtrack'],
 ['영화제 관객',['theme','direction','original','rewrite'],.3,'festivalgoer'],
 ['냉소적 관객',['story','pace','runtime','direction'],-.8,'overrated'],
 ['촬영·편집 팬',['camera','edit','grammar','scene'],.25,'framecut'],
 ['각본 애호가',['story','ending','rewrite','theme'],.05,'plotnote'],
 ['친구와 관람',['actor','pace','scene'],.05,'moviedate'],
 ['재관람 관객',['scene','music','actor','ending'],.35,'rewatch'],
 ['까다로운 관객',['chem','scene','story','edit'],-.45,'criticaleye']
];
// Short colloquial audience voices with varying syntax and stance. No invented dialogue,
// scenes, plot details or personnel; topic-specific claims use known production evidence.
const V6_AUDIENCE_LINES={
 actor:[
  ['{x} 보는 재미가 상당했음.','{x} 때문에 영화에 집중하게 됐다.','{x}만으로도 관람료 아깝지 않다.','{x}, 배우 이름보다 배역이 기억날 정도였다.','{x}, 이 정도면 다시 보고 싶다.','연기가 영화의 중심을 잡아 주더라. {x} 좋았음.'],
  ['{x}는 괜찮은 순간도 있고 어색한 순간도 있고.','{x} 기대가 너무 컸나 보다.','{x}에 좀 더 설득력이 있었으면 좋았을 듯.','{x}만 따로 보면 나쁘진 않은데 마음이 가진 않았다.','{x} 호불호 갈릴 것 같긴 함.','배역에 완전히 몰입하기엔 {x}가 아쉬웠다.']],
 scene:[
  ['{x} 진짜 좋았다.','{x} 하나가 오래 기억에 남을 것 같다.','{x}에서 영화의 장점이 가장 잘 보임.','다시 보면 {x}부터 떠오를 듯.','{x} 보는 순간 이 영화가 좀 다르게 느껴졌다.','{x}는 나중에 꼭 다시 보고 싶은 부분.'],
  ['{x}가 아쉬웠다. 다른 부분은 괜찮았는데.','{x}에서 집중력이 좀 떨어졌음.','{x}에 더 힘을 줬으면 좋았을 텐데.','{x}는 기대와 달랐다.','{x}는 앞뒤 흐름과 잘 맞는지 모르겠음.','{x}까지 와서 좀 지쳤다.']],
 music:[
  ['{x} 좋았다. 영화 끝나고도 생각남.','음악에 귀가 쏠렸다. 특히 {x}.','{x} 때문에 영화의 분위기를 제대로 느꼈다.','소리까지 제대로 챙겨 듣고 싶은 영화. {x}가 좋음.','{x}, 이 영화에서 빼놓기 힘든 장점.','{x}만큼은 취향에 딱 맞았음.'],
  ['{x}가 제 취향은 아니었습니다.','{x}에 기대가 컸는데 생각보다 인상이 약하다.','영화와 {x}가 잘 어울린다는 느낌은 못 받음.','{x}도 좀 더 힘이 있었으면.','음악이 중요한 영화인데 {x}는 아쉬웠다.','{x}에서 더 강한 인상을 기대했음.']],
 runtime:[
  ['{x}, 생각보다 부담 없이 봤다.','{x}가 길게 느껴지지 않았음.','이 정도 내용이면 {x}도 괜찮다고 생각.','{x} 걱정했는데 집중해서 봄.','{x} 잘 활용한 영화 같음.','{x}만큼 시간을 쓴 보람이 있었다.'],
  ['{x}라니, 좀 더 짧았어도 됐을 듯.','{x} 내내 집중하기는 힘들었음.','{x}는 저한테 좀 부담스러웠습니다.','잘 만든 부분은 알겠는데 {x}는 쉽지 않네.','{x} 때문에 가볍게 추천하긴 어렵다.','{x}에 비해 이야기가 덜 꽉 찬 느낌.']],
 default:[
  ['{x} 때문에 이 영화가 오래 기억날 듯.','{x}가 마음에 들었습니다. 이런 작품 또 보고 싶다.','{x}에서 이 영화의 매력을 느꼈다.','{x}가 기대 이상이었다.','{x}가 뻔하지 않아서 좋았음.','영화 전체보다 {x}가 더 오래 생각날 것 같다.','{x} 덕에 끝까지 집중해서 봤다.','친구한테 추천한다면 {x}부터 얘기할 듯.'],
  ['{x}에 대해서는 호평에 공감하기 어렵다.','{x}가 좀 아쉽네.','{x} 때문에 호불호가 갈릴 만한 영화.','잘 만든 건 인정하지만 {x}는 제 취향 아님.','{x}, 기대했던 만큼은 아니었다.','{x}에서 영화가 하고 싶은 말이 잘 안 와닿았음.','{x}에 조금 더 공을 들였으면 어땠을까.','{x}는 좋다는 분들도 이해되지만 나는 글쎄.']]
};
function v6Audience(f,week,previous){
 const s=mdState(f),q=s.finalRating||s.snapshot,b=bxState(f),row=b?.rows?.[week-1],model=b?.models?.[0],e=v6Facets(f,q),seen=new Set(previous.map(x=>x.text)),out=[];
 const mood=v6Num(q.aud)+(model?(model.sat-model.expect)*.12:0);
 for(let j=0;j<3;j++){
  const n=(week-1)*3+j,persona=V6_PERSONAS[(n+Math.floor(mdHash(s.seed,'v6:persona-offset')*12))%12],pool=e.filter(x=>persona[1].includes(x.kind)),all=pool.length?pool:e;
  const a=Math.floor(mdHash(s.seed,'v6:facet:'+n)*all.length),noise=(mdHash(s.seed,'v6:stars:'+n)-.5)*1.8;
  for(let attempt=0;attempt<Math.max(24,all.length*20);attempt++){
   const x=all[(a+attempt)%all.length],rating=mdCl(Math.round((1+(.48*mood+.52*x.score-45)/13.5+persona[2]+noise)*2)/2,.5,5);
   const positive=x.score>=76&&(rating>=3.5||x.score>=88);
   const bank=(V6_AUDIENCE_LINES[x.kind]||V6_AUDIENCE_LINES.default)[positive?0:1],i=Math.floor(mdHash(s.seed,'v6:line:'+n)*bank.length+Math.floor(attempt/all.length))%bank.length;
   let text=bank[i].replace(/\{x\}([은는이가을를과와])/g,(_,j)=>{const pair=['은는','이가','을를','과와'].find(p=>p.includes(j));return v6Particle(x.label,pair[0],pair[1])}).replaceAll('{x}',x.label);
   // Add an occasional natural reaction consistent with overall rating, not an invented plot fact.
   const ending=rating>=4.5?' 올해 본 영화 중 기억에 남을 것 같다.':rating<=2?' 다시 볼 생각은 없음.':rating===3?' 한 번 본 걸로 충분하다.':'';
   if(attempt>=all.length*bank.length&&ending)text+=ending;
   if(seen.has(text))continue;seen.add(text);
   const likes=Math.max(1,Math.round(Math.min(3000,(row?.admit||model?.admissions||1000)*.00022)*(.25+mdHash(s.seed,'v6:like:'+n)*1.5)*(rating>=4.5||rating<=2?1.3:.8)));
   out.push({week,user:persona[3]+String(10+Math.floor(mdHash(s.seed,'v6:user:'+n)*89)),persona:persona[0],stars:rating,text,likes,evidence:x.key,version:6});break;
  }
 }
 return out
}

function v6Particle(word,consonant,vowel){const n=word.charCodeAt(word.length-1);return word+(n>=44032&&n<=55203&&(n-44032)%28?consonant:vowel)}
