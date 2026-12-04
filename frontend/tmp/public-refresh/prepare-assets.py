import json,subprocess,base64
from pathlib import Path
root=Path('/root/proyectos/Brasky')
assets=json.loads((root/'docs/public-refresh/generated-assets.json').read_text())['assets']
for a in assets:
 if not a.get('path'): raise SystemExit('Missing image: '+a['key'])
 editorial=a['key'] in ['hero-parts','hero-transmission','shipping-editorial']
 target=root/'frontend/public/images'/('editorial' if editorial else 'catalog-reference')
 target.mkdir(exist_ok=True)
 output=target/(a['key']+'.webp')
 subprocess.run(['magick',a['path'],'-resize','1800x1200>' if editorial else '1000x1000>','-strip','-quality','86',str(output)],check=True)
 a['output']=str(output.relative_to(root))
 if editorial:
  # A mobile variant keeps the complete composition; CSS positions it below the text.
  mobile=target/(a['key']+'-mobile.webp')
  subprocess.run(['magick',a['path'],'-resize','900x900>','-strip','-quality','84',str(mobile)],check=True)
  a['mobile']=str(mobile.relative_to(root))
(root/'docs/public-refresh/generated-assets.json').write_text(json.dumps({'tool':'Built-in image_gen','note':'AI-generated generic reference imagery; no compatibility or inventory inferred. Original prompts and output mapping.','assets':assets},ensure_ascii=False,indent=2)+'\n')
for name in ['home-desktop','catalog-desktop','home-mobile']:
 d=json.loads((root/f'docs/public-refresh/rea-{name}.json').read_text())['structuredContent']
 def walk(o):
  if isinstance(o,dict):
   if o.get('media_type')=='image/png' and o.get('data_base64'):
    (root/f'docs/public-refresh/funcar-{name}.png').write_bytes(base64.b64decode(o['data_base64']))
   for v in o.values():
    if isinstance(v,(dict,list)): walk(v)
  elif isinstance(o,list):
   for v in o: walk(v)
 walk(d['normalized_result'])
print('Prepared',len(assets),'images and 3 REA screenshots')
