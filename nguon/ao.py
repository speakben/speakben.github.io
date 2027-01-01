# Đổi trang phục sang màu SpeakBen: bỏ sọc, logo, số áo của bản gốc.
from PIL import Image,ImageDraw,ImageFont,ImageFilter
import numpy as np
T='/tmp/f/tex/'
hexc=lambda h:np.array([int(h[i:i+2],16)/255 for i in(1,3,5)])
TIM,VANG,TRANG=hexc('#4b31b5'),hexc('#ffce38'),hexc('#f4f2fb')
a=np.asarray(Image.open(T+'Sports_Male_02.high.glb.1.m301_body_color.webp').convert('RGB'))/255.
S=a.shape[0]/1000
yy,xx=np.mgrid[0:a.shape[0],0:a.shape[1]]/S
R=lambda x0,x1,y0,y1:(xx>=x0)&(xx<x1)&(yy>=y0)&(yy<y1)
r,g,b=a[...,0],a[...,1],a[...,2];mx,mn=a.max(-1),a.min(-1);sat=(mx-mn)/np.maximum(mx,.02)
da=(r>g)&(g>b)&(sat>.2)&(sat<.72)&(mx>.3)&(g/np.maximum(r,.01)>.45)
shorts=R(0,284,0,206)|R(716,1000,0,206); skinrow=da
than=R(328,672,60,850); tay=R(260,742,300,560)|R(232,772,555,640); ben=R(284,730,0,330)
kit=than|tay|ben|shorts
kit&=~(da&(R(0,300,580,1000)|R(700,1000,580,1000)|R(0,284,203,330)|R(716,1000,203,330)))
do=np.clip((r-np.maximum(g,b)*1.6-.12)/.18,0,1)
logo=R(425,575,590,680)|R(505,560,550,605)|R(440,490,560,590)
do=np.where(logo,0,do)[...,None]
o=a.copy()
nen=np.where(shorts[...,None],TIM*.62,TIM)
co=ndv=None
ket=nen*(1-do)+VANG*do
den=(((xx-503)/36)**2+((yy-478)/24)**2<1)&(mx<.25)
k=(kit&~den)[...,None]
o=np.where(k,ket,o)
tat=R(0,259,312,570)|R(743,1000,312,570)
v=np.clip((mx-.15)/.5,0,1)[...,None]
o=np.where(tat[...,None]&~k,TIM*(1-v)+a*v,o)
im=Image.fromarray((o*255).astype('uint8'));d=ImageDraw.Draw(im)
import glob,subprocess
subprocess.run(['python3','-c','import fontTools'],check=False)
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
f=TTFont('/home/user/speakben.github.io/chu/lexend.woff2');f=instantiateVariableFont(f,{'wght':700});f.flavor=None;f.save('/tmp/lex.ttf')
ft=ImageFont.truetype('/tmp/lex.ttf',int(31*S));d.text((501*S,622*S),'SpeakBen',font=ft,fill=(255,255,255),anchor='mm')
im.save('ben_ao.png');
a=np.asarray(Image.open(T+'Female_Adult_01.high.glb.1.f001_body_color.webp').convert('RGB'))/255.
m=lambda k:np.asarray(Image.fromarray((np.clip(k,0,1)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(5)))/255.
L=a@np.array([.3,.59,.11])
h=np.clip((m(a[...,0]-a[...,1])-m(np.clip(a[...,1]-a[...,2]+.05,0,1))*2.2-.02)/.08,0,1)
h*=(m(a[...,2]-a[...,1]+.5)>.5)
h=np.clip(m(h)*1.6-.2,0,1)[...,None]
Image.fromarray((np.clip(a*(1-h)+h*(L/.52)[...,None]*TIM*1.15,0,1)*255).astype('uint8')).save('anna_ao.png')
