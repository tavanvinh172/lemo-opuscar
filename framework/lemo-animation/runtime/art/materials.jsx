import React from 'react';
import {Color, DataTexture, MeshToonMaterial, NearestFilter, RedFormat} from 'three';
import {daylight} from './lighting.jsx';

const ramp = new DataTexture(new Uint8Array([102, 102, 102, 156, 211, 253]), 6, 1, RedFormat);
ramp.minFilter = ramp.magFilter = NearestFilter;
ramp.needsUpdate = true;

export function StagePaint(props) {
  return <meshToonMaterial gradientMap={ramp} {...props} />;
}

/** A matte palette driven by normal-to-key angle. Uses the standard toon vertex path, including skinning. */
export function createCelPaint({bands, thresholds, textureWeight = 0, map = null, key = daylight.key, shadowStrength = 0, vertexColors = false}) {
  if (bands.length < 2 || bands.length > 4 || thresholds.length !== bands.length - 1) {
    throw new Error('Cel paint expects two to four colors and a threshold between each pair.');
  }
  const material = new MeshToonMaterial({map: textureWeight > 0 ? map : null, vertexColors, toneMapped: false});
  const colors = Array.from({length: 4}, (_, i) => new Color(bands[Math.min(i, bands.length - 1)]));
  material.customProgramCacheKey = () => 'vt-cel-palette';
  material.onBeforeCompile = (shader) => {
    shader.uniforms.celColors = {value: colors};
    shader.uniforms.celCuts = {value: [thresholds[0], thresholds[1] ?? 2, thresholds[2] ?? 2]};
    shader.uniforms.celKey = {value: key};
    shader.uniforms.celTexture = {value: textureWeight};
    shader.uniforms.celShadowStrength = {value: shadowStrength};
    shader.fragmentShader = `
      uniform vec3 celColors[4];
      uniform vec3 celCuts;
      uniform vec3 celKey;
      uniform float celTexture;
      uniform float celShadowStrength;
      float celStep(float value, float cut) {
        float feather = max(0.013, fwidth(value) * 0.65);
        return smoothstep(cut - feather, cut + feather, value);
      }
    ` + shader.fragmentShader.replace(
      '#include <shadowmap_pars_fragment>',
      '#include <shadowmap_pars_fragment>\n#include <shadowmask_pars_fragment>',
    ).replace(
      'vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;',
      `float lightAngle = dot(normal, normalize(mat3(viewMatrix) * celKey));
      vec3 outgoingLight = mix(celColors[0], celColors[1], celStep(lightAngle, celCuts.x));
      outgoingLight = mix(outgoingLight, celColors[2], celStep(lightAngle, celCuts.y));
      outgoingLight = mix(outgoingLight, celColors[3], celStep(lightAngle, celCuts.z));
      #ifdef USE_MAP
        float inkGrain = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));
        outgoingLight *= mix(1.0, mix(0.66, 1.27, clamp(sqrt(inkGrain) * 2.3, 0.0, 1.0)), celTexture);
      #endif
      #if defined(USE_COLOR) || defined(USE_COLOR_ALPHA)
        outgoingLight *= diffuseColor.rgb;
      #endif
      outgoingLight *= mix(1.0, getShadowMask(), celShadowStrength);`,
    );
  };
  return material;
}
