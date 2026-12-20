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
const brand=()=>btn(client?'house':'projects','<svg width="30" height="33" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="2.45" stroke-linejoin="round"><path d="M3 29V12l15-9 15 9v17H23V16l-5-3-5 3v13H3ZM18 3v10m-5 16 5 3 5-3"/></svg>Ledger'+(client?'':ic('down',14)),'brand',client?'House':'Projects')
const placenames={house:'House',drawings:'Drawings',reviews:'Reviews',record:'Record'}
function topBar(){
 return `<header>${brand()}<nav aria-label="Project">${Object.entries(placenames).map(([id,name],j)=>btn(id,ic(['home','sheets','mail','book'][j],17)+name+(j===2&&pending()?'<b>'+pending()+'</b>':''),id===route?'on':'','',route===id?'aria-current="page"':'')).join('')}</nav><div class="right">${btn('role',ic(client?'swap':'person',17)+(client?'Back to studio':'Homeowner preview'),client?'role on':'role',client?'Back to studio':'Homeowner preview')}${icon('controls','help','Help and preview settings')}</div></header>`
}
function overview(){
 if(P.model==='paper')return paperHome()
 let full=current<0,n=pending(),names=labelNames(),ids=names.map((_,i)=>roomReview(i))
 return `<div class="stage ${full?'':'focused'}" data-light="${sunTime}" data-mode="${mode}">
 <div id="world">${names.map((name,i)=>`<button hidden data-id="${i}" data-a="pick${i}" class="pin3 ${ids[i]>=0?decision(ids[i]):''}" aria-label="${name}${ids[i]>=0?', '+status(ids[i]):''}"><span>${ids[i]>=0?'<i>'+(approved(ids[i])?ic('check',12):decision(ids[i])==='ask'?'?':decision(ids[i])==='change'?'↶':'')+'</i>':''}${name}</span><b></b></button>`).join('')}</div>
 ${split?'<canvas class="wipe"></canvas><label class="splitter"><input type="range" aria-label="Compare layouts" value="50"><span>Study</span><span>Puja</span></label>':''}
 ${!clean&&mode===5?btn('here','Inspect here','here glass','Inspect current space'):''}${clean?btn('clean',ic('close')+' Exit presentation','exitShow glass'):`
 <div class="identity">${full?'<h1>'+esc(P.name)+'</h1><p>'+ic('pin',15)+' '+esc(P.location)+'</p>':btn('unpick',ic('prev',16)+' Back to house','glass')}
 <div class="floors glass">${btn('roomlist',ic('list',17)+' Spaces '+ic('down',13))}${[0,2].includes(mode)&&full?btn('floor',ic('sheets',16)+(upper?'First floor':'Ground floor')+ic('swap',15)):''}${full?btn(mode===1?'entry':'mode5',ic('eye',16)+(mode===1?' Enter':' Walk')):''}</div></div>
 <div class="rail glass">${icon('views','eye','Saved viewpoints')}${icon('reset','compass','Recenter view')}${icon('in3','plus','Zoom in')}${icon('out3','minus','Zoom out')}${icon('orbit3','turn','Orbit 45 degrees')}</div>
 ${mode===4?'<label class="cut glass">Section <input aria-label="Section position" type="range" min="-6.5" max="6.5" step=".05" value="'+section+'"></label>':''}
 ${mode===5?'<div class="walk">'+['w','a','s','d'].map((k,i)=>btn('walk'+k,ic(['prev','prev','next','next'][i]),'glass w'+k,['Walk forward','Step left','Walk back','Step right'][i])).join('')+'</div><span class="level4 glass"></span><button class="interact4 glass" data-a="door" hidden></button>':''}
 <div class="dock glass">${btn('viewlist',ic(modeIcons[mode])+modes[mode]+ic('down',13))}${btn('sky',ic(sunTime===3?'moon':'sun')+'<span>'+skies[sunTime]+'</span>'+ic('down',13),'','Lighting · '+skies[sunTime])}${full?icon('tagged','pin',tagged?'Hide labels':'Show labels',tagged?'selected':''):''}${icon('clean','fit','Presentation')}</div>
 ${full?`<div class="orientation"><div class="needle"><strong>N</strong><svg viewBox="0 0 30 30" width="23" height="23"><path d="M15 1 5 28l10-6Z" fill="currentColor"/><path d="M15 1 25 28l-10-6Z" fill="currentColor" opacity=".38"/></svg></div><span>Illustrative model<br>Refer to issued sheets</span></div>${btn('reviews','<b>'+(n||ic('check'))+'</b><span>'+(n?'Awaiting review':'Reviews closed')+'<small>'+(n?esc(reviews.filter(isOpen).map(r=>r.title).slice(0,2).join(' · ')):'View decisions')+'</small></span>'+ic('next',18),'queue glass',n+' awaiting review')}`:inspector3(current)}
 `}</div>`
}
function inspector3(i){
 const j=roomReview(i),layout=layoutReview(),r=reviews[layout],f=materialChoice[i]??agreed(i)
 const desc=['Open risers below the landing. A continuous rail follows all 18 steps.','The desk faces the courtyard door.','The paving leaves the trunk of the mango tree open.','A fluted island and tall mixer sit under two clay pendants.','Woven seating gathers around a low timber table.','Six seats under a single spun pendant.','The gallery looks into the mango canopy.','A screened bath sits just off the upper gallery.'][i]
 const opt=i===1&&r?`<div class="segment">${choice('original','Study',!showPuja()&&!split)}${choice('split','Split',split)}${choice('proposed','Puja',showPuja()&&!split)}</div>
 <p class="compareNote">${split?'Drag the divider to compare layouts.':showPuja()?(approved(layout)?'Approved layout':'Proposed layout'):(approved(layout)?'Previous layout':'Current layout')}${outstanding().length?' · Revisions due on '+esc(outstanding().join(', ')):''}</p>
 <div class="effect">${variationState(layout)} change<strong>+${amount(r.fee)} <span>· ${esc(r.time)}</span></strong></div>`:
 `<p>${desc}</p>${swatches[i]?.length?`<section class="samples"><span>${f!==agreed(i)?'Exploring':reviews.some((x,k)=>x.kind==='material'&&x.room===i&&approved(k))?'Approved':'Base finish'} · ${samples[i][f+1]}</span><div>${swatches[i].map((c,k)=>btn('finish'+k,'<i style="background:'+c+'"></i>',f===k?'picked':'',samples[i][k+1],'aria-pressed="'+(f===k)+'"')).join('')}</div></section>${f!==agreed(i)?btn('revert','Restore '+samples[i][agreed(i)+1],'link'):''}`:''}`
 const linked=docs.filter(d=>d.room===i||(P.seeded||P.id==='mehta')&&[[],[1],[],[],[],[1],[2],[2]][i].includes(docs.indexOf(d))).map(d=>d.versions.find(visible)).filter(Boolean)
 return `<aside tabindex="-1" class="inspect glass ${collapsed?'folded':''}">${btn('fold','<i></i>','handle',collapsed?'Expand inspector':'Collapse inspector')}${icon('unpick','close','Close inspector','close')}<small>${i>5?'First':'Ground'} floor</small><h2>${labelNames()[i]}</h2>${j>=0?tag(j):''}<div class="detail">${opt}
 <div class="views">${choice('mode5',ic('eye',16)+' Walk',mode===5)}${choice('mode6',ic('compass',16)+' Isolate',mode===6)}${choice('focus',ic('room',16)+' Orbit',mode===0)}</div>
 <div class="refs">${linked.map(v=>refLink(v.id)).join('')}</div>
 ${j>=0?btn('r'+j,(openReview(j)?'Review ':'View ')+esc(reviews[j].title)+ic('arrow',17),'primary wide'):''}${reviews.map((r,k)=>k!==j&&r.room===i&&isOpen(r)?btn('r'+k,esc(r.title)+' · '+status(k),'link'):'').join('')}
 ${client?'':btn('composeRoom',ic('plus',15)+(swatches[i]?.length?'Propose '+samples[i][f+1]:'New proposal'),'link')+btn('takeNote',ic('book',16)+' Note','link')}${btn('views',ic('eye',16)+' Views','link')}</div></aside>`
}
function intro(title,caption,action=''){return `<div class="intro"><div><small>${esc(P.name)}</small><h1 tabindex="-1">${title}</h1><p>${caption}</p></div><div class="actions">${action}</div></div>`}
function paperHome(){return `<section class="page">${intro(esc(P.name),esc(P.location)+' · Drawing workspace',btn('drawings','Open drawings '+ic('arrow'),'primary'))}<h2>${pending()} awaiting review</h2>${reviewRows(true)}</section>`}

