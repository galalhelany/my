import base64,json,re
from pathlib import Path
src=Path(__file__).resolve().parents[3]
js=src/'assets/js/product-motion'
art=src/'assets/img/product-motion/hamdan-v2'
motion=(js/'motion.js').read_text().replace('export ','')
source=(js/'hamdan-v2.js').read_text().replace('export ','')
scene=source[source.index('const ns ='):]
scene=scene[:scene.index('async function material')]+"""async function material(){return files.scene.replace('href="portals.webp"','href="'+files.texture+'"');}
"""+scene[scene.index('// Box ='):]
files=dict(texture='data:image/webp;base64,'+base64.b64encode((art/'portals.webp').read_bytes()).decode(),scene=(art/'ecosystem.svg').read_text())
review=Path(__file__).with_name('review-template.html').read_text()
review=review.replace('__MOTION__',motion).replace('__SCENE__',scene).replace('__FILES__',json.dumps(files))
Path('Hamdan Awards V2.html').write_text(review)
