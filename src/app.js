const pages={house:overview,reviews:reviewList,record,drawings:drawingDesk}
let originFocus,revision,writing=false

function alertUser(s){
 let el=$('#notice');el.textContent=s;clearTimeout(timer);timer=setTimeout(()=>el.textContent='',3600)
}
function saveView(){
 store(viewKey,{mode,current,upper,sel,sunTime,section,tagged,pose:engine.pose(),bookmark:engine.bookmark(),priorUpper,lastMode,compare,client,quality})
}
function hydrate(){
 const s=read(viewKey)
 if(!s||!s.pose)return
 ;({mode,current,upper,sel,sunTime,section,tagged,priorUpper,lastMode,compare,client,quality}=s)
 engine.set(s.pose,true);engine.setBookmark(s.bookmark||null)
}
function draw(focus=''){
 let active=document.activeElement?.dataset.a
 document.title='Ledger · '+placenames[route]+' · Mehta residence'
 app.className=route+(clean?' clean':'')
 app.innerHTML=(clean?'':topBar())+pages[route]()+(!persistent?'<span class="warning">Storage unavailable · Temporary preview</span>':'')
 if(route==='house'){
  if(!failed)engine.mount($('#world'))
  for(let el of document.querySelectorAll('.walk button')){
   const k=el.dataset.a.slice(-1)
   el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);engine.press(k,true)}
   el.onlostpointercapture=el.onpointercancel=()=>engine.press(k,false)
  }
  if(failed||$('#world').classList.contains('lost')){
   failed=true;$('#world').innerHTML='<div class="fallback"><img src="'+images.house+'" alt="Mehta residence">'+btn('r1','Review the puja room','primary')+btn('r0','Review the staircase','minor')+'</div>'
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
 if(route!==next){
  window.scrollTo(0,0);if(route==='house')engine.stop()
  route=next
  if(location.hash!=='#'+next)(()=>{try{history.pushState(null,'','#'+next)}catch{location.hash=next}})()
 }
 draw(focus||(route==='house'?current>=0?'.inspect':'canvas':route==='drawings'?'.board':'h1'))
}
function modal(title,body,c=''){
 engine.stop()
 if(!pop.open){originFocus=document.activeElement?.dataset.a||''}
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
function request(i){
 reviewId=i
 const r=reviews[i],open=openReview(i)
 modal(r.title,`<small>${r.type} · ${r.date} · Ananya Deshpande</small><div class="statusline">${tag(i)}</div>
 <p>${r.detail}</p>
 <div class="impact"><div>Additional fee<strong>${r.fee?amount(r.fee):'None'}</strong></div><div>Extra time<strong>${r.time}</strong></div></div>
 ${i?`<small class="feeNote">${approved(1)?'Additional fee due in preview. Original fee unchanged.':decision(1)==='change'?'Variation withdrawn. No additional fee due.':'Outside the March scope. Nothing is due until approval.'}</small>`:''}
 <div class="refs">${r.sheets.map(j=>links(j,true)).join('')}</div>
 ${btn('visit'+i,ic('room')+(i?'Compare in house':'View staircase'),'link')}
 ${r.log.map(e=>`<blockquote><strong>${esc(e.name)} · ${verb[e.kind]}</strong><p>${esc(e.note)}</p><small>${dateText(e.time)}</small></blockquote>`).join('')}
 ${open?`<div class="formArea">${client?`<small>Homeowner preview</small>${btn('approve'+i,(i?'Approve change':'Approve drawing')+ic('arrow'),'primary wide')}<div class="actions">${btn('change'+i,'Request changes','minor')}${btn('ask'+i,'Ask a question','minor')}</div>`:btn('asClient'+i,ic('person')+' Homeowner preview '+ic('arrow'),'primary wide')}</div>`:`<p>${approved(i)?i?'The scope, fee and time are agreed. A-101 Rev B remains the technical reference pending revision.':'A-301 Rev A is approved.':i?'The study and agreed fees remain unchanged.':'Rev A has been returned for revisions.'}</p>${btn('record','View record','primary wide')}`}
 <small class="disclaimer">Local preview only. Responses stay in this browser.</small>`,'reviewModal')
}
function form(i,kind){
 const r=reviews[i],yes=kind==='approve',ask=kind==='ask'
 revision=JSON.stringify(r.log)
 modal(yes?'Confirm approval':ask?'Ask a question':'Request changes',`
 <p>${r.title} · ${i?'A-101 and ID-05':'A-301 Rev A'}</p>
 <form data-kind="${kind}" data-i="${i}">
 ${yes?`<label class="consent"><input required type="checkbox"><span>${i?'I approve replacing the study with a puja room, the additional ₹1,85,000 fee and about three extra weeks for working drawings.':'I approve the staircase drawing A-301 Rev A, including the open risers, 280 mm treads and teak handrail.'}</span></label>`:`<label>${ask?'Your question':'What needs to change?'}<textarea name="note" required maxlength="700" rows="4"></textarea></label><p>${ask?'The review will stay pending.':'This returns the proposal for revision.'} The agreed design and fees stay unchanged.</p>`}
 <label>Your name<input type="text" required name="signer" autocomplete="off" maxlength="90" placeholder="Full name"></label>
 <small class="disclaimer">This saves a local preview response. Nothing is sent.</small>
 <div class="actions">${btn('r'+i,'Back','minor','','type="button"')}<button class="primary" type="submit">${yes?'Confirm approval':ask?'Save question':'Request changes'}</button></div></form>`)
}
function commit(i,kind,name,note,expected){
 if(!client||!openReview(i)||!name||!['approve','ask','change'].includes(kind)||kind!=='approve'&&!note)return false
 if(persistent)reviews=loadReviews()
 const r=reviews[i]
 if(expected!==JSON.stringify(r.log)||!openReview(i)||kind==='ask'&&r.log.some(e=>e.kind==='ask'&&e.name===name&&e.note===note))return false
 const message=kind==='approve'?i?'Approved the puja room, ₹1,85,000 additional fee and about three extra weeks. Revisions to A-101 and ID-05 are due.':'Approved staircase drawing A-301 Rev A.':note
 const receipt={request:r.id,project:ledger.project.name,phase:ledger.phases.find(ph=>ph.id===r.phaseId).name,sheets:r.sheets.map(j=>sheets[j][0]+' Rev '+sheets[j][4]),feeImpact:r.fee,timeImpact:r.timeImpact||r.time}
 r.log.push({kind,name,note:message,time:Date.now(),receipt})
 store(key,reviews)
 if(i===1&&kind!=='ask')compare=null
 return true
}
pop.addEventListener('submit',async e=>{
 e.preventDefault()
 if(writing)return
 const f=e.target,{kind,i}=f.dataset,expected=revision
 for(let field of f.querySelectorAll('input[type=text],textarea'))if(!field.value.trim()){field.setCustomValidity('Enter a response before continuing.');field.reportValidity();return}
 const save=()=>commit(+i,kind,f.signer.value.trim(),f.elements.note?.value.trim()||'',expected)
 writing=true
 try{
  let locks
  try{locks=navigator.locks}catch{}
  const result=locks?await locks.request(key,save):save()
  dismiss()
  if(!result){draw();request(+i);pop.querySelector('.statusline').insertAdjacentHTML('afterend','<p role="alert">This response is already recorded or the review has changed.</p>');return}
  go('house')
  alertUser(kind==='ask'?'Question saved · Review still pending':kind==='change'?'Changes requested · Recorded locally':'Approval saved to Record')
 }finally{writing=false}
})
pop.oninput=e=>e.target.setCustomValidity?.('')
pop.oncancel=e=>{e.preventDefault();dismiss()}
pop.onclick=e=>{if(e.target===pop){let r=pop.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss()}}
function focusRoom(i,isolate=false){
 if(current<0){engine.remember();priorUpper=upper;lastMode=mode}
 if(current!==i)compare=null
 current=i;upper=i>=6;mode=isolate?6:mode===5?5:0
 engine.fit(mode);go('house','.inspect')
}
function leaveRoom(){
 current=-1;mode=lastMode;upper=priorUpper;compare=null;engine.restore();draw('canvas')
}
function setView(i){
 if(i===7){clean=true;draw('.exitShow');return}
 if(i===6&&current<0)return spacesMenu('isolate')
 if(i===5&&current<0){engine.remember();priorUpper=upper;lastMode=mode;current=upper?6:4}
 if(i<5){current=-1;upper=false;compare=null}
 mode=i;engine.fit(i);draw('canvas')
}
function spacesMenu(prefix='pick'){
 modal('Explore spaces','<div class="menu">'+labelNames().map((x,i)=>btn(prefix+i,ic('room')+x+'<small>'+(i<6?'Ground':'First')+' floor</small>')).join('')+'</div>')
}
function handover(){
 const text=['MEHTA RESIDENCE  /  KOREGAON PARK, PUNE','Local handover preview · '+dateText(Date.now()),'Ananya Deshpande · Meera & Rohan Mehta','',
 'SCOPE',approved(1)?'Puja room · Additional ₹1,85,000 and about three weeks agreed. A-101 and ID-05 revisions due.':'Study retained · No additional fee agreed.',
 'Fee variation '+variation().number+' · '+amount(variation().amount)+' · '+variation().status+' (local preview only)',
 'Use approved drawings as the technical reference. Illustrative model and finish previews excluded.','','DRAWING REGISTER',
 ...sheets.map(([id,n,,note,rev],j)=>id+' Rev '+rev+' · '+n+' · '+sheetState(j)+'\n'+note),'','REVIEWS',
 ...reviews.map((r,i)=>r.title+' · '+status(i)+'\n'+r.detail+'\n'+(r.fee?'Proposed fee +'+amount(r.fee)+' · '+r.time:'No additional fee or time')),'','RECORD',
 ...timeline().map(([d,t,n])=>d+' · '+t+'\n'+n+'\n')].join('\n')
 let link=document.createElement('a');link.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));link.download='Mehta-Handover.txt';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1500)
}
function act(a){
 const i=Number(a.slice(-1)),k=a.slice(0,-1),fromReview=pop.open&&pop.classList.contains('reviewModal')
 if(k==='r'){request(i);return}
 if(k==='asClient'){client=true;draw();request(i);return}
 if(['approve','ask','change'].includes(k)&&client&&openReview(i)){form(i,k);return}
 dismiss()
 if(a==='close')return
 if(Object.hasOwn(pages,a)){
  if(a==='drawings'){drawingOrigin=route==='record'?'record':'house';sel=current>=0?[0,6,4,5,1,1,2,2][current]:sel;zoom=1}
  return go(a)
 }
 if(k==='sheet'||k==='select'){
  if(fromReview)drawingOrigin='r'+reviewId
  else if(route!=='drawings')drawingOrigin=route
  sel=i;zoom=1;return go('drawings')
 }
 if(k==='visit'||k==='pick'||k==='isolate'){
  if(k==='visit'&&i===current)return go('house')
  return focusRoom(i,k==='isolate')
 }
 if(k==='photo'){const [,t,n,,image]=historyItems[i];return modal(t,'<img class="evidence" alt="Project reference" src="'+images[image]+'"><p>'+n+'</p>')}
 if(k==='walk')return engine.move(a.at(-1))
 if(k==='finish'){materialChoice[current]=i;finishes[samples[current][0]]=colors[current][i];draw();return}
 if(k==='mode')return setView(i)
 if(k==='light'){sunTime=i;draw('[data-a="sky"]');return}
 if(k==='quality'){quality=i;draw();engine.invalidate();return}
 switch(a){
 case'door':engine.interact();break
 case'version':modal(sheets[sel][0]+' · Revision history',drawingData[sel].versions.map(v=>`<section class="revision"><img src="${images[v.image.split('mehta-')[1].split('.')[0]]}" alt="${sheets[sel][1]} · ${v.label} reference"><div><strong>${v.label} · ${v.status==='latest_approved'?'Approved':'Superseded'}</strong><small>${dateOnly(v.uploadedAt)}</small><p>${v.note}</p></div></section>`).join(''));break
 case'role':client=!client;draw();alertUser(client?'Homeowner preview · Local only':'Studio view');break
 case'roomlist':spacesMenu();break
 case'unpick':leaveRoom();break
 case'original':case'proposed':compare=a==='proposed';draw();break
 case'focus':mode=0;engine.fit();draw();break
 case'viewlist':modal('View the house','<div class="menu">'+modes.map((x,j)=>btn('mode'+j,ic(modeIcons[j])+'<div>'+x+'<small>'+modeNotes[j]+'</small></div>',mode===j?'chosen':'')).join('')+'</div>');break
 case'sky':modal('Lighting','<div class="menu">'+skies.map((x,j)=>choice('light'+j,'<i class="sun s'+j+'"></i>'+x,sunTime===j)).join('')+'</div>');break
 case'tagged':tagged=!tagged;draw();break
 case'clean':clean=!clean;draw(clean?'.exitShow':'[data-a="clean"]');break
 case'floor':upper=!upper;engine.fit(mode);draw();break
 case'reset':engine.fit(mode);break
 case'home':current=-1;upper=false;mode=0;compare=null;clean=false;engine.fit();draw('canvas');break
 case'orbit3':if(mode===2)setView(0);else engine.orbit(PI/4,0);break
 case'in3':case'out3':engine.zoomBy(a==='in3'?.82:1.22);break
 case'controls':modal('Explore the house','<p>Drag to orbit. Shift-drag to pan. Scroll or pinch to zoom. Select a space to inspect it. Finish samples are visual previews only.</p><p>Use the arrow keys to rotate, + and − to zoom, and WASD to move in Walk. Press E near a door to open or close it. Home resets the house. Space presents and Escape returns.</p><p>Review decisions stay in this browser. Approved drawings remain the technical reference.</p><h3>Render quality</h3><div class="menu">'+qualityNames.map((n,i)=>choice('quality'+i,n,i===quality)).join('')+'</div>'+btn('reviews','Go directly to reviews','link'));break
 case'allSheets':modal('Drawings','<div class="menu">'+sheets.map(([id,t],j)=>choice('select'+j,id+' · '+t,j===sel)).join('')+'</div>');break
 case'plus':case'minus':case'fit':{
  zoom=a==='fit'?1:clamp(zoom+(a==='plus'?.5:-.5),1,4)
  let b=$('.board'),paper=$('.paper'),cx=(b.scrollLeft+b.clientWidth/2)/paper.offsetWidth,cy=(b.scrollTop+b.clientHeight/2)/paper.offsetHeight
  paper.style.width=paper.style.height=zoom*100+'%';b.scrollLeft=paper.offsetWidth*cx-b.clientWidth/2;b.scrollTop=paper.offsetHeight*cy-b.clientHeight/2
  $('[data-a="fit"]').textContent=zoom*100+'%';break}
 case'export':handover();break
 case'resetAsk':modal('Reset local preview?','<p>This removes the responses saved for this preview in this browser. The original project history stays intact.</p><div class="actions">'+btn('close','Cancel','minor')+btn('startOver','Reset preview','primary')+'</div>');break
 case'startOver':reviews=start();store(key,reviews);client=false;quality=0;tagged=true;sunTime=1;section=.4;finishes={};materialChoice.fill(0);sel=1;route='house';(()=>{try{history.replaceState(null,'','#house')}catch{location.hash='house'}})();act('home');break
 }
}
document.addEventListener('click',e=>{let el=e.target.closest('button[data-a]');if(el&&!(el.dataset.a.startsWith('walk')&&e.detail))act(el.dataset.a)})
document.addEventListener('keydown',e=>{
 if(pop.open||route!=='house'||e.target.matches('input,textarea,select')||e.metaKey||e.ctrlKey||e.altKey)return
 const k=e.key.toLowerCase()
 if(k==='escape'){if(clean)act('clean');else if(current>=0)act('unpick');else act('home')}
 else if(k==='home')act('home')
 else if(k===' '&&!e.target.closest('button'))act('clean')
 else if(k==='e'&&mode===5)engine.interact()
 else if(['w','a','s','d'].includes(k))mode===5?engine.press(k,true):engine.move(k)
 else if(k==='f'&&!clean)act(current<0?'roomlist':'mode6')
 else if(k==='='||k==='+')act('in3')
 else if(k==='-')act('out3')
 else if(k.startsWith('arrow'))engine.orbit(k==='arrowleft'?-.24:k==='arrowright'?.24:0,k==='arrowup'?.14:k==='arrowdown'?-.14:0)
 else return
 e.preventDefault()
})
window.addEventListener('storage',e=>{if(e.key===key){reviews=loadReviews();compare=null;draw();if(pop.open&&pop.classList.contains('reviewModal'))request(reviewId)}})
window.addEventListener('pagehide',saveView)
function navigate(){
 dismiss();engine.stop();clean=false
 const dest=location.hash.slice(1)
 route=Object.hasOwn(pages,dest)?dest:['puja','stair'].includes(dest)?'reviews':'house'
 draw()
 if(['puja','stair'].includes(dest))request(Number(dest==='puja'))
}
window.addEventListener('hashchange',navigate)
document.body.insertAdjacentHTML('beforeend','<div role="status" id="notice"></div>')
hydrate();navigate()
