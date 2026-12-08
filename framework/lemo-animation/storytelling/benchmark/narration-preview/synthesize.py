"""Generate the shared cue WAVs using an explicitly supplied offline Piper model."""
import argparse
import json
import wave
from pathlib import Path

from piper_tts import PiperVoice


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('model', type=Path, help='Local Piper .onnx file with its matching .onnx.json')
    parser.add_argument('output', type=Path, help='Destination for the unmodified cue WAVs')
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    spec = json.loads(Path(__file__).with_name('cues.json').read_text(encoding='utf-8'))
    voice = PiperVoice.load(args.model)
    for cue in spec['cues']:
        with wave.open(str(args.output / (cue['id'] + '.wav')), 'wb') as target:
            voice.synthesize_wav(cue.get('say', cue['text']), target)


if __name__ == '__main__':
    main()
