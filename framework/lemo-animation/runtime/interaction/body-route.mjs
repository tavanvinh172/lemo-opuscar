// A route is a pure function of distance, material index and time. It may apply
// authored support constraints before link lengths are solved.
export function sampleBodyRoute({pointAt,headDistance,length,segments=128,time=0,iterations=24}) {
  if(typeof pointAt!=='function'||!Number.isFinite(headDistance)||!Number.isFinite(length)||
      !Number.isFinite(time)||length<=0||!Number.isInteger(segments)||segments<2||
      !Number.isInteger(iterations)||iterations<8||iterations>52)
    throw new Error('Body route requires a finite distance, positive length and valid resolution');
  const edge=length/segments;
  let distance=headDistance;
  const points=[pointAt(distance,0,time).clone()],distances=[distance];
  for(let index=1;index<=segments;index++){
    const previous=points[index-1];
    let low=distance-edge*2,high=distance;
    if(pointAt(low,index,time).distanceTo(previous)<edge||
        pointAt(high,index,time).distanceTo(previous)>edge)
      throw new Error('Body route cannot bracket a link. Extend the route or reduce curvature.');
    for(let step=0;step<iterations;step++){
      const middle=(low+high)/2;
      if(pointAt(middle,index,time).distanceTo(previous)>edge) low=middle;
      else high=middle;
    }
    distance=(low+high)/2;
    points.push(pointAt(distance,index,time).clone());
    distances.push(distance);
  }
  return {points,distances,edge,errorBound:2*edge/2**iterations};
}
