Object.assign(paths,{eye:'M2 12Q12-3 22 12 12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',moon:'M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z',down:'m6 9 6 6 6-6',help:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM9 9a3 3 0 1 1 5 2q-2 1-2 3m0 3v.1',cut:'M4 4h16v16H4Zm-2 8h20M5 17l5-5m0 8 8-8m-2 8 4-4',file:'M5 2h9l5 5v15H5Zm9 0v6h5M8 12h8M8 16h6',download:'M12 3v13m-5-5 5 5 5-5M3 17v4h18v-4',coin:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM8 7h8M8 10h8m-6-3c5 0 5 6 0 6H9l5 5',compass:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM16 7l-2.5 6.5L8 17l2.5-7Z',gear:'M4 6h6m5 0h5M4 18h3m5 0h8M10 6a2.5 2.5 0 1 1 5 0 2.5 2.5 0 0 1-5 0M7 18a2.5 2.5 0 1 1 5 0 2.5 2.5 0 1 1-5 0'})

const modeIcons=['room','home','map','sheets','cut','eye','compass','fit'],modeNotes=['Orbit the open house','View the complete building','Look straight down','Separate both floors and roof','Move a vertical cut through the model','Walk through a room','Isolate a room','Hide the interface']
const samples=[['step','Teak','Walnut','Smoked oak'],['','Study','Puja room'],['paving','Kota','Sandstone','Charcoal'],['tap','Brass','Copper','Bronze'],['fabric','Linen','Sage','Terracotta']]
const swatches=[['#bc7944','#714327','#5e5546'],[],['#c3bda3','#c0966d','#555754'],['#cb9645','#b66436','#69533d'],['#eadcc3','#788e72','#ba7755']]
const colors=[['#ffffff','#89685a','#7684a2'],[],['#ffffff','#f3be9c','#656776'],['#ffffff','#cd764f','#716b79'],['#ffffff','#829b89','#d28568']]
let priorUpper=false,materialChoice=[0,0,0,0,0],lastMode=0,showOptions='',activeMenu='',presentation=false,meetingReturn=false
const mehta=()=>project===0

const $=s=>document.querySelector(s),app=$('main'),pop=$('dialog')
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const btn=(a,html,c='',title='',attrs='')=>`<button data-a="${a}" class="${c}" ${title?'title="'+esc(title)+'" aria-label="'+esc(title)+'"':''} ${attrs}>${html}</button>`
const icon=(a,i,title,cl='')=>btn(a,ic(i,19),'ico '+cl,title)
const choice=(a,t,b,c='')=>btn(a,t,(b?'chosen ':'')+c,'','aria-pressed="'+b+'"')
const key='ledger.habitat.mehta.4ab',viewKey=key+'.view'
const start=()=>['req-m-stair','req-m-puja'].map((id,i)=>{
 const req=ledger.requests.find(x=>x.id===id)
 return {...req,get status(){return ({approve:'approved',change:'change_requested'})[this.log.at(-1)?.kind]||'pending'},title:i?'Study to puja room':'Staircase',type:i?'Scope change':'Drawing approval',date:dateOnly(req.createdAt),detail:req.prompt,sheets:i?req.affected.map(x=>drawingIds.indexOf(x)):[0],fee:req.feeImpact||0,time:i?'About 3 weeks':'No change',log:[]}
})
const dateOnly=t=>new Date(t).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'Asia/Kolkata'})
let persistent=true
function read(k){try{return JSON.parse(localStorage.getItem(k))}catch{persistent=false;return null}}
function store(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch{persistent=false;return false}}
function loadReviews(){
 const data=read(key)
 return start().map(r=>{const log=data?.find?.(d=>d.id===r.id)?.log;if(Array.isArray(log))r.log=log;return r})
}
let reviews=loadReviews(),route='house',client=false,sel=1,compare=null,zoom=1,reviewId=1,returnTo='',drawingOrigin='',notice='',timer,failed=false
const variation=()=>({...ledger.invoices[0], status:approved(1)?'due':decision(1)==='change'?'withdrawn':'draft'})
const last=i=>reviews[i].log.at(-1),decision=i=>last(i)?.kind||'pending',approved=i=>reviews[i].status==='approved',openReview=i=>reviews[i].status==='pending',pending=()=>reviews.filter((r,i)=>openReview(i)).length
const status=i=>({approve:'Approved',change:'Changes requested',ask:'Question pending',pending:'Awaiting review'})[decision(i)]
const showPuja=()=>current===1&&compare!==null?compare:approved(1)
const amount=n=>'₹'+n.toLocaleString('en-IN')
const dateText=t=>new Date(t).toLocaleString('en-IN',{day:'numeric',month:'short',year:'numeric',hour:'numeric',minute:'2-digit'})
const tag=i=>`<span class="tag ${decision(i)}">${status(i)}</span>`
const sheetState=j=>j===0?status(0):drawingData[j].versions[0].status==='latest_approved'?'Approved':'Draft'
const links=(j,caption=false)=>btn('sheet'+j,ic('sheets',16)+sheets[j][0]+(caption?' · '+sheets[j][1]:'')+ic('diag',14),'link')
const brand=()=>btn('house','<svg width="30" height="33" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="2.45" stroke-linejoin="round"><path d="M3 29V12l15-9 15 9v17H23V16l-5-3-5 3v13H3ZM18 3v10m-5 16 5 3 5-3"/></svg>Ledger','brand')
const placenames={house:'House',drawings:'Drawings',reviews:'Reviews',record:'Record'}
function topBar(){
 return `<header>${brand()}<nav aria-label="Project">${Object.entries(placenames).map(([id,name],j)=>btn(id,ic(['home','sheets','mail','book'][j],17)+name+(j===2&&pending()?'<b>'+pending()+'</b>':''),id===route?'on':'','',route===id?'aria-current="page"':'')).join('')}</nav><div class="right">${btn('role',ic(client?'swap':'person',17)+(client?'Back to studio':'Homeowner preview'),client?'role on':'role')}${icon('controls','help','Help and preview settings')}</div></header>`
}
function overview(){
 let full=current<0,n=pending(),names=labelNames()
 return `<div class="stage ${full?'':'focused'}" data-light="${sunTime}" data-mode="${mode}">
 <div id="world">${names.map((name,i)=>`<button hidden data-id="${i}" data-a="pick${i}" class="pin3 ${i<2?decision(i):''}" aria-label="${name}${i<2?', '+status(i):''}"><span>${i<2?'<i>'+(approved(i)?ic('check',12):decision(i)==='ask'?'?':decision(i)==='change'?'↶':'')+'</i>':''}${name}</span><b></b></button>`).join('')}</div>
 ${clean?btn('clean',ic('close')+' Exit presentation','exitShow glass'):`
 <div class="identity">${full?'<h1>Mehta residence</h1><p>'+ic('pin',15)+' Koregaon Park, Pune</p>':btn('unpick',ic('prev',16)+' Back to house','glass')}
 <div class="floors glass">${btn('roomlist',ic('list',17)+' Spaces '+ic('down',13))}${[0,2].includes(mode)&&full?btn('floor',ic('sheets',16)+(upper?'First floor':'Ground floor')+ic('swap',15)):''}${full?btn('mode5',ic('eye',16)+' Walk'):''}</div></div>
 <div class="rail glass">${icon('reset','compass','Recenter view')}${icon('in3','plus','Zoom in')}${icon('out3','minus','Zoom out')}${icon('orbit3','turn','Orbit 45 degrees')}</div>
 ${mode===4?'<label class="cut glass">Section <input aria-label="Section position" type="range" min="-6.5" max="6.5" step=".05" value="'+section+'"></label>':''}
 ${mode===5?'<div class="walk">'+['w','a','s','d'].map((k,i)=>btn('walk'+k,ic(['prev','prev','next','next'][i]),'glass w'+k,['Walk forward','Step left','Walk back','Step right'][i])).join('')+'</div><button class="interact4 glass" data-a="door" hidden></button>':''}
 <div class="dock glass">${btn('viewlist',ic(modeIcons[mode])+modes[mode]+ic('down',13))}${btn('sky',ic(sunTime===3?'moon':'sun')+'<span>'+skies[sunTime]+'</span>'+ic('down',13),'','Lighting · '+skies[sunTime])}${full?icon('tagged','pin',tagged?'Hide labels':'Show labels',tagged?'selected':''):''}${icon('clean','fit','Presentation')}</div>
 ${full?`<div class="orientation"><div class="needle"><strong>N</strong><svg viewBox="0 0 30 30" width="23" height="23"><path d="M15 1 5 28l10-6Z" fill="currentColor"/><path d="M15 1 25 28l-10-6Z" fill="currentColor" opacity=".38"/></svg></div><span>Illustrative model<br>Working drawings</span></div>${btn('reviews','<b>'+(n||ic('check'))+'</b><span>'+(n?'Awaiting review':'Reviews closed')+'<small>'+(n?[1,0].filter(i=>openReview(i)).map(i=>i?'Puja room':'Staircase').join(' & '):'View decisions')+'</small></span>'+ic('next',18),'queue glass')}`:inspector3(current)}
 `}</div>`
}
function inspector3(i){
 const j=[0,6,4,5,1,1,2,2][i],name=labelNames()[i]
 const desc=['Open timber treads and a continuous teak handrail.','','The mango tree sits at the centre of the courtyard.','A stone splashback, long island and brass tap.','Low seating faces the courtyard.','The table sits between the kitchen and the study.','The upper landing looks into the mango canopy.','The upstairs bath sits beside the gallery.'][i]
 const opt=i===1?`<div class="segment">${choice('original','Study',!showPuja())}${choice('proposed','Puja room',showPuja())}</div><p class="compareNote">${showPuja()?(approved(1)?'Approved change · Drawings due':'Proposal · Entrance off the court'):(approved(1)?'Previous layout · A-101 Rev B':'Approved layout · A-101 Rev B')}</p><div class="effect">${approved(1)?'Agreed':decision(1)==='change'?'Returned':'Proposed'} change<strong>+${amount(reviews[1].fee)} <span>· About 3 weeks</span></strong></div>`:
 `<p>${desc}</p>${i<5?`<section class="samples"><span>Finish preview · ${samples[i][materialChoice[i]+1]}</span><div>${swatches[i].map((c,k)=>btn('finish'+k,'<i style="background:'+c+'"></i>',materialChoice[i]===k?'picked':'',samples[i][k+1],'aria-pressed="'+(materialChoice[i]===k)+'"')).join('')}</div></section>`:''}`
 return `<aside tabindex="-1" class="inspect glass">${icon('unpick','close','Close inspector','close')}<small>${i>5?'First':'Ground'} floor</small><h2>${name}</h2>${i<2?tag(i):''}${opt}<div class="views">${choice('mode5',ic('eye',16)+' Walk',mode===5)}${choice('mode6',ic('compass',16)+' Isolate',mode===6)}${choice('focus',ic('room',16)+' Orbit',mode===0)}</div><div class="refs">${i===1?links(1)+links(6):links(j,true)}</div>${i<2?btn('r'+i,(openReview(i)?i?'Review change':'Review drawing':'View response')+ic('arrow',17),'primary wide'):''}</aside>`
}
function intro(title,caption,action=''){return `<div class="intro"><div><small>Mehta residence</small><h1 tabindex="-1">${title}</h1><p>${caption}</p></div>${action}</div>`}
function reviewList(){
 return `<section class="page">${intro('Reviews',pending()?'Choose a proposal to inspect its drawings and respond.':'All reviews have a response.',btn('house',ic('room')+' Back to house','minor'))}
 <div class="reviewlist">${[1,0].map(i=>{let r=reviews[i];return `<article><img src="${images[i?'court':'stair']}" alt="${i?'Courtyard reference':'Staircase reference'}"><div><small>${r.type} · ${r.date}</small><h2>${r.title}</h2>${tag(i)}<p>${i?'Additional fee of '+amount(r.fee)+' · About three extra weeks':'A-301 Rev A · No fee or time change'}</p><div class="actions">${btn('r'+i,(openReview(i)?'Open review':'View response')+ic('arrow',16),'primary')}${btn('visit'+i,ic('room',17)+(i?'Compare in house':'See in house'),'link')}</div></div></article>`}).join('')}</div></section>`
}
function drawingDesk(){
 const [id,name,photo,note,rev,space]=sheets[sel],i=[1,6].includes(sel)?1:sel===0?0:-1
 let back=drawingOrigin.startsWith('r')&&/^r[01]$/.test(drawingOrigin)?btn(drawingOrigin,ic('prev',16)+' Back to review','minor'):btn(drawingOrigin==='record'?'record':'house',ic('prev',16)+(drawingOrigin==='record'?' Back to record':' Back to house'),'minor')
 return `<div class="desk"><div class="sheetList"><h2>Drawings</h2>${sheets.map(([code,n],j)=>choice('select'+j,`<small>${code}</small>${n}`,j===sel)).join('')}</div>
 <div class="drawing"><div class="sheetTop">${back}${btn('allSheets',ic('list')+' All sheets','minor allSheets')}</div>
 <div class="board" tabindex="0" aria-label="Scroll to inspect the drawing"><div class="paper" style="width:${zoom*100}%;height:${zoom*100}%">${[1,2,4].includes(sel)?plates[sel]:sel?drawing(sel):stair()}</div></div>
 <div class="zoom glass">${icon('minus','minus','Zoom out drawing')}${btn('fit',Math.round(zoom*100)+'%','','Fit drawing')}${icon('plus','plus','Zoom in drawing')}</div></div>
 <aside class="sheetNote"><small>${id} · Rev ${rev}</small><h2>${name}</h2><span class="tag ${sheetState(sel)==='Approved'?'approve':''}">${sheetState(sel)}</span><p> ${note}</p>${drawingData[sel].versions.length>1?btn('version',ic('history',17)+' Revision history','link'):''}
 ${i===1?`<p>${approved(1)?'Puja room approved. Revisions are due.':'The puja proposal affects A-101 and ID-05.'} A-101 Rev B remains the approved reference until a new plan is issued.</p><div class="refs">${links(sel===1?6:1,true)}</div>`:''}
 ${i>=0?btn('r'+i,(openReview(i)?i?'Review change':'Review drawing':'View response')+ic('arrow',16),'primary wide'):''}${btn('visit'+(i===1?1:space),ic('room')+' Locate in house','link')}<small class="disclaimer">Illustrative sheet · Do not scale for construction.</small></aside></div>`
}
const historyItems=ledger.decisions.map(d=>{
 const n=drawingData.findIndex(x=>x.id===d.drawingId)
 const a=d.requestId==='req-m-puja'?'r1':d.requestId==='req-m-stair'?'r0':n>=0?'sheet'+n:''
 const image=d.image?.split('mehta-')[1]?.split('.')[0]
 const note=d.actor+' · '+({whatsapp:'WhatsApp',approval_request:'Review',meeting:'Meeting',note:'Note'})[d.source]+' · '+d.body.replace(/^(Rohan|Meera): /,'')
 return [dateOnly(d.createdAt),d.title,note,a,images[image]?image:null]
})
const verb={ask:'Question asked',change:'Changes requested',approve:'Approved'}
function timeline(){
 return reviews.flatMap((r,i)=>r.log.map(e=>[dateText(e.time),r.title+' · '+verb[e.kind],e.name+' · '+e.note,'r'+i,null,e.time])).sort((a,b)=>b[5]-a[5]).concat(historyItems)
}
function record(){
 return `<section class="page">${intro('Record',approved(1)?'Puja room approved · ₹1,85,000 due in preview · About three extra weeks':'The study remains in scope. No additional fee has been agreed.',btn('export',ic('download')+' Export handover','minor'))}
 <div class="timeline">${timeline().map(([date,title,note,a,img])=>`<article><small>${date}</small><div><h3>${title}</h3><p>${esc(note)}</p></div>${img?btn('photo'+historyItems.findIndex(x=>x[1]===title),'<img src="'+images[img]+'" alt="View reference for '+title+'">','photo'):'<span></span>'}${a?icon(a,'next',a.startsWith('r')?'View review':'View drawing'):''}</article>`).join('')}</div><div class="actions">${btn('resetAsk','Reset local preview','link')}</div></section>`
}

