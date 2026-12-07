from pathlib import Path
import json
import sys

import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT.parent.parent / "core/audio"))
import sfx

FS = sfx.SR
OUT = ROOT / "out/r02"
cut = json.loads((ROOT / "cut.json").read_text())
fps = cut["fps"]
sample_count = cut["frames"] * FS // fps
room = np.zeros((sample_count, 2), dtype=np.float32)
score = np.zeros_like(room)
foley = np.zeros_like(room)
hits = []


def event(scene, pos, label, wave, gain, pan=0):
    row = cut["scenes"][scene-1]
    f = round(row["start"]+(row["end"]-row["start"])*pos)
    sfx.add(foley, wave, f/fps, gain, pan)
    hits.append({"frame":f,"scene":scene,"name":label})


def texture(dur, lo, hi, rise=.13):
    sec = sfx.t_(dur)
    envelope = np.minimum(1,sec/rise) * np.minimum(1,(dur-sec)/(.16+rise))
    body = sfx.bp(sfx.noise(dur),lo,hi) * envelope * (.67 + .33*np.sin(sec*36+.7)**2)
    return sfx.norm(body)


def water(dur, base):
    sec=sfx.t_(dur)
    wave=np.sin(2*np.pi*base*(sec+4.8*sec**2)) * np.exp(-sec/.033)
    return sfx.norm((wave*.62+sfx.bp(sfx.noise(dur),780,2500)*np.exp(-sec/.020)*.30)
                    * np.minimum(1,sec/.003))


def pluck(freq,dur):
    sec=sfx.t_(dur)
    env=np.minimum(1,sec/.018)*np.exp(-sec/.34)
    harm=np.sin(2*np.pi*freq*sec)+.22*np.sin(2*np.pi*freq*2.003*sec)*np.exp(-sec/.12)
    harm+=.063*np.sin(2*np.pi*freq*4.03*sec)*np.exp(-sec/.088)
    return (.57*env*harm).astype(np.float32)


event(1,.40,"Bóng qua kính",sfx.whoosh(.48),.025,.39)
event(2,.18,"Trườn trên đáy",texture(.86,610,3500),.026,-.18)
event(2,.45,"Bản lề nắp mở",sfx.creak(),.025,-.25)
event(2,.72,"Ngàm đồng chạm khung",sfx.clack(.79),.071,.26)
event(2,.755,"Chốt khóa",sfx.click(1.36),.053,.29)
event(3,.344,"Chụp sưởi đặt vào",sfx.thump(f=113),.041,.36)
event(3,.807,"Bấm bộ điều nhiệt",sfx.click(.91),.047,.40)
event(4,.045,"Men gốm chạm mặt bể",sfx.clack(1.65),.038,-.35)
for i,pos in enumerate([.465,.52,.58,.64,.70,.76,.82]):
    event(4,pos,"Gợn ở điểm chạm",water(.19,236+i*11),.033-i*.002,-.40)
event(5,.15,"Bóng cửa sổ",sfx.whoosh(.33),.020,.3)
event(5,.29,"Vỏ bần đặt xuống",sfx.thump(f=128),.041,-.23)
event(5,.65,"Thân cọ miệng hang",texture(.58,660,2600),.042,-.22)
event(6,.205,"Lớp lót rơi xuống",texture(.83,510,5200),.061,.17)
for x in [.40,.48,.56,.65,.74]:
    event(6,x,"Mảnh nền dịch chuyển",texture(.32,765,3850,.039),.030,.22)
event(7,.24,"Cành chạm nền",sfx.thump(f=104),.058,-.23)
for x in [.37,.50,.64,.78,.90]:
    event(7,x,"Vảy bụng và vỏ gỗ",texture(.45,630,2900,.094),.038,-.20+x*.48)
event(8,.055,"Chuyển sang vài tuần sau",sfx.whoosh(.39),.016)
event(9,.31,"Thân rụt",texture(.32,580,2400,.045),.048,.34)
event(9,.41,"Mở lớp minh họa",pluck(391,.54),.030)
event(10,.026,"Hộp rêu trên nền",sfx.thump(f=152),.048,.16)
event(10,.28,"Vệt nắng chuyển ngày",sfx.whoosh(.58),.018,-.25)
for x in [.348,.375,.404]:
    event(10,x,"Mõm cọ đá sần",texture(.34,490,3050,.040),.048,.14)
event(10,.49,"Gờ màng tuột",texture(.47,1450,6000,.061),.062,.12)
event(10,.585,"Màng kéo dọc nền",texture(.92,950,5450,.21),.049,.08)
event(10,.742,"Da cũ xẹp xuống",texture(.50,800,4280,.11),.036,-.22)

sec=np.arange(sample_count,dtype=np.float32)/FS
air=sfx.bp(sfx.noise(sample_count/FS),90,1400)
room[:,0]=air*(.0047+.0014*np.sin(sec*.404))
room[:,1]=air*(.0046+.0015*np.sin(sec*.33+.72))
# A sparse original wood-key motif, with a quieter gap around the recoil and peel.
patterns=[[50,57,62,64],[53,60,65,67],[55,62,67,69],[50,57,62,65]]
for k,start in enumerate(np.arange(.32,sample_count/FS-.62,2.5)):
    arpeggio=patterns[(k//2)%len(patterns)]
    if 65<start<70 or 76<start<80.4:
        continue
    for j,offset in enumerate([0,.63,1.55]):
        n=arpeggio[[0,1,3][j]]
        sfx.add(score,pluck(440*2**((n-69)/12),1.02),start+offset,.037-.005*j,-.22+.18*j)

mix=room+foley+score*.78
for i in range(2):
    mix[:,i]=sfx.limit(mix[:,i],ceil=.82)
mix[:int(.033*FS)]*=np.linspace(0,1,int(.033*FS))[:,None]
mix[-int(.17*FS):]*=np.linspace(1,0,int(.17*FS))[:,None]
sf.write(OUT/"foley-score.wav",mix,FS,subtype="PCM_24")
(OUT/"foley-cues.json").write_text(json.dumps(hits,ensure_ascii=False,indent=2)+"\n")
print(f"{len(hits)} Foley cues · {sample_count/FS:.2f}s · peak {np.abs(mix).max():.3f}")
