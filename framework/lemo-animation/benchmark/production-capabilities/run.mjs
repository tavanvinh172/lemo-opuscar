import {transitionBenchmark} from '../../examples/production-capabilities/scenarios.mjs';
import {waterContactEffects} from '../../runtime/vfx/contact-effects.mjs';

const evidence = transitionBenchmark();
const fish = evidence.contacts.filter(contact => contact.entity.startsWith('fish'));
const settings = {fps: 24, surfaceAt: () => 0};
const events = fish.map(contact => ({...contact, id: contact.entity}));
const before = waterContactEffects(events, fish[0].frame - .01, settings);
const after = waterContactEffects(events, fish[0].frame + 2, settings);
evidence.water = {before: before.length, after: after.length, bubbles: after[0]?.bubbles.length,
  splash: after[0]?.splash, ripple: after[0]?.ripple, causticStrength: after[0]?.causticStrength};
console.log(JSON.stringify(evidence, null, 2));
if (!evidence.passed || before.length || !after[0]?.bubbles.length) process.exitCode = 1;
