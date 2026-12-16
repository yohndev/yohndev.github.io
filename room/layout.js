// World units are relative to the laptop lid width. Anchors are on the desk.
export const plant={x:-1.065,z:.085,scale:1.25};
export const mug={x:-.701,z:.18,scale:1.50};
export const robot={x:-.8,z:.439,scale:1.35};
export const frame={x:.704,z:.131,scale:1.38};
export const clock={x:.581,z:.774,scale:1.21};
export const radio={x:1.124,z:-.247,yaw:-.24};
export const mouse={x:.922,z:.45,yaw:.10};
export const lamp={x:.912,z:-.058,scale:1.12};
export const shelf={left:-2.78,divider:-.815,support:-1.232,extraSupports:[-1.69,-2.22],right:-.605,back:-.364,front:-.127,height:.664,board:.027,low:.29,high:.474};

// The lamp model uses the original base as its pivot.
export const bulbPosition=[
  lamp.x+(.721-.918)*lamp.scale,
  .438*lamp.scale,
  lamp.z+(-.067+.088)*lamp.scale
];
