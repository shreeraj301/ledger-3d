function altDesk(work,meta){
let [id,t,z,n,rev,si]=sheets[sel]
return `<div class="ad spatial"><div class="pair"><div class="roompanel">${btn('visit'+si,ic('room')+' Locate in 3D')}<div class="tiny">${pic('m2','Schematic location')}<i style="left:${coords[2][si][0]}%;top:${coords[2][si][1]}%"></i></div>${btn('room'+si,spaces[si][0]+' finishes '+ic('diag'),'minor')}${meta}</div>${work}</div><div class="choices">${sheets.map(([num,title],j)=>btn('sheet'+j,num,j==sel?'active':'')).join('')}</div></div>`
}
function reviewPage(){
let ids=filter?[0,1].filter(i=>status[i]=='Awaiting review'):[0,1],toggle=btn('filter',filter?'Show all':'Pending only','minor')
return wrap('Review by room',`<div class="duo"><div class="tiny">${pic('m2','Location plan')}${ids.map(i=>`<button class="hot" style="left:${coords[2][i][0]}%;top:${coords[2][i][1]}%" data-a="r${i}"><i></i><span>${spaces[i][0]}</span></button>`).join('')}</div><div>${rows(ids)}</div></div>`,count()+' pending · Mehta residence',toggle)
}
const $=q=>document.querySelector(q),app=$('main'),pop=$('dialog'),A=K==0,B=K==1,C=K==2,D=K==3,
names=['Atelier','Instrument','Habitat','Chronicle'],home=['overview','desk','overview','overview'][K],
pages={overview:['Overview','home'],desk:['Drawing desk','sheets'],reviews:['Reviews','mail'],decisions:['Decisions','book'],changes:['Changes','swap'],rooms:['Rooms & materials','room'],history:['Project rewind','history'],meeting:['Meeting mode','meet'],projects:['Projects','folder']},
sheets=[
['A-301','Staircase','stair','Open risers on the lower flight. A teak handrail follows the stair, with 280 mm treads.','A',0],
['A-101','Ground floor','opening','Living opens to the court. The stair moves east so the mango tree stays.','B',4],
['A-102','First floor','court','The upper landing looks back over the mango canopy. Keep the east screen continuous.','A',2],
['A-201','Street elevation','house','Low court wall, deep verandah, no front lawn.','A',4],
['A-302','Courtyard section','court','The court opens to the sky. Drain rainwater to the slot along the outer edge.','A',2],
['ID-04','Kitchen','kitchen','Stone splashback, a longer island and a brass tap.','B',3],
['ID-05','Study wall','court','The study remains in the original layout. A puja room would occupy this space off the courtyard.','A',1],
['L-01','Court paving','court','Leave the mango opening unpaved. Confirm the falls before setting out the Kota joints.','A',2]],
spaces=[['Staircase','Teak','stair',0,'#ad6738'],['Study','Timber','court',6,'#9c7553'],['Courtyard','Kota stone','court',4,'#869084'],['Kitchen','Brass','kitchen',5,'#bc9250'],['Living room','Plaster','living',1,'#d6c7ae']],
projects=[['Mehta residence','Koregaon Park, Pune','Working drawings','house'],['Iyer apartment','Indiranagar, Bengaluru','Design development','iyer-living'],['Shah house','Thaltej, Ahmedabad','Concept design','shah'],['Fernandes villa','Assagao, Goa','Handover','fernandes']],
req=[['Staircase, sheet A-301','8 Oct 2026','Drawing','stair','Open risers on the lower flight, a teak handrail and 280 mm treads. Once you approve Rev A, Ananya can issue the sheet to the contractor.'],['Puja room in place of the study','6 Oct 2026','Change','court','Replace the study with a puja room and a small ante space off the court. The additional fee covers redrawing three sheets and a structural check.']],
events=[['14 May','Ground floor approved','The stair moved east to preserve the mango tree.','opening',1],['2 Jun','Kitchen approved','The new island is longer, with a stone splashback and a brass tap.','kitchen',5],['28 Jun','Street elevation approved','A deep verandah meets the low courtyard wall.','house',3],['3 Oct','Hold the plinth pour','Meera acknowledged the instruction to wait before pouring the plinth.','house',3],['6 Oct',req[1][0],req[1][4],'court',6],['8 Oct',req[0][0],req[0][4],'stair',0]]
let p=home,client=D,sel=0,photo=!B,hero=0,room=0,angle=0,labels=true,zoom=1,pan=[0,0],eventNo=5,slide=0,compare=false,filter=false,marks=true,view='all',list=false,roomMode=false,modelZoom=1,notes=[],status=['Awaiting review','Awaiting review'],responses=['',''],trail=[],menuOpen=false
const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),
btn=(act,txt,cl='',title='')=>`<button data-a="${act}" class="${cl}" ${title?'aria-label="'+title+'" title="'+title+'"':''}>${txt}</button>`,icon=(a,i,t,cl='')=>btn(a,ic(i),cl+' icon',t),pic=(n,alt='Mehta residence',cl='')=>`<img draggable="false" class="${cl}" src="${images[n]}" alt="${alt}">`,count=()=>status.filter(x=>x=='Awaiting review').length,
active=x=>x===p?'active':'', nav=(x,t='',i=true)=>btn(x,(i?ic(pages[x][1]):'')+(t||pages[x][0])+(x=='reviews'&&count()?`<em>${count()}</em>`:''),active(x)),
profile=()=>btn('role',ic('person')+(client?'Studio view':'Homeowner'),'role'),
menu=()=>icon('menu','menu','All sections','hamb'),
wrap=(h,body,desc='',tools='')=>`<div class="page"><div class="title"><div><h1>${h}</h1>${desc?`<p>${desc}</p>`:''}</div>${tools}</div>${body}</div>`,
tag=i=>`<span class="tag ${status[i]=='Approved'?'done':''}">${status[i]}</span>`,
state=i=>i==0?status[0]:[1,3,5].includes(i)?'Approved':'Draft',
stamp=()=>`<div class="byline">${ic('pin',15)} Koregaon Park, Pune</div>`,
brand=()=>btn(home,(A?'':B?'<svg width="25" height="25" viewBox="0 0 25 25"><path fill="#ff773e" d="M1 2h6v16h16v5H1zm9 0h5v8h8v5H10z"/></svg>':C?'<svg width="35" height="35" viewBox="0 0 36 36"><path fill="none" stroke="currentColor" stroke-width="2.3" d="M3 29V12l15-9 15 9v17H23V16l-5-3-5 3v13H3Zm15-26v10m-5 16 5 3 5-3"/></svg>':'<svg width="36" height="36" viewBox="0 0 36 36"><rect x="1" y="1" width="34" height="34" rx="11" fill="#2457cc"/><path d="M9 24V12l9-5 9 5v12l-9 5zm9 5V17l9-5m-9 5-9-5" fill="none" stroke="white" stroke-width="2"/></svg>')+'Ledger','brand')
function rows(ids=[0,1]){return ids.map(i=>btn('r'+i,pic(req[i][3],req[i][2])+`<div><small>${req[i][1]} · ${req[i][2]}</small><h3>${req[i][0]}</h3>${i?'<p>+₹1,85,000 · about 3 weeks</p>':''}</div>${tag(i)}${ic('next')}`,'row')).join('')||'<p>No pending reviews.</p>'}
function sheetsList(){return sheets.map(([id,t,z,n,rev],i)=>btn('sheet'+i,`<span>${id}</span><b>${t}</b><i class="d${state(i).split(' ')[0]}"></i>`,i==sel?'active':'')).join('')}
function desk(){
let [id,t,z,n,rev,si]=sheets[sel],versions=[1,5].includes(sel)
let paper=compare?`<div class="split wipe">${pic(sel==1?'living':'kitchen-early','Revision A')}${pic(z,'Revision B')}<span>Rev A</span><span>Rev B</span><i></i><input aria-label="Reveal revision A" type="range" min="0" max="100" value="50"></div>`:!photo?(sel==0?stair():drawing(sel)):pic(z,t)
let html= `<section class="desk"><aside class="slist"><div class="panelhead">Sheets <small>08</small>${icon('search','search','Find sheet')}</div><div class="sitems">${sheetsList()}</div><div class="sidebottom">${nav('history')}${nav('meeting')}</div></aside>
<div class="work"><div class="bar">${btn('choose',ic('sheets',16)+' '+id+' / '+t,'chooser')}<span>Rev ${rev}</span>${btn('image',ic(photo?'room':'image',16)+(photo?' Diagram':' Photo'))+(versions?btn('compare',ic('swap',16)+(compare?' Latest':' Compare')):'')}${icon('focus','fit','Expand work area')}</div>
<div class="canvas ${compare?'comparing':''} ${!marks?'nomarks':''}"><div id="paper" style="transform:translate(${pan[0]}px,${pan[1]}px) scale(${zoom})">${paper}</div>
<div class="axis">${compare?'DRAG TO COMPARE':!photo?(sel==0?'AXONOMETRIC · NTS':'STUDY · NTS'):'REFERENCE · '+id}</div>
<div class="tools">${icon('minus','minus','Zoom out')}${btn('reset',Math.round(zoom*100)+'%','','Fit drawing')}${icon('plus','plus','Zoom in')}${!photo?icon('marks','pin','Toggle drawing labels',marks?'active':''):''}${compare?'':icon('mark3','pin','Place a private markup',annotation?'active':'')}${icon('note','edit','Add note')}</div></div></div>
<aside class="inspector"><div class="panelhead">Sheet details ${ic('list',16)}</div><h2>${t}</h2><p class="sheetnum">${id} &nbsp; / &nbsp; Rev ${rev}</p><div class="tag ${state(sel)=='Approved'?'done':''}">${state(sel)}</div>
<dl><dt>Discipline</dt><dd>${id[0]=='A'?'Architecture':id[0]=='L'?'Landscape':'Interiors'}</dd><dt>Architect</dt><dd>Ananya Deshpande</dd><dt>Room</dt><dd>${btn('room'+si,spaces[si][0]+ic('diag',13))}</dd></dl>
<h4>Revision notes</h4><p>${n}</p>${compare?'<p>Rev A · '+(sel==1?'Stair against the west wall.':'Lighter oak and a shorter island.')+'</p>':''}
${sel==0?'<small>'+(photo?'Reference photograph':'Illustrative drawing')+' · 8 Oct 2026</small>':'<small>'+(photo?'Reference photograph':'Illustrative drawing · Not to scale')+'</small>'}
<div class="notes">${notes.filter(x=>x.s==sel&&x.client==client).map(x=>'<p>'+esc(x.t)+'</p>').join('')}</div>${btn('note',ic('plus',15)+' Add note','minor')}
${[0,6].includes(sel)?btn('r'+(sel==0?0:1),'View request '+ic('arrow'),'primary'):btn('history','Project rewind '+ic('history'),'primary')}</aside></section>`
if(B)return html
return altDesk(html.slice(html.indexOf('<div class="work">'),html.indexOf('<aside class="inspector">')),html.slice(html.indexOf('<aside class="inspector">'),-10))
}
function roomInfo(i){
let [name,mat,img,s,c]=spaces[i]
return `<div class="roominfo">${pic(img,name)}<div><h2>${name}</h2><p>${sheets[s][3]}</p><div class="swatch"><b style="background:${c}"></b>${mat}<small>Finish study</small></div>${btn('visit'+i,ic('room')+' Explore in 3D','minor')}${btn('sheet'+s,sheets[s][0]+' · Open sheet '+ic('diag'),'minor')}${i<2?btn('r'+i,'View request '+ic('arrow'),'primary'):''}</div></div>`}
function historyPage(){
let e=events[eventNo];return wrap(D?'Looking back':'Project rewind',`<div class="dates">${events.map((e,i)=>btn('date'+i,e[0],i==eventNo?'active':'')).join('')}</div>
<div class="duo rewind">${pic(e[3],e[1])}<article><small>${e[0]} 2026 · ${eventNo+1} of 6</small><h2>${e[1]}</h2><p>${e[2]}</p>${btn(eventNo>=4?'r'+(5-eventNo):'sheet'+e[4],(eventNo>=4?'View request':'Open sheet')+ic('arrow'),'primary')}<div class="controls">${icon('earlier','prev','Earlier event')}${icon('later','next','Later event')}</div></article></div>`,'Mehta residence · 2026')}
const cost=()=>`<div class="cost"><strong>+₹1,85,000</strong> About 3 extra weeks<small>Additional design fee · separate from ₹1,80,000 due now</small></div>`
function content(){
switch(p){
case'projects':return catalogue()
case'fees':return finances()
case'handover':return handover()
case'overview':return overview()
case'desk':return desk()
case'reviews':return reviewPage()
case'changes':return wrap('Change requests',btn('previewChange',ic('room')+' Compare in 3D','primary')+rows([1])+'<div class="duo"><article><h2>Original scope</h2><p>Retain the study off the courtyard.</p>'+btn('sheet6','Open ID-05 '+ic('arrow'))+'</article><article><h2>Proposed scope</h2><p>Puja room with a small ante space.</p>'+cost()+'</article></div>','Mehta residence · 1 variation')
case'decisions':return decisions()
case'rooms':return wrap('Rooms & materials',`<div class="choices">${spaces.map(([n,m,img,s,c],i)=>btn('room'+i,`<i style="background:${c}"></i>`+(roomMode?m:n),i==room?'active':'')).join('')}</div>`+roomInfo(room),'Mehta residence · 5 spaces',btn('materials',ic('swap')+(roomMode?' By room':' By finish'),'minor'))
case'history':return historyPage()
case'meeting':return meetingLive()
}}
function draw(top=false){
const focus=document.activeElement?.dataset?.a;
const pos=scrollY
document.body.dataset.page=p;document.body.classList.toggle('presenting',clean&&p==='overview')
app.innerHTML=(p=='meeting'?'':topBar())+content()
if(top)window.scrollTo(0,0);else{window.scrollTo(0,pos);if(focus)app.querySelector('[data-a="'+focus+'"]')?.focus({preventScroll:true})}
if(p=='desk'){bindPan();markup()}
if(p==='projects'){$('#projectSearch').oninput=e=>{projectQuery=e.target.value;$('#tiles').innerHTML=projectTiles()};$('#stageFilter').onchange=e=>{projectType=e.target.value;$('#tiles').innerHTML=projectTiles()}}
if(client&&p!='meeting'){let roleLabel=$('.role');if(roleLabel)roleLabel.title='Homeowner view · Switch to studio'}
if(C&&p=='overview')bindHouse();document.title='Ledger · '+projects[project][0]+' · '+pages[p][0]
}
function go(x,push=true){if(x=='reviews')filter=false;if(x=='decisions')decisionTab='All';if(x!=='overview')meetingReturn=false;annotation=false;if(p!=x&&push)trail.push(p);p=x;document.body.classList.remove('full');zoom=1;pan=[0,0];compare=false;photo=!B;draw(true)}
function modal(html,cl=''){
pop.className=cl;pop.innerHTML=icon('close','close','Close','exit')+html
if(!pop.open)pop.showModal();pop.scrollTop=0;pop.querySelector('input,textarea')?.focus()
}
function request(i){
let a=req[i],open=status[i]=='Awaiting review'
modal(`<div class="request">${pic(a[3],a[0])}<article><small>${a[2]} · ${a[1]} · Ananya Deshpande</small><h2>${a[0]}</h2>${tag(i)}<p>${a[4]}</p>${i?cost():''}
${btn(i?'previewChange':'visit0',ic('room')+' Inspect in 3D','link')} &nbsp; ${btn('sheet'+(i?6:0),'Inspect '+(i?'ID-05':'A-301')+ic('diag',15),'link')}
${responses[i]?'<blockquote>Meera Mehta · '+esc(responses[i])+'</blockquote>':''}
<div class="actions">${open?client?btn('approve'+i,'Approve'+(i?' change':' drawing'),'primary')+btn('ask'+i,'Request changes','minor'):btn('asClient'+i,'Review as Meera '+ic('arrow'),'primary'):btn('decisions','Decision record '+ic('book'),'primary')}</div><small>Preview only · no messages or approvals are sent.</small></article></div>`,'requestBox')}
function find(q=''){
let data=[...Object.keys(pages).filter(x=>!client||x!='projects').map(x=>[x,pages[x][0]]),...sheets.map((x,i)=>['sheet'+i,x[0]+' · '+x[1]]),...req.map((x,i)=>['r'+i,x[0]]),...spaces.map((x,i)=>['room'+i,x[0]+' · '+x[1]])]
$('#hits').innerHTML=data.filter(x=>x[1].toLowerCase().includes(q.toLowerCase())).map(([a,t])=>btn(a,t+ic('diag',15))).join('')||'<p>No matches. Try “kitchen”.</p>'}
function matrix(){return 'translate('+pan[0]+'px,'+pan[1]+'px) scale('+zoom+')'}
function changeZoom(d){zoom=Math.min(3.5,Math.max(.5,zoom+d));if(!d){zoom=1;pan=[0,0]}$('#paper').style.transform=matrix();$('[data-a=reset]').textContent=Math.round(zoom*100)+'%'}
function bindPan(){
let c=$('.canvas'),anchor
let slider=c.querySelector('input')
if(slider)slider.oninput=()=>slider.parentElement.style.setProperty('--wipe',slider.value+'%')
c.onpointerdown=e=>{if(e.target.closest('button,input'))return;anchor=[e.clientX-pan[0],e.clientY-pan[1]];c.setPointerCapture(e.pointerId)}
c.onpointermove=e=>{if(!anchor)return;pan=[e.clientX-anchor[0],e.clientY-anchor[1]];$('#paper').style.transform=matrix()}
c.onpointerup=c.onpointercancel=()=>anchor=null
c.onwheel=e=>{e.preventDefault();changeZoom(e.deltaY>0?-.1:.1)}
}
function act(a){
let i=Number(a.slice(-1)),kind=a.slice(0,-1),val=pop.querySelector('textarea')?.value.trim()||''
if((a=='save'||kind=='send')&&!val){pop.querySelector('textarea').value=''}
if(['save','savePin','saveMeeting'].includes(a)&&!val){pop.querySelector('textarea').value='';pop.querySelector('textarea').reportValidity();return}
if(kind=='send'&&!val){pop.querySelector('textarea').reportValidity();return}
if(pop.open)pop.close()
if(a=='close')return
if(recordAct(a)||sceneAct(a))return
if(a==='projects'&&client){modal('<h2>Your home</h2>'+btn('overview','Mehta residence · Pune','minor')+btn('role','Switch to studio to see all projects','primary'));return}
if(pages[a]){if(a=='meeting')slide=0;go(a);return}
if(kind=='sheet'){sel=i;go('desk');return}
if(kind=='room'){room=i;go('rooms');return}
if(kind=='spot'){modal(roomInfo(i),'spotbox');return}
if(kind=='date'){eventNo=i;go('history');return}
if(kind=='r'||kind=='asClient'){if(kind=='asClient'){client=true;trail=[];draw()}request(i);return}
if(kind=='ask'||kind=='approve'){let ask=kind=='ask';modal('<h2>'+(ask?'What should change?':'Confirm approval')+'</h2><p>'+req[i][0]+'</p>'+(ask?'<textarea required maxlength="700" placeholder="Describe your change…" aria-label="Describe the change"></textarea>':i?cost():'<p>Approve Rev A for issue to the contractor?</p>')+'<p>As Meera Mehta · local preview only</p><div class="actions">'+btn((ask?'send':'confirm')+i,ask?'Save request':'Confirm approval','primary')+btn('r'+i,'Cancel','minor')+'</div>');return}
if(kind=='confirm'||kind=='send'){if(!client||status[i]!='Awaiting review')return;status[i]=kind=='send'?'Changes requested':'Approved';responses[i]=val||'Approved in preview';eventLog.push(req[i][0]+' · '+status[i]);draw();request(i);return}
switch(a){
case'menu':if(!project){studioMenu();return}
 modal('<h2>'+projects[project][0]+'</h2><div class=menu>'+nav('overview')+nav('projects')+btn('roomlist','Explore spaces')+btn('controls','Controls & quality')+btn('proj0','Return to Mehta residence')+'</div><p>Model study · The full approval walkthrough is available on Mehta residence.</p>');return
case'restart':section=.4;meetingReturn=false;annotations=[];meetingNotes=[];newRecords=[];eventLog=[];night=false;document.body.classList.remove('night');feeTab=decisionTab=projectType='All';projectQuery='';quality=0;current=-1;proposal=false;mode=project=0;sunTime=1;tagged=true;upper=clean=false;finishes={};materialChoice.fill(0);engine.fit(0);status=['Awaiting review','Awaiting review'];responses=['',''];notes=[];sel=hero=room=angle=slide=0;labels=marks=true;modelZoom=1;eventNo=5;client=D;list=roomMode=filter=false;trail=[];go(home,false);return
case'search':modal('<h2>Search Ledger</h2><input placeholder="Search drawings, rooms, reviews…" aria-label="Search"><div id="hits"></div>');find();pop.querySelector('input').oninput=e=>find(e.target.value);return
case'role':client=!client;meetingReturn=false;trail=[];go('overview',false);return
case'choose':modal('<h2>Drawing sheets</h2><div class="sitems">'+sheetsList()+'</div>');return
case'plus':case'minus':case'reset':changeZoom(a=='plus'?.25:a=='minus'?-.25:0);return
case'image':annotation=false;compare=false;photo=!photo;pan=[0,0];zoom=1;break
case'focus':document.body.classList.toggle('full');return
case'marks':marks=!marks;break
case'compare':annotation=false;photo=true;compare=!compare;pan=[0,0];zoom=1;break
case'note':modal('<h2>Note on '+sheets[sel][0]+'</h2><textarea required maxlength="700" placeholder="Add a private note…" aria-label="Private note"></textarea>'+btn('save','Save note','primary'));return
case'save':notes.push({s:sel,client,t:val});draw();$('.notes').scrollIntoView({block:'nearest'});return
case'materials':roomMode=!roomMode;break
case'list':list=!list;break
case'filter':filter=!filter;break
case'earlier':case'later':eventNo=(eventNo+(a=='earlier'?5:1))%6;break
case'slide':slide=1-slide;break
case'leave':while(trail.at(-1)==='meeting')trail.pop();go(trail.pop()||home,false);return
}
draw()
}
document.onclick=e=>{let b=e.target.closest('[data-a]');if(b){act(b.dataset.a);return}if(e.target==pop){let r=pop.getBoundingClientRect();if(e.clientX<r.x||e.clientX>r.right||e.clientY<r.y||e.clientY>r.bottom)pop.close()}}
document.onkeydown=e=>{if(sceneKey(e))return;if(e.key=='Escape'&&!pop.open){if(document.body.classList.contains('full'))document.body.classList.remove('full');else if(trail.length)go(trail.pop(),false);return}
if(!project&&(e.metaKey||e.ctrlKey)&&e.key=='k'){e.preventDefault();act('search');return}
if(pop.open||e.target.matches('input,textarea'))return
if(['ArrowRight','ArrowLeft'].includes(e.key)){let f=e.key=='ArrowRight';if(p=='history')act(f?'later':'earlier');else if(p=='meeting')act('slide');else if(p=='overview'&&A)act(f?'hnext':'hprev');else if(p=='overview'&&C){angle=(angle+(f?1:3))%4;draw()}else if(p=='desk')act('sheet'+(sel+(f?1:7))%8)}
if(p=='desk'&&['+','=','-','0'].includes(e.key))act(e.key=='0'?'reset':e.key=='-'?'minus':'plus')}
Object.assign(pages,{fees:['Fees & invoices','coin'],handover:['Handover','file']})
engine.fit(0,true);draw()
function isClient(){return client}
