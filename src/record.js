const sourceName={whatsapp:'WhatsApp',meeting:'Meeting',note:'Note',approval_request:'Review'}
function timeline(){
 const seedItems=(P.seeded||P.id==='mehta')?ledger.decisions.filter(x=>!['req-m-stair','req-m-puja'].includes(x.requestId)).map(x=>{
  const d=drawingData.find(a=>a.id===x.drawingId),v=docs.find(a=>a.code===d?.sheet)?.versions.find(a=>a.art!=null)
  return {time:+new Date(x.createdAt),title:x.title,note:x.actor+' · '+x.body,image:imageKey(x.image),ref:v?.id,review:x.requestId,source:x.status==='approved'?'Approval':sourceName[x.source]||'Note'}
 }):[]
 const responses=reviews.flatMap(r=>[{time:r.created,title:r.title,note:r.detail,image:r.image,review:r.id,source:'Review'},...r.log.map(x=>({time:x.time,title:r.title+' · '+(x.kind==='ask'?'Question':verbs[x.kind]),note:x.name+' · '+x.note,review:r.id,source:x.kind==='approve'?'Approval':'Review'}))])
 return [...P.notes,...P.events,...seedItems,...responses].filter(x=>!client||!x.studio&&(!x.ref||version(x.ref)&&visible(version(x.ref)))).sort((a,b)=>b.time-a.time)
}
function record(){
 const due=outstanding()
 return `<section class="page">${intro('Record','Agreed additions · '+amount(impact())+(due.length?' · Revisions due on '+esc(due.join(', ')):''),(client?'':btn('takeNote',ic('plus',16)+' Add note','primary'))+btn('export',ic('download',16)+' Reports','minor'))}
 <div class="filters">${['All','Approvals','Reviews','Drawings','Notes','Photos'].map((n,i)=>choice('filter'+i,n,filter===n)).join('')}</div>
 <div class="timeline">${timeline().map((x,i)=>{
  if(!({'All':true,Approvals:x.source==='Approval',Reviews:!!x.review,Drawings:x.ref,Notes:x.source&&!['Approval','Review'].includes(x.source),Photos:images[x.image]||x.asset})[filter])return ''
  let j=reviews.findIndex(r=>r.id===x.review),action=j>=0?'r'+j:x.ref?'ref'+safeIndex(x.ref):x.view?'scene'+i:''
  return `<article><small>${dateText(x.time)}<br>${esc(x.source||'Drawing')}</small><div><h3>${esc(x.title)}</h3><p>${esc(x.note)}</p>${x.view&&action!=='scene'+i?btn('scene'+i,'Revisit view','link'):''}</div>${images[x.image]||x.asset?btn('photo'+i,images[x.image]?'<img src="'+images[x.image]+'" alt="View reference">':ic('eye')+' Photo','photo'):'<span></span>'}${action?icon(action,'next','Open related item'):''}</article>`
 }).join('')||'<p class="empty">No entries in this view.</p>'}</div>${undo&&!client?btn('undo','Undo last edit','minor'):''}</section>`
}
function noteForm(i=-1){
 modal(i<0?'Add to record':'Add a correction',`<form data-kind="note" data-i="${i}">${i>=0?'<p>'+esc(reviews[i].title)+' · The approval remains unchanged. This dated correction will accompany its receipt.</p>':selectInput('source','Source',['Site','WhatsApp','Meeting','Note','Correction'].map(x=>[x,x]),'Site')}${field('title','Subject')}${areaInput('Note')}${selectInput('ref','Reference',[['','No drawing'],...allVersions().map(v=>[v.id,refText(v.id)])],'')}${P.model==='court'?check('attach','Save current viewpoint',route==='house'):''}${fileInput('Site photo')}${i<0?check('studio','Keep in studio',true):''}${saveButton('Save note')}</form>`)
}
