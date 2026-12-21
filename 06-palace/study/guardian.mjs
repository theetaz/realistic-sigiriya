import {
  Mesh,MeshStandardMaterial,BufferGeometry,Float32BufferAttribute,Vector3
} from 'three';

// A removable proposal for the lost stucco above the north stair. The jaws
// straddle the existing masonry. No speculative volume is used for footing
// or to infer the position or span of the surviving forepaws.
const {sin,cos,hypot,PI,pow,abs}=Math;
const buff=[.736,.569,.375],lime=[.911,.767,.563],cream=[.965,.893,.718];
const umber=[.368,.224,.128],shadow=[.141,.089,.058],earth=[.526,.365,.221];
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
    positions.push(1-x,y,-109.8-d);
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
        x+=1-positions[i*3];y+=positions[i*3+1];d+=-109.8-positions[i*3+2];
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

  // The head returns over the top of the original gateway on all sides.
  mass([[130.65,3.83,1.56,-.63,0],[131.3,4.41,2.52,-.65,0],
    [133.1,4.688,3.36,-1.,0],[134.71,4.49,3.39,-1.34,0],
    [136.17,4.186,3.9,-2.36,0],[136.97,3.72,3.96,-2.95,0],
    [137.8,2.96,2.92,-2.48,0],[138.23,1.54,1.63,-1.95,0],
    [138.37,.39,.61,-1.89,0]],earth,.812,52);

  // The cheek pieces tuck into the raised field between forefoot and pier.
  for(const s of [-1,1]){
    mass([[123.14,.91,.96,-1.54,s*3.96],[124.79,1.61,1.61,-.77,s*3.63],
      [126.09,1.67,1.78,-.31,s*3.48],[128,1.61,2.01,-.14,s*3.47],
      [130.81,1.72,2.28,-.04,s*3.14],[132.8,1.543,2.178,-.32,s*3.09],
      [134.74,1.02,1.816,-.66,s*3.07],[135.62,.45,1.16,-1.05,s*3.34]],buff,.844);
    // Folded ear and its shell.
    oval(4.21*s,135.73,-.528,1.14,1.239,.94,earth,-s*.44);
    oval(4.31*s,135.73,.107,.817,.902,.38,umber,-s*.44);
    bead([[3.66*s,136.02,.377,.078],[4.01*s,136.594,.336,.192],
      [4.78*s,136.644,.251,.201],[5.11*s,136.04,.337,.155],
      [4.784*s,135.239,.409,.105],[4.34*s,135.028,.454,.049]],lime,10);
    // Shingle the mane into a graduated border of fluted, curling locks.
    for(let j=0;j<7;j++){
      const a=j/6,k=.813+.217*sin(.41+j*.69);
      const h=125.242+1.483*j;
      const x=s*(4.297+.346*sin(a*PI)-a*.421);
      const d=-.115+1.032*sin(.06+a*PI*.86);
      const r=1-.12*a+.071*cos(j*2.82);
      const rows=[[x-s*.84,h+1.359,d+.03,.41],[x+s*.141,h+1.094,d,.882*r],
        [x+s*.78,h+.46,d-.344,.857*r],[x+s*1.051,h-.208,d-.677,.76*r],
        [x+s*1.209,h-.92,d-.941,.533*r],[x+s*1.235,h-1.42,d-1.057,.068]];
      bead(rows,tint(earth,k),12,1.75);
      for(const side of [-1,1]){
        bead(rows.map(([u,v,f,t])=>[u+s*t*.36*side,v+.167*side,f+1.55*t,.162*t]),
          tint(buff,k),7,.926,2);
      }
    }
  }

  // Broad brow and sloping forehead. A central pair of scrolls parts the
  // mane. Each is swept in the round so the furrows read from the side.
  mass([[133.04,2.1,1.24,1.316,0],[134.23,3.126,1.826,1.039,0],
    [135.73,3.367,1.657,.766,0],[136.59,2.71,1.486,.422,0],
    [137.416,1.823,.979,.072,0],[137.771,.657,.724,-.326,0]],buff,.853,44);
  for(const s of [-1,1]){
    for(let i=0;i<5;i++){
      const a=i/4,r=.68+.13*sin(i*3.1);
      const x=s*(.516+3.377*a),h=137.16-1.487*a*a,d=1.338-.903*a*a;
      bead([[x-.27*s,h-.734,d,.55*r],[x+.059*s,h-.167,d+.33,r],
        [x+s*.225,h+.549,d,.991*r],[x+s*.14,h+1.103,d-.955,1.019*r],
        [x-s*.19,h+1.227,d-2.161,.884*r],[x-s*.44,h+.976,d-3.501,.71*r],
        [x-s*.64,h+.369,d-4.282,.309*r]],i%2?tint(earth,1.18):tint(earth,1.124),11,1.122);
      bead([[x,h-.639,d+.48,.039],[x+s*.384,h-.012,d+.827*r+.31,.092],
        [x+s*.48,h+.634,d+.59,.136],[x+.35*s,h+1.48,d-.865,.123],
        [x,h+1.85,d-2.135,.112],[x-.16*s,h+1.469,d-3.529,.074]],buff,7);
    }

    // Lobed cheeks, carved lip at the edge of the opening and a pair
    // of ivory-coloured canines. The centre of the passage stays open.
    oval(2.954*s,131.966,1.513,1.54,1.82,1.159,lime,-s*.2);
    bead([[1.856*s,125.366,.635,.07],[2.217*s,126.2,1.384,.386],
      [2.41*s,128.17,1.93,.649],[2.893*s,129.37,2.067,.881],
      [3.373*s,130.3,1.945,.889],[3.57*s,131.259,1.87,.565]],earth,16);
    bead([[1.84*s,125.451,.581,.102],[1.999*s,126.110,1.432,.158],
      [2.137*s,128.024,2.333,.247],[2.533*s,129.32,2.863,.321],
      [2.715*s,129.993,3.385,.31],[2.474*s,130.646,3.398,.31],
      [1.71*s,130.777,3.533,.29],[.863*s,130.603,3.578,.304],
      [.007*s,130.536,3.851,.337]],umber,13);
    mass([[128.327,.037,.048,2.767,s*1.815],[128.761,.165,.173,3.061,s*1.873],
      [129.268,.294,.31,3.134,s*1.945],[129.977,.397,.418,3.022,s*1.972],
      [130.62,.42,.424,2.919,s*1.93],[130.869,.294,.32,2.838,s*1.926]],cream,.963,19,3);
    for(let i=0;i<3;i++){
      const x=.228+i*.446;
      oval(s*x,130.277+.082*i,3.086+.113*cos(i*1.07),.234,.432-.028*i,.298,cream,-s*.056,12,8,.643);
    }

    // Deep eyes under a continuous overhanging ridge. Use raised stone
    // rings beneath the lids instead of painting a flat eye onto the wall.
    const eyex=1.84*s,ey=133.645;
    oval(eyex,ey,2.566,1.063,.749,.417,earth,s*.21);
    oval(eyex,ey,2.749,.834,.568,.337,umber,s*.21);
    oval(eyex,ey,2.811,.711,.403,.396,lime,s*.204);
    oval(eyex,ey,3.111,.317,.312,.194,earth,s*.209,22,10);
    oval(eyex,ey+.023,3.23,.181,.177,.125,shadow,s*.215,16,10);
    for(const dir of [-1,1]){
      const arc=[];
      for(let i=0;i<=10;i++){
        const a=i/10,u=2*a-1,bulge=sin(a*PI);
        arc.push([eyex+s*u*.919,ey+.21*u+dir*bulge*.471,2.823+bulge*.25-.107*u,.074+bulge*.047]);
      }
      bead(arc,dir===-1?buff:lime,9,1,1);
    }
    const brow=[[.343*s,134.37,2.838,.209],[.862*s,134.291,3.04,.288],
      [1.758*s,134.463,2.971,.353],[2.664*s,134.749,2.443,.374],
      [3.251*s,134.62,1.974,.31],[3.432*s,134.186,1.91,.191],
      [3.141*s,134.102,2.162,.095]];
    bead(brow,lime,14,1.23);
    bead(brow.slice(0,6).map(([x,y,d,r])=>[x,y+r*.76,d+r*.632,r*.327]),buff,9);
    bead([[.339*s,134.724,2.811,.082],[1.031*s,134.847,2.8,.166],
      [1.624*s,135.219,2.644,.137],[1.457*s,135.617,2.613,.133],
      [.917*s,135.659,2.488,.123],[.901*s,135.337,2.59,.094],[1.066*s,135.289,2.662,.046]],lime);
    for(let i=0;i<3;i++){
      const a=i*.623;
      bead([[2.682*s,133.01-a,2.479,.064],[3.18*s,133.042-a,2.649,.16],
        [3.707*s,133.493-a,2.333,.133],[3.822*s,133.93-a,2.28,.051]],buff);
    }
  }

  mass([[131.585,1.017,1.919,1.755,0],[132.29,1.252,1.808,1.969,0],
    [133.332,.813,1.287,2.127,0],[134.49,.602,.812,2.37,0],
    [135.261,.33,.447,2.231,0]],lime,.853,31);
  for(const s of [-1,1]){
    oval(s*1.271,131.424,2.772,1.472,.941,1.346,lime,.11*s,34,17,.813);
    bead([[.029*s,130.899,3.911,.068],[.76*s,130.597,3.694,.111],
      [1.71*s,130.633,3.496,.153],[2.43*s,130.856,3.364,.177],
      [2.615*s,131.21,3.307,.141],[2.347*s,131.519,3.701,.11],
      [2.066*s,131.32,3.967,.067]],buff,10);
    for(let j=0;j<2;j++)for(let i=0;i<4;i++){
      const x=.651+.359*i+.082*j;
      const y=131.106+j*.31+.045*i;
      const depth=2.772+1.346*Math.sqrt(Math.max(.01,1-((x-1.271)/1.472)**2-((y-131.424-.11*(x-1.271))/.94)**2));
      oval(s*x,y,depth+.059,.063,.071,.056,earth,0,9,6);
    }
  }
  mass([[131.537,.107,.196,3.999,0],[131.868,.631,.407,4.0,0],
    [132.379,1.043,.73,3.617,0],[132.726,.829,.671,3.461,0],
    [132.829,.213,.419,3.304,0]],earth,.838,32);
  for(const s of [-1,1]){
    oval(.763*s,132.395,3.803,.473,.389,.321,buff,-.37*s);
    oval(.757*s,132.307,4.076,.313,.162,.142,shadow,-.452*s,16,10);
    bead([[.228*s,131.757,4.332,.033],[.402*s,132.086,4.394,.093],
      [.623*s,132.392,4.242,.119],[.889*s,132.513,4.127,.093],
      [1.064*s,132.406,4.012,.052]],buff,9,.846);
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
          vec3 pin=texture2D(pores,uv2*4.227).rgb-.5;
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
