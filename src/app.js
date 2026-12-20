const pages={house:overview,reviews:reviewList,record,drawings:drawingDesk}
let originFocus,revision,writing=false

function alertUser(s){
 let el=$('#notice');el.textContent=s;clearTimeout(timer);timer=setTimeout(()=>el.textContent='',3600)
}

function saveView(){
 if(P.model==='court'&&route==='house')store(viewKey,{...camera(),decisionSeq:workspace.seq})
}
function hydrate(){
 let v=read(viewKey)||(P.id==='mehta'?read(oldKey+'.view'):null)
 if(validView(v)){recall(v);if(v.decisionSeq!==workspace.seq)resetPreviews()}
 else{current=-1;mode=0;upper=false;hour=12;sunTime=1;tagged=true;quality=0;section=.4;engine.fit(0,true)}
}
function draw(focus=''){
 let active=document.activeElement?.dataset.a
 document.title='Ledger · '+placenames[route]+' · '+P.name
 app.className=route+(clean?' clean':'')
 app.innerHTML=(clean?'':topBar())+pages[route]()+(!persistent?'<span class="warning">Storage unavailable · Temporary preview</span>':'')
 if(route==='drawings')mountDesk()
 if(route==='house'&&P.model==='court'){
  wireAtmosphere()
  if(!failed)engine.mount($('#world'))
  for(let el of document.querySelectorAll('.walk button')){
   const k=el.dataset.a.slice(-1)
   el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);engine.press(k,true)}
   el.onlostpointercapture=el.onpointercancel=()=>engine.press(k,false)
  }
  if(failed||$('#world').classList.contains('lost')){
   failed=true;$('#world').innerHTML='<div class="fallback"><img src="'+images.house+'" alt="Mehta residence">'+btn('reviews','Open reviews','primary')+'</div>'
  }
  const range=$('.cut input');if(range)range.oninput=e=>{section=+e.target.value;engine.wake()}
 }
 const target=focus?$(focus):active?app.querySelector('[data-a="'+active+'"]'):null
 if(target)target.focus({preventScroll:true})
 saveView()
}
function go(next,focus=''){
 if(!Object.hasOwn(pages,next))return
 clean=false
 if(route!==next||location.hash!=='#'+next){
  window.scrollTo(0,0);if(route==='house'){saveView();engine.stop()}
  route=next
  if(location.hash!=='#'+next)(()=>{try{history.pushState(null,'','#'+next)}catch{location.hash=next}})()
 }
 draw(focus||(route==='house'?current>=0?'.inspect':'canvas':route==='drawings'?'.board':'h1'))
}
function modal(title,body,c=''){
 engine.stop()
 revision=workspace.seq; if(!pop.open){originFocus=document.activeElement?.dataset.a||''}
 pop.className=c
 pop.innerHTML=icon('close','close','Close dialog','close')+'<h2 id="dialogTitle">'+title+'</h2>'+body
 pop.setAttribute('aria-labelledby','dialogTitle')
 if(!pop.open)pop.showModal()
 pop.scrollTop=0
 ;(pop.querySelector('input,textarea')||pop.querySelector('button')).focus({preventScroll:true})
}
function dismiss(){
 if(pop.open){pop.close();app.querySelector('[data-a="'+originFocus+'"]')?.focus({preventScroll:true})}
}
pop.oninput=e=>e.target.setCustomValidity?.('')
pop.oncancel=e=>{e.preventDefault();dismiss()}
pop.onclick=e=>{if(e.target===pop){let r=pop.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss()}}
function focusRoom(i,isolate=false){
 if(current<0){engine.remember();priorUpper=upper;lastMode=mode}
 if(current!==i)resetPreviews();collapsed=mode===5&&!isolate
 current=i;upper=i>=6;mode=isolate?6:mode===5?5:0
 engine.fit(mode);go('house','.inspect')
}
function leaveRoom(){
 collapsed=false;resetPreviews();current=-1;mode=lastMode;upper=priorUpper;compare=null;engine.restore();draw('canvas')
}
function setView(i){
 if(i===7){split=false;clean=true;draw('.exitShow');return}
 if(i===6&&current<0)return spacesMenu('isolate')
 if(i===5){split=false;collapsed=true}else collapsed=false
 if(i===5&&current<0){engine.remember();priorUpper=upper;lastMode=mode;current=upper?6:4}
 if(i<5){collapsed=false;resetPreviews();current=-1;upper=false;compare=null}
 mode=i;engine.fit(i);draw('canvas')
}
function spacesMenu(prefix='pick'){
 modal('Explore spaces','<div class="menu">'+labelNames().map((x,i)=>btn(prefix+i,ic('room')+x+'<small>'+(i<6?'Ground':'First')+' floor</small>')).join('')+'</div>')
}
function showError(e){
 const msg=e.message||String(e)
 if(!pop.open)return alertUser(msg)
 let box=pop.querySelector('.error')
 if(!box){box=document.createElement('p');box.className='error';box.setAttribute('role','alert');pop.append(box)}
 box.textContent=msg;box.scrollIntoView({block:'nearest'})
}
async function transact(fn,seq=workspace.seq,allowUndo=false){
 const run=()=>update(fn,seq,allowUndo)
 if(navigator.locks)return navigator.locks.request(key,run)
 return run()
}
function resetProject(){
 dismiss();engine.stop();engine.reload();resetPreviews();client=false;sel=0;ver=0;filter='All';page=1;against=-1;zoom=1;collapsed=false;clean=false;drawingOrigin='';priorUpper=false;lastMode=0
 route='house';hydrate();go('house')
}
pop.addEventListener('submit',async e=>{
 e.preventDefault()
 if(writing)return
 const f=e.target,{kind}=f.dataset,i=+f.dataset.i,expected=revision
 const data=Object.fromEntries([...new FormData(f)].map(([k,v])=>[k,typeof v==='string'?v.trim():v]))
 const control=f.querySelector('[type=submit]')
 writing=true;control.disabled=true
 try{
  for(const el of f.querySelectorAll('textarea[required],input[type=text][required]'))ensure(el.value.trim(),'Complete all required fields.')
  const response=['approve','change','ask','answer','withdraw'].includes(kind)
  ensure(!client||response||kind==='mark')
  let asset,imported,ref,showReview
  if(kind==='restore')imported=await restore(data.attachment)
  else if(data.attachment?.size)asset=await ingest(data.attachment,kind==='note')
  ensure(f.isConnected&&pop.open)
  await transact(()=>{
   if(response){
    if(kind==='approve')ensure(data.agree)
    respond(i,kind,data.signer,data.note||'',data.pick)
    showReview=i
   }else switch(kind){
    case'compose':submitProposal(fromComposer(data,f,asset));showReview=reviews.length-1;break
    case'upload':ref=uploadSheet(i,data,asset);break
    case'mark':{
     const v=selected(),m={...pinPoint,x:data.posX/100,y:data.posY/100,id:uid(),name:data.signer,note:data.note,time:Date.now(),view:data.attach?camera():null}
     v.marks.push(m);eventLine(refText(v.id)+' · Pin '+v.marks.length,m.name+' · '+m.note,{ref:v.id,view:m.view});marking=false;break}
    case'note':P.notes.unshift({id:uid(),title:data.title,source:i>=0?'Correction':data.source,review:reviews[i]?.id,note:data.note,studio:!!data.studio,time:Date.now(),asset,ref:data.ref,view:data.attach?camera():null});break
    case'saveView':P.views.push({id:uid(),title:data.title,view:camera()});break
    case'newProject':case'editProject':{
     const p=kind==='newProject'?fresh():P
     Object.assign(p,{name:data.projectName,location:data.place,architect:data.actor,family:data.family,studio:data.studioName,facade:+(data.facade||0),palette:+data.palette,model:data.model||p.model})
     if(p!==P){workspace.projects.push(p);workspace.active=p.id;bindProject()}
     break}
    case'restore':workspace.projects.push(...imported);workspace.active=imported.find(p=>!p.archived)?.id||imported[0].id;bindProject();break
    default:throw Error('Unknown action')
   }
  },expected,['saveView','note','editProject'].includes(kind))
  dismiss();cue(kind==='approve'?622:392)
  if(['newProject','editProject','restore'].includes(kind))return resetProject()
  if(ref){pickSheet(ref);return go('drawings')}
  if(showReview!=null){
   resetPreviews();draw();request(showReview);return
  }
  if(kind==='note'){filter='All';go('record')}else draw()
  alertUser('Saved locally'+(undo?' · Undo in Record':''))
 }catch(err){showError(err)}finally{control.disabled=false;writing=false}
})
function revisit(view){
 collapsed=false;resetPreviews();recall(structuredClone(view));go('house')
}
async function act(a){
 if(writing)return
 let [,k,num]=a.match(/^(.*?)(\d+)?$/),i=Number(num),fromReview=pop.open&&pop.classList.contains('reviewModal')
 if(k==='r'){request(i);return}
 if(k==='asClient'){resetPreviews();client=true;against=-1;marking=false;draw();request(i);return}
 if(['approve','ask','change','answer','withdraw'].includes(k)){responseForm(i,k);return}
 if(k==='receipt'||k==='pdf'){
  let title=k==='receipt'?'Approval receipt':reportNames[i]
  return download(await makePDF(title,k==='receipt'?receiptLines(i):reportLines(i)),safeName(P.name+' '+title)+'.pdf')
 }
 if(k==='asset'){let asset=assets()[i];return download(await getFile(asset),safeName(asset.name))}
 if(a==='recover')return download(new Blob([localStorage.getItem(key)]),'Recovery.json')
 if(a==='backup')return backup()
 if(a==='bundle')return bundle()
 if(k==='direct'){
  dismiss()
  const routeHash='#review/'+P.id+'/'+reviews[i].id
  if(location.hash===routeHash)navigate();else location.hash=routeHash
  return
 }
 if(a==='role'){
  resetPreviews();client=!client;filter='All';if(client){against=-1;marking=false}
  draw();alertUser(client?'Homeowner preview · Local only':'Studio view');return
 }
 if(k==='switch'||a==='archive'||a==='undo'){
  if(client)return
  saveView()
  if(a==='undo'){if(!undo)return;await transact(()=>{let seq=workspace.seq;workspace=structuredClone(undo);workspace.seq=seq;bindProject()});return resetProject()}
  await transact(()=>{
   if(k==='switch')workspace.active=workspace.projects[i].id
   else{P.archived=!P.archived;workspace.active=workspace.projects.find(p=>!p.archived)?.id||P.id}
   bindProject()
  },revision,a==='archive')
  return resetProject()
 }
 dismiss()
 if(a==='close')return
 if(Object.hasOwn(pages,a)){
  if(a==='drawings'&&route!=='drawings'){
   drawingOrigin=route==='record'?'record':'house'
   const v=(current>=0&&docs.find(d=>d.room===current)?.versions.find(visible))||docs[sel]?.versions.find(visible)||allVersions().find(visible)
   if(v)pickSheet(v.id)
  }
  return go(a)
 }
 if(k==='ref'||k==='select'||k==='issue'){
  if(fromReview)drawingOrigin='r'+reviewId
  else if(route!=='drawings')drawingOrigin=route
  const v=k==='ref'?allVersions()[i]:k==='issue'?docs[sel].versions[i]:docs[i].versions.find(visible)
  pickSheet(v.id);return go('drawings')
 }
 if(k==='visit'||k==='pick'||k==='isolate'){
  if(k==='visit'&&mode===5){mode=0;current=-1;upper=false;engine.fit(0,true)}
  return focusRoom(i,k==='isolate')
 }
 if(k==='locate'){
  const r=reviews[i];collapsed=false
  if(!r.view&&mode===5){mode=0;current=-1;upper=false;engine.fit(0,true)}
  if(r.view)revisit(r.view);else focusRoom(r.room)
  if(r.kind==='material'){materialChoice[r.room]=r.finish;applyFinishes();draw()}
  else if(r.kind==='layout'&&current===1){compare=true;draw()}
  return
 }
 if(k==='viewpoint')return revisit(P.views[i].view)
 if(k==='scene')return revisit(timeline()[i].view)
 if(k==='markView')return revisit(selected().marks[i].view)
 if(k==='filter'){filter=['All','Approvals','Reviews','Drawings','Notes','Photos'][i];return draw()}
 if(k==='photo'){let x=timeline()[i];return modal(esc(x.title),'<img class="evidence" alt="Project photo" src="'+(x.asset?await asURL(await getFile(x.asset)):images[x.image])+'"><p>'+esc(x.note)+'</p>')}
 if(k==='correct'&&!client&&approved(i))return noteForm(i)
 if(k==='revise'&&!client)return compose('',i)
 if(k==='pair'){against=i;marking=false;page=1;return draw()}
 if(k==='resolve'&&!client){
  const v=selected(),m=v.marks[i]
  await transact(()=>{m.done=!m.done;eventLine(refText(v.id)+' · Pin '+(i+1),m.done?'Resolved':'Reopened',{ref:v.id})},workspace.seq,true)
  return draw()
 }
 if(k==='mark'){
  const m=selected().marks[i];page=m.page;against=-1;draw()
  return modal('Pin '+(i+1),'<small>'+esc(m.name)+' · '+dateText(m.time)+'</small><p>'+esc(m.note)+'</p>'+(m.view?btn('markView'+i,'Open viewpoint','link'):'')+(client?'':btn('resolve'+i,m.done?'Reopen':'Resolve','primary')))
 }
 switch(a){
 case'projects':return selectProject()
 case'newProject':case'editProject':return projectForm(a==='editProject')
 case'addSheet':case'revision':return sheetForm(a==='revision')
 case'allSheets':return modal('Drawings','<div class="menu">'+sheetMenu()+'</div>')
 case'versions':return revisionMenu()
 case'pin':{
  marking=!marking;$('.board').classList.toggle('marking',marking)
  const text=marking?'Cancel placement':'Place pin',pin=$('.zoom [data-a=pin]')
  pin.classList.toggle('chosen',marking);pin.title=text;pin.setAttribute('aria-label',text)
  $('.sheetNote [data-a=pin]').innerHTML=ic('pin',15)+text
  if(marking)document.querySelector('.surface')?.focus({preventScroll:true});return alertUser(marking?'Select a point on the drawing':'Pin cancelled')
 }
 case'prevPage':case'nextPage':page=clamp(page+(a==='nextPage'?1:-1),1,selected().asset.pages);return draw()
 case'single':against=-1;return draw()
 case'compose':case'composeRoom':case'composeSheet':return compose(a.slice(7))
 case'takeNote':return noteForm()
 case'export':return exportMenu()
 case'views':return viewsMenu()
 case'here':{
  const n=engine.walkRoom()
  if(n<0){alertUser('Walk up to the door and press E to enter.');return}
  current=n;upper=n>=6;collapsed=false;return draw('.inspect')
 }
 case'sound':return toggleSound()
 case'entry':collapsed=true;entryWalk=true;if(current>=0){current=4;upper=false;resetPreviews()}return setView(5)
 case'fold':collapsed=!collapsed;return draw()
 case'revert':materialChoice[current]=null;applyFinishes();return draw()
 case'split':if(mode===5){mode=0;engine.fit()}split=!split;compare=false;return draw()
 }

 if(/^walk[wasd]$/.test(a))return engine.move(a.at(-1))
 if(k==='finish'){materialChoice[current]=i;finishes[samples[current][0]]=colors[current][i];draw();return}
 if(k==='mode')return setView(i)
 if(k==='light'){sunTime=i;hour=[8,12,17,20][i];engine.invalidate();draw('[data-a="sky"]');return}
 if(k==='quality'){quality=i;draw();engine.invalidate();return}
 switch(a){
 case'door':engine.interact();cue(125);break
 case'roomlist':spacesMenu();break
 case'unpick':leaveRoom();break
 case'original':case'proposed':split=false;compare=a==='proposed';if(mode===5)engine.fit(5,true);draw();break
 case'focus':collapsed=false;mode=0;engine.fit();draw();break
 case'viewlist':modal('View the house','<div class="menu">'+modes.map((x,j)=>btn('mode'+j,ic(modeIcons[j])+'<div>'+x+'<small>'+modeNotes[j]+'</small></div>',mode===j?'chosen':'')).join('')+'</div>');break
 case'sky':modal('Lighting',lightDial()+'<div class="menu">'+skies.map((x,j)=>choice('light'+j,'<i class="sun s'+j+'"></i>'+x,sunTime===j)).join('')+'</div>');bindDial();break
 case'tagged':tagged=!tagged;draw();break
 case'clean':split=false;clean=!clean;draw(clean?'.exitShow':'[data-a="clean"]');break
 case'floor':upper=!upper;engine.fit(mode);draw();break
 case'reset':engine.fit(mode);break
 case'home':collapsed=false;resetPreviews();current=-1;upper=false;mode=0;compare=null;clean=false;engine.fit();draw('canvas');break
 case'orbit3':if(mode===2)setView(0);else engine.orbit(PI/4,0);break
 case'in3':case'out3':engine.zoomBy(a==='in3'?.82:1.22);break
 case'controls':modal('Explore the house','<p>Drag to orbit. Shift-drag to pan. Scroll or pinch to zoom. Select a space to inspect it. Finish samples stay exploratory until approved.</p><p>Use the arrow keys to rotate, + and − to zoom, and WASD to move in Walk. Press E near a door to open or close it. Home resets the house. Space presents and Escape returns.</p><p>Review decisions stay in this browser. Approved drawings remain the technical reference.</p><h3>Render quality</h3><div class="menu">'+qualityNames.map((n,i)=>choice('quality'+i,n,i===quality)).join('')+'</div>'+btn('sound',soundOn?'Mute garden':'Enable garden sound','link')+btn('reviews','Open reviews','link'));break
 case'plus':case'minus':case'fit':{
  zoom=a==='fit'?1:clamp(zoom+(a==='plus'?.5:-.5),1,4)
  let b=$('.board'),paper=$('.paper'),cx=(b.scrollLeft+b.clientWidth/2)/paper.offsetWidth,cy=(b.scrollTop+b.clientHeight/2)/paper.offsetHeight
  paper.style.width=paper.style.height=zoom*100+'%';b.scrollLeft=paper.offsetWidth*cx-b.clientWidth/2;b.scrollTop=paper.offsetHeight*cy-b.clientHeight/2
  $('[data-a="fit"]').textContent=zoom*100+'%';break}
 }
}
document.addEventListener('click',e=>{let el=e.target.closest('button[data-a]');if(el&&!(el.dataset.a.startsWith('walk')&&e.detail))act(el.dataset.a).catch(showError)})
document.addEventListener('keydown',e=>{
 if(P.model==='paper'||pop.open||route!=='house'||e.target.matches('input,textarea,select')||e.metaKey||e.ctrlKey||e.altKey)return
 const k=e.key.toLowerCase()
 if(k==='escape'){if(clean)act('clean');else if(current>=0)act('unpick');else act('home')}
 else if(k==='home')act('home')
 else if(k===' '&&!e.target.closest('button'))act('clean')
 else if(k==='e'&&mode===5){engine.interact();cue(125)}
 else if(['w','a','s','d'].includes(k))mode===5?engine.press(k,true):engine.move(k)
 else if(k==='f'&&!clean)act(current<0?'roomlist':'mode6')
 else if(k==='='||k==='+')act('in3')
 else if(k==='-')act('out3')
 else if(k.startsWith('arrow'))engine.orbit(k==='arrowleft'?-.24:k==='arrowright'?.24:0,k==='arrowup'?.14:k==='arrowdown'?-.14:0)
 else return
 e.preventDefault()
})
window.addEventListener('storage',e=>{
 if(e.key!==key||!e.newValue)return
 try{
  let id=P.id;workspace=valid(JSON.parse(e.newValue));bindProject(id);undo=null;resetPreviews()
  dismiss();draw();alertUser('Workspace updated in another tab. Reopen the item.')
 }catch{alertUser('Could not load the updated workspace.')}
})
window.addEventListener('pagehide',saveView)
function navigate(){
 dismiss();engine.stop();clean=false
 const [dest,pid,rid]=location.hash.slice(1).split('/')
 if(dest==='review'&&workspace.projects.some(p=>p.id===pid)){
  if(P.id!==pid){bindProject(pid);engine.reload();resetPreviews();hydrate()}
  route='reviews';client=true;draw()
  const i=reviews.findIndex(r=>r.id===rid);return i>=0?request(i):alertUser('Review unavailable here.')
 }
 route=Object.hasOwn(pages,dest)?dest:['puja','stair'].includes(dest)?'reviews':'house'
 draw()
 if(['puja','stair'].includes(dest)&&P.id==='mehta')request(Number(dest==='puja'))
}
window.addEventListener('hashchange',navigate)
document.body.insertAdjacentHTML('beforeend','<div role="status" id="notice"></div>')
hydrate();navigate()
