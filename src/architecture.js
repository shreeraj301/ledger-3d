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
function sofa(x,z,n,dir=1,c='#eedfc6'){
 let l=n*1.04
 shade(x,.002,z,2.42,l+1.15)
 box(x,.28,z,1.14,.36,l+.23,c,'linen',0,.1);box(x-.48*dir,.62,z,.25,.78,l+.2,c,'linen',0,.1)
 for(let i=0;i<n;i++){
 let u=z-l/2+.52+i*1.04
 box(x+.1*dir,.51,u,.88,.24,1.03,c,'linen',0,.102);box(x-.29*dir,.84,u,.29,.68,1.01,white,'linen',0,.13)
 if(i!=1)box(x-.047*dir,.83,u+.09,.23,.54,.55,i?forest:'#cd7647','linen',new T.Quaternion().setFromEuler(new T.Euler(.13,.1,.21*dir)),.107)
 }
 for(let t of [-1,1])box(x,.61,z+t*(l/2+.06),1.12,.53,.145,c,'linen',0,.066)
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
chair(-2.31,.38,.06,-.7,corner)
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
 box(-4,3.16,1.72,3.68,.05,4.76,'#c3a27b','linen')
 wood(-4.11,3.42,1.2,2.71,.45,3.34,corner);box(-4.11,3.78,1.2,2.68,.32,3.32,white,'linen',0,.135)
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
return {root,meta,materials}
}
