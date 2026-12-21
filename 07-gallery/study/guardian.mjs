import {
  Mesh,MeshStandardMaterial,BufferGeometry,Float32BufferAttribute,Vector3
} from 'three';

// A removable proposal for the lost stucco above the north stair. The jaws
// straddle the existing masonry. No speculative volume is used for footing
// or to infer the position or span of the surviving forepaws.
const {sin,cos,hypot,PI,pow,abs}=Math;
const buff=[.736,.569,.393],lime=[.938,.823,.668],cream=[.965,.893,.718];
const umber=[.282,.165,.084],earth=[.452,.314,.202];
const tint=(c,k)=>c.map(x=>Math.min(x*k,1));
const signed=(a,t)=>Math.sign(a)*pow(abs(a),t);

function curve(knots,steps){
  const samples=[];
  for(let i=0;i<knots.length-1;i++){
    const a=knots[Math.max(0,i-1)],b=knots[i],c=knots[i+1],d=knots[Math.min(knots.length-1,i+2)];
    for(let j=0;j<steps;j++){
      const t=j/steps;
      samples.push(b.map((v,k)=>v+.5*t*(c[k]-a[k]+
        t*(2*a[k]-5*v+4*c[k]-d[k]+t*(3*(v-c[k])+d[k]-a[k])))));
    }
  }
  samples.push(knots.at(-1));return samples;
}

