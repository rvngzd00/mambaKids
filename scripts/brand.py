# uv run --with fonttools --with brotli scripts/brand.py
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
font=TTFont("node_modules/@fontsource/lilita-one/files/lilita-one-latin-400-normal.woff2")
s=font.getGlyphSet()
out=['<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 -3 212 77" overflow="visible">','<defs>']
for ch in 'MAB':
 pen=SVGPathPen(s)
 s[font.getBestCmap()[ord(ch)]].draw(pen)
 out.append(f'<path id="{ch}" d="{pen.getCommands()}"/>')
out.append('</defs>')
for stroke in ['white','none']:
 out.append(f'<g stroke="{stroke}" stroke-linejoin="round" stroke-width="166">')
 for c,x,y,angle,cx,color in zip('MAMBA',[6,51,86,131,164],[57,57,54,57,58],[-9,6,-5,6,-5],[27,67,108,149,179],['#7946ee','#ff5994','#ffaf12','#0ec6b6','#8950f4']):
  out.append(f'<use href="#{c}" fill="{color}" transform="rotate({angle} {cx} 40) translate({x} {y}) scale(.054 -.054)"/>')
 out.append('</g>')
out.append('<path d="M92 12 86 5M101 9 102 2M111 12 118 5" stroke="#ffb400" stroke-width="4.4" stroke-linecap="round" fill="none"/></svg>')
open('public/brand.svg','w').write('\n'.join(out))
