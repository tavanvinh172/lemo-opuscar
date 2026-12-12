const hex = color => {
  const match = /^#([0-9a-f]{6})$/i.exec(color ?? '');
  if (!match) return null;
  const value = parseInt(match[1], 16);
  return [value >> 16 & 255, value >> 8 & 255, value & 255];
};

// colorIntensity is a profile dial: below 1 the effect relaxes toward its own
// luminance, above 1 it lifts toward white. Deterministic integer math only.
export function tintColor(color, intensity = 1) {
  const rgb = hex(color);
  if (!rgb || !Number.isFinite(intensity) || Math.abs(intensity - 1) < 1e-6) return color;
  const amount = Math.min(.6, Math.abs(intensity - 1) * .35);
  const luminance = rgb[0] * .299 + rgb[1] * .587 + rgb[2] * .114;
  const target = intensity > 1 ? [255, 255, 255] : [luminance, luminance, luminance];
  const mixed = rgb.map((channel, index) => Math.round(channel + (target[index] - channel) * amount));
  return '#' + mixed.map(channel => channel.toString(16).padStart(2, '0')).join('');
}
