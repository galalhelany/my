"""Bundle the same modules and original interface layers into an offline review."""
from pathlib import Path
import base64, json, re
src=Path(__file__).resolve().parents[3]
js=src/'assets/js/product-motion'
art=src/'assets/img/product-motion/hamdan-v3'
def inline(name):
    source=(js/(name+'.js')).read_text().replace('export ','')
    return re.sub(r'^import .*?;$','',source,flags=re.M)
scene=inline('hamdan-v3')
scene=scene[:scene.index('async function material')]+"""async function material(){
  const texture=new Image();
  texture.src=files.texture;
  await texture.decode();
  return files.scene.replace('href="portals.webp"','href="'+texture.src+'"');
}
"""+scene[scene.index('// Camera tuples'):]
files=dict(texture='data:image/webp;base64,'+base64.b64encode((art/'portals.webp').read_bytes()).decode(),scene=(art/'display.svg').read_text())
review=Path(__file__).with_name('review-template.html').read_text()
review=review.replace('__LIB__',inline('vendor/gsap.min'))
review=review.replace('__MODULES__','\n'.join([inline('motion'),inline('macbook'),inline('camera'),scene]))
review=review.replace('__FILES__',json.dumps(files))
Path('Hamdan Awards V3.html').write_text(review)
