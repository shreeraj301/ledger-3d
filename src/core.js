// The workspace is a versioned aggregate. Persist references by ID, never by list position.
/** @typedef {import('./domain').Project} Project */
const oldKey='ledger.habitat.mehta.4ab', key='ledger.habitat.5a.v1'
const uid=()=>crypto.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2)
const ensure=(ok,msg='This item changed. Reopen it and try again.')=>{if(!ok)throw Error(msg)}
const dateOnly=t=>new Date(t).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'Asia/Kolkata'})
const dateText=t=>new Date(t).toLocaleString('en-IN',{day:'numeric',month:'short',year:'numeric',hour:'numeric',minute:'2-digit'})
const amount=n=>'₹'+n.toLocaleString('en-IN')
const imageKey=x=>x?.split('mehta-')[1]?.split('.')[0]
const names=['Staircase','Study','Courtyard','Kitchen','Living room','Dining','Bedroom','Bathroom']
const subjects=['Treads & handrail','Room use','Paving','Tapware','Upholstery']
const verbs={approve:'Approved',change:'Changes requested',ask:'Question pending',answer:'Answered',pending:'Awaiting review',withdraw:'Withdrawn'}
function walkSpace(x,y,z){
 if(z>6.5&&y<2)return -1
 if(x>3.88&&x<5.52&&z>head&&z<toe)return 0
 if(y>2.9)return x>3&&z<-2.5?7:6
 if(z<-2)return x<-3?3:x>3&&z<-2.5?1:5
 return x<-1.65?4:x>3.77?0:2
}
let persistent=true,damaged=false
function read(k){try{let raw=localStorage.getItem(k);return raw&&JSON.parse(raw)}catch(e){if(k===key&&e instanceof SyntaxError)damaged=true;else if(!(e instanceof SyntaxError))persistent=false;return null}}
function store(k,v){try{if(!persistent||damaged)return false;localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}}
function fresh(){return {id:uid(),name:'',location:'',architect:'',model:'court',palette:0,docs:[],reviews:[],notes:[],events:[],views:[]}}
function seed(){
 const p={...fresh(),family:ledger.project.household,studio:ledger.project.firm,seeded:true,id:'mehta',name:'Mehta residence',location:ledger.project.location,architect:ledger.project.architect}
 p.docs=drawingData.map((d,i)=>({id:d.id,code:d.sheet,title:d.title,room:sheets[i][5],versions:d.versions.map((v,k)=>({id:v.id,label:v.label,note:v.note,time:+new Date(v.uploadedAt),art:k?null:i,image:imageKey(v.image),state:({superseded:'past',latest_approved:'approved'})[v.status]||'draft',marks:[]}))}))
 const old=read(oldKey)
 p.reviews=['req-m-stair','req-m-puja'].map((id,i)=>{
  const q=ledger.requests.find(x=>x.id===id),refs=(q.affected||['A-301']).map(code=>p.docs.find(d=>d.code===code).versions[0].id)
  const r={id,refs,phase:ledger.phases.find(ph=>ph.id===q.phaseId)?.name,original:q.original,created:+new Date(q.createdAt),title:i?'Study to puja room':'Staircase',kind:i?'layout':'drawing',room:i,detail:q.prompt,fee:q.feeImpact||0,time:i?'About 3 weeks':'No change',image:imageKey(q.image),log:[],actor:p.architect,marks:[]}
  const log=Array.isArray(old)&&old.find(x=>x.id===id)?.log
  if(Array.isArray(log))for(let e of log){
   if(!e.name||!['approve','change','ask'].includes(e.kind)||!Number.isFinite(e.time)||!isOpen(r))continue
   r.log.push(e)
   if(!i&&e.kind==='approve')p.docs[0].versions[0].state='approved'
  }
  return r
 })
 return p
}
function isOpen(r){return !!r&& !['change','approve','withdraw'].includes(r.log.at(-1)?.kind)}
function validView(s){
 return s&&[s.mode,s.current,s.quality,s.sunTime].every(Number.isInteger)&&s.mode>=0&&s.mode<=6&&s.current>=-1&&s.current<8&&s.quality>=0&&s.quality<=4&&s.sunTime>=0&&s.sunTime<4&&Number.isFinite(s.section)&&['x','y','z','az','el','w'].every(k=>Number.isFinite(s.pose?.[k]))&&s.pose.w>0&&s.pose.w<100&&(!s.materialChoice||Array.isArray(s.materialChoice)&&s.materialChoice.every(k=>k==null||[0,1,2].includes(k)))
}
function valid(ws){
 ensure(ws?.schema===1&&Array.isArray(ws.projects)&&ws.projects.some(p=>p.id===ws.active)&&Number.isInteger(ws.seq),'Invalid backup format.')
 const ids=new Set(),id=k=>{ensure(typeof k==='string'&&/^[\w-]+$/.test(k)&&!ids.has(k),'Invalid or repeated ID.');ids.add(k)}
 for(const p of ws.projects){
  id(p.id);ensure([0,1,2].includes(p.facade||0)&&p.name&&['court','paper'].includes(p.model)&&[0,1,2].includes(p.palette))
  for(const d of p.docs){id(d.id);ensure(d.versions.length&&d.code&&d.title&&Number.isInteger(d.room))
   for(const v of d.versions){id(v.id);ensure((v.art==null||Number.isInteger(v.art)&&v.art>=0&&v.art<8)&&Array.isArray(v.marks)&&['past','draft','approved'].includes(v.state));for(let m of v.marks)ensure(Number.isFinite(m.x)&&Number.isFinite(m.y)&&Number.isInteger(m.page))}
  }
  for(const r of p.reviews){
   id(r.id)
   ensure(['layout','scope','choice','drawing','material'].includes(r.kind)&&r.room>=-1&&r.room<8)
   if(r.kind==='material')ensure(typeof swatches[r.room]?.[r.finish]==='string'&&Number.isInteger(r.finish))
   ensure(r.log.every(x=>Object.hasOwn(verbs,x.kind)&&x.name&&Number.isFinite(x.time)))
   ensure(Array.isArray(r.log)&&r.title&&Number.isInteger(r.room)&&Number.isSafeInteger(r.fee)&&r.fee>=0&&r.refs.every(k=>p.docs.some(d=>d.versions.some(v=>v.id===k))))}
  ensure([p.events,p.notes,p.views].every(Array.isArray))
  for(const asset of [...p.notes,...p.reviews,...p.docs.flatMap(d=>d.versions)].map(x=>x.asset).filter(Boolean)){
   id(asset.id);ensure(typeof asset.name==='string'&&/^(application\/pdf|image\/(png|jpeg|webp))$/.test(asset.type))
  }
  for(const x of [...p.notes,...p.events])if(x.ref)ensure(p.docs.some(d=>d.versions.some(v=>v.id===x.ref)))
  for(const x of [...p.notes,...p.events,...p.reviews,...p.views,...p.docs.flatMap(d=>d.versions.flatMap(v=>v.marks))])if(x.view)ensure(validView(x.view))
 }
 return ws
}
function initial(){
 let data=read(key)
 if(data)try{return valid(data)}catch{damaged=true}
 let ws={schema:1,seq:0,active:'mehta',projects:[seed()]}
 if(!store(key,ws))persistent=false
 return ws
}
/** @type {Project} */
let P
let workspace=initial(),docs,reviews,viewKey,route='house',client=false,sel=1,ver=0,compare=null,zoom=1,reviewId=1,drawingOrigin='',timer,failed=false,filter='All',split=false,hour=12,collapsed=false,undo=null
function bindProject(id=workspace.active){
 P=workspace.projects.find(p=>p.id===id)||workspace.projects[0];docs=P.docs;reviews=P.reviews;viewKey=key+'.camera.'+P.id
}
bindProject()
const last=i=>reviews[i]?.log.at(-1),decision=i=>last(i)?.kind||'pending',approved=i=>decision(i)==='approve',openReview=i=>isOpen(reviews[i]),pending=()=>reviews.filter(isOpen).length
const status=i=>verbs[decision(i)]||'Awaiting review'
const tag=i=>`<span class="tag ${esc(decision(i))}">${status(i)}</span>`
const typeName=r=>({drawing:'Drawing approval',layout:'Scope change',material:'Finish',choice:'Selection',scope:'Proposal'})[r.kind]
const layoutReview=()=>reviews.findLastIndex(r=>r.kind==='layout')
const showPuja=()=>current===1&&compare!==null?compare:approved(layoutReview())
const roomReview=n=>{const a=reviews.findLastIndex(r=>r.room===n&&isOpen(r));return a>=0?a:reviews.findLastIndex(r=>r.room===n)}
const version=k=>docs.flatMap(d=>d.versions).find(v=>v.id===k)
const documentOf=k=>docs.find(d=>d.versions.some(v=>v.id===k))
const refText=k=>documentOf(k).code+' '+version(k).label
const shared=k=>reviews.some(r=>r.refs.includes(k))
const visible=v=>!client||v.state==='approved'||v.state==='past'&&!v.asset||shared(v.id)
const refLink=k=>btn('ref'+safeIndex(k),ic('sheets',16)+esc(refText(k))+ic('diag',14),'link')
const allVersions=()=>docs.flatMap(d=>d.versions)
const safeIndex=k=>allVersions().findIndex(x=>x.id===k)
const sheetReviews=k=>reviews.map((r,i)=>r.refs.includes(k)?i:-1).filter(i=>i>=0)
const stateOf=v=>v.state==='approved'?'Approved':v.state==='past'?'Superseded':sheetReviews(v.id).some(i=>openReview(i)&&reviews[i].kind==='drawing')?'In review':'Draft'
const agreed=n=>reviews.findLast(r=>r.kind==='material'&&r.room===n&&r.log.at(-1)?.kind==='approve')?.finish??0
const impact=()=>reviews.reduce((sum,r,i)=>sum+(approved(i)?r.fee:0),0)
function applyFinishes(){
 finishes={}
 for(const n of [0,2,3,4])finishes[samples[n][0]]=colors[n][materialChoice[n]??agreed(n)]
}
function resetPreviews(){materialChoice=[null,null,null,null,null];compare=null;split=false;applyFinishes()}
resetPreviews()
function revisionDue(d){
 return reviews.some((r,i)=>approved(i)&&['layout','scope','material'].includes(r.kind)&&r.refs.some(k=>d.versions.some(v=>v.id===k))&&!d.versions.some(v=>v.state==='approved'&&!r.refs.includes(v.id)&&v.time>=last(i).time))
}
const variationState=i=>approved(i)?'Agreed':openReview(i)?'Proposed':'Withdrawn'
const outstanding=()=>docs.filter(revisionDue).map(d=>d.code)
function eventLine(title,note,extra={}){P.events.unshift({id:uid(),title,note,time:Date.now(),...extra})}
function update(fn,expected=workspace.seq,reversible=false){
 const before=structuredClone(workspace),id=P.id
 try{
  const other=persistent?read(key):workspace
  ensure(expected===workspace.seq&&other?.seq===expected,'Another edit was saved. Reopen this item to see it.')
  fn();workspace.seq++;valid(workspace)
  if(persistent)ensure(store(key,workspace),'Storage full. Export a backup before continuing.')
  undo=reversible?before:null
 }catch(e){workspace=before;bindProject(id);throw e}
}
function submitProposal(r){
 ensure(!client&&r.title&&r.detail&&Number.isSafeInteger(r.fee)&&r.fee>=0)
 ensure(!r.refs.some(k=>documentOf(k).versions[0].id!==k),'Select the newest revision.')
 if(r.kind==='drawing'){
  ensure(r.refs.length===1&&version(r.refs[0]).state==='draft','Choose one current draft.')
  ensure(!reviews.some(x=>x.kind==='drawing'&&isOpen(x)&&x.refs.includes(r.refs[0])),'Already in review.')
 }
 if(['material','layout'].includes(r.kind))ensure(!reviews.some(x=>isOpen(x)&&x.kind===r.kind&&x.room===r.room),'Finish the open review for this item first.')
 ensure(!r.parent||reviews.some(x=>x.id===r.parent&&!isOpen(x))&&!reviews.some(x=>x.parent===r.parent),'This review has already been revised.')
 r.marks=r.refs.flatMap(k=>version(k).marks.map(m=>({...m,ref:k})))
 reviews.push({...r,actor:P.architect,created:Date.now(),log:[],id:uid()})
}
function respond(i,kind,name,note,pick){
 const r=reviews[i]
 ensure(openReview(i)&&name&&['approve','ask','answer','withdraw','change'].includes(kind))
 ensure(client===['ask','approve','change'].includes(kind))
 ensure(kind==='approve'||note)
 if(kind==='answer')ensure(decision(i)==='ask')
 if(kind==='ask')ensure(!r.log.some(x=>x.kind==='ask'&&x.name===name&&x.note===note),'That question is already in the record.')
 const e={kind,name,note,time:Date.now()}
 if(kind==='approve'){
  ensure(decision(i)!=='ask','Wait for the studio to answer first.')
  ensure(r.refs.every(k=>documentOf(k).versions[0].id===k),'A newer issue exists. Ask the studio to reissue this review.')
  if(r.options?.length)ensure(r.options.includes(pick),'Select an option.')
  e.note=consentText(r,pick);e.selection=pick||''
  e.receipt=structuredClone({request:r.id,project:P.name,projectId:P.id,title:r.title,detail:r.detail,actor:r.actor,phase:r.phase,original:r.original,family:P.family,studio:P.studio,feeImpact:r.fee,timeImpact:r.time,sheets:r.refs.map(refText),refs:r.refs,marks:r.marks,evidence:r.asset,view:r.view,selection:e.selection})
  if(r.kind==='drawing'){
   const d=documentOf(r.refs[0]);ensure(d.versions[0].state==='draft')
   for(const v of d.versions)if(v.state==='approved')v.state='past'
   d.versions[0].state='approved'
  }
 }
 r.log.push(e)
}
function consentText(r,pick){
 return 'I approve '+r.title+(pick?' · '+pick:'')+'. '+r.detail+' '+(r.refs.length?'References include '+r.refs.map(refText).join(', ')+'. ':'')+'Additional fee '+amount(r.fee)+'. Time impact · '+r.time+'.'
}
function newRevision(d,v){
 ensure(!client&&!d.versions.some(x=>x.label.toLowerCase()===v.label.toLowerCase()),'Use a unique revision.')
 for(const r of reviews)if(isOpen(r)&&r.refs.some(k=>d.versions.some(x=>x.id===k)))r.log.push({kind:'withdraw',time:Date.now(),name:P.architect,note:'Replaced by '+d.code+' '+v.label+'. Reissue the review with current references.'})
 if(d.versions[0]?.state==='draft')d.versions[0].state='past'
 d.versions.unshift(v)
 eventLine(d.code+' · '+v.label,d.title+' · '+v.note,{ref:v.id,studio:true})
}
