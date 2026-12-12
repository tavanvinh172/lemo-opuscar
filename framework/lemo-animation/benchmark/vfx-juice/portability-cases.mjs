// Non-koi reuse cases. The events stay semantic; only their positions and the
// energy profile are character-specific.
export const portabilityCases = Object.freeze([
  {
    id: 'P01', character: 'corn-snake', title: 'Corn snake leaves the substrate and sheds',
    energy: 'natural', frames: 108,
    events: [
      {id: 'p01-burrow', type: 'excavation', frame: 18, at: [520, 1280]},
      {id: 'p01-shed', type: 'transformation', frame: 50, at: [540, 1120]},
      {id: 'p01-settle', type: 'success', frame: 76, at: [540, 1120]},
    ],
  },
  {
    id: 'P02', character: 'panther-chameleon', title: 'Chameleon tongue strike and catch',
    energy: 'playful-toon', frames: 96,
    events: [
      {id: 'p02-strike', type: 'surprise', frame: 16, at: [360, 940]},
      {id: 'p02-catch', type: 'success', frame: 30, at: [720, 1180]},
      {id: 'p02-shift', type: 'transformation', frame: 60, at: [520, 1080]},
    ],
  },
]);
