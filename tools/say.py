import ctypes as C, sys, wave, os
L='/usr/lib/x86_64-linux-gnu/'
g=C.RTLD_GLOBAL
for n in ('libflite.so.2.2','libflite_usenglish.so.2.2','libflite_cmulex.so.2.2'): C.CDLL(L+n,mode=g)
f=C.CDLL(L+'libflite.so.2.2'); f.flite_init()
class W(C.Structure): _fields_=[('type',C.c_char_p),('sr',C.c_int),('n',C.c_int),('ch',C.c_int),('s',C.POINTER(C.c_short))]
f.flite_text_to_wave.restype=C.POINTER(W); f.flite_text_to_wave.argtypes=[C.c_char_p,C.c_void_p]
f.flite_feat_set_float.argtypes=[C.c_void_p,C.c_char_p,C.c_float]
def say(voice,text,out,stretch=1.0,pitch=None,sd=None):
    v=C.CDLL(L+f'libflite_cmu_us_{voice}.so.2.2',mode=g); r=getattr(v,f'register_cmu_us_{voice}'); r.restype=C.c_void_p; r.argtypes=[C.c_char_p]; vx=r(None)
    feats=C.cast(vx+8,C.POINTER(C.c_void_p))[0]
    f.flite_feat_set_float(feats,b'duration_stretch',stretch)
    if pitch: f.flite_feat_set_float(feats,b'int_f0_target_mean',pitch)
    if sd: f.flite_feat_set_float(feats,b'int_f0_target_stddev',sd)
    w=f.flite_text_to_wave(text.encode(),vx).contents
    o=wave.open(out,'wb'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(w.sr); o.writeframes(C.string_at(w.s,w.n*2)); o.close(); print(out,w.sr,round(w.n/w.sr,2))
if __name__=='__main__':
    os.makedirs('/home/claude/t/v',exist_ok=True)
    for vo in ('awb','rms'):
        for k,t in (('run','Run harder! Not smarter!'),('scran','Scran to Japan!')): say(vo,t,f'/home/claude/t/v/{vo}_{k}.wav',.95)
