// Shared effect catalog. Entries are plain data so a low-reasoning model can pick a
// preset by event, category or tag instead of authoring particle code. Rendering
// state lives in presets.mjs; event composition lives in recipes.mjs.
export const effectCategories = Object.freeze([
  'motion', 'impact', 'emotion', 'appearance', 'environmental', 'camera', 'educational', 'time',
]);

export const effectCategoryLabels = Object.freeze({
  motion: 'Motion', impact: 'Impact', emotion: 'Emotion and Comedy',
  appearance: 'Appearance and Disappearance', environmental: 'Environmental',
  camera: 'Camera', educational: 'Educational', time: 'Time and Transformation',
});

const allStyles = Object.freeze(['natural', 'educational', 'playful-toon', 'comic']);
const toonStyles = Object.freeze(['educational', 'playful-toon', 'comic']);
const comicStyles = Object.freeze(['playful-toon', 'comic']);
const cleanStyles = Object.freeze(['natural', 'educational', 'playful-toon']);
const license = 'Lemo-Opuscar repository licence; original code, no external assets';

const effect = (id, category, fields) => Object.freeze({
  id, category, space: 'screen', anchor: 'contact', seed: 1, ...fields,
  tags: Object.freeze(fields.tags ?? []),
  events: Object.freeze(fields.events ?? []),
  styles: Object.freeze(fields.styles ?? allStyles),
  resources: Object.freeze(fields.resources ?? []),
  defaults: Object.freeze(fields.defaults ?? {intensity: 1}),
  useCases: Object.freeze(fields.useCases ?? []),
  license: fields.license ?? license,
});

export const requiredEffectIds = Object.freeze([
  'DropIn', 'Stagger', 'PopIn', 'Bounce', 'SquashStretch', 'SpeedLines', 'MotionTrail', 'Smear',
  'ImpactBurst', 'DustPuff', 'Shockwave', 'WaterSplash', 'WaterRipple', 'BubbleBurst',
  'Sparkle', 'Exclamation', 'QuestionMark', 'AngerIcon', 'Checkmark', 'CrossMark',
  'PunchZoom', 'CameraShake', 'Rewind', 'TimePassage',
]);

