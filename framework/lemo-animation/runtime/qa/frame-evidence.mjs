const sha=/^[a-f0-9]{64}$/;
export function inspectFrameEvidence(report,expected,anchors){
  const issues=[];
  for(const key of ['width','height','fps','frames','backend']){
    if(report?.[key]!==expected?.[key])issues.push(key+' differs in render evidence');
  }
  for(const frame of anchors){
    const record=Array.isArray(report?.samples)?report.samples.find(row=>row.frame===frame):null;
    if(!sha.test(record?.direct??'')||record.direct!==record.sequential||record.direct!==record.parallel){
      issues.push('frame '+frame+' must match across direct, sequential and parallel renders');
    }
  }
  return issues;
}
