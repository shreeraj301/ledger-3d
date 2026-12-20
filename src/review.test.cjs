const window={addEventListener(){}},images={},THREE=require('./three.min.js'),assert=require('node:assert/strict')
const fs=require('fs'),source=fs.readFileSync(require('path').join(__dirname,'../index.html'),'utf8').split('</script><script>')[1].split("pop.addEventListener('submit'")[0]
let queue=[],ctx={createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData(img){ctx.img=img},createRadialGradient(){return {addColorStop(){}}},fillRect(){}}
const canvas={getContext:(n)=>n==='2d'?ctx:null,addEventListener(){},setAttribute(){}}
const ResizeObserver=class {disconnect(){}observe(){}},requestAnimationFrame=fn=>queue.push(fn),matchMedia=()=>({matches:true}),devicePixelRatio=1,innerWidth=1024,document={querySelector:(n)=>n==='dialog'?{}:null,createElement:()=>canvas},localStorage=new class extends Map{getItem(k){return this.get(k)||null}setItem(k,v){this.set(k,v)}}
const host={isConnected:true,prepend(){},querySelectorAll(){return []},classList:{add(){throw Error('init failed')}},getBoundingClientRect:()=>({width:1024,height:768}),parentNode:{querySelector:()=>null}}
const run=new Function('requireForZip','window','THREE','assert','ResizeObserver','requestAnimationFrame','matchMedia','devicePixelRatio','innerWidth','document','localStorage','host','ctx','queue',source+`
engine.mount(host)
for(let id of [0,1,2,3,4,5,6,0]){
 mode=id;current=mode>4?1:-1
 engine.fit(mode)
 let t=performance.now()
 const frame=queue.shift()
 frame()
 let ms=Math.round(performance.now()-t)
 let n=new Uint32Array(ctx.img.data.buffer).reduce((k,v)=>k+(v!==0),0)
 console.log(modes[id],ms+'ms',Math.round(n/ctx.img.data.length*400)+'% filled')
 assert(n>2500)
 if(current===1){
  let prev=engine.pose()
  compare=!showPuja()
  engine.invalidate();queue.shift()()
  assert.deepStrictEqual(engine.pose(),prev)
  console.log('Same camera for both layouts')
 }
}
// Guard both data integrity and presentation boundaries.
assert.deepEqual(Object.keys(placenames),['house','drawings','reviews','record'])
assert.equal(docs.length,8);assert.equal(pending(),2)
const initialSnapshot=structuredClone(workspace)
const restart=()=>{workspace=structuredClone(initialSnapshot);bindProject();store(key,workspace);current=-1;compare=null;client=false}
const reload=()=>{workspace=valid(read(key));bindProject()}
const response=(i,kind,msg='')=>{client=['ask','change','approve'].includes(kind);update(()=>respond(i,kind,'Tester',msg));reload()}
assert.throws(()=>respond(1,'approve','Test',''))
response(1,'ask','What changes?')
assert.equal(pending(),2);assert.equal(impact(),0)
assert.throws(()=>response(1,'ask','What changes?'));assert.throws(()=>response(1,'approve'))
response(1,'answer','Only the study.');response(1,'change','Keep the desk')
assert(!showPuja());assert.equal(impact(),0);assert.equal(pending(),1)
assert.throws(()=>response(1,'approve'))
client=false
const proposal={...reviews[1],parent:reviews[1].id,title:'Revised puja room'}
update(()=>submitProposal(proposal))
assert.throws(()=>update(()=>submitProposal(proposal)))
response(2,'approve')
assert.equal(impact(),185000);assert(showPuja())
assert.deepEqual(outstanding(),['A-101','ID-05'])
assert.equal(stateOf(docs[1].versions[0]),'Approved')
assert.equal(stateOf(docs[6].versions[0]),'Draft')
assert.equal(pending(),1)
const original=JSON.stringify(last(2).receipt)
assert.throws(()=>response(2,'approve'))
const before=workspace.seq
response(0,'approve')
assert.throws(()=>update(()=>{},before))
const foreign=structuredClone(workspace);foreign.seq++
store(key,foreign);assert.throws(()=>update(()=>{}));reload()
assert.equal(pending(),0);assert.equal(stateOf(docs[0].versions[0]),'Approved')
client=false
const upload=label=>update(()=>uploadSheet(1,{label,note:'Update'},{name:'test.pdf',id:uid(),pages:1,type:'application/pdf'}))
upload('C');assert.throws(()=>upload('C'))
const propose=()=>update(()=>submitProposal({title:'Updated plan',kind:'drawing',detail:'Updated issue',refs:[docs[1].versions[0].id],fee:0,time:'None',room:4}))
propose();assert.throws(propose);upload('D')
assert.equal(decision(3),'withdraw')
assert.throws(()=>response(3,'approve'));client=false
assert.equal(approvedIssues().length,0);assert.equal(outstanding().length,2)
propose();response(4,'approve')
assert.equal(outstanding().length,1);assert.equal(approvedIssues().length,1)
assert.equal(docs[1].versions[2].state,'past');assert.equal(JSON.stringify(last(2).receipt),original)
assert.equal(approvedDocs().filter(v=>documentOf(v.id).code==='A-101').length,1)
restart()
store(oldKey,[{id:reviews[1].id,log:[{kind:'approve',name:'Legacy',note:'Agreed',time:7}]}])
assert.equal(seed().reviews[1].log[0].name,'Legacy')
store(oldKey,[])
for(let i=0;i<15;i++)update(()=>submitProposal({kind:'scope',title:'Test '+i,room:4,refs:[],time:'No change',fee:0,detail:'Test'}))
assert.equal(roomReview(4),16);assert(reviewList().includes('data-a="r16"'))
assert.equal(reviewRows().includes('undefined'),false)
restart()
let h=buildHouse(),physics=inhabit(h)
const all=h.layout
assert.equal(all.floors.filter(f=>f.step!=null).length,18)
for(let i=0;i<poses.length;i++){
 const [x,y,z]=poses[i]
 assert.equal(physics.ground(x,y,z),y,names[i]+' floor')
 const blocked=physics.hit(x,y,z)
 assert(!blocked,'Clear arrival for '+names[i])
}
assert.equal(physics.ground(0,F,0),-Infinity)
assert.equal(physics.ground(sx,F,2.2)<F,true)
physics.place(poses[0]);physics.keys.add('w')
for(let i=0;i<225;i++)physics.step(0)
assert(Math.abs(physics.player.y-F)<.001,'stairs ascent')
physics.stop();physics.keys.add('s')
for(let i=0;i<225;i++)physics.step(0)
assert.equal(physics.player.y,0,'stairs descent')
physics.place([2.3,0,7.87]);assert.equal(physics.nearest(0).label,'Front door')
physics.keys.add('w');for(let i=0;i<65;i++)physics.step(0)
assert(physics.player.z>6.4)
physics.place([2.3,0,7.87]);physics.action(0)
for(let i=0;i<40;i++)physics.step(0)
physics.keys.add('w');for(let i=0;i<85;i++)physics.step(0)
assert(physics.player.z<6.4)
console.log('Scope, receipts, stale writes, resubmission, isolation, stair and door tests passed')
const timings=[]
mode=0;current=-1;engine.fit(0,true);engine.invalidate()
for(let i=0;i<10;i++){
 engine.orbit(.06,0)
 let t=performance.now();queue.shift()();timings.push(performance.now()-t)
}
console.log('Software orbit ms',timings.map(Math.round).join(', '),'idle queued',queue.length)
assert.equal(queue.length,0)
// Validate drawing-only projects, access filtering, rollback and object disposal.
const originalId=P.id
const spare={...fresh(),name:'Private project',model:'paper'}
update(()=>workspace.projects.push(spare))
bindProject(spare.id);resetPreviews()
assert.equal(pending(),0);assert.equal(impact(),0)
assert.equal(P.docs.length,0)
client=false
update(()=>uploadSheet(-1,{label:'A',title:'Test',code:'DR-01',note:'New sheet'},{name:'drawing.pdf',id:uid(),type:'application/pdf',pages:1}))
client=true;assert(!visible(docs[0].versions[0]))
client=false
update(()=>submitProposal({kind:'choice',refs:[],title:'Pick one',detail:'Finish',options:['A','B'],room:-1,fee:200,time:'None'}))
client=true
assert.throws(()=>update(()=>respond(0,'approve','Homeowner','','C')))
update(()=>respond(0,'approve','Homeowner','','A'))
assert.equal(last(0).receipt.selection,'A')
assert.equal(impact(),200)
bindProject(originalId);assert.equal(impact(),0);assert.equal(docs.length,8)
const beforeQuota=workspace.seq,writeOK=localStorage.setItem
localStorage.setItem=()=>{throw Error('Quota')}
assert.throws(()=>update(()=>{P.name='should roll back'}))
assert.equal(P.name,'Mehta residence');assert.equal(workspace.seq,beforeQuota)
localStorage.setItem=writeOK
let disposed=0
const dispose=T.BufferGeometry.prototype.dispose
T.BufferGeometry.prototype.dispose=function(){disposed++;return dispose.apply(this,arguments)}
for(let i=0;i<3;i++){engine.reload();engine.mount(host);queue.shift()()}
T.BufferGeometry.prototype.dispose=dispose
assert(disposed>=3*h.meta.length)
console.log('Reloaded model three times and observed',disposed,'geometry disposals')
console.log('Triangles',h.meta.reduce((s,m)=>s+m.geometry.index.count/3,0),'batches',h.meta.length)
zipFiles([['Sheets/नमस्ते.pdf',new Blob(['hello'])],['Check.txt',new Blob(['ok'])]]).then(async zip=>{const path=process.env.QA_ZIP;if(path)requireForZip('fs').writeFileSync(path,Buffer.from(await zip.arrayBuffer()))})


`)
run(require,window,THREE,assert,ResizeObserver,requestAnimationFrame,matchMedia,devicePixelRatio,innerWidth,document,localStorage,host,ctx,queue)
