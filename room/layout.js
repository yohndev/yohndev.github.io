// World units are relative to the laptop lid width. Anchors are on the desk.
export const plant={x:-1.065,z:.085,scale:1.25};
export const mug={x:-.674,z:.185,scale:1.35};
export const robot={x:-.755,z:.445,scale:1.20};
export const frame={x:.691,z:.14,scale:1.25};
export const clock={x:.598,z:.632,scale:1.10}; // Previously .88
export const lamp={x:.912,z:-.058,scale:1.12};
export const shelf={left:-2.78,divider:-.815,support:-1.232,extraSupports:[-1.69,-2.22],right:-.605,back:-.364,front:-.127,height:.664,board:.027};

// The lamp model uses the original base as its pivot.
export const bulbPosition=[
  lamp.x+(.721-.918)*lamp.scale,
  .438*lamp.scale,
  lamp.z+(-.067+.088)*lamp.scale
];