export const effects = Object.freeze([
  effect('DropIn', 'motion', {
    description: 'Vật rơi vào khung từ phía trên rồi dừng bằng một nhịp nén nhẹ.',
    tags: ['drop', 'fall', 'enter', 'gravity', 'rơi', 'xuất hiện'],
    events: ['appear', 'drop'], defaultDuration: .62, space: 'world', anchor: 'object',
    defaults: {intensity: .85, distance: .55, overshoot: 1.12},
    styles: cleanStyles, example: '<EffectLayer instances={sampleEffect("DropIn",{age})}/>',
    useCases: ['thả cá vào bể', 'vật thể rơi vào khung'],
  }),
  effect('Stagger', 'motion', {
    description: 'Nhóm vật thể vào lệch nhịp theo index thay vì cùng một frame.',
    tags: ['group', 'sequence', 'delay', 'stagger', 'lệch nhịp', 'nhóm'],
    events: ['group-appear', 'appear'], defaultDuration: .55,
    defaults: {intensity: .8, delay: 4, step: 3},
    example: 'Stagger delay = 4 frames; step = 3 frames per index',
    useCases: ['ba chú koi lần lượt vào khung', 'các bộ phận lắp theo thứ tự'],
  }),
  effect('PopIn', 'motion', {
    description: 'Bật ra từ 0 với overshoot ngắn, dùng cho nhãn, biểu tượng và đồ vật nhỏ.',
    tags: ['pop', 'reveal', 'scale', 'appear', 'bật ra', 'hiện'],
    events: ['appear', 'reveal', 'install'], defaultDuration: .34,
    defaults: {intensity: 1, overshoot: 1.18},
    example: 'PopIn: scale = spring(t), opacity = easeOut(t)',
    useCases: ['nhãn số liệu', 'phụ kiện mới xuất hiện'],
  }),
  effect('Bounce', 'motion', {
    description: 'Nảy tắt dần sau khi chạm đất hoặc chạm nước.',
    tags: ['bounce', 'land', 'settle', 'nảy', 'chạm'],
    events: ['land', 'impact'], defaultDuration: .48, space: 'world', anchor: 'contact',
    defaults: {intensity: .7, height: .18, cycles: 2.5},
    example: 'Bounce: y = height * abs(sin(cycles*pi*t)) * (1-t)^2',
    useCases: ['cá rơi vào nước', 'vật đặt xuống bàn'],
  }),
  effect('SquashStretch', 'motion', {
    description: 'Nén và giãn theo trục tiếp xúc để truyền lực, không đổi vị trí gốc.',
    tags: ['squash', 'stretch', 'impact', 'cartoon', 'nén', 'giãn'],
    events: ['land', 'impact'], defaultDuration: .3, space: 'world', anchor: 'object',
    defaults: {intensity: .45, axis: 'y'},
    styles: toonStyles, example: 'SquashStretch: scale=[1+s,1-s]',
    useCases: ['cú nhảy tiếp đất', 'vật nặng chạm sàn'],
  }),
  effect('SpeedLines', 'motion', {
    description: 'Các vệt tốc độ song song hướng chuyển động, chỉ dùng cho nhịp nhanh.',
    tags: ['speed', 'lines', 'dash', 'fast', 'tốc độ', 'vệt'],
    events: ['dash', 'launch', 'fast-move'], defaultDuration: .3,
    defaults: {intensity: .75, lines: 7, length: .36},
    styles: comicStyles, example: 'SpeedLines: seven tapered strokes around direction',
    useCases: ['cá phóng qua khung', 'cú bật nhanh'],
  }),
  effect('MotionTrail', 'motion', {
    description: 'Đuôi mờ ngược hướng vận tốc, độ dài theo tốc độ và giảm dần.',
    tags: ['trail', 'motion', 'ghost', 'vệt', 'chuyển động'],
    events: ['move', 'launch', 'water-entry', 'fast-move'], defaultDuration: .38,
    defaults: {intensity: .8, length: .42, samples: 3},
    example: 'MotionTrail: 3 ghost sprites behind the event point',
    useCases: ['cá lao qua mặt nước', 'vật thể bị ném'],
  }),
  effect('Smear', 'motion', {
    description: 'Một khối kéo dài thay cho nhiều frame trung gian khi chuyển động rất nhanh.',
    tags: ['smear', 'fast', 'blur', 'kéo', 'nhòe'],
    events: ['fast-move', 'turn'], defaultDuration: .18,
    defaults: {intensity: .6, stretch: .7},
    styles: comicStyles, example: 'Smear: one elongated ellipse along direction',
    useCases: ['cá đổi hướng đột ngột', 'cú quật đuôi'],
  }),
  effect('ImpactBurst', 'impact', {
    description: 'Chùm tia ngắn bung ra từ điểm chạm, đọc được trong một frame.',
    tags: ['impact', 'burst', 'hit', 'contact', 'va chạm', 'bung'],
    events: ['impact', 'hit', 'land'], defaultDuration: .32, space: 'world', anchor: 'contact',
    defaults: {intensity: .9, rays: 8, length: .22},
    example: 'ImpactBurst: 8 rays from contact, length decays',
    useCases: ['mõm cá chạm nước', 'dụng cụ chạm đất'],
  }),
  effect('DustPuff', 'impact', {
    description: 'Cụm bụi dâng lên và tản ra sau va chạm hoặc khi đào.',
    tags: ['dust', 'puff', 'dirt', 'dig', 'bụi', 'đào'],
    events: ['land', 'impact', 'excavation', 'material-removal'], defaultDuration: .7,
    space: 'world', anchor: 'contact',
    defaults: {intensity: .65, particles: 9, spread: .24, rise: .18},
    resources: ['particles'], example: 'DustPuff: 9 seeded particles, upward drift',
    useCases: ['đào hố', 'vật nặng đặt xuống'],
  }),
  effect('Shockwave', 'impact', {
    description: 'Vòng xung lực lan nhanh trên mặt phẳng, dùng cho va chạm mạnh.',
    tags: ['shockwave', 'ring', 'blast', 'xung lực', 'vòng'],
    events: ['impact', 'explosion'], defaultDuration: .55, space: 'world', anchor: 'contact',
    defaults: {intensity: .85, radius: .5, thickness: .035},
    example: 'Shockwave: expanding ring, alpha = (1-t)^2',
    useCases: ['cú nhảy đáp mạnh', 'thiết bị khởi động'],
  }),
  effect('WaterSplash', 'environmental', {
    description: 'Vương miện nước tại điểm chạm mặt nước, dùng chung mốc contact với ripple.',
    tags: ['water', 'splash', 'entry', 'nước', 'bắn'],
    events: ['water-entry'], defaultDuration: .8, space: 'world', anchor: 'contact',
    defaults: {intensity: .9, droplets: 18, speed: 1.2},
    resources: ['particles'], example: 'WaterSplash: crown height = (1-t)^2',
    useCases: ['cá rơi vào ao', 'vật chạm mặt nước'],
  }),
  effect('WaterRipple', 'environmental', {
    description: 'Gợn lan trên mặt nước, kéo dài hơn splash và tắt dần.',
    tags: ['water', 'ripple', 'surface', 'gợn', 'mặt nước'],
    events: ['water-entry', 'surface'], defaultDuration: 1.6, space: 'world', anchor: 'contact',
    defaults: {intensity: .7, radius: .7, rings: 2},
    example: 'WaterRipple: 2 rings, radius = age * speed',
    useCases: ['cá ngoi mặt', 'thả cá xuống ao'],
  }),
  effect('BubbleBurst', 'environmental', {
    description: 'Bọt khí nổi từ dưới điểm chạm lên mặt nước.',
    tags: ['water', 'bubble', 'underwater', 'bọt', 'khí'],
    events: ['water-entry', 'surface'], defaultDuration: 1.1, space: 'world', anchor: 'contact',
    defaults: {intensity: .6, bubbles: 6, depth: .16},
    resources: ['particles'], example: 'BubbleBurst: bubbles rise and stop at surface',
    useCases: ['cá lặn xuống', 'máy sục khí chạy'],
  }),
  effect('Sparkle', 'emotion', {
    description: 'Các điểm sáng nhấp nháy quanh vật thể hoặc nhãn khi có kết quả tốt.',
    tags: ['sparkle', 'shine', 'success', 'magic', 'lấp lánh', 'tốt'],
    events: ['success', 'reveal', 'growth'], defaultDuration: .7,
    defaults: {intensity: .55, stars: 7, radius: .28},
    resources: ['particles'], example: 'Sparkle: 7 seeded four-point stars',
    useCases: ['ao mới hoàn thành', 'cá đạt đúng cỡ'],
  }),
  effect('Exclamation', 'emotion', {
    description: 'Biểu tượng chấm than bật ra trên đầu nhân vật khi bất ngờ.',
    tags: ['surprise', 'exclamation', 'icon', 'bất ngờ', 'chấm than'],
    events: ['surprise'], defaultDuration: .65, anchor: 'object',
    defaults: {intensity: .9, offset: .22},
    styles: toonStyles, example: 'Exclamation: icon pop + float',
    useCases: ['cú nhảy bất ngờ', 'phát hiện lỗi'],
  }),
  effect('QuestionMark', 'emotion', {
    description: 'Dấu hỏi lơ lửng khi nhân vật hoặc người xem đang phân vân.',
    tags: ['confusion', 'question', 'icon', 'phân vân', 'dấu hỏi'],
    events: ['confusion'], defaultDuration: .8, anchor: 'object',
    defaults: {intensity: .8, offset: .24, tilt: .12},
    styles: toonStyles, example: 'QuestionMark: icon sway',
    useCases: ['vì sao cá vẫn chật', 'chọn sai dung tích'],
  }),
  effect('AngerIcon', 'emotion', {
    description: 'Bốn vệt giận bung quanh đầu, dùng tiết chế cho tình huống bực bội.',
    tags: ['anger', 'frustration', 'icon', 'giận', 'bực'],
    events: ['anger', 'frustration'], defaultDuration: .7, anchor: 'object',
    defaults: {intensity: .8, offset: .2},
    styles: comicStyles, example: 'AngerIcon: four arc strokes',
    useCases: ['bể chật', 'lọc hỏng'],
  }),
  effect('Checkmark', 'appearance', {
    description: 'Dấu kiểm vẽ theo nét khi một bước hoàn thành hoặc được xác nhận.',
    tags: ['check', 'success', 'complete', 'done', 'kiểm', 'xong'],
    events: ['success', 'complete', 'install'], defaultDuration: .7, anchor: 'object',
    defaults: {intensity: .85, size: .18},
    styles: toonStyles, example: 'Checkmark: stroke-dashoffset 1 -> 0',
    useCases: ['lắp lọc xong', 'ao đạt độ sâu'],
  }),
  effect('CrossMark', 'appearance', {
    description: 'Dấu gạch chéo khi một cách làm thất bại hoặc bị từ chối.',
    tags: ['cross', 'failure', 'deny', 'wrong', 'sai', 'thất bại'],
    events: ['failure', 'deny'], defaultDuration: .6, anchor: 'object',
    defaults: {intensity: .85, size: .17},
    styles: toonStyles, example: 'CrossMark: two strokes grow from centre',
    useCases: ['bể 240 lít vẫn không đủ', 'lọc sai vị trí'],
  }),
  effect('PunchZoom', 'camera', {
    description: 'Cú zoom bật vào chủ thể rồi trả về, chỉ trả offset để camera áp dụng.',
    tags: ['camera', 'zoom', 'punch', 'reveal', 'máy', 'cận'],
    events: ['surprise', 'impact', 'reveal'], defaultDuration: .38,
    defaults: {intensity: .7, zoom: .08}, space: 'screen', anchor: 'object',
    resources: ['camera'], example: 'camera.zoom = 1 + zoom * impulse(t)',
    useCases: ['khoảnh khắc phát hiện', 'điểm nhấn payoff'],
  }),
  effect('CameraShake', 'camera', {
    description: 'Rung máy ngắn, tắt dần, biên độ do profile năng lượng quyết định.',
    tags: ['camera', 'shake', 'impact', 'rung', 'va chạm'],
    events: ['impact', 'land', 'water-entry'], defaultDuration: .45,
    defaults: {intensity: .45, amplitude: .012, frequency: 17},
    resources: ['camera'], example: 'camera.shake = amp * decay * sin(freq*age*2pi)',
    useCases: ['cá đáp nước', 'dụng cụ va đất'],
  }),
  effect('Rewind', 'time', {
    description: 'Chỉ báo tua ngược bằng mũi tên kép; không tự đổi tốc độ phát.',
    tags: ['rewind', 'time', 'reverse', 'recap', 'tua', 'lặp'],
    events: ['rewind', 'recap'], defaultDuration: .8,
    defaults: {intensity: .8, size: .16},
    example: 'Rewind: two chevrons + label, no clock access',
    useCases: ['nhắc lại lỗi cũ', 'recap trước khi sửa'],
  }),
  effect('TimePassage', 'time', {
    description: 'Vòng đồng hồ và tiến trình thời gian cho giai đoạn lớn lên hoặc chờ.',
    tags: ['time', 'clock', 'growth', 'passage', 'thời gian', 'lớn'],
    events: ['time-passage', 'growth', 'wait'], defaultDuration: 1.2,
    defaults: {intensity: .7, size: .16, turns: 1},
    styles: cleanStyles, example: 'TimePassage: clock hand sweeps 0..1',
    useCases: ['mỗi tháng cá dài thêm', 'chờ nước trong'],
  }),
  effect('MeasurePulse', 'educational', {
    description: 'Nhịp sáng chạy dọc đường đo để nhấn số liệu đang được đọc.',
    tags: ['measure', 'data', 'pulse', 'dimension', 'đo', 'số liệu'],
    events: ['measure', 'reveal'], defaultDuration: .6,
    defaults: {intensity: .5, length: .3, width: 2},
    styles: cleanStyles, example: 'MeasurePulse: a bright segment travels along a line',
    useCases: ['đọc chiều sâu ao', 'so dung tích bể'],
  }),
  effect('CalloutReveal', 'educational', {
    description: 'Đường dẫn từ nhãn tới chi tiết, vẽ dần rồi giữ nhãn.',
    tags: ['callout', 'label', 'explain', 'diagram', 'chú thích', 'giải thích'],
    events: ['explain', 'reveal'], defaultDuration: .65,
    defaults: {intensity: .6, length: .24, labelOffset: .18},
    styles: cleanStyles, example: 'CalloutReveal: line grows, label fades in',
    useCases: ['chỉ bộ lọc', 'chỉ chiều sâu'],
  }),
]);

