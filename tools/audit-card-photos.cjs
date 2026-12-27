// Use the exact runtime photo resolver (including inline year-specific overrides) rather than an obsolete subset of manifests.
const fs=require('node:fs'),vm=require('node:vm');
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const html=fs.readFileSync('index.html','utf8');
const data=html.match(/<script[^>]*id="data"[^>]*>([\s\S]*?)<\/script>/)[1];
const source=html.match(/<script>([\s\S]*?)<\/script><\/body><\/html>/)[1];
const stop=source.lastIndexOf('syncChemistry();save();render();');
if(stop<0)throw Error('runtime not found');
const manifests={all:read('all-card-photos.json'),director:read('director-photos.json'),tmdb:read('tmdb-photos.json'),cached:read('cached-photos.json'),api:read('api/images.json'),catalogue:read('image-catalogue.json'),external:read('external-stills.json')};
const sandbox={document:{getElementById:()=>({textContent:data})},localStorage:{getItem:()=>null,setItem:()=>{}},location:{pathname:'/',search:'?preview=all'},window:{},URLSearchParams,console,manifests};
const rows=vm.runInNewContext(source.slice(0,stop)+`
allCardPhotos=manifests.all;directorPhotos=manifests.director;tmdbPhotos=manifests.tmdb;cachedPhotos=manifests.cached;imageAPI=manifests.api;catalogue=manifests.catalogue;externalStills=manifests.external.roles;
[...DB.cards,...DB.directors].map(a=>{const director=a.id.startsWith('D:'),candidates=[];brokenPhotos.clear();for(let i=0;i<20;i++){const p=currentPhoto({dataset:{photoId:a.id,photoPerson:a.name}});if(!p?.url||brokenPhotos.has(p.url))break;brokenPhotos.add(p.url);if(director?p.kind==='profile':p.kind==='role'&&p.film===a.film&&(!p.filmYear||p.filmYear===a.filmYear))candidates.push({url:p.url,kind:p.kind,film:p.film,filmYear:p.filmYear})}brokenPhotos.clear();return {id:a.id,name:a.name,film:a.film,filmYear:a.filmYear,director,candidates}})`,sandbox,{timeout:120000});
fs.writeFileSync('photo-resolver-audit.json',JSON.stringify(rows,null,2));
console.log('Resolved',rows.length,'photos, unregistered',rows.filter(r=>!r.candidates.length).length);
