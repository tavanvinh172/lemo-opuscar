export const reviewViews = [
  {id: 'KepFront', label: 'Góc trước', position: [6,.6,0], target: [0,.6,0], vertical: 1.92},
  {id: 'KepSide', label: 'Góc bên', position: [0,.6,6], target: [0,.6,0], vertical: 2.34},
  {id: 'KepTop', label: 'Góc trên', position: [.03,6,0], target: [.03,0,0], up: [0,0,-1], vertical: 2.51},
  {id: 'KepThreeQuarter', label: 'Góc 3/4', position: [4.05,2.57,5.10], target: [.04,.47,0], vertical: 2.50},
];

export const terrariumView = {
  position: [1.25,2.65,10.5], target: [0,.48,0], fov: 38,
};

export const terrariumShots = [
  {id:'TankWide', label:'Toàn cảnh', position:[1.55,2.45,9.2], target:[0,-.10,0], fov:42},
  {id:'TankMedium', label:'Trung cảnh', position:[1.75,1.45,6.25], target:[.52,-.20,0], fov:32},
  {id:'TankClose', label:'Cận cảnh', position:[1.55,1.08,4.42], target:[.50,.28,.16], fov:39},
];
