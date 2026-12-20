const reportNames=['Handover','Drawing register','Material schedule','Outstanding reviews','Project record']
function exportMenu(){
 modal('Project reports','<p>Local copies for '+esc(P.name)+'. Only approved originals with matching named receipts enter the handover.</p><div class="menu">'+reportNames.map((n,i)=>btn('pdf'+i,ic('file')+n+'<small>PDF</small>')).join('')+'</div>'+btn('bundle',ic('download')+' Handover ZIP','primary wide'))
}
const approvedDocs=()=>docs.flatMap(d=>d.versions.filter(v=>v.state==='approved'))
function approvedIssues(){
 return approvedDocs().filter(v=>v.asset&&reviews.some((r,i)=>approved(i)&&r.kind==='drawing'&&r.refs[0]===v.id&&last(i).name&&last(i).receipt?.refs?.[0]===v.id&&last(i).receipt?.request===r.id))
}
function receiptLines(i){
 let r=reviews[i],x=last(i),s=x.receipt
 return ['#'+r.title,...[s?.family,s?.studio,s?.phase,s?.original&&'Original scope · '+s.original].filter(Boolean),x.name+' · '+dateText(x.time),x.note,'Reference '+r.id,'Recorded for '+(s?.project||P.name),...(s?.sheets||r.refs.map(refText)),...((s?.marks||[]).map(m=>'Pin on page '+m.page+' · '+m.note+' · '+m.name+(m.done?' · Resolved':''))),...P.notes.filter(n=>n.review===r.id).map(n=>'Correction · '+dateText(n.time)+' · '+n.title+' · '+n.note),...(r.asset?['Attachment · '+r.asset.name]:[])]
}
function reportLines(n){
 const rows=[],include=k=>n===0||n===k
 if(n===0)rows.push(...[P.family,P.studio,P.architect].filter(Boolean),'#Agreed additions · '+amount(impact()),'The latest approved drawings govern. Model studies and previews are illustrative.',...reviews.flatMap((r,i)=>approved(i)?[r.title+' · '+financial(r)+' · '+last(i).name+' · '+dateOnly(last(i).time)]:[]))
 if(include(1))rows.push('#Approved drawing register',...approvedDocs().map(v=>refText(v.id)+' · '+documentOf(v.id).title+(revisionDue(documentOf(v.id))?' · Revision due':'')+(v.asset?'':' · Reference only')), ...(!approvedDocs().length?['No approved issues.']:[]),...outstanding().map(x=>x+' · Awaiting revised issue'))
 if(include(2))rows.push('#Material schedule',...P.model==='paper'?['No model finishes.']:[0,2,3,4].map(i=>names[i]+' · '+subjects[i]+' · '+samples[i][agreed(i)+1]+(reviews.some((r,k)=>r.kind==='material'&&r.room===i&&approved(k))?' · Approved':' · Base specification')))
 if(include(3))rows.push('#Outstanding reviews · '+pending(),...reviews.flatMap((r,i)=>openReview(i)?[r.title+' · '+status(i)+' · '+financial(r),r.detail]:[]))
 if(n===4)rows.push(...timeline().flatMap(x=>['#'+x.title,dateText(x.time)+' · '+x.note]))
 return rows
}
// Embed paginated, font-rendered pages to preserve Indian currency and names offline.
async function makePDF(title,lines){
 const projectName=P.name,stamp=dateText(Date.now())
 await document.fonts.ready
 let pages=[],c=document.createElement('canvas');c.width=1240;c.height=1754
 let g=c.getContext('2d'),y
 function textAt(t,x,y,size,bold=false,color='#173f34'){g.fillStyle=color;g.font=(bold?'700 ':'400 ')+size+'px bodyFace, sans-serif';g.fillText(t,x,y,1060)}
 function start(){
  g.fillStyle='#fcfcf7';g.fillRect(0,0,c.width,c.height)
  textAt('Ledger     /     '+projectName,88,100,27,true);textAt(title,88,208,54,true)
  g.fillRect(88,245,1060,3);g.fillRect(88,1610,1060,2)
  textAt('Local copy     ·     '+stamp,88,1660,21);textAt(String(pages.length+1).padStart(2,'0'),1080,1660,23,true)
  y=285
 }
 function finish(){pages.push(Uint8Array.from(atob(c.toDataURL('image/jpeg',.91).split(',')[1]),ch=>ch.charCodeAt(0)))}
 start()
 for(const line of lines){
  let head=line.startsWith('#'),size=head?31:25
  if(head)y+=18
  if(head&&y>1450){finish();start()}
  let row=''
  const put=()=>{if(y>1530){finish();start()}y+=size+13;textAt(row,88,y,size,head);row=''}
  g.font=(head?'700 ':'400 ')+size+'px bodyFace, sans-serif'
  for(let part of line.replace(/^#/,'').split(/\s+/)){
   if(row&&g.measureText(row+' '+part).width>1045)put()
   row+=(row?' ':'')+part
  }
  if(row)put();y+=13
 }
 finish()
 let parts=['%PDF-1.4\n'],offsets=[0],length=parts[0].length
 function add(s){parts.push(s);length+=s.length}
 function obj(s,data){offsets.push(length);add((offsets.length-1)+' 0 obj\n'+s+'\n');if(data){add('stream\n');add(data);add('\nendstream\n')}add('endobj\n')}
 obj('<< /Type /Catalog /Pages 2 0 R >>')
 obj('<< /Type /Pages /Count '+pages.length+' /Kids ['+pages.map((_,i)=>(3+3*i)+' 0 R').join(' ')+'] >>')
 pages.forEach((b,i)=>{
  const n=3+i*3,op='q 595 0 0 842 0 0 cm /PageImage Do Q'
  obj('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /PageImage '+(n+1)+' 0 R >> >> /Contents '+(n+2)+' 0 R >>')
  obj('<< /Type /XObject /Subtype /Image /Width 1240 /Height 1754 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+b.length+' >>',b)
  obj('<< /Length '+op.length+' >>',op)
 })
 const startX=length
 add('xref\n0 '+offsets.length+'\n0000000000 65535 f \n'+offsets.slice(1).map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+startX+'\n%%EOF\n')
 return new Blob(parts,{type:'application/pdf'})
}
function safeName(s){return s.replace(/[^\p{L}\p{N}_. -]/gu,'_').replace(/^\.+/,'').slice(0,130)||'file'}
async function zipFiles(files){
 const chunks=[],catalog=[],u16=n=>[n&255,n>>>8&255],u32=n=>[...u16(n),...u16(n>>>16)]
 let offset=0
 for(const [name,blob] of files){
  const bytes=new Uint8Array(await blob.arrayBuffer()),path=new TextEncoder().encode(name)
  let crc=-1
  for(let b of bytes){crc^=b;for(let j=0;j<8;j++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}
  const base=[20,0,0,8,0,0,0,0,33,0,...u32(~crc),...u32(bytes.length),...u32(bytes.length),...u16(path.length),0,0]
  const header=Uint8Array.from([80,75,3,4,...base,...path])
  chunks.push(header,bytes);catalog.push(Uint8Array.from([80,75,1,2,20,0,...base,...Array(10).fill(0),...u32(offset),...path]));offset+=header.length+bytes.length
 }
 let end=Uint8Array.from([80,75,5,6,0,0,0,0,...u16(files.length),...u16(files.length),...u32(catalog.reduce((a,b)=>a+b.length,0)),...u32(offset),0,0])
 return new Blob([...chunks,...catalog,end],{type:'application/zip'})
}
async function bundle(){
 const seq=workspace.seq,files=[]
 for(let i=0;i<=3;i++)files.push([reportNames[i]+'.pdf',await makePDF(reportNames[i],reportLines(i))])
 for(let [i,r] of reviews.entries())if(approved(i)){
  files.push(['Receipts/'+(i+1)+' '+safeName(r.title)+'.pdf',await makePDF('Approval receipt',receiptLines(i))])
  if(r.asset&&last(i).receipt?.evidence?.id===r.asset.id)files.push(['Evidence/'+(i+1)+' '+safeName(r.asset.name),await getFile(r.asset)])
 }
 for(const n of P.notes)if(!n.studio&&n.asset&&(n.review&&reviews.some((r,i)=>r.id===n.review&&approved(i))||n.ref&&version(n.ref)?.state==='approved'))files.push(['Evidence/'+n.id+' '+safeName(n.asset.name),await getFile(n.asset)])
 for(let v of approvedIssues())files.push(['Drawings/'+safeName(refText(v.id))+' '+safeName(v.asset.name),await getFile(v.asset)])
 const zip=await zipFiles(files);ensure(seq===workspace.seq);download(zip,safeName(P.name)+' handover.zip')
}
