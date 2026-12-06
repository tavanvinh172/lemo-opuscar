import {characterCatalog} from '../runtime/characters/catalog.mjs';
import {environments,environmentAssets,environmentRevisions} from '../runtime/environments/catalog.mjs';
import {lightingPresets} from '../runtime/art/presets.mjs';
import {cameraPurposes} from '../runtime/cameras.mjs';
import {productionProfiles} from '../runtime/film/profiles.mjs';

const query=process.argv.slice(2).join(' ').normalize('NFC').toLowerCase();
const characters=Object.values(characterCatalog).filter(actor=>
  [actor.id,actor.name,actor.species,...(actor.aliases??[])].some(value=>value.toLowerCase().includes(query)));
console.log(JSON.stringify({
  characters:characters.map(({id,name,species,aliases,revision,behaviors})=>({
    id,name,species,revision,behaviors:Object.keys(behaviors),...(aliases?{aliases}:{}),
  })),
  environments:Object.fromEntries(Object.entries(environments).map(([id,{label,anchors}])=>
    [id,{label,revision:environmentRevisions[id],anchors}])),
  assets:environmentAssets,cameras:cameraPurposes,profiles:productionProfiles,lighting:Object.keys(lightingPresets),
},null,2));
