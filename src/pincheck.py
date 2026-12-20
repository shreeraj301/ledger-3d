import os
from check import *
with sync_playwright() as p:
 b=launch(p);t=page(b,1366,800);initial(t)
 print(t.evaluate('[...document.querySelectorAll(".pin3:not([hidden])")].map(x=>x.textContent)'))
 def click(a):t.locator('button[data-a="'+a+'"]:visible').first.click()
 click('pick0');t.wait_for_timeout(500)
 print(t.evaluate('[current,mode]'))
 click('unpick');click('pick1');click('proposed');click('mode6');click('unpick')
 click('restore3');t.wait_for_timeout(500)
 z=t.locator('.pin3[data-id="0"]').bounding_box()
 t.mouse.move(z["x"]+20,z["y"]+8);t.mouse.down();t.mouse.move(310,400,steps=4);t.mouse.up()
 print(t.evaluate('[current,engine.stats()]'))
 t.keyboard.press('Home');t.wait_for_timeout(350)
 t.evaluate("setView(2)");t.wait_for_timeout(300);click('floor');shot(t,'firstlevel')
 b.close()
