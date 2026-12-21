import {reservoirLevel} from './platforms.mjs';

// Feet in metres. Looking east is zero yaw. South is a positive quarter turn.
// The order follows the approach, with an optional detour through each bath.
export const places=[
  ['gate','Western gate',-665,1.27,0,0,.057],
  ['gardens','Water gardens',-603,1.28,.028,0,.041],
  ['island','Island steps',-572.42,1.23,7.53,-2.974,-.579],
  ['fountains','Fountain court',-438.25,1.111,-3.31,-1.161,-.24],
  ['bath','Octagonal bath',-261.13,1.34,-46.16,-.815,.013],
  ['arch','Boulder arch',-193.12,3.54,-.06,.07,.306],
  ['gallery','Mirror Wall',-56.48,86.18,-14,-1.247,.389],
  ['paintings','Sigiriya frescoes',-55.62,88.39,-23.15,-.063,.699],
  ['lion','Lion Gate',1,120.17,-135,1.57,.17],
  ['palace','Royal residence',-22.75,182,-70,.778,.145],
  ['pool','Summit pool',3.04,161.44,5.54,1.184,-.452],
  ['pavilion','Island pavilion',-557.37,1.88,16.055,1.54,-.068],
  ['gateway','Carved gate',-514,1.26,.526,-.03,.095],
  ['grove','Palm walk',-484,.63,18,.212,.118],
  ['hall','Royal chamber',-15.91,182.68,-62.41,.647,-.095],
  ['seat','Stone seat',-4.129,170.8,12.08,3.126,-.142],
  ['overlook','Reservoir view',-20.903,180.7,-73.977,-2.613,-.224],
  ['mane','Behind the lion',-12.477,137.101,-99.10,-.606,-.497],
  ['lotus','Lotus bank',-600.813,1.28,.97,.433,-.361],
  ['shallows','Shallows',-576.539,.108,7.218,2.677,-.955],
  ['shore','Reservoir shore',-719.515,-2.36,-20.47,2.48,-.323]
];

export const firstPlace=1;
export const poseAt=index=>places[index].slice(2);
export function district({x,y,z}){
  if(x<=-684||x>231||Math.abs(z)>202){
    return y<reservoirLevel+1.12?'Reservoir shore':'Outer forest';
  }
  if(y>145){
    if(z< -75)return 'Upper stair';
    if(y>=182.64&&Math.abs(z+58)<5.76&&Math.abs(x+14)<4.83)return 'Royal chamber';
    if(y>170.6&&y<171.5&&x> -7.94&&x< -3.32&&z>10&&z<14.26)return 'Stone seat';
    if(z>3&&z<31&&x> -4&&x<33)return 'Summit pool';
    if(y>=179)return 'Royal residence';
    return z>31?'Southern terraces':'Palace gardens';
  }
  if(y>116&&z< -92)return y>126?'Upper stair':'Lion Gate';
  if(x< -46&&x> -60&&y>85&&y<95.8&&z< -16.3&&z> -36.75)return 'Sigiriya frescoes';
  if(y>69.9&&x< -12)return 'Mirror Wall';
  if(y>16)return 'Terrace gardens';
  if(x< -613)return x< -631&&x> -660?'Western moat':'Western gate';
  if(Math.abs(z)>106)return 'Outer ramparts';
  if(x> -561.43&&x< -553.3&&z>14.45&&z<24.87)return 'Island pavilion';
  if(x> -522&&x< -491&&Math.abs(z)<5.34)return 'Carved gate';
  if(x>=-491&&x< -385&&z>16&&z<33)return 'Palm walk';
  if(x> -604&&x< -595&&z>.78&&z<6.65)return 'Lotus bank';
  if(x> -577&&x< -574.98&&z>5.28&&z<9.79&&y<.56)return 'Shallows';
  if(x< -491)return x> -576.65&&x< -539.35&&Math.abs(z)<27?'Island garden':'Water gardens';
  if(x< -301)return 'Fountain court';
  if(x< -219&&z< -34)return 'Octagonal bath';
  if(x< -219&&z>32)return 'Southern bath';
  if(x< -199)return 'Water gardens';
  if(x< -88&&y<16)return 'Boulder garden';
  return 'Lion Rock';
}

export const mapBox={x:-720,z:-192,w:864,d:384};
