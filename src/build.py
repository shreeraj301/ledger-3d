from pathlib import Path as P
import base64,json
def data(file,mime):
 return 'data:'+mime+';base64,'+base64.b64encode(file.read_bytes()).decode()
imgs={p.stem.replace('mehta-',''):data(p,'image/webp') for p in [P('img')/f for f in ['fernandes.webp', 'mehta-kitchen-early.webp', 'm2.webp', 'mehta-stair.webp', 'mehta-living.webp', 'shah.webp', 'iyer-living.webp', 'mehta-court.webp', 'mehta-house.webp', 'mehta-opening.webp', 'mehta-kitchen.webp']] if p.stem not in ['m0','m1','m3']}
coords=[[[63,60],[73,47],[51,35],[38,33],[28,49]],[],[[75.81,63.87],[75.81,28.29],[52.45,49.98],[24.19,30.46],[24.19,67.34]]]
fonts='';license=P('LICENSE').read_text()
for family,f in [('bodyFace','manrope'),('displayFace','dm-sans')]:
 for file in sorted(P('fonts/'+f).glob('*[rd].ttf')):
  wt='700' if 'Bold' in file.name else '400'
  fonts+='@font-face{font-family:'+family+';font-weight:'+wt+';src:url('+data(file,'font/ttf')+')}'
 license+=file.with_name('OFL.txt').read_text()
js='\n'.join(P(f+'.js').read_text() for f in ['art','architecture','engine','habitat','records','app'])
html=f'''<!doctype html><html lang=en><meta charset=utf-8><meta name="viewport" content="width=device-width,initial-scale=1"><title>Ledger · Habitat — Mehta residence</title><style>{fonts}body.C{{--face:displayFace}}{P('style.css').read_text()}{P('ui.css').read_text()}</style><!--{license}--><body class="C"><main></main><dialog aria-label="Ledger panel"></dialog><script>{P('three.min.js').read_text()}</script><script>const K=2,images={json.dumps(imgs)},coords={coords};
{js}</script></body></html>'''
P('../index.html').write_text(html)
