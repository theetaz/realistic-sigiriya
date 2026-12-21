export const reservoirLevel=-2.7;
export const summitBath={x:13,z:16,width:28.32,depth:19.82,level:160.98};

// Residences on high ground west of the bank. Lower east contains the pool.
export const platforms=[
  [-13,-56.5,39.5,36.5,180.7,19],[-14,-58,23,26,182,2],
  [-13,-25.5,30,22,176.8,16],[-16.65,-3,25.7,20,173.7,15],
  [-23,19,23,21,170.8,12],[-24,41,20,20,167.1,16],[-23,62,17,18,163.3,13],
  [20,-51,20,24,167.9,11],[23,-27,24,20,165.1,11],
  [20,-7,26,18,162.8,10],[13,16,38,27,160.7,10],
  [11,39,33,15,156.4,11],[5,55,34,13,154.1,9],[3,69,28,12,151.2,9],
  [0,80,20,9,148.5,8],[2.28,-5.88,9.58,15.8,162.78,8.35]
];

// Once the terrace lines are in place, cut benches beneath them. Leave a small
// apron at each edge to allow for interpolation of the summit triangles. The
// smaller northwest dais sits on its enclosing terrace.
export function excavatedSummit(x,z,height) {
  let bench=height;
  for(const [cx,cz,w,d,h] of platforms){
    const outside=Math.max(Math.abs(x-cx)-w/2,Math.abs(z-cz)-d/2);
    bench=Math.min(bench,h-0.7+1.53*Math.max(0,outside-1.42));
  }
  if(Math.abs(x-summitBath.x)<summitBath.width/2+1.6&&Math.abs(z-summitBath.z)<summitBath.depth/2+1.6)
    bench=Math.min(bench,159.22);
  return bench;
}

// Proposed planted courts sit between pavilions, outside the eaves. Height
// is always relative to the owning terrace so the building layer can hide.
export const beds=[
  [0,-26.2,-43.1,7.83,2.4,4.52],[0,.46,-42.87,6.12,3.8,5.17],
  [2,-24.28,-17.94,4.3,2.72,3.48],[2,-1.03,-26,2.22,10.64,0],
  [3,-10.51,-8,2.61,4.57,0],[4,-15.41,23.67,2.43,5.08,2.72],
  [5,-17.23,41,2.93,11.63,3.76],[6,-17.31,60.9,2.29,8.52,0],
  [7,27.34,-51,2.41,14.1,4.16],[7,12.76,-51.7,2.7,11.43,0],
  [8,23.64,-33.5,17.54,4.41,4.39],[8,32.13,-24,2.24,7.18,2.69],
  [9,11.36,-7.42,5.37,10.51,3.82],[9,29.3,-7.1,4.45,11.1,3.94],
  [10,30.48,15.46,1.71,19.74,2.99],[11,-3.15,38,2.03,10.37,3.94],
  [11,23.98,39,2.51,9.98,3.43],[12,-7.1,54.2,5.24,8.39,3.79],
  [12,18.43,55.3,4.6,6.53,0],[13,1.1,69.31,16.3,4.91,3.73],
  [15,.08,-3.22,3.36,7.17,5.63],[15,4.51,-8.7,2.38,6.41,3.83]
];
