"""Re-render the social JPEG: Python + Pillow, Inkscape, DejaVu Sans."""
from html import escape
from io import BytesIO
from pathlib import Path
import re
import subprocess
from PIL import Image, ImageDraw, ImageFont

root = Path(__file__).resolve().parents[1]
pieces = dict((piece, group.split("','")) for piece, group in re.findall(
    r" ([prnbqk]):\['([^\n]+)'\],", (root / "src/pieces.mjs").read_text()))
out = Image.new('RGB', (1200, 630), '#101512')
draw = ImageDraw.Draw(out)
for y in range(630):
    draw.line((0, y, 1199, y), fill=(13 + y//80, 19 + y//86, 16 + y//98))
# Board crop uses the same piece silhouettes and charcoal / ivory scheme as Dark.
svg = ['<svg width="610" height="630" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 610 630">',
       '<defs><linearGradient id="stone" x2="1" y2="1"><stop stop-color="#777165"/><stop offset="1" stop-color="#565149"/></linearGradient><linearGradient id="iron" x2="1" y2="1"><stop stop-color="#272823"/><stop offset="1" stop-color="#18241e"/></linearGradient></defs>',
       '<rect width="610" height="630" fill="#141914"/>']
board = {(0,1):('b','q'), (1,2):('b','p'), (0,3):('b','k'),
         (3,1):('w','n'), (2,3):('w','q'), (3,3):('w','p'), (4,2):('w','k'), (2,0):('b','p')}
for y in range(5):
    for x in range(5):
        cx,cy = x*136-20,y*136-21
        color = 'stone' if (x+y)%2==0 else 'iron'
        svg.append(f'<rect x="{cx}" y="{cy}" width="136" height="136" fill="url(#{color})" stroke="#847d5e" stroke-opacity=".16"/>')
        if (y,x) in board:
            side,p = board[(y,x)]
            fill,outline,surface,spark = ('#dfd3b3','#201d18','#544739','#6c4024') if side=='w' else ('#27272c','#dac38e','#ba9471','#ef8769')
            shell,panel,light = pieces[p]
            svg.append(f'<g transform="translate({cx+9} {cy+7}) scale(1.83)" stroke-linejoin="round"><path d="{escape(shell)}" fill="{fill}" stroke="{outline}" stroke-width="2.1"/><path d="{escape(panel)}" fill="none" stroke="{surface}" stroke-width="1.55"/><path d="{escape(light)}" fill="{spark}"/></g>')
# A green outlined square evokes the game's chosen prediction.
svg.append('<rect x="393" y="256" width="126" height="126" fill="none" stroke="#61f5a0" stroke-width="4" opacity=".8"/></svg>')
png = subprocess.check_output(['inkscape','--pipe','--export-type=png','--export-filename=-'],input=''.join(svg).encode())
board_image = Image.open(BytesIO(png)).convert('RGB')
mask = Image.new('L', board_image.size)
mask.putdata([min(255, max(0, round((x-18)*255/100))) for y in range(630) for x in range(610)])
out.paste(board_image,(590,0),mask)
draw = ImageDraw.Draw(out)
fonts=Path('/usr/share/fonts/truetype/dejavu')
def font(name,size): return ImageFont.truetype(str(fonts/name), size)
draw.rectangle((89, 107, 151, 110), fill='#61f5a0')
draw.text((89,131),'PAEGLE.DEV / BROWSER GAME',font=font('DejaVuSansMono-Bold.ttf',19),fill='#9debbd')
draw.text((83,182),'Chess',font=font('DejaVuSans-Bold.ttf',100),fill='#f2f2e7')
draw.text((83,287),'Predict',font=font('DejaVuSans-Bold.ttf',100),fill='#61f5a0')
draw.text((89,431),'Play chess. Read the next move.',font=font('DejaVuSans.ttf',26),fill='#e1e9e3')
draw.text((89,509),'CHESS.PAEGLE.DEV',font=font('DejaVuSansMono.ttf',19),fill='#9debbd')
path=root/'public/social/chess-predict-v1.jpg'
path.parent.mkdir(parents=True,exist_ok=True)
out.save(path,quality=88,optimize=True,progressive=False)
