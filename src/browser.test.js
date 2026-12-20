// QA-only browser runner. Append after the application code in a separate test build.
async function acceptance(){
 const log=document.createElement('pre')
 log.style.cssText='position:fixed;bottom:0;left:0;max-width:100%;background:white;z-index:500;font:14px monospace;white-space:pre-wrap'
 document.body.append(log)
 const step=t=>log.textContent+=t+'\n'
 const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
 const test=(b,t)=>{if(!b)throw Error(t);step('PASS  '+t)}
 const formSubmit=async(fields={})=>{
  const f=pop.querySelector('form')
  for(let [key,v] of Object.entries(fields)){
   let e=f.elements[key]
   if(v instanceof File){let dt=new DataTransfer;dt.items.add(v);e.files=dt.files}
   else if(typeof v==='boolean')e.checked=v
   else e.value=v
  }
  if(!f.checkValidity())throw Error('Invalid '+f.dataset.kind)
  f.requestSubmit()
  for(let i=0;writing&&i<500;i++)await wait(30)
  if(pop.querySelector('.error'))throw Error(pop.querySelector('.error').textContent)
  if(pop.open&&pop.querySelector('form')===f)throw Error('No submission '+f.dataset.kind)
 }
 try{
 await act('reviews');await act('r1');await act('asClient1');await act('ask1')
 await formSubmit({signer:'Owner',note:'Time?'})
 test(pending()===2&&decision(1)==='ask','question pending')
 dismiss();await act('role');await act('r1');await act('answer1')
 await formSubmit({note:'Three weeks'})
 await act('asClient1');await act('approve1');await formSubmit({signer:'Owner',agree:true})
 test(impact()===185000&&outstanding().length===2&&stateOf(docs[1].versions[0])==='Approved','approval and drawing reference')
 dismiss();await act('role');await act('drawings');await act('select1');await act('versions');await act('pair1')
 test(document.querySelectorAll('.surface').length===2,'prior version compare')
 await act('single');await act('revision')
 const sample=await makePDF('A-101',reportLines(1))
 await formSubmit({confirmIssue:true,label:'C',note:'Puja update',attachment:new File([sample],'test.pdf',{type:'application/pdf'})})
 await wait(1000)
 test(!!$('.surface canvas'),'local PDF rendered')
 await act('pin');$('.surface').click();await formSubmit({signer:'Architect',note:'Check transition'})
 test(selected().marks.length===1,'anchor on drawing')
 await act('composeSheet');await formSubmit()
 test(reviews.at(-1).marks.length===1,'composer snapshots pins')
 await act('asClient2');await act('approve2');await formSubmit({signer:'Owner',agree:true})
 test(outstanding().length===1&&approvedIssues().length===1,'revised approval and evidence')
 dismiss();await act('role');await act('record');await act('takeNote')
 await formSubmit({title:'Meeting',note:'Recorded agreement.'})
 test(P.notes.length===1&&$('.timeline').innerText.includes('Recorded agreement'),'timeline entry')
 let output;const originalDownload=download;download=b=>output=b
 await bundle()
 test(output.type==='application/zip'&&output.size>sample.size,'ZIP built')
 await backup();const copies=await restore(output)
 test(copies[0].id!==P.id&&copies[0].docs[1].versions[0].asset.id!==docs[1].versions[0].asset.id,'backup restores isolated copies')
 download=originalDownload
 await act('projects');await act('newProject');await formSubmit({projectName:'New workspace',place:'Mumbai',actor:'Studio',model:'paper'})
 test(P.model==='paper'&&!reviews.length&&!docs.length,'new project isolated')
 await act('projects');await act('switch0');test(reviews.length===3,'switch back')
 await act('pick2');await act('finish1');await act('composeRoom')
 await formSubmit({note:'Sandstone'});await act('asClient3');await act('approve3');await formSubmit({signer:'Owner',agree:true})
 test(agreed(2)===1&&read(key).projects[0].reviews.length===4,'approved finish persists')
 dismiss();go('record');step('DONE')
 }catch(e){dismiss();step('FAIL  '+e.message+'\n'+e.stack.slice(0,450))}
}
acceptance()
