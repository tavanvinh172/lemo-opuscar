// Baking owns simulation state. Sampling returns detached data and never steps
// the engine, so render workers need no simulation dependency.
export function bakeFrames({frames,fps,substeps=1,reset,step,snapshot}) {
  if(!Number.isInteger(frames)||frames<1||!Number.isFinite(fps)||fps<=0||
      !Number.isInteger(substeps)||substeps<1||![reset,step,snapshot].every(fn=>typeof fn==='function'))
    throw new Error('Invalid frame bake configuration');
  reset();
  const samples=[];
  for(let frame=0;frame<frames;frame++){
    samples.push(structuredClone(snapshot(frame)));
    if(frame<frames-1) for(let substep=0;substep<substeps;substep++) step(1/(fps*substeps));
  }
  return {fps,frames,substeps,samples};
}

export function sampleBakedFrame(cache,frame) {
  if(!Number.isInteger(frame)||frame<0||frame>=cache.frames) throw new Error('Frame outside baked cache');
  return structuredClone(cache.samples[frame]);
}

export function eventFrame(events,id,{offset=0,fps}) {
  if(!Number.isFinite(fps)||fps<=0||!Number.isInteger(offset)) throw new Error('Invalid event frame configuration');
  const event=events.find(row=>row.id===id);
  if(!event||!Number.isFinite(event.time)) throw new Error('Missing timed action event '+id);
  return Math.round(event.time*fps)+offset;
}

// Compare observed onsets from the individual tracks with a measured action.
// A positive offset means the onset is authored after the action.
export function checkEventSync(events,tracks,{fps,required,offsets={},tolerance=1}) {
  if(!Number.isFinite(fps)||fps<=0||!Number.isInteger(tolerance)||tolerance<0||
      !required.length||new Set(required).size!==required.length||
      new Set(events.map(event=>event.id)).size!==events.length)
    throw new Error('Invalid synchronization configuration');
  const rows=events.flatMap(event=>required.map(track=>{
    const expected=eventFrame([event],event.id,{fps,offset:offsets[track]??0});
    const onsets=tracks.filter(row=>row.event===event.id&&row.track===track);
    const observed=onsets[0]?.frame;
    if(onsets.length!==1||!Number.isInteger(observed)||observed<0)
      return {event:event.id,track,expected,issue:onsets.length>1?'duplicate':'missing or invalid onset'};
    const delta=observed-expected;
    return {event:event.id,track,expected,observed,delta,issue:Math.abs(delta)>tolerance?'timing':null};
  }));
  return {passed:rows.length>0&&rows.every(row=>!row.issue),rows};
}
