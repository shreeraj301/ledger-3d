function makeTextures(){
 let seed=23,r=()=>((seed=seed*48271%2147483647)/2147483647)
 for(let kind of ['wood','stone','linen','shade']){
 let c=document.createElement('canvas');c.width=c.height=256;let ctx=c.getContext('2d')
 if(kind==='shade'){
 let grad=ctx.createRadialGradient(128,128,0,128,128,128);grad.addColorStop(0,'#ffffffff');grad.addColorStop(.54,'#ffffff99');grad.addColorStop(1,'#ffffff00');ctx.fillStyle=grad;ctx.fillRect(0,0,256,256)
 }else{
 let pixels=ctx.createImageData(256,256)
 for(let j=0;j<256;j++)for(let i=0;i<256;i++){
 let z=j+1.15*Math.sin(i*.049)+.84*Math.sin(i*.0245+j*.05)
 let v=kind==='wood'?222+12*Math.sin(z*1.4)+13*Math.cos(z*.38)+r()*13:kind==='linen'?208+(i%3?9:21)+(j%3?10:0)+r()*17:233+16*r()+4*Math.sin(.07*i+.11*j)-15*Math.pow(Math.max(0,Math.cos(.064*j+.034*i+Math.sin(.083*i)+.23*Math.sin(.14*j))),12)
 pixels.data.set([v,v,v,255],4*(j*256+i))}
 ctx.putImageData(pixels,0,0)}
 let tex=new T.CanvasTexture(c);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=2;textures[kind]=tex
 }}
