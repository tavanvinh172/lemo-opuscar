import React,{useMemo} from 'react';
import {DepthHazeContext} from '../../art/surface.jsx';
import {hazeBands} from './haze.mjs';

/** Gives the environment materials inside it the depth bands from `haze`; character materials never see them. */
export function DepthHaze({haze,children}){
  const key=haze?JSON.stringify(haze):'';
  const bands=useMemo(()=>key?hazeBands(JSON.parse(key).bands):null,[key]);
  return <DepthHazeContext.Provider value={bands}>{children}</DepthHazeContext.Provider>;
}
