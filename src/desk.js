let page=1,marking=false,against=-1,pinPoint
const selected=()=>docs[sel]?.versions[ver]
function pickSheet(k){
 const d=documentOf(k);if(!d||!visible(version(k)))return
 sel=docs.indexOf(d);ver=d.versions.indexOf(version(k));zoom=1;page=1;marking=false;against=-1
}
function sheetMenu(){
 return docs.map((d,j)=>d.versions.some(visible)?choice('select'+j,'<small>'+esc(d.code)+'</small>'+esc(d.title),j===sel):'').join('')+(!client?btn('addSheet',ic('plus',16)+' Add sheet','link'):'')
}
function sheetForm(revision){
 modal(revision?'Add revision':'Add drawing',`<form data-kind="upload" data-i="${revision?sel:-1}">${revision?'<p>'+esc(docs[sel].code+' · '+docs[sel].title)+'</p><small>Open reviews using an older version will be withdrawn. The latest approved issue stays valid.</small>':field('code','Sheet number')+field('title','Drawing title')+roomField(current)}
 ${field('label','Revision',revision?'':'A')}${areaInput('Issue note')}${fileInput('Drawing · up to 25 MB','application/pdf,image/png,image/jpeg,image/webp',true)}
 <label class="consent"><input name="confirmIssue" required type="checkbox">Save this issue as a new draft</label>${saveButton('Save drawing')}</form>`)
}
function uploadSheet(i,data,asset){
 ensure(asset&&data.label.replace(/^rev\s+/i,'').trim(),'A revision and drawing are required.')
 if(i<0){
  ensure(!docs.some(d=>d.code.toUpperCase()===data.code.toUpperCase()),'That number exists. Add a revision instead.')
  docs.push({id:uid(),code:data.code.toUpperCase(),title:data.title,room:+(data.room??-1),versions:[]})
  i=docs.length-1
 }
 const v={id:uid(),label:'Rev '+data.label.replace(/^rev\s+/i,''),note:data.note,time:Date.now(),state:'draft',marks:[],asset}
 newRevision(docs[i],v);return v.id
}
function paper(v){
 const n=v.art,art=Number.isInteger(n)?[1,2,4].includes(n)?plates[n]:n?drawing(n):stair():v.asset?'<small>Loading issue…</small>':images[v.image]?'<img alt="Archived reference" src="'+images[v.image]+'">':'<p>Archived reference only</p>'
 return `<div class="folio"><div class="surface" data-v="${safeIndex(v.id)}">${art}</div>${against>=0?'<b>'+esc(v.label)+'</b>':''}</div>`
}
function drawingDesk(){
 if(!selected()||!visible(selected())){let v=allVersions().find(visible);if(v)pickSheet(v.id);else return '<section class="page">'+intro('Drawings','No sheets available.',client?'':btn('addSheet','Add drawing','primary'))+'</section>'}
 const d=docs[sel],v=selected(),list=sheetReviews(v.id).reverse(),reference=d.versions.find(x=>x.state==='approved')
 let back=/^r\d+$/.test(drawingOrigin)?btn(drawingOrigin,ic('prev',16)+' Review','minor'):btn(drawingOrigin==='record'?'record':'house',ic('prev',16)+(drawingOrigin==='record'?' Record':' House'),'minor')
 return `<div class="desk"><div class="sheetList"><h2>Drawings</h2>${sheetMenu()}</div>
 <div class="drawing"><div class="sheetTop">${back}${btn('allSheets',ic('list')+' All sheets','minor allSheets')}</div>
 <div class="board ${marking?'marking':''}" tabindex="0" aria-label="Pan the drawing"><div class="paper ${against>=0?'twins':''}" style="width:${zoom*100}%;height:${zoom*100}%">${against>=0?paper(d.versions[against]):''}${paper(v)}</div></div>
 <div class="zoom glass">${icon('minus','minus','Zoom out drawing')}${btn('fit',Math.round(zoom*100)+'%','','Fit drawing')}${icon('plus','plus','Zoom in drawing')}${v.asset?.pages>1?icon('prevPage','prev','Previous page')+page+' / '+v.asset.pages+icon('nextPage','next','Next page'):''}${against<0?icon('pin','pin',marking?'Cancel pin':'Place pin',marking?'chosen':''):icon('single','close','End comparison')}</div></div>
 <aside class="sheetNote"><small>${esc(d.code+' · '+v.label)}</small><h2>${esc(d.title)}</h2><span class="tag ${v.state==='approved'?'approve':'draft'}">${stateOf(v)}</span><p>${esc(v.note)}</p>
 ${revisionDue(d)?'<p class="due">Revision due · '+esc(reference?reference.label+' remains approved.':'No approved issue yet.')+'</p>':reference&&reference!==v?refLink(reference.id):''}
 ${d.versions.filter(visible).length>1?btn('versions',ic('history',17)+' Revisions & compare','link'):''}${assetButton(v.asset)}
 ${d.room>=0&&P.model==='court'?btn('visit'+d.room,ic('room',16)+' Locate in house','link'):''}
 ${list.map(i=>btn('r'+i,esc(reviews[i].title)+' · '+status(i),'minor wide')).join('')}
 ${!client?(ver===0?btn('composeSheet','Request review '+ic('arrow',15),'primary wide'):'')+btn('revision',ic('plus',16)+' Add revision','link'):''}
 <h3>Marks · ${v.marks.length}</h3>${against<0?btn('pin',ic('pin',15)+(marking?'Cancel placement':'Place pin'),'link'):''}
 ${v.marks.map((m,i)=>`<blockquote>${btn('mark'+i,'#'+(i+1)+' · Page '+m.page+(m.done?' · Resolved':''),'link')}<p>${esc(m.note)}</p><small>${esc(m.name)}</small>${m.view?btn('markView'+i,'View in house','link'):''}${client?'':btn('resolve'+i,m.done?'Reopen':'Resolve','link')}</blockquote>`).join('')}
 ${v.asset?'':'<small class="disclaimer">Illustrative sheet or reference · Do not scale for construction.</small>'}</aside></div>`
}
function revisionMenu(){
 modal(esc(docs[sel].code)+' · Issues',docs[sel].versions.map((v,i)=>visible(v)?`<section class="issue"><strong>${esc(v.label)} · ${stateOf(v)}</strong><small>${dateOnly(v.time)}</small><p>${esc(v.note)}</p>${i===ver?'Viewing':btn('issue'+i,'View','minor')+btn('pair'+i,'Compare','link')}</section>`:'').join(''))
}
async function renderSheet(el){
 const v=allVersions()[+el.dataset.v]
 try{
 let aspect
 if(v.asset){
  const b=await getFile(v.asset)
  if(v.asset.type==='application/pdf'){
   const pdf=await pdfFile(b)
   try{
    if(page>pdf.numPages){el.textContent='No corresponding page';return}
    const pg=await pdf.getPage(page),unit=pg.getViewport({scale:1}),viewport=pg.getViewport({scale:Math.min(3000/Math.max(unit.width,unit.height),Math.sqrt(7000000/(unit.width*unit.height)))})
    const c=document.createElement('canvas');c.width=viewport.width;c.height=viewport.height
    await pg.render({canvasContext:c.getContext('2d'),viewport}).promise;el.replaceChildren(c);aspect=c.width/c.height
   }finally{await pdf.destroy()}
  }else{const im=new Image();im.src=await asURL(b);await im.decode();im.alt='Uploaded sheet';el.replaceChildren(im);aspect=im.naturalWidth/im.naturalHeight}
 }else{
  const img=el.querySelector('img')
  if(img){await img.decode();aspect=img.naturalWidth/img.naturalHeight}
  else{const box=el.querySelector('svg')?.viewBox.baseVal;aspect=box?box.width/box.height:1}
 }
 if(!el.isConnected)return
 el.style.setProperty('--ar',aspect)
 if(against>=0)return
 el.insertAdjacentHTML('beforeend',v.marks.map((m,i)=>m.page===page?`<button class="spot ${m.done?'resolved':''}" data-a="mark${i}" style="left:${m.x*100}%;top:${m.y*100}%" title="${esc(m.note)}">${i+1}</button>`:'').join(''))
 el.onkeydown=e=>{
  if(marking&&e.key==='Enter'&&e.target===el){e.preventDefault();const b=el.getBoundingClientRect();el.onclick({target:el,clientX:b.x+b.width/2,clientY:b.y+b.height/2})}
 }
 el.tabIndex=0;el.setAttribute('aria-label','Drawing surface. Press Enter while placing a pin to mark the centre.')
 el.onclick=e=>{
  if(!marking||e.target.closest('button'))return
  let b=el.getBoundingClientRect()
  pinPoint={x:clamp((e.clientX-b.x)/b.width,0,1),y:clamp((e.clientY-b.y)/b.height,0,1),page}
  modal('Pin on '+esc(refText(v.id)),`<form data-kind="mark"><div class="pair"><label>Across (%)<input name="posX" type="number" min="0" max="100" step=".01" value="${(100*pinPoint.x).toFixed(2)}" required></label><label>Down (%)<input name="posY" type="number" min="0" max="100" step=".01" value="${(100*pinPoint.y).toFixed(2)}" required></label></div>${areaInput('Comment')}${field('signer','Your name',client?'':P.architect)}${P.model==='court'?check('attach','Attach current house viewpoint'):''}${saveButton('Save pin')}</form>`)
 }
 }catch(e){el.textContent='Could not render this issue. Open the original file.'}
}
function mountDesk(){
 document.querySelectorAll('.surface').forEach(renderSheet)
 const b=$('.board');if(!b)return
 let drag
 b.onpointerdown=e=>{if(!marking&&!e.target.closest('button')&&e.pointerType==='mouse'){drag=[e.clientX+b.scrollLeft,e.clientY+b.scrollTop];b.setPointerCapture(e.pointerId)}}
 b.onpointermove=e=>{if(drag){b.scrollLeft=drag[0]-e.clientX;b.scrollTop=drag[1]-e.clientY}}
 b.onlostpointercapture=()=>drag=null
}
