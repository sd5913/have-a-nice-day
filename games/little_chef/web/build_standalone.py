"""Rebuild the downloadable game after editing its source or artwork."""
from pathlib import Path
import base64

root = Path(__file__).resolve().parent
html = (root / 'index.html').read_text()
html = html.replace('<link rel="stylesheet" href="style.css">', '<style>' + (root / 'style.css').read_text() + '</style>')
for name in ('art-assets', 'progression', 'game', 'hand'):
    html = html.replace(f'<script src="{name}.js"></script>', '<script>' + (root / f'{name}.js').read_text() + '</script>')
for asset in (root / 'assets').glob('*.png'):
    html = html.replace('assets/' + asset.name, 'data:image/png;base64,' + base64.b64encode(asset.read_bytes()).decode())
(root / 'Play.html').write_text(html)
print('Built Play.html')