// Local axes run across the relief, upwards and out towards the north.
export function guardian(maps={}){
  const positions=[],indices=[],uv=[],colours=[];
  const point=([x,y,d],tone,t)=>{
    const i=positions.length/3;
    positions.push(1-x,y,-111.3-d);
    uv.push((x+d*.62)/3.3,(-y+d*.39)/3.3);
    const k=t*(.958+.067*sin(2.36*x-.84*y+.32*d)*sin(y*4.14+d*1.126));
    colours.push(tone[0]*k,tone[1]*k,tone[2]*k);
    return i;
  };
  // Join successive closed sections with shared normals. Keep the two
  // cut ends flat. Rings never collapse into zero-area faces at their poles.
  function join(rings,profile,n,tone){
    const first=positions.length/3;
    for(let j=0;j<rings.length;j++){
      const row=rings[j],base=positions.length/3;
      for(let i=0;i<n;i++){
        const [p,t]=profile(row,i*2*PI/n,j);
        point(p,tone,t);
        if(!j)continue;
        const a=base+i,b=base+(i+1)%n;
        indices.push(a-n,b-n,b,b,a,a-n);
      }
    }
    for(const k of [first,positions.length/3-n]){
      let x=0,y=0,d=0;
      for(let i=k;i<k+n;i++){
        x+=1-positions[i*3];y+=positions[i*3+1];d+=-111.3-positions[i*3+2];
      }
      const center=point([x/n,y/n,d/n],tone,.87);
      for(let i=0;i<n;i++){
        const a=k+i,b=k+(i+1)%n;
        if(k===first)indices.push(center,b,a);else indices.push(center,a,b);
      }
    }
  }
  // Loft horizontal courses of the sculpture from the base to the crest.
  // Each section is [height, half span, depth radius, centre depth, drift].
  function mass(rows,col,exponent=.84,n=30,steps=3){
    join(curve(rows,steps),([y,w,r,d,dx],a)=>{
      const s=signed(sin(a),exponent),c=signed(cos(a),exponent);
      return [[dx+w*s,y,d+r*c],.883+.117*c];
    },n,col);
  }
  function oval(u,v,d,w,h,r,col,rot=0,n=22,m=11,exponent=1){
    const rows=Array.from({length:m+1},(_,i)=>(i/m-.5)*3.042);
    join(rows,(latitude,a)=>{
      const size=signed(cos(latitude),exponent);
      const x=w*size*signed(sin(a),exponent),y=h*signed(sin(latitude),exponent);
      return [[u+x*cos(rot)-y*sin(rot),v+y*cos(rot)+x*sin(rot),
        d+r*size*signed(cos(a),exponent)],.91+.09*cos(a)];
    },n,col);
  }
  // A rounded stroke follows a 3D centreline. A second radius allows the
  // raised rims, brows and carved locks of the mane to flatten into plaster.
  function bead(points,col,n=9,depth=1,steps=3){
    const rows=curve(points,steps);
    const t=new Vector3(),u=new Vector3(),v=new Vector3(),w=new Vector3();
    join(rows,([x,y,d,r],a,j)=>{
      if(a===0){
        t.fromArray(rows[Math.min(j+1,rows.length-1)]).sub(w.fromArray(rows[Math.max(j-1,0)])).normalize();
        u.set(-t.y,t.x,0).normalize();v.crossVectors(t,u);
      }
      const l=r*cos(a),k=r*depth*sin(a);
      return [[x+l*u.x+k*v.x,y+l*u.y+k*v.y,d+l*u.z+k*v.z],.941+.059*sin(a)];
    },n,col);
  }

  // A low, broad breast presses out of the brickwork. The belly of the
  // vault steps back with the climb. Its lowest part is over the landing
  // between the paws, away from the rising interior flight.
  mass([[126.288,2.4,.616,2.062,0],[126.774,2.712,1.539,1.719,0],
    [127.861,3.546,2.615,.926,0],[129.004,4.104,3.549,.188,0],
    [130.62,4.337,4.494,-.936,0],[131.629,4.169,4.212,-1.333,0],
    [132.969,3.61,3.031,-1.189,0],[133.758,2.372,2.331,-1.31,0],
    [134.106,.812,1.362,-1.041,0]],buff,.878,48);
  // Cover behind the throat. Intersect the cheek pieces but keep the
  // walkable switchback clear above and beyond the back of the vault.
  mass([[128.812,1.38,.95,-2.678,0],[129.271,2.224,2.42,-3.628,0],
    [130.785,3.01,3.601,-4.219,0],[131.461,2.811,3.614,-4.527,0],
    [132.353,2.031,2.562,-3.961,0],[132.697,1.644,2.437,-2.84,0]],tint(earth,.71),.61,36);
  const relief=[.865,.745,.571],ochre=[.59,.441,.294];
  for(const s of [-1,1]){
    const stroke=(knots,hue,rings=11,depth=1,steps=3)=>
      bead(knots.map(([x,y,d,r])=>[x*s,y,d,r]),hue,rings,depth,steps);
    // Fold the shoulders into the slope. The last row of locks falls over
    // the wrist. The spacing leaves unbroken areas of polished plaster.
    mass([[122.067,.686,1.477,-1.572,3.747*s],[123.091,1.482,2.635,-1.477,3.647*s],
      [123.652,1.793,3.12,-1.887,3.723*s],[124.771,2.186,3.367,-2.134,3.772*s],
      [126.321,2.549,3.923,-2.551,3.93*s],[127.553,2.764,3.944,-2.69,4.119*s],
      [128.522,2.542,3.76,-2.574,4.062*s],[129.423,2.08,3.41,-2.541,4.019*s],
      [130.227,1.443,2.347,-2.488,4.231*s],[130.488,.631,1.431,-2.112,4.569*s]],relief,.823,36);
    mass([[122.739,.551,.419,.298,3.377*s],[123.544,1.22,1.217,.249,3.147*s],
      [125.171,1.508,1.694,.426,2.909*s],[126.443,1.553,1.981,.472,2.831*s],
      [127.014,1.431,2.121,.481,2.764*s],[128.137,1.234,1.834,.337,2.955*s],
      [129.518,.872,1.713,.508,3.211*s]],lime,.918,32);
    // The exposed upper foreleg joins the toe block with the breast.
    mass([[121.289,.539,.422,.611,3.662*s],[122.161,1.026,.976,.871,3.501*s],
      [122.923,1.217,1.254,.754,3.509*s],[123.697,1.314,1.551,.592,3.39*s],[124.692,1.33,1.917,.431,3.542*s],
      [125.814,1.428,1.825,-.009,3.611*s],[126.472,1.294,1.254,.127,3.62*s]],
      relief,.911,28);
    // A fan of fluted stone locks sweeps from the face to the flanks.
    for(let i=0;i<8;i++){
      const t=i/7,phi=t*1.93-.348;
      const x=3.184+1.406*sin(phi+.611),y=124.113+t*7.92;
      const d=1.186-.41*t+.263*sin(t*PI);
      const h=1.314-.893*t,r=.841+.093*cos(i*2.347);
      const knots=[[x-.819,y+h*.952,d,.452],[x-.157,y+h*.867,d-.176,.711*r],
        [x+.627,y+h*.379,d-.611,.762*r],[x+1.171,y-h*.552,d-1.397,.634*r],
        [x+1.249,y-h*1.021,d-2.057,.287*r],[x+.979,y-h*1.229,d-2.618,.034]];
      stroke(knots,tint(ochre,.93+.193*sin(.412+i*.92)),14,1.424);
      stroke(knots.map(([u,v,f,q])=>[u+q*.196,v-q*.119,f+1.32*q,q*.133]),buff,7,.951,2);
    }
    for(let i=0;i<5;i++){
      const t=i/4,r=.92+.07*cos(i*1.78),x=2.92+t*.936,y=124.12+5.413*t;
      stroke([[x-.311,y+1.161,1.272,.481*r],[x+.391,y+.597,1.603,.639*r],
        [x+.808,y-.267,1.347,.498*r],[x+.684,y-.831,1.04,.218*r],
        [x+.377,y-1.144,.93,.042*r]],tint(ochre,1.13+.123*sin(i*.88)),12,1.4);
      stroke([[x-.351,y+1.082,1.963,.069],[x+.291,y+.502,2.448,.105],
        [x+.597,y-.332,2.071,.074],[x+.439,y-.862,1.461,.027]],lime,7);
    }

    // Broad ear shells behind the temples, turned out towards the court.
    oval(3.802*s,131.773,.07,1.195,1.346,1.126,buff,-s*.574,28,12);
    oval(4.061*s,131.938,.862,.721,.863,.59,ochre,-s*.437);
    stroke([[3.069,131.82,1.38,.227],[3.55,132.699,1.241,.245],
      [4.227,132.826,1.12,.249],[4.769,132.431,1.02,.261],
      [4.571,131.62,1.117,.179],[3.831,131.216,1.383,.119],
      [3.694,131.723,1.637,.044]],lime,13);
    // Crown and temples. Varying the depths lets the furrows hold shade.
    for(let i=0;i<5;i++){
      const a=i/4,x=.437+3.056*a,y=133.361-1.589*a*a,d=1.417-.805*a*a;
      const r=.618+.054*sin(i*1.465);
      stroke([[x-.176,y-.386,d,.494*r],[x+.062,y+.133,d+.387,.887*r],
        [x+.188,y+.789,d-.19,1.09*r],[x+.135,y+1.056,d-1.636,1.12*r],
        [x-.107,y+.808,d-3.102,r],[x-.243,y+.212,d-4.431,.369*r]],
        tint(ochre,.948+.074*cos(1.913*i)),12,1.117);
      stroke([[x-.074,y-.265,d+.336,.049],[x+.104,y+.18,d+.902,.084],
        [x+.18,y+1.067,d+.127,.106],[x+.128,y+1.653,d-1.489,.117],
        [x-.054,y+1.216,d-3.546,.066]],buff,8);
    }

    // Lips turn down on each flank of the opening. The upper teeth are
    // short points of relief, all within the width of the projecting muzzle.
    oval(2.712*s,128.349,2.149,1.347,1.64,1.304,lime,-s*.253,29,15);
    stroke([[1.83,123.424,1.129,.043],[1.887,124.29,1.784,.418],
      [1.764,125.257,2.469,.589],[2.107,126.599,2.644,.741],
      [2.549,127.112,2.918,.74],[2.912,128.234,2.422,.397]],ochre,18,1.23);
    const lip=[[1.788,123.92,1.444,.05],[1.631,124.631,2.309,.145],
      [1.506,125.617,2.972,.212],[1.822,126.41,3.276,.219],
      [2.124,126.71,3.736,.288],[1.774,126.89,4.211,.271],
      [1.39,126.937,4.412,.275],[.712,126.991,4.49,.258],[.003,127.086,4.537,.201]];
    stroke(lip,earth,14,1.36);
    stroke(lip.slice(1).map(([x,y,d,r])=>[x-.061,y-.098,d+1.049*r,.384*r]),buff,8);
    mass([[125.233,.043,.049,3.344,1.212*s],[125.502,.144,.158,3.47,1.254*s],
      [126.021,.239,.23,3.642,1.31*s],[126.487,.307,.297,3.746,1.343*s],
      [126.983,.31,.361,3.819,1.367*s],[127.324,.257,.311,3.78,1.384*s]],cream,.901,18);
    for(let i=0;i<3;i++){
      const x=.169+i*.327;
      oval(s*x,126.789-.024*i,4.024+.088*cos(i*.738),.17,.302-.009*i,.241,
        cream,-s*.089,12,8,.694);
    }

    // Stone lids and the raised iris share one pale surface. The narrow
    // recess of the socket supplies the outline in changing sunlight.
    const eyex=1.742*s,ey=130.761;
    oval(eyex,ey,2.793,1.153,.793,.729,ochre,s*.216);
    oval(eyex,ey,3.187,.886,.617,.501,tint(earth,.764),s*.217);
    oval(eyex,ey,3.303,.664,.469,.482,relief,s*.161);
    oval(eyex,ey,3.664,.295,.291,.181,ochre,s*.16,20,10);
    oval(eyex,ey,3.774,.151,.142,.091,umber,0,17,8);
    for(const dir of [-1,1]){
      const arc=[];
      for(let i=0;i<=10;i++){
        const a=i/10,u=2*a-1,bulge=sin(a*PI);
        arc.push([eyex+s*u*.871,ey+.193*u+dir*bulge*.451,3.19+bulge*.371-.139*u,.117+bulge*.047]);
      }
      bead(arc,dir===-1?buff:lime,12,1.127,1);
    }
    const brow=[[.25,131.142,3.02,.216],[.882,131.316,3.17,.302],
      [1.507,131.643,3.043,.362],[2.114,131.956,2.757,.36],
      [2.83,132.041,2.147,.383],[3.32,131.723,1.852,.301],
      [3.177,131.309,2.166,.152],[2.929,131.397,2.321,.052]];
    for(const knot of brow)knot[2]+=.51-.076*knot[0];
    stroke(brow,lime,14,1.299);
    stroke(brow.slice(0,6).map(([x,y,d,r])=>[x,y+r*.861,d+r*.587,r*.306]),buff,9);
    // Scroll cut at the ear and engraved under-eye fold.
    stroke([[.19,131.727,2.677,.093],[.446,132.077,2.74,.178],
      [1.036,132.376,2.514,.173],[1.417,132.7,2.216,.164],
      [1.188,132.956,2.151,.14],[.841,132.89,2.314,.087],[.904,132.606,2.398,.041]],lime);
    for(let i=0;i<2;i++){
      const y=129.965-i*.44;
      stroke([[1.802,y+.092,3.331,.066],[2.367,y+.094,3.261,.151],
        [2.949,y+.317,2.973,.192],[3.258,y+.91,2.173,.157],
        [3.074,y+1.052,2.069,.051]],buff);
    }
  }
  // Faceted snout, nose and nostril rolls are modelled in the round.
  mass([[128.333,.932,1.418,2.514,0],[129.094,1.083,1.546,2.677,0],
    [130.029,.816,1.161,2.713,0],[131.132,.537,.828,2.618,0],
    [132.067,.309,.526,2.363,0]],lime,.863,31);
  for(const s of [-1,1]){
    oval(s*1.193,128.038,3.602,1.415,1.136,1.213,lime,.133*s,36,19,.839);
    bead([[.029*s,127.581,4.497,.069],[.782*s,127.183,4.403,.132],
      [1.71*s,127.234,4.467,.151],[2.316*s,127.541,4.312,.182],
      [2.49*s,127.993,4.121,.136],[2.258*s,128.28,4.402,.114],
      [2.017*s,128.071,4.587,.068]],buff,11);
    for(let j=0;j<2;j++)for(let i=0;i<3;i++){
      const x=.769+.38*i+.11*j,y=127.612+.343*j+.067*i;
      const d=3.609+1.215*Math.sqrt(1-((x-1.193)/1.415)**2-((y-128.038-.133*(x-1.193))/1.136)**2);
      oval(s*x,y,d+.011,.047,.052,.054,ochre,0,9,5);
    }
  }
  mass([[128.218,.108,.182,4.498,0],[128.647,.597,.419,4.518,0],
    [129.145,1.031,.714,4.024,0],[129.47,.932,.671,3.894,0],
    [129.657,.37,.467,3.794,0]],ochre,.839,32);
  for(const s of [-1,1]){
    oval(.741*s,129.093,4.236,.539,.436,.416,buff,-.32*s);
    oval(.721*s,129.088,4.549,.317,.153,.143,umber,-.463*s,17,10);
    bead([[.219*s,128.577,4.84,.041],[.374*s,128.949,4.908,.11],
      [.623*s,129.251,4.742,.135],[.889*s,129.331,4.633,.13],
      [1.095*s,129.177,4.461,.064]],lime,10,.89);
  }
  const geo=new BufferGeometry();
  geo.setAttribute('position',new Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new Float32BufferAttribute(colours,3));
  geo.setAttribute('uv',new Float32BufferAttribute(uv,2));
  geo.setIndex(indices);geo.computeVertexNormals();geo.computeBoundingSphere();
  const mat=new MeshStandardMaterial({name:'Ochre lime finish',map:maps.plaster??null,
    vertexColors:true,normalMap:maps.plasterNormal??null,roughness:.846});
  mat.normalScale.setScalar(.69);
  if(maps.detail){
    // Fine mineral patches follow the relief across independently lofted
    // parts. Leaching is directional on exposed, near-vertical plaster.
    mat.customProgramCacheKey=()=> 'north-stucco-1';
    mat.onBeforeCompile=shader=>{
      shader.uniforms.pores={value:maps.detail};
      shader.uniforms.chalk={value:maps.carved};
      shader.fragmentShader=shader.fragmentShader
        .replace('#include <common>','#include <common>\nuniform sampler2D pores,chalk;')
        .replace('#include <color_fragment>',`#include <color_fragment>
          vec3 q=cameraPosition-vViewPosition*mat3(viewMatrix);
          vec2 uv1=q.xy+q.z*vec2(.558,-.763);
          vec2 uv2=q.zy+q.x*vec2(.133,-.071);
          float ground=texture2D(chalk,uv1*.267).g;
          float cloud=texture2D(pores,uv2*.137).b-.5;
          float split=texture2D(pores,uv1*.82).b-.5;
          vec3 pin=texture2D(pores,uv2*4.227,.73).rgb-.5;
          float streak=texture2D(pores,vec2(q.x+.335*q.z,q.y)*vec2(.951,.081)+.532*cloud).b-.5;
          float wet=streak+cloud*.618+.355*split+.156*pin.b;
          float pitted=smoothstep(.176,.272,wet);
          float variation=clamp(.646+.748*ground+.78*cloud+1.137*split+.957*pin.b,.37,1.42);
          diffuseColor.rgb*=variation*mix(vec3(1.),vec3(.317,.313,.279),pitted);
          diffuseColor.rgb+=vec3(.151,.123,.082)*smoothstep(.231,.333,-wet+pin.b*.43)*vColor.r;`)
        .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
          normal=normalize(normal+mat3(viewMatrix)*vec3(pin.x*.49,pin.y*.424,pin.b*.531));`);
    };
  }
  const piece=new Mesh(geo,mat);
  piece.castShadow=piece.receiveShadow=true;
  piece.name='Lion Gate · conjectural stucco';
  piece.userData={surface:'plaster',interpretation:'Lost upper form. Artist’s proposal for the lion mouth above the north stair.'};
  return piece;
}
