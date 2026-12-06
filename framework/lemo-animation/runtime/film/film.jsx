import React from 'react';
import {AbsoluteFill,Audio,Composition,Sequence,staticFile,useCurrentFrame,useVideoConfig} from 'remotion';
import {ShowcaseCanvas} from '../art/showcase.jsx';
import {RuntimeCharacter} from '../characters/registry.jsx';
import {configureEnvironment} from '../environments/catalog.mjs';
import {Environment,environmentLight} from '../environments/registry.jsx';
import {activeCue,resolveActors,resolveCamera,transitionOpacity,validateSchedule} from './schedule.mjs';
import {getProductionProfile} from './profiles.mjs';
import {Caption,FilmTitle,SafeArea} from './graphics.jsx';

const empty=[];
export function FilmComposition({id,production,defaultProps}){
  const profile=getProductionProfile(production.profile,production);
  const durationInFrames=production.frames;
  validateSchedule(production.scenes,{end:durationInFrames});
  for(const scene of production.scenes)validateSchedule(scene.shots,scene);
  const component=({clean=false})=> <Film production={production} profile={profile} clean={clean}/>;
  return <Composition id={id} component={component} width={profile.width} height={profile.height}
    fps={profile.fps} durationInFrames={durationInFrames} defaultProps={defaultProps}/>;
}

export function Film({production,profile,clean=false}){
  const frame=useCurrentFrame(),{width,height,fps}=useVideoConfig();
  const scene=activeCue(production.scenes,frame);
  const interactions=scene.interactions?.({frame,fps})??{};
  const actors=resolveActors(scene.actors??empty,{frame,fps,interactions});
  const context={frame,fps,actors,interactions,profile,width,height};
  const view=resolveCamera(scene.shots,context,profile);
  const environment=configureEnvironment(scene.environment,scene.options);
  const caption=activeCue(production.captions??empty,frame);
  const title=activeCue(production.titles??empty,frame);
  const opacity=transitionOpacity(scene,frame);
  const Props=scene.Props,Graphics=scene.Graphics;
  return <AbsoluteFill style={{backgroundColor:environment.background}}>
    <ShowcaseCanvas width={width} height={height} view={view} background={environment.background}
      lightProfile={environmentLight(scene.environment,scene.lighting)}>
      <Environment id={scene.environment} options={scene.options} frame={frame} fps={fps}
        reactivity={interactions.reactivity} shadow={interactions.shadow}/>
      {actors.map(({key,sample,transform})=><RuntimeCharacter key={key} sample={sample} {...transform}/>)}
      {Props&&<Props {...context} view={view}/>}
    </ShowcaseCanvas>
    {!clean&&Graphics&&<Graphics {...context} view={view}/>}
    <SafeArea profile={profile}>
      {!clean&&title&&<FilmTitle profile={profile} eyebrow={title.eyebrow} style={title.style}>{title.content}</FilmTitle>}
      {!clean&&caption&&<Caption profile={profile} style={caption.style}>{caption.content}</Caption>}
    </SafeArea>
    {opacity>0&&<AbsoluteFill style={{background:scene.transitionColor??'#142a20',opacity}}/>}
    {!clean&&(production.audio??empty).filter(track=>track.kind!=='narration'||profile.narration).map(track=>
      <Sequence key={track.id} from={track.start??0} durationInFrames={track.duration}>
        <Audio src={track.src??staticFile(track.file)} volume={track.volume??1}/>
      </Sequence>)}
  </AbsoluteFill>;
}
