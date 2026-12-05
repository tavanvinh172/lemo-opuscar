# Visual Quality V2 — review gate

This pass replaces the first look-dev geometry and materials. It exports still images only. Animation remains paused until the character and habitat direction are approved.

## Reference comparison

The supplied corn-snake film frames at 00:06, 00:39, 00:51, 01:08 and 01:28 were inspected. The transferable art-direction cues are a compact subject in a legible glass habitat, a restrained dark outline, broad readable toon-light groups, warm timber and substrate against a quiet green background, and camera distance that makes the animal the focal point. The sample's corn-snake anatomy and exact compositions were not copied.

The first V2 render exposed a material error: normalizing diffuse light for toon bands erased the albedo and made the black shell pale blue. The shader now quantizes illumination while preserving the shell's base color; the duplicate highlight shell that caused false bright patches was removed. The tank stand was reduced, framing tightened, the front glass made faintly reflective, and explicit contact and screen-space occlusion passes were added. Final exports were inspected as images, including all four turntable views and all three habitat framings.

## Biological form translated into the stylized model

Kẹp is a new code-built model, not a reuse of the earlier scorpion. It has a helmet-like prosoma, seven dorsal mesosoma plates, four pairs of walking legs, two enlarged pedipalps with chelae, five metasoma segments, a telson and sting, small chelicerae, and ventral comb-like pectines. These structures are modeled as custom swept meshes with tuned profiles and silhouette contours. A modest blue sheen is an art-direction choice over the near-black glossy cuticle.

References: [London Zoo — Emperor scorpion](https://www.londonzoo.org/whats-here/animals/emperor-scorpion) describes the black coloration, large pincers and curved tail. [Holstein, Wendt & Rossi, 2017](https://arages.de/user_upload/psb_publicationmanagement/pdf/AM54_44_47.pdf) documents *Pandinus imperator* morphology and specimen coloration. [Scorpion morphology reference](https://sasori.tsuchigumo.com/en/morphology_en.html) describes the prosoma, pedipalps, walking legs and five-segmented metasoma.

## Rendering decisions

- `src/materials.jsx` contains the shared toon palette, custom phong toon-band shader, specular response, outlines and shadow cards.
- `src/lighting.jsx` defines reusable warm key, cool rim, fill, hemisphere lighting and shadow-map settings.
- `src/postfx.jsx` applies Three.js `GTAOPass` with `EffectComposer` and `OutputPass` for screen-space grounding in habitat compositions. Local contact shadows remain separate so feet and the abdomen stay grounded when AO is subtle.
- `src/scorpion-model.jsx` and `src/scorpion-rig.mjs` own custom character geometry and its reusable rest pose. `src/stage.jsx` owns the enclosure, glass, substrate and bark. `src/camera.mjs` defines reusable review cameras. The stills remain separate Remotion compositions.
- The source sample uses flat 2D toon rendering with black contours. This V2 keeps the same clear cel-light groups and quiet green/wood palette while preserving the required sculptural 3D volume. It still has more specular shine than the sample; if the review asks for a closer match, reduce specular response and/or replace the procedural shell with a licensed GLB sculpt before animation.

## Preview output

`out/duyet-hinh-v2/` contains `kep-truoc.png`, `kep-ben.png`, `kep-tren.png`, `kep-3-4.png`, `be-toan-canh.png`, `be-trung-canh.png`, `be-can-canh.png`, `kep-glb-static.png` and `kep-glb-rigged.png`, plus two contact sheets. The individual character views are 1600 × 1200; habitat views are 1080 × 1920. They are exported with Remotion stills and the R3F scene, with no animation or time-dependent state.

Two external assets were tried because the first custom-mesh inspection exposed mechanical joints. [Grab3D's static scorpion](https://grab3d.com/models/animals/scorpion/) is CC0 and the lightweight GLB has 400k triangles and 1K maps. It renders the strongest armor and pincer detail in this comparison, but the file contains a single static mesh with no rig. [Vinish.dev's Emperor Scorpion](https://vinish.dev/free-3d-models/spiders-and-scorpions) is CC BY 4.0 and contains a 10k-triangle skinned model with Idle, Walk and Strike clips. In this Remotion preview its geometry and presentation look blockier than the custom model. Its source credit is in `CREDITS`. Neither asset is designated as the animation character in this pass.

### Visual-review verdict

At final size, the supplied snake film has more consistent illustrated outlines, flatter toon groups, less reflective material and more purposeful room staging. V2 improves biological silhouette and specular separation; it does not yet match the reference's art direction. The remaining gap is explicit rather than hidden behind a successful render. Keep the animation gate closed until a design direction is accepted; if the high-detail GLB is selected, plan a rigging/retopology path or an explicit compromise for the walking shots.

This gate is visual review only. The 10-second animation, Remotion Studio review of that animation, final MP4 inspection and measured render benchmark have not started.
