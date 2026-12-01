"""Package the generated HTML into small offline script parts for Git hosting."""
from pathlib import Path
import base64,gzip,json
root=Path(__file__).resolve().parent
source=(root/'Play.html').read_bytes()
bundle=root/'play-bundle';bundle.mkdir(exist_ok=True)
for old in bundle.glob('part-*.js'):old.unlink()
encoded=base64.b64encode(gzip.compress(source,mtime=0)).decode('ascii')
parts=[encoded[i:i+1800000] for i in range(0,len(encoded),1800000)]
tags=[]
for i,part in enumerate(parts):
 name=f'play-bundle/part-{i:03}.js'
 (root/name).write_text('globalThis.kitchenPlayParts.push('+json.dumps(part)+');\n')
 tags.append('<script src="'+name+'"></script>')
loader='''<!doctype html><html><meta charset="utf-8"><title>Little Cat Kitchen</title><body style="background:#f1e8d9;font:16px system-ui;color:#514b40"><p id="loading">Loading Little Cat Kitchen…</p><script>globalThis.kitchenPlayParts=[];</script>'''+''.join(tags)+'''<script>
(async()=>{try{
 if(!('DecompressionStream' in globalThis))throw Error('Please use a current version of Chrome, Edge or Safari.');
 const bytes=Uint8Array.from(atob(kitchenPlayParts.join('')),c=>c.charCodeAt(0));globalThis.kitchenPlayParts=null;
 const html=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
 document.open();document.write(html);document.close();
}catch(error){document.getElementById('loading').textContent='Could not load the game. Keep the play-bundle folder beside Play.html, or run index.html from a local server. '+error.message;}})();
</script></body></html>'''
(root/'Play.html').write_text(loader)
print(f'Packaged {len(source)} bytes into {len(parts)} offline parts.')
