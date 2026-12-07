from difflib import SequenceMatcher
import json
import math
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parent
OUT = ROOT / "out/r02"
FPS = 24
PRE = [.11, .26, .22, .28, .25, .24, .26, .29, .25, .38, .18]
TAIL = [.36, .73, .63, .62, .59, .59, .81, .52, .52, 1.80, .29]
SPLIT = [
    [0,.71], [0,.44,.69], [0,.34,.58,.79], [0,.37,.60], [0,.29,.59],
    [0,.20,.58], [0,.24,.62], [0,.37,.67], [0,.38,.77],
    [0,.28,.455,.62,.77,.93], [0,.59,.85],
]
NAMES = [
    ["extremeCloseUp","closeUp"],["tracking","closeUp","wide"],
    ["medium","establishing","explanatory","closeUp"],["medium","macro","extremeCloseUp"],
    ["tracking","topDown","closeUp"],["medium","tracking","macro"],
    ["medium","tracking","closeUp"],["medium","closeUp","extremeCloseUp"],
    ["closeUp","cutaway","medium"],["closeUp","macro","extremeCloseUp","tracking","reveal","macro"],
    ["reveal","closeUp","extremeCloseUp"],
]
PURPOSES = [
    ["Mắt chuyển đục","Rụt đầu trước bóng bàn tay"],["Dò quanh bể","Ngẩng ở thành kính","Khóa nắp lưới"],
    ["Đĩa mồi bị bỏ qua","Đưa nguồn sưởi vào một đầu","Hai vùng nhiệt","Cận đầu dò"],
    ["Tới bát","Hạ mõm qua vành","Hàm khẽ động và gợn lan"],
    ["Khựng trước bóng thoáng","Thấy hai hang ở hai vùng","Rắn trườn vào vỏ bần"],
    ["Mõm dò dọc nền","Mảnh nền nhô và dịch về trước","Lộ đầu ở phía bên kia"],
    ["Nhìn lên","Thân truyền lực quanh cành","Bụng và đuôi bám theo"],
    ["Đĩa mồi còn lại","Da xỉn khi rắn thu mình","Macro mắt xanh đục"],
    ["Cổ lùi khi bóng tới","Cắt lớp dịch và vảy mắt","Bóng rút, khoảng trống quanh Mơ"],
    ["Hộp rêu ẩm và chuyển ngày","Mõm cọ bề mặt sần","Mép da cuộn bật","Đầu trườn, da cũ lộn",
     "Thân rời khỏi ống da","Lớp vỏ xẹp trên nền"],
    ["Toàn bể hoàn thiện","Mắt trong, rắn quan sát","Nhìn lại trục mắt để nối vòng lặp"],
]

def words(text):
    return re.findall(r"\w+", text.casefold(), flags=re.UNICODE)

def aligned_clause_bounds(text, clauses, heard, duration):
    want = words(text)
    spoken = [part for (term,start,end) in heard for part in
              [(word,max(0,start),min(duration,end)) for word in words(term)]]
    matcher = SequenceMatcher(None,want,[token[0] for token in spoken],autojunk=False)
    mapping = {a+j:spoken[b+j] for a,b,n in matcher.get_matching_blocks() for j in range(n)}
    position = 0
    starts = []
    for clause in clauses:
        start = next((mapping[i][1] for i in range(position,min(position+5,len(want))) if i in mapping),
                     duration*position/max(1,len(want)))
        starts.append(start)
        position += len(words(clause))
    assert position == len(want), (text,clauses)
    return starts

def fmt(frames):
    ms = round(frames*1000/FPS)
    h,ms = divmod(ms,3600000)
    m,ms = divmod(ms,60000)
    s,ms = divmod(ms,1000)
    return f"{h:02}:{m:02}:{s:02},{ms:03}"

def main():
    lines=json.loads((ROOT/"narration.json").read_text())
    durations=json.loads((OUT/"voice-final/dur.json").read_text())
    heard=json.loads((OUT/"voice-final/words.json").read_text())
    scenes, captions, shots = [], [], []
    cursor=0
    for i,line in enumerate(lines):
        ident=line['id']
        length=durations[ident]
        offset=round(PRE[i]*FPS)
        span=offset+math.ceil(length*FPS)+round(TAIL[i]*FPS)
        voice_in=cursor+offset
        clause_starts=aligned_clause_bounds(line["text"],line["cues"],heard[ident],length)
        cues=[max(voice_in,voice_in+round(t*FPS)-1) for t in clause_starts]
        voice_end=voice_in+math.ceil(length*FPS)
        for start,end,label in zip(cues,cues[1:]+[min(cursor+span,voice_end+5)],line["cues"]):
            if end>start:
                captions.append({"start":start,"end":end,"text":label,"scene":i})
        beats=[cursor+round(span*f) for f in SPLIT[i]]+[cursor+span]
        for j,(a,b) in enumerate(zip(beats,beats[1:])):
            shots.append({"start":a,"end":b,"scene":i,"beat":j,"camera":NAMES[i][j],"purpose":PURPOSES[i][j]})
        scenes.append({"id":ident,"start":cursor,"end":cursor+span,"voice":voice_in,"duration":length})
        cursor+=span
    (ROOT/"cut.json").write_text(json.dumps({"fps":FPS,"frames":cursor,"scenes":scenes,"shots":shots,"captions":captions},
        ensure_ascii=False,indent=2)+"\n")
    (OUT/"doi-mat-mau-suong.srt").write_text("\n".join(
        f"{i}\n{fmt(cue['start'])} --> {fmt(cue['end'])}\n{cue['text']}\n" for i,cue in enumerate(captions,1)))
    print(f"{cursor/FPS:.2f}s · {len(shots)} góc máy · {len(captions)} phụ đề")

if __name__ == "__main__":
    main()
