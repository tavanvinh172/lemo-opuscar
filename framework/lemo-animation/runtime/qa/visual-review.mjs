const row=(description,detect,remedy,accept,severity='major')=>Object.freeze({description,detect,remedy,accept,severity});
export const visualDefects=Object.freeze({
  anatomy:row('Wrong species structures or proportions','Match a measured side/three-quarter silhouette to the anatomy sheet',
    'Correct the silhouette, location of structures and proportions','Two species cues remain legible in both views'),
  silhouette:row('Subject merges with foreground or its own limbs','Thumbnail at phone size and inspect outline at the action frame',
    'Adjust camera, colors or limb separation','Contour reads at 230 px tall without a label'),
  geometry:row('Ridges, holes or intersecting surfaces','Orbit at rest and inspect a motion extreme at 100%',
    'Repair topology, smooth normals or set a valid motion range','No visible discontinuity at the inspected poses'),
  material:row('Specular or inconsistent material appearance','Keep pose and camera, compare materials under two lights',
    'Set species-specific matte tones and keep small highlights local','Texture suggests the material under each checked light'),
  texture:row('Aliasing or unstable procedural details','Step through a close-up and inspect a 100% crop',
    'Reduce frequency or fade detail at a screen-space threshold','No obvious crawling or flickering in the sampled motion','moderate'),
  lighting:row('Flattened form, crushed shadows or lost contact','Read body form and contact in wide and macro views',
    'Shape fill, key or rim and reserve tonal separation around the subject','Main form and contact remain visible without titles'),
  composition:row('Empty depth, blocked action or unstable emphasis','Scan foreground, focus and deep background in the output crop',
    'Reposition layers, clear the action cone, adjust subject occupancy','The action is the first visible point of attention'),
  animation:row('Distinct moments feel identical or velocity snaps','View a silent strip from preparation through recovery',
    'Offset secondary motion and ease change of direction','Setup, action and result are visually distinct'),
  contact:row('Hands, limbs, water or props drift through each other','Use held-contact proxies plus a close-up at the transition',
    'Share an anchor and test gap at the limit pose','Within declared proxy limit with a visually credible contact'),
  camera:row('Cut reverses screen direction or obscures scale','Compare both sides of a cut and play through twice',
    'Keep screen direction, add a bridge view or reframe the crop','Order and spatial relationship stay clear'),
  environment:row('Terrain, plant density or surfaces change between angles','Compare equal-world anchor positions across shots',
    'Use one seeded layout and verified transforms','Stable layout with foreground, midground and background'),
  support:row('A supporting species looks from a different world','Inspect the supporting actor alongside the lead at output size',
    'Use matching form language and distinct credible features','Support actor remains recognizable in the interaction crop'),
  story:row('Cause or result depends on narration or text','Play the sequence without sound and overlays',
    'Show a consequence and use a diagram only as a supplement','Reviewer can describe action and consequence from the clip','critical'),
});

const gates=['characterSheet','environmentShow','animatic','keyframes','motionClip','referenceMatch','revisionReview'];
const words=value=>typeof value==='string'&&value.trim().length>0;

export function inspectVisualReview(report,lock){
  const issues=[];
  if(report?.schema!=='lemo-visual-review/1'||report.revision!==lock.revision||
    report.sourceFingerprint!==lock.sourceFingerprint||!words(report.reviewer)||report.status!=='reviewed'){
    return ['Visual review must identify the reviewed source and revision'];
  }
  for(const id of gates){
    const gate=report.gates?.[id];
    if(!Array.isArray(gate?.evidence)||gate.evidence.length===0||!gate.evidence.every(words)||!words(gate.observation)){
      issues.push('Missing visual review observation or evidence: '+id);
    }
  }
  if(!Array.isArray(report.defects))return [...issues,'Visual defects must be listed'];
  const ids=new Set();
  for(const issue of report.defects){
    if(!issue||typeof issue!=='object'){
      issues.push('Invalid visual defect record');
      continue;
    }
    if(!words(issue.id)||ids.has(issue.id)||!Object.hasOwn(visualDefects,issue.category)||
      !['critical','major','moderate','minor'].includes(issue.severity)||
      !['fixed','open'].includes(issue.status)||!['observation','evidence','remedy','accept'].every(key=>words(issue[key]))){
      issues.push('Invalid visual defect record: '+issue.id);
    }
    if(issue.status==='open'&&issue.severity==='critical'){
      issues.push('Open critical visual defect: '+issue.id);
    }
    ids.add(issue.id);
  }
  return issues;
}

export const artCheckpointCriteria=Object.freeze([
  'characterAppeal','silhouette','organicGeometry','materialQuality','lighting','environmentComposition',
  'animationNaturalness','interactionBelievability','cinematography','visualStorytelling',
]);
export const artCheckpointScopes=Object.freeze(['character','environment','motion']);

export function inspectArtCheckpoint(report,lock){
  if(report?.schema!=='lemo-art-checkpoint/1'||report.revision!==lock.revision||
    report.sourceFingerprint!==lock.sourceFingerprint||!words(report.reviewer)){
    return ['Art checkpoint must match the source lock and identify the agent reviewer'];
  }
  const criteria=artCheckpointCriteria.filter(id=>{
    const item=report.criteria?.[id];
    return !['reviewed','needs-changes','unverified'].includes(item?.status)||!words(item.observation)||
      !Array.isArray(item.evidence)||!item.evidence.length||!item.evidence.every(words);
  });
  const decisions=artCheckpointScopes.filter(id=>{
    const scope=report.human?.[id];
    return !scope||!['pending','changes-requested','approved'].includes(scope.status)||
      (scope.status==='approved'&&!words(scope.evidence));
  });
  return [...criteria.map(id=>'Missing art assessment: '+id),
    ...decisions.map(id=>'Missing scoped decision: '+id)];
}
