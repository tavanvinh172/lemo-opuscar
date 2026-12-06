export const visualCriteria = ['silhouette','anatomy','material','texture','lighting','styleConsistency'];

export function summarizeVisual(criteria){
  const scores=visualCriteria.map(key=>criteria?.[key]?.score);
  if(!scores.every(score=>Number.isInteger(score)&&score>=0&&score<=3)){
    throw new Error('Every visual criterion needs a score from 0 to 3');
  }
  return {total:scores.reduce((sum,score)=>sum+score,0),maximum:visualCriteria.length*3,
    outcome:scores.every(score=>score>=2)?'meets-benchmark':'changes-needed'};
}
