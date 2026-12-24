# uv run --with fonttools --with brotli scripts/latvian.py
from fontTools.ttLib import TTFont
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.transformPen import TransformPen
from fontTools import subset
f=TTFont('node_modules/@fontsource/lilita-one/files/lilita-one-latin-400-normal.woff2')
s=f.getGlyphSet()
cmap=f.getBestCmap()
letters='āēīūĀĒĪŪčČņļķĻĶŅ'
for letter,base in zip(letters,'aeıuAEIUcCnlkLKN'):
 name='uni%04X'%ord(letter)
 orig=cmap[ord(base)]
 w=f['hmtx'][orig][0]
 p=TTGlyphPen(None)
 s[orig].draw(p)
 if letter in 'čČ':
  # Caron, centered over c
  for i,sgn in enumerate([1,-1]):
   x=w//2;y=555 if letter=='č' else 745
   p.moveTo((x-29*sgn,y+18));p.lineTo((x+87*sgn,y+132));p.qCurveTo((x+150*sgn,y+162),(x+142*sgn,y+78));p.lineTo((x+28*sgn,y));p.lineTo((x-29*sgn,y+18));p.closePath()
 elif letter in 'ņļķĻĶŅ':
  s[cmap[44]].draw(TransformPen(p,(.55,0,0,.58,w/2-92,-136)))
 else:
  x=w//2;y=566 if letter.islower() else 764
  r=50;a=min(w*.38,150)-r
  p.moveTo((x-a,y));p.qCurveTo((x-a-r,y),(x-a-r,y+r));p.qCurveTo((x-a-r,y+r*2),(x-a,y+r*2));p.lineTo((x+a,y+2*r));p.qCurveTo((x+a+r,y+r*2),(x+a+r,y+r));p.qCurveTo((x+a+r,y),(x+a,y));p.closePath()
 g=p.glyph();g.recalcBounds(f['glyf']);f['glyf'][name]=g;f['hmtx'][name]=(w,g.xMin)
 for t in f['cmap'].tables:
  if t.isUnicode():t.cmap[ord(letter)]=name
sub=subset.Subsetter();sub.populate(text=letters);sub.subset(f)
for record in f['name'].names:
 if record.nameID in (1,3,4,6,16): record.string='RigaDisplayExtension'.encode(record.getEncoding())
f.save('public/riga.woff2')
