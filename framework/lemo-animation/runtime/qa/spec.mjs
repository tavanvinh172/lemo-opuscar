export const geometryKinds=Object.freeze({
  collision:['hits','candidates'],
  triangleArea:['faces','invalid','belowMinimum','minimumArea','maximumArea'],
  contact:['samples','stanceSamples','penetration','maxStanceGap','maxStanceDrift'],
  deformation:['poses','edges','maxStrain'],
  reach:['samples','maximum'],
});
const counts={
  collision:['hits','candidates'],triangleArea:['faces','invalid','belowMinimum'],
  contact:['samples','stanceSamples'],reach:['samples'],deformation:['poses','edges'],
};
const compares={eq:(a,b)=>a===b,lte:(a,b)=>a<=b,gte:(a,b)=>a>=b};
export function inspectGeometryReport(report,spec){
  const issues=[];
  if(!report||report.schema!=='lemo-geometry-qa/1'||!Array.isArray(report.checks)){
    return ['Invalid geometry QA evidence'];
  }
  const lookup=new Map();
  for(const check of report.checks){
    if(!check||typeof check.id!=='string'||!check.id.trim()||lookup.has(check.id)||!Object.hasOwn(geometryKinds,check.kind)){
      issues.push('Geometry QA contains an invalid or duplicate check');continue;
    }
    lookup.set(check.id,check);
    if(typeof check.scope!=='string'||!check.scope.trim())issues.push(check.id+' needs a measurement scope');
    const metrics=check.metrics;
    if(!geometryKinds[check.kind].every(key=>Number.isFinite(metrics?.[key])&&metrics[key]>=0)||
      counts[check.kind].some(key=>!Number.isInteger(metrics?.[key]))){
      issues.push(check.id+' has missing or invalid measurements');
    }
    if(check.kind==='collision'&&(typeof metrics?.truncated!=='boolean'||metrics?.hits>metrics?.candidates)){
      issues.push(check.id+' has invalid collision coverage');
    }
    if(check.kind==='triangleArea'&&(!(metrics?.faces>0)||metrics?.invalid+metrics?.belowMinimum>metrics?.faces||
      metrics?.minimumArea>metrics?.maximumArea||!(metrics?.threshold>0))){
      issues.push(check.id+' has invalid triangle area coverage');
    }
    if(check.kind==='contact'&&(metrics?.stanceSamples>metrics?.samples||!(metrics?.samples>0)))issues.push(check.id+' has invalid contact coverage');
    if(check.kind==='reach'&&!(metrics?.samples>0))issues.push(check.id+' has invalid reach coverage');
    if(check.kind==='deformation'&&(!(metrics?.poses>0)||!(metrics?.edges>0)))issues.push(check.id+' has invalid deformation coverage');
  }
  if(!Array.isArray(spec?.assertions)||!spec.assertions.length)return [...issues,'Specify geometry QA assertions'];
  for(const assertion of spec.assertions){
    if(!assertion||typeof assertion!=='object'){issues.push('Invalid geometry QA assertion');continue;}
    const {id,metric,op,limit}=assertion;
    const check=lookup.get(id);
    const compare=Object.hasOwn(compares,op)?compares[op]:null;
    if(!check||!geometryKinds[check.kind].includes(metric)||!compare||!Number.isFinite(limit)){
      issues.push('Invalid geometry QA assertion for '+id);continue;
    }
    if(check.kind==='collision'&&check.metrics?.truncated&&metric==='hits'&&op!=='gte'){
      issues.push(id+' reached its hit cap and cannot establish an upper limit');continue;
    }
    const value=check.metrics?.[metric];
    if(!Number.isFinite(value)||!compare(value,limit))issues.push(id+'.'+metric+' must be '+op+' '+limit);
  }
  return issues;
}
