import os
from check import *
import json, time
with sync_playwright() as p:
 b=launch(p);t=page(b,1280,800);errs=[];t.on('pageerror',lambda e:errs.append(str(e)));t.context.set_offline(True);initial(t)
 t.evaluate("quality=4;engine.resize();engine.invalidate()")
 def stats():return t.evaluate("engine.stats()")
 def click(a):t.locator(('dialog[open] ' if t.locator('dialog[open]').count() else 'main ')+f'[data-a="{a}"]:visible').first.click()
 def keys(k):t.keyboard.press(k)
 t.wait_for_timeout(700)
 a=stats()
 t.mouse.move(180,535);t.mouse.down();t.mouse.move(417,450,steps=6);t.mouse.up()
 t.wait_for_timeout(450);b1=stats()
 print(a,b1);assert abs(a['position']['az']-b1['position']['az'])>.1
 t.mouse.wheel(0,-270);t.wait_for_timeout(500);assert stats()['position']['w']<b1['position']['w']
 t.mouse.down(button='right');t.mouse.move(620,456,steps=2);t.mouse.up(button='right');t.wait_for_timeout(300)
 print('Orbit wheel pan',stats()['position'])
 keys('Home');t.wait_for_timeout(500)
 assert abs(stats()['position']['az']-.55)<.001
 for m in [1,3,4,2,0]:
  click('viewlist');click('mode'+str(m));t.wait_for_timeout(330);assert t.evaluate('mode')==m
  if m==4:
   t.locator('.slider3 input').focus();keys('ArrowRight');assert t.evaluate('section')>.4
 print('modes pass')
 click('roomlist');click('pick4');click('mode5');t.wait_for_timeout(320)
 before=stats()['position'];keys('w');t.wait_for_timeout(320);assert stats()['position']['x']!=before['x']
 click('mode6');click('unpick');click('restore3')
 click('clean');keys('Escape');assert not t.evaluate('clean')
 click('theme');click('sky');click('light3');shot(t,'darktest')
 click('theme');click('sky');click('light1');click('tagged')
 t.wait_for_timeout(1000);frames=stats()['frames'];t.wait_for_timeout(850);print('idle frames',stats()['frames']-frames)
 print('Scene stats',stats())
 t.emulate_media(reduced_motion='no-preference');t.evaluate("quality=0;engine.resize();engine.invalidate()")
 t.wait_for_timeout(550)
 print('benchmark',t.evaluate("""async()=>{let cv=document.querySelector('canvas'),gl=cv.getContext('webgl2'),dg=gl.getExtension('WEBGL_debug_renderer_info');let t=performance.now(),f=engine.stats().frames;await new Promise(resolve=>{function tick(){if(performance.now()-t>3700)return resolve();engine.orbit(.035,0);requestAnimationFrame(tick)}tick()});return {GPU:dg&&gl.getParameter(dg.UNMASKED_RENDERER_WEBGL),fps:(engine.stats().frames-f)*1000/(performance.now()-t),ratio:engine.stats().ratio}}"""))
 print('errors',errs)
 b.close()
