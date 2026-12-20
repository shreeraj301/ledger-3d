// Canvas renderer for browsers without accelerated WebGL. Shares the house, camera, raycasting and material selections.
function canvasRenderer(canvas){
 const ctx=canvas.getContext('2d'),vp=new T.Matrix4(),mvp=new T.Matrix4(),lamp=new T.OrthographicCamera(-15,15,15,-15,.1,65)
 const side=960,shadow=new Float32Array(side*side)
 const frustum=new T.Frustum()
 let ratio=1,W,H,pixels,depth,stamp='',matrix=new T.Matrix4(),mat=new T.Matrix4()
 const gamma=x=>255*Math.pow(Math.max(0,x),.46)
 function draw(mesh,camera,sh){
  let w=sh?side:W,h=sh?side:H,buffer=sh?shadow:depth,attrs=mesh.geometry.attributes,
  pts=attrs.position.array,norm=attrs.normal.array,col=attrs.color.array,idx=mesh.geometry.index.array,
  tint=mesh.material.color,kind=mesh.userData.kind,plane=mode===4
  if(kind==='shade'||kind==='glass'||sh&&mesh.userData.flag==='horizon')return
  if(!sh&&!frustum.intersectsObject(mesh))return
  let m=mvp.multiplyMatrices(vp,mesh.matrixWorld).elements,light=lamp.position,
  len=light.length(),lx=light.x/len,ly=light.y/len,lz=light.z/len
  let v=mesh.userData.proj??=new Float32Array(pts.length*4/3)
  for(let i=0,j=0;i<pts.length;i+=3,j+=4){
   let x=pts[i],y=pts[i+1],z=pts[i+2]
   v[j]=m[0]*x+m[4]*y+m[8]*z+m[12];v[j+1]=m[1]*x+m[5]*y+m[9]*z+m[13]
   v[j+2]=m[2]*x+m[6]*y+m[10]*z+m[14];v[j+3]=m[3]*x+m[7]*y+m[11]*z+m[15]
  }
  const colourKey=hour+':'+tint.getHex()
  if(!sh&&mesh.userData.colourKey!==colourKey){
    mesh.userData.colourKey=colourKey;mesh.userData.pigment=new Uint32Array(idx.length/3)
  }
  const pigment=mesh.userData.pigment
  let rgb=0
  function tri(ax,ay,az,bx,by,bz,cx,cy,cz){
   let dx=bx-ax,dy=by-ay,ex=cx-ax,ey=cy-ay,det=dx*ey-dy*ex
   if(det>=-.0001)return
   let x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),x1=Math.min(w-1,Math.floor(Math.max(ax,bx,cx)))
   let y0=Math.max(0,Math.ceil(Math.min(ay,by,cy))),y1=Math.min(h-1,Math.floor(Math.max(ay,by,cy)))
   if(x0>x1||y0>y1)return
   let dz=bz-az,ez=cz-az
   const ds=ey/det,dt=-dy/det,dzdx=ds*dz+dt*ez
   for(let y=y0;y<=y1;y++){
    let s=((x0-ax)*ey-(y-ay)*ex)/det,t=((y-ay)*dx-(x0-ax)*dy)/det
    let first=0,last=x1-x0
    if(ds>0)first=Math.max(first,(-s-.000001)/ds)
    else if(ds<0)last=Math.min(last,(-s-.000001)/ds)
    else if(s<-.000001)continue
    if(dt>0)first=Math.max(first,(-t-.000001)/dt)
    else if(dt<0)last=Math.min(last,(-t-.000001)/dt)
    else if(t<-.000001)continue
    if(ds+dt<0)first=Math.max(first,(1.000001-s-t)/(ds+dt))
    else if(ds+dt>0)last=Math.min(last,(1.000001-s-t)/(ds+dt))
    else if(s+t>1.000001)continue
    first=Math.ceil(first)
    let z=az+s*dz+t*ez+dzdx*first
    for(let x=first,p=y*w+x0+first;x<=last;x++,p++,z+=dzdx){
     if(z<buffer[p]){buffer[p]=z;if(!sh)pixels[p]=rgb}
    }
   }
  }
  for(let i=0;i<idx.length;i+=3){
   let a=idx[i],b=idx[i+1],c=idx[i+2],ai=a*4,bi=b*4,ci=c*4,an=a*3
   let da=v[ai+3],db=v[bi+3],dc=v[ci+3]
   if(Math.max(da,db,dc)<.045)continue
   if(da>0&&db>0&&dc>0){
    if(v[ai]<-da&&v[bi]<-db&&v[ci]<-dc||v[ai]>da&&v[bi]>db&&v[ci]>dc||v[ai+1]<-da&&v[bi+1]<-db&&v[ci+1]<-dc||v[ai+1]>da&&v[bi+1]>db&&v[ci+1]>dc)continue
    if((v[bi]*da-v[ai]*db)*(v[ci+1]*da-v[ai+1]*dc)<=(v[ci]*da-v[ai]*dc)*(v[bi+1]*da-v[ai+1]*db))continue
   }
   if(!sh){
    if(pigment[i/3])rgb=pigment[i/3];else{
    let nx=(norm[an]+norm[b*3]+norm[c*3])/3,ny=(norm[an+1]+norm[b*3+1]+norm[c*3+1])/3,nz=(norm[an+2]+norm[b*3+2]+norm[c*3+2])/3,sun=Math.max(0,lx*nx+ly*ny+lz*nz)
    let shade=.79+.096*ny+.053*nz-.033*nx+.218*sun
    const bn=b*3,cn=c*3
    let r=gamma((col[an]+col[bn]+col[cn])/3*tint.r)*shade,g=gamma((col[an+1]+col[bn+1]+col[cn+1])/3*tint.g)*shade,u=gamma((col[an+2]+col[bn+2]+col[cn+2])/3*tint.b)*shade
    if(sunTime===3){let f=kind==='lamp'?2:.6+.21*Math.max(0,1-Math.abs(pts[an]+2)/4);let pool=Math.max(0,1-Math.hypot(pts[an]+1,pts[an+2]+4.4)/3,1-Math.hypot(pts[an]-5.5,pts[an+2]+5.4)/2.2);r*=f*.96+pool*.37;g*=f+pool*.16;u*=f*1.23}
    else if(sunTime!==1){r*=1+.13*sun;g*=.97;u*=.92-.19*sun}
    pigment[i/3]=rgb=0xff000000|Math.min(255,r)|Math.min(255,g)<<8|Math.min(255,u)<<16
    }
   }
   if(plane&&Math.min(pts[an+2],pts[b*3+2],pts[c*3+2])>section)continue
   if(Math.min(da,db,dc)<.045||plane&&Math.max(pts[an+2],pts[b*3+2],pts[c*3+2])>section){
    let poly=[]
    for(let j of [ai,bi,ci]){
     let k=j===ai?ci:j===bi?ai:bi
     let D=plane?section-pts[j/4*3+2]:v[j+3]-.045,E=plane?section-pts[k/4*3+2]:v[k+3]-.045
     if((D>=0)!==(E>=0)){
      let t=D/(D-E),d=v[j+3]+(v[k+3]-v[j+3])*t
      let val=n=>(v[j+n]+(v[k+n]-v[j+n])*t)/d
      poly.push([(1+val(0))*w/2,(1-val(1))*h/2,val(2)])
     }
     if(D>=0)poly.push([(1+v[j]/v[j+3])*w/2,(1-v[j+1]/v[j+3])*h/2,v[j+2]/v[j+3]])
    }
    for(let j=2;j<poly.length;j++)tri(...poly[0],...poly[j-1],...poly[j])
   }else tri((1+v[ai]/da)*w/2,(1-v[ai+1]/da)*h/2,v[ai+2]/da,(1+v[bi]/db)*w/2,(1-v[bi+1]/db)*h/2,v[bi+2]/db,(1+v[ci]/dc)*w/2,(1-v[ci+1]/dc)*h/2,v[ci+2]/dc)
  }
 }
 let cw,ch,frame,previousRender=''
 function size(w,h){cw=w;ch=h}
 function render(S,cam){
  let scale=Math.min(ratio,Math.sqrt(1550000/(cw*ch)))
  let w=Math.ceil(cw*scale),h=Math.ceil(ch*scale)
  if(w!==W||h!==H){canvas.width=W=w;canvas.height=H=h;frame=ctx.createImageData(W,H);pixels=new Uint32Array(frame.data.buffer);depth=new Float32Array(W*H)}
  S.updateMatrixWorld()
  let meshes=[],key=[mode,hour,section]
  S.traverseVisible(m=>{if(m.isMesh&&m.userData.kind){meshes.push(m);key.push(m.id,m.position.y.toFixed(2),m.scale.y,m.rotation.y,m.position.x,m.position.z)}})
  const frameKey=[W,H,showPuja(),JSON.stringify(finishes),...cam.projectionMatrix.elements,...cam.matrixWorldInverse.elements,key.join()].join('|')
  if(previousRender===frameKey)return
  previousRender=frameKey
  depth.fill(2);pixels.fill(0)
  let fast=ratio<.77
  lamp.position.copy(S.children.find(m=>m.isDirectionalLight).position);lamp.position.setLength(29)
  if(stamp!==key.join()&&!fast){
   lamp.lookAt(0,1,0);lamp.updateMatrixWorld();shadow.fill(2)
   vp.multiplyMatrices(lamp.projectionMatrix,lamp.matrixWorldInverse)
   matrix.copy(vp);for(let m of meshes)draw(m,lamp,true)
   stamp=key.join()
  }
  vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
  frustum.setFromProjectionMatrix(vp);for(let m of meshes)draw(m,cam,false)
  if(!fast){
   let M=mat.copy(vp).invert().premultiply(matrix).elements
   let delta=cam.isPerspectiveCamera?.006:.013,steps=[1,W,W+1,W-1]
   for(let y=0,p=0;y<H;y++)for(let x=0;x<W;x++,p++){
    let z=depth[p];if(z===2)continue
    let u=x*2/W-1,v=1-y*2/H,d=M[3]*u+M[7]*v+M[11]*z+M[15]
    let sx=((1+(M[0]*u+M[4]*v+M[8]*z+M[12])/d)*side/2)|0,sy=((1-(M[1]*u+M[5]*v+M[9]*z+M[13])/d)*side/2)|0,sz=(M[2]*u+M[6]*v+M[10]*z+M[14])/d-.0025
    let occ=0
    if(sx>0&&sx<side-1&&sy>0&&sy<side-1)for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++)occ+=shadow[(sy+j)*side+sx+k]<sz?1:0
    let ao=0
    for(let i=1;i<12;i*=2)for(let j=0;j<4;j++){
     let t=i*steps[j],a=z-depth[p-t],b=z-depth[p+t]
     if(a+b>.00008&&a>0&&a<delta*2)ao+=1/(1+a/delta)
     if(a+b>.00008&&b>0&&b<delta*2)ao+=1/(1+b/delta)
    }
    let f=.994-occ*.026-Math.min(.28,ao*.023)+(((x*179+y*613+x*y*19)&127)/128-.5)*.015,c=pixels[p]
    pixels[p]=0xff000000|Math.min(255,(c&255)*f)|Math.min(255,(c>>8&255)*f)<<8|((c>>16&255)*Math.min(1,f+occ*.005))<<16
   }
  }
  ctx.putImageData(frame,0,0)
 }
 return {software:true,render,setSize:size,setPixelRatio:r=>ratio=r,setClearColor(){},shadowMap:{},info:{render:{}},getContext:()=>({isContextLost:()=>false,getExtension:()=>null})}
}

