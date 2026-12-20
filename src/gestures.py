import os
from check import *
with sync_playwright() as p:
 b=launch(p);t=b.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,reduced_motion='reduce')
 t.set_default_timeout(9000);t.context.set_offline(True);errors=[];t.on('pageerror',lambda e:errors.append(str(e)))
 initial(t);c=t.context.new_cdp_session(t)
 def event(typ,pts): c.send('Input.dispatchTouchEvent',{'type':typ,'touchPoints':[dict(x=x,y=y,id=i) for i,(x,y) in enumerate(pts)]})
 def get():return t.evaluate('engine.stats().position')
 before=get();event('touchStart',[(45,470)]);event('touchMove',[(112,431)]);event('touchMove',[(182,430)]);event('touchEnd',[]);t.wait_for_timeout(450);after=get();assert before['az']!=after['az'],(before,after)
 print('orbit',after)
 event('touchStart',[(84,488),(286,488)]);event('touchMove',[(49,482),(333,482)]);event('touchEnd',[]);t.wait_for_timeout(480)
 print('pinch',get());assert get()['w']<after['w']
 t.locator('[data-a=restore3]').tap();t.wait_for_timeout(450);t.locator('[data-a=pick0]').tap();assert t.evaluate('current===0')
 t.locator('[data-a=unpick]').tap();assert t.evaluate('current===-1')
 t.locator('[data-a=controls]').tap();t.locator('[data-a=testOrbit]').tap()
 assert 'Reduced motion' in t.locator('dialog').inner_text()
 print('taps, reduced-motion guard',errors);assert not errors
 t.close();b.close()
