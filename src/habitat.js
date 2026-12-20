Object.assign(paths,{eye:'M2 12Q12-3 22 12 12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',moon:'M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z',down:'m6 9 6 6 6-6',help:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM9 9a3 3 0 1 1 5 2q-2 1-2 3m0 3v.1',cut:'M4 4h16v16H4Zm-2 8h20M5 17l5-5m0 8 8-8m-2 8 4-4',file:'M5 2h9l5 5v15H5Zm9 0v6h5M8 12h8M8 16h6',download:'M12 3v13m-5-5 5 5 5-5M3 17v4h18v-4',coin:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM8 7h8M8 10h8m-6-3c5 0 5 6 0 6H9l5 5',compass:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM16 7l-2.5 6.5L8 17l2.5-7Z',gear:'M4 6h6m5 0h5M4 18h3m5 0h8M10 6a2.5 2.5 0 1 1 5 0 2.5 2.5 0 0 1-5 0M7 18a2.5 2.5 0 1 1 5 0 2.5 2.5 0 1 1-5 0'})

const modeIcons=['room','home','map','sheets','cut','eye','compass','fit'],modeNotes=['Orbit the open house','View the complete building','Look straight down','Separate both floors and roof','Move a vertical cut through the model','Walk through a room','Isolate a room','Hide the interface']
const samples=[['step','Teak','Walnut','Smoked oak'],['','Study','Puja room'],['paving','Kota','Sandstone','Charcoal'],['tap','Brass','Copper','Bronze'],['fabric','Linen','Sage','Terracotta']]
const swatches=[['#bc7944','#714327','#5e5546'],[],['#c3bda3','#c0966d','#555754'],['#cb9645','#b66436','#69533d'],['#eadcc3','#788e72','#ba7755']]
const colors=[['#ffffff','#89685a','#7684a2'],[],['#ffffff','#f3be9c','#656776'],['#ffffff','#cd764f','#716b79'],['#ffffff','#829b89','#d28568']]
let priorUpper=false,materialChoice=[0,0,0,0,0],lastMode=0,showOptions='',activeMenu='',presentation=false,meetingReturn=false
const mehta=()=>project===0
function topBar(){
 let core=mehta()?['overview','desk','rooms','reviews']:['overview','projects']
 return `<header>${brand()}<nav>${core.map((x,i)=>nav(x,mehta()?['House','Drawings','Materials','Reviews'][i]:i?'Projects':'House')).join('')}</nav><div class="right">${mehta()?icon('search','search','Search Ledger'):''}${icon('theme',night?'sun':'moon','Switch to '+(night?'light':'dark')+' interface')}${mehta()?btn('role',ic('person')+'<span>'+(client?'Studio view':'Homeowner')+'</span>','role',client?'Return to studio':'Switch to homeowner'):''}${menu()}</div></header>`
}
function overview(){
 let n=count(),name=projects[project],tools=btn('viewlist',ic(modeIcons[mode])+modes[mode]+ic('down',14),'viewselect')+btn('sky',ic(sunTime==3?'moon':'sun')+'<span>'+skies[sunTime]+'</span>'+ic('down',14),'skyselect','Lighting · '+skies[sunTime])+icon('tagged','pin',tagged?'Hide labels':'Show labels',tagged?'selected':'')+icon('clean','fit','Presentation')
 let roomList=labelNames()
 return `<div class="stage ${clean?'clean':''} ${current>=0?'focused':''}" data-mode="${mode}" data-light="${sunTime}">
 <div id="world"><div class="loading3">Preparing the model…</div><div class="fallback">${pic(name[3],name[0])}<strong>3D unavailable in this browser</strong><p>Open this file in Chrome or Edge with graphics acceleration enabled. All project records remain accessible.</p>${btn('roomlist','Browse rooms','primary')}</div>
 ${roomList.map((x,i)=>`<button hidden data-id="${i}" data-a="pick${i}" class="pin3 ${!project&&i<2&&status[i]=='Awaiting review'?'needs':''}"><span>${x}</span><b></b></button>`).join('')}</div>
 <div class="identity">${btn(client?'decisions':'projects',ic(client?'book':'grid',15)+(client?'Your home':'All projects')+ic('next',13))}<h1>${name[0]}</h1><p>${ic('pin',15)} ${name[1]}</p><div class="floorline">${btn('roomlist',ic('list',16)+' Spaces '+ic('down',13))}${project===1||![0,2].includes(mode)?'':btn('floor',ic('sheets',16)+(upper?'First floor':'Ground floor')+ic('swap',14))}</div></div>
 <div class="camRail">${icon('restore3','compass','Reset camera · Home')}${icon('in3','plus','Zoom in')}${icon('out3','minus','Zoom out')}${icon('orbit3','turn','Orbit 45 degrees')}${icon('controls','help','Controls and quality')}</div>
 <div class="bottom3"><div class="viewbar">${tools}</div>${mehta()?btn('reviews',`<b>${n||ic('check')}</b><span>${n?'Awaiting review':'Reviews complete'}<small>${n?['Staircase','Puja room'].filter((x,i)=>status[i]=='Awaiting review').join(' & '):'View decisions'}</small></span>${ic('next',17)}`,'pending3'):btn('projects',ic('folder')+' Projects','pending3')}</div>
 <div class="caption3">Illustrative model · ${name[2]}</div>
 ${mode===4?'<label class="slider3">Section <input type="range" min="-5" max="5" step="0.05" value="'+section+'" aria-label="Section position"></label>':''}
 ${mode===5?'<div class="walk">'+['w','a','s','d'].map((k,i)=>btn('walk'+k,ic(['prev','prev','next','next'][i]),'w'+k,['Walk forward','Step left','Walk back','Step right'][i])).join('')+'</div>':''}
 ${current>=0?inspector3(current):''}
 ${clean?btn('clean',ic('close')+' Exit presentation','leave3'):''}
 </div>`
}
function inspector3(i){
 let x=labelNames()[i],s=spaces[i],a=mehta()&&i<2
 let detail=['Open timber treads, 280 mm deep, with a continuous teak handrail.','The study opens off the courtyard. Compare the proposed puja room in place.','The courtyard keeps the mango tree at the heart of the house.','A long island, stone splashback and brass tap.','Upholstered seating faces the courtyard.','The dining table sits between the kitchen and the study.','An upper landing looks into the tree canopy.','A stone counter and a freestanding bath.'][i]
 if(project)detail='Explore this illustrative space in '+projects[project][0]+'.'
 let settings=mehta()&&i==1?`<div class="opt3">${btn('original','Study',proposal?'':'selected')}${btn('proposed','Puja room',proposal?'selected':'')}</div>${proposal?'<p>Proposed · +₹1,85,000<br>About three additional weeks.</p>':''}`:i<5&&i!==1&&mehta()?`<div class="fin3"><h4>Preview · ${samples[i][materialChoice[i]+1]}</h4>${swatches[i].map((c,j)=>btn('finish'+j,'<b style="background:'+c+'"></b>',materialChoice[i]==j?'chosen':'',samples[i][j+1])).join('')}</div>`:''
 return `<aside class="panel3">${meetingReturn?btn("backMeeting","Back to meeting","link"):""}${icon('unpick','close','Return to house','exit')}<small>${i>=6?'First':'Ground'} floor · ${modes[mode]}</small><h2>${x}</h2>${a?tag(i):''}<p>${detail}</p>${settings}<div class="views3">${btn('mode5',ic('eye',16)+' Inside',mode==5?'selected':'')}${btn('mode6',ic('compass',16)+' Isolate',mode==6?'selected':'')}${btn('mode0',ic('home',16)+' House')}</div>
 ${mehta()?btn('sheet'+(s?s[3]:i==5?1:2),ic('sheets',16)+' '+sheets[s?s[3]:i==5?1:2][0]+' · View drawing '+ic('diag',14),'link'):''}
 ${a?btn('r'+i,'Review '+(i?'change':'drawing')+' '+ic('arrow'),'primary'):''}</aside>`
}
function bindHouse(){
 engine.mount($('#world'))
 let range=$('.slider3 input');if(range)range.oninput=e=>{section=Number(e.target.value);engine.wake()}
}
function setView(id){
 if(id===7){clean=true;draw();return}
 if(id===6&&current<0){showRooms(true);return}
 if(id===5&&current<0){engine.remember();priorUpper=upper;current=upper?6:4;lastMode=0}
 if([0,1,2,3,4].includes(id)){current=-1;upper=false;lastMode=0}
 mode=id;clean=false;engine.fit(id);draw()
}
function focusRoom(id,isolate=false){
 if(current<0){engine.remember();priorUpper=upper;lastMode=[0,2,3,4].includes(mode)?mode:0}
 current=id;upper=id>=6;mode=isolate?6:mode===5?5:0;engine.fit(mode);draw()
}
function showRooms(isolate=false){
 modal('<h2>Explore spaces</h2><div class="menu">'+labelNames().map((x,i)=>btn((isolate?'isolate':'pick')+i,ic('room')+x+'<small>'+(i<6?'Ground':'First')+' floor</small>')).join('')+'</div>')
}
function sceneAct(a){
 let i=+a.slice(-1),k=a.slice(0,-1)
 if(k==='pick'||k==='isolate'){focusRoom(i,k==='isolate');return true}
 if(k==='mode'){if(i===0&&current>=0)sceneAct('unpick');else setView(i);return true}
 if(k==='light'){sunTime=i;draw();return true}
 if(k==='walk'){engine.move(a.slice(-1));return true}
 if(k==='finish'){materialChoice[current]=i;finishes[samples[current][0]]=colors[current][i];draw();return true}
 if(k==='quality'){quality=i;engine.resize();engine.invalidate();return true}
 if(k==='visit'){if(current===i&&mode===0){go('overview');return true}go('overview');focusRoom(i);return true}
 if(k==='proj'){sunTime=1;project=i;trail=[];mode=0;clean=upper=proposal=false;current=-1;finishes={};materialChoice.fill(0);engine.fit(0,true);go('overview',false);return true}
 switch(a){
 case'testOrbit':measureOrbit();break
 case'theme':night=!night;document.body.classList.toggle('night',night);draw();break
 case'roomlist':showRooms();break
 case'unpick':if(meetingReturn)return recordAct('backMeeting');current=-1;mode=lastMode;upper=priorUpper;engine.restore();draw();break
 case'original':case'proposed':proposal=a==='proposed';draw();break
 case'previewChange':proposal=true;go('overview');focusRoom(1);break
 case'viewlist':modal('<h2>View the house</h2><div class="modelist">'+modes.map((x,j)=>project===1&&j===3?'':btn('mode'+j,ic(modeIcons[j],22)+'<div>'+x+'<small>'+modeNotes[j]+'</small></div>',mode===j?'selected':'')).join('')+'</div>','viewbox');break
 case'sky':modal('<h2>Lighting</h2><div class="suns">'+skies.map((x,j)=>btn('light'+j,'<i></i>'+x+(j===sunTime?ic('check',16):''))).join('')+'</div><p>Illustrative daylight and interior lighting.</p>');break
 case'tagged':tagged=!tagged;draw();break
 case'clean':clean=!clean;draw();break
 case'floor':upper=!upper;engine.set({y:upper?2.48:.85,w:mode===2?(innerWidth<800?17.9:23.9):23.3});draw();break
 case'restore3':upper=clean=false;current=-1;lastMode=mode=0;engine.fit(0);draw();break
 case'orbit3':if(mode===2)setView(0);else engine.orbit(PI/4,0);break
 case'in3':case'out3':engine.zoomBy(a==='in3'?.82:1.22);break
 case'controls':modal('<h2>Explore in 3D</h2><p>Drag to orbit. Right-drag or Shift-drag to pan. Scroll to zoom. On touch, pinch and move two fingers to pan.</p><p>Select a room or material. Inside a room, drag to look around and use WASD to move.</p><p>Arrow keys rotate · + / − zoom · Home resets · Space presents · Esc returns.</p><h3>Render quality</h3><div class="choices">'+qualityNames.map((x,j)=>btn('quality'+j,x,j===quality?'active':'')).join('')+'</div><p>Auto adjusts detail for your device. Models illustrate the design and are not measured drawings.</p>'+btn('testOrbit',ic('turn')+' Run 5-second orbit test','minor'));break
 default:return false
 }return true
}
function sceneKey(e){
 if(pop.open||p!=='overview'||e.target.matches('input,textarea,select')||e.metaKey||e.ctrlKey||e.altKey)return false
 const k=e.key.toLowerCase()
 if(k==='escape'){if(clean)act('clean');else if(current>=0)act('unpick');else if(mode!==0)act('restore3');else return false}
 else if(k==='home')act('restore3')
 else if(k===' '&&!e.target.matches('button'))act('clean')
 else if(['w','a','s','d'].includes(k))engine.move(k)
 else if(k==='f')act(current<0?'roomlist':'mode6')
 else if(k==='='||k==='+')act('in3')
 else if(k==='-')act('out3')
 else if(k.startsWith('arrow'))engine.orbit(k==='arrowleft'?-.24:k==='arrowright'?.24:0,k==='arrowup'?.14:k==='arrowdown'?-.14:0)
 else return false
 e.preventDefault();return true
}
let measuring=false
function measureOrbit(){
 if(measuring)return
 if(p!=='overview')go('overview')
 if(!engine.stats().renderer){modal('<h2>3D unavailable</h2><p>Check that graphics acceleration is enabled in your browser.</p>');return}
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){modal('<h2>Reduced motion is on</h2><p>The orbit test uses continuous camera movement. Turn off reduced motion on your device to run it.</p>');return}
 if(mode===2||mode===5||current>=0)sceneAct('restore3')
 const target=document.createElement('button');target.className='bench';target.innerText='Testing orbit…   ×';target.onclick=()=>target.remove();$('.stage').append(target)
 let start=performance.now(),initial=engine.stats().frames,angle=0
 measuring=true
 function loop(){
 if(!target.isConnected){measuring=false;return}
 let elapsed=performance.now()-start
 let count=engine.stats().frames-initial
 if(elapsed>4900){
  measuring=false
  target.innerText=(count*1000/elapsed).toFixed(1)+' FPS · '+qualityNames[quality]+(engine.stats().soft?' · Software graphics':'')+'   ×'
  return
 }
 let desired=elapsed*.00059
 engine.orbit(desired-angle,0);angle=desired
 if(elapsed>700)target.innerText=Math.round(count*1000/elapsed)+' FPS · Testing…   ×'
 requestAnimationFrame(loop)
 }
 requestAnimationFrame(loop)
}
