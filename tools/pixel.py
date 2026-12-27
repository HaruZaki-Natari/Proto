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
clothes += ['133f56 387884 89f2d6 183748 388085','391d41 99224a ffa25e 22203c 6e333e','83332b d94e41 ffb945 5a2029 af4d3b','333960 626dba a2d6ff 2b305f 5666ba','5f4533 ba7740 fff0ba 492c32 9d4e23','332657 895ac7 f9adff 2e244e 572d79','184854 479c9f b1f9ff f7d691 fff5dd','37433b 589459 b4e475 344245 70844a','40193a bd4e73 ffcac4 993154 fea49a','323658 50567a b9e4ff 202445 556688']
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
    if outfit>=6:
        if outfit in (6,8,11,14):
            for j in range(6):box(10-j,29+j,12+2*j,1,[dark,mid,cloth,mid,hi,gold][j])
        if outfit in (7,9,15):
            for x in [6,20]:box(x,23,6,3,hi);box(x,26,6,1,gold);dot(x+3,24,white)
        if outfit in (8,12,14):line(11,24,18,30,hi,2);line(20,24,15,29,dark,2)
        if outfit in (6,10,13):box(9,25,13,5,mid);box(11,25,9,4,cloth);box(12,30,6,3,bronze);box(12,30,6,1,gold)
        if outfit in (9,11,15):gem(16,28,3,hi,mid);dot(16,28,white)
        for j in range(2+outfit%4):dot(9+3*j,32,hi)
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
    if outfit in (8,14):star(23,10,hi);star(6,8,mid)
    if outfit in (11,15):gem(8,11,3,gold,hi)
    if outfit==5:star(7,10,pink);star(10,9,lite)
    if outfit==4:
        for x in [11,15,19]:gem(x,5-(x==15),2,gold,lite)
        box(11,6,9,1,gold);dot(15,5,cyan)
    outline(32,40)
init(48*32,6*len(clothes)*40)
for i in range(48):
    for j in range(6*len(clothes)):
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

# 6 frames across, 3 columns of coats. Top and bottom halves each hold all 24 species.
# Frame 0 is standing, frames 1–4 are a gait, frame 5 is a relaxed blink.
colors = ['aca0b9 e3dae6 fffbfa','804147 cd7948 f8bd73','503238 91543b c78862','992b37 ec652d ffbb69',
 '5a2b33 ad5031 ef9861','363757 64719f b3c5f6','a74c2b f69037 f8cd70','214b6c 279c96 75ffe1',
 '51323a 965048 f6be72','1b565e 289580 9fffc9','221e3e 413960 8582bb','554276 b893e4 fcd7fa',
 '854028 e18531 ffe8bd','4c505d a5a8b9 fbf7ed','533739 92573c e0a163','793744 c07451 ffd294',
 '872539 e24d38 ffd563','5c3882 b3ace1 ffeaff','753848 cd6343 efb052','303f4f 687588 fffeec',
 '784942 c9a579 fffbca','35477d 478eba d3ffff','4a354a 82524d cf8e58','322d5b 6c47b6 f2a1ff']
