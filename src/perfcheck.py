import os
from check import *
with sync_playwright() as p:
 b=launch(p);t=page(b,1280,800);t.context.set_offline(True);initial(t)
 t.emulate_media(reduced_motion='no-preference')
 t.wait_for_timeout(500)
 print('benchmark',t.evaluate("""async()=>{let cv=document.querySelector('canvas'),gl=cv.getContext('webgl2'),dg=gl.getExtension('WEBGL_debug_renderer_info');let t=performance.now(),f=engine.stats().frames;await new Promise(resolve=>{function tick(){if(performance.now()-t>3700)return resolve();engine.orbit(.035,0);requestAnimationFrame(tick)}tick()});return {GPU:dg&&gl.getParameter(dg.UNMASKED_RENDERER_WEBGL),fps:(engine.stats().frames-f)*1000/(performance.now()-t),ratio:engine.stats().ratio, motionScale:engine.stats().dragRatio}}"""))
 t.wait_for_timeout(2400);print(t.evaluate('engine.stats()'));t.wait_for_timeout(500);print(t.evaluate('engine.stats().frames'))
 b.close()
