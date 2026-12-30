# Makes ultra.mp3, the ultra marathon song. Needs numpy, scipy, ffmpeg, libfluidsynth, libflite and the TimGM6mb sound bank. Then: ffmpeg -i game.wav -b:a 112k ultra.mp3
import numpy as np, ctypes as C, wave, sys
from scipy.signal import butter, sosfilt, fftconvolve, resample_poly
from say import say
SR=44100; BPM=124; BEAT=60/BPM; BAR=4*BEAT; BARS=54; N=int((BARS*BAR+3.5)*SR); rng=np.random.default_rng(4)
F=C.CDLL('/usr/lib/x86_64-linux-gnu/libfluidsynth.so.3')
for n in ('new_fluid_settings','new_fluid_synth'): getattr(F,n).restype=C.c_void_p
F.new_fluid_synth.argtypes=[C.c_void_p]; F.fluid_settings_setnum.argtypes=[C.c_void_p,C.c_char_p,C.c_double]; F.fluid_settings_setint.argtypes=[C.c_void_p,C.c_char_p,C.c_int]
F.fluid_synth_sfload.argtypes=[C.c_void_p,C.c_char_p,C.c_int]; F.fluid_synth_noteon.argtypes=[C.c_void_p]+[C.c_int]*3; F.fluid_synth_noteoff.argtypes=[C.c_void_p]+[C.c_int]*2; F.fluid_synth_program_change.argtypes=[C.c_void_p]+[C.c_int]*2
F.fluid_synth_write_float.argtypes=[C.c_void_p,C.c_int,C.c_void_p,C.c_int,C.c_int,C.c_void_p,C.c_int,C.c_int]
st=F.new_fluid_settings(); F.fluid_settings_setnum(st,b'synth.sample-rate',float(SR)); F.fluid_settings_setnum(st,b'synth.gain',.6); F.fluid_settings_setint(st,b'synth.reverb.active',0); F.fluid_settings_setint(st,b'synth.chorus.active',0)
sy=F.new_fluid_synth(st); assert F.fluid_synth_sfload(sy,b'/usr/share/sounds/sf2/TimGM6mb.sf2',1)>=0
def play(notes,prog,drum=False):
    """notes: (start beat, length in beats, midi, velocity)"""
    ch=9 if drum else 0
    if not drum: F.fluid_synth_program_change(sy,0,prog)
    ev=[]
    for b,l,m,v in notes:
        t=max(0,b*BEAT+rng.normal(0,.004)); ev+=[(int(t*SR),1,m,int(np.clip(v+rng.normal(0,4),1,127))),(int((t+l*BEAT)*SR),0,m,0)]
    ev.sort(); out=np.zeros((N,2),np.float32); at=0
    def go(to):
        nonlocal at
        n=min(to,N)-at
        if n>0:
            a=np.zeros((n,2),np.float32); F.fluid_synth_write_float(sy,n,a.ctypes.data,0,2,a.ctypes.data,1,2); out[at:at+n]=a; at+=n
    for t,on,m,v in ev:
        go(t); F.fluid_synth_noteon(sy,ch,m,v) if on else F.fluid_synth_noteoff(sy,ch,m)
    go(N); z=np.zeros((SR*4,2),np.float32); F.fluid_synth_write_float(sy,SR*4,z.ctypes.data,0,2,z.ctypes.data,1,2); return out.astype(np.float64)
def filt(x,kind,f,o=2): return sosfilt(butter(o,f,kind,fs=SR,output='sos'),x,axis=0)
hz=lambda m:440*2**((m-69)/12)
def put(out,t,x,g=1,pan=0):
    i=int(t*SR); n=min(len(x),len(out)-i)
    if n<=0: return
    out[i:i+n,0]+=x[:n]*g*np.sqrt((1-pan)/2)*1.414; out[i:i+n,1]+=x[:n]*g*np.sqrt((1+pan)/2)*1.414
