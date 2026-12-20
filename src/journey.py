import os
from check import *
import traceback
with sync_playwright() as p:
 b=launch(p)
 for w,h in [(1366,800),(390,844)]:
  t=page(b,w,h);errors=[];t.on('pageerror',lambda e:errors.append(str(e)))
  def click(a):
   target=t.locator(('dialog[open] ' if t.locator('dialog[open]').count() else 'main ')+f'button[data-a="{a}"]:visible').first
   target.click()
  def menu(a):click('menu');click(a)
  def typein(s):t.locator('dialog[open] textarea').fill(s)
  try:
   initial(t);t.context.set_offline(True)
   t.evaluate("quality=4;engine.resize()")
   click('roomlist');click('pick0');shot(t,'stair'+str(w));click('finish1');click('sheet0');click('plus');click('reset');click('image');click('focus');click('focus')
   click('note');typein('Review tread depth.');click('save')
   assert 'Review tread depth.' in t.locator('.notes').inner_text()
   click('mark3');t.locator('#paper').click(position={'x':59,'y':74});typein('A detail');click('savePin');click('annotation0');click('close')
   for j in range(8):
    click('choose');click('sheet'+str(j))
    if j in [1,5]:click('compare');click('compare')
   print('drawings PASS',w)
   menu('reviews');click('r0');click('asClient0');click('approve0');click('r0');click('approve0');click('confirm0');click('close')
   menu('changes');click('previewChange');click('original');click('proposed');click('r1');click('ask1');typein('Please revise the scope.');click('send1');click('close')
   menu('reviews');click('filter');assert t.evaluate("count()==0")
   menu('decisions');click('date3');click('earlier');click('later')
   menu('rooms');click('materials');click('room3')
   menu('meeting');click('slide');click('meetingNote');typein('Check the fee');click('saveMeeting');click('meetModel1');click('backMeeting');click('leave')
   print('reviews PASS',w)
   menu('fees');shot(t,'fees'+str(w));click('feeTab3');click('invoice3');click('close')
   with t.expect_download() as dl:click('exportFees')
   assert '185000' in dl.value.path().read_text()
   menu('handover')
   with t.expect_download() as dl:click('exportReport')
   x=dl.value.path().read_text();assert 'Please revise' in x and 'Review tread depth.' not in x
   menu('search');t.locator('dialog input').fill('kitchen');click('sheet5')
   menu('role');menu('projects');click('list');click('newProject');t.locator('#newP input').first.fill('A home');t.locator('#newP input').last.fill('Pune');t.locator('#newP button').click()
   click('proj1');click('projects');click('proj0');t.wait_for_timeout(400)
   assert not errors,errors
   print('ALL PASS',w)
  except Exception as e:
   print('FAIL',w,str(e)[:550]);traceback.print_exc(limit=2);shot(t,'error'+str(w))
  t.close()
 b.close()
