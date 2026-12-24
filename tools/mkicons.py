import os
from PIL import Image,ImageDraw
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT=os.path.join(ROOT,'android','icons')
INK=(20,18,15,255);PAPER=(242,235,220,255);SIG=(255,75,43,255)
def glyph_layer(size,scale_content=1.0):
    S=size*4
    im=Image.new('RGBA',(S,S),(0,0,0,0)); d=ImageDraw.Draw(im)
    cw=S*0.50*scale_content; ch=S*0.62*scale_content
    x0=(S-cw)/2; y0=(S-ch)/2
    d.rounded_rectangle([x0,y0,x0+cw,y0+ch],radius=S*0.045,fill=PAPER)
    pad=cw*0.14; bh=ch*0.085; gap=ch*0.075
    y=y0+ch*0.16
    rows=[(1.0,INK,1),(0.62,INK,1),(1.0,SIG,1.45),(0.8,INK,1)]
    for frac,col,t in rows:
        h=bh*t
        d.rounded_rectangle([x0+pad,y,x0+pad+(cw-2*pad)*frac,y+h],radius=h*0.18,fill=col)
        y+=h+gap
    return im.resize((size,size),Image.LANCZOS)
def legacy(size,round_=False):
    S=size*4
    base=Image.new('RGBA',(S,S),(0,0,0,0)); d=ImageDraw.Draw(base)
    if round_: d.ellipse([0,0,S-1,S-1],fill=INK)
    else: d.rounded_rectangle([0,0,S-1,S-1],radius=int(S*0.22),fill=INK)
    g=glyph_layer(S,1.25)
    base.alpha_composite(g)
    return base.resize((size,size),Image.LANCZOS)
for d,adp,leg in (('mdpi',108,48),('hdpi',162,72),('xhdpi',216,96),('xxhdpi',324,144),('xxxhdpi',432,192)):
    out=f'{OUT}/mipmap-{d}-v4'; os.makedirs(out,exist_ok=True)
    Image.new('RGBA',(adp,adp),INK).convert('RGB').save(f'{out}/ic_bg.png')
    glyph_layer(adp).save(f'{out}/ic_fg.png')
    legacy(leg).save(f'{out}/ic_launcher.png'); legacy(leg,True).save(f'{out}/ic_launcher_round.png')
