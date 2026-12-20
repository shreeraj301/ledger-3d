const field=(k,label,v='',req=true)=>`<label>${label}<input type="text" name="${k}" maxlength="110" value="${esc(v)}" ${req?'required':''}></label>`
const areaInput=(label,v='')=>`<label>${label}<textarea name="note" rows="3" maxlength="1200" required>${esc(v)}</textarea></label>`
const fileInput=(label,accept='image/jpeg,image/png,image/webp',req=false)=>`<label>${label}<input type="file" name="attachment" accept="${accept}" ${req?'required':''}></label>`
const selectInput=(k,label,values,selected)=>`<label>${label}<select name="${k}">${values.map(([id,t])=>`<option value="${esc(id)}" ${id==selected?'selected':''}>${esc(t)}</option>`).join('')}</select></label>`
const saveButton=t=>`<button type="submit" class="primary wide">${t}${ic('arrow',16)}</button>`
const check=(name,t,on=false)=>`<label class="consent"><input type="checkbox" name="${name}" ${on?'checked':''}>${t}</label>`
const roomField=n=>P.model==='paper'?'':selectInput('room','Space',[[-1,'Whole house'],...names.map((x,i)=>[i,x])],n)
const locationAction=r=>P.model==='paper'||r.room<0&&!r.view?'':btn('locate'+reviews.indexOf(r),ic('room',16)+(r.view?'Open viewpoint':'See in house'),'link')
const financial=r=>amount(r.fee)+' · '+r.time
function reviewRows(only=false){
 let order=reviews.map((r,i)=>i).reverse().filter(i=>!only||openReview(i)).sort((a,b)=>Number(openReview(b))-Number(openReview(a)))
 return '<div class="reviewlist">'+(order.map(i=>{
  const r=reviews[i],pic=images[r.image],material=r.kind==='material'
  return `<article>${pic?'<img src="'+pic+'" alt="">':`<div class="sampleArt" style="--sample:${material?swatches[r.room][r.finish]:'#658374'}">${material?esc(samples[r.room][r.finish+1]):ic(r.kind==='drawing'?'sheets':'book',54)}</div>`}
  <div><small>${typeName(r)} · ${dateOnly(r.created)}</small><h2>${esc(r.title)}</h2>${tag(i)}<p>${esc(r.refs.map(refText).join(' · '))}${r.refs.length?' · ':''}${r.fee?'+'+amount(r.fee):'No extra fee'} · ${esc(r.time)}</p><div class="actions">${btn('r'+i,(openReview(i)?'Open review':'View response')+ic('arrow',16),'primary')}${locationAction(r)}</div></div></article>`
 }).join('')||'<p class="empty">No reviews here yet.</p>')+'</div>'
}
function reviewList(){
 return `<section class="page">${intro('Reviews',pending()?pending()+' waiting for a response.':'No outstanding reviews.',client?'':btn('compose',ic('plus')+' New review','primary'))}${reviewRows()}</section>`
}
function compose(source='',prior=-1){
 let prev=reviews[prior],r=prev||{},d=docs[sel],room=prev?r.room:source==='Room'?current:source==='Sheet'?d.room:-1
 let kind=r.kind||(source==='Room'&&swatches[room]?.length?'material':source==='Sheet'&&d.versions[0].state==='draft'?'drawing':'scope')
 const finish=r.finish??materialChoice[room]??agreed(room)
 const refs=prev?r.refs.map(k=>documentOf(k).versions[0].id):source==='Sheet'?[d.versions[0].id]:[]
 const title=r.title||(kind==='material'?subjects[room]+' · '+samples[room][finish+1]:source==='Sheet'?d.code+' · '+d.title:'')
 modal(prev?'Revise proposal':'New review',`<small>${esc(P.name)} · Studio</small><form data-kind="compose" data-i="${prior}" data-room="${room}">
 ${['material','layout'].includes(kind)?'<h3>'+esc(typeName({kind}))+' · '+esc(names[room])+'</h3><input type="hidden" name="type" value="'+kind+'">':selectInput('type','Review type',[['scope','Design or scope proposal'],['drawing','Approve one drawing'],['choice','Choose between options']],kind)+roomField(room)}
 ${kind==='material'?selectInput('finish','Finish',samples[room].slice(1).map((s,i)=>[i,s]),finish):''}
 ${field('title','Title',title)}${field('original','Original scope',r.original,false)}${areaInput('What changes and why?',r.detail||(source==='Sheet'?d.versions[0].note:''))}
 <div class="optionFields" ${kind==='choice'?'':'hidden'}>${field('choices','Options separated by commas',r.options?.join(', '),false)}</div>
 <div class="pair"><label>Additional fee in ₹<input name="fee" required type="number" min="0" max="999999999" value="${r.fee||0}"></label>${field('timing','Time impact',r.time||'No change')}</div>
 ${docs.length?'<fieldset><legend>Share current issues</legend>'+docs.map(d=>check('sheet'+docs.indexOf(d),esc(d.code+' '+d.versions[0].label+' · '+d.title),refs.includes(d.versions[0].id))).join('')+'</fieldset>':''}
 ${P.model==='paper'?'':selectInput('camera','Attach a viewpoint',[[-1,'None'],[-2,'Current 3D view'],...P.views.map((v,i)=>[i,v.title])],source==='Room'?-2:-1)}
 ${fileInput('Supporting image or PDF','image/jpeg,image/png,image/webp,application/pdf')}
 <p>Included drawings, their pins and the attachment become visible in homeowner preview. Nothing is sent.</p>${saveButton('Create review')}</form>`)
 let type=pop.querySelector('[name=type]');type.onchange=()=>pop.querySelector('.optionFields').hidden=type.value!=='choice'
}
function fromComposer(data,f,asset){
 let prior=reviews[+f.dataset.i],kind=data.type,room=Number(data.room??f.dataset.room),refs=docs.filter((d,i)=>data['sheet'+i]).map(d=>d.versions[0].id)
 const view=data.camera==='-2'?camera():structuredClone(P.views[+data.camera]?.view)
 let options=kind==='choice'?[...new Set(data.choices.split(',').map(x=>x.trim()).filter(Boolean))]:[]
 ensure(kind!=='choice'||options.length>=2,'Enter at least two different options.')
 ensure(kind!=='layout'||prior.refs.every(k=>refs.includes(documentOf(k).versions[0].id)),'Include the affected plans.')
 let title=data.title,finish=Number(data.finish||0)
 if(kind==='material'){
  if(view?.materialChoice)view.materialChoice[room]=finish
  const base=subjects[room]+' · '
  if(title.startsWith(base))title=base+samples[room][finish+1]
  else if(!title.includes(samples[room][finish+1]))title+=' · '+samples[room][finish+1]

 }
 return {kind,room,refs,view,options,title,finish,original:data.original,phase:prior?.phase,fee:+data.fee,detail:data.note,time:data.timing,asset,parent:prior?.id}
}
function request(i){
 reviewId=i
 const r=reviews[i],open=openReview(i),child=reviews.findIndex(x=>x.parent===r.id),parent=reviews.findIndex(x=>x.id===r.parent)
 modal(esc(r.title),`<small>${typeName(r)} · ${dateOnly(r.created)} · ${esc(r.actor)}</small><div class="statusline">${tag(i)}</div>
 <p>${esc(r.detail)}</p>${r.asset?.type.startsWith('image/')?'<img class="evidence" id="reviewImage" alt="Supporting image">':''}${r.original?'<small>Original scope · '+esc(r.original)+'</small>':''}${r.options?.length?'<p>'+r.options.map(esc).join(' / ')+'</p>':''}
 <div class="impact"><div>Additional fee<strong>${amount(r.fee)}</strong></div><div>Extra time<strong>${esc(r.time)}</strong></div></div>
 ${r.fee?'<small class="feeNote">'+(approved(i)?'Agreed addition to the original fee.':open?'No addition until approved.':'Variation withdrawn.')+'</small>':''}
 ${r.kind==='layout'?'<p>'+esc(outstanding().length?'Revisions due on '+outstanding().join(', ')+'. ':'')+'The latest approved plan remains the drawing reference.</p>':''}
 <div class="refs">${r.refs.map(refLink).join('')}${assetButton(r.asset)}${locationAction(r)}</div>
 ${r.marks?.length?'<details><summary>Included marks · '+r.marks.length+'</summary>'+r.marks.map(m=>'<p>'+esc(refText(m.ref)+' · '+m.note)+'</p>').join('')+'</details>':''}
 ${r.log.map(e=>`<blockquote><strong>${esc(e.name)} · ${esc(e.kind==='ask'?'Question':verbs[e.kind])}</strong><p>${esc(e.note)}</p><small>${dateText(e.time)}</small></blockquote>`).join('')}
 ${open?`<div class="formArea">${client?`<small>Homeowner preview</small>${decision(i)==='ask'?'<p>Waiting on the studio.</p>':btn('approve'+i,'Approve '+ic('arrow'),'primary wide')}<div class="actions">${btn('change'+i,'Request changes','minor')}${btn('ask'+i,'Ask a question','minor')}</div>`:(decision(i)==='ask'?btn('answer'+i,'Answer question','primary wide'):'')+btn('asClient'+i,ic('person')+' Homeowner preview '+ic('arrow'),'primary wide')+btn('withdraw'+i,'Withdraw proposal','link')}</div>`:approved(i)?btn('receipt'+i,ic('download')+' Approval receipt','primary wide'):!client&&child<0?btn('revise'+i,'Revise and resubmit','primary wide'):''}
 <div class="refs">${parent>=0?btn('r'+parent,'Previous proposal','link'):''}${child>=0?btn('r'+child,'Revised proposal','link'):''}${approved(i)&&!client?btn('correct'+i,'Add correction','link'):''}${btn('record','View record','link')}${btn('direct'+i,'Open local link','link')}</div><small class="disclaimer">Local records only · No invitation is sent.</small>`,'reviewModal')
 const preview=pop.querySelector('#reviewImage')
 if(preview)getFile(r.asset).then(asURL).then(url=>preview.src=url).catch(()=>preview.alt='Attachment unavailable')
}
function responseForm(i,kind){
 const r=reviews[i],yes=kind==='approve'
 modal(({approve:'Confirm approval',ask:'Ask a question',change:'Request changes',answer:'Answer homeowner',withdraw:'Withdraw proposal'})[kind],`<form data-kind="${kind}" data-i="${i}">
 ${yes?(r.options?.length?'<fieldset><legend>Choose one</legend>'+r.options.map(x=>'<label><input required type="radio" name="pick" value="'+esc(x)+'"> '+esc(x)+'</label>').join('')+'</fieldset>':'')+'<label class="consent"><input required type="checkbox" name="agree"><span>'+esc(consentText(r))+'</span></label>':areaInput(({change:'What needs changing?',ask:'Question',answer:'Reply',withdraw:'Reason for withdrawal'})[kind])}
 ${field('signer','Your name',client?'':P.architect)}<small>This saves a local response in the project record.</small>
 ${saveButton(yes?'Confirm approval':'Save response')}</form>${btn('r'+i,'Back to review','link')}`)
}
