import {
  InstancedBufferGeometry,Float32BufferAttribute,InstancedBufferAttribute,DynamicDrawUsage
} from 'three';

// A small Sri Lankan filamented barb. Its nose is at +x. The narrowing
// caudal peduncle meets a forked tail. The flank spot sits ahead of it.
// All lengths in this mesh are fractions of the fish's total length.
export function barb(capacity){
  const pos=[],tag=[],index=[];
  function point(x,y,z,kind=0){
    tag.push(kind);
    pos.push(x,y,z);
    return tag.length-1;
  }
  const quad=(a,b,c,d)=>index.push(a,b,d,b,c,d);
  const section=[
    [-.304,.014,.038,.007],[-.256,.012,.042,.014],
    [-.166,.008,.057,.031],[-.085,.006,.094,.051],
    [.006,.003,.121,.066],[.105,.001,.137,.071],
    [.191,-.003,.131,.069],[.28,-.011,.108,.061],
    [.352,-.017,.079,.048],[.414,-.027,.041,.027],[.447,-.031,.014,.014]
  ];
  const n=14;
  for(let i=0;i<section.length;i++){
    const [x,y,r,w]=section[i];
    for(let j=0;j<n;j++){
      const a=j*2*Math.PI/n;
      const p=point(x,y+r*Math.cos(a),w*Math.sin(a));
      const q=i*n+(j+1)%n;
      if(i)quad(p-n,q-n,q,p);
    }
  }
  for(const end of [0,(section.length-1)*n]){
    for(let j=1;j<n-1;j++){
      if(end)index.push(end,end+j,end+j+1);else index.push(end,end+j+1,end+j);
    }
  }
  for(const side of [-1,1]){
    // Rounded eyes with a thin metallic iris and a smaller black pupil.
    const cx=.355,cy=-.008;
    for(const [r,w,kind] of [[.031,.045,1],[.021,.055,2],[.0057,.062,3]]){
      const x=cx+(kind===3?.008:0),y=cy+(kind===3?.008:0);
      const c=point(x,y,side*(w+.006),kind);
      for(let j=0;j<10;j++){
        const a=j*Math.PI/5;
        point(x+r*Math.cos(a),y+r*Math.sin(a),side*w,kind);
        index.push(c,c+1+j,c+1+(j+1)%10);
      }
    }
    // Pectoral and pelvic fins.
    for(const [x,y,z,span] of [[.213,-.032,.059,.127],[.031,-.084,.03,.096]]){
      const c=point(x,y,z*side,4);
      point(x-.032,y-.027,z*side,4);
      point(x-span,y-.051,(z+.062)*side,4);
      point(x-.83*span,y-.065,(z+.03)*side,4);
      quad(c,c+1,c+3,c+2);
    }
  }
  function fin(coords){
    const c=tag.length;
    for(const [x,y,z=0] of coords)point(x,y,z,4);
    for(let j=2;j<coords.length;j++)index.push(c,c+j-1,c+j);
  }
  fin([[.133,.104],[.025,.178],[-.114,.206],[-.073,.143],[-.056,.087]]);
  fin([[-.046,-.093],[-.213,-.126],[-.162,-.041]]);
  for(const s of [-1,1]){
    fin([[-.28,.012],[-.265,.012+s*.035],[-.414,.012+s*.094],
      [-.554,.012+s*.142],[-.489,.012+s*.081],[-.403,.012]]);
  }
  // The same instance also casts a soft shadow in the transmitted image.
  const a=point(-.71,0,-.209,5);
  point(.67,0,-.209,5);point(.67,0,.209,5);point(-.71,0,.209,5);
  quad(a,a+1,a+2,a+3);
  const g=new InstancedBufferGeometry();
  g.setAttribute('position',new Float32BufferAttribute(pos,3));
  g.setAttribute('kind',new Float32BufferAttribute(tag,1));
  g.setIndex(index);g.computeVertexNormals();
  for(const name of ['centre','swimState','tint']){
    g.setAttribute(name,new InstancedBufferAttribute(new Float32Array(4*capacity),4)
      .setUsage(DynamicDrawUsage));
  }
  g.instanceCount=0;
  return g;
}
