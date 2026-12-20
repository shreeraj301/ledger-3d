import os
from preview import *
url=P('../index.html').absolute().as_uri()
def initial(t):
 t.goto(url);t.wait_for_function('engine.stats().frames>0 || document.querySelector(".lost")');t.wait_for_timeout(300)
def shot(t,n):
 t.wait_for_timeout(420);t.screenshot(path=n+'.jpg',quality=92)
if __name__=='__main__':
 with sync_playwright() as p:
  b=launch(p);t=page(b);initial(t)
  for w,h in [(1440,900),(390,844),(1280,720),(768,1024)]:
   t.set_viewport_size({'width':w,'height':h});shot(t,'home'+str(w))
  b.close()