const byId = new Map(effects.map(entry => [entry.id, entry]));

export function getEffect(id) {
  const entry = byId.get(id);
  if (!entry) throw new Error('Unknown effect: ' + id);
  return entry;
}

export function validateEffectCatalog(entries = effects) {
  if (!Array.isArray(entries) || entries.length < 24) throw new Error('Effect catalog needs at least 24 presets');
  const ids = new Set();
  for (const entry of entries) {
    if (!entry.id || ids.has(entry.id)) throw new Error('Effect ids must be unique and non-empty');
    ids.add(entry.id);
    if (!effectCategories.includes(entry.category)) throw new Error('Unknown effect category: ' + entry.id);
    if (!Array.isArray(entry.tags) || entry.tags.length === 0) throw new Error('Effect needs semantic tags: ' + entry.id);
    if (!Array.isArray(entry.events) || entry.events.length === 0) throw new Error('Effect needs supported events: ' + entry.id);
    if (!(entry.defaultDuration > 0)) throw new Error('Effect needs a positive duration: ' + entry.id);
    if (!['world', 'screen'].includes(entry.space)) throw new Error('Effect needs world or screen space: ' + entry.id);
    if (!['contact', 'object', 'screen'].includes(entry.anchor)) throw new Error('Effect needs an anchor: ' + entry.id);
    if (!Array.isArray(entry.styles) || entry.styles.length === 0) throw new Error('Effect needs style compatibility: ' + entry.id);
    if (!entry.styles.every(style => ['natural', 'educational', 'playful-toon', 'comic'].includes(style))) {
      throw new Error('Unknown visual energy profile on ' + entry.id);
    }
    if (!Array.isArray(entry.resources)) throw new Error('Effect resources must be a list: ' + entry.id);
    if (!Number.isInteger(entry.seed) || entry.seed < 0) throw new Error('Effect needs a non-negative integer seed: ' + entry.id);
    if (!entry.description || !entry.license || !entry.example) throw new Error('Effect needs description, licence and example: ' + entry.id);
    if (!Array.isArray(entry.useCases) || entry.useCases.length === 0) throw new Error('Effect needs use cases: ' + entry.id);
  }
  for (const id of requiredEffectIds) if (!ids.has(id)) throw new Error('Missing required effect: ' + id);
  for (const category of effectCategories) if (!entries.some(entry => entry.category === category)) {
    throw new Error('Effect catalog does not cover category: ' + category);
  }
  return true;
}

