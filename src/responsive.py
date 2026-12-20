import os
from check import *
with sync_playwright() as p:
 b=launch(p);t=page(b);initial(t)
 for w,h in [(320,680),(390,844),(768,1024),(820,520),(1024,768),(1280,720),(1440,900),(1920,1080)]:
  t.set_viewport_size({'width':w,'height':h})
  print(w,t.evaluate("""()=>{let issues=[];for(let x of Object.keys(pages)){
   go(x)
   if(document.documentElement.scrollWidth>innerWidth+1)issues.push([x,document.documentElement.scrollWidth])
   if(x=='desk'){act('sheet5');act('compare');if(document.documentElement.scrollWidth>innerWidth+1)issues.push('compare')}
   if(x==='overview'){let boxes=['header nav','.right','.identity','.bottom3','.camRail'].map(x=>document.querySelector(x).getBoundingClientRect()).filter(r=>r.width>0);for(let [i,q] of boxes.entries())for(let [j,l] of boxes.entries())if(i<j&&Math.min(q.right,l.right)>Math.max(q.left,l.left)&&Math.min(q.bottom,l.bottom)>Math.max(q.top,l.top))issues.push('overlap'+i+j)}
  };return issues}"""))
  if w in (390,1440):
   for k in ['desk','fees','rooms','handover','projects','reviews','history','meeting','changes']:
    t.evaluate("x=>go(x)",k);t.screenshot(path=f'r{k}{w}.jpg',quality=85)
 b.close()
