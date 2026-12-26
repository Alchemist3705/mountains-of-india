"""How far each smaller range is raised when it stands alone. Needs a 1/240 degree height grid of 66-99 E, 5-38 N."""
import json,math,sys,numpy as np,cv2
E=np.load(sys.argv[1],mmap_mode='r');out={}
for f in json.load(open('public/local/areas.json'))['features']:
    P=[np.array(p[0]) for p in f['geometry']['coordinates']];A=np.vstack(P);w,s=A.min(0);e,n=A.max(0)
    x0,x1=int((w-66)*240),int((e-66)*240)+1;y0,y1=int((38-n)*240),int((38-s)*240)+1;m=np.zeros((y1-y0,x1-x0),'u1')
    cv2.fillPoly(m,[np.round(np.c_[(p[:,0]-66)*240-x0,(38-p[:,1])*240-y0]).astype('i4') for p in P],1)
    h=np.asarray(E[y0:y1,x0:x1],'f4')[m>0];base=max(0,float(np.percentile(h,2)));top=float(np.percentile(h,99.9));rise=max(60,top-base)
    c=math.cos(math.radians((s+n)/2));ys,xs=np.nonzero(m);X=(xs-xs.mean())*c;Y=-(ys-ys.mean());C=np.cov(X,Y);ang=.5*math.degrees(math.atan2(2*C[0,1],C[0,0]-C[1,1]));ev=np.linalg.eigvalsh(C);long=math.sqrt(ev[1]/ev[0])
    # stand square to the long side, looking north as far as possible
    turn=-ang*min(1,max(0,(long-1.15)/.5)); km=4*math.sqrt(ev[1])*111.3/240; wide=4*math.sqrt(ev[0])*111.3/240
    vex=min(4.2,max(1.25,.135*min(wide*1.6,km)*1000/rise))
    out[f['properties']['slug']]=dict(base=round(base),top=round(top),vex=round(vex,2),lift=round(max(rise*.12,.022*km*1000/vex)),turn=round(turn))
json.dump(out,open('data/subrange-blocks.json','w'),separators=(',',':'))
for k in('gangotri','nanda-devi-group','nilgiri','kalsubai-range','saltoro','shimla-hills'): print(k,out[k])
v=[o['vex'] for o in out.values()];print(min(v),np.median(v),max(v))
