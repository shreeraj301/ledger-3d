import os
from check import *
with sync_playwright() as p:
 b=launch(p);t=page(b,1200,780);initial(t)
 for i,s in enumerate(['focusRoom(0)','focusRoom(1);act("proposed")','setView(5)','setView(6)','setView(2)','setView(3)','setView(4)','setView(1)','setView(0);act("floor")','act("floor");act("light3")','act("light1");act("proj1")','act("proj2");setView(1)','act("proj3");setView(1)']):
  t.evaluate('()=>{'+s+'}');shot(t,'mode'+str(i));print(i,t.evaluate('engine.stats().triangles'))
 b.close()
