import {characterCatalog} from '../runtime/characters/catalog.mjs';
import {environments, environmentAssets, environmentRevisions} from '../runtime/environments/catalog.mjs';
import {lightingPresets} from '../runtime/art/presets.mjs';
import {cameraPurposes} from '../runtime/cameras.mjs';
import {productionProfiles} from '../runtime/film/profiles.mjs';
import {runtimeRevisions} from '../runtime/revisions.mjs';

const characters = Object.fromEntries(Object.entries(characterCatalog).map(([id, profile]) => {
  const {behaviors, landmarks, ...metadata} = profile;
  return [id, {...metadata, behaviors: Object.keys(behaviors), hasLandmarks: Boolean(landmarks)}];
}));
console.log(JSON.stringify({
  characters,
  environments: Object.fromEntries(Object.entries(environments).map(([id, profile]) => [
    id, {...profile, revision: environmentRevisions[id]},
  ])),
  props: environmentAssets, lighting: lightingPresets, cameras: cameraPurposes,
  profiles: productionProfiles, runtime: runtimeRevisions,
}));
