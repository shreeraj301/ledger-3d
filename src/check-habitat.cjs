// Run from the repository root with node src/check-habitat.cjs.
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const read = file => fs.readFileSync(path.join(__dirname,file),'utf8')
const html=read('../index.html')
for(const name of ['architecture.js','engine.js','habitat.js','ui.css','records.js','app.js','art.js']){
 assert.ok(html.includes(read(name).trim()),name+' missing from index.html')
}
const THREE=require('./three.min.js')
const run=Function('THREE', 'const textures={};let proposal=false;'+read('architecture.js')+'\nconst H=buildHouse(),L=H.layout;return {'+
"audit:()=>{let w=inhabit(H),bad=[]\nfor(let [i,a] of L.solids.entries())for(let b of L.solids.slice(i+1)){\n let dx=(a.w+b.w)/2-Math.abs(a.x-b.x),dz=(a.d+b.d)/2-Math.abs(a.z-b.z)\n if(dx>.01&&dz>.01&&a.y<b.y+b.h&&b.y<a.y+a.h&&!(a.name==='wall'&&b.name==='wall')&&!((a.variant||a.flag)==='existing'&&b.flag==='proposal'))bad.push([a.name,a.x,a.z,b.name,b.x,b.z])\n}\nlet feet=L.items.map(i=>Math.min(...H.meta.filter(m=>m.userData.flag===i.key&&m.userData.kind!=='shade').map(m=>{m.geometry.computeBoundingBox();return m.geometry.boundingBox.min.y})))\nreturn {bad,feet,triangle:H.meta.reduce((s,m)=>s+m.geometry.index.count/3,0),frames:L.doors.length}},"+
"walktest:()=>{let w=inhabit(H)\nfunction walk(k,n){w.keys.add(k);for(let j=0;j<n;j++)w.step(0);w.keys.clear();for(let j=0;j<34;j++)w.step(0);return {...w.player}}\nlet out=[]\nw.action(0);out.push(walk('w',94),walk('d',86),walk('w',225),walk('s',225))\nreturn out},"+
"reach:()=>{let w=inhabit(H),result=[]\nfor(proposal of [false,true]){\n w.reset();w.place([2.3,0,7.92])\n for(let d of L.doors)d.open=true\n for(let i=0;i<60;i++)w.step(0)\n let seen=new Set,queue=[[23,79,0]]\n for(let i=0;i<queue.length;i++){\n let [x,z,y]=queue[i]\n for(let [dx,dz] of [[0,1],[1,0],[-1,0],[0,-1]]){\n let u=x+dx,v=z+dz,g=w.ground(u/10,y,v/10),k=[u,v,g].join()\n if(seen.has(k)||g<y-.2||w.hit(u/10,g,v/10))continue\n seen.add(k);queue.push([u,v,g])\n }}\n result.push([seen.size,[...poses,[-7,0,-4],[7,0,4],[-4,F,-3],[-6,F,4.5],[0,F,-3],[6.16,F,1],[2.3,F,7.5]].map(([x,y,z])=>queue.some(([a,b,c])=>Math.hypot(a/10-x,b/10-z)<.19&&Math.abs(c-y)<.005))])\n}\nreturn result},"+
"physicsTest:()=>{let w=inhabit(H),a=[]\nfor(let hz of [30,60,120]){\n w.reset();w.place([2.3,0,7.92]);w.keys.add('w')\n for(let i=0;i<hz;i++)w.tick(1/hz,0)\n a.push(w.player.z)\n}\nw.reset();w.place([-2.73,0,4.72]);w.action(0)\nfor(let i=0;i<30;i++)w.step(0)\nlet lift=w.held?.dy\nw.action(0)\nlet fall=[]\nfor(let i=0;i<15;i++){w.step(0);fall.push(L.items[7].dy)}\nw.place([2.3,0,7.92])\nfor(let b of L.doors)b.open=true\nfor(let i=0;i<60;i++)w.step(0)\nreturn [a,lift,fall,L.doors.map(b=>b.v)]},"+
"allTest:()=>{return [H,...[1,2,3].map(buildHouse)].map(h=>{let bad=0,min=Infinity,max=-Infinity;for(let m of h.meta){let g=m.geometry;for(let a of Object.values(g.attributes))if(!a.array.every(Number.isFinite))bad++\nif(!g.index.array.every(v=>v<g.attributes.position.count))bad++\ng.computeBoundingBox();min=Math.min(min,g.boundingBox.min.y);max=Math.max(max,g.boundingBox.max.y)}\nreturn [h.meta.length,h.meta.reduce((s,m)=>s+m.geometry.index.count/3,0),bad,min,max]})},"+'}')(THREE)
const geometry=run.audit(),route=run.walktest(),access=run.reach(),physics=run.physicsTest(),models=run.allTest()
assert.deepEqual(geometry.bad,[])
assert.ok(geometry.feet.length===9&&geometry.feet.every(y=>Math.abs(y)<.0001))
assert.ok(route[0].z<6.3&&route[2].y===3.15&&route[3].y===0)
assert.ok(access.every(([count,ok])=>count>20000&&ok.every(Boolean)))
assert.ok(physics[0].every(z=>z===physics[0][0]&&z>6.4))
assert.equal(physics[1],.19)
assert.ok(physics[2].every((h,i,a)=>h>=0&&(!i||a[i-1]>=h))&&physics[2].at(-1)===0)
assert.ok(physics[3].every(v=>v===1))
assert.ok(models.every(m=>m[2]===0))
console.log({geometry,route,access,physics,models})
