from pathlib import Path
import hashlib
import json
import os
import re
import shutil
import subprocess
from sys import argv

root=Path(__file__).resolve().parent
d=root/"out/r02"
ffmpeg=os.environ.get("LEMO006_FFMPEG") or shutil.which("ffmpeg")
if not ffmpeg:
    raise SystemExit("Set LEMO006_FFMPEG to the full FFmpeg executable.")
ffprobe=str(Path(ffmpeg).with_name("ffprobe"))
manifest=json.loads((root/"production-visual-r02.json").read_text())
lock=json.loads((root/"production-lock-visual-r02.json").read_text())

def run(tool,*args):
    return subprocess.run([tool,*map(str,args)],check=True,text=True,stdout=subprocess.PIPE,stderr=subprocess.PIPE)
def loudnorm_fields(log):
    start=log.rfind("{")
    end=log.rfind("}")
    if start<0 or end<start:
        raise ValueError("FFmpeg did not report a loudnorm measurement")
    return json.loads(log[start:end+1])
def still_path(n):
    return d/f"visual-locked/frame-{n}.png"

picture=d/"visual-locked/picture.mp4"
soundtrack=d/"foley-score.wav"
film=d/"doi-mat-mau-suong.mp4"
spec="loudnorm=I=-18:LRA=9:TP=-1.5"
if "--verify-only" not in argv:
    first=run(ffmpeg,"-nostdin","-hide_banner","-i",soundtrack,"-af",spec+":print_format=json","-f","null","-")
    m=loudnorm_fields(first.stderr)
    two=(spec+f":measured_I={m['input_i']}:measured_LRA={m['input_lra']}:measured_TP={m['input_tp']}:"
         f"measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true:print_format=json")
    log=run(ffmpeg,"-nostdin","-y","-hide_banner","-i",picture,"-i",soundtrack,
            "-map","0:v:0","-map","1:a:0","-c:v","copy","-af",two,"-c:a","aac","-b:a","192k","-ar","48000",
            "-movflags","+faststart","-metadata","title=Đôi mắt màu sương",film)
    (d/"mix-master.log").write_text(log.stderr)
probe=json.loads(run(ffprobe,"-v","error","-count_frames","-show_format","-show_streams","-of","json",film).stdout)
v=next(s for s in probe["streams"] if s["codec_type"]=="video")
a=next(s for s in probe["streams"] if s["codec_type"]=="audio")
expected=manifest["render"]
assert len(probe["streams"])==2 and v["codec_name"]=="h264" and a["codec_name"]=="aac"
assert (v["width"],v["height"],int(v["nb_read_frames"]),v["r_frame_rate"])==(expected["width"],expected["height"],expected["frames"],f'{expected["fps"]}/1')
assert abs(float(v["duration"])-float(a["duration"]))<.045
probe_decode=run(ffmpeg,"-nostdin","-hide_banner","-i",film,"-map","0:v:0","-map","0:a:0",
    "-vf","blackdetect=d=0.12:pix_th=0.09:pic_th=0.98","-af","ebur128=peak=true","-f","null","-")
(d/"decode.log").write_text(probe_decode.stderr)
black=re.findall(r"black_start:([\d.]+) black_end:([\d.]+) black_duration:([\d.]+)",probe_decode.stderr)
assert not black,black
summary=probe_decode.stderr.rsplit("Summary:",1)[-1]
lufs=float(re.search(r"I:\s*(-?[\d.]+) LUFS",summary)[1])
tp=float(re.search(r"Peak:\s*(-?[\d.]+) dBFS",summary)[1])
assert manifest["audio"]["lufsMin"]<=lufs<=manifest["audio"]["lufsMax"] and tp<=-1.0,(lufs,tp)
frames=json.loads((d/"visual-locked/frames.json").read_text())
assert frames["sourceFingerprint"]==lock["sourceFingerprint"]
for row in frames["samples"]:
    assert row["direct"]==row["sequential"]==row["parallel"]==hashlib.sha256(still_path(row["frame"]).read_bytes()).hexdigest()
media={"sourceFingerprint":lock["sourceFingerprint"],"sha256":hashlib.sha256(film.read_bytes()).hexdigest(),
       "decoded":True,"blackSegmentsAtLeast120ms":black,
       "video":{"codec":v["codec_name"],"width":v["width"],"height":v["height"],"fps":expected["fps"],
                "frames":int(v["nb_read_frames"]),"duration":float(v["duration"])},
       "audio":{"codec":a["codec_name"],"channels":a["channels"],"duration":float(a["duration"]),"lufs":lufs,"truePeakDb":tp,
                "kind":"foley-score","narration":False}}
(d/"media-qa.json").write_text(json.dumps(media,ensure_ascii=False,indent=2)+"\n")
print(json.dumps(media,ensure_ascii=False,indent=2))
