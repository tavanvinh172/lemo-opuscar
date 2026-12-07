// Art profiles for the tree-frog morphotype. Each look is a palette over the same body plan, so a
// film can choose a coat without changing the model or the rig.
export const treeFrogLooks = Object.freeze({
  moss: Object.freeze({label: 'Rêu', coat: '#86b95a', light: '#b6d270', toe: '#cbbc73', spot: '#638c46'}),
  lime: Object.freeze({label: 'Chanh', coat: '#a4c564', light: '#c8e08a', toe: '#cbbc73', spot: '#7a9c4c'}),
  jade: Object.freeze({label: 'Ngọc', coat: '#5ea887', light: '#93d2b6', toe: '#d6b67e', spot: '#3f7f68'}),
});

// Colours shared by every look.
export const treeFrogPalette = Object.freeze({
  belly: '#ecdb9d', lip: '#434e34', mouth: '#593b44', nostril: '#485136',
  eyeRim: '#9b652d', iris: '#e7b953', pupil: '#222522', glint: '#fff5cb',
  tongue: '#e98e9e', tonguePad: '#f2a4ad',
});
