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
# Decode each source image once in its own script, before unpacking the small HTML.
# This avoids materializing a second 60 MB base64-filled document at startup.
image_tags=[];image_ids={}
def separate_image(match):
 data=match.group(0)
 if data not in image_ids:
  index=len(image_ids);image_ids[data]=index
  code="(()=>{const data="+json.dumps(data)+";const comma=data.indexOf(',');const bytes=Uint8Array.from(atob(data.slice(comma+1)),c=>c.charCodeAt(0));globalThis.kitchenImageURLs.push(URL.createObjectURL(new Blob([bytes],{type:data.slice(5,comma).split(';')[0]})));})();"
  name=f'play-bundle/image-{index:03}.js';(root/name).write_text(code)
  image_tags.append('<script src="'+name+'"></script>')
 return f'kitchen-image:{image_ids[data]}:end'
# Repacking an existing launcher restores the original images first.
text_source=source.decode()
for image_file in sorted(bundle.glob('image-*.js')):
 match=re.search(r'const data=(".*?");const comma=',image_file.read_text())
 if match:
  index=int(image_file.stem.split('-')[1]);text_source=text_source.replace(f'kitchen-image:{index}:end',json.loads(match.group(1)))
for old_image in bundle.glob('image-*.js'):old_image.unlink()
source=re.sub(r'data:image/[^"\')\s]+',separate_image,text_source).encode()

for old in bundle.glob('part-*.js'):old.unlink()
encoded=base64.b64encode(gzip.compress(source,mtime=0)).decode('ascii')
parts=[encoded[i:i+1800000] for i in range(0,len(encoded),1800000)]
tags=[]
for i,part in enumerate(parts):
 name=f'play-bundle/part-{i:03}.js'
 (root/name).write_text('globalThis.kitchenPlayParts.push('+json.dumps(part)+');\n')
 tags.append('<script src="'+name+'"></script>')
loader=r'''<!doctype html><html><meta charset="utf-8"><title>Little Cat Kitchen</title><body style="background:#f1e8d9;font:16px system-ui;color:#514b40"><p id="loading" role="status" aria-live="polite">Opening your kitchen…</p><script>globalThis.kitchenPlayParts=[];globalThis.kitchenImageURLs=[];</script>'''+''.join(image_tags)+''.join(tags)+r'''<script>
(async()=>{try{
 if(!('DecompressionStream' in globalThis))throw Error('Please use a current version of Chrome, Edge or Safari.');
 const bytes=Uint8Array.from(atob(kitchenPlayParts.join('')),c=>c.charCodeAt(0));globalThis.kitchenPlayParts=null;
 let html=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
 html=html.replace(/kitchen-image:(\d+):end/g,(_,index)=>globalThis.kitchenImageURLs[index]);
 globalThis.kitchenImageURLs=null;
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
 const menuURLs=new Set(artwork.values());
 for(const match of html.matchAll(/url\(["']?(blob:[^"')\s]+)["']?\)/g))menuURLs.add(match[1]);
 await Promise.all([...menuURLs].map(url=>{
  const image=new Image();image.src=url;return image.decode();
 }));
 // Share embedded module and element artwork without retaining repeated base64 strings.
 html=html.replace(/data:image\/[^"')\s]+/g,data=>{
  if(!artwork.has(data)){
   const comma=data.indexOf(','),mime=data.slice(5,comma).split(';')[0];
   const pixels=Uint8Array.from(atob(data.slice(comma+1)),c=>c.charCodeAt(0));
   artwork.set(data,URL.createObjectURL(new Blob([pixels],{type:mime})));
  }
  return artwork.get(data);
 });
 document.open();document.write(html);document.close();
}catch(error){document.getElementById('loading').textContent='Could not load the game. Keep the play-bundle folder beside Play.html, or run index.html from a local server. '+error.message;}})();
</script></body></html>'''
(root/'Play.html').write_text(loader)
print(f'Packaged {len(source)} bytes into {len(parts)} offline parts.')
