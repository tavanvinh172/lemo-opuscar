// Six koi-production beats reused as A/B capability cases. The A side keeps the
// story timing with no effect layer; the B side uses the shared recipes.
export const juiceCases = Object.freeze([
  {
    id: 'B01', title: 'Drop three fish into the tank', energy: 'playful-toon', frames: 84, peak: 12,
    events: [
      {id: 'b01-drop-1', type: 'drop', frame: 4, at: [250, 1120]},
      {id: 'b01-drop-2', type: 'drop', frame: 10, at: [540, 1080]},
      {id: 'b01-drop-3', type: 'drop', frame: 16, at: [830, 1120]},
      {id: 'b01-land-1', type: 'land', frame: 16, at: [250, 1220]},
      {id: 'b01-land-2', type: 'land', frame: 22, at: [540, 1180]},
      {id: 'b01-land-3', type: 'land', frame: 28, at: [830, 1220]},
    ],
  },
  {
    id: 'B02', title: 'Growth and crowding', energy: 'educational', frames: 120, peak: 14,
    events: [
      {id: 'b02-growth', type: 'growth', frame: 8, at: [540, 1060]},
      {id: 'b02-success', type: 'success', frame: 74, at: [540, 1060]},
    ],
  },
  {
    id: 'B03', title: 'Jump and water entry', energy: 'playful-toon', frames: 72, peak: 22,
    events: [
      {id: 'b03-launch', type: 'land', frame: 8, at: [520, 1090]},
      {id: 'b03-entry', type: 'water-entry', frame: 20, at: [540, 1150], direction: [0, 1]},
    ],
  },
  {
    id: 'B04', title: 'Dig the pond and remove soil', energy: 'natural', frames: 108, peak: 46,
    events: [
      {id: 'b04-dig', type: 'excavation', frame: 10, at: [420, 1460]},
      {id: 'b04-place', type: 'material-placement', frame: 42, at: [650, 1440]},
      {id: 'b04-done', type: 'construction-complete', frame: 78, at: [540, 1400]},
    ],
  },
  {
    id: 'B05', title: 'Install the filter', energy: 'educational', frames: 96, peak: 68,
    events: [
      {id: 'b05-install', type: 'install', frame: 12, at: [720, 1100]},
      {id: 'b05-complete', type: 'complete', frame: 52, at: [720, 1100]},
      {id: 'b05-success', type: 'success', frame: 68, at: [720, 1100]},
    ],
  },
  {
    id: 'B06', title: 'Release and final payoff', energy: 'playful-toon', frames: 120, peak: 18,
    events: [
      {id: 'b06-entry-1', type: 'water-entry', frame: 10, at: [420, 1260], direction: [0, 1]},
      {id: 'b06-entry-2', type: 'water-entry', frame: 18, at: [540, 1200], direction: [0, 1]},
      {id: 'b06-entry-3', type: 'water-entry', frame: 26, at: [660, 1260], direction: [0, 1]},
      {id: 'b06-success', type: 'success', frame: 68, at: [540, 1050]},
    ],
  },
]);
