"""Build a standalone web edition from the Android assets."""
from pathlib import Path
import base64
import re

assets = Path('assets')
html = (assets / 'index.html').read_text()
for path in assets.glob('*.css'):
    html = html.replace(f'<link rel="stylesheet" href="{path.name}">', '<style>'+path.read_text()+'</style>')
for path in assets.glob('*.png'):
    uri = 'data:image/png;base64,' + base64.b64encode(path.read_bytes()).decode()
    html = html.replace(f'src="{path.name}"', f'src="{uri}"').replace(f'url({path.name})', f'url({uri})')
for path in assets.glob('*.js'):
    html = html.replace(f'<script src="{path.name}"></script>', '<script>'+path.read_text()+'</script>')
assert '<script src=' not in html and '<link rel=' not in html
assert not re.search(r'(?:src="|url[(])(?!data:)',html)
license_text = (assets / 'peerjs-LICENSE.txt').read_text()
html = html.replace('</html>', '<!-- PeerJS\n' + license_text + '-->\n</html>')
Path('build').mkdir(exist_ok=True)
Path('build/Aetherfall.html').write_text(html)
