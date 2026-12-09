"""Score the benchmark reel against its authored cuts and foley onset."""
import argparse
from array import array
import json
import os
from pathlib import Path
import platform
import subprocess
import time

import cv2
import scenedetect
from scenedetect import SceneManager, open_video
from scenedetect.detectors import AdaptiveDetector, ContentDetector


def evaluate_cuts(detected, labeled, tolerance=1):
    remaining = set(detected)
    matches = []
    for expected in labeled:
        nearest = min(remaining, key=lambda frame: (abs(frame - expected), frame), default=None)
        if nearest is not None and abs(nearest - expected) <= tolerance:
            matches.append([expected, nearest])
            remaining.remove(nearest)
    return {
        "detectedFrames": detected,
        "matched": matches,
        "precision": len(matches) / len(detected) if detected else 0,
        "recall": len(matches) / len(labeled),
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    output = args.output
    video = output / "capability-reel.mp4"
    expected = json.loads((output / "reel-report.json").read_text())
    measurements = {}
    for detector in [ContentDetector(), AdaptiveDetector()]:
        start = time.perf_counter()
        stream = open_video(str(video))
        manager = SceneManager()
        manager.add_detector(detector)
        manager.detect_scenes(stream)
        cuts = [begin.get_frames() for begin, _ in manager.get_scene_list() if begin.get_frames()]
        measurements[type(detector).__name__] = {
            **evaluate_cuts(cuts, expected["hardCuts"]),
            "seconds": time.perf_counter() - start,
        }
    ffmpeg = os.environ.get("LEMO_FFMPEG", "ffmpeg")
    audio = subprocess.check_output([
        ffmpeg, "-v", "error", "-i", str(video), "-vn", "-ac", "1", "-ar", "48000", "-f", "s16le", "-",
    ])
    samples = array("h")
    samples.frombytes(audio)
    onset = next(i for i, sample in enumerate(samples) if abs(sample) >= 1000)
    frame = onset * expected["fps"] / 48000
    planned = expected["foleyTimelineFrame"]
    result = {
        "platform": platform.platform(),
        "scenedetect": scenedetect.__version__,
        "opencv": cv2.__version__,
        "hardCuts": expected["hardCuts"],
        "cutToleranceFrames": 1,
        "detectors": measurements,
        "foley": {"sampleThreshold": 1000, "plannedFrame": planned, "decodedFrame": frame,
                   "passedWithinOneFrame": abs(frame - planned) <= 1},
    }
    (output / "media-results.json").write_text(json.dumps(result, indent=2) + "\n")
    if not result["foley"]["passedWithinOneFrame"]:
        raise SystemExit("Decoded foley onset diverges from the authored track")
    print(json.dumps(result, indent=2))


if __name__ == "__main__":
    main()