# ---- the plan: chords per bar as (root midi in octave 3-ish, minor?)
D,A,Bm,G,Em=(50,0),(45,0),(47,1),(43,0),(52,1)
V=[Bm,G,D,A]; H=[D,A,Bm,G,D,A,G,D]
up=lambda q,n:[(r+n,m) for r,m in q]
CH=[D,D,G,A]+[D,A,Bm,G]+V+V+H+V+V+H+[G,A,Bm,A]+up(H,2)+[(52,0),(52,0)]
assert len(CH)==BARS
sec=lambda b:'intro' if b<4 else 'hookA' if b<8 else 'v1' if b<16 else 'c1' if b<24 else 'v2' if b<32 else 'c2' if b<40 else 'bridge' if b<44 else 'c3' if b<52 else 'end'
full=lambda b:sec(b) in('c1','c2','c3')
def tri(c): r,m=c; return [r,r+(3 if m else 4),r+7]
MEL=[[(0,.5,78),(.5,.5,78),(1,1,81),(2,.5,78),(2.5,.5,76),(3,1,74)],[(0,.75,76),(.75,.75,76),(1.5,.5,73),(2,1.4,76),(3.5,.5,69)],[(0,.5,74),(.5,.5,74),(1,1,78),(2,1,83),(3,.5,81),(3.5,.5,78)],[(0,1,79),(1,.5,78),(1.5,.5,76),(2,1.4,74),(3.5,.5,69)],
 [(0,.5,78),(.5,.5,78),(1,1,81),(2,.5,78),(2.5,.5,76),(3,1,74)],[(0,.75,81),(.75,.75,81),(1.5,.5,83),(2,1,81),(3,1,76)],[(0,.5,79),(.5,.5,81),(1,1,83),(2,.5,81),(2.5,.5,79),(3,.5,78),(3.5,.5,76)],[(0,2,74),(3,.5,69),(3.5,.5,73)]]
def mel(b0,n,tr=0,vel=100): return [(4*(b0+i)+a,l*.95,m+tr,vel) for i in range(n) for a,l,m in MEL[i%8]]
lead=mel(4,4)+mel(16,8)+mel(32,8)+mel(44,8,2)+[(208,3.5,76,110)]
# ---- instruments from the sound bank
koto=[]; 
for b in range(BARS-2):
    t=tri(CH[b]); s=sec(b); pat=[0,2,1,2,0,2,1,2] if s!='v2' else [0,1,2,1]
    arp=[t[0]+24,t[1]+24,t[2]+24]
    for i,p in enumerate(pat): koto.append((4*b+i*4/len(pat),1.2,arp[p]+(12 if i%8==4 else 0),[62,78][i%2==0]-(8 if full(b) else 0)))
koto2=[(4*b+x,.9,m,96) for b in range(24,32,2) for x,m in ((0,78),(1,81),(1.5,83),(2.5,81),(3,78),(4.5,76),(5,74),(6,69))]
sham=[(4*b+x,.4,tri(CH[b])[int(x*2)%3]+24,88) for b in range(40,44) for x in np.arange(0,4,.5)]
strings=[(4*b,3.95,m+12,70 if full(b) else 58) for b in range(4,BARS) for m in tri(CH[b])]
brass=[(4*b+x,l,m+12,104) for b in range(BARS) if full(b) or sec(b)=='end' for x,l in ((0,.4),(1.5,.4),(3,.5)) for m in tri(CH[b])]+[(4*b+x,.35,m+12,98) for b in range(40,44) for x in (0,.75,1.5,2.5,3) for m in tri(CH[b])]
piano=[(4*b+x,.45,m+12,82) for b in range(4,BARS-2) if sec(b)!='v2' for x in (.5,1.5,2.5,3.5) for m in tri(CH[b])]
flute=[(b,l,m+12,80) for b,l,m,v in lead]; 
taiko=[(4*b+x,1,m,v) for b in range(BARS-2) for x,m,v in (((0,45,118),(1.5,45,96),(2,52,108),(3,45,100),(3.5,52,92)) if sec(b) in('intro','bridge') else ((0,45,100),(2.5,52,82)))]+[(4*43+i*.25,.4,48,70+i*3) for i in range(16)]+[(208,2,45,125),(208,2,40,125)]
dr=[]
for b in range(BARS-2):
    s=sec(b); q=4*b
    if s!='intro' and s!='v2':
        dr+=[(q+x,.2,39,96) for x in (1,3)]+[(q+x,.2,38,92) for x in (1,3)]+[(q+i*.5,.1,42 if i%2==0 else 46 if full(b) else 42,64 if i%2==0 else 78) for i in range(8)]+[(q+i*.25,.1,70,46) for i in range(16)]
    if s in('v2',): dr+=[(q+2,.2,39,80)]+[(q+i,.1,42,52) for i in range(4)]+[(q+i*.5+.5,.1,54,40) for i in range(0,8,2)]
    if full(b): dr+=[(q+i,.2,54,70) for i in range(4)]
    if b in(4,16,20,32,36,44,48): dr+=[(q,2,49,112)]
    if b in(7,15,23,39,47): dr+=[(q+2+i*.25,.2,[50,50,47,47,45,45,41,41][i],100) for i in range(8)]
