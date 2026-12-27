# Regenerate with python tools/pixel.py (no external dependencies).
import struct,zlib,math,functools
from pathlib import Path
ink,white,lite,gold,bronze,brown,cyan,blue,navy,red,leaf,pine,pink,violet='19182f fff6dc fff7a1 ffc14a b55a33 6f3541 69f6ec 389fcd 354576 ef5260 76df79 20705a ff998e a580ff'.split()
@functools.cache
def rgba(c):return bytes.fromhex(c+'ff') if c else bytes(4)
def init(w,h):
    global W,H,px,ox,oy
    W,H,ox,oy=w,h,0,0;px=bytearray(W*H*4)
def offset(x,y):
    global ox,oy
    ox,oy=x,y
def box(x,y,w,h,c):
    if w<1 or h<1:return
    a=((y+oy)*W+x+ox)*4
    assert 0<=x+ox and x+ox+w<=W and 0<=y+oy and y+oy+h<=H,(x,y,w,h,ox,oy)
    v=rgba(c)*w
    for _ in range(h):px[a:a+w*4]=v;a+=4*W
def dot(x,y,c):box(x,y,1,1,c)
def oval(x,y,a,b,c):
    for j in range(-b,b+1):
        r=int((a+.4)*math.sqrt(1-(j/(b+.32))**2));box(x-r,y+j,2*r+1,1,c)
def line(x,y,u,v,c,w=1):
    n=max(abs(u-x),abs(y-v),1)
    for j in range(n+1):box(round(x+(u-x)*j/n),round(y+(v-y)*j/n),w,w,c)
def gem(x,y,n,a,b):
    for j in range(-n,n+1):
        r=n-abs(j);box(x-r,y+j,r+1,1,a);box(x+1,y+j,r,1,b)
    dot(x,y-n,white)
def star(x,y,c=lite):
    box(x-2,y,5,1,c);box(x,y-2,1,5,c);dot(x,y,'ffffff')
def outline(w,h):
    dots=[]
    for y in range(1,h-1):
        for x in range(1,w-1):
            k=((y+oy)*W+x+ox)*4+3
            if px[k]:
                for d,e in [(1,0),(-1,0),(0,1),(0,-1)]:
                    if not px[k+4*(d+e*W)]:dots.append((x+d,y+e))
    for x,y in dots:dot(x,y,ink)
def save(name):
    def chunk(tag,v):return struct.pack('>I',len(v))+tag+v+struct.pack('>I',zlib.crc32(tag+v))
    data=b''.join(bytes(1)+px[i:i+W*4] for i in range(0,len(px),W*4))
    Path('assets/'+name+'.png').write_bytes(bytes.fromhex('89504e470d0a1a0a')+chunk(b'IHDR',struct.pack('>2I5B',W,H,8,6,0,0,0))+chunk(b'IDAT',zlib.compress(data,9))+chunk(b'IEND',b''))

