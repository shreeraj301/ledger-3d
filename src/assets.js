// Large files live outside the small atomic workspace snapshot.
let dbPromise,pdfLib
const temporaryFiles=new Map()
function database(){
 return dbPromise??=new Promise((resolve,reject)=>{
  let op=indexedDB.open('habitat-files-5a',1)
  op.onupgradeneeded=()=>op.result.createObjectStore('files')
  op.onsuccess=()=>resolve(op.result);op.onerror=()=>reject(op.error)
 })
}
async function binary(id,file){
 if(temporaryFiles.has(id))return temporaryFiles.get(id)
 if(!persistent&&file){temporaryFiles.set(id,file);return file}
 const db=await database()
 return new Promise((resolve,reject)=>{
  let tx=db.transaction('files',file?'readwrite':'readonly'),s=tx.objectStore('files'),op=file?s.put(file,id):s.get(id)
  tx.oncomplete=()=>resolve(op.result);tx.onabort=()=>reject(tx.error)
 })
}
const asURL=b=>new Promise((resolve,reject)=>{let r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.readAsDataURL(b)})
const blobURL=s=>new Blob([Uint8Array.from(atob(s.split(',')[1]),x=>x.charCodeAt(0))],{type:s.slice(5,s.indexOf(';'))})
async function pdfFile(file){
 if(!pdfLib)pdfLib=(async()=>{
  const [lib,worker]=pdfSources.map(s=>URL.createObjectURL(blobURL(s)))
  const mod=await import(lib)
  mod.GlobalWorkerOptions.workerSrc=worker
  return mod
 })()
 return (await pdfLib).getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false,useSystemFonts:true,useWasm:false}).promise
}
async function ingest(file,imageOnly=false){
 if(!file?.size)return
 ensure(file.size<=25*1024**2,'Choose a file under 25 MB.')
 const pdf=file.type==='application/pdf'
 ensure(pdf&&!imageOnly||/^image\/(png|jpeg|webp)$/.test(file.type),'Choose PNG, JPG, WebP or a drawing PDF.')
 let pages=1
 if(pdf){const doc=await pdfFile(file);pages=doc.numPages;await doc.destroy()}
 else {const bitmap=await createImageBitmap(file);bitmap.close()}
 const asset={id:uid(),name:file.name,type:file.type,pages}
 await binary(asset.id,file)
 return asset
}
async function getFile(a){let file=await binary(a.id);ensure(file,'File unavailable here. Restore a complete backup.');return file}
function download(blob,name){
 const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
const assetButton=a=>a?btn('asset'+assets().findIndex(v=>v.id===a.id),ic('file',15)+esc(a.name),'link'):''
const projectAssets=p=>[...p.docs.flatMap(d=>d.versions),...p.reviews,...p.notes].map(x=>x.asset).filter(Boolean)
const assets=()=>projectAssets(P)
async function backup(){
 const data=structuredClone(workspace),files={}
 for(let a of data.projects.flatMap(projectAssets))files[a.id]=await asURL(await getFile(a))
 download(new Blob([JSON.stringify({data,files})],{type:'application/json'}),'Ledger-workspace.json')
}
async function restore(file){
 const {data,files}=JSON.parse(await file.text());valid(data)
 // Import as copies. Remap IDs across receipts, marks and history as well as active sheets.
 const map=new Map(),replace=v=>typeof v==='string'&&map.has(v)?map.get(v):v
 for(let p of data.projects){
  for(let x of [p,...p.docs,...p.docs.flatMap(d=>d.versions),...p.reviews,...projectAssets(p)])map.set(x.id,uid())
  for(let a of projectAssets(p)){
   ensure(/^data:(image\/(png|jpeg|webp)|application\/pdf);base64,/.test(files[a.id]),'Incomplete file backup.')
   await binary(map.get(a.id),blobURL(files[a.id]))
  }
 }
 return JSON.parse(JSON.stringify(data.projects),(k,v)=>['id','projectId','parent','request','ref','review'].includes(k)?replace(v):k==='refs'?v.map(replace):v)
}
function camera(){return {mode,current,upper,sunTime,hour,section,tagged,pose:engine.pose(),bookmark:engine.bookmark(),priorUpper,lastMode,compare,quality,materialChoice:materialChoice.slice()}}
function recall(s){
 if(!validView(s))return
 ;({mode,current,upper,sunTime,section,tagged,priorUpper,lastMode,quality}=s)
 compare=s.compare??null;hour=s.hour??[8,12,17,20][sunTime];materialChoice=s.materialChoice?.slice()||Array(5).fill(null);applyFinishes()
 engine.set(s.pose,true);engine.setBookmark(s.bookmark||null);engine.relocate();engine.invalidate()
}
function selectProject(){
 modal('Projects',`<small>${persistent?'Saved on this browser':'Temporary session'}</small>${damaged?'<p class="error">The stored workspace could not be read. The original is preserved. Save a copy before recovery.</p>'+btn('recover','Save raw workspace','minor'):''}<div class="menu">${workspace.projects.map((p,i)=>btn('switch'+i,ic(p.model==='court'?'home':'file')+esc(p.name)+'<small>'+(p.archived?'Archived':esc(p.location))+'</small>',p.id===P.id?'chosen':'')).join('')}</div>
 <div class="actions">${btn('newProject',ic('plus')+' New project','primary')}${btn('editProject','Edit current','minor')}</div>
 <div class="refs">${btn('archive',P.archived?'Unarchive':'Archive current','link')}${undo?btn('undo','Undo last edit','link'):''}</div>
 <h3>Workspace backup</h3><p>Includes all projects and original files. Keep a private copy before moving browsers.</p>${btn('backup',ic('download')+' Save backup','minor')}
 <form data-kind="restore">${fileInput('Import backup as copies','.json',true)}${saveButton('Restore copies')}</form>`)
}
function projectForm(edit){
 const p=edit?P:fresh()
 modal(edit?'Project details':'New project',`<form data-kind="${edit?'editProject':'newProject'}">
 ${field('projectName','Project name',p.name)}${field('place','Location',p.location)}${field('actor','Architect',p.architect)}${field('family','Homeowner or household',p.family,false)}${field('studioName','Studio name',p.studio,false)}
 ${edit?'':selectInput('model','Workspace',[['court','Courtyard house · two floors'],['paper','Drawings only']],p.model)}
 ${edit&&p.model==='paper'?'':selectInput('facade','Street screen',[[0,'Fine timber fins'],[1,'Angled timber blades'],[2,'Deep shaded veranda']],p.facade||0)}
 ${selectInput('palette','House palette',[[0,'Natural lime & teak'],[1,'Terracotta & dark oak'],[2,'Chalk & pale ash']],p.palette)}
 <p>The house is an illustrative template. Each project has its own register and record.</p>${saveButton(edit?'Save details':'Create project')}</form>`)
}
function viewsMenu(){
 modal('Viewpoints',`<div class="menu">${P.views.map((v,i)=>btn('viewpoint'+i,ic('eye')+esc(v.title)+'<small>'+esc(modes[v.view.mode])+'</small>')).join('')}</div>${client?'':`<form data-kind="saveView">${field('title','Name this camera angle',current<0?modes[mode]:labelNames()[current])}${saveButton('Save viewpoint')}</form>`}
 <div class="actions">${btn('entry','Walk in from the gate','link')}${btn('sound',soundOn?'Mute garden':'Enable garden sound','link')}</div>`)
}
