import React from 'react';
import {getProductionProfile} from '../../runtime/film/profiles.mjs';
import {BeforeAfter, CapacityComparison, CrossSection, DimensionLine, FlowArrow, MeasurementScale,
  MechanismDiagram, ObjectHighlight, OxygenIndicator, TimePassage} from '../../runtime/film/visual-explanation.jsx';

const profile = {...getProductionProfile('standard'), safe: {top: 0, right: 0, bottom: 0, left: 0},
  typography: {label: 20}};

export function ComparisonExample() {
  return <div style={{position:'relative',width:360,height:90}}>
    <BeforeAfter profile={profile}
      before={{id:'dry',label:'Trước',content:<div style={{height:18,background:'#a27a58'}}/>}}
      after={{id:'wet',label:'Sau',content:<div style={{height:18,background:'#5ea0ac'}}/>}}/>
  </div>;
}

export function ExplanationExample({progress = .68}) {
  return <svg xmlns="http://www.w3.org/2000/svg" width={720} height={430} viewBox="0 0 720 430">
    <rect width={720} height={430} fill="#162c34"/>
    <rect x={92} y={115} width={264} height={152} fill="#397c89"/>
    <rect x={92} y={248} width={264} height={22} fill="#8c705a"/>
    <CrossSection from={[92,180]} to={[356,180]} overlay={[[92,180],[356,180],[356,248],[92,248]]}>
      <path d="M96 246h252" stroke="#add0bf" strokeWidth={3}/>
    </CrossSection>
    <DimensionLine from={[92,302]} to={[356,302]} label="2 m"/>
    <MeasurementScale from={[69,264]} to={[69,118]} max={1.2} ticks={5}/>
    <ObjectHighlight at={[312,151]} radius={29}/>
    <FlowArrow from={[138,154]} to={[262,154]} progress={progress}/>
    <CapacityComparison at={[434,120]} items={[{label:'Bể A',value:60},{label:'Bể B',value:240}]} unit="L"/>
    <OxygenIndicator at={[431,63]} value={7.2}/>
    <TimePassage from={[435,265]} to={[661,265]} progress={progress} label="Ngày 3"/>
    <MechanismDiagram nodes={[{id:'in',at:[130,365],label:'Ống hút'},
      {id:'filter',at:[356,365],label:'Lọc'},{id:'out',at:[596,365],label:'Ống trả'}]}
      links={[{from:'in',to:'filter'},{from:'filter',to:'out'}]} progress={progress}/>
  </svg>;
}
