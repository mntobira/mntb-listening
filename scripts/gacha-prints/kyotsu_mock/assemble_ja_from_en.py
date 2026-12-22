import subprocess,numpy as np,re,json,wave,os,sys
R='/tmp/gin2/all_audio_delivery/original_120_tracks/'
P='/tmp/gin2/all_audio_delivery/re-record_project/'
SR=24000
def rd(f,a=None,b=None):
    c=['ffmpeg','-loglevel','error']
    if a is not None: c+=['-ss',str(a),'-to',str(b)]
    c+=['-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-']
    return np.frombuffer(subprocess.run(c,capture_output=True,check=True).stdout,dtype=np.float32).copy()
def fade(x,ms=12):
    n=int(SR*ms/1000); x=x.copy(); x[:n]*=np.linspace(0,1,n); x[-n:]*=np.linspace(1,0,n); return x
def sil(s): return np.zeros(int(SR*s),dtype=np.float32)
def speech_rms(x):
    fr=int(SR*0.03); n=len(x)//fr
    r=np.sqrt((x[:n*fr].reshape(n,fr)**2).mean(1)); r=r[r>10**(-45/20)]
    return float(np.sqrt((r**2).mean())) if len(r) else 1e-6
def trim(x,th=10**(-48/20)):
    idx=np.where(np.abs(x)>th)[0]; return x[max(0,idx[0]-int(SR*.05)):idx[-1]+int(SR*.08)]
def split_mid(x):
    """2回分が連続している英語を、真ん中付近のいちばん長い無音で2つに分ける。見つからなければ None"""
    fr=int(SR*0.02); n=len(x)//fr
    r=np.sqrt((x[:n*fr].reshape(n,fr)**2).mean(1))<10**(-42/20)
    L=n; best=None;i=int(L*.3)
    while i<int(L*.7):
        if r[i]:
            j=i
            while j<n and r[j]: j+=1
            if best is None or (j-i)>(best[1]-best[0]): best=(i,j)
            i=j
        else: i+=1
    if not best or (best[1]-best[0])*0.02<0.12: return None
    c=(best[0]+best[1])//2*fr
    return trim(x[:c]),trim(x[c:])
# --- 日本語キュー（利用者の検査済み元トラックから切り出し） ---
CUE={ 'q2':('1',2,0.06,0.86),'q4':('1',4,0.19,0.95),'q6':('4',6,0.24,1.10),'q7':('1',7,0.16,0.92),
 'q9':('4',9,0.14,0.88),'q10':('4',10,0.0,1.00),'q11':('4',11,0.0,1.21),
 'q13':('4',13,0.0,1.18),'q15':('3',15,0.27,1.10),'q14':('4',14,0.0,1.05),'q16':('4',16,0.25,1.05),'q17':('4',17,0.29,1.13),'q33':('4',33,0.18,1.16),
 'q8+intro2':('3',8,0.30,11.20),'q12+intro3':('4',12,0.17,9.95),'repeat':('1',2,6.28,7.68)}
cues={}
for k,(n,q,a,b) in CUE.items():
    f=R+f'round{n}/kyotsu_l{n}_q{q:02d}.wav'; x=fade(rd(f,a,b)); cues[k]=x
    w=f'/tmp/asm/cue/{k}.wav'; subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(SR),'-ac','1','-i','pipe:0',w],input=x.tobytes(),check=True)
ref=np.median([speech_rms(cues[k]) for k in cues])
for k in list(cues): cues[k]=cues[k]*(ref/speech_rms(cues[k]))
print('cue ref rms',round(20*np.log10(ref),1),'dB')
def cue_for(q,intro_needed):
    qi=int(re.match(r'\d+',q).group())
    if qi==8: return cues['q8+intro2']
    if qi==12: return cues['q12+intro3']
    return cues['q%d'%qi]
T=json.load(open('/tmp/cue/en_check.json'))
def build(n,q,times):
    en=trim(rd(P+f'round{n}/kyotsu_l{n}_q{q}_en.wav'))
    en=en*(ref/speech_rms(en))
    cue=cue_for(q,True); qi=int(q)
    parts=[cue,sil(0.7)]
    two=None
    ratio=T[f'{n}:{q}']['ratio']
    if times==2 and ratio>=1.5:
        two=split_mid(en)
    meta={}
    if times==1:
        parts+= [en]
    else:
        if qi<=7:
            # 第1問：英語1回 → 1秒 → 「もう一度読みます」→ 英語もう1回
            if two is None:
                one=en  # 素材が1回分だけ
            else: one=two[0]; assert abs(len(two[0])-len(two[1]))<len(one)*0.25
            parts+=[one,sil(4),cues['repeat'],sil(1),one if two is None else two[1]]
        else:
            if two is None: parts+=[en]; meta['nosplit']=1
            else: parts+=[two[0],sil(4),two[1]]
    if qi<=17: parts.append(sil(8))
    y=np.concatenate(parts); pk=np.abs(y).max()
    if pk>0.97: y=y*(0.97/pk)
    wav=f'/tmp/asm/out/kyotsu_l{n}_q{q}.wav'
    with wave.open(wav,'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y*32767).astype('<i2').tobytes())
    meta['dur']=round(len(y)/SR,1); meta['split']=two is not None
    return meta
T=json.load(open('/tmp/cue/en_check.json'))
KEEP={'1:09','1:10','1:11','2:08','2:09','2:10','2:11','2:15','3:02','3:04','3:06','3:07','3:12','4:08','4:09','4:10','4:11','5:07','5:11','5:12','5:13','5:15'}
res={}
for k,v in T.items():
    n,q=k.split(':'); res[k]=build(int(n),q,v['times']); print(k,v['times'],res[k],flush=True)
json.dump(res,open('/tmp/asm/res.json','w'))
