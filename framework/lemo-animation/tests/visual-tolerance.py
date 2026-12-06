import importlib.util
from pathlib import Path
from PIL import Image

spec = importlib.util.spec_from_file_location('visual', Path(__file__).parents[1] / 'tools/compare-visual.py')
visual = importlib.util.module_from_spec(spec)
spec.loader.exec_module(visual)
reference = Image.new('RGB', (128, 128), (90, 110, 120))
candidate = reference.copy()
candidate.putpixel((100, 80), (107, 130, 140))
values = visual.metrics(reference, candidate)
assert values['normalizedRmse'] < .015 and 0 < values['changedFraction'] < .01
candidate.paste((233, 55, 25), (20, 20, 88, 88))
values = visual.metrics(reference, candidate)
assert values['normalizedRmse'] > .015 and values['changedFraction'] > .01
print('visual tolerance: small perturbation accepted, region corruption rejected')
