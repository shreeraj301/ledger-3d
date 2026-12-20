
// Mehta. X east, Z south, metres above finished ground floor.
const F=3.15, rise=F/18, run=.28, toe=4.25, head=toe-18*run, sx=4.7
const poses=[[sx,0,5.24,0],[3.62,0,-3.4,-.81],[0,0,2.64,0],[-3.24,0,-2.3,.71],[-2.52,0,4.93,.65],[-1,0,-2.37,0],[-3.68,F,1.16,.88],[4,F,-3.26,-.7]]
const centers=[[sx,1.67,1.62],[5.5,1.24,-4.4],[0,2.54,0],[-4.45,1.34,-4.5],[-5,1.11,2.7],[-1,1.04,-4.4],[-5.5,4.18,2],[5.9,4.05,-4.5]]
// Units are illustrative metres. Local Y is up. Each mesh batch retains its room and floor.
const T=THREE,V=T.Vector3,PI=Math.PI,clamp=(v,l,h)=>Math.max(l,Math.min(h,v))
function buildHouse(project=0){
let seed=842+project,rand=()=>((seed=seed*16807%2147483647)/2147483647),pick=a=>a[Math.floor(rand()*a.length)]
const root=new T.Group(),batches=new Map(),geos=new Map(),meta=[],materials={},timber=['#bc7944','#ac7651','#945034','#8d5538'][project],honey='#d8a570',pale='#faf0d8',white='#fff8eb',coal='#30342f',brass='#d09443',forest='#537050',stone='#c7c3ae',wall=['#f9efd9','#f3eee2','#cf7b4e','#fff0cf'][project],ink='#4b3527',corner='#906747',terracotta='#bb5731',ash='#787f70',iy=project===1,shah=project===2,goa=project===3
let area=-1,level=0,flag='',slot='',tint=1
function batch(kind){
 const key=[area,level,flag,kind,slot].join('/')
 if(!batches.has(key))batches.set(key,{area,level,flag,kind,slot,pos:[],norm:[],col:[],uv:[],idx:[]})
 return batches.get(key)
}
function geom(key,fn){if(!geos.has(key))geos.set(key,fn());return geos.get(key)}
const norm=new V(),pt=new V(),color=new T.Color(),mat=new T.Matrix4(),rot=new T.Quaternion(),scale3=new V(),normalMat=new T.Matrix3()
function put(g,x,y,z,w,h,d,c,k='flat',a=0,round=0){
 let b=batch(k),count=b.pos.length/3
 if(typeof a==='number')rot.setFromAxisAngle(new V(0,1,0),a);else rot.copy(a)
 mat.compose(pt.set(x,y,z),rot,scale3.set(w,h,d));normalMat.getNormalMatrix(mat)
 color.set(c).multiplyScalar(tint)
 let {position:P,normal:N,uv:U}=g.attributes
 for(let j=0;j<P.count;j++){
  pt.fromBufferAttribute(P,j);norm.fromBufferAttribute(N,j)
  if(round){
   pt.multiply(scale3);norm.set(clamp(pt.x,-w/2+round,w/2-round),clamp(pt.y,-h/2+round,h/2-round),clamp(pt.z,-d/2+round,d/2-round))
   pt.sub(norm).normalize().multiplyScalar(round);let q=norm.clone();norm.copy(pt).normalize().applyQuaternion(rot);pt.add(q).applyQuaternion(rot);pt.x+=x;pt.y+=y;pt.z+=z
  }else{pt.applyMatrix4(mat);norm.applyMatrix3(normalMat).normalize()}
  b.pos.push(pt.x,pt.y,pt.z);b.norm.push(norm.x,norm.y,norm.z)
  let shade=(1-.10*Math.max(0,-norm.y))*(1-.16*Math.max(0,1-Math.abs(pt.y)*4))
  b.col.push(color.r*shade,color.g*shade,color.b*shade)
  if(k=='wood'||k=='stone'||k=='linen'){
   let vertical=h>Math.max(w,d),u=Math.abs(norm.x)>.65?pt.z:pt.x,v=Math.abs(norm.y)>.65?pt.z:pt.y
   b.uv.push((vertical?v:u)*.49,(vertical?u:v)*.68)
  }else b.uv.push(U.getX(j),U.getY(j))
 }
 if(g.index)for(let j of g.index.array)b.idx.push(count+j);else for(let j=0;j<P.count;j++)b.idx.push(count+j)
}
function box(x,y,z,w,h,d,c=wall,k='flat',a=0,r=0){
 r=Math.min(r,w*.44,h*.44,d*.44);put(geom(r?'soft':'box',()=>new T.BoxGeometry(1,1,1,...(r?[5,5,5]:[]))),x,y,z,w,h,d,c,k,a,r)
}
const wood=(x,y,z,w,h,d,c=timber,a=0,r=0)=>box(x,y,z,w,h,d,c,'wood',a,r)
function disk(x,y,z,r,h,c,k='flat',ratio=1,n=20){put(geom('disk'+ratio+n,()=>new T.CylinderGeometry(ratio,1,1,n)),x,y,z,r,h,r,c,k)}
const axisY=new V(0,1,0)
function rod(x,y,z,u,v,w,r,c,k='flat',top=1){
 const dir=new V(u-x,v-y,w-z),l=dir.length()
 put(geom('branch'+top,()=>new T.CylinderGeometry(top,1,1,8)),(x+u)/2,(y+v)/2,(z+w)/2,r,l,r,c,k,new T.Quaternion().setFromUnitVectors(axisY,dir.normalize()))
}
function egg(x,y,z,w,h,d,c,a=0,det=1){put(geom('egg'+det,()=>new T.IcosahedronGeometry(1,det)),x,y,z,w,h,d,c,'flat',a)}
function shade(x,y,z,w,d,a=0){put(geom('shadow',()=>new T.PlaneGeometry()),x,y+.009,z,w,d,1,'#281c12','shade',new T.Quaternion().setFromEuler(new T.Euler(-PI/2,0,a)))}
function plant(x,y,z,s=1){
 disk(x,y+.19*s,z,.178*s,.38*s,pick([terracotta,white,stone]),'stone',1.28);disk(x,y+.38*s,z,.203*s,.012,ink)
 for(let i=0;i<11;i++){
 let a=i*2.4,l=(.19+rand()*.18)*s,dx=Math.cos(a)*l,dz=Math.sin(a)*l,h=(.42+rand()*.46)*s
 rod(x,y+.34*s,z,x+dx,y+h,z+dz,.012*s,forest)
 egg(x+dx,y+h,z+dz,.093*s,.20*s,.046*s,pick(['#749049','#4a6a34','#a4af50']),new T.Quaternion().setFromEuler(new T.Euler(dz*2,a,dx*2)),0)}
 shade(x,y,z,s,s)
}
function crown(x,y,z,s){
 const colors=['#879832','#52712c','#79943f','#9baf41','#5b8434','#48652a','#b0b853']
 for(let j=0;j<16;j++){
 let a=j*2.4,r=Math.sqrt(j/16)*.94*s,u=x+Math.sin(a)*r,v=y+(rand()-.4)*.52*s+.5*(s-r),w=z+Math.cos(a)*r
 egg(u,v,w,.43*s,.38*s,.45*s,pick(colors),a,0)
 for(let l=0;l<12;l++){let t=l*2.4,b=rand()*.5*s
 egg(u+Math.sin(t)*b,v+rand()*.48*s,w+Math.cos(t)*b,.16*s,.12*s,.23*s,pick(colors),t,0)}
 }}
function tree(x,y,z,h){
 rod(x,y,z,x+.14,y+h*.58,z,h*.042,ink,'wood',.52)
 for(let j=0;j<7;j++){let a=j*2.4,l=h*(.14+rand()*.14),u=x+Math.cos(a)*l,v=y+h*(.61+rand()*.27),w=z+Math.sin(a)*l
 rod(x+.08,y+h*.34,z,u,v,w,h*.019,corner,'wood',.32);crown(u,v,w,h*.15)}
}
function chair(x,y,z,a=0,c=timber){
 const piece=(u,v,w,l,h,d,col,kind='wood',r=0)=>box(x+u*Math.cos(a)+w*Math.sin(a),y+v,z+w*Math.cos(a)-u*Math.sin(a),l,h,d,col,kind,a,r)
 for(let dx of [-.205,.205])for(let dz of [-.2,.2])piece(dx,.225,dz,.047,.45,.047,c)
 piece(0,.47,0,.52,.09,.51,c,'wood',.03);piece(0,.53,0,.46,.057,.45,pale,'linen',.02)
 for(let dx of [-.208,.208])piece(dx,.7,-.2,.04,.42,.045,c)
 piece(0,.88,-.2,.53,.18,.06,c,'wood',.025);shade(x,y,z,1,1)
}
function sofa(x,z,n,dir=1,c='#eedfc6',baseY=0){
 let l=n*1.04
 if(project)for(let i of [-1,1])for(let j of [-1,1])wood(x+i*.42,.05,z+j*(l/2-.06),.09,.1,.09)
 shade(x,baseY+.002,z,2.42,l+1.15)
 box(x,baseY+.28,z,1.14,.36,l+.23,c,'linen',0,.1);box(x-.48*dir,baseY+.62,z,.25,.78,l+.2,c,'linen',0,.1)
 for(let i=0;i<n;i++){
 let u=z-l/2+.52+i*1.04
 box(x+.1*dir,baseY+.51,u,.88,.24,1.03,c,'linen',0,.102);box(x-.29*dir,baseY+.84,u,.29,.68,1.01,white,'linen',0,.13)
 if(i!=1)box(x-.047*dir,baseY+.83,u+.09,.23,.54,.55,i?forest:'#cd7647','linen',new T.Quaternion().setFromEuler(new T.Euler(.13,.1,.21*dir)),.107)
 }
 for(let t of [-1,1])box(x,baseY+.61,z+t*(l/2+.06),1.12,.53,.145,c,'linen',0,.066)
}
function rail(x,z,w,h=1){
 for(let i=0;i<=10;i++)box(x-w/2+i*w/10,h/2,z,.022,h,.022,coal)
 wood(x,h,z,w+.07,.06,.065)
}
function frame(x,y,z,w,h){
 box(x,y,z,w,h,.055,ink);box(x,y,z+.04,w-.074,h-.074,.026,pale)
 box(x-.15*w,y,z+.06,w*.31,h*.72,.012,forest)
 box(x+.17*w,y-.12*h,z+.06,w*.29,h*.48,.012,terracotta)
}
function roofTile(x,y,z,w,h,d,ang){box(x,y,z,w,h,d,goa?'#a34827':wall,'stone',new T.Quaternion().setFromEuler(new T.Euler(ang,0,0)))}
function residence(){
const solids=[],floors=[],items=[],doors=[],sheets=[]
function rect(x,z,w,d){return {x,z,w,d}}
function block(x,z,w,d,h=2.9,y=level*F,name='wall'){
 const q={...rect(x,z,w,d),y,h,name,area,flag};solids.push(q);return q
}
function floor(x,z,w,d,id,c='#e6d8bf',y=level*F){
 area=id;let t=level?.2:.16
 floors.push({...rect(x,z,w,d),y,area})
 box(x,y-t/2,z,w,t,d,c,'stone')
}
function partition(x,z,w,d,h=F-.2,c=wall,kind='stone'){
 block(x,z,w,d,h);box(x,level*F+h/2,z,w,h,d,c,kind)
}
function join(x,z,w,d,h,c=timber,k='wood',r=.012,y=level*F,name='furniture'){
 block(x,z,w,d,h,y,name);box(x,y+h/2,z,w,h,d,c,k,0,r)
}
function screen(x,z,w,d){
 let y=level*F
 block(x,z,w,d)
 box(x,y+1.47,z,w,2.94,d,'#91b3af','glass')
 let n=Math.ceil(Math.max(w,d)/1.25)
 for(let i=0;i<=n;i++)box(x+(w>d?w*(i/n-.5):0),y+1.47,z+(d>w?d*(i/n-.5):0),.063,2.94,.063,ink)
 for(let v of [.04,2.91])box(x,y+v,z,Math.max(.075,w),.08,Math.max(.075,d),ink)
}
function door(x,z,w,label,angle=-1){
 const y=level*F,hinge=x-w/2
 const key='door'+doors.length,old=flag
 for(let u of [-1,1])wood(x+u*(w/2-.032),y+1.15,z,.064,2.3,.17,ink)
 box(x,y+2.625,z,w,.65,.15,wall,'stone');wood(x,y+2.3,z,w,.09,.17,ink)
 flag=key
 const body=block(x,z,w-.12,.068,2.25,y,label)
 wood(x,y+1.126,z,w-.12,2.25,.068,honey,0,.012)
 for(let i=1;i<8;i++)wood(hinge+.06+i*(w-.12)/8,y+1.13,z,.009,2.2,.072,corner)
 for(let t of [-1,1])wood(x+w/2-.21,y+1.03,z+t*.058,.05,.42,.06,brass)
 doors.push({key,body,label,x:hinge+.06,z,w:w-.12,y,angle,open:false,v:0})
 flag=old
}
function slider(x,y,z,w,label,type,travel){
 let key='door'+doors.length,old=flag;flag=key
 const glass=type==='slide'
 let body=block(x,z,w,glass?.07:.07,glass?2.9:.32,y,label)
 if(glass){
 box(x,y+1.45,z,w,2.9,.03,'#99bbbd','glass')
 for(let i of [-1,1]){
  wood(x+i*(w/2-.038),y+1.45,z,.076,2.9,.07,corner)
  wood(x,y+1.45+i*1.41,z,w,.08,.07,corner)
 }
 wood(x+w/2-.14,y+1.06,z,.037,.36,.12,brass)
 }else{
 wood(x,y+.16,z,w,.32,.07,honey)
 wood(x,y+.16,z+.046,.22,.025,.04,brass)
 wood(x,y+.045,z-.265,w-.05,.04,.49,corner)
 for(let i of [-1,1])wood(x+i*(w/2-.046),y+.14,z-.265,.04,.2,.49,corner)
 wood(x,y+.14,z-.49,w-.05,.2,.04,corner)
 }
 doors.push({key,body,label,x,z,w,y,angle:1,open:false,v:0,type,travel})
 flag=old
}
function guard(x,z,w,d){
 let y=level*F
 block(x,z,w,d,1.05)
 wood(x,y+1.04,z,Math.max(.07,w),.07,Math.max(.07,d),timber,0,.018)
 let n=Math.ceil(Math.max(w,d)/.115)
 for(let i=0;i<=n;i++)box(x+w*(i/n-.5),y+.51,z+d*(i/n-.5),.018,1.02,.018,coal)
}
function pot(x,z,s=1){
 plant(x,level*F,z,s);block(x,z,.43*s,.43*s,.75*s)
}
function seat(x,z,a,label='Chair'){
 let old=flag;flag='seat'+items.length
 chair(x,level*F,z,a)
 let body=block(x,z,.54,.54,.97,level*F,label);body.variant=old
 items.push({key:flag,body,x,z,y:level*F,v:0,dy:0,label})
 flag=old
}
function table(x,z,w,d,h=.76){
 let y=level*F;block(x,z,w,d,h)
 for(let i of [-1,1])for(let j of [-1,1])wood(x+i*(w/2-.1),y+(h-.065)/2,z+j*(d/2-.1),.08,h-.065,.08,corner)
 wood(x,y+h-.0325,z,w,.065,d,timber,0,.023)
}
function couch(x,z,n=3){
 const y=level*F
 block(x,z,1.21,n*1.04+.28,1.18)
 for(let dx of [-.44,.44])for(let dz of [-1,1])wood(x+dx,y+.05,z+dz*(n*.52-.04),.086,.1,.086,ink)
 sofa(x,z,n,1,'#e5d3b6',y)
}
function bath(x,z){
 const y=level*F
 join(x,z,.86,.58,.78,corner)
 disk(x,y+.85,z,.27,.14,white,'stone',1.1)
 box(x,y+1.51,z-.277,.78,.96,.03,'#9cb5b4','glass')
 rod(x-.26,y+.78,z-.19,x-.26,y+1.05,z-.19,.018,brass)
 rod(x-.26,y+1.05,z-.19,x-.12,y+1.05,z-.1,.018,brass)
 join(x+1,z+.12,.48,.76,.42,white,'stone',.11)
 box(x+1,y+.6,z-.15,.46,.52,.18,white,'stone',0,.052)
}
function bedroom(x,z){
 const y=F
 block(x,z,2.04,2.33,1.12)
 wood(x,y+.105,z,1.77,.21,2.06,ink)
 wood(x,y+.25,z,2,.08,2.22,corner,0,.03)
 box(x,y+.445,z,1.96,.31,2.17,white,'linen',0,.09)
 box(x,y+.647,z+.34,2.01,.094,1.55,'#9da383','linen',0,.04)
 box(x,y+.71,z+.81,2.02,.055,.42,'#b9774d','linen',0,.024)
 wood(x,y+.57,z-1.164,2.04,1.14,.108,timber,0,.04)
 for(let i of [-1,1]){
 box(x+i*.467,y+.71,z-.74,.86,.22,.5,pale,'linen',0,.099)
 join(x+i*1.34,z-.8,.51,.53,.57)
 disk(x+i*1.34,y+.74,z-.8,.125,.34,brass)
 disk(x+i*1.34,y+.965,z-.8,.19,.27,pale,'lamp',.72)
 }
}
// Continuous plinth. The court and stair openings have no floor underneath on level one.
area=-1
box(0,-.46,0,19.6,.56,17.2,'#a2a775','stone',0,.16)
box(0,-.21,0,16.34,.1,13.36,stone,'stone')
floor(2.3,7.52,2.4,2.04,2,stone)
for(let i=0;i<4;i++)box(2.3,.001,6.78+i*.49,2.36,.002,.47,'#c9bda5','stone')
for(let j of [-1,1])for(let i=0;i<36;i++){
 let z=-8+i*.45
 egg(8.8*j,.04+rand()*.25,z,.41,.35+rand()*.29,.4,pick(['#6c8438','#829648','#4f6b32']),0,0)
}
for(let i=0;i<40;i++)egg(-9.2+i*.47,.09,-7.63,.43,.42,.54,pick(['#63783a','#87984e']),0,0)
for(let x of [-8.77,8.8])tree(x,-.18,x<0?-5.6:5.5,3.25)
for(let x of [-6.7,-5.8,-4.9,-4,-3.1,-2.2,-1.3,-.4,4.85,5.75,6.65])plant(x,-.18,7.43,1.35)
floor(-5.5,-4.25,5,4.5,3)
floor(0,-4.25,6,4.5,5)
floor(5.5,-4.25,5,4.5,1)
floor(-4.8,2.25,6.4,8.5,4)
floor(0,-1.8,3.2,.4,2)
floor(0,4.05,3.2,4.9,2)
floor(4.8,2.25,6.4,8.5,0)
area=2;slot='paving'
for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
 if(!i&&!j)continue
 floor(.64*i,.64*j,.64,.64,2,pick(['#b3b296','#c4b99d','#b6b29e']))
}
slot='';flag='tree';tree(0,-.16,0,4.45);block(0,0,.68,.68,5);flag=''
for(let j=0;j<22;j++)egg(.25*Math.sin(j*2.4),-.015,.25*Math.cos(j*2.4),.078,.1,.084,ash)
for(level=0;level<2;level++){
 area=-1;flag='west'
 for(let t of [-1,1]){
 flag=t<0?'west':'east'
 partition(t*7.91,-4.45,.18,4.1)
 screen(t*7.91,.12,.036,5.04)
 partition(t*7.91,4.57,.18,3.86)
 }
 flag='back'
 for(let [a,b,glass] of [[-7.82,-5.9],[-5.9,-3.45,1],[-3.45,-2.5],[-2.5,1.8,1],[1.8,4.9],[4.9,7.1,1],[7.1,7.82]]){
 if(glass)screen((a+b)/2,-6.41,b-a,.032)
 else partition((a+b)/2,-6.41,b-a,.18)
 }
 flag='front'
 partition(-7.17,6.41,1.3,.18)
 screen(-2.77,6.41,7.5,.035)
 partition(1.29,6.41,.62,.18)
 if(!level)door(2.3,6.41,1.4,'Front door',1)
 else slider(2.3,F,6.32,1.4,'Balcony','slide',-1.37)
 partition(3.32,6.41,.64,.18)
 screen(5.18,6.41,3.08,.03)
 partition(7.27,6.41,1.1,.18)
 for(let i=0;i<12;i++)wood(3.78+i*.245,level*F+1.475,6.55,.058,2.95,.14)
 flag=''
}
level=0
// Kitchen and utility
area=3;flag='divide'
partition(-6.11,-4.96,.14,2.72)
partition(-7,-2,1.82,.14)
partition(-4.65,-2,2.7,.14)
flag=''
join(-7,-5.92,1.46,.72,.93,white,'stone')
join(-4.49,-5.93,2.92,.72,.89)
box(-4.49,.935,-5.93,3,.09,.78,pale,'stone')
for(let i=0;i<5;i++){
 let x=-5.64+i*.574
 if(i!==1)wood(x,.45,-5.56,.557,.81,.028,honey)
 else{wood(x,.27,-5.56,.557,.45,.028,honey);slider(x,.52,-5.52,.557,'Drawer','drawer',.44)}
}
box(-4.24,.99,-5.92,1.12,.02,.54,coal)
for(let x of [-4.5,-3.97])for(let z of [-6.05,-5.79])disk(x,1.009,z,.104,.018,ash)
join(-4.56,-3.94,2.31,.79,.88,corner)
box(-4.56,.93,-3.94,2.42,.1,.89,white,'stone',0,.022)
for(let i=0;i<24;i++)wood(-5.67+i*.096,.44,-3.53,.038,.88,.032,honey)
box(-4.84,.988,-3.95,.68,.016,.43,ash)
slot='tap';rod(-4.84,.98,-4.25,-4.84,1.37,-4.25,.017,brass);rod(-4.84,1.37,-4.25,-4.84,1.37,-3.96,.017,brass);slot=''
for(let x of [-5.2,-3.95]){rod(x,2.18,-3.94,x,2.95,-3.94,.012,ink);disk(x,2.12,-3.94,.22,.25,terracotta,'lamp',.36)}
// Dining
area=5
table(-.95,-4.4,1.74,1.05)
for(let i of [-1,1]){
 for(let j of [-1,1]){
 seat(-.95+j*.46,-4.4+.88*i,i===1?PI:0)
 disk(-.95+j*.46,.774,-4.4+.31*i,.16,.028,pale)
 }
 seat(-.95+1.24*i,-4.4,-i*PI/2)
}
plant(-.95,.76,-4.4,.52)
rod(-.95,2,-4.4,-.95,2.95,-4.4,.016,ink);disk(-.95,2,-4.4,.46,.33,brass,'lamp',.42)
// Lounge
area=4;slot='fabric'
box(-4.58,.005,2.34,2.81,.01,3.84,'#d9b181','linen')
for(let i=0;i<19;i++)box(-5.88+i*.144,.0105,2.34,.019,.001,3.7,pale)
couch(-6.72,2.34);slot=''
block(-4.62,2.34,1.36,1.36,.47)
disk(-4.62,.205,2.34,.39,.39,ink,'wood',1.13)
disk(-4.62,.435,2.34,.68,.07,honey,'wood',1,44)
for(let i=0;i<3;i++)wood(-4.81,.492+i*.044,2.38,.38,.044,.28,[forest,pale,terracotta][i],i*.23)
plant(-4.31,.47,2.14,.51)
seat(-2.73,1.2,-1.07,'Lounge chair');seat(-2.73,3.62,-2.14,'Lounge chair')
pot(-7.24,5.4,1.76);pot(-6.92,-.91,1.48)
join(-4.91,-1.58,2.87,.56,.53)
frame(-4.85,1.81,-1.9,1.98,1.23)
plant(-5.97,.53,-1.59,.71)

// Study, guest WC and entrance
area=1;flag='divide'
partition(3,-4.41,.16,3.82);partition(6.1,-2.5,3.6,.16)
partition(3.1,-2.5,.2,.16);door(3.75,-2.5,1.1,'Study',1)
flag='existing'
join(5.54,-6.04,3.75,.46,2.47,ink)
for(let j=0;j<5;j++){
 wood(5.54,.19+j*.45,-5.75,3.75,.05,.32)
 for(let i=0;i<29;i++){
 let h=.19+rand()*.18
 if(rand()<.8)box(3.81+i*.12,.215+j*.45+h/2,-5.71,.106,h,.18,pick([white,ash,corner,forest,honey,terracotta]))
 }}
table(5.69,-3.89,2.01,.84)
seat(5.69,-4.82,0,'Desk chair')
box(5.69,.78,-3.9,.63,.04,.39,coal);box(5.69,.99,-3.71,.63,.38,.028,coal)
pot(7.29,-3.23,1.37)
flag='proposal'
join(5.47,-5.39,4.39,1.57,.15,white,'stone')
for(let i=0;i<27;i++)wood(3.56+i*.148,1.55,-6.17,.092,2.8,.12,honey)
join(5.47,-5.6,2.54,.83,.56,pale,'stone',.02,.15)
for(let x of [4.35,6.59])disk(x,1.565,-5.61,.067,1.71,brass)
wood(5.47,2.49,-5.61,2.6,.14,.91)
disk(5.47,1.055,-5.61,.24,.69,brass,'wood',.53)
egg(5.47,1.53,-5.61,.17,.19,.17,brass)
box(5.47,.008,-3.88,1.82,.016,1.09,terracotta,'linen')
flag='divide';area=0
partition(5.99,3.53,.14,2.5);partition(6.94,2.28,1.9,.14)
partition(6.22,4.78,.46,.14);partition(7.71,4.78,.4,.14)
door(6.98,4.78,1.06,'Powder room',1)
flag='';bath(6.5,2.68)
join(.88,5.67,.44,1.13,.46);pot(-.09,5.75,1.22)
// Continuous 18 rise stair. Solid risers at both ends, full-height guards.
slot='step'
for(let i=0;i<18;i++){
 let y=(i+1)*rise,z=toe-(i+.5)*run
 floors.push({...rect(sx,z,1.6,run),y,area,step:i})
 wood(sx,y-.03,z,1.6,.06,run,timber,0,.008)
 wood(sx,y-(rise+.06)/2,z+run/2-.016,1.6,rise-.06,.032,corner)
 for(let x of [3.94,5.46])for(let off of [-.07,.07])rod(x,y,z+off,x,y+1.01-off*rise/run,z+off,.012,coal)
}
for(let x of [3.94,5.46]){
 rod(x,rise+1.01,toe-run/2,x,F+1.01,head+run/2,.042,timber,'wood')
 block(x,(toe+head)/2,.08,toe-head,F+1.03,0,'stair guard')
}
for(let x of [4.08,5.32])rod(x,.014,toe-run/2,x,F-.16,head+run/2,.11,coal)
slot='';
level=1
floor(-4.8,0,6.4,13,6)
floor(0,-4.05,3.2,4.9,6)
floor(0,4.05,3.2,4.9,6)
floor(2.75,0,2.3,13,6)
floor(6.75,0,2.5,13,7)
floor(sx,(head-6.5)/2,1.6,6.5+head,7)
floor(sx,(toe+6.5)/2,1.6,6.5-toe,6)
area=6
guard(0,-1.63,3.26,0);guard(0,1.63,3.26,0)
for(let x of [-1.63,1.63])guard(x,0,0,3.26)
guard(sx,toe+.04,1.64,0)
for(let x of [3.867,5.533])guard(x,(toe+head)/2,0,toe-head)
floor(1.5,7.29,5.6,1.58,6,'#c5a77f')
guard(1.5,8.04,5.6,0)
for(let x of [-1.27,4.27])guard(x,7.27,0,1.54)
pot(-.85,7.44,1.19)
join(.28,7.5,1.26,.51,.43)
for(let i=0;i<5;i++)wood(-.01+i*.8,F-.24,7.28,.095,.08,1.59,corner)
join(-2.68,4.51,.62,2.62,.48)
for(let j=0;j<3;j++)box(-2.68,F+.56,3.68+j*.83,.6,.16,.8,pale,'linen',0,.061)
pot(-1.63,5.49,1.57)
box(-.26,F+.005,4.15,2.03,.01,2.62,'#bb8161','linen')
for(let i=0;i<12;i++)box(-1.2+i*.17,F+.0105,4.15,.016,.001,2.51,pale)
block(-.41,4.12,.87,.87,.44)
disk(-.41,F+.18,4.12,.24,.34,corner,'wood',.81)
disk(-.41,F+.395,4.12,.43,.09,honey,'wood')
plant(-.41,F+.44,4.12,.65)
for(let j of [-1,1])for(let i of [-1,1]){
 let x=i*1.74,z=j*1.74
 for(let l of [0,1]){level=l;area=l?6:2;partition(x,z,.16,.16,F-.2,corner,'wood')}
}
level=1;area=6
flag='divide'
partition(-3.17,-4.41,.15,3.82)
partition(-6.15,-2.5,3.52,.15);door(-3.84,-2.5,1.1,'Guest bedroom',1)
partition(-3.22,-2.5,.14,.15)
partition(-5.53,-.63,4.8,.16)
partition(-3.13,-.36,.16,.54)
partition(-3.13,3.65,.16,5.34)
box(-3.13,F+2.62,.45,.16,.66,1.08,wall)
flag=''
bedroom(-5.78,1.02);bedroom(-5.63,-4.7)
join(-7.45,2.84,.57,1.1,2.52)
pot(-3.72,2.78,1.17)
flag='divide'
partition(-5.25,4.91,.14,2.82)
partition(-7.3,3.5,1.1,.14);door(-6.18,3.5,1.14,'Ensuite',-1)
partition(-5.43,3.5,.36,.14)
flag='';bath(-7.23,5.87)
join(-4.71,5.29,.76,1.59,.48)
couch(-2.21,-4.57,2);table(-.5,-4.57,1.03,.72,.41);pot(1.94,-5.48,1.59)
area=7;flag='divide'
partition(3,-4.41,.16,3.82);partition(6.42,-2.5,2.98,.16)
partition(3.37,-2.5,.74,.16);door(4.335,-2.5,1.19,'Bathroom',1)
flag='';bath(3.74,-5.88)
join(6.79,-4.99,1.42,2.29,.54,white,'stone',.18)
box(6.79,F+.555,-4.99,1.19,.03,2.03,'#86b1ae','flat',0,.012)
screen(5.72,-5.37,.035,1.8)
pot(7.12,-3.19,.95)
area=6
join(6.93,2.21,.72,2.71,.45)
pot(6.85,4.65,1.4)
level=2;area=-1
for(let x of [-4.88,4.88])box(x,F*2-.1,0,6.36,.2,13.16,wall,'stone')
for(let z of [-4.14,4.14])box(0,F*2-.1,z,3.4,.2,4.88,wall,'stone')
for(let x of [-8,8])box(x,6.49,0,.12,.38,13.16,wall)
for(let z of [-6.52,6.52])box(0,6.49,z,15.88,.38,.12,wall)
return {floors,solids,doors,items}
}

