// Feet in metres. Looking east is zero yaw. South is a positive quarter turn.
// The order follows the approach, with an optional detour through each bath.
export const places=[
  ['gate','Western gate',-665,1.27,0,0,.057],
  ['gardens','Water gardens',-603,1.28,.028,0,.041],
  ['island','Island steps',-572.42,1.23,7.53,-2.974,-.579],
  ['fountains','Fountain court',-438.25,1.111,-3.31,-1.161,-.24],
  ['bath','Octagonal bath',-261.13,1.34,-46.16,-.815,.013],
  ['arch','Boulder arch',-193.12,3.54,-.06,.07,.306],
  ['gallery','Mirror Wall',-55.3354,86.18,-14,-1.478,.165],
  ['lion','Lion Gate',1,120.17,-135,1.57,.233],
  ['palace','Royal residence',-22.75,182,-70,.778,.145],
  ['pool','Summit pool',3.04,161.44,5.54,1.184,-.452]
];

export const firstPlace=1;
export const poseAt=index=>places[index].slice(2);
export function district({x,y,z}){
  if(y>145){
    if(z< -75)return 'Upper stair';
    if(z>3&&z<31&&x> -4&&x<33)return 'Summit pool';
    if(y>=179)return 'Royal residence';
    return z>31?'Southern terraces':'Palace gardens';
  }
  if(y>116&&z< -92)return y>126?'Upper stair':'Lion Gate';
  if(y>69.9&&x< -12)return 'Mirror Wall';
  if(y>16)return 'Terrace gardens';
  if(x<=-684||x>231||Math.abs(z)>202)return 'Outer forest';
  if(x< -613)return x< -631&&x> -660?'Western moat':'Western gate';
  if(Math.abs(z)>106)return 'Outer ramparts';
  if(x< -491)return x> -576.65&&x< -539.35&&Math.abs(z)<27?'Island garden':'Water gardens';
  if(x< -301)return 'Fountain court';
  if(x< -219&&z< -34)return 'Octagonal bath';
  if(x< -219&&z>32)return 'Southern bath';
  if(x< -199)return 'Water gardens';
  if(x< -88&&y<16)return 'Boulder garden';
  return 'Lion Rock';
}

export const mapBox={x:-720,z:-192,w:864,d:384};
