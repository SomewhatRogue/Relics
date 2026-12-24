import sys,json,base64
from PIL import Image,ImageDraw
d=json.load(open(sys.argv[1]));W=d['w']*d['zoom'];H=d['h']*d['zoom'];n=len(d['cells']);c=min(d['cols'],n);r=-(-n//c)
im=Image.new('RGB',(W*c,H*r));g=ImageDraw.Draw(im)
for i,k in enumerate(d['cells']):
    x=(i%c)*W;y=(i//c)*H
    if k.get('px'):im.paste(Image.frombytes('RGB',(d['w'],d['h']),base64.b64decode(k['px'])).resize((W,H),Image.NEAREST),(x,y))
    g.rectangle([x,y,x+W,y+13],fill=(20,18,16));g.text((x+3,y+1),k['label'],fill=(255,226,122))
im.save(sys.argv[2])