hairs=['773346 c96b36 fdae46 fff0a1','404276 7683b6 b2d8f2 fcfafa','652846 a0354d f2564b ffab68','191830 30284a 504577 9182b0']
faces=['ca6b64 f4a579 ffdbac','a54f46 cf754d f5ad6d','623047 974d43 c57658']
clothes=['762844 e84252 ff9856 354676 6080aa','144253 198475 69efbe 263757 4d7295','452569 8054cb d19aff 372456 694596','864130 e59237 ffe280 774434 a76544','183567 328bd9 97faff 292f62 486ca7','5e2346 bf3676 ff9db4 54305d 854665']
def character(hair,style,skin,outfit,pose):
    a,b,c,d=hairs[hair].split();shade,blush,skin=faces[skin].split();dark,mid,hi,cloth,trim=clothes[outfit].split();back=pose>=3;step=[0,1,-1][pose%3]
    for j in range(11):
        n=6+j//3;box(16-n,22+j,2*n,1,dark);box(17-n,22+j,2*n-3,1,mid)
    for k in (-1,1):
        x=14+k*3;y=31+min(0,k*step*2)
        box(x,y,4,6,ink);box(x,y+1,3,2,navy);box(x,y+3,4,2,brown);box(x,y+3,3,1,bronze);box(x-(k<0),y+5,5,1,ink);dot(x+1,y+4,gold)
    box(10,23,12,9,cloth);box(12,23,7,7,trim);box(15,23,2,8,white);box(10,29,12,2,brown);box(14,29,4,2,gold);box(15,29,2,1,lite)
    for k in (-1,1):
        x=14+7*k;y=24+step*k
        box(x,y,4,6,cloth);box(x,y,4,3,trim);box(x,y,3,1,white if outfit==4 else hi);box(x,y+5,4,1,gold);box(x,y+6,3,2,blush);box(x,y+6,2,1,skin)
    if outfit in (1,2,5):
        for j in range(4):box(11-j,31+j,10+j*2,1,[cloth,trim,cloth,gold][j])
    if outfit==3:box(12,25,8,5,bronze);box(14,26,4,3,brown)
    if outfit==4:
        for j in range(4):box(11+j,25+j,10-2*j,1,'b3d9ef' if j%2 else '7097cc')
    if back:
        for j in range(9):box(10-j//4,24+j,12+2*(j//4),1,mid if j<8 else hi)
        gem(16,28,3,hi,gold);dot(16,28,white)
    box(9,21,14,4,dark);box(10,21,12,3,mid);box(11,23,6,1,hi);gem(19,24,1,lite,gold)
    for i in range(8):
        y=22+round(2*math.sin((i+step)*.5));box(9-i,y,1,3,dark);box(9-i,y,1,2,mid);dot(9-i,y,hi)
    if style in (1,2):
        for side in [-1,1]:
            x=14+side*9;box(x,11,4,15 if style==2 else 10,a);box(x+1,12,2,12 if style==2 else 8,b)
            if style==2:box(x,22,4,2,gold);box(x+1,24,3,3,c)
    oval(15,13,10,9,a);oval(15,11,10,8,b);oval(15,10,9,7,c)
    if not back:
        oval(16,15,8,7,shade);box(7,16,19,3,blush);box(9,13,15,7,blush);box(10,15,13,6,skin);box(12,20,9,2,skin)
        for x in (11,19):
            box(x,15,3,4,ink);box(x+1,17,2,2,blue if outfit%2==0 else pine);dot(x,15,white);dot(x+1,18,cyan);box(x-1,19,3,1,blush);box(x-1,14,4,1,a)
        box(15,20,2,1,shade);dot(24,19,gold)
    if style==0:
        for x,y in [(6,7),(12,2),(18,4),(24,7),(4,12)]:
            for j in range(5):box(x-j//2,y+j,1+j,1,c if j<3 else b)
        for x,y in [(7,15),(10,12),(13,14),(18,12),(21,13),(23,16)]:
            for j in range(6):box(x+j//2,y-j,1+j//2,1,b if j<2 else c)
    elif style==1:
        box(7,10,18,3,c);box(7,13,2,5,c);box(23,13,2,5,c);box(11,11,1,2,b);box(19,11,1,2,b);box(7,10,18,1,b);box(9,9,14,1,mid);star(8,12,hi)
    elif style==2:
        for x in (7,23):oval(x,7,4,4,b);oval(x,6,3,3,c);box(x-1,4,3,1,d);box(x-3,9,6,1,mid)
        for j in range(6):box(8+j,14-j,5,1,c);box(19-j,14-j,6,1,c)
    else:
        oval(11,5,5,4,b);oval(11,4,4,2,c);box(8,6,8,2,gold)
        for j in range(9):box(7+j,15-j,4,1,c);dot(7+j,15-j,b)
        box(21,11,3,2,b);box(23,13,2,3,b);star(21,10,gold)
    if back:
        oval(15,13,9,8,b);oval(15,11,9,6,c)
        for x in (9,13,17,20):line(x,16,x+1,19,c)
    for x,y in [(9,7),(12,6),(17,6),(20,7)]:box(x,y,2,1,d)
    if outfit==5:star(7,10,pink);star(10,9,lite)
    if outfit==4:
        for x in [11,15,19]:gem(x,5-(x==15),2,gold,lite)
        box(11,6,9,1,gold);dot(15,5,cyan)
    outline(32,40)
init(48*32,36*40)
for i in range(48):
    for j in range(36):
        offset(i*32,j*40);character(i%4,i//4%4,i//16,j//6,j%6)
save('actors')
# Ten columns of 24px inventory, action and destination glyphs.
def icon(i):
    if i==0:
        for x,y in [(5,15),(12,17),(6,10)]:
            line(x-2,y-2,x+6,y-8,brown,6);line(x-2,y-2,x+6,y-8,bronze,3);line(x-2,y-2,x+6,y-8,gold);oval(x,y,3,3,gold);oval(x,y,2,2,bronze);dot(x,y,lite)
    elif i==1:
        for x,y in [(13,10),(7,14),(15,15)]:gem(x,y,6,'89bfce',navy);gem(x-1,y-1,3,white,blue)
    elif i in [2,4]:
        line(8,20,15,5,pine,2)
        for j in range(3):
            for k in [-1,1]:
                x=13-j*2+k*4;y=6+j*4
                oval(x,y,3,3,leaf if i==2 else gold);line(x+2*k,y-2,x-3*k,y+3,pine if i==2 else bronze);box(x,y-2,2,1,lite)
        if i==2:oval(14,5,3,3,red);star(14,5)
    elif i==3:
        for j in range(5):box(2+j,8+j,1,10-2*j,blue)
        gem(12,9,5,blue,navy);oval(13,12,8,5,cyan);oval(13,11,7,4,blue);box(10,15,8,2,white);box(16,10,2,2,ink);dot(16,10,white);line(9,11,12,9,cyan)
    elif i in [5,18,33]:
        box(8,3,8,6,bronze);box(10,4,4,4,0);box(5,7,14,13,brown);box(4,9,16,9,bronze);box(6,6,12,6,'ec8b45');box(7,6,10,1,lite);box(4,12,16,2,brown);box(8,15,8,4,gold);box(9,16,6,3,bronze);gem(12,12,2,lite,gold)
        if i==5:box(7,9,10,9,white);gem(12,13,3,leaf,pine)
        if i==33:box(2,8,20,12,brown);box(2,7,20,5,bronze);box(2,12,20,2,gold);box(4,8,2,12,gold);box(18,8,2,12,gold);gem(12,13,3,lite,gold);box(11,12,2,3,brown)
    elif i==6:
        for j in range(-9,10):
            r=7-abs(j)*2//3;box(12-r,12+j,r,1,cyan);box(12,12+j,r,1,blue);box(12,12+j,r//2,1,violet)
        star(9,8,white)
    elif i==7:
        box(9,3,6,8,white);box(8,2,8,3,bronze);box(7,6,10,2,gold);oval(12,15,7,6,'a1d4f8');oval(12,16,6,5,'b63566');oval(12,15,5,4,red);star(10,14,white)
    elif i in [8,10]:
        line(4,18,17,5,white,3);oval(4,19,2,2,white);oval(13,11,7,6,brown);oval(13,10,6,5,bronze if i==8 else red);oval(15,8,5,4,gold if i==8 else pink);oval(15,8,3,2,bronze if i==8 else red);box(14,7,3,2,white)
    elif i in [9,29,35]:
        oval(12,12,9,9,[navy,navy,bronze][[9,29,35].index(i)]);oval(12,11,8,8,[cyan,violet,gold][[9,29,35].index(i)]);oval(11,10,6,6,['f2daff','7744bb',bronze][[9,29,35].index(i)]);gem(12,12,4,lite if i==35 else white,gold if i==35 else cyan);star(7,7,white)
    elif i==11:
        for y in range(3,21):
            r=6+round(2*math.cos(y*.62));box(12-r,y,2*r,1,brown);box(12-r+1,y,2*r-3,1,bronze);dot(13-r,y,gold)
    elif i==12:
        for j in range(16):
            x=4+int(math.sqrt(j)*2);box(x,20-j,1+j//2,1,'abcad8');box(x,20-j,1+j//3,1,white)
        line(9,4,18,7,gold,2)
    elif 13<=i<=16 or i==22:
        line(3,19,18,4,bronze,2);line(3,19,18,4,gold)
        if i==13:
            line(8,13,18,3,'85bcea',4);line(8,13,18,3,white,2);line(4,11,10,17,gold,2);gem(8,15,2,lite,cyan)
        elif i==14:gem(17,6,4,white,cyan);box(11,9,5,2,red);line(12,10,8,8,red,2)
        elif i==15:
            line(8,3,15,10,navy,6);line(8,3,15,10,cyan,3);line(8,3,15,10,white);gem(14,9,3,lite,gold)
        elif i==16:
            line(3,3,20,20,white);line(3,3,14,4,bronze,2);line(14,4,18,8,gold,2);line(18,8,20,20,bronze,2);gem(18,4,2,white,cyan)
        else:line(19,5,19,18,white);oval(19,18,2,2,red)
    elif i==17:
        box(6,10,13,9,bronze);box(7,17,11,4,red);box(7,17,11,1,gold)
        for j in range(4):
            y=[6,4,5,7][j];box(4+4*j,y,4,8,bronze);box(4+4*j,y,3,6,'ffa265');box(4+4*j,y,3,2,white)
        box(3,11,9,4,'ffba79');box(4,11,7,1,lite)
    elif i==19:
        box(5,5,14,15,'ebae6b');box(6,6,11,12,white);box(4,3,16,4,gold);box(4,3,16,2,lite);box(3,18,16,3,gold)
        for y in [9,12,15]:box(8,y,7,1,bronze)
        gem(16,16,3,red,brown)
    elif i in [20,21]:
        box(4,5,16,9,blue if i==20 else navy);box(7,6,10,13,navy);box(9,7,6,12,blue);box(9,4,6,3,gold);box(6,16,12,2,bronze);gem(12,11,3,white,cyan)
        if i==20:box(2,7,5,6,red);box(17,7,5,6,red);box(7,6,10,2,red)
        else:
            for j in range(9):box(4+j,13+j,16-j*2,1,blue);dot(4+j,13+j,gold);dot(19-j,13+j,gold)
            box(3,5,18,2,gold);gem(12,12,4,lite,gold)
    elif i in [23,32]:
        if i==32:box(5,10,14,10,'ffdc95');box(9,13,6,7,brown);box(16,4,2,5,bronze)
        for j in range(10):box(12-j,j+2,1+2*j,1,red if i==32 else gold);box(12,j+2,j,1,bronze)
        if i==23:box(3,12,18,7,bronze);gem(12,14,5,brown,ink);box(11,14,3,6,ink)
    elif i==24:
        box(4,4,16,16,brown);box(5,15,13,4,white);box(5,3,14,13,navy);box(6,3,2,13,violet);gem(13,10,4,gold,lite);box(13,17,3,5,red)
    elif i in [25,27]:
        for j in range(8):
            a=j*math.pi/4;line(12,12,12+int(9*math.sin(a)),12+int(9*math.cos(a)),gold)
        if i==25:gem(12,12,6,lite,gold);star(12,12,white);star(5,6,cyan)
        else:oval(12,12,6,6,'f87a44');oval(11,11,5,5,gold);star(10,10)
    elif i==26:
        for j in range(8):
            a=j*math.pi/4;line(10,10,10+int(8*math.sin(a)),10+int(8*math.cos(a)),'94b8d1',4)
        oval(12,12,7,7,'cef4ea');oval(12,12,5,5,navy);oval(12,12,3,3,0)
    elif i==28:
        gem(12,13,8,red,'b43458');oval(8,9,5,5,red);oval(16,9,5,5,red);box(5,7,4,2,white)
    elif i==30:
        box(5,4,9,14,brown);box(6,4,6,10,bronze);box(4,4,11,3,gold);box(6,14,14,6,brown);box(7,14,11,3,bronze);box(5,19,16,2,gold);star(8,13)
    elif i==31:
        box(10,10,4,11,bronze)
        for x,y in [(12,8),(8,12),(16,12)]:oval(x,y,5,5,pine);oval(x,y-2,4,3,leaf);box(x-2,y-4,3,1,lite)
    elif i==34:
        box(4,4,16,16,blue);box(7,4,10,6,white);box(13,4,2,5,navy);box(6,13,12,7,navy);box(8,15,8,5,cyan)
    elif i==36:
        box(2,6,20,13,'f4c27b');line(2,6,12,13,white,2);line(12,13,20,6,white,2);gem(12,14,3,red,brown)
    elif i==37:
        gem(12,13,8,red,'b83460');oval(12,9,7,6,red);oval(12,9,4,4,white);oval(12,9,2,2,navy)
    elif i==38:
        for j in range(6):box(4,3+j,j+1,1,bronze);box(20-j,3+j,j+1,1,bronze)
        oval(12,13,9,6,'f58640');oval(12,16,6,3,white);box(7,12,2,3,ink);box(16,12,2,3,ink);box(11,16,3,2,brown)
    elif i==39:
        oval(12,5,2,3,bronze);oval(12,18,3,3,bronze);oval(12,12,6,7,gold);box(6,11,12,6,gold);box(4,16,16,3,bronze);box(4,16,16,1,lite);box(8,9,2,5,lite)
    else:
        a,b,c=['6bdc98 1a635b 4da460','b4baff 60418a 9774c9','fff29b ac4b39 e88349','acfafa 255b88 46afbe','ffc7d1 783753 c56188'][(i+i//5)%5].split()
        oval(12,11,10,9,navy);oval(15,8,5,5,a)
        for j in range(9):box(10-j,8+j,2*j+1,1,b);box(10-j,8+j,j,1,c)
        box(3,16,18,3,b);box(6,19,12,1,c)
        if i%3==0:box(13,9,4,8,b);gem(15,9,3,a,c);dot(15,13,white)
        if i%3==1:box(14,11,2,7,brown);oval(14,12,3,3,c);oval(14,10,2,2,a)
        if i%3==2:box(5,17,14,2,blue);box(8,17,5,1,cyan)
        star(6,7,white)
    outline(24,24)
init(240,168)
for i in range(65):offset(i%10*24,i//10*24);icon(i)
save('glyphs')
# Hero selection landscape
import random
rng=random.Random(47)
init(224,192)
def blend(a,b,v):return bytes(round(x+(y-x)*v) for x,y in zip(rgba(a)[:3],rgba(b)[:3])).hex()
for y in range(H):box(0,y,W,1,blend('252259','ffae87',min(1,y/105)))
for i in range(98):dot(rng.randrange(224),rng.randrange(70),rng.choice([white,pink,'bebef5']))
for i in range(6):star(rng.randrange(20,200),rng.randrange(7,42),white)
oval(142,43,21,21,'ffdc8c');oval(142,41,19,19,'fff0b2')
for i in range(16):
    x=rng.randrange(24,200);y=rng.randrange(32,90)
    for j in range(5):box(x-rng.randrange(22),y+rng.randrange(6),rng.randrange(7,23),1,'ffb799')
for j in range(3):
    for x in range(W):
        y=round(80+15*j-13*math.cos(x*.083+j*2)-8*math.sin(x*.161)+rng.random()*3);box(x,y,1,192-y,['98568a','653f7b','453165'][j])
for i in range(9):
    x=22+8*i;y=55-abs(4-i)*-6+rng.randrange(-5,5);box(x,y,9,112-y,'412d62');box(x,y,3,112-y,'674680')
    for j in range(12):box(x+4-j//2,y-12+j,1+2*(j//2),1,'332653')
    box(x+4,y-17,1,8,ink);box(x+5,y-17,7,3,red)
    for j in range(y+3,106,7):box(x+3,j,2,3,gold)
box(0,114,W,50,'514580')
for i in range(320):
    x=rng.randrange(210);y=rng.randrange(114,162);box(x,y,rng.randrange(2,12),1,pink if abs(x-142)<rng.randrange(36) else '7470ac')
for side in [-1,1]:
    for j in range(17):
        x=112+side*rng.randrange(40,95);y=rng.randrange(65,137)
        for i in range(28):box(x-i//3,y+i,1+2*(i//3),2,'232447')
        box(x-2,y+25,4,167-y,'232447')
for x in range(0,224,16):box(x,135,4,20,'302445');box(x,134,4,1,'bb78a4')
box(0,136,W,4,'433158');box(0,135,W,1,'fdc58b');box(0,153,W,39,'261f40')
for j in range(5):
    for x in range(0,201,23):box(x,j*8+153,22,7,'503358');box(x,j*8+153,22,1,'ab6480')
for j in range(3):oval(112,158-j*2,43-j*3,8,['1f213a','e8a271','725072'][j])
for side in [-1,1]:
    for i in range(260):
        x=112+side*rng.randrange(43,107);y=rng.randrange(180-abs(x-112)//2,188);box(x,y,3,4,rng.choice(['333967','564179','9e5485',pink,'cd5b83']))
        if i%12==0:star(x,y,lite)
save('balcony')
# Regional trading posts. The base of each building is the interaction point.
def roof(x,y,n,col):
    a,b,c=col
    for j in range(n):
        w=6+j*4
        box(x-w,y+j*4,w*2,5,ink);box(x-w+1,y+j*4,w*2-2,3,a)
        for k in range(x-w+2,x+w-4,6):box(k,y+j*4,4,2,b);dot(k,y+j*4,c)
        box(x-w+1,y+j*4,2,1,c);box(x+w-3,y+j*4,2,1,c)
    box(x-7,y-1,14,2,c)
def window(x,y):
    box(x-1,y-1,10,13,ink);box(x,y,8,10,'e88041');box(x,y,7,8,gold);box(x,y,6,5,lite);box(x+3,y,1,10,brown);box(x,y+4,8,1,brown);box(x-2,y+10,12,2,bronze)
def tower(x,y,col):
    box(x-7,y,14,25,'847ba5');box(x-6,y,7,24,'f3d3c0');window(x-4,y+5);roof(x,y-12,4,col);box(x,y-24,1,13,gold);box(x+1,y-23,7,4,red);dot(x+8,y-20,red)
def lamp(x,y):
    box(x,y,1,7,ink);oval(x,y+10,4,6,red);box(x-2,y+5,4,10,gold);box(x-1,y+6,2,8,lite);box(x-3,y+4,6,1,brown);box(x-3,y+15,6,1,brown);box(x,y+16,1,3,gold)
def market(i):
    a,b,c=['a33648 e05441 ffbd67','3a4879 6276ac a6ece9','183f5a 296585 67d3d9','532c76 a360b2 eab7ed','903443 d24944 ffa748','145352 2a9472 92da83','313b79 3474b1 73dbff','743b47 bc594a fdb869','6b2347 9b3667 e67469','57348e 9060b8 e6bdeb'][i].split()
    col=a,b,c
    if i==2:
        for j in range(12):box(j*8+3,81,5,8,brown)
        for j in (81,86):box(1,j,94,2,navy);box(1,j,94,1,'8aa1af')
        for x in (18,35,61,77):oval(x,78,7,7,ink);oval(x,78,5,5,navy);oval(x,78,2,2,gold)
        box(9,46,77,29,a);box(13,43,69,4,navy);box(15,44,65,1,blue);box(7,73,81,4,ink);box(9,66,77,2,gold)
        for x in [14,27,56,69]:window(x,50)
        box(39,49,13,24,brown);window(41,51);box(41,64,8,6,bronze);box(42,65,6,4,brown);oval(84,61,4,10,navy);oval(86,60,3,5,lite);box(74,27,6,17,ink);box(71,26,12,5,navy);box(71,28,12,1,gold)
        box(12,30,2,15,brown);box(5,29,20,4,bronze);box(9,30,12,1,gold)
        oval(48,39,10,10,gold);oval(48,39,8,8,ink);line(48,39,48,33,white);line(48,39,52,41,white);dot(48,39,gold);return
    if i==1:
        box(46,28,5,47,brown)
        for k in range(4):
            m=math.pi*k/2+.48
            line(47,35,47+round(27*math.cos(m)),35+round(27*math.sin(m)),bronze,2)
            line(47+round(9*math.cos(m)),35+round(9*math.sin(m)),47+round(26*math.cos(m)),35+round(26*math.sin(m)),white,4)
        gem(48,36,4,gold,bronze)
    if i==3:
        for x,y,s in [(20,43,12),(39,37,14),(57,34,21),(72,43,10)]:
            for j in range(-s,s+1):
                r=1+(s-abs(j))//2;box(x-r,y+j,r*2,1,violet);box(x-r,y+j,r,1,cyan);dot(x-r,y+j,white)
            star(x,y-s+2,white)
    if i==4:
        box(15,34,3,44,brown);box(79,34,3,44,brown);box(11,32,76,4,red);box(9,30,80,3,ink)
        for x in (18,33,48,63,78):lamp(x,34)
    if i==5:
        for x in [17,66]:
            box(x,43,11,35,brown);box(x+2,42,8,32,bronze)
            for y in [42,55,68]:box(x,y,11,3,navy)
            oval(x+5,40,8,4,pine);oval(x+5,38,6,3,leaf)
        oval(48,42,12,9,'87c673');oval(48,38,10,6,'cfed98');box(44,29,7,4,bronze);line(34,44,27,35,leaf,5);oval(61,41,5,6,leaf);oval(61,41,3,4,0)
    if i==6:
        oval(48,36,21,21,gold);oval(55,30,19,19,0);star(52,32);star(65,41,cyan)
        for x in [17,76]:gem(x,42,6,cyan,blue)
    if i==7:
        box(29,30,38,34,bronze);box(31,32,34,14,white);line(30,31,47,42,bronze,2);line(47,42,64,31,bronze,2);gem(48,42,5,red,brown)
        for x in [14,72]:box(x,32,8,38,brown);box(x,33,8,10,red);box(x,36,8,1,gold)
    if i==8:
        oval(48,42,18,18,red);oval(48,41,15,15,gold);oval(48,41,12,12,brown);line(48,41,48,31,lite,2);line(48,41,55,45,white,2);gem(48,41,3,gold,lite)
        for x in (20,74):tower(x,46,col)
    if i==9:
        for x in (24,72):tower(x,46,col)
        tower(47,28,col);star(47,5)
    box(24,58,48,23,brown);box(27,60,42,14,'4a2840');box(20,80,56,3,ink);box(23,79,50,2,bronze)
    for x in [24,69]:box(x,53,4,27,bronze);box(x+1,55,1,24,gold)
    if i in (0,4,5,7):
        for k in range(9):
            x=21+6*k;cl=b if k%2==0 else white
            box(x,49,6,12,cl);box(x,58,6,3,a if k%2==0 else 'd99172');oval(x+2,60,2,2,cl)
        box(20,47,56,3,brown);box(22,47,52,1,gold)
    else:roof(48,37,6,col)
    for x in [19,77]:lamp(x,54)
    box(26,71,44,8,bronze);box(24,70,48,3,'eea452');box(26,76,44,2,brown)
    for j in range(8):
        x=j*5+30;y=68-j%2;oval(x,y,2,2,[red,leaf,gold,violet][(i+j)%4]);dot(x-1,y-1,white)
    gem(48,75,5,gold,bronze);star(48,75)
init(480,192)
for i in range(10):offset(i%5*96,i//5*96);market(i);outline(96,96)
save('markets')

init(160,36*12)
for i,pal in enumerate(['897a9f d4d6f6 ffffff','804147 d88045 ffb958','52323e 98553f c5855b','a13037 eb5a28 ffad47','64303b b9553c ee9e56','363760 6673a4 c4cff9','a74c2b f89136 ffd077','2b5476 3fbbae 6cfff4','563743 97514d f9bf76','1e6068 389d88 a5ffd6','282047 4a3876 9485cf','5b4579 b584e4 f7d7ff']):
 a,b,h=pal.split(); cat=i in [3,5,6,11];ant=i in [1,9];horse=i in [4,10];dr=i==7
 for f in range(4):
  offset(f*40,i*36);d=[0,1,0,-1][f];y=21-abs(d)*(3 if i==0 else 1)
  if i==8:
   for s in [-1,1]:
    for j in range(8):box(19+s*(7+j),y-3+j*d,2,9-j//2,b)
   oval(19,y,8,8,a);oval(19,y+1,5,6,h);oval(19,y-6,10,8,b)
   for s in [-1,1]:
    line(19+s*9,y-14,19+s*7,y-10,a,3);oval(19+s*5,y-6,4,4,white);oval(19+s*5,y-6,2,3,ink);dot(18+s*5,y-7,white)
   gem(19,y-2,2,gold,bronze);outline(40,36);continue
  for x in (11,23):
   for s in (-1,1):
    u=x+2*s;v=30+2*s*d*(1 if x==11 else -1);line(u,y,u+s*d,v,a if s==-1 else b,3);box(u+s*d,v,3,2,ink)
  if i==0:oval(8,y,4,4,white)
  elif cat or horse or dr:
   for j in range(10):
    yy=y+int(math.sin(j*.5+f)*2)+j*(1 if horse else -1);oval(12-j,yy,2,3 if j<8 else 2,white if cat and j>6 else (a if horse else b))
  oval(17,y+1,11,6,a);oval(17,y-1,11,5,b);box(11,y-5,12,2,h);box(16,y+4,8,2,white)
  v=y-(7 if ant or horse else 4)
  if horse:line(21,y,24,v-3,b,6);line(17,y-4,22,v-5,a,4);line(15,y-6,21,v-5,a,2)
  for x in [22,29]:
   if ant:
    line(x,v-4,x-2,v-11,gold,2);box(x-5,v-9,4,2,lite);box(x-4,v-11,2,3,lite)
   else:
    n=13 if not i else 9;box(x,v-n,3,n,a);box(x+1,v-n+1,1,n-2,pink if not dr else gold);box(x-1,v-6,6,4,b)
  oval(26,v,8,7,b);box(22,v-6,9,2,h);oval(31,v+3,5,3,white if i!=2 else pink);box(34,v+1,3,2,ink);box(27,v-2,3,4,ink);dot(28,v-2,white);box(24,v+2,3,1,pink)
  if ant:
   for j in range(4):box(10+j*3,y-3+j%2*3,2,2,white)
  if i==2:box(32,v+2,2,6,lite);box(30,v+6,3,2,lite)
  if i==6:
   for j in range(3):box(10+j*3,y-5,2,4,a)
  if dr:
   for j in range(10):box(17-j,y-5-j+d*3,2,10-j//2,h if j%3==0 else a)
   gem(24,v-4,2,gold,lite)
  if i in [9,10,11]:star(9,9+d,cyan)
  outline(40,36)
save('pets')
# Race crests and modular accessories. The central 32x40 pixels match actors.png.
init(48*8,48*7)
colors=[cyan,white,leaf,red,gold,violet,pink,blue,bronze,navy,lite,'5df0c4']
for n in range(56):
 offset(n%8*48,n//8*48)
 a=colors[n%12];b=blend(a,ink,.45)
 if n<20:
  for side in (-1,1):
   def bar(x,y,w,h,col):box(24+x if side==1 else 24-x-w,y,w,h,col)
   if n in (1,2,13,17):
    for j in range(8):bar(8+j,19-j//2,1,8-j,b);bar(8+j,19-j//2,1,max(1,6-j),a if n!=1 else 'ffd2a7')
    bar(9,25,2,3,gold)
   if n in (4,5,6,7,8,9,11,15,17):
    h=8 if n==7 else 6
    for j in range(h):
     k=7+(h-j)//2;x=k+(2 if n==9 and j<4 else 0);w=min(6,2+j if n!=7 else 4)
     bar(x,10-h+j,w,2,b);bar(x+1,10-h+j,max(1,w-1),1,a)
     if j>2 and n in (4,5,6,7):bar(x+1,11-h+j,2,1,pink)
    bar(7,11,5,1,gold)
   if n in (8,9,10,12,18,19):
    for j in range(6):
     x=21-j;v=15+3*j;h=12 if n==12 else 8-j
     for u in range(h):bar(x-u,v+u,2,4,b);bar(x-u,v+u,1,2,white if n in (10,18) else a)
    if n==12:gem(24+side*19,22,2,lite,white)
   if n in (6,16,5,4):
    for j in range(12):oval(24+side*(9+j//2),37-j,2+(n==6),3,white if j>8 else a)
   if n==3:bar(4,22,5,6,bronze);bar(2,27,5,5,brown);bar(2,28,2,3,gold)
   if n in (14,19,16):
    for j in range(3):gem(24+side*(5+j*3),9+j*2,3,leaf if n==14 else cyan,pine if n==14 else blue)
    star(24+side*10,11,pink if n==14 else white)
   if n in (10,19):bar(0,2,8,1,lite);bar(7,3,3,2,gold);bar(0,5,8,1,gold)
   if n==15:bar(7,24,7,8,'617a8b');bar(8,25,5,5,'91b3b5');gem(24+side*10,28,2,blue,cyan)
   if n==11:bar(2,24,1,2,white)
 elif n<32:
  r=n%4
  if r==0:
   for j in range(10):box(22-j,3+j,4+2*j,1,a if j<7 else b)
   box(10,12,28,2,gold);star(18,8)
  elif r==1:
   oval(24,11,14,5,b);oval(23,9,13,4,a);gem(31,10,3,white,gold)
  elif r==2:
   for j in range(5):gem(14+5*j,10-abs(2-j)%2*2,3,a,gold)
   box(12,12,24,2,b);star(24,11)
  else:
   for j in range(6):oval(32+round(math.sin(j*1.05)*4),15+round(math.cos(j*1.05)*4),2,2,a)
   gem(32,15,2,lite,bronze)
 elif n<44:
  box(16,26,16,4,b);box(16,26,16,2,a);gem(24,29,2,gold,white)
  for j in range(n%4+2):box(16-j,28+j,4,4,a)
 else:
  for s in (-1,1):
   for j in range(9):line(24+s*8,27+j,24+s*(14+j%4),22+j*(1+n%2),a if j%3 else b,2)
   gem(24+s*13,29,2,lite,gold)
 outline(48,48)
save('crests')
# Interior furnishings, shop fittings and plated meals, one 40x48 sprite per cell.
init(8*40,6*48)
def timber(x,y,w,h):
 box(x,y,w,h,brown);box(x+1,y+1,w-2,h-3,bronze);box(x,y,w,2,'edab62');box(x+1,y+1,w-2,1,'f7d588')
def trunk(x,y,w,h):
 for d in [x+1,x+w-4]:box(d,y+h-2,3,5,brown)
 timber(x,y,w,h)
 for d in [x+2,x+w-4]:box(d,y+3,2,h-5,'8e4738')
def pot(x,y,a):
 oval(x,y,6,2,brown);box(x-6,y-8,13,8,bronze);box(x-8,y-10,17,4,brown);box(x-8,y-10,17,2,a);box(x-5,y-6,2,5,'ee9163')
def shelf(x,y,w):
 for j in range(6):
  h=6+(j*7%3);b=[blue,leaf,red,violet,cyan,gold][j];box(x+4*j,y-h,3,h,b);box(x+4*j,y-h+2,3,1,white)
 timber(x-3,y,w,3)
for n in range(48):
 offset(n%8*40,n//8*48)
 a=colors[n%12];s=blend(a,ink,.47)
 if n in (1,2):
  w=16 if n==1 else 32;x=20-w//2
  for j in [x+1,x+w-4]:box(j,35,4,8,brown);box(j,40,4,2,gold)
  timber(x,17,w,20);box(x+2,20,w-4,11,'923452');box(x+3,20,w-6,9,'be5060');box(x+3,20,w-6,2,'f98275');box(x+1,29,w-2,5,'ed875b');box(x+1,29,w-2,2,'ffc781');gem(20,24,2,lite,gold)
  if n==2:
   for j in [4,30]:timber(j,25,6,10);box(j,24,6,5,'d36560')
 elif n in (3,19,26,27):
  trunk(3,24,34,16);box(4,23,32,7,'d88545');box(4,25,32,1,'f9cc77');box(6,27,27,1,'9a4937')
  if n==3:
   oval(18,22,11,4,white);oval(18,22,9,3,'4f8288');oval(17,18,5,6,cyan);box(13,13,9,2,gold);box(16,10,3,3,gold);box(9,16,4,3,cyan);box(22,16,3,5,cyan)
  if n==19:line(11,25,20,10,brown,3);line(15,8,25,14,'aacbd1',4);gem(28,22,4,blue,cyan)
  if n==26:
   for j in range(4):oval(9+j*7,24-j%2*3,4,4,colors[3+j]);dot(8+j*7,23-j%2*3,white)
  if n==27:box(6,18,28,7,red);box(8,20,24,2,gold);gem(20,22,4,lite,bronze)
 elif n in (4,5,21,22):
  trunk(5,6,30,34);box(7,9,26,29,brown)
  if n==4:
   for y in [17,27,37]:shelf(8,y,30)
  elif n==22:
   oval(20,8,10,5,bronze);oval(20,16,10,10,gold);oval(20,16,8,8,'fff1c1');line(20,16,20,10,brown);line(20,16,24,18,brown);box(19,26,2,8,gold);gem(20,34,3,lite,bronze)
  else:
   for j in [8,21]:
    box(j,10,11,26,bronze if n==5 else 'f7cc8b');box(j+2,12,7,18,'a15842' if n==5 else 'e6b687');gem(j+5,20,3,gold,'e19b60');box(j+1,32,9,2,brown)
   for j in [16,21]:box(j,25,3,3,lite)
 elif n==6:
  trunk(6,23,28,17);box(7,30,26,3,brown);box(8,23,24,4,'ee9060');box(17,30,6,6,gold);box(19,31,2,4,ink)
  for j in [9,28]:box(j,23,2,16,gold)
 elif n in (7,8,9,25):
  pot(20,41,cyan if n==7 else gold)
  if n==9:
   for y,w in [(28,13),(21,10),(14,7)]:
    for j in range(11):box(20-w*j//10,y-10+j,1+w*j//5,2,pine if j>7 else '4baf76')
   star(20,4)
  else:
   for j in range(7):
    x=20+round(12*math.sin(j*9));y=10+round(abs(x-20)*.8)+j%2*3;line(20,31,x,y,pine,2);oval(x,y+4,4,3,leaf);oval(x,y+6,3,2,'328260');
    if n in (7,25):oval(x,y,4,3,pink if j%2 else white);star(x,y,gold)
 elif n==10:
  trunk(5,34,30,6);box(4,15,32,19,navy);box(6,16,28,16,'266ca0');box(6,17,28,2,cyan);box(7,19,2,11,'57bed1');box(12,30,21,2,gold)
  for j in range(4):box(11+j*5,28-j,2,3+j,leaf);dot(12+j*4,20+j%2*5,white)
  oval(23,23,4,2,'ff9d60');box(17,21,2,4,'f36662');dot(25,22,ink)
 elif n in (14,15):
  oval(20,40,9,3,brown);box(19,19,3,22,gold);box(16,35,9,4,bronze);oval(20,17,9,9,bronze);oval(20,16,7,9,'ffaf50' if n==14 else violet);oval(19,16,4,6,lite if n==14 else cyan);box(12,8,17,3,brown);box(13,8,15,2,gold);box(12,22,17,2,gold);gem(20,6,3,gold,lite);star(19,15)
 elif n in (16,17):
  trunk(3,15,34,25);box(6,18,28,21,'504157');box(10,23,20,16,ink);oval(20,28,10,8,ink)
  for j in range(5):oval(13+j*3,34,3,4+j*3%7,'ff6329');oval(13+j*3,36,2,2+j%3,lite)
  if n==17:oval(20,11,9,5,navy);box(10,7,21,3,cyan);box(18,4,5,3,bronze)
  else:box(8,8,5,7,red);star(10,6);gem(29,11,4,leaf,pine)
 elif n==18:
  trunk(6,12,28,29);box(8,15,24,20,'ffe1af');box(10,16,20,7,white);box(8,25,24,13,'9e4b77');box(8,25,24,3,pink);box(8,29,24,1,'ffde8a');gem(20,33,3,gold,'dd716f')
 elif n==20:
  trunk(2,16,36,24);box(4,18,32,10,'4b2837');box(4,27,32,8,white);box(16,20,9,5,lite)
  for j in range(9):box(5+j*3,27,2,5 if j%3 else 8,ink)
 elif n==23:
  box(17,9,6,32,brown);box(5,18,30,4,bronze);oval(20,13,7,7,'f3b872');box(13,11,14,3,red);trunk(13,19,14,12);gem(20,25,4,red,white);box(11,40,18,3,brown)
 elif n==24:
  trunk(8,30,24,10);gem(20,17,11,violet,blue);gem(18,15,7,cyan,'538ede');star(16,12);star(31,7)
 elif n>=28:
  j=n-28;oval(20,35,17,6,'9e7b80');oval(20,33,17,6,white);oval(20,33,14,4,'ddba99');oval(20,32,14,4,'ffefc1')
  if j in (0,3,5,7,8,18):
   oval(20,28,13,8,blue if j%2 else red);oval(20,25,14,6,white);oval(20,25,12,4,'ab5635' if j!=8 else pine)
   for b in range(5):oval(12+b*4,25+b%2,2,2,colors[(j+b)%12])
   if j==7:line(23,26,33,9,brown,2);line(21,26,29,9,bronze,2)
  elif j in (2,9,10,19):
   for b in range(3):box(9+b,28-b*5,22-b*2,6,'d47851' if j==19 else 'ffb490');box(9+b,28-b*5,22-b*2,2,white)
   oval(20,15,5,4,red);dot(19,14,white);box(20,10,4,3,leaf)
  elif j in (11,12,13,14):
   for b in range(3):
    x=9+b*11;oval(x,28,5,6,white);box(x-5,23,10,4,['ef7562',ink,gold,'ecbd7a'][j-11]);box(x-4,24,7,1,lite)
    if j==12:box(x-2,27,5,7,ink)
  else:
   for b in range(4):
    x=9+b*7;y=28-b%2*3;oval(x,y,5,5,brown);oval(x,y-2,5,5,bronze if j%2 else gold);line(x-3,y-5,x+1,y-1,'ffe898');box(x+2,y+2,4,2,pine)
  for b in (5,31):box(b,31,4,2,leaf)
 outline(40,48)
save('interiors')