const layout=project===0?residence():null
if(!layout){
// Plinth, stepping stones and planted edges
let W=iy?12.65:14.3,D=iy?9.8:11.3
box(0,-.42,0,W,.62,D,'#c2b79c','stone',0,.105);box(0,-.148,0,W-.045,.12,D-.05,iy?stone:'#8d995c','stone',0,.05)
box(0,-.112,0,12.32,.19,9.3,'#c8bda5','stone')
if(!iy){
 for(let i=0;i<11;i++)box(-4.87+i*.94,-.044,5.06,.90,.107,.76,pick([stone,'#c6bda5','#d1c7b3']),'stone')
 for(let edge of [-1,1])for(let i=0;i<25;i++){
 let x=edge*6.58,z=-5+i*.42
 for(let j=0;j<4;j++)egg(x+rand()*.49-.25,.096+rand()*.21,z+rand()*.2,.24,.23+rand()*.26,.26,pick(['#6e8639','#586c32','#9fab4f','#426637']),rand(),0)
 }
 for(let i=0;i<35;i++)egg(-6.5+i*.38,.14,-5.08,.36,.39,.39,pick(['#6b8936','#9fa949','#426532']),0,0)
 if(goa||shah){tree(-6.37,0,3.27,3.5);tree(6.53,0,-3.4,3.84)}
}
flag='tiles';for(let i=0;i<12;i++)for(let j=0;j<9;j++){
 let x=i-5.5,z=j-4
 area=z<=-2?(x<-2?3:x>2?1:5):x<-2?4:x>2?0:2
 if(area===2&&Math.abs(z)<=1&&Math.abs(x)<=1.5&&!iy)continue
 box(x,-.03,z,.994,.06,.994,pick(['#e6dac7','#e9dfcd','#e5dbc7','#e2d9c7']),'stone')
}
area=-1;flag=''
// Shell is split by orientation for camera-dependent cutaways
function shell(side){
 flag=side
 const back=side=='back',front=side=='front',sign=side=='east'||front?1:-1
 if(back||front){
 const z=sign*4.48
 if(back){box(0,1.54,z,12.13,3.08,.2,wall,'stone');wood(0,.069,z+.112,11.96,.138,.035,corner)}
 else{
 for(let i=-5;i<=5;i+=2)box(i,1.47,z,.12,2.94,.125,coal)
 for(let x of [-5.52,5.52])box(x,1.5,z,1,3,.23,wall,'stone')
 box(0,2.93,z,12.17,.34,.34,wall,'stone')
 for(let i=0;i<16;i++)wood(2.4+i*.163,1.4,z+.09,.063,2.79,.12)
 for(let j=0;j<3;j++)box(-1.93,.07+j*1.32,z,6,.08,.09,coal)
 box(-1.98,1.39,z,5.88,2.7,.02,'#9fced2','glass')
 }}
 else{
 let x=sign*6;box(x,1.54,-2.64,.21,3.08,3.77,wall,'stone');box(x,1.54,4.16,.21,3.08,.84,wall,'stone')
 box(x,.24,1.5,.21,.48,4.7,wall,'stone');box(x,2.9,1.5,.21,.36,4.7,wall,'stone')
 for(let j=0;j<=6;j++)box(x,1.63,-.78+j*.75,.07,2.23,.065,coal)
 box(x,1.6,1.48,.03,2.24,4.42,'#aac5c4','glass')
 for(let j=0;j<2;j++)wood(x,1.13+j*.89,1.5,.096,.04,4.6,ink)
 }
 flag=''
}
;['west','east','back','front'].forEach(shell)
flag='divide';box(-4.04,1.43,-1.17,3.93,2.86,.17,wall,'stone')
flag='';box(2.08,1.46,-2.96,.17,2.92,2.94,wall,'stone')
flag='divide';box(4.89,1.44,-1.36,2.23,2.88,.15,wall,'stone')
flag='';for(let x of [-5.87,-1.92,2.02,5.84])for(let z of [-4.27])box(x,1.5,z,.2,3,.2,wall,'stone')
for(let i=0;i<12;i++)wood(-2.05,1.43,-4.22+i*.148,.11,2.86,.072,honey)
// Lounge
area=4;slot='fabric'
box(-3.85,.025,1.88,3.58,.045,3.72,'#d7b386','linen')
for(let i=0;i<17;i++)box(-5.5+i*.206,.05,1.88,.018,.003,3.61,pale)
for(let z of [.17,3.56])box(-3.85,.052,z,3.48,.004,.072,corner)
sofa(-5.13,1.89,3,1,goa?'#e9c6a3':iy?'#b9c7bb':'#efe4cf')
slot=''
box(-4.26,.28,3.13,1.22,.41,.93,pale,'linen',0,.105)
box(-4.26,.52,3.13,1.22,.17,.93,white,'linen',0,.08)
shade(-3.52,.056,1.94,2.46,2.46)
disk(-3.52,.265,1.94,.42,.43,ink,'wood',1.12,32);disk(-3.52,.513,1.94,.76,.085,honey,'wood',1,48)
for(let i=0;i<3;i++)wood(-3.68,.584+i*.047,2,.43,.044,.3,[forest,white,terracotta][i],i*.26)
disk(-3.21,.69,1.79,.11,.26,white,'stone',.53);rod(-3.21,.78,1.8,-3.12,1.23,1.76,.009,forest)
wood(-4.11,.29,-.76,3.31,.46,.58)
for(let i=0;i<5;i++)wood(-5.43+i*.66,.3,-.454,.65,.42,.032,honey)
flag='divide';box(-4.06,1.99,-1.055,2.29,1.25,.094,'#17211f');box(-4.06,1.99,-.998,2.19,1.15,.018,'#283333')
flag='';plant(-2.53,.53,-.72,.74);plant(-5.32,0,-.16,1.28)
rod(-5.15,.01,3.97,-5.15,1.69,3.97,.024,brass);disk(-5.15,1.74,3.97,.34,.45,'#f5d796','lamp',.61);disk(-5.15,.04,3.97,.22,.07,ink)
chair(-2.31,0,.06,-.7,corner)
// Staircase, 280 mm going
area=0;slot='step'
if(!iy){
for(let i=0;i<17;i++){
 let z=3.87-i*.28,y=(i+1)*.18
 wood(4.01,y-.046,z,1.58,.092,.279,timber,0,.014)
 for(let x of [3.29,4.74])rod(x,y,z,x,y+.91,z,.014,coal)
}
for(let x of [3.29,4.74])rod(x,1.09,3.87,x,3.97,-.61,.045,timber,'wood')
for(let x of [3.56,4.47])rod(x,.056,3.87,x,2.936,-.61,.075,coal)
for(let j=0;j<3;j++)rod(3.29,.36+j*.23,3.87,3.29,3.24+j*.23,-.61,.01,coal)
box(4,3,-.96,1.7,.12,.49,wall,'stone');plant(5.39,.01,3.45,1.2)
}else{
 box(4.13,.28,1.52,2.46,.46,3.41,corner,'wood');box(4.13,.61,1.48,2.4,.34,3.34,white,'linen',0,.13)
 box(4.13,.87,-.23,2.6,1.49,.14,timber,'wood');box(4.13,.81,2.04,2.46,.13,2.28,'#82918a','linen',0,.055)
 for(let x of [3.56,4.69])box(x,.89,.32,1.05,.24,.67,white,'linen',0,.11)
}
slot=''
// Rear study & proposal
area=1;flag='existing'
wood(4.02,1.36,-4.13,3.55,2.65,.39,ink)
for(let j=0;j<6;j++){
 wood(4, .36+j*.423,-4.05,3.57,.045,.49,timber)
 for(let i=0;i<28;i++){
 let h=.19+rand()*.18
 if(rand()<.79)box(2.36+i*.12,.39+j*.423+h/2,-3.9,.108,h,.21,pick([pale,ash,terracotta,honey,forest,corner,'#364749']))
 }}
wood(4,.84,-2.43,2.17,.11,.91,honey,0,.036)
for(let x of [3,5])wood(x,.39,-2.43,.085,.78,.83)
box(4,.91,-2.46,.61,.032,.39,coal);box(4,1.107,-2.24,.61,.39,.024,coal)
box(3.36,.92,-2.48,.39,.049,.53,white,'flat',.12)
chair(4,0,-3.29,0);plant(5.46,0,-2.31,1.3)
flag='proposal'
box(4,.08,-2.88,3.65,.16,2.8,white,'stone')
for(let j=0;j<24;j++)wood(2.37+j*.143,1.43,-4.2,.092,2.8,.13,honey)
box(4,.41,-3.64,2.36,.52,.82,white,'stone')
for(let x of [3,5]){disk(x,1.51,-3.68,.082,1.8,brass);disk(x,.76,-3.68,.17,.14,timber)}
wood(4,2.44,-3.69,2.33,.15,.86);disk(4,1.11,-3.62,.26,.88,brass,'wood',.43);egg(4,1.68,-3.62,.18,.23,.18,brass)
for(let x of [3.27,4.73]){disk(x,.79,-3.45,.103,.24,brass);egg(x,.98,-3.45,.051,.10,.051,'#ffc266')}
box(4,.18,-2.48,1.52,.04,.92,terracotta,'linen')
flag=''
// Kitchen
area=3
for(let j=0;j<6;j++){
 let x=-5.57+j*.62
 wood(x,.448,-3.99,.611,.89,.68,corner);wood(x,2.15,-4.12,.613,.95,.45,honey)
 box(x,.76,-3.643,.23,.023,.04,brass)
}
box(-4.03,1.30,-4.36,3.73,.72,.05,pale,'stone')
box(-4.03,.937,-3.97,3.76,.085,.78,white,'stone')
box(-4.86,.987,-3.98,1.17,.038,.55,coal)
for(let x of [-5.21,-4.55])for(let z of [-4.12,-3.84])disk(x,1.013,z,.112,.014,ash)
wood(-4,.45,-2.29,2.83,.89,.87)
for(let i=0;i<29;i++)wood(-5.37+i*.098,.47,-1.84,.056,.85,.045,honey)
box(-4,.932,-2.29,3.06,.087,1.05,white,'stone',0,.021)
box(-4.28,.98,-2.3,.77,.025,.46,ash)
slot='tap'
rod(-4.29,.99,-2.62,-4.29,1.43,-2.62,.025,brass);rod(-4.29,1.43,-2.62,-4.29,1.43,-2.34,.025,brass)
slot=''
disk(-3.07,1.009,-2.24,.21,.08,ink,'flat',1.25)
for(let j=0;j<7;j++)egg(-3.07+.138*Math.cos(j),1.102,-2.24+.138*Math.sin(j),.071,.074,.07,j%2?'#eaa136':'#b24c22')
for(let x of [-4.94,-3.07]){rod(x,2.07,-2.31,x,3.16,-2.31,.013,ink);disk(x,2.01,-2.31,.245,.27,'#f4d699','lamp',.31)}
// Courtyard & dining
area=2
if(!iy){
 box(0,-.036,.15,3.98,.039,4.2,'#787a47','stone')
 slot='paving'
 for(let i=0;i<5;i++)for(let j=0;j<5;j++)if(i!=2||j!=2)box(-1.59+i*.795,.001,-1.59+j*.795,.784,.048,.784,pick([stone,'#b9b9a0','#aeb29e']),'stone')
 slot=''
 for(let j=0;j<18;j++)egg(Math.sin(j*2.4)*.31,.024,Math.cos(j*2.4)*.31,.09,.055,.085,ash)
 flag='tree';tree(0,.01,0,4.14);flag=''
}else{box(0,.03,1.15,2.8,.065,3.5,'#9aa9a2','linen');sofa(1,1,2,-1);plant(-.44,0,-.29,1.45)}
area=5
shade(0,0,-3.01,3.45,2.9)
disk(0,.43,-3,.39,.86,corner,'wood',.71);disk(0,.89,-3,.99,.092,honey,'wood',1,48)
for(let j=0;j<5;j++){
 let a=j*PI*.4;chair(-Math.sin(a)*1.15,0,-3-Math.cos(a)*1.15,a)
 disk(-Math.sin(a)*.69,.95,-3-Math.cos(a)*.69,.164,.028,white)
}
plant(0,.95,-3,.55)
// Additional floor around the open court
if(!iy){
 level=1;area=6
 box(-4.05,3.01,0,4.08,.18,9.14,wall,'stone')
 box(1.99,3.01,-3.15,8.05,.18,2.84,wall,'stone')
 box(1.99,3.01,3.67,8.05,.18,1.8,wall,'stone')
 box(2.48,3.01,.48,.99,.18,4.6,wall,'stone')
 box(5.56,3.01,.48,.94,.18,4.6,wall,'stone')
 box(4,3.01,-1.15,2.11,.18,1.18,wall,'stone')
 box(0,4.39,-4.5,12,2.73,.2,wall,'stone');box(-6,4.39,0,.2,2.73,9,wall,'stone')
 box(-4.1,4.39,-1.17,3.9,2.76,.145,wall,'stone')
 box(-4,3.125,1.72,3.68,.05,4.76,'#c3a27b','linen')
 wood(-4.11,3.375,1.2,2.71,.45,3.34,corner);box(-4.11,3.76,1.2,2.68,.32,3.32,white,'linen',0,.135)
 box(-4.1,3.99,1.9,2.73,.18,2.09,'#a9b49b','linen',0,.078)
 for(let x of [-4.77,-3.46])box(x,4,-.02,1.19,.26,.69,white,'linen',0,.12)
 for(let x of [-5.67,-2.56]){wood(x,3.42,-.09,.52,.64,.53);disk(x,3.96,-.09,.175,.39,pale,'lamp',.64)}
 frame(-4.05,4.99,-1.067,1.8,.99)
 for(let j=0;j<7;j++)wood(-5.62+j*.72,4.4,-4.03,.704,2.52,.64)
 for(let z of [-1.74,2.73]){wood(0,4.07,z,4,.09,.08);for(let q=0;q<=20;q++)box(-2+q*.2,3.59,z,.029,.98,.029,coal)}
 for(let i=0;i<18;i++)wood(5.92,4.4,-1.34+i*.33,.1,2.78,.13)
 plant(1.25,3.12,3.52,1.23)
 area=7
 box(2.06,4.44,-3.21,.15,2.69,2.62,wall);box(5.94,4.44,-3.17,.19,2.69,2.74,wall)
 wood(3.3,3.55,-3.93,1.93,.84,.74)
 for(let x of [2.8,3.7])disk(x,4.03,-3.91,.307,.16,white,'stone',1.21)
 box(3.26,4.86,-4.35,1.86,1.24,.069,'#96abae')
 box(5,3.4,-3.22,1.35,.56,2.01,white,'stone',0,.17);box(5,3.69,-3.22,1.16,.044,1.8,'#86b1ae','flat',0,.02)
 area=-1;flag='facade'
 for(let x of [-5.8,-2,2,5.8])box(x,4.4,4.47,.36,2.69,.3,wall)
 for(let i=0;i<13;i++)box(-5.5+.917*i,4.41,4.47,.067,2.65,.07,coal)
 box(0,4.41,4.46,11.45,2.65,.028,'#7196a4','glass')
 if(shah)for(let i=0;i<17;i++)for(let j=0;j<8;j++)box(-5.81+i*.34+(j%2)*.15,3.25+j*.323,4.71,.249,.25,.146,terracotta)
 flag=''
}
level=2;area=-1
let base=iy?3.07:5.82
if(goa){
 for(let sign of [-1,1]){roofTile(0,base+.59,sign*2.49,13.43,.18,5.2,sign*.286)
 for(let q=0;q<74;q++)rod(-6.61+q*.181,base+1.41,0,-6.61+q*.181,base-.056,sign*4.98,.083,terracotta)}
}else{
 for(let x of [-4.1,4.1])box(x,base,0,4.33,.29,9.55,wall,'stone')
 for(let z of [-3.28,3.28])box(0,base,z,3.89,.29,2.99,wall,'stone')
 if(iy)box(0,base,0,3.92,.26,3.63,wall)
 for(let x of [-6.1,6.1])box(x,base+.23,0,.14,.29,9.4,wall)
 for(let z of [-4.64,4.64])box(0,base+.23,z,12.25,.29,.14,wall)
}
}
for(let [key,b] of batches){
 let g=new T.BufferGeometry()
 for(let [name,data,n] of [['position',b.pos,3],['normal',b.norm,3],['color',b.col,3],['uv',b.uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(data,n))
 g.setIndex(b.idx);g.computeBoundingSphere()
 let mkey=b.kind+b.slot
 if(!materials[mkey]){
 let opts={vertexColors:true,side:T.FrontSide,map:textures[b.kind]||null}
 let mat=b.kind==='shade'?new T.MeshBasicMaterial({...opts,transparent:true,depthWrite:false,opacity:.63}):new T.MeshStandardMaterial({...opts,roughness:b.kind==='wood'?.63:.88,metalness:.015})
 if(b.kind==='glass'){mat.transparent=true;mat.opacity=.27;mat.depthWrite=false;mat.side=T.DoubleSide}
 materials[mkey]=mat
 }
 let m=new T.Mesh(g,materials[mkey]);m.userData={area:b.area,level:b.level,flag:b.flag,slot:b.slot,kind:b.kind}
 m.castShadow=!['shade','glass'].includes(b.kind);m.receiveShadow=true
 root.add(m);meta.push(m)
}
for(let g of geos.values())g.dispose()
return {root,meta,materials,layout}
}

function inhabit(house){
 const {solids,floors,doors,items}=house.layout
 const keys=new Set(),radius=.235,dt=1/60
 let player={},held=null,time=0,pulses={},dirty=false
 const active=b=>b.variant==='existing'?!proposal:b.flag!=='existing'&&b.flag!=='proposal'||b.flag===(proposal?'proposal':'existing')
 function touch(b,x,z,r){
  let c=Math.cos(b.a||0),s=Math.sin(b.a||0),u=(x-b.x)*c-(z-b.z)*s,v=(x-b.x)*s+(z-b.z)*c
  return Math.hypot(Math.max(0,Math.abs(u)-b.w/2),Math.max(0,Math.abs(v)-b.d/2))<r
 }
 function hit(x,y,z,r=radius,h=1.77,skip=null){
  return solids.find(b=>b!==skip&&active(b)&&b.y<y+h-.001&&b.y+b.h>y+.002&&touch(b,x,z,r))
 }
 function ground(x,y,z){
  let f=-Infinity
  for(let b of floors)if(b.y<=y+.185&&b.y>f&&Math.abs(x-b.x)<=b.w/2+1e-7&&Math.abs(z-b.z)<=b.d/2+1e-7)f=b.y
  return f
 }
 function place(q){
  let [x,y,z]=q;stop();player={x,y,z,v:0,vx:0,vz:0,eye:y+1.58};time=0
 }
 function stop(){keys.clear();pulses={};held=null}
 function slide(axis,d){
  if(!d)return
  let p=player,x=p.x+(axis==='x'?d:0),z=p.z+(axis==='z'?d:0),f=ground(x,p.y,z)
  if(f<p.y-.26||hit(x,Math.max(p.y,f),z))return
  p[axis]+=d
  if(f>p.y){p.y=f;p.v=0}
 }
 function adjust(b){
  for(let m of house.meta)if(m.userData.flag===b.key){
   if(b.type){m.position.x=b.body.x-b.x;m.position.z=b.body.z-b.z}else if(b.angle){
    let a=b.body.a||0;m.rotation.y=a
    m.position.x=b.x-b.x*Math.cos(a)-b.z*Math.sin(a)
    m.position.z=b.z-b.z*Math.cos(a)+b.x*Math.sin(a)
   }else{m.position.x=b.body.x-b.x;m.position.z=b.body.z-b.z}
  }
  dirty=true
 }
 function swing(b,v){
  if(b.type){if(b.type==="slide")b.body.x=b.x+b.travel*v;else b.body.z=b.z+b.travel*v;return}
 let a=v*b.angle*PI/2
  Object.assign(b.body,{a,x:b.x+Math.cos(a)*b.w/2,z:b.z-Math.sin(a)*b.w/2})
 }
 function reset(){
  stop()
  for(let b of doors){b.open=false;b.v=0;swing(b,0);adjust(b)}
  for(let b of items){b.bx=b.x;b.bz=b.z;b.v=b.dy=0;Object.assign(b.body,{x:b.x,z:b.z,y:b.y});adjust(b)}
 }
 function nearest(az){
  let p=player,best=null,score=2.7
  for(let b of [...doors,...items]){
   if(!active(b.body)||Math.abs((b.type==="drawer"?0:b.y)-p.y)>.27)continue
   let dx=b.body.x-p.x,dz=b.body.z-p.z,l=Math.hypot(dx,dz),dot=-(Math.sin(az)*dx+Math.cos(az)*dz)/l
   if(l>(b.angle?2.15:1.75)||dot<.12)continue
   let blocked=false;for(let j=.1;j<.95;j+=.1){if(hit(p.x+dx*j,p.y+.4,p.z+dz*j,.018,.54,b.body)){blocked=true;break}}if(blocked)continue;let cost=l+.8*(1-dot)
   if(cost<score){score=cost;best=b}
  }
  return best
 }
 function action(az,key){
  if(held){held=null;return}
  let b=key?[...doors,...items].find(t=>t.key===key):nearest(az)
  if(!b||!active(b.body))return
  if(b.angle)b.open=!b.open
  else if(Math.hypot(b.body.x-player.x,b.body.z-player.z)<1.85&&Math.abs(b.y-player.y)<.2)held=b
 }
 function step(az){
  let p=player,c=Math.cos(az),s=Math.sin(az)
  let on=k=>Number(keys.has(k)||pulses[k]>0)
  let f=on('w')-on('s'),r=on('d')-on('a'),speed=(held?1:1.68)/Math.max(1,Math.hypot(f,r))
  for(let k in pulses)if(pulses[k]>0)pulses[k]--
  p.vx+=((-s*f+c*r)*speed-p.vx)*.22;p.vz+=((-c*f-s*r)*speed-p.vz)*.22
  if(Math.abs(p.vx)<.001)p.vx=0
  if(Math.abs(p.vz)<.001)p.vz=0
  slide('x',p.vx*dt);slide('z',p.vz*dt)
  let g=ground(p.x,p.y,p.z)
  p.v-=9.81*dt;p.y+=p.v*dt
  if(p.y<=g){p.y=g;p.v=0}
  p.eye+=(p.y+1.58-p.eye)*.27
  for(let b of doors){
   let v=clamp(b.v+(b.open?1:-1)*dt*1.85,0,1)
   if(b.v===v)continue
   swing(b,v)
   if(p.y<b.y+2.25&&p.y+1.77>b.y&&touch(b.body,p.x,p.z,radius)||items.some(i=>active(i.body)&&Math.abs(i.y-b.y)<.1&&touch(b.body,i.body.x,i.body.z,.37))){
    swing(b,b.v);b.open=!b.open;continue
   }
   b.v=v;adjust(b)
  }
  for(let b of items){
   if(b!==held&&!b.dy)continue
   let q=b.body
   if(b===held){
    b.v=0;b.dy=Math.min(.19,b.dy+dt*.78)
    for(let k of ['x','z']){
     let old=q[k],delta=(k==='x'?p.x-s*1.03:p.z-c*1.03)-old
     q[k]+=clamp(delta,-.04,.04)
     if(hit(q.x,b.y,q.z,.38,1.18,q)||Math.hypot(q.x-p.x,q.z-p.z)<.61||[1,-1].some(i=>[1,-1].some(j=>ground(q.x+.31*i,b.y,q.z+.31*j)!==b.y)))q[k]=old
    }
    if(Math.hypot(q.x-p.x,q.z-p.z)>1.92)held=null
   }else{
    b.v-=9.81*dt;b.dy=Math.max(0,b.dy+b.v*dt)
    if(!b.dy)b.v=0
   }
   if(b.dy!==q.y-b.y||b.bx!==q.x||b.bz!==q.z){q.y=b.y+b.dy;b.bx=q.x;b.bz=q.z;adjust(b)}
  }
 }
 function tick(elapsed,az){
  time+=Math.min(.15,elapsed)
  while(time>=dt-1e-8){step(az);time-=dt}
  let p=player
  return !!(keys.size||Object.values(pulses).some(v=>v>0)||held&&held.dy<.19||p.v||p.vx||p.vz||Math.abs(p.eye-p.y-1.58)>.001||items.some(b=>b!==held&&b.dy)||doors.some(b=>b.v!==+b.open)||dirty)
 }
 function flush(spread){
  if(!dirty)return false
  for(let b of items)for(let m of house.meta)if(m.userData.flag===b.key)m.position.y=b.dy+m.userData.level*spread
  dirty=false;return true
 }
 place([2.3,0,7.92])
 return {keys,place,step,tick,flush,stop,action,reset,hit,ground,nearest,pulse(k){pulses[k]=11},get player(){return player},get held(){return held}}
}
