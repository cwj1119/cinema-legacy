const fs=require('node:fs');const vm=require('node:vm');const html=fs.readFileSync('index.html','utf8');const data=html.match(/<script id="data"[^>]*>([\s\S]*?)<\/script>/)[1];const source=html.match(/<script>([\s\S]*?)<\/script><\/body><\/html>/)[1];const stop=source.lastIndexOf('syncChemistry();save();render();');if(stop<0)throw Error('missing runtime');const sandbox={document:{getElementById:()=>({textContent:data})},localStorage:{getItem:()=>null,setItem:()=>{}},location:{pathname:'/',search:''},window:{},URLSearchParams,console};const result=vm.runInNewContext(source.slice(0,stop)+'\n('+function(){
 const assert=(v,m)=>{if(!v)throw Error(m)};
 const active=chemistryActiveRules.filter(r=>r.dir),newRules=active.filter(r=>r.id.startsWith('DC4:'));
 assert(newRules.length===505,'new rules');assert(active.length===745,'director rules');assert(new Set(active.map(r=>chemKey(r.dir))).size===129,'coverage');
 assert(newRules.filter(r=>r.actors.length===2).length===100,'trios');
 assert(new Set(active.map(r=>chemKey(r.dir)+'|'+r.actors.map(chemKey).sort().join('+'))).size===745,'duplicate identity rule');
 const as=new Map(DB.cards.map(a=>[a.id,a])),dirs=new Map(DB.directors.map(a=>[personKey(a),a]));
 let exact=0;
 for(const r of active){const m=directorChemMeta[r.id];if(!m||!m.exactCardIds.every(ids=>ids.length))continue;const cs=m.exactCardIds.map((ids,i)=>({...as.get(ids[0]),slot:i}));const f={cast:cs,director:dirs.get(chemKey(r.dir)),genre:'드라마'};const match=calculateChemistry(f).find(x=>x.id===r.id);assert(match&&match.exact,'exact '+r.id);assert(match.art<=2&&match.hype<=2,'per-rule limit');assert(match.art>=r.art&&match.hype>=r.hype,'bonus');exact++}
 const trio=newRules.find(r=>r.id==='DC4:martinmcdonagh|brendangleeson+colinfarrell');assert(trio,'McDonagh trio');
 const actors=trio.actors.map((a,i)=>({...DB.cards.find(c=>personKey(c)===chemKey(a)),slot:i}));const f={cast:actors,director:dirs.get(chemKey(trio.dir)),genre:'드라마'};const rules=calculateChemistry(f);assert(rules.some(r=>r.id===trio.id),'trigger');const kept=directorChemResolved(rules);assert(kept.some(r=>r.id===trio.id)&&!kept.some(r=>r.dir&&r.actors.length===1),'trio supersession');
 assert(!calculateChemistry({...f,cast:actors.slice(0,1)}).some(r=>r.id===trio.id),'requires both');assert(sceneChemistry(actors,f).value<=3,'scene ceiling');
 assert(chemistryBonuses(active).join()==='3,2','director ceiling');
 assert(chemistryActiveRules.length+chemistryRetiredRules.length===DB.chem.length,'catalogue partition');
 assert(exact>0,'representative card matches');
 return {active:active.length,new:newRules.length,trios:100,coverage:129,exact,missing:DB.directors.filter(d=>!active.some(r=>chemKey(r.dir)===personKey(d))).map(d=>d.name)};
}.toString()+')()',sandbox,{timeout:120000});console.log(JSON.stringify(result));