// Film clock and authored schedules for "Lớn hơn chiếc bể".
// Every number here is a pure function of the film frame: the render, the QA scripts and the
// Foley sheet all read the same clock.
export const fps = 24;
export const frames = 1000;

const clamp01 = value => Math.min(1, Math.max(0, value));
export const smooth = (a, b, value) => {
  const x = clamp01((value - a) / (b - a));
  return x * x * (3 - 2 * x);
};
export const mix = (a, b, t) => a + (b - a) * t;

export const scenes = [
  {id: 'S01', start: 0, end: 82, purpose: 'Ba chú koi nhỏ trong bể 60 lít, nhìn từ sân qua cửa sổ.'},
  {id: 'S02', start: 82, end: 154, purpose: 'Time-lapse lớn lên cạnh nhiệt kế và viên đá cố định.'},
  {id: 'S03', start: 154, end: 278, purpose: 'Chật, cặn, cá ngoi mặt; macro mặt nước.'},
  {id: 'S04', start: 278, end: 412, purpose: 'Bể 240 lít vào cùng vị trí; cá lớn lại; một chú nhảy.'},
  {id: 'S05', start: 412, end: 474, purpose: 'Từ bể kính nhìn ra sân trống: câu trả lời ở ngoài.'},
  {id: 'S06', start: 474, end: 672, purpose: 'Đào, lót liner, bơm nước, lọc và sục khí.'},
  {id: 'S07', start: 672, end: 748, purpose: 'Xô cá nghiêng ở mép ao; ba chú bơi ra.'},
  {id: 'S08', start: 748, end: 880, purpose: 'Ba chú koi dùng không gian ao: bơi vòng, lặn, lên mặt.'},
  {id: 'S09', start: 880, end: 1000, purpose: 'Lùi về đúng trục S01: sân, cửa sổ, nhà; gợn nước khép vòng.'},
];

export const swap = {lift: [292, 320], drop: [324, 344], tub: [296, 352], refill: [334, 356]};

export const shots = [
  {id: 'S00', scene: 'S01', start: 0, end: 36, camera: 'glassLow',
    purpose: 'Cận thấp qua kính: ba chú koi nhỏ trong bể 60 lít — hình hook.'},
  {id: 'S01', scene: 'S01', start: 36, end: 82, camera: 'wideYard',
    purpose: 'Toàn chính diện từ sân qua cửa sổ: bể nhỏ, ba chú koi, sân còn trống.'},
  {id: 'S02', scene: 'S02', start: 82, end: 154, camera: 'roomMedium',
    purpose: 'Trung chéo 3/4 trong phòng, đẩy 15%: thời gian trôi, koi dài thêm cạnh vật mốc.'},
  {id: 'S03a', scene: 'S03', start: 154, end: 226, camera: 'glassLow',
    purpose: 'Thấp qua kính: chật chỗ, đuôi quệt kính, cặn lơ lửng.'},
  {id: 'S03b', scene: 'S03', start: 226, end: 278, camera: 'surfaceLow',
    purpose: 'Mặt nước căng: chú Kohaku ngoi mặt thở gấp, bọt và gợn.'},
  {id: 'S04a', scene: 'S04', start: 278, end: swap.tub[0], camera: 'installHigh',
    purpose: 'Bể cũ trên tủ trước khi tháo.'},
  {id: 'S04b', scene: 'S04', start: swap.tub[0], end: swap.tub[1], camera: 'holdingInsert',
    purpose: 'Cắt tới cá trong chậu tạm khi bể mới được đặt lên tủ.'},
  {id: 'S04c', scene: 'S04', start: swap.tub[1], end: 360, camera: 'tankMedium',
    purpose: 'Cắt tới ba chú cá đã ở trong bể mới.'},
  {id: 'S04d', scene: 'S04', start: 360, end: 412, camera: 'jumpClose',
    purpose: 'Cận thấp: một chú nhảy rồi rơi lại vào bể.'},
  {id: 'S05', scene: 'S05', start: 412, end: 474, camera: 'windowOut',
    purpose: 'Từ cửa sổ nhìn ra sân trống: câu trả lời không nằm trong nhà.'},
  {id: 'S06a', scene: 'S06', start: 474, end: 558, camera: 'pondHigh',
    purpose: 'Cao 3/4 trên đầu: vẽ hình ao, đào, lót liner.'},
  {id: 'S06b', scene: 'S06', start: 558, end: 600, camera: 'pondEdge',
    purpose: 'Thấp mép hố: nước dâng, cọc chia độ 1,2 m.'},
  {id: 'S06c', scene: 'S06', start: 600, end: 672, camera: 'pondMacro',
    purpose: 'Macro mặt nước: lọc và sục khí chạy, gợn lan trên mặt ao.'},
  {id: 'S07', scene: 'S07', start: 672, end: 748, camera: 'releaseLow',
    purpose: 'Thấy trong xô và mặt ao: ba chú nối nhau qua vành, chạm nước rồi bơi.'},
  {id: 'S08a', scene: 'S08', start: 748, end: 820, camera: 'underWide',
    purpose: 'Dưới nước toàn: ba chú bơi vòng qua đá và cây, caustic trên lưng.'},
  {id: 'S08b', scene: 'S08', start: 820, end: 880, camera: 'underMedium',
    purpose: 'Dưới nước trung: cá lặn và lên mặt, dùng chiều sâu ao.'},
  {id: 'S09', scene: 'S09', start: 880, end: 1000, camera: 'pullBack',
    purpose: 'Lùi về đúng trục S01: mặt ao ở tiền cảnh, cửa sổ và nhà phía sau.'},
];

// Named windows other modules gate on, so no staging file repeats a frame number.
export const beats = {
  crowd: [154, 278],
  surface: [226, 278],
  install: [278, 360],
  jumpShot: [360, 412],
  windowOut: [412, 474],
  underwater: [748, 880],
  releaseShot: [672, 748],
};

export function shotAt(frame) {
  const shot = shots.find(item => frame >= item.start && frame < item.end);
  if (!shot) throw new Error('No shot for frame ' + frame);
  return shot;
}
export function sceneAt(frame) {
  const scene = scenes.find(item => frame >= item.start && frame < item.end);
  if (!scene) throw new Error('No scene for frame ' + frame);
  return scene;
}

// ---------------------------------------------------------------- growth

// Body length in metres. The story says "longer", never a prediction; these are the sizes the
// picture has to show for the three stock tanks / pond to make sense.
const growthKeys = [
  [0, 0.150],
  [82, 0.150],
  [140, 0.255],
  [154, 0.265],
  [226, 0.305],
  [240, 0.310],
  [300, 0.330],
  [360, 0.390],
  [412, 0.400],
  [474, 0.430],
  [600, 0.500],
  [672, 0.545],
  [748, 0.585],
  [880, 0.600],
  [1000, 0.600],
];
export function bodyLengthAt(frame) {
  for (let index = 1; index < growthKeys.length; index++) {
    const [end, size] = growthKeys[index];
    if (frame <= end || index === growthKeys.length - 1) {
      const [start, previous] = growthKeys[index - 1];
      return mix(previous, size, smooth(start, end, frame));
    }
  }
  return growthKeys[growthKeys.length - 1][1];
}
// The koi model spans 2.40 units from nose to tail tip.
export const koiModelLength = 2.40;
export const koiScaleAt = frame => bodyLengthAt(frame) / koiModelLength;

// ---------------------------------------------------------------- world states

// The 60 l tank leaves while the fish wait in the holding tub, then the 240 l tank drops in.
export const fishInTub = frame => frame >= swap.tub[0] && frame < swap.tub[1];

// Pond construction clock. Outline, dig, liner, fill, filter and air share the 8.25 s window.
export const build = {
  outline: [474, 486],
  dig: [486, 534],
  liner: [534, 558],
  fill: [558, 600],
  filter: [576, 600],
  air: [588, 600],
};
export const pondStageAt = frame => {
  if (frame < build.outline[0]) return 'lawn';
  if (frame < build.dig[0]) return 'outline';
  if (frame < build.liner[0]) return 'dig';
  if (frame < build.fill[0]) return 'liner';
  if (frame < build.fill[1]) return 'fill';
  return 'full';
};
export const digAt = frame => smooth(build.dig[0], build.dig[1], frame);
export const linerAt = frame => smooth(build.liner[0], build.liner[1], frame);
export const fillAt = frame => smooth(build.fill[0], build.fill[1], frame);
export const filterAt = frame => smooth(build.filter[0], build.filter[1], frame);
export const airAt = frame => smooth(build.air[0], build.air[1], frame);

// ---------------------------------------------------------------- authored beats

export const jump = {start: 372, apex: 388, end: 404, fish: 'showa'};
export const release = {start: 684, stagger: 6, fish: ['ogon', 'kohaku', 'showa']};
// The three heads rise from 925 and rest on the surface by 950; the ripples and the last line
// land on 950, not on the first lift.
export const surfaceBeat = {start: 925, surface: 950, end: 1000};

// ---------------------------------------------------------------- captions

export const captions = [
  {id: 'hook', start: 0, end: 80, content: 'Nếu bạn thả ba koi vào bể 60 lít\nmình cũng từng nghĩ nó đủ.'},
  {id: 'growth', start: 86, end: 152, content: 'Mỗi tháng, cá dài thêm.\nBể thì không.'},
  {id: 'crowd', start: 158, end: 224, content: 'Bạn thấy không:\nchúng chen nhau thở.'},
  {id: 'oxygen', start: 230, end: 276, content: 'Vì nước thiếu oxy.'},
  {id: 'bigger', start: 284, end: 356, content: 'Mình đổi bể 240 lít.\nTo hơn. Vẫn là hộp kính.'},
  {id: 'jump', start: 362, end: 408, content: 'Koi nhảy.\nNên bể kính cần nắp.'},
  {id: 'outside', start: 416, end: 470, content: 'Câu trả lời không ở trong nhà.\nỞ ngoài sân.'},
  {id: 'build', start: 478, end: 540, content: 'Mình đào hố, lót bạt,\nrồi bơm nước.'},
  {id: 'earth', start: 544, end: 598, content: 'Đó là ao đất.'},
  {id: 'depth', start: 604, end: 668, content: 'Sâu hơn một mét, có lọc, có khí.\nThế mới đủ.'},
  {id: 'release', start: 682, end: 744, content: 'Lần đầu tiên, chúng bơi\nmà không phải quay đầu.'},
  {id: 'space', start: 752, end: 816, content: 'Bơi một vòng, không chạm bờ.'},
  {id: 'trueSize', start: 824, end: 876, content: 'Không phải cá to hơn.\nLà cá sống đúng cỡ.'},
  {id: 'loop', start: 950, end: 998, content: 'Và đó là…'},
];

// ---------------------------------------------------------------- sync events

export const events = [
  {id: 'swapLift', time: swap.lift[0] / fps, scene: 'S04', tracks: ['prop', 'foley'],
    note: 'Bể cũ được nhấc khỏi tủ; cá đã ở trong chậu giữ.'},
  {id: 'installDone', time: swap.drop[1] / fps, scene: 'S04', tracks: ['prop', 'foley'],
    note: 'Bể 240 lít nằm đúng vị trí cũ, bắt đầu bơm nước.'},
  {id: 'jump', time: jump.apex / fps, scene: 'S04', tracks: ['character', 'foley'],
    note: 'Cú nhảy chạm mép bể ở đỉnh quỹ đạo frame 388.'},
  {id: 'digStart', time: build.dig[0] / fps, scene: 'S06', tracks: ['prop', 'foley'],
    note: 'Xẻng cắt đất đầu tiên.'},
  {id: 'liner', time: build.liner[0] / fps, scene: 'S06', tracks: ['prop', 'foley'],
    note: 'Liner bung ra phủ đáy hố.'},
  {id: 'fillDone', time: build.fill[1] / fps, scene: 'S06', tracks: ['prop'],
    note: 'Nước chạm cọc chia độ; ao đầy.'},
  {id: 'release', time: release.start / fps, scene: 'S07', tracks: ['character', 'caption', 'foley'],
    note: 'Xô cá nghiêng, chú đầu tiên rời xô ra ao.'},
  {id: 'surfaceLoop', time: surfaceBeat.surface / fps, scene: 'S09', tracks: ['character', 'caption', 'foley'],
    note: 'Ba chú koi ngoi mặt, gợn nước khép vòng về S01.'},
];

// ---------------------------------------------------------------- Foley cue sheet

export const foley = [
  {id: 'lap01', time: 0.8, kind: 'lap', gain: 0.20},
  {id: 'feed1', time: 4.6, kind: 'plip', gain: 0.42},
  {id: 'feed2', time: 5.1, kind: 'plip', gain: 0.36},
  {id: 'feed3', time: 5.6, kind: 'plip', gain: 0.40},
  {id: 'tap1', time: 7.9, kind: 'tap', gain: 0.30},
  {id: 'gasp1', time: 9.8, kind: 'gasp', gain: 0.34},
  {id: 'gasp2', time: 10.3, kind: 'gasp', gain: 0.38},
  {id: 'gasp3', time: 10.9, kind: 'gasp', gain: 0.36},
  {id: 'tailGlass', time: 8.9, kind: 'tap', gain: 0.34},
  {id: 'lift', time: swap.lift[0] / fps + 0.1, kind: 'lift', gain: 0.40},
  {id: 'tub', time: swap.tub[0] / fps + 0.4, kind: 'plip', gain: 0.34},
  {id: 'setDown', time: swap.drop[1] / fps, kind: 'thud', gain: 0.44},
  {id: 'refill', time: swap.refill[0] / fps + 0.2, kind: 'fill', gain: 0.46},
  {id: 'jump', time: jump.apex / fps, kind: 'jump', gain: 0.72},
  {id: 'wind', time: 17.8, kind: 'wind', gain: 0.30},
  {id: 'outline', time: build.outline[0] / fps + 0.1, kind: 'tick', gain: 0.26},
  {id: 'dig1', time: build.dig[0] / fps + 0.1, kind: 'dig', gain: 0.46},
  {id: 'dig2', time: 21.0, kind: 'dig', gain: 0.42},
  {id: 'dig3', time: 21.7, kind: 'dig', gain: 0.50},
  {id: 'liner', time: build.liner[0] / fps + 0.15, kind: 'liner', gain: 0.44},
  {id: 'fill', time: build.fill[0] / fps + 0.4, kind: 'fill', gain: 0.52},
  {id: 'depth', time: 25.3, kind: 'tap', gain: 0.30},
  {id: 'filter', time: build.filter[1] / fps - 0.4, kind: 'filter', gain: 0.28},
  {id: 'air', time: build.air[1] / fps - 0.3, kind: 'bubble', gain: 0.24},
  {id: 'release', time: release.start / fps, kind: 'release', gain: 0.66},
  {id: 'under1', time: 32.5, kind: 'bubble', gain: 0.26},
  {id: 'under2', time: 35.0, kind: 'bubble', gain: 0.22},
];