const engine=(()=>{
 let altarLamp,taskLamp,sim,R,S,house,cam,ortho,pers,base,light,fill,glow,sky,observer,host,canvas,pins=[],oldProject=-1,frame=0,tLast=0,screenW=1,screenH=1,ratio=1,limit=1.55,dirty=true,lightDirty=true,previous='',hot=-1,pending=false,saved=null,performanceLog=[],renderCount=0,lastUpdate=0
 const vec=new V(),ray=new T.Raycaster(),target={az:.53,el:.64,x:0,y:1.03,z:0,w:32.4},now={...target},motion=matchMedia('(prefers-reduced-motion: reduce)'),points=new Map()
 let walkRoom=-1,soft=false,dragRatio=1,deferred=0,spread=0,layoutShift=0,offset=0,shiftGoal=0,lightProgress=1,lightFrom=null,lightGoal=null,lastLight=-1,start,travel,velocity=[0,0],cut=new T.Plane(new V(0,0,-1),0)
 function make(){
  canvas=document.createElement('canvas');canvas.setAttribute('aria-label','Interactive architectural model. Drag to orbit, use the wheel to zoom.');canvas.tabIndex=0
  R=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'high-performance'})?new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:false}):canvasRenderer(canvas)
  const gl=R.getContext(),debug=gl.getExtension('WEBGL_debug_renderer_info')
  soft=!!R.software||!!debug&&/swiftshader|llvmpipe|software raster/i.test(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL))
  R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.shadowMap.autoUpdate=false
  R.setClearColor(0,0);R.outputColorSpace=T.SRGBColorSpace
  makeTextures();S=new T.Scene();ortho=new T.OrthographicCamera(-10,10,7,-7,.02,180);pers=new T.PerspectiveCamera(64,1,.044,120);cam=ortho
  sky=new T.HemisphereLight(0xfffcf3,0xe4c29c,1.29);S.add(sky)
  light=new T.DirectionalLight(0xffefd0,2.1);light.castShadow=true;S.add(light)
  let sc=light.shadow.camera;Object.assign(sc,{left:-15,right:15,top:15,bottom:-15,near:1,far:60});sc.updateProjectionMatrix()
  light.shadow.mapSize.set(2048,2048);light.shadow.bias=-.00025;light.shadow.normalBias=.021;light.shadow.radius=3
  fill=new T.DirectionalLight(0xe8f3ff,.58);fill.position.set(4,8,-5);S.add(fill)
  glow=new T.PointLight(0xffc37b,0,11,1.8);glow.position.set(-2.22,2.57,0);S.add(glow);taskLamp=new T.PointLight(0xffd599,0,6,1.65);taskLamp.position.set(-.95,1.83,-4.4);S.add(taskLamp)
  altarLamp=new T.PointLight(0xffad52,0,6,1.65);altarLamp.position.set(5.47,1.88,-4.92);S.add(altarLamp)
  base=new T.Mesh(new T.PlaneGeometry(160,160),new T.ShadowMaterial({color:0x39432b,opacity:.21}));base.rotation.x=-PI/2;base.position.y=-.74;base.receiveShadow=true;S.add(base)
  observer=new ResizeObserver(resize)
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();if(host?.isConnected)host.classList.add('lost')})
  canvas.addEventListener('webglcontextrestored',()=>{host?.classList.remove('lost');invalidate()})
  bind()
 }
 function load(){
 if(project===oldProject)return
 if(house){S.remove(house.root);house.meta.forEach(m=>m.geometry.dispose());Object.values(house.materials).forEach(m=>m.dispose())}
 house=buildHouse(project);sim=house.layout?inhabit(house):null;if(mode===5&&sim)sim.place([target.x,target.y-1.58,target.z]);S.add(house.root);oldProject=project;lightDirty=true
 }
 function resize(){
 if(!R||!host?.isConnected)return
 let {width:w,height:h}=host.getBoundingClientRect();screenW=Math.max(1,w);screenH=Math.max(1,h)
 let newRatio=Math.min(R.software?1.35:devicePixelRatio||1,[limit,2,1.55,1.12,.8][quality],Math.sqrt(3700000/screenW/screenH))
 if(R.software||Math.abs(newRatio-ratio)>.04||canvas.width!=Math.floor(screenW*newRatio)||canvas.height!=Math.floor(screenH*newRatio)){
 ratio=newRatio;R.setPixelRatio(ratio*dragRatio);R.setSize(screenW,screenH,false)}
 wake()
 }
 function lightSetup(){
 if(lastLight!==-1&&lastLight!==sunTime&&!motion.matches&&!soft){
 lightProgress=0;lightFrom={pos:light.position.clone(),sun:light.color.clone(),sky:sky.color.clone(),power:light.intensity,ambient:sky.intensity,glow:glow.intensity}
 }else lightProgress=1
 let [[x,y,z],lc,power,hc,amb]=[[[-15,13,9],0xffdfa3,2.48,0xfff9f0,1.23],[[-8,17,9],0xffedd2,2.19,0xfffcfa,1.35],[[14,9,6],0xffb160,3.05,0xffe4c2,1.09],[[8,14,-9],0xa5bfff,.67,0x8da1c9,.62]][sunTime]
 const t=clamp((hour-6)/13,0,1)
 if(sunTime!==3){x=-18*Math.cos(t*PI);y=4+15*Math.sin(t*PI);z=6+5*Math.sin(t*PI)}
 S.fog=mode===5?new T.Fog([0xffebc6,0xc9e3e7,0xf1c49d,0x283a52][sunTime],10,36):null
 light.position.set(x,y,z);light.color.set(lc);light.intensity=power*.49;sky.color.set(hc);sky.intensity=amb*.42
 fill.intensity=sunTime==3?.09:.18;glow.intensity=[.15,0,.75,2.8][sunTime]
 if(house.materials.lamp)house.materials.lamp.emissive.set(sunTime==3?0xffac46:0x603410)
 base.material.opacity=sunTime==3?.3:.2
 let res=[soft?1024:2048,3072,2048,1024,512][quality];if(light.shadow.mapSize.x!==res){light.shadow.map?.dispose();light.shadow.map=null;light.shadow.mapSize.set(res,res)}
 lightGoal={pos:light.position.clone(),sun:light.color.clone(),sky:sky.color.clone(),power:light.intensity,ambient:sky.intensity,glow:glow.intensity}
 lastLight=sunTime;lightDirty=false;R.shadowMap.needsUpdate=true
 }
 function sync(){
 let key=[mode,project,upper,showPuja(),section,quality,current,JSON.stringify(finishes),Math.sin(now.az)>.19,Math.sin(now.az)<-.19,Math.cos(now.az)<-.22,now.el>.98,now.el<1.25,Math.cos(now.az)>0].join('|')
 if(previous===key)return
 previous=key
 S.fog=mode===5?new T.Fog([0xffebc6,0xc9e3e7,0xf1c49d,0x283a52][sunTime],10,36):null;cut.constant=section;base.visible=![2,4,6].includes(mode)
 R.clippingPlanes=mode===4?[cut]:[]
 for(let m of house.meta){
 let {level:l,area:a,flag:f,slot,kind}=m.userData
 let on=l===0||l===1&&upper
 if(mode===1||mode===3)on=true
 if(mode===4)on=l<2
 if(mode===2)on=upper?l===1:l===0
 if(mode===5||mode===6)on=l===Number(current>=6);if(sim&&mode===5)on=true
 if(l===0&&upper&&mode===0)on=true
 if(f==='site')on=mode===1||mode===5
 if(f==='horizon')on=mode===5
 if(f==='trim')on=[0,1,3].includes(mode)
 if(f==='proposal')on=on&&showPuja()
 if(sim&&f==='seat8'&&showPuja())on=false
 if(f==='existing')on=on&&!showPuja()
 if(f==='tree'&&mode===2)on=false
 if(f==='facade'&&![1,3,5].includes(mode))on=false
 if(mode===6&&a!==current)on=false
 if(sim&&mode===6&&current===7&&a===6&&l===1&&m.userData.kind==='stone')on=true
 if(!sim&&current>=0&&[0,6].includes(mode)){
 if(f==='divide'&&current!==4)on=false
 if(current===1&&a===0&&f!=='tiles'||[1,3,5].includes(current)&&f==='tree')on=false
 if(current===3&&a===4&&f!=='tiles')on=false
 if(current===5&&(a===0||a===4)&&f!=='tiles')on=false
 }
 if((l===0||sim&&l===1)&&[0,2,3,6].includes(mode)){
 if(f==='front')on=on&&Math.cos(now.az)<-.22&&now.el<.98
 if(f==='back')on=on&&Math.cos(now.az)>=-.22
 if(f==='east')on=on&&Math.sin(now.az)<.19
 if(f==='west')on=on&&Math.sin(now.az)>-.19
 }
 if(mode===5&&l===0&&f==='front')on=true
 if(sim&&mode===2&&['front','back','east','west'].includes(f))on=true
 if(sim&&mode===0&&l===0&&upper&&f==='tree')on=false
 if(sim&&current===1&&(mode===0||mode===6)){
 if(a===0||f==='divide'&&a===1||a===1&&f.startsWith('door')||f==='tree'||a===-1&&f==='east')on=false
 if(a===0&&l===0&&kind==='stone'&&!f&&mode===0)on=true
 }
 if(sim&&mode===6&&current!==1&&a===current&&f==='divide')on=true
 if(sim&&[0,6].includes(mode)&&current>=0){
  if([3,5].includes(current)&&f==='tree')on=false
  if(current===3&&a===4&&kind!=='stone')on=false
  if([6,7].includes(current)&&l===1&&(f==='divide'||f.startsWith('door')))on=false
  if([6,7].includes(current)&&l===0&&a!==0)on=false
  if(current===0&&a===1&&f==='divide')on=false
 }
 m.scale.y=!sim&&f==='divide'&&[0,2].includes(mode)?.39:1;
 if(sim&&mode===0&&l===0&&f==='divide'&&Math.cos(now.az)>0&&now.el<1.25)m.scale.y=.29
 if(sim&&mode===0&&l===0&&a===1&&f.startsWith('door')&&Math.cos(now.az)>0&&now.el<1.25)on=false
 if(sim&&mode===0&&(f==='door0'||f==='door1')&&Math.cos(now.az)>=-.22)on=false
 m.visible=on;m.position.y=l*spread+(sim&&l===1&&f==="divide"&&m.scale.y<1?F*(1-m.scale.y):0)
 if(slot)m.material.color.set(finishes[slot]||'#ffffff')
 }
 R.shadowMap.needsUpdate=true
 }
 function refresh(){
 frame=0
 if(!R||!house||!host?.isConnected||R.getContext().isContextLost())return
 let time=performance.now(),dt=tLast?clamp((time-tLast)/1000,.002,.12):1/60,alpha=motion.matches||soft?1:1-Math.exp(-dt*(points.size?34:11))
 if(tLast&&time-tLast<450)performanceLog.push(time-tLast)
 if(performanceLog.length>100)performanceLog.shift()
 tLast=time
 if(!points.size&&!motion.matches&&mode!==2&&(Math.abs(velocity[0])+Math.abs(velocity[1])>.0003)){
 target.az+=velocity[0]*dt*52;target.el=clamp(target.el+velocity[1]*dt*52,mode===5?-.98:.055,1.55);velocity[0]*=Math.exp(-dt*8);velocity[1]*=Math.exp(-dt*8)}
 let moving=false,cameraChanged=false
 if(sim&&mode===5){
  if(pop.open)sim.stop()
  moving=sim.tick(dt,target.az)
  const p=sim.player;footfalls(p)
  const here=host.parentNode.querySelector('.here')
  walkRoom=walkSpace(p.x,p.y,p.z)
  if(here){
   const name=walkRoom<0?'Entrance':labelNames()[walkRoom]
   if(here.textContent!==name)here.textContent=name
  }
  target.x=now.x=p.x;target.z=now.z=p.z;target.y=now.y=p.eye
  const b=sim.nearest(target.az),button=host.parentNode.querySelector('.interact4')
  if(button){
   let label=b?(b.open?'Close ':'Open ')+(b.label==='Study'&&showPuja()?'puja room':b.label.toLowerCase()):''
   button.hidden=!label
   if(button.textContent!==label)button.textContent=label
  }
  const readout=host.parentNode.querySelector('.level4')
  if(readout){
    let name=p.y>=F-.001?'First floor':p.y<.001?'Ground floor':'Stair · '+Math.round(p.y/rise)+' / 18'
    if(readout.textContent!==name)readout.textContent=name
  }
 }
 if(mode===5&&spread){spread=0;for(let m of house.meta)m.position.y=0}
 let toSpread=mode===3?2.74:0,phase=motion.matches||soft?1:1-Math.exp(-dt*7.8)
 if(Math.abs(toSpread-spread)>.001){
  spread+=phase*(toSpread-spread)
  if(Math.abs(toSpread-spread)<.002)spread=toSpread
  for(let m of house.meta)if(m.userData.level)m.position.y=m.userData.level*spread+(sim&&m.scale.y<1?F*(1-m.scale.y):0)
  if(!soft||spread===toSpread)R.shadowMap.needsUpdate=true
  moving=true
 }
 const toShift=current>=0&&!clean&&!(collapsed&&mode===5)?1:0
 if(Math.abs(toShift-layoutShift)>.0003){layoutShift+=alpha*(toShift-layoutShift);moving=true}else layoutShift=toShift
 for(let k in target){let d=target[k]-now[k];if(Math.abs(d)>(soft?.001:.00015)){moving=true;cameraChanged=true;now[k]+=d*alpha}else now[k]=target[k]}
 if(!quality&&!soft&&moving&&performanceLog.length>14&&time-lastUpdate>1700){
 let mean=performanceLog.slice(-12).reduce((a,b)=>a+b,0)/12
 if(mean>24&&ratio>.8){limit=Math.max(.74,ratio*.82);lastUpdate=time;resize()}
 else if(mean<17.5&&limit<1.4){limit+=.1;lastUpdate=time;resize()}}
 if(lightDirty||lastLight!==sunTime)lightSetup()
 if(lightProgress<1){
 lightProgress=Math.min(1,lightProgress+dt*1.9)
 let v=lightProgress**2*(3-2*lightProgress)
 light.position.lerpVectors(lightFrom.pos,lightGoal.pos,v)
 light.color.lerpColors(lightFrom.sun,lightGoal.sun,v);sky.color.lerpColors(lightFrom.sky,lightGoal.sky,v)
 light.intensity=T.MathUtils.lerp(lightFrom.power,lightGoal.power,v);sky.intensity=T.MathUtils.lerp(lightFrom.ambient,lightGoal.ambient,v);glow.intensity=T.MathUtils.lerp(lightFrom.glow,lightGoal.glow,v)
 R.shadowMap.needsUpdate=true;moving=true
 }
 if(soft&&(points.size||mode===5&&moving||cameraChanged&&!motion.matches&&velocity.some(Boolean))){
  if(dragRatio===1){dragRatio=Math.min(.63,560/screenW/ratio);R.setPixelRatio(ratio*dragRatio)}
  clearTimeout(deferred);deferred=setTimeout(()=>{dragRatio=1;R.setPixelRatio(ratio);R.shadowMap.needsUpdate=true;wake()},270)
 }
 sync()
 if(sim?.flush(spread))R.shadowMap.needsUpdate=true
 let aspect=screenW/screenH,side=(screenW>800||screenH<510)?(screenW>800?360:265)*layoutShift:0
 let w=now.w*(screenW<740&&current<0?.88:1)*Math.max(1,aspect/(mode===3?1.04:1.47),screenW/(screenW-side)),h=w/aspect
 cam=mode===5?pers:ortho
 if(cam===ortho){
  let shift=side/screenW*w*.5,v=screenW<=800&&screenH>510?(.012-.145*layoutShift):0
  Object.assign(cam,{left:-w/2+shift,right:w/2+shift,top:h*(.5+v),bottom:-h*(.5-v)})
  cam.position.set(now.x+32*Math.sin(now.az)*Math.cos(now.el),now.y+32*Math.sin(now.el),now.z+32*Math.cos(now.az)*Math.cos(now.el));cam.lookAt(now.x,now.y,now.z)
 }else{
  let y=now.y;cam.aspect=aspect;cam.fov=clamp(now.w*4.6,42,84);cam.position.set(now.x,y,now.z)
  cam.lookAt(now.x-Math.sin(now.az)*Math.cos(now.el),y-Math.sin(now.el),now.z-Math.cos(now.az)*Math.cos(now.el))
 }
 cam.updateProjectionMatrix();cam.updateMatrixWorld()
 taskLamp.intensity=(mode===5||!upper)?[.32,0,1.65,4.4][sunTime]:0
 altarLamp.intensity=showPuja()&&(mode===5||!upper)?[1.1,.65,1.8,3.32][sunTime]:0
 if(cam===pers){
  cam.clearViewOffset()
  if(side)cam.setViewOffset(screenW,screenH,side/2,0,screenW,screenH)
  else if(screenW<=800)cam.setViewOffset(screenW,screenH,0,layoutShift*.14*screenH,screenW,screenH)
  cam.updateProjectionMatrix()
 }
 const wipe=split&&host.parentNode.querySelector('.wipe')
 if(wipe&&current===1){
  compare=true;sync();R.render(S,cam)
  wipe.width=canvas.width;wipe.height=canvas.height;wipe.getContext('2d').drawImage(canvas,0,0)
  compare=false;sync()
 }
 if(!soft&&!motion.matches&&mode!==2&&!split){
  for(const mesh of house.meta)if(mesh.userData.flag==='tree'&&mesh.userData.kind==='flat')mesh.rotation.z=Math.sin(time*.0015)*.009
 }
 R.render(S,cam);renderCount++
 const dir=document.querySelector('.needle');if(dir)dir.style.transform='rotate('+(-now.az)+'rad)'
 
 pinPositions()
 if(moving&&(!soft||mode===5||lightProgress<1))wake()
 else{tLast=0;velocity=[0,0]}
 }
 function wake(){if(R&&!frame&&host?.isConnected)frame=requestAnimationFrame(refresh)}
 function invalidate(){previous='';lightDirty=true;wake()}
 function mount(el){
 host=el;if(!host)return
 try{if(!R)make();load();host.prepend(canvas);observer.disconnect();observer.observe(host);pins=[...host.querySelectorAll('.pin3')];for(let pin of pins)pin.onpointerdown=canvas.onpointerdown;resize();wake()}
 catch(e){console.error(e);host.classList.add('lost')}
 }
 function pinPositions(){
 let boxes=[],mobile=screenW<=800
 for(let el of pins){
 let i=+el.dataset.id
 let off=!tagged||clean||current>=0||mode===1||mode===4||mode===5||mode===6||(mode!==3&&upper!==(i>=6))
 if(off){el.hidden=true;continue}
 vec.fromArray(anchors[i]);if(project===1&&i===2)vec.set(0,.85,1.12)
 if(i>=6)vec.y+=spread
 if(i===2&&mode===2)vec.y=0
 vec.project(cam)
 let x=(vec.x+1)*screenW/2,y=(1-vec.y)*screenH/2,width=mobile?60:87
 width=mobile?(i===1?80:71):100;let rect=[x-width*.5,y-(mobile?41:58),x+width*.5,y-(mobile?14:24)]
 if(mobile&&i===1)y-=4
 off=rect[0]<7||rect[2]>screenW-8||rect[1]<(mobile?146:82)||rect[3]>screenH-(mobile?146:95)||boxes.some(b=>rect[0]<b[2]&&rect[2]>b[0]&&rect[1]<b[3]&&rect[3]>b[1])
 if(!off&&i>1&&mode===0&&now.el<1.25&&i!==2){
  const l=new V().fromArray(anchors[i]),d=l.clone().sub(cam.position)
  ray.setFromCamera({x:vec.x,y:vec.y},cam)
  const hits=ray.intersectObjects(house.meta.filter(m=>m.visible&&m.userData.area===-1&&m.userData.kind!=='glass'&&m.userData.level===Number(upper)&&m.userData.flag),false)
  if(hits.length&&hits[0].distance+.08<ray.ray.origin.distanceTo(l))off=true
 }
 if(!off){boxes.push(rect);el.style.transform='translate3d('+x.toFixed(1)+'px,'+y.toFixed(1)+'px,0)'}
 el.hidden=off
 }}
 function pickRoom(e){
 const rect=canvas.getBoundingClientRect()
 ray.setFromCamera({x:2*(e.clientX-rect.left)/rect.width-1,y:1-2*(e.clientY-rect.top)/rect.height},cam)
 const hits=ray.intersectObjects(house.meta.filter(m=>m.visible&&m.userData.area>=0&&m.userData.kind!=='shade'),false)
 return hits.find(h=>mode!==4||h.point.z<=section)?.object.userData.area??-1
 }
 function pan(dx,dy){if(mode===5&&sim)return;
 let f=target.w/Math.min(screenW,screenH*1.47),cos=Math.cos(target.az),sin=Math.sin(target.az)
 target.x=clamp(target.x-(cos*dx+sin*dy)*f,-7,7)
 target.z=clamp(target.z+(sin*dx-cos*dy)*f,-5.5,5.5)
 wake()
 }
 function zoomBy(m,x=screenW/2,y=screenH/2){
 let old=target.w;target.w=clamp(old*m,mode===5?9.2:3,mode===5?18:36)
 if(mode!==5&&current<0)pan((x-screenW/2)*(1-old/target.w),(y-screenH/2)*(1-old/target.w))
 wake()
 }
 let pressedPin=null;function bind(){
 canvas.oncontextmenu=e=>e.preventDefault()
 canvas.onwheel=e=>{e.preventDefault();zoomBy(Math.exp(clamp(e.deltaY*(e.deltaMode?16:1)*.0012,-.38,.38)),e.offsetX,e.offsetY)}
 canvas.onpointerdown=e=>{
  pressedPin=e.target.closest('.pin3')?Number(e.target.closest('.pin3').dataset.id):null;canvas.setPointerCapture(e.pointerId);points.set(e.pointerId,[e.clientX,e.clientY]);travel=points.size>1?100:0;velocity=[0,0];start=performance.now();canvas.classList.add('grabbing')
 }
 canvas.onpointermove=e=>{
 let before=points.get(e.pointerId)
 if(!before)return
 let dx=e.clientX-before[0],dy=e.clientY-before[1];travel+=Math.abs(dx)+Math.abs(dy);points.set(e.pointerId,[e.clientX,e.clientY])
 if(points.size>1){
 let b=[...points].find(([k])=>k!==e.pointerId)[1],l=Math.hypot(b[0]-e.clientX,b[1]-e.clientY)
 if(l>8){zoomBy(Math.hypot(b[0]-before[0],b[1]-before[1])/l);pan(dx*.5,dy*.5)}
 }else if(e.buttons===2||e.buttons===4||e.shiftKey||mode===2)pan(dx,dy)
 else{
 let k=mode===5?-.0057:.0062
 velocity=soft?[0,0]:[clamp(-dx*k,-.06,.06),clamp(dy*k,-.05,.05)]
 target.az-=dx*k;target.el=clamp(target.el+dy*k,mode===5?-.98:.06,1.565);wake()
 }}
 canvas.onpointercancel=()=>{points.clear();velocity=[0,0];canvas.classList.remove('grabbing')}
 canvas.onpointerup=e=>{
 points.delete(e.pointerId);if(!points.size)canvas.classList.remove('grabbing')
 if(travel<6&&sim&&mode===5&&!points.size&&e.button===0){
 const rect=canvas.getBoundingClientRect()
 ray.setFromCamera({x:2*(e.clientX-rect.left)/rect.width-1,y:1-2*(e.clientY-rect.top)/rect.height},cam)
 const hit=ray.intersectObjects(house.meta.filter(m=>m.visible&&m.userData.kind!=='shade'),false)[0]
 if(hit&&hit.distance<2.25&&/^door/.test(hit.object.userData.flag))sim.action(target.az,hit?.object.userData.flag)
 wake()
 }
 if(travel<6&&e.button===0&&!points.size&&mode!==5){let id=pressedPin??pickRoom(e);pressedPin=null;if(id>=0&&!clean&&id!==current){focusRoom(id);return}}
 if(performance.now()-start>290)velocity=[0,0];wake()
 }
 canvas.ondblclick=e=>{if(clean)return;if(mode===5)return;let i=pickRoom(e);if(i>=0)focusRoom(i,true)}
 }
 function homePose(){return {az:.53,el:.64,x:0,y:1.03,z:0,w:32.4}}
 function set(to,instant=false){
 velocity=[0,0]
 if('az'in to){to.az=now.az+Math.atan2(Math.sin(to.az-now.az),Math.cos(to.az-now.az))}
 Object.assign(target,to);if(instant||motion.matches)Object.assign(now,target);wake()
 }
 function fit(m=0,instant=false){
 let to=homePose()
 if(sim&&m!==5){sim.stop();sim.reset()}
 if(!project&&m===5){
 let q=entryWalk?[2.3,0,10.32,0]:poses[current<0?4:current]
 entryWalk=false;sim?.reset();sim?.place(q)
 set({x:q[0],y:q[1]+1.58,z:q[2],az:q[3],el:.095,w:current===1?17.8:15.2},true)
 return
 }
 if(m===0&&upper)to.y=2.48; if(m===1)Object.assign(to,{el:.43,y:project===1?1.4:2.51,w:22.9})
 if(m===2)Object.assign(to,{el:PI/2-.00001,az:0,w:screenW<800?18.7:24.8})
 if(m===3)Object.assign(to,{el:.36,y:5.22,w:25.5})
 if(m===4)Object.assign(to,{el:.22,az:.21,y:2.25,w:22.5})
 if(m===5){
 let a=[[2.82,1.5,4,.03],[3.78,1.54,-1.48,-.09],[1.69,1.57,2.73,.58],[-2.46,1.58,-1.52,.78],[-2.05,1.51,3.84,.68],[1.71,1.54,-1.67,.92],[-2.34,4.72,3.32,.62],[2.42,4.69,-2.05,-.95]][current<0?4:current]
 Object.assign(to,{x:a[0],y:a[1],z:a[2],az:a[3],el:.17,w:16.4});instant=true
 }else if(current>=0){
 let i=current,[x,y,z]=anchors[i];Object.assign(to,{x,y:i===2?1.17:y,z,az:[.87,.21,.61,.4,.57,.06,.32,.21][i],el:.59,w:i===0?9.25:i===1?7.32:7.98})
 }
 if(current>=0&&m!==5){
  to.el=[.66,.61,.73,.69,.68,.68,.7,.73][current]
  if(current===3)to.az=.13
  if(current===5)to.az=-.16
  if(current===6)to.z=1.38
 }
 if(!project){if(m===2)to.w=innerWidth<800?24:29;else if(m===3)to.w=34;else if(m===1||m===4)to.w=33;else if(current>=0)to.w=[10.2,7.65,10.8,8.7,10.6,8.2,9.65,8.8][current]}
 set(to,instant)
 }
 function move(k){if(sim&&mode===5){sim.pulse(k);wake();return}
 let d=.31,s=Math.sin(target.az),c=Math.cos(target.az),f=(k=='w')-(k=='s'),r=(k=='d')-(k=='a')
 if(mode===5){
 let barrier=(x,z)=>now.y<3?(x<-1.93&&Math.abs(z+1.17)<.22||Math.abs(x-2.08)<.21&&z<-1.31||x>3.63&&Math.abs(z+1.36)<.21||project!==1&&Math.hypot(x,z)<.29):(x<-2&&Math.abs(z+1.17)<.23||Math.abs(x-2.06)<.235&&z<-1.81||Math.abs(x)<1.96&&z>-1.86&&z<2.83)
 let xx=clamp(target.x+d*(-s*f+c*r),-5.59,5.59),zz=clamp(target.z+d*(-c*f-s*r),-4.11,4.11)
 if(!barrier(xx,target.z))target.x=xx
 if(!barrier(target.x,zz))target.z=zz
 wake()}
 else pan(-r*24,f*24)
 }
 function orbit(x,y){if(mode===2){pan(x*80,y*80);return}set({az:target.az+x,el:clamp(target.el+y,mode===5?-.98:.055,1.55)})}
 function remember(){saved={...target}}
 function restore(){if(sim){sim.reset();sim.stop()}if(saved){set(saved);saved=null}else fit(mode)}
 function pose(){return {...target}}
 function bookmark(){return saved?{...saved}:null}
 function setBookmark(v){saved=v}
 function stop(){points.clear();velocity=[0,0];sim?.stop()}
 function stats(){return {frames:renderCount,ratio,dragRatio,soft,triangles:R?.info.render.triangles,draws:R?.info.render.calls,memory:R?.info.memory,position:{...now},renderer:!!R}}
 function press(k,down){
 if(!sim||mode!==5)return
 if(down){sim.keys.add(k);sim.pulse(k)}else sim.keys.delete(k)
 wake()
 }
 window.addEventListener('keyup',e=>press(e.key.toLowerCase(),false))
 window.addEventListener('blur',()=>{sim?.stop();wake()})
 function interact(reset=false){if(!sim)return;if(reset){sim.reset();sim.place([2.3,0,10.32]);set({az:0,el:.095},true)}else sim.action(target.az);wake()}
 function reload(){if(house){S.remove(house.root);house.meta.forEach(m=>m.geometry.dispose());Object.values(house.materials).forEach(m=>m.dispose());house=null;sim=null}oldProject=-1;previous='';saved=null;roomLight=false}
 function relocate(){if(mode===5&&sim)sim.place([target.x,target.y-1.58,target.z])}
 return {walkRoom:()=>walkRoom,reload,relocate,pose,bookmark,setBookmark,stop,layout:()=>house?.layout,press,interact,mount,invalidate,wake,resize,fit,set,pan,zoomBy,move,orbit,remember,restore,stats}
})()

