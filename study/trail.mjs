// The same winding path is drawn on the map and used by the optional
// bearing indicator. Nothing here changes the player or camera.
export function summitWalk({path,gallery,foreStair,ascent}){
  return [[-669,1.27,0],[-627.5,1.3,0],[-622.24,3.56,0],[-613.76,3.56,0],
    [-608.75,1.29,0],...path,...gallery,
    [-13.37,120.15,-105],[-13.17,120.15,-116.78],[-7,120.15,-119.596],
    [1,120.15,-119.596],...foreStair.slice(0,-1),...ascent];
}

const {hypot,min,max,atan2}=Math;
export function directions(points){
  let total=0;
  const lines=points.slice(1).map(([x,y,z],i)=>{
    const [u,v,w]=points[i],a=x-u,b=y-v,c=z-w;
    const length=hypot(a,b,c),ground=hypot(a,c);
    const offset=total;total+=length;
    return {u,v,w,a,b,c,length,ground,offset};
  });
  // Distance along a stair and bearing towards its next turn are distinct.
  // Elevation separates the stacked flights. Project onto the ground for
  // steering, so a jump or individual stair riser cannot spin the arrow.
  return function bearing({x,y,z},reverse=false){
    let best=Infinity,at=-1,t=0;
    for(const [i,s]of lines.entries()){
      const fraction=min(1,max(0,((x-s.u)*s.a+(z-s.w)*s.c)/(s.ground*s.ground)));
      const d=(x-s.u-fraction*s.a)**2+(z-s.w-fraction*s.c)**2+1.52*(y-s.v-fraction*s.b)**2;
      if(d<best){best=d;at=i;t=fraction}
    }
    const l=lines[at],step=reverse?-1:1;
    const px=l.u+l.a*t,pz=l.w+l.c*t;
    const across=hypot(px-x,pz-z);
    const position=l.offset+t*l.length;
    const left=reverse?position:total-position;
    if(across>3.6||best>18)return {label:'Path',yaw:atan2(pz-z,px-x),metres:Math.sqrt(best)};
    const near=left<1.38&&across<2.2;
    const label=reverse?'West gate':'Summit';
    let look=at,lead=reverse?t:1-t;
    // Keep the arrow centred on a tight landing until the player is
    // actually close enough to turn. A long preview would cut the corner.
    while(lead*lines[look].ground<.47&&lines[look+step]){
      look+=step;lead=1;
    }
    const line=lines[look],reach=min(lead*line.ground,line.ground>20?5.4:2.9);
    const start=look===at?t:reverse?1:0;
    const ahead=start+step*reach/line.ground;
    const yaw=atan2(line.w+line.c*ahead-z,line.u+line.a*ahead-x);
    const arrival=near?(reverse?'Western gate reached':'Summit reached'):'';
    return {label,yaw,metres:left+across,arrived:near,arrival};
  };
}
