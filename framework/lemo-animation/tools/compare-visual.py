"""Compare equal-sized RGB frames when the rendering environment has changed."""
import argparse
import json
from math import sqrt
from PIL import Image, ImageChops

def metrics(reference, candidate, pixel_threshold=16):
    if reference.size != candidate.size:
        raise ValueError('Frames must have the same pixel dimensions')
    diff = ImageChops.difference(reference.convert('RGB'), candidate.convert('RGB'))
    width, height = diff.size
    count = width * height
    hist = diff.histogram()
    rmse = sqrt(sum((index % 256) ** 2 * n for index, n in enumerate(hist)) / (count * 3)) / 255
    red, green, blue = diff.split()
    peak = ImageChops.lighter(ImageChops.lighter(red, green), blue)
    return {'normalizedRmse': rmse, 'changedFraction': sum(peak.histogram()[pixel_threshold + 1:]) / count}

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('reference')
    parser.add_argument('candidate')
    parser.add_argument('--rmse', type=float, default=.015)
    parser.add_argument('--fraction', type=float, default=.01)
    parser.add_argument('--pixel-threshold', type=int, default=16)
    args = parser.parse_args()
    if not 0 <= args.pixel_threshold <= 254 or not 0 <= args.rmse <= 1 or not 0 <= args.fraction <= 1:
        parser.error('Invalid tolerance')
    with Image.open(args.reference) as reference, Image.open(args.candidate) as candidate:
        values = metrics(reference, candidate, args.pixel_threshold)
    passed = values['normalizedRmse'] <= args.rmse and values['changedFraction'] <= args.fraction
    print(json.dumps({'mode':'visual-tolerance','metrics':values,
                      'limits':{'rmse':args.rmse,'fraction':args.fraction,'pixelThreshold':args.pixel_threshold},
                      'pass':passed}, indent=2))
    raise SystemExit(0 if passed else 1)

if __name__ == '__main__':
    main()
