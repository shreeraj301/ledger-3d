import os
from check import *
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROME_PATH'),args=['--no-sandbox','--disable-webgl'])
 t=b.new_page(viewport={'width':390,'height':844})
 t.set_default_timeout(5000);t.context.set_offline(True)
 errors=[];t.on('pageerror',lambda e:errors.append(str(e)))
 t.goto(url)
 assert t.locator('#world.lost .fallback').is_visible()
 t.locator('.fallback button').click()
 t.locator('dialog [data-a=pick0]').click()
 t.locator('.panel3 [data-a=sheet0]').click()
 assert t.locator('.work').is_visible()
 print('Fallback sheet via room',errors)
 b.close()