for i in range(32): dr.append((4*30+i*.25,.1,38,40+i*2))
dr.append((208,3,49,120)); dr.append((208,3,57,110))
P=lambda nts,pg,**k:play(nts,pg,**k)
kto=P(koto,107)*.8+P(koto2,107)*1.1; shm=P(sham,106); strn=P(strings,48); brs=P(brass,61)+P(brass,56)*.4; pno=P(piano,0); flt=P(flute,73); tko=P(taiko,116); drm=P(dr,0,drum=True)
# ---- deep parts, made from scratch
def saw(f,n,det=0): p=np.cumsum(np.full(n,f*(1+det)/SR))+rng.random(); return 2*(p%1)-1
kick=np.zeros((N,2)); duck=np.ones(N); n=int(.42*SR); u=np.arange(n)/SR; K=np.sin(2*np.pi*(46*u+ (150/30)*(1-np.exp(-30*u))))*np.exp(-u*8.5)+np.exp(-u*300)*.5
k_at=[4*b+x for b in range(4,BARS-2) for x in ((0,1,2,3) if sec(b)!='v2' else (0,))]+[208]
rel=int(.30*SR); d=1-.62*np.exp(-np.arange(rel)/SR*11)
for q in k_at:
    put(kick,q*BEAT,K,.95); i=int(q*BEAT*SR); duck[i:i+rel]=np.minimum(duck[i:i+rel],d[:len(duck[i:i+rel])])
bass=np.zeros((N,2)); pad=np.zeros((N,2)); syn=np.zeros((N,2))
for b in range(BARS):
    r=CH[b][0]; r=r-12 if r>=45 else r; low=r if r>33 else r+12; s=sec(b); pat=[(0,1.4),(1.5,.45),(2,.9),(3,.45),(3.5,.45)] if s not in('intro','v2','end') else [(0,3.8)]
    for j,(x,l) in enumerate(pat):
        m=low-0+(12 if j==3 and full(b) else 0); n=int(l*BEAT*SR); u=np.arange(n)/SR; env=np.minimum(1,u*120)*np.minimum(1,(l*BEAT-u)*60)*(.75+.25*np.exp(-u*5))
        sub=np.sin(2*np.pi*hz(m)*u)+.25*np.sin(4*np.pi*hz(m)*u); grit=filt(saw(hz(m),n)+saw(hz(m),n,.006),'low',[480,900][full(b)])*.32
        put(bass,(4*b+x)*BEAT,(sub+grit)*env,.42)
    n=int(4.1*BEAT*SR); u=np.arange(n)/SR; env=np.minimum(1,u*(3 if s=='v2' else 14))*np.minimum(1,(4.1*BEAT-u)*10)
    for m in tri(CH[b])+[tri(CH[b])[0]+12]:
        for c,pn in ((-.007,-.8),(-.003,-.3),(.003,.3),(.007,.8)): put(pad,4*b*BEAT,saw(hz(m+12),n,c)*env,.035,pn)
pad=filt(pad,'low',1500); 
for b,l,m,v in lead:
    n=int((l*BEAT+.12)*SR); u=np.arange(n)/SR; env=np.minimum(1,u*90)*np.exp(-u*1.2)*np.minimum(1,(l*BEAT+.12-u)*9); vib=1+.004*np.sin(2*np.pi*5.5*u)*np.minimum(1,u*3)
    p=np.cumsum(hz(m)*vib/SR); q=np.cumsum(hz(m)*1.005*vib/SR); x=((2*(p%1)-1)+(2*(q%1)-1)+np.sign(np.sin(2*np.pi*p/2))*.4)*env; put(syn,b*BEAT,filt(x,'low',3800),.10)
# riser into the big choruses
rise=np.zeros((N,2))
for b in (14,30,42):
    n=int(2*BAR*SR); u=np.arange(n)/n; w=rng.normal(size=n); put(rise,b*BAR,(filt(w,'high',2500)*u**3+filt(w,'band',[400,2500])*u**4*.6),.10)
# ---- the words. One clear voice for each line, spoken naturally, with quiet copies of the same recording higher and lower so that it sounds like a crowd but every sound still lands together
import subprocess
def voice(vo,text,stretch):
    f='/tmp/v.wav'; say(vo,text,f,stretch,{'rms':118,'slt':196}[vo],{'rms':24,'slt':30}[vo]); outs=[]
    for cents in (0,5,-4,12):
        g='/tmp/v%d.wav'%cents; subprocess.run(['ffmpeg','-v','error','-y','-i',f,'-af','aresample=44100:resampler=swr,rubberband=pitch=%f:formant=preserved'%(2**(cents/12)) if cents else 'aresample=44100','-ac','1',g],check=True)
        w=wave.open(g); x=np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768.; outs.append(x)
    n=min(map(len,outs)); base=outs[0]; on=np.where(np.abs(base)>.02)[0]; i,j=max(0,on[0]-400),min(n,on[-1]+3000); res=[]
    for x in outs:
        x=filt(x[i:j],'high',130); x=x+filt(x,'band',[1800,5200],1)*1.1; e=np.sqrt(fftconvolve(x*x,np.ones(1764)/1764,'same').clip(0)+1e-7); x=x/(e**.42+.02); res.append(x/np.sqrt((x**2).mean()))
    return res
