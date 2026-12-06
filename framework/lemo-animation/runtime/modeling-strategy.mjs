export const strategies = ['procedural', 'glb-asset', 'hybrid'];

export function recommendStrategy(profile) {
  for (const field of ['anatomy', 'motion']) {
    if (!profile?.[field] || typeof profile[field] !== 'object') throw new Error('Missing ' + field);
  }
  const {anatomy, motion, asset = {status: 'none'}} = profile;
  const options = {
    'anatomy.surface': ['parametric', 'sculpted'],
    'motion.deformation': ['rigid', 'local', 'continuous'],
    'asset.status': ['none', 'unverified', 'verified'],
  };
  for (const [key, allowed] of Object.entries(options)) {
    const [group, field] = key.split('.');
    if (!allowed.includes(({anatomy, motion, asset})[group][field])) throw new Error('Invalid ' + key);
  }
  for (const [value, key] of [[anatomy.irregularLandmarks,'anatomy.irregularLandmarks'],
    [motion.contactRig,'motion.contactRig'], [motion.customControls,'motion.customControls']]) {
    if (typeof value !== 'boolean') throw new Error('Expected boolean ' + key);
  }
  if (asset.status === 'verified' && !['validated','needs-adaptation'].includes(asset.motionFit)) {
    throw new Error('A verified asset needs a motionFit verdict');
  }
  const custom = motion.contactRig || motion.customControls || motion.deformation === 'continuous';
  const sculpt = anatomy.surface === 'sculpted' || anatomy.irregularLandmarks;
  const eligible = asset.status === 'verified';
  const cautions = [];
  if (asset.status === 'unverified') cautions.push('Check rights, silhouette, topology and motion fit before importing this asset.');
  if (eligible && asset.motionFit === 'validated' && (sculpt || !custom)) {
    return {strategy:'glb-asset', reasons:['Verified source asset covers the intended morphology and motion.'], cautions};
  }
  if (sculpt && !custom && motion.deformation === 'rigid' && !eligible) {
    return {strategy:'glb-asset', reasons:['A detailed standalone mesh fits the anatomical landmarks and rigid motion.'],
      cautions:[...cautions,'Author or qualify an asset before making it a production dependency.']};
  }
  if (sculpt || (eligible && asset.motionFit === 'needs-adaptation' && custom)) {
    if (!eligible) cautions.push('Author an original base asset or qualify an existing one before rigging.');
    return {strategy:'hybrid', reasons:[sculpt
      ? 'Anatomical landmarks benefit from a separately authored mesh.'
      : 'The approved base asset needs custom deformation or controls.'], cautions};
  }
  return {strategy:'procedural', reasons:['A tailored parameterized surface can preserve the outline and drive deformation.'],
    cautions:[...cautions,'Review close silhouettes and joint transitions before accepting the generated mesh.']};
}
