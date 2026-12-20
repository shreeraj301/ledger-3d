const fees=[['INV-014','Concept fee','20 Mar 2026',240000,'Paid','Site study and courtyard concept.'],['INV-021','Design development','15 Jun 2026',360000,'Paid','Ground floor and kitchen development.'],['INV-028','Working drawings, stage one','1 Oct 2026',180000,'Due','The elevations are approved and issued. The staircase is separate.'],['INV-031','Puja room variation','Draft',185000,'Draft','An additional fee for revised drawings and a structural check. Excluded from the current balance.']]
let feeTab='All',decisionTab='All',meetingNotes=[],annotation=false,annotations=[],newRecords=[],projectQuery='',projectType='All',eventLog=[],signoff=false
const money=n=>'₹'+n.toLocaleString('en-IN')
function finances(){
 let paid=fees.filter(f=>f[4]==='Paid').reduce((v,f)=>v+f[3],0),due=fees.filter(f=>f[4]==='Due').reduce((v,f)=>v+f[3],0)
 return wrap('Fees & invoices',`<div class="balance"><article><small>Due now</small><h2>${money(due)}</h2><p>Working drawings · INV-028</p></article><div><strong>${money(paid)} paid</strong><span>${money(paid+due)} invoiced</span><meter min="0" max="${paid+due}" value="${paid}"></meter><p>The ₹1,85,000 variation is a draft. It is excluded from these totals.</p></div></div><div class="choices">${['All','Due','Paid','Draft'].map((x,i)=>btn('feeTab'+i,x,feeTab===x?'active':'')).join('')}</div><div class="invoiceList">${fees.map(([ref,title,date,n,state],i)=>feeTab!=='All'&&state!==feeTab?'':btn('invoice'+i,`<div><small>${ref} · ${date}</small><h3>${title}</h3></div><strong>${money(n)}</strong><span class="tag ${state==='Paid'?'done':''}">${state}</span>${ic('next')}`)).join('')}</div>`,'Mehta residence · Design fees',btn('exportFees',ic('download')+' Download CSV','minor'))
}
function exportFile(name,data,type='text/plain'){
 let blob=new Blob([data],{type}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function report(){
 return ['Mehta residence · Project record','Koregaon Park, Pune · Working drawings','Offline review copy. Drawings and models are illustrative.','','Review requests',...req.map((x,i)=>x[0]+' · '+status[i]+'\n'+x[4]+'\n'+(responses[i]||'')),'','Drawing register',...sheets.map(([id,x,z,n,rev],i)=>id+' · Rev '+rev+' · '+x+' · '+state(i)+'\n'+n),'','Project history',...events.map(e=>e[0]+' 2026 · '+e[1]+'\n'+e[2]),'','Design fees',...fees.map(f=>f[0]+' · '+f[1]+' · '+money(f[3])+' · '+f[4]),'','Original design finishes',...spaces.map(s=>s[0]+' · '+s[1]),'','Session changes',...eventLog].join('\n')
}
function handover(){
 return wrap('Project handover',`<div class="duo packet">${pic('house','Courtyard residence')}<article><small>Working record · In progress</small><h2>Mehta residence</h2><p>${count()} pending reviews · ${sheets.length} drawing entries</p><p>This preview records the current decisions, design fees and drawing register. It excludes private notes and original construction files.</p>${btn('exportReport',ic('download')+' Download record','primary')}${btn('printReport',ic('file')+' Print / PDF','minor')}</article></div><div class="checklist">${[['desk','Drawing register','8 entries'],['decisions','Decisions',status.filter(x=>x==='Approved').length+' of 2 requests approved'],['fees','Fee summary','₹1,80,000 due'],['rooms','Finishes','5 spaces']].map(([a,t,u])=>btn(a,ic(pages[a][1])+'<strong>'+t+'</strong><small>'+u+'</small>'+ic('next'))).join('')}</div>`,'Koregaon Park, Pune · Meera & Rohan Mehta')
}
function decisions(){
 let ids=[0,1].filter(i=>decisionTab==='All'||status[i]===decisionTab)
 let old=events.slice(0,4).reverse().map((e,i)=>decisionTab!=='All'&&!(i>0&&decisionTab==='Approved')?'':btn('date'+(3-i),pic(e[3],e[1])+'<div><small>'+e[0]+' 2026</small><h3>'+e[1]+'</h3></div>'+ic('next'),'row')).join('')
 return wrap('Decisions',`<div class="choices">${['All','Awaiting review','Approved','Changes requested'].map((x,i)=>btn('decisionTab'+i,x,decisionTab===x?'active':'')).join('')}</div><div class="log">${(ids.length?rows(ids):'')+old||'<p>No matching decisions.</p>'}</div>`,'Mehta residence · 6 records',nav('history'))
}
function meetingLive(){
 let i=slide,a=req[i];return `<div class="meeting"><div class="bar">${ic('meet')} Mehta residence · Meeting ${i+1} / 2 ${btn('leave','End meeting '+ic('close'))}</div><div class="duo">${pic(a[3],a[0])}<article>${tag(i)}<h1>${a[0].replace('A-301','A‑301')}</h1><p>${a[4]}</p>${i?cost():''}${btn('meetModel'+i,ic('room')+' Explore in 3D','primary')}${btn('r'+i,'View request '+ic('arrow'),'minor')}<div class="controls">${btn('slide',ic(i?'prev':'next')+(i?' Staircase':' Puja room'))}${btn('meetingNote',ic('edit')+' Meeting notes')}</div>${meetingNotes.filter(x=>x.i===slide).map(x=>'<blockquote>'+esc(x.t)+'</blockquote>').join('')}</article></div></div>`
}
function studioMenu(){
 let items=client?['overview','desk','rooms','reviews','decisions','changes','fees','history','handover','meeting']:['projects','overview','desk','reviews','decisions','changes','rooms','fees','history','meeting','handover']
 modal('<h2>Mehta residence</h2><div class="menu">'+items.map(x=>nav(x)).join('')+btn('search',ic('search')+' Search')+profile()+btn('access',ic('person')+' Preview access')+btn('controls',ic('gear')+' Controls & quality')+'</div><small>Habitat · Offline prototype</small>'+btn('restart','Reset preview','link'),'studioMenu')
}
function projectTiles(){
 let out=[...projects,...newRecords].map((a,i)=>{
 if(!a.join(' ').toLowerCase().includes(projectQuery.toLowerCase())||projectType!=='All'&&a[2]!==projectType)return ''
 return btn(i<4?'proj'+i:'draft'+i,(i<4?pic(a[3],a[0]):'<div class="unbuilt">'+ic('home',38)+'</div>')+`<div><small>${esc(a[1])}</small><h2>${esc(a[0])}</h2><p>${esc(a[2])}</p></div>${ic(i<4?'room':'edit',22)}`)
 }).join('')
 return out||'<p>No projects match this search.</p>'
}
function catalogue(){return wrap('Projects',`<div class="catalogTools"><input aria-label="Find a project" value="${esc(projectQuery)}" id="projectSearch" placeholder="Search by name or location"><select aria-label="Project stage" id="stageFilter">${['All','Working drawings','Design development','Concept design','Handover','Draft'].map(x=>'<option '+(x===projectType?'selected':'')+' value="'+x+'">'+(x==='All'?'All stages':x)+'</option>').join('')}</select>${btn('list',ic(list?'grid':'list')+(list?' Gallery':' List'),'minor')}</div><div id="tiles" class="projects ${list?'list':''}">${projectTiles()}</div>`,'Ananya Deshpande · '+(projects.length+newRecords.length)+' residences',btn('newProject',ic('plus')+' New project','primary'))}
function recordAct(a){
 let i=+a.slice(-1),k=a.slice(0,-1)
 if(a==='newProject'||a.startsWith('draft')){
 const n=a==='newProject'?newRecords.length:+a.slice(5)-4
 let row=newRecords[n]||['','']
 modal('<h2>'+(newRecords[n]?'Edit draft':'New project')+'</h2><form id="newP"><label>Project name<input required maxlength="70" value="'+esc(row[0])+'"></label><label>Location<input required maxlength="90" value="'+esc(row[1])+'"></label><p>Session draft only. Creating a project does not generate an architectural model.</p><button type="submit" class="primary">Save draft</button></form>')
 $('#newP').onsubmit=e=>{e.preventDefault();let fields=[...pop.querySelectorAll('input')].map(x=>x.value.trim());if(fields.every(Boolean)){newRecords[n]=[...fields,'Draft',''];projectType='All';projectQuery='';pop.close();draw()}}
 return true}
 if(k==='decisionTab'){decisionTab=['All','Awaiting review','Approved','Changes requested'][i];draw();return true}
 if(k==='feeTab'){feeTab=['All','Due','Paid','Draft'][i];draw();return true}
 if(k==='invoice'){let f=fees[i];modal('<small>'+f[0]+' · '+f[2]+'</small><h2>'+f[1]+'</h2><h3>'+money(f[3])+' · '+f[4]+'</h3><p>'+f[5]+'</p>'+(i===3?btn('r1','View change request','primary'):btn('exportFees',ic('download')+' Download summary','minor')));return true}
 if(k==='meetModel'){proposal=!!i;meetingReturn=true;go('overview',false);focusRoom(i);return true}
 if(a==='backMeeting'){meetingReturn=false;clean=false;current=-1;mode=0;upper=false;engine.fit();go('meeting',false);return true}
 if(a==='meetingNote'){modal('<h2>Meeting notes</h2><p>Visible to both roles in this preview.</p><textarea required maxlength="800" aria-label="Meeting note"></textarea>'+btn('saveMeeting','Add note','primary'));return true}
 if(a==='saveMeeting'){let t=pop.querySelector('textarea').value.trim();if(t)meetingNotes.push({i:slide,t});draw();return true}
 if(a==='exportFees'){exportFile('Mehta-Fees.csv','Reference,Description,Date,Amount (INR),Status\r\n'+fees.map(f=>f.slice(0,5).map(x=>'"'+x+'"').join(',')).join('\r\n'),'text/csv');return true}
 if(a==='exportReport'){exportFile('Mehta-Record.txt',report());return true}
 if(a==='printReport'){let paper=document.createElement('pre');paper.id='printable';paper.textContent=report();document.body.append(paper);window.print();paper.remove();return true}
 if(a==='access'){modal('<h2>Preview access</h2><p>Explore the two roles and direct approval view with sample data. No sign-in or external sharing in this offline file.</p><div class="menu">'+btn('asStudio',ic('home')+' Ananya · Studio')+btn('asMeera',ic('person')+' Meera · Homeowner')+btn('asClient0',ic('sheets')+' Staircase approval')+btn('asClient1',ic('swap')+' Change approval')+'</div>');return true}
 if(a==='asStudio'||a==='asMeera'){client=a==='asMeera';trail=[];go('overview',false);return true}
 if(a==='mark3'){annotation=!annotation;$('#paper').classList.toggle('placing',annotation);$('[data-a=mark3]').classList.toggle('active',annotation);return true}
 if(a==='savePin'){let t=pop.querySelector('textarea').value.trim();if(t){annotations.push({...spotPending,t});annotation=false;draw()}return true}
 if(a.startsWith('annotation')){let entry=annotations[+a.slice(10)];modal('<h2>'+sheets[sel][0]+' · Rev '+sheets[sel][4]+'</h2><p>'+esc(entry.t)+'</p><small>Private markup · '+(photo?'Photograph':'Diagram')+'</small>');return true}
 return false
}
let spotPending
function markup(){
 let paper=$('#paper')
 if(compare)return
 paper.classList.toggle('placing',annotation)
 annotations.forEach((x,j)=>{if(x.photo==photo&&x.s===sel&&x.client==client){
 let b=document.createElement('button');b.className='markpin';b.dataset.a='annotation'+j;b.style.left=x.x+'%';b.style.top=x.y+'%';b.textContent=j+1;b.title=x.t;paper.append(b)}})
 paper.addEventListener('pointerdown',e=>{
 if(!annotation||e.target.closest('button'))return
 e.stopPropagation();let rect=paper.getBoundingClientRect()
 spotPending={x:(e.clientX-rect.left)/rect.width*100,y:(e.clientY-rect.top)/rect.height*100,s:sel,client,photo}
 modal('<h2>Mark '+sheets[sel][0]+'</h2><textarea required maxlength="420" aria-label="Markup text" placeholder="Describe this detail"></textarea>'+btn('savePin','Save private markup','primary'))
 })
}
