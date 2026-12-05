import React, {useEffect, useMemo} from 'react';
import {BackSide, EdgesGeometry, MeshBasicMaterial} from 'three';

export function createHullInk({color = '#20282d', thickness}) {
  const ink = new MeshBasicMaterial({color, side: BackSide, toneMapped: false});
  ink.customProgramCacheKey = () => 'vt-hull-ink';
  ink.onBeforeCompile = (shader) => {
    shader.uniforms.inkThickness = {value: thickness};
    shader.vertexShader = 'uniform float inkThickness;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>',
      '#include <begin_vertex>\ntransformed += normalize(normal) * inkThickness;',
    );
  };
  return ink;
}

export function InkEdges({geometry, color = '#383330', threshold = 33, opacity = 1}) {
  const edges = useMemo(() => new EdgesGeometry(geometry, threshold), [geometry, threshold]);
  useEffect(() => () => edges.dispose(), [edges]);
  return <lineSegments geometry={edges}>
    <lineBasicMaterial color={color} transparent={opacity < 1} opacity={opacity} toneMapped={false} />
  </lineSegments>;
}
