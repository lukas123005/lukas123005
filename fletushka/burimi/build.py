"""Ndërton fletushkën: python3 build.py  (kërkon pillow, numpy, segno, playwright i Node)"""
import subprocess, sys, numpy as np, segno, urllib.parse as u
from PIL import Image, ImageFilter
from pathlib import Path
here = Path(__file__).parent; out = here.parent
im = Image.open(here/'courbet.jpg').convert('L').crop((215, 0, 1265, 1090))
im = im.resize((1890, 1962), Image.LANCZOS).filter(ImageFilter.UnsharpMask(3, 90, 2))
a = np.asarray(im).astype(float)/255
a = np.clip((a-.07)/.72, 0, 1); a = a*a*(3-2*a)*.75 + a*.25
a += np.random.default_rng(3).normal(0, .035, a.shape)          # kokrrizë printimi
h = a.shape[0]; y = np.linspace(0, 1, h)[:, None]
a = np.clip(a, 0, 1)*np.clip((1-y)/.30, 0, 1)**1.1              # shkrihet në të zezë
lo, hi = np.array([12, 8, 9]), np.array([214, 26, 38])
Image.fromarray((lo+(hi-lo)*a[..., None]).astype('uint8')).save(here/'portret.jpg', quality=93, dpi=(312, 312))
msg = 'Përshëndetje Luka, dua stil për flokët e mi'
segno.make('https://wa.me/355684836487?text='+u.quote(msg), error='m').save(here/'qr.svg', border=4, dark='#0c0809', light='#f1ebe0')
subprocess.run(['node', str(here/'render.js'), str(here), str(out)], check=True)
