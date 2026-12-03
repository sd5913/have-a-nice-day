"""Package the generated HTML into small offline script parts for Git hosting."""
from pathlib import Path
import base64,gzip,json,re
root=Path(__file__).resolve().parent
source=(root/'Play.html').read_bytes()
# Repack safely when Play.html is already the launcher.
if b'globalThis.kitchenPlayParts=[]' in source:
 encoded_source=''.join(json.loads(re.search(r'push\((.*)\);',p.read_text()).group(1)) for p in sorted((root/'play-bundle').glob('part-*.js')))
 source=gzip.decompress(base64.b64decode(encoded_source))
bundle=root/'play-bundle';bundle.mkdir(exist_ok=True)
for old in bundle.glob('part-*.js'):old.unlink()
encoded=base64.b64encode(gzip.compress(source,mtime=0)).decode('ascii')
parts=[encoded[i:i+1800000] for i in range(0,len(encoded),1800000)]
tags=[]
for i,part in enumerate(parts):
 name=f'play-bundle/part-{i:03}.js'
 (root/name).write_text('globalThis.kitchenPlayParts.push('+json.dumps(part)+');\n')
 tags.append('<script src="'+name+'"></script>')
loader=r'''<!doctype html><html><meta charset="utf-8"><title>Little Cat Kitchen</title><body style="background:#f1e8d9;font:16px system-ui;color:#514b40"><p id="loading" role="status" aria-live="polite">Opening your kitchen…</p><script>globalThis.kitchenPlayParts=[];</script>'''+''.join(tags)+r'''<script>
(async()=>{try{
 if(!('DecompressionStream' in globalThis))throw Error('Please use a current version of Chrome, Edge or Safari.');
 const bytes=Uint8Array.from(atob(kitchenPlayParts.join('')),c=>c.charCodeAt(0));globalThis.kitchenPlayParts=null;
 let html=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
 // Share repeated CSS artwork and decode it before the menu's first paint.
 // This avoids painting the ambient overlay while the large menu image is still loading.
 const artwork=new Map();
 html=html.replace(/url\((["']?)(data:image\/[^"')\s]+)\1\)/g,(_,quote,data)=>{
  if(!artwork.has(data)){
   const comma=data.indexOf(','),mime=data.slice(5,comma).split(';')[0];
   const pixels=Uint8Array.from(atob(data.slice(comma+1)),c=>c.charCodeAt(0));
   const url=URL.createObjectURL(new Blob([pixels],{type:mime}));
   artwork.set(data,url);
  }
  return 'url("'+artwork.get(data)+'")';
 });
 await Promise.all([...artwork.values()].map(url=>{
  const image=new Image();image.src=url;return image.decode();
 }));
 document.open();document.write(html);document.close();
}catch(error){document.getElementById('loading').textContent='Could not load the game. Keep the play-bundle folder beside Play.html, or run index.html from a local server. '+error.message;}})();
</script></body></html>'''
(root/'Play.html').write_text(loader)
print(f'Packaged {len(source)} bytes into {len(parts)} offline parts.')
