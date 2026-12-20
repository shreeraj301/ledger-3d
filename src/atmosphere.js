let soundOn=false,audioCtx,bus,lastFoot
function toggleSound(){
 if(!audioCtx){
  audioCtx=new AudioContext();bus=audioCtx.createGain();bus.gain.value=0;bus.connect(audioCtx.destination)
  const hz=audioCtx.sampleRate,buf=audioCtx.createBuffer(1,hz*11,hz),data=buf.getChannelData(0)
  let x=0
  for(let i=0;i<data.length;i++){x=x*.981+.019*(Math.random()*2-1);data[i]=x*(.62+.32*Math.sin(6*Math.PI*i/data.length))}
  let air=audioCtx.createBufferSource();air.buffer=buf;air.loop=true;air.connect(bus);air.start()
  const chirp=()=>{if(soundOn&&!document.hidden&&route==='house'){cue(2150+Math.random()*800,.095,.018);setTimeout(()=>cue(2850,.13,.014),145)}setTimeout(chirp,3700+Math.random()*9300)}
  setTimeout(chirp,970)
 }
 soundOn=!soundOn;audioCtx.resume();bus.gain.setTargetAtTime(soundOn?.42:0,audioCtx.currentTime,.2)
 alertUser(soundOn?'Garden sounds on':'Muted')
}
function cue(hz,length=.21,gain=.13){
 if(!soundOn)return
 let osc=audioCtx.createOscillator(),vol=audioCtx.createGain(),t=audioCtx.currentTime
 osc.frequency.value=hz;osc.frequency.exponentialRampToValueAtTime(hz*(hz>2000?1.23:.74),t+length)
 vol.gain.value=.0001;vol.gain.exponentialRampToValueAtTime(gain,t+.012);vol.gain.exponentialRampToValueAtTime(.0001,t+length)
 osc.connect(vol);vol.connect(bus);osc.start(t);osc.stop(t+length)
}
function footfalls(p){
 if(!soundOn)return
 if(!lastFoot||Math.hypot(p.x-lastFoot.x,p.z-lastFoot.z)>.74){
  if(lastFoot)cue(88+Math.random()*36,.12,.29)
  lastFoot={x:p.x,z:p.z}
 }
}
function lightDial(){return `<label>Time of day · <output>${hour}:00</output><input id="hour" type="range" min="6" max="21" value="${hour}"></label><small>Illustrative light, independent of site orientation.</small>`}
function bindDial(){
 $('#hour').oninput=e=>{
  hour=+e.target.value;sunTime=hour<10?0:hour<16?1:hour<19?2:3
  pop.querySelector('output').textContent=hour+':00'
  pop.querySelectorAll('.menu button').forEach((el,i)=>{el.classList.toggle('chosen',i===sunTime);el.setAttribute('aria-pressed',String(i===sunTime))})
  draw();engine.invalidate()
 }
}
function wireAtmosphere(){
 const slider=$('.splitter input')
 if(slider){
  slider.value=innerWidth>800?Math.round((innerWidth-360)*50/innerWidth):50
  const slide=()=>$('.stage').style.setProperty('--compare',slider.value+'%')
  slider.oninput=slide;slide()
 }
 const h=$('.handle')
 if(h){let y;h.onpointerdown=e=>{y=e.clientY;h.setPointerCapture(e.pointerId)}
 h.onpointerup=e=>{if(Math.abs(e.clientY-y)>19){collapsed=e.clientY>y;draw()}}}
}