export function searchEffects({query = '', category, event, style, limit = 50} = {}) {
  if (category && !effectCategories.includes(category)) throw new Error('Unknown category: ' + category);
  if (style && !['natural', 'educational', 'playful-toon', 'comic'].includes(style)) {
    throw new Error('Unknown visual energy profile: ' + style);
  }
  const words = query.toLocaleLowerCase().split(/\s+/).filter(Boolean);
  return effects.map(entry => {
    if (category && entry.category !== category) return null;
    if (event && !entry.events.includes(event)) return null;
    if (style && !entry.styles.includes(style)) return null;
    const text = [entry.id, entry.category, entry.description, ...entry.tags, ...entry.events,
      ...entry.useCases].join(' ').toLocaleLowerCase();
    const score = words.reduce((total, word) => total + (text.includes(word) ? 1 : 0), 0);
    return {entry, score};
  }).filter(Boolean).filter(({score}) => words.length === 0 || score > 0)
    .sort((a, b) => b.score - a.score || a.entry.id.localeCompare(b.entry.id))
    .slice(0, Math.max(1, limit)).map(({entry}) => entry);
}

export function effectCatalog() {
  return {
    schema: 'lemo-vfx-catalog/1',
    categories: effectCategories.map(id => ({id, label: effectCategoryLabels[id]})),
    effects: effects.map(entry => ({
      id: entry.id, category: entry.category, description: entry.description,
      tags: [...entry.tags], events: [...entry.events], defaultDuration: entry.defaultDuration,
      intensity: entry.defaults.intensity ?? 1, seed: entry.seed,
      defaults: {...entry.defaults}, space: entry.space, anchor: entry.anchor,
      styles: [...entry.styles], resources: [...entry.resources], license: entry.license,
      example: entry.example, useCases: [...entry.useCases],
    })),
  };
}

validateEffectCatalog();
