const fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto');
const html=fs.readFileSync('index.html','utf8'),data=html.match(/<script id="data"[^>]*>([\s\S]*?)<\/script>/)[1],src=html.match(/<script>([\s\S]*?)<\/script><\/body><\/html>/)[1],stop=src.lastIndexOf('syncChemistry();save();render();');
const digest=crypto.createHash('sha256').update(data).digest('hex');
if(digest!=='ac6c238e92abebb971d831f97bdacc39836967a3da9d88928b51f0b0ae07bb27')throw Error('approved DB changed '+digest);
const ext=[...html.matchAll(/<script src="\.\/([^"?]+)[^"]*"/g)].map(x=>fs.readFileSync(x[1],'utf8')).join('\n');
const sandbox={document:{getElementById:()=>({textContent:data})},localStorage:{getItem:()=>null,setItem:()=>{}},location:{pathname:'/',search:''},window:{scrollTo:()=>{}},URLSearchParams,console,confirm:()=>true};
console.log(JSON.stringify(vm.runInNewContext(ext+'\n'+src.slice(0,stop)+'\n('+function(){
 const ok=(b,m)=>{if(!b)throw Error(m)};
 const original=JSON.stringify(DB),scores=[],counts={supported:0,retained:0,elite:0},samples={};let cross=0,deltaMin=100,deltaMax=-100,ticketMin=100,ticketMax=-100;
 for(const a of DB.cards){const r=actorGenreV2Row(a),p=genreProfile(a);ok(r&&p.length===17&&r[1].length===17,'missing '+a.id);ok(r[2]===(Number.isInteger(a.year)?a.year:a.filmYear),'cutoff');
  for(let i=0;i<17;i++){const v=p[i],e=actorGenreV2Evidence(a,i);ok(Number.isInteger(v)&&v>=25&&v<=99,'range '+a.id);if(e){ok(e[0]<=r[2]&&typeof e[1]==='string','future '+a.id);counts.supported++}else{/* Evidence gaps preserve existing scores per audit policy. */counts.retained++}if(v>=95)counts.elite++;scores.push(v);
  const f={genre:genreNames[i],subGenre:''},d=genreDelta(a,f),t=genreTicket(a,f);ok(d>=-12&&d<=8&&t>=0&&t<=100,'bounded game effects');deltaMin=Math.min(deltaMin,d);deltaMax=Math.max(deltaMax,d);ticketMin=Math.min(ticketMin,t);ticketMax=Math.max(ticketMax,t);
  ok(genreFit(a,{genre:genreNames[i],subGenre:genreNames[(i+1)%17]})===Math.round(v*.7+p[(i+1)%17]*.3),'mixed');cross++}
  const saved=JSON.parse(JSON.stringify(a));ok(genreProfile(saved).join()===p.join(),'old saved card');
 }
 const find=id=>DB.cards.find(a=>a.id===id),get=(id,g)=>genreScore(find(id),g);
 ok(get('2004:Jim Carrey','로맨스')===94&&get('2008:Jim Carrey','로맨스')===94&&get('2020:Jim Carrey','로맨스')===94,'Carrey persistence');
 ok(get('1994:Jim Carrey','로맨스')<97&&get('1994:Jim Carrey','전기')<94,'future leakage');
 for(const a of DB.cards.filter(x=>['Jim Carrey','Arnold Schwarzenegger','Kate Winslet'].includes(x.id.split(':')[1])))samples[a.id]=[genreScore(a,'로맨스'),genreScore(a,'액션'),genreScore(a,'코미디')];
 for(const d of DB.directors)ok(genreProfile(d).join()===DIRECTOR_GENRE_V2[d.id].join(),'director changed');
 ok(counts.retained===8320,'expected retained ratings');ok(get('2026:Hugh Jackman','뮤지컬')===98&&get('2026:Timothée Chalamet','뮤지컬')===92&&get('2026:Ryan Gosling','뮤지컬')===95&&get('2025:Emma Stone','뮤지컬')===96&&get('2022:Michelle Williams','뮤지컬')===86,'musical regression');
 const a=find('2004:Jim Carrey'),f={genre:'로맨스',cast:Array(10).fill(null),screenplay:{version:1,id:SCREENPLAYS_V1.find(p=>p.genre==='로맨스').id},scenes:[]};
 const q=cvRoleInfo(f,a,0);ok(q.genre===94&&q.combined===q.fit*.75+94*.25,'casting integration');ok(genreDelta(a,f)>genreDelta(a,{genre:'전쟁'}),'shooting genre effect');ok(genreTicket(a,f)>genreTicket(a,{genre:'전쟁'}),'commercial effect');
 // The same genre rating must never generate the generic art bonus again.
 S.film={cast:[a,a,a],active:[{id:'K:GENRE',art:1,hype:0}]};ok(bonuses()[0]===0,'duplicate genre bonus');
 ok(JSON.stringify(DB)===original,'runtime DB mutated');ok(cross===31705&&counts.elite/cross<.025,'coverage/inflation');
 return {cards:DB.cards.length,genres:genreNames.length,cross,counts,mean:scores.reduce((s,x)=>s+x,0)/cross,deltaMin,deltaMax,ticketMin,ticketMax,samples,dbUnchanged:true,savedCards:true,directors:DB.directors.length};
}.toString()+')()',sandbox,{timeout:120000})));
