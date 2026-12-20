const window={addEventListener(){}}
const images={}
const THREE=require('./three.min.js'),assert=require('node:assert/strict')
const matchMedia=()=>({matches:true}),document={querySelector:()=>({})},localStorage=new class extends Map{getItem(k){return this.get(k)||null}setItem(k,v){this.set(k,v)}}
const source=require('fs').readFileSync(require('path').join(__dirname, '../index.html'),'utf8').split('</script><script>')[1].split('const rep=')[1].split("pop.addEventListener('submit'")[0]
eval('const rep='+source+`
client=true
let n=0
for(let i of [0,1]){
 for(let kind of ['ask','change','approve']){
  reviews=start();store(key,reviews);current=1;compare=true
  assert.equal(commit(i,kind,'','text','[]'),false)
  assert.equal(commit(i,kind,'A','text','[]'),true)
  assert.equal(commit(i,kind,'A','text','[]'),false)
  reviews=loadReviews()
  assert.equal(reviews[i].log.length,1);assert.equal(reviews[1-i].log.length,0)
  assert.equal(pending(),kind==='ask'?2:1)
  assert.equal(approved(1),i===1&&kind==='approve')
  assert.equal(sheetState(1),'Approved');assert.equal(sheetState(6),'Draft')
  assert.equal(variation().status,i===0||kind==='ask'?'draft':kind==='change'?'withdrawn':'due')
  assert.equal(timeline().length,10); assert.ok(record().includes('A'))
  if(kind==='ask'){
   assert.equal(commit(i,kind,'A','text',JSON.stringify(reviews[i].log)),false)
   assert.ok(commit(i,'approve','A','',JSON.stringify(reviews[i].log)))
  }
  if(i===1&&kind==='change')assert.equal(showPuja(),false)
  n++
 }
}
client=false;reviews=start();assert.equal(commit(0,'approve','A','','[]'),false)
const house=buildHouse()
console.log(n,'response cases passed. Meshes:',house.meta.length,'Triangles:',house.meta.reduce((s,m)=>s+m.geometry.index.count/3,0))
for(let m of house.meta)assert.ok(m.geometry.attributes.position.array.every(Number.isFinite))
for(let j=0;j<8;j++){sel=j;assert.ok(!drawingDesk().includes('undefined'))}
for(let i=0;i<8;i++){current=i;assert.ok(!overview().includes('undefined'))}
console.log('Sheet and room templates valid')
`)
