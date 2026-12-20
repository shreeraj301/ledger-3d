const F=3.15, rise=F/18, run=.28, toe=4.25, head=toe-18*run, sx=4.7
const poses=[[sx,0,5.24,0],[5.34,0,-2.87,-.045],[0,0,2.64,0],[-3.24,0,-2.3,.71],[-2.52,0,4.93,.65],[-1,0,-2.37,0],[-3.68,F,1.16,.88],[4,F,-3.26,-.7]]
const centers=[[sx,1.67,1.62],[5.5,1.24,-4.4],[0,2.54,0],[-4.45,1.34,-4.5],[-5,1.11,2.7],[-1,1.04,-4.4],[-5.5,4.18,2],[5.9,4.05,-4.5]]
// Units are illustrative metres. Local Y is up. Each mesh batch retains its room and floor.
const T=THREE,V=T.Vector3,PI=Math.PI,clamp=(v,l,h)=>Math.max(l,Math.min(h,v))
function buildHouse(project=0){
let seed=842+project,rand=()=>((seed=seed*16807%2147483647)/2147483647),pick=a=>a[Math.floor(rand()*a.length)]
const root=new T.Group(),batches=new Map(),geos=new Map(),meta=[],materials={},timber=['#bc7944','#80502e','#cf9f6b'][P.palette],honey='#d8a570',pale='#faf0d8',white='#fff8eb',coal='#30342f',brass='#d09443',forest='#537050',stone='#c7c3ae',wall=['#f9efd9','#d6956e','#f2f3ef'][P.palette],ink='#4b3527',corner='#906747',terracotta='#bb5731',ash='#787f70',iy=project===1,shah=project===2,goa=project===3
let area=-1,level=0,flag='',slot='',tint=1
function batch(kind){
 const key=[area,level,flag,kind,slot].join('/')
 if(!batches.has(key))batches.set(key,{area,level,flag,kind,slot,pos:[],norm:[],col:[],uv:[],idx:[]})
 return batches.get(key)
}
function geom(key,fn){if(!geos.has(key))geos.set(key,fn());return geos.get(key)}
const norm=new V(),pt=new V(),color=new T.Color(),mat=new T.Matrix4(),rot=new T.Quaternion(),scale3=new V(),normalMat=new T.Matrix3()
function put(g,x,y,z,w,h,d,c,k='flat',a=0,round=0){
 if(c===brass&&k==='flat')k='metal'
 let b=batch(k),count=b.pos.length/3
 if(typeof a==='number')rot.setFromAxisAngle(new V(0,1,0),a);else rot.copy(a)
 mat.compose(pt.set(x,y,z),rot,scale3.set(w,h,d));normalMat.getNormalMatrix(mat)
 color.set(c).multiplyScalar(tint)
 let {position:P,normal:N,uv:U}=g.attributes
 for(let j=0;j<P.count;j++){
  pt.fromBufferAttribute(P,j);norm.fromBufferAttribute(N,j)
  if(round){
   // Snap the inner ring to each fillet tangent so large panels keep their flat centres.
   pt.multiply(scale3)
   for(const [axis,span] of [['x',w],['y',h],['z',d]])if(Math.abs(pt[axis])<span*.49)pt[axis]=Math.sign(pt[axis])*(span/2-round)
   norm.set(clamp(pt.x,-w/2+round,w/2-round),clamp(pt.y,-h/2+round,h/2-round),clamp(pt.z,-d/2+round,d/2-round))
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
 r=Math.min(r,w*.44,h*.44,d*.44);put(geom(r?'soft':'box',()=>new T.BoxGeometry(1,1,1,...(r?[3,3,3]:[]))),x,y,z,w,h,d,c,k,a,r)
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
 for(let l=0;l<6;l++){let t=l*2.4,b=rand()*.5*s
 put(geom('leaf',()=>new T.OctahedronGeometry(1)),u+Math.sin(t)*b,v+rand()*.48*s,w+Math.cos(t)*b,.15*s,.118*s,.29*s,pick(colors),'flat',t)}
 }}
function tree(x,y,z,h){
 rod(x,y,z,x+.14,y+h*.58,z,h*.042,ink,'wood',.52)
 for(let j=0;j<7;j++){let a=j*2.4,l=h*(.14+rand()*.14),u=x+Math.cos(a)*l,v=y+h*(.61+rand()*.27),w=z+Math.sin(a)*l
 rod(x+.08,y+h*.34,z,u,v,w,h*.019,corner,'wood',.32);crown(u,v,w,h*.164)
 if(!x){for(let k=0;k<15;k++){
 const b=k*2.4,dx=Math.sin(b)*.49,dz=Math.cos(b)*.49
 egg(u+dx,v-.27,w+dz,.042,.021,.167,pick(['#628539','#b1ac3a','#405f35']),b,0)
 if(!(k%6))egg(u+dx,v-.384,w+dz,.058,.103,.064,'#d8962b',b,0)
 }}}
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
 for(let k=0;k<8;k++){
  const px=hinge+.06+(k+.5)*(w-.12)/8
  wood(px,y+1.126,z+.035,(w-.12)/8-.006,2.22,.011,['#d19a61','#cb9258','#c98b55','#d49a61'][k%4])
 }
 for(let zOffset of [-.054,.054]){
  box(x+w/2-.21,y+1.03,z+zOffset,.078,.54,.026,ink)
  for(let v of [.848,1.212])rod(x+w/2-.21,y+v,z+zOffset,x+w/2-.21,y+v,z+zOffset*2,.017,brass,'metal')
  rod(x+w/2-.21,y+.81,z+zOffset*2,x+w/2-.21,y+1.25,z+zOffset*2,.021,brass,'metal')
 }
 for(let i=1;i<8;i++)wood(hinge+.06+i*(w-.12)/8,y+1.13,z,.009,2.2,.072,corner)
 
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
 const fins=[12,9,16][P.facade||0]
 for(let i=0;i<fins;i++)wood(3.78+i*2.72/(fins-1),level*F+1.475,6.65,.058,2.95,[.14,.28,.41][P.facade||0],timber,P.facade===1?.57:0)
 if(P.facade===2){wood(-2.76,level*F+2.79,6.92,7.67,.127,1.15);for(let j=0;j<4;j++)wood(-6.48+j*2.46,level*F+1.43,7.36,.08,2.86,.08)}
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
for(let i=0;i<3;i++) box(5.47,.74+i*.066,-5.66,1.63-i*.26,.066,.54-i*.045,pale,'stone')
for(let j=0;j<27;j++){
 let t=j/26
 egg(4.37+t*2.2,2.4-.31*Math.abs(Math.sin(t*2*PI)),-5.14,.05,.062,.05,j%4?'#ed9220':'#fff2b7',0,0)
}
for(let x of [4.35,6.59]){
 for(let y of [.78,.9,2.26,2.36])disk(x,y,-5.61,.114,.047,brass)
 disk(x,.86,-5.27,.098,.28,brass,'flat',.6)
 egg(x,1.08,-5.27,.044,.111,.045,'#ffd87e')
}
for(let x of [3.91,7.03]){
 rod(x,1,-5.37,x,2.94,-5.37,.012,brass)
 disk(x,1,-5.37,.16,.085,brass,'flat',.45);egg(x,1.09,-5.37,.04,.095,.04,'#ffbf5e')
}
for(let x of [4.62,4.69,6.25,6.32])box(x,.019,-3.88,.022,.005,1.09,honey)
disk(5.47,.94,-5.62,.205,.065,brass)
disk(5.47,1.08,-5.62,.114,.23,brass,'flat',.41)
disk(5.47,1.22,-5.62,.071,.095,brass,'flat',3.4)
disk(5.47,1.285,-5.62,.265,.038,brass)
egg(5.47,1.394,-5.62,.057,.138,.058,'#ffd377')
for(let j=0;j<24;j++){
 let a=j*PI/12,x=Math.cos(a),y=Math.sin(a),b=(j+1)*PI/12
 rod(5.47+x*.214,1.66+y*.214,-6.06,5.47+x*.533,1.66+y*.533,-6.06,.014,brass)
 egg(5.47+x*.557,1.66+y*.557,-6.06,.031,.031,.031,brass)
 for(let r of [.22,.437,.598])rod(5.47+x*r,1.66+y*r,-6.06,5.47+Math.cos(b)*r,1.66+Math.sin(b)*r,-6.06,.018,brass)
}
box(5.47,.008,-3.88,1.82,.016,1.09,terracotta,'linen')
flag='divide';area=0
partition(5.99,3.53,.14,2.5);partition(6.94,2.28,1.9,.14)
partition(6.22,4.78,.46,.14);partition(7.71,4.78,.4,.14)
door(6.98,4.78,1.06,'Powder room',1)
flag='';bath(6.5,2.68)
join(.88,5.67,.44,1.13,.46);pot(-.09,5.75,1.22)
// Continuous 18 rise stair. Open lower risers, full-height guards.
slot='step'
for(let i=0;i<18;i++){
 let y=(i+1)*rise,z=toe-(i+.5)*run
 floors.push({...rect(sx,z,1.6,run),y,area,step:i})
 wood(sx,y-.03,z,1.6,.06,run,timber,0,.008)
 if(i>=9)wood(sx,y-(rise+.06)/2,z+run/2-.016,1.6,rise-.06,.032,corner)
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
// Cut edges, tactile joinery and a courtyard in its neighbourhood.
level=0;area=-1;flag='trim'
box(0,-.65,0,19.73,.18,17.33,corner,'wood',0,.078)
box(0,-.55,0,19.67,.025,17.27,brass)
box(0,-.755,0,19.34,.064,17.04,ink,'wood')
for(let i=0;i<16;i++)box(-7+i*.13,-.642,8.674,.018,i%5?.04:.106,.012,pale)
flag='';area=0;slot='step'
for(let i=0;i<18;i++){
 let y=(i+1)*rise,z=toe-(i+.5)*run
 wood(sx,y+.002,z+.105,1.45,.004,.008,corner)
 for(let x of [4.03,5.37])disk(x,y+.002,z-.067,.018,.006,brass,'metal',1,8)
}
slot='';area=3
for(let j=0;j<4;j++){
 let x=-3.8+.123*j
 disk(x,1.12,-4.09,.052,.24,[pale,honey,forest,white][j],'stone',.93,12)
 disk(x,1.26,-4.09,.055,.04,timber,'wood',1,12)
}
for(let j=0;j<2;j++)for(let i=0;i<9;i++)box(-5.81+i*.325,1.16+.332*j,-6.29,.317,.322,.025,pick(['#84a796','#709785','#a2b7a0']),'stone')
area=5
for(let j of [-1,1])for(let i of [-1,1]){
 let x=-.95+i*.46,z=-4.4+.31*j
 disk(x,.791,z,.115,.012,'#abc2b0','stone')
 for(let k of [-1,1])box(x+k*.208,.77,z,.017,.017,.24,brass,'metal')
 disk(x+.14,.85,z-j*.19,.045,.18,'#86ab9d','glass',1.15,10)
}
area=4
for(let z of [.44,4.24])for(let j=0;j<44;j++)box(-5.93+j*.063,.012,z,.021,.008,.142,white,'linen',.07*Math.sin(j))
for(let i=0;i<4;i++){
 disk(-4+i*.16,.69,-1.62,.073,.32,pick([white,terracotta,forest]),'stone',.62)
 disk(-4+i*.16,.89,-1.62,.043,.08,corner,'wood')
}
area=1;flag='existing'
for(let i=0;i<4;i++)box(5.05,.769+i*.014,-3.94,.32,.013,.23,i%2?white:honey,'flat',.12*i)
disk(6.37,.832,-4.03,.062,.149,forest,'stone')
rod(6.37,.79,-4,6.42,1.02,-3.98,.009,brass)
flag='proposal'
for(let i=0;i<32;i++){
 const a=PI*i/16
 egg(5.47+Math.sin(a)*.32,.023,-3.88+Math.cos(a)*.32,.035,.012,.066,i%2?pale:brass,a,0)
}
flag='';area=2
for(let j of [-1,1]){
 box(0,.003,j*1.567,3.17,.006,.032,ink)
 box(j*1.567,.003,0,.032,.006,3.17,ink)
 for(let i=0;i<17;i++)box(j*1.567,.007,-1.5+i*.18,.034,.006,.014,brass)
}
for(let j=0;j<23;j++){
 let a=j*2.42,r=.34+rand()*.97
 egg(Math.sin(a)*r,.009,Math.cos(a)*r,.033,.009,.088,pick([honey,forest,'#b79b34']),a+.89,0)
}
level=1;area=6
for(let i=0;i<8;i++)box(-5.78,F+.74,1.674+i*.044,2.02,.006,.008,pale,'linen')
area=7
wood(6.79,F+.632,-4.66,1.47,.055,.328,honey)
disk(6.44,F+.776,-4.66,.068,.23,forest,'stone',.75)
disk(6.44,F+.91,-4.66,.038,.047,brass,'metal')
area=-1;level=0;flag='facade'
for(let j=0;j<2;j++){
 box(0,F*(j+1)-.14,6.64,16.46,.17,.78,pale,'stone')
 wood(0,F*(j+1)-.234,6.64,16.46,.042,.78,corner)
 for(let i=0;i<26;i++)wood(-7.93+i*.635,F*(j+1)-.29,6.73,.076,.08,.65,timber)
 for(let x of [-7.16,1.28,3.31,7.27]){
  wood(x,j*F+1.9,6.54,.183,.49,.072,ink)
  box(x,j*F+1.92,6.6,.103,.32,.093,'#ffdb88','lamp')
 }
}
flag='site'
// Brass reveal and stepped porch, visible when entering from the lane.
for(let x of [1.53,3.07]){
 wood(x,1.22,6.55,.08,2.44,.12,corner)
 box(x,1.22,6.62,.018,2.32,.018,brass)
}
wood(2.3,2.44,6.55,1.62,.08,.12,corner)
box(2.3,.012,6.76,1.45,.024,.48,ash,'stone')
box(2.3,.015,7.27,1.26,.028,.52,'#bd9061','linen')
for(let i=0;i<25;i++)box(1.715+i*.049,.031,7.27,.013,.006,.484,i%4?corner:ink)
for(let x of [.74,3.87])plant(x,-.18,7.12,1.55)
for(let i=0;i<6;i++){
 let x=1.745+i*.22
 rod(x,2.75,7.47,x,2.93,7.47,.008,ink)
 disk(x,2.71,7.47,.065,.118,'#f7c462','lamp',.46,10)
}
// Driveway, planted forecourt, open slatted gate, brass lanterns and street verge.
for(let side of [-1,1]){
 box(9.87*side,.54,0,.2,1.5,17.54,wall,'stone')
 box(9.87*side,1.31,0,.24,.065,17.54,corner,'stone')
}
box(0,.48,-8.65,19.74,1.4,.22,wall,'stone')
for(let [x,w] of [[-4.43,10.83],[6.72,6.28]]){
 box(x,.263,8.63,w,.94,.23,wall,'stone')
 wood(x,.76,8.63,w,.065,.256,corner)
 for(let j=0;j<Math.floor(w/.17);j++)wood(x-w/2+.07+j*.17,1.01,8.63,.058,.5,.092,timber,.34)
 wood(x,1.26,8.63,w,.038,.11,ink)
}
for(let x of [.99,3.61]){
 box(x,.74,8.65,.37,1.95,.37,wall,'stone')
 box(x,1.88,8.65,.23,.34,.23,'#ffe391','lamp')
 for(let y of [1.73,2.075])box(x,y,8.65,.32,.06,.32,ink)
}
for(let j=0;j<6;j++)box(2.3,-.024,8.79+.48*j,2.48,.04,.454,'#cbb89b','stone')
floors.push({x:2.3,z:10,w:2.12,d:3,y:0,area:2})
box(0,-.23,9.9,21,.21,2.6,'#c5c2ac','stone')
for(let i=-6;i<=6;i++)box(i*1.62,-.075,11.09,1.59,.116,.23,pale,'stone')
for(let x of [-8.4,-5.8,6.67,9.15]){
 disk(x,.155,9.65,.39,.57,'#bd653f','stone',1.3)
 for(let i=0;i<22;i++){
 let a=i*2.4,r=.37+.48*rand()
 egg(x+Math.sin(a)*r,.65+rand()*.41,9.65+Math.cos(a)*r,.33,.26,.31,i%5?'#657d40':'#b05552',a,0)
 }
}
flag='horizon'
box(0,-.31,0,110,.16,110,'#93a379','stone')
box(0,-.193,14.12,100,.056,6.2,'#908e81','stone')
for(let i=-9;i<10;i++)box(i*3,-.16,14,1.42,.02,.084,pale)
for(let j=0;j<18;j++){
 let a=j*PI/9,r=23+rand()*5,x=Math.sin(a)*r,z=Math.cos(a)*r,h=3+rand()*6
 box(x,h/2-.19,z,7.6,h,6.8,pick(['#decba8','#cfb89b','#e9e4ca']),'stone')
 box(x,h-.14,z,7.8,.18,7,white,'stone')
 for(let y=1;y<h-1;y+=2.48)for(let u of [-2,0,2]){
  box(x+u,y,z-Math.sign(z)*3.405,1.26,1.29,.075,'#657970')
  box(x-Math.sign(x)*3.805,y,z+u,.066,1.29,1.26,'#657970')
 }
 const tx=x*.72,tz=z*.72
 if(tz>10&&tz<17)continue
 rod(tx,-.24,tz,tx+.22,h*.75,tz,.21,corner,'wood',.46)
 for(let k=0;k<16;k++)egg(tx+Math.sin(k*2.4)*1.66,h*.7+rand()*2.16,tz+Math.cos(k*2.4)*1.66,1.48,1.5,1.38,pick(['#6c803e','#91a366','#4e713e','#8fa04a']),k,0)
}
flag=''

return {floors,solids,doors,items}
}

const layout=project===0?residence():null
for(let [key,b] of batches){
 let g=new T.BufferGeometry()
 for(let [name,data,n] of [['position',b.pos,3],['normal',b.norm,3],['color',b.col,3],['uv',b.uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(data,n))
 g.setIndex(b.idx);g.computeBoundingSphere()
 let mkey=b.kind+b.slot
 if(!materials[mkey]){
 let opts={vertexColors:true,side:T.FrontSide,map:textures[b.kind]||null}
 let mat=b.kind==='shade'?new T.MeshBasicMaterial({...opts,transparent:true,depthWrite:false,opacity:.63}):new T.MeshStandardMaterial({...opts,roughness:b.kind==='wood'?.63:.88,metalness:.015})
 if(b.kind==='metal'){mat.roughness=.32;mat.metalness=.41}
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
 const active=b=>b.variant==='existing'?!showPuja():b.flag!=='existing'&&b.flag!=='proposal'||b.flag===(showPuja()?'proposal':'existing')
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
  for(let b of doors){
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
  let b=key?doors.find(t=>t.key===key):nearest(az)
  if(!b||!active(b.body))return
  if(b.angle)b.open=!b.open
  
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

const textures={},modes=['Dollhouse','Exterior','Floor plan','Exploded','Section','Walk','Focus','Presentation'],skies=['Morning','Daylight','Golden hour','Evening'],qualityNames=['Auto','Ultra','High','Balanced','Lightweight']
let project=0,mode=0,sunTime=1,current=-1,upper=false,tagged=true,quality=0,clean=false,night=false,finishes={},section=.4,help=false
let entryWalk=false,roomLight=false
const originalAnchors=[ [4,1.67,1.62],[4,1.24,-2.53],[0,2.54,0],[-4,1.34,-2.42],[-3.82,1.11,1.87],[0,1.04,-3],[-4.08,4.18,1.05],[4.1,4.05,-3.12] ]
const anchors=new Proxy(originalAnchors,{get:(a,k)=>(project?a:centers)[k]})
const labelNames=()=>project===1?['Bedroom','Workroom','Lounge','Kitchen','Living room','Dining']:['Staircase',showPuja()?'Puja room':'Study','Courtyard','Kitchen','Living room','Dining','Bedroom','Bathroom']

