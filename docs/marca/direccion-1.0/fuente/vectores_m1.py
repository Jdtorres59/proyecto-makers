"""Vectores del Módulo 1: gotas (puntos) y la primera hoja de Luca brotando, claro y oscuro.

  python3 vectores_m1.py   escribe en apps/mobile/assets/grabado
"""
import math, os
import pathlib
OUT=str(pathlib.Path(__file__).resolve().parents[4] / 'apps/mobile/assets/grabado')
PAL={'claro':dict(ink='#2A2219',green='#3F6E40',gub='#FFFBF0',sal='#9DBB8F',drop_gub='#FFFBF0',rib='#2A2219'),
     'oscuro':dict(ink='#F6EEDC',green='#8CC08C',gub='#1D1812',sal='#9DBB8F',drop_gub='#FFFBF0',rib='#1D1812')}
def f(v): return ('%.2f'%v).rstrip('0').rstrip('.')
def svg(vb,body): return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="%s">%s</svg>\n'%(vb,body)
def save(name,vb,fn):
    for k,p in PAL.items():
        n=name+('' if k=='claro' else '-oscuro')+'.svg'
        open(os.path.join(OUT,n),'w').write(svg(vb,fn(p)))

# ---- hoja: base (0,0), punta (1,-.2) curvada hacia arriba; y negativo = lado superior
LEAF_OUT=[(0,0),[(0.10,-0.30),(0.40,-0.47),(0.68,-0.42)],[(0.82,-0.39),(0.92,-0.33),(1.02,-0.34)],
          [(0.93,-0.18),(0.78,0.08),(0.52,0.16)],[(0.28,0.23),(0.07,0.13),(0,0)]]
def xf(pt,L,W,ang,ox,oy):
    x,y=pt; x*=L; y*=L*W; a=math.radians(ang)
    return (ox+x*math.cos(a)-y*math.sin(a), oy+x*math.sin(a)+y*math.cos(a))
def P(pt,T): x,y=xf(pt,*T); return f(x)+' '+f(y)
def rib_y(t): return -0.30*t*t
def leaf(p,T,sw=2.6,marks=True,rib=True):
    d='M'+P(LEAF_OUT[0],T)+''.join('C'+' '.join(P(q,T) for q in seg) for seg in LEAF_OUT[1:])+'Z'
    s='<path fill="%s" stroke="%s" stroke-width="%s" stroke-linejoin="round" d="%s"/>'%(p['green'],p['ink'],f(sw),d)
    if marks:
        W=T[1]
        # gubia: trazos paralelos inclinados hacia la punta, como en las hojas de Luca
        for t,up,lo in [(0.22,0.20,0.10),(0.40,0.24,0.11),(0.58,0.20,0.09),(0.74,0.10,0)]:
            y=rib_y(t)
            s+='<path fill="none" stroke="%s" stroke-width="%s" stroke-linecap="round" d="M%sL%s"/>'%(p['gub'],f(sw*0.55),P((t+0.02,y-0.05),T),P((t+0.02+up*0.7,y-up*0.95),T))
            if lo: s+='<path fill="none" stroke="%s" stroke-width="%s" stroke-linecap="round" d="M%sL%s"/>'%(p['gub'],f(sw*0.55),P((t+0.02,y+0.05),T),P((t+0.02+lo*0.8,y+0.05+lo*1.3),T))
    if rib:
        s+='<path fill="none" stroke="%s" stroke-width="%s" stroke-linecap="round" d="M%sQ%s %s"/>'%(p['rib'],f(sw*0.75),P((0.02,0),T),P((0.5,-0.02),T),P((0.9,rib_y(0.9)),T))
    return s

def stem(p,top,ctrl,sw=2.6):
    d='M32 60Q%s %s'%(ctrl,top)
    return ('<path fill="none" stroke="%s" stroke-width="%s" stroke-linecap="round" d="%s"/>'%(p['ink'],f(sw*2.6),d)+
            '<path fill="none" stroke="%s" stroke-width="%s" stroke-linecap="round" d="%s"/>'%(p['green'],f(sw*1.15),d))

