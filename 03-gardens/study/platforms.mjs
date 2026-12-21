// Residences on high ground west of the bank. Lower east contains the pool.
export const platforms=[
  [-13,-56.5,39.5,36.5,180.7,19],[-14,-58,23,26,182,2],
  [-13,-25.5,30,22,176.8,16],[-16,-3,27,20,173.7,15],
  [-23,19,23,21,170.8,12],[-24,41,20,20,167.1,16],[-23,62,17,18,163.3,13],
  [20,-51,20,24,167.9,11],[23,-27,24,20,165.1,11],
  [20,-7,26,18,162.8,10],[13,16,38,27,160.7,10],
  [11,39,33,15,156.4,11],[5,55,34,13,154.1,9],[3,69,28,12,151.2,9],
  [0,80,20,9,148.5,8]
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
  return bench;
}