SAID=[]
def chant(out,beat,text,vo,stretch=1.12,crowd=.30):
    v=voice(vo,text,stretch); t=beat*BEAT; put(out,t,v[0],.1); SAID.append((round(t,2),round(len(v[0])/SR,2),text))
    for x,g,pn in ((v[1],crowd,-.6),(v[2],crowd,.6),(v[3],crowd*.6,0)): put(out,t,x,.1*g,pn)
def words(top):
    out=np.zeros((N,2)); SAID.clear()
    for k in (0,16):
        for b,t,vo in ((8,'Isaac is a great runner!','rms'),(10,'Lewis runs fast!','slt'),(12,'Three generations, at the park run!','rms'),(14,'With Grandad Tony, and Dad Stephen!','slt')): chant(out,4*(b+k)+.5,t,vo,1.15,.22)
    for k in (16,32,44):
        for b,t in ((1,top),(3,'Bring in the medals!'),(5,'Having all the fun!')): chant(out,4*(k+b)+.5,t,'rms',1.15,.42)
    return out
def room(x,secs,g,lo=250):
    n=int(secs*SR); u=np.arange(n)/SR; ir=np.stack([rng.normal(size=n),rng.normal(size=n)],1)*np.exp(-u*6.9/secs)[:,None]; ir=filt(filt(ir,'high',lo),'low',6500); ir/=np.sqrt((ir**2).sum(0)); return np.stack([fftconvolve(x[:,i],ir[:,i])[:len(x)] for i in (0,1)],1)*g
rms=lambda x:np.sqrt((x[np.abs(x).max(1)>1e-4]**2).mean()+1e-12)
lvl=lambda x,t:x*(t/rms(x)); D2=duck[:,None]
low=lvl(kick,.105)+lvl(bass,.092)*D2
tunes=lvl(kto,.075)+lvl(shm,.08)+lvl(brs,.085)*(.4+.6*D2)+lvl(pno,.055)*D2+lvl(flt,.05)+lvl(syn,.085)*(.35+.65*D2)
bed=lvl(pad,.070)*D2+lvl(strn,.062)*D2+lvl(tko,.062)+lvl(filt(drm,'high',160),.115)+rise*1.2
tunes+=room(filt(kto+brs*.5+syn*2+flt,'high',300),1.6,.05); bed+=room(tko,1.1,.10)
for name,top in (('game','The family is on top!'),):
    v=words(top)*1.75; dry=(v**2).sum(1); v+=room(v,.7,.05)
    gate=np.zeros(N)
    for t,l,_ in SAID: gate[int((t-.10)*SR):int((t+l+.05)*SR)]=1
    k=int(.12*SR); gate=np.convolve(gate,np.hanning(k)/np.hanning(k).sum(),'same') if False else fftconvolve(gate,np.hanning(k)/np.hanning(k).sum(),'same').clip(0,1); G=gate[:,None]
    b2=bed*(1-.45*G); b2-=filt(b2,'band',[400,5000],1)*.55*G; t2=tunes*(1-.80*G); music=low*(1-.12*G)+b2+t2; mix=music+v
    act=dry>np.percentile(dry[gate>.9],35); act&=gate>.9; bd=lambda q,l,h:10*np.log10((sosfilt(butter(3,[l,h],'band',fs=SR,output='sos'),q,axis=0)[act]**2).mean()); print('words over music while speaking:',' '.join('%d-%d:%+.0f'%(l,h,bd(v,l,h)-bd(music,l,h)) for l,h in ((300,700),(700,1500),(1500,3000),(3000,5000)))); print(SAID)
    mix=filt(mix,'high',28); mix=mix+filt(mix,'high',5000,1)*.35; mix*=.82/np.percentile(np.abs(mix),99.7); mix=np.tanh(mix*1.05)
    end=int((BARS*BAR+2.5)*SR); mix=mix[:end]; mix[-SR:]*=np.linspace(1,0,SR)[:,None]; w=wave.open(name+'.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix/np.abs(mix).max()*.93,-1,1)*32767).astype('<i2').tobytes()); w.close()
    print(name,len(mix)/SR,'peak rms',rms(mix))
