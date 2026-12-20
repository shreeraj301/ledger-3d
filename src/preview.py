import os
from pathlib import Path as P
from playwright.sync_api import sync_playwright
import sys
def launch(p):
 return p.chromium.launch(executable_path=os.environ.get('CHROME_PATH'),args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
def page(b,w=1440,h=900):
 t=b.new_page(viewport={'width':w,'height':h},reduced_motion='reduce')
 t.on('pageerror',lambda e:print('ERROR',str(e)[:320]))
 t.on('console',lambda e: print(e.type,e.text[:350]) if e.type in ['error','warning'] and 'deprecated' not in e.text else None)
 t.set_default_timeout(8000)
 return t
if __name__=='__main__':
 with sync_playwright() as p:
  b=launch(p);t=page(b,1200,800)
  t.set_content('<style>body{margin:0;background:#e3e7dc}div,canvas{width:100%;height:100%}</style><div></div>')
  for f in ['three.min.js','architecture.js','engine.js']:t.add_script_tag(path=f)
  t.evaluate("engine.mount(document.querySelector('div'));engine.fit(0,true)")
  t.wait_for_timeout(1300)
  print(t.evaluate('engine.stats()'));t.screenshot(path='/tmp/first.jpg')
  b.close()
