import {useLayoutEffect} from 'react';
import {useThree} from '@react-three/fiber';

export function ArtCamera({view}) {
  const {camera, size} = useThree();
  useLayoutEffect(() => {
    camera.position.set(...view.position);
    camera.up.set(...(view.up ?? [0, 1, 0]));
    camera.lookAt(...view.target);
    camera.near = 0.04;
    camera.far = 80;
    const aspect = size.width / size.height;
    if (camera.isOrthographicCamera) {
      const half = view.vertical / 2;
      Object.assign(camera, {top: half, bottom: -half, left: -half * aspect, right: half * aspect});
    } else {
      Object.assign(camera, {fov: view.fov, aspect});
    }
    camera.updateProjectionMatrix();
  }, [camera, view, size.width, size.height]);
  return null;
}
