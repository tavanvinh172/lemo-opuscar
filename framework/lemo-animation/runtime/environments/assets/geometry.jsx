import {useMemo,useEffect} from 'react';
export function useGeometry(factory,deps){
  const geometry=useMemo(factory,deps);
  useEffect(()=>()=>geometry.dispose(),[geometry]);
  return geometry;
}

