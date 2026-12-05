// Model space faces +X, with feet resting at y = 0. Set chains from a frame pose later.
const pair = [-1, 1];
export const restRig = Object.freeze({
  legs: pair.flatMap((side) => [0, 1, 2, 3].map((index) => ({
    id: `leg-${side}-${index}`,
    shoulder: [0.37 - index * 0.25, 0.31, side * (0.24 + index * 0.014)],
    knee: [0.51 - index * 0.335, 0.43 - index * 0.037, side * (0.49 + index * 0.033)],
    ankle: [0.53 - index * 0.34, 0.105, side * (0.69 + index * 0.064)],
    toe: [0.57 - index * 0.36, 0.019, side * (0.77 + index * 0.060)],
  }))),
  claws: pair.map((side) => ({
    side,
    shoulder: [0.44, 0.33, side * 0.20],
    elbow: [0.59, 0.29, side * 0.43],
    wrist: [0.77, 0.224, side * 0.49],
  })),
  tail: [[-0.63,.30,0],[-.91,.34,.013],[-1.12,.48,.033],
    [-1.26,.71,.064],[-1.25,.98,.093],[-1.08,1.19,.105]],
});