def hoja(p): return leaf(p,(55,1.0,-24,9,52),sw=3)
save('hoja','0 0 64 64',hoja)

def b1(p):  return stem(p,'31 47','32 54')+leaf(p,(17,0.5,-86,31,48),marks=False,rib=False)+'<path fill="none" stroke="%s" stroke-width="1.5" stroke-linecap="round" d="M%sQ%s %s"/>'%(p['gub'],P((0.3,-0.12),(17,0.5,-86,31,48)),P((0.55,-0.2),(17,0.5,-86,31,48)),P((0.78,-0.28),(17,0.5,-86,31,48)))
def b2(p):  return stem(p,'29 43','29 52')+leaf(p,(23,0.55,-66,29,44))
def b3(p):  return stem(p,'26 39','25 50')+leaf(p,(30,0.8,-46,26,40))
def b4(p):  return stem(p,'23 36','22 50')+leaf(p,(38,1.0,-28,23,37))
for i,fn in enumerate([b1,b2,b3,b4],1): save('hoja-brote-%d'%i,'0 0 64 64',fn)

# ---- gotas
def dstroke(p,d,sw=3): return '<path fill="%s" stroke="%s" stroke-width="%s" stroke-linejoin="round" d="%s"/>'%(p['sal'],p['ink'],f(sw),d)
def line(c,w,d): return '<path fill="none" stroke="%s" stroke-width="%s" stroke-linecap="round" d="%s"/>'%(c,f(w),d)
def gota(p):
    d='M24 4C28 14 41 26 41 42A17 17 0 0 1 7 42C7 26 20 14 24 4Z'
    return (dstroke(p,d)+line(p['drop_gub'],3,'M13.5 43Q13 33 19.5 25')+line(p['drop_gub'],3,'M15 50.5L16.5 52.5')
            +line(p['drop_gub'],2.4,'M33 47L35 43.5')+line(p['drop_gub'],2.4,'M30 52L32.5 49.5'))
save('gota','0 0 48 64',gota)
def c1(p):
    d='M20-2H28C28 6 26 11 26 17C26 23 37 30 37 46A13 13 0 0 1 11 46C11 30 22 23 22 17C22 11 20 6 20-2Z'
    return dstroke(p,d)+line(p['drop_gub'],2.6,'M16 47Q16 40 20 34')+line(p['drop_gub'],2.2,'M30.5 50L32 47')
def c2(p):
    d='M24 18C27 26 38 34 38 46A14 14 0 0 1 10 46C10 34 21 26 24 18Z'
    return (dstroke(p,d)+line(p['drop_gub'],2.6,'M15.5 47Q15.5 40 20 34')+line(p['drop_gub'],2.2,'M31 51L32.5 48')
            +line(p['ink'],2.6,'M16 3V11')+line(p['ink'],2.6,'M32 1V9'))
def c3(p):
    d='M5 57C5 52 12 50 16 52C18 47 21 45 24 45C27 45 30 47 32 52C36 50 43 52 43 57C43 61.5 5 61.5 5 57Z'
    drops=[(9,42,2.6),(39,40,3),(16,33,2.1),(31,31,2.3)]
    s=dstroke(p,d,2.8)
    for x,y,r in drops:
        s+='<circle cx="%s" cy="%s" r="%s" fill="%s" stroke="%s" stroke-width="2"/>'%(f(x),f(y),f(r),p['sal'],p['ink'])
    s+=line(p['drop_gub'],2.4,'M11 56.5Q14 54.5 18 55')+line(p['drop_gub'],2.2,'M23 49.5L22 52')
    return s
for i,fn in enumerate([c1,c2,c3],1): save('gota-cae-%d'%i,'0 0 48 64',fn)
