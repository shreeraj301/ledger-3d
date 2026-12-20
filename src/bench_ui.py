import os
from check import *
with sync_playwright() as p:
 b=launch(p);t=page(b,1280,800);t.context.set_offline(True);initial(t)
 t.emulate_media(reduced_motion="no-preference")
 t.locator('[data-a=controls]').click();t.locator('dialog [data-a=testOrbit]').click()
 t.wait_for_function("!measuring",timeout=20000)
 print(t.locator('.bench').inner_text())
 t.wait_for_timeout(2200);print(t.evaluate('engine.stats()'))
 b.close()
