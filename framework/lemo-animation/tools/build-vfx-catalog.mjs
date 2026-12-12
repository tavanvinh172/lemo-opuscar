import {writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {effectCatalog} from '../runtime/vfx/catalog.mjs';
import {recipeCatalog} from '../runtime/vfx/recipes.mjs';
import {visualEnergyProfiles} from '../runtime/vfx/energy.mjs';

const output = {
  ...effectCatalog(),
  recipes: recipeCatalog().recipes,
  profiles: Object.values(visualEnergyProfiles).map(profile => ({...profile})),
};
const target = fileURLToPath(new URL('../runtime/vfx/catalog.json', import.meta.url));
await writeFile(target, JSON.stringify(output, null, 2) + '\n');
console.log(JSON.stringify({target, effects: output.effects.length, recipes: output.recipes.length,
  profiles: output.profiles.length}, null, 2));
