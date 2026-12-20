async function gallery(){
 const gallery=document.createElement('div')
 gallery.style.cssText='position:fixed;inset:0;z-index:200;display:grid;grid-template-columns:repeat(4,1fr);background:#eeefe5;overflow:auto;align-content:start'
 document.body.append(gallery)
 app.style.cssText='height:490px;width:860px'
 const start=performance.now()
 for(let j=0;j<20;j++){
  current=j<8?(j===5?4:j===6?1:-1):j<16?j-8:j===16?1:-1
  mode=j<7?j:j===17?1:j===18?3:j===19?5:0
  if(j===19){current=4;entryWalk=true}
  upper=current>=6;sunTime=j%4;hour=[8,12,17,20][sunTime];clean=j===7;compare=j===16
  engine.fit(mode,true);draw();engine.invalidate()
  await new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)))
  const c=document.createElement('canvas');c.width=600;c.height=342;c.style.cssText='position:relative;height:auto;width:100%;background:'+getComputedStyle($('.stage')).backgroundImage
  c.getContext('2d').drawImage($('#world canvas'),0,0,600,342);gallery.append(c)
 }
 gallery.insertAdjacentHTML('beforeend','<p>20 views · '+Math.round(performance.now()-start)+'ms</p>')
}
gallery()