def beast(k,coat,f):
    a,b,h=colors[k].split()
    if coat:
        tint=['','fee68b','6e4f86','fffbe2','1b424f','f69872'][coat]
        a,b,h=blend(a,tint,.15),blend(b,tint,.32),blend(h,tint,.18)
    horse=k in (4,10,17,20); deer=k in (1,9); dragon=k in (7,16,21,23)
    cat=k in (6,12,13); ram=k==15; bear=k in (14,22); boar=k==2
    gait=[0,-1,0,1,0,0][f]; step=[0,0,-1,0,1,0][f]
    up=abs(step); y=(26 if horse or deer else 29)-up; blink=f==5
    night=blend(a,ink,.44); cream=blend(h,white,.65)
    def eye(x,y):
        if blink:box(x,y+1,4,1,ink);return
        box(x,y-1,3,4,ink);dot(x,y-1,white);box(x+1,y+2,2,1,cyan if dragon else gold)
    if k in (8,18):
        y=29-3*step
        for d in (-1,1):
            for j in range(18):
                v=y+round((gait-.25)*j*.86)
                box(35+d*(7+j),v,2,14-j//2,a if j%4 else cream)
                box(35+d*(7+j),v,2,6-j//5,b)
            box(34+d*4,y+12,4,3,gold)
        oval(35,y+4,10,10,b);oval(35,y+5,7,7,cream)
        for j in range(5):box(29+3*j,y+4+j%2*3,2,2,a)
        oval(35,y-6,12,10,b)
        for d in (-1,1):
            line(35+d*10,y-16,35+d*8,y-10,a,3)
            oval(35+d*6,y-6,5,5,cream);eye(34+d*6,y-6)
        gem(35,y-1,2,gold,bronze)
        for j in range(1+coat):dot(31+j*2,y+2+j%2,night)
        if k==18:star(35,y-13);line(36,y-16,40,y-22,red,2)
        return
    # Tail and far limbs. Knees and hocks bend in opposition.
    if k==0:oval(21,y+2,5,5,white)
    else:
        for j in range(19 if dragon else 15):
            x=24-j
            v=y-4+round(math.sin(j*.32+step+blink)*2)+round(j*(.93 if horse else -.46 if k in (3,6,11,18) else .38))
            rad=(3 if horse else (5-j//4 if dragon else 4 if k in (3,11) else 2))
            if j>11 and not dragon:rad=max(1,rad-(j-11))
            oval(x,v,max(1,rad-1),rad,cream if j>11 and k in (3,11,13,19) else a if horse or j%6==2 else b)
            dot(x,v-rad+1,h if not horse else b)
            if dragon and j%3==0:line(x,v-rad,x-2,v-rad-2,h,2)
    def legs(near):
        for side in (-1,1):
            x=34+side*(11 if near else 7)
            sign=side*(1 if near else -1)
            toe=x+gait*sign*6+(side if near else 0)
            knee=x+(side*2 if horse or deer else side)+gait*sign*3
            ground=47-(0 if near else 2)-max(0,step*sign)*4
            col=b if near else a
            line(x-2,y,knee-2,37,col,4)
            line(knee-1,38,toe-1,ground-2,col if not horse or coat%2 else cream,3)
            if horse or deer:
                oval(x,y+4,3,5,col);box(knee-1,37,3,2,h if near else a);box(toe-1,ground-4,3,2,cream if coat%2 else a)
            box(toe-1,ground-1,5,3,night if horse or deer else col)
            if near:box(toe,ground-1,3,1,h if not horse else a)
            if dragon or bear:
                for j in [0,2,4]:dot(toe+j,ground+1,cream)
    legs(False)
    if dragon:
        for side in [-1,1]:
            top=6+gait*4+3*blink
            for j in range(23):
                x=32-j+side*3
                v=top+abs(j-12)//2
                end=y-4-j//4-abs(j%8-4)
                box(x,v,1,max(1,end-v),[a,b,night][j//8])
                box(x,v,1,2,h if side==1 else b)
            for j in [8,15,22]:line(21+side*3,top,32-j+side*3,y-6-j//4,a,2)
            line(20+side*3,top,18+side*3,top-1,cream,2)
    oval(34,y,16,8 if not bear else 10,a);oval(34,y-2,16,7 if not bear else 9,b)
    oval(25,y,8,8,b);oval(44,y,7,8,b);box(24,y-7,20,2,h)
    if not horse:box(34,y+5,11,2,cream)
    legs(True)
    # Individual markings stay attached to the coat on all frames.
    if coat==1 or k in (1,9,13,22):
        for j in range(6):oval(22+j*3,y-2+(j%2)*3,1,1,cream if k!=13 else a)
    if coat==2 or k in (6,12,19):
        for j in range(4):line(22+4*j,y-7,24+4*j,y-3+j%2*4,night,2)
    if coat==3:oval(26,y-2,6,5,cream);oval(31,y+1,4,4,cream)
    if coat==4:oval(25,y-1,5,6,night);oval(31,y-4,4,4,night)
    if coat==5:
        for j in [0,1,2]:line(25+j*4,y-6,22+j*4,y+1,cream,2)
    if horse or deer or dragon:
        # Neck, windblown mane, jaw and tapering muzzle.
        v=12+up+blink*3+(2 if deer else 0)
        line(38,y-8,46,v-1,a,9);line(41,y-5,47,v,b,8);line(48,v+3,48,y-2,h,3)
        for j in range(6 if horse or deer else 7):
            line(48-j,v-3+j*2,40-j+gait,v-2+j*2,night,3)
            line(45-j,v-3+j*2,39-j+gait,v-2+j*2,b if not dragon else h)
        for j in [0,5]:line(48+j,v-2,46+j,v-7,a,3);dot(47+j,v-5,h)
        oval(52,v,7,6,b);line(54,v-2,59,v+4,b,6)
        oval(61,v+7,5,3,cream if coat in (1,3,5) else a);box(64,v+6,2,2,night)
        box(60,v+9,4,1,night);box(53,v-5,5,2,h)
        if coat%2==1:line(56,v-2,60,v+5,cream,2)
        eye(53,v+1)
        if horse and k!=20:
            line(54,v+3,59,v+9,night);box(58,v+8,2,2,gold)
            line(49,v+1,55,v+9,night);line(52,v+10,43,y+2,a)
            line(21,y-4,13,y+4,night,3);line(13,y+4,11+step,y+15,night,3);line(14,y+2,9+step,y+13,a,2)
        if deer:
            for x in [47,54]:
                line(x,v-2,x-3,v-11,gold,2);box(x-6,v-8,5,2,cream);box(x+1,v-10,2,5,cream)
        if k==17:line(55,v-4,60,v-11,gold,2);dot(60,v-11,white)
        if k==20:
            for x in range(46,56,3):oval(x,v-5,3,3,cream)
            for x in range(22,46,4):oval(x,y-7,4,3,cream)
        if dragon:
            for j in range(4):line(47+j,v+j,40+j,v+2+j*2,h,2)
            line(54,v-2,48,v-10,cream,2)
            line(48,v-3,39,v-9,gold,3);line(48,v-4,39,v-9,cream)
            for j in range(4):gem(42+j*2,26-j*3,2,h,a)
            gem(55,v-4,2,gold,lite);box(62,v+10,1,2,white)
            for j in range(5):box(23+4*j,y-2+j%2*2,2,2,h)
        return
    v=y-6+(2 if blink else 0)
    oval(48,v,10,9,b)
    for x in [39,50]:
        if bear or ram:oval(x+1,v-7,4,4,a);oval(x+1,v-7,2,2,pink)
        else:
            n=16 if k==0 else 9
            line(x,v-5,x-2+gait,v-n,a,4);line(x+1,v-5,x+gait,v-n+1,pink,2)
            box(x-1,v-6,7,4,b)
    box(41,v-7,12,2,h);oval(54,v+4,7 if not cat else 5,4,pink if boar else cream)
    box(58,v+1,3,3,ink);box(54,v+6,4,1,a)
    if k==19:box(45,v-2,13,5,night);box(45,v-5,9,2,cream)
    eye(50,v)
    if cat:
        for j in [0,2]:box(45,v+4+j,6,1,white)
        for x in [44,48,52]:box(x,v-7,2,3,night)
    if k in (3,5,11,12,13):
        for j in range(5):line(42-j,v+4+j,39-j,v+6+j,h,2)
        if k in (3,11):
            for j in range(12):oval(21-j,v+1-round(j*.33),3,5 if j<9 else 3,b if j<9 else cream)
        if k==5:line(37,v-7,43,v-8,night,3);line(37,v-6,39,v-12,night,2)
    if k==0:oval(28,y+5,7,9,b);oval(32,y+14,6,2,h)
    if ram:oval(42,v-3,6,6,bronze);oval(42,v-4,5,5,gold);oval(43,v-3,3,3,b);dot(42,v-3,night)
    if boar:line(57,v+7,60,v+3,lite,2)
    if k in [9,10,11,18,23]:star(40,v+6,cyan)
init(72*18,52*48)
for kind in range(24):
    for coat in range(6):
        for frame in range(6):
            offset((coat%3*6+frame)*72,(kind+24*(coat//3))*52)
            beast(kind,coat,frame);outline(72,52)
save('pets')
init(96,96)
for j,metal in enumerate(['b0b8bc','84d2ec','cc89fa']):
    for k in range(3):
        offset(32*k,32*j)
        line(5,25,20,10,brown,3);line(5,25,20,10,'efa559')
        if k==1:
            for i in range(20):
                x=10+i;y=4+i*i//23
                box(x,y,2,4 if i<16 else 2,metal);box(x,y,2,1,white)
        elif k==0:
            for i in range(10):box(16-i//2,5+i,8+i,1,metal)
            line(14,13,23,15,white,2)
        else:
            for i in range(25):
                a=4+i*.19;box(round(18+math.cos(a)*8),round(14+math.sin(a)*9),3,3,metal)
        gem(18,10,2,gold,white);outline(32,32)
save('field')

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
