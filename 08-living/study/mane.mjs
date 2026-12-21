// The lost upper figure is an interpretation. Its back is visible from
// both switchbacks. Local x is across the face and +q follows the visitor
// up the stair, away from the northern court. The modelling coordinates
// used by the face have the opposite depth sign.
import {Vector3} from 'three';
const {sin,cos,PI,abs,pow,min,max}=Math;
const buff=[.736,.569,.393],lime=[.938,.823,.668],russet=[.422,.262,.148];
const sand=[.684,.503,.324],oat=[.814,.671,.473];
const tint=(c,k)=>c.map(x=>min(x*k,1));
const V=(x,y,q)=>new Vector3(x,y,-q);
const mix=(a,b,t)=>a+(b-a)*t;
const signPow=(x,k)=>Math.sign(x)*pow(abs(x),k);

// The cheek walls carry an ascending vault. Its inner curve clears
// the last seven risers. The springing sits on the existing brick cores.
// Each profile runs from the soffit, across the reveal and back on top.
export function vault(join,mass){
  function arch(profile,col,n=32,legs=true,from=-PI/2,to=PI/2){
    const path=Array.from({length:n+1},(_,i)=>{
      const a=mix(from,to,i/n);return [sin(a),cos(a),0];
    });
    if(legs){
      path.unshift([-1,0,1],[-1,0,.056]);path.push([1,0,.056],[1,0,1]);
    }
    join(path,([s,c,down],a)=>{
      const [q,w,y,r,k]=profile[Math.round(a*profile.length/(2*PI))];
      return [[s*w,y+c*r-down*max(.17,y-128.342),-q],k];
    },profile.length,col);
  }
  arch([
    [1.32,1.05,127.59,.48,.54],[3.74,1.024,128.81,.526,.58],
    [5.31,1.017,129.062,.61,.69],[7.348,1.01,129.642,.66,.72],
    [7.529,1.015,129.674,.66,.769],[7.57,1.052,129.674,.705,.89],
    [7.58,1.978,129.674,1.706,.96],[7.465,2.079,129.636,1.764,1.04],
    [6.61,2.402,129.414,2.206,1.02],[4.046,2.488,129.06,2.275,.95],
    [1.46,2.132,127.756,2.327,.875],[1.24,2.109,127.558,1.001,.83]
  ],sand);
  // A deeply recessed lip and two plaster rolls. Make the arrises a
  // little round so that the bands catch sidelight on the descent.
  const roll=(r,q,t,w,col)=>{
    const rows=[];
    for(let i=0;i<12;i++){
      const a=i*PI/6,d=r+t*sin(a);
      rows.push([q+w*cos(a),1.01+d,129.674,.66+d,.92+.08*cos(a)]);
    }
    arch(rows,col);
  };
  roll(.145,7.573,.133,.156,buff);
  roll(.304,7.61,.057,.091,lime);
  roll(.759,7.563,.082,.132,russet);
  roll(.899,7.568,.116,.147,oat);
  const blocks=15;
  for(let i=0;i<blocks;i++){
    const a=PI*(i/blocks-.5),b=a+PI/blocks;
    const q=7.657+.016*sin(3.256*i);
    const edge=(t,d,k)=>[t,1.01+d,129.674,.66+d,k];
    arch([edge(7.5,.345,.57),edge(q-.049,.345,.71),edge(q,.391,.986),
      edge(q,.641,1),edge(q-.035,.694,1.026),edge(7.5,.717,.797)],
      tint(sand,.895+.086*sin(i*1.871)),3,false,a+.005,b-.005);
  }
  for(const s of [-1,1]){
    const x=1.579*s;
    const pier=(profile,col)=>mass(profile.map(([y,w,r])=>[y,w,r,-7.14,x]),col,.253,28,1);
    pier([[128.29,.667,.683],[128.54,.668,.691],[128.618,.594,.596],
      [128.712,.557,.555],[129.337,.546,.547],[129.41,.626,.674],
      [129.537,.695,.736],[129.654,.67,.702],[129.718,.524,.445]],buff);
    pier([[128.517,.654,.678],[128.575,.701,.709],[128.62,.695,.703],
      [128.684,.557,.563]],oat);
    pier([[129.317,.562,.582],[129.369,.612,.641],
      [129.409,.61,.645],[129.431,.569,.619]],russet);
    pier([[129.494,.682,.713],[129.533,.719,.765],[129.627,.711,.746],
      [129.685,.641,.702]],lime);
  }
}

// Cross sections run round a broad fluted ridge. Use an outward direction
// for each knot, so the ridge can turn from crown to nape to cheek without
// a discontinuity in the local frame.
export function mantle(join,mass,curve){
  const flute=[
    [1,0,.68],[.96,.28,.8],[.87,.522,.921],[.73,.722,.996],
    [.531,.869,1.02],[.322,.969,1.029],[.067,1.012,1.027],
    [-.136,.986,1.033],[-.271,.918,.984],[-.346,.824,.814],
    [-.411,.802,.795],[-.476,.901,1.086],[-.548,.897,1.123],
    [-.689,.801,1.064],[-.821,.632,.998],[-.924,.43,.915],[-1,0,.681],
    [-.59,-.744,.639],[0,-.96,.625],[.59,-.744,.639]
  ];
  function lock(s,knots,col,steps=3,crown=false){
    const rows=steps===1?knots:curve(knots,steps);
    const dir=new Vector3(),u=new Vector3(),v=new Vector3();
    const centre=row=>V(s*row[0],row[1],row[2]);
    join(rows,(row,a,i)=>{
      const [,,,w,h,nx,ny,nq]=row;
      if(a===0){
        dir.subVectors(centre(rows[min(rows.length-1,i+1)]),centre(rows[max(0,i-1)])).normalize();
        v.set(nx*s,ny,-nq);u.crossVectors(v,dir).normalize();v.crossVectors(dir,u);
      }
      const [l,k,t]=flute[Math.round(a*flute.length/(2*PI))];
      // Let the smaller channel dissolve near each tip. Vary its position
      // along the curve instead of cutting a row of parallel grooves.
      const k0=i/(rows.length-1),phase=sin(k0*PI)*(crown?min(1,max(0,(i-9)/9)):1),hollow=max(0,k)*phase;
      const shift=(.26*sin(k0*PI*1.6)-.067)*hollow*(1.-l*l);
      const volume=mix(Math.sign(k)*Math.sqrt(max(0,1-l*l)),k,phase);
      const p=centre(row).addScaledVector(u,(l+shift)*w).addScaledVector(v,volume*h);
      return [p.toArray(),mix(.941+.059*k,t,phase)*(.976+.031*sin(.793*i+3.1*l))];
    },flute.length,col);
  }
  // The neck is continuous with the upper curve of the vaulted passage.
  mass([[128.828,1.681,1.126,-2.671,0],[129.487,2.736,2.148,-3.381,0],
    [130.62,3.664,2.987,-4.094,0],[131.353,3.846,3.141,-4.026,0],
    [132.116,3.673,2.962,-3.44,0],[132.951,3.212,2.487,-2.813,0],
    [133.668,2.211,1.967,-2.083,0],[134.128,.858,1.317,-1.465,0]],tint(sand,.84),.842,48);

  for(const s of [-1,1]){
    // The lower nape fans out from under the crest, then turns back in.
    // The low points alternate so the courses overlap like carved tufts.
    for(let i=0;i<5;i++){
      const t=i/4,x=.437+3.056*t,y=133.361-1.589*t*t;
      const q=.805*t*t,span=.677+.084*cos(1.493*i);
      const dip=2.16*t*t,tip=[-.041,.338,-.217,.25,-.403][i];
      lock(s,[
        [x-.04,y+.568,2.073+q,.387,.255,.53*t,1,.114],
        [x-.081,y+.678,2.946+q,.51,.366,.66*t,1,.26],
        [x+.062,y+.584,3.966+q*.635,.594,.447,.744*t,1,.519],
        [.554+3.791*t,133.416-dip,5.096+q*.149,span,.53,.707*t,1,.77],
        [.792+4.201*t,132.583-dip,6.214-.706*t*t,span*1.043,.537,.763*t,.775,1],
        [1.01+4.348*t,131.931-dip+tip*.61,6.929-1.079*t*t,span*.916,.499,.74*t,.391,1],
        [.932+4.215*t,131.257-dip+tip,7.194-1.143*t*t,span*.621,.35,.67*t,.2,1],
        [.621+4.054*t,130.949-dip+tip,7.38-1.091*t*t,span*.343,.212,.583*t,.11,1],
        [.313+3.944*t,130.939-dip+tip,7.25-.982*t*t,.041,.046,.53*t,.21,1]
      ],tint(sand,.91+.102*cos(i*1.271)),3);
    }
    // A second, shorter course sweeps down from the forehead, over the
    // parting. It tapers to small inward hooks at different heights.
    for(let i=0;i<5;i++){
      const t=i/4,x=.437+3.056*t,y=133.361-1.589*t*t;
      const q=.805*t*t,w=.576+.061*cos(i*2.519);
      const r=.618+.054*sin(i*1.465),d=1.417-.805*t*t;
      const front=curve([[x-.176,y-.386,-d,.494*r],[x+.062,y+.133,-d-.387,.887*r],
        [x+.188,y+.789,-d+.19,1.09*r],[x+.135,y+1.056,-d+1.636,1.12*r],
        [x-.107,y+.808,-d+3.102,r],[x-.243,y+.212,-d+4.431,.369*r]],3);
      const fore=front.slice(0,10).map(([a,b,q,r],j)=>{
        const weight=max(0,(j-6)/3);
        return [a,b,q,r,r*1.117,weight*.411*t,weight*.915,weight-.999];
      });
      const end=[.153,-.376,.224,-.238,.066][i],drop=1.93*t*t;
      const crest=curve([fore.at(-1),
        [x+.027,y+1.113,1.473+.798*q,.648,.697,.614*t,1,.011],
        [x-.116,y+1.024,2.411+.691*q,w*1.199,.654,.644*t,1,.084],
        [x-.143,y+.976,3.257+.387*q,w*1.061,.61,.725*t,1,.242],
        [x+.04,y+.873+.039*sin(i*1.684),4.104+end+.179*q,w*1.014,.588,.791*t,1,.448],
        [.814+3.479*t,134.069-drop*.857-end*.592,4.965+end,w*1.018,.514,.764*t,1,.621],
        [1.029+3.751*t,133.521-drop*.947-end,5.641+end-.121*t,w*.813,.403,.82*t,.918,.811],
        [.981+3.749*t,133.118-drop-end,6.042+end-.058*t,w*.467,.257,.831*t,.838,1],
        [.727+3.638*t,132.959-drop-end,6.197+end-.147*t,.054,.044,.748*t,.738,1]
      ],4);
      lock(s,[...fore.slice(0,-1),...crest],tint(sand,.929+.078*cos(1.913*i)),1,true);
    }
    // Turn the temple over the ear, then break the vertical parting with
    // broad side-swept scrolls flowing down onto the shoulder.
    lock(s,[
      [3.571,132.629,.518,.331,.264,.87,.61,.094],
      [4.085,132.737,1.144,.515,.431,.944,.519,.096],
      [4.463,132.415,1.999,.581,.453,1,.393,.07],
      [4.487,132.077,2.91,.612,.527,1,.333,.244],
      [4.591,131.818,3.744,.589,.532,1,.493,.194],
      [4.914,131.452,4.292,.531,.396,1,.477,.351],
      [5.307,130.987,4.361,.361,.274,.83,.681,.481],
      [5.434,130.571,4.091,.039,.037,.751,.884,.379]
    ],tint(oat,.857),4);
    // The lower temple overlaps the shoulder just behind the ear.
    lock(s,[
      [4.426,131.514,.342,.291,.212,1,.211,.12],
      [4.736,131.518,1.044,.55,.419,1,.211,.061],
      [4.826,131.455,1.852,.643,.451,1,.413,.007],
      [4.98,131.214,2.786,.592,.512,1,.494,.194],
      [5.339,130.948,3.514,.572,.463,1,.712,.191],
      [5.924,130.444,3.706,.502,.482,.97,.761,.351],
      [6.286,129.927,3.529,.317,.348,.931,.611,.251],
      [6.397,129.599,3.217,.164,.163,.901,.591,.258],
      [6.284,129.434,2.989,.037,.047,.881,.571,.213]
    ],tint(sand,.932),4);
    lock(s,[
      [4.328,130.862,.231,.449,.307,.881,.244,.139],
      [4.922,130.953,.74,.592,.429,.924,.541,.04],
      [5.517,130.751,1.401,.614,.493,.949,.71,-.063],
      [5.988,130.472,2.046,.58,.482,.88,.891,-.053],
      [6.126,130.112,2.441,.527,.456,1,.74,.038],
      [6.415,129.6,2.521,.416,.367,1,.68,.027],
      [6.488,129.26,2.383,.278,.224,1,.556,.015],
      [6.254,129.071,2.049,.049,.043,1,.391,-.12]
    ],tint(oat,.863),4);

    // Roll the shoulder back onto the brick platform. The knots below are
    // also used as the surface for the carved ridges, including the turns.
    const rows=[
      [122.067,.686,1.477,-1.572,3.747],[123.091,1.482,2.635,-1.477,3.647],
      [123.652,1.793,3.12,-1.887,3.723],[124.771,2.186,3.367,-2.134,3.772],
      [126.321,2.549,3.923,-2.551,3.93],[127.553,2.764,3.944,-2.69,4.119],
      [128.522,2.542,3.76,-2.574,4.062],[129.423,2.08,3.41,-2.541,4.019],
      [130.227,1.443,2.347,-2.488,4.231],[130.488,.631,1.431,-2.112,4.569]];
    // Leave room for the raised lobes by cutting back their bed. This
    // returns to zero at the original court-facing edge of the shoulder.
    const inset=angle=>{
      const t=max(0,1-abs(angle-1.42)/.51);
      return .533*t*t*(3-2*t);
    };
    join(curve(rows,3),([y,w,r,d,x],angle)=>{
      const a=PI-angle,c=signPow(cos(a),.823);
      return [[s*x+w*signPow(sin(a),.823)-s*inset(s*a),y,d-r*c],.883-.117*c];
    },36,[.865,.745,.571]);
    const sections=curve(rows,12);
    function shoulder(t,a){
      const f=t*12,i=Math.floor(f),p=sections[i],b=sections[i+1];
      const [y,w,r,d,x]=p.map((v,j)=>mix(v,b[j],f-i));
      return V(x+w*signPow(sin(a),.823)-inset(a),y,-d+r*signPow(cos(a),.823));
    }
    function on(t,a,w,h,lift){
      const along=shoulder(t+.027,a).sub(shoulder(t-.027,a));
      const across=shoulder(t,a+.042).sub(shoulder(t,a-.042));
      const n=along.cross(across).normalize();
      const show=min(1,max(0,(1.89-a)/.45));
      const p=shoulder(t,a).addScaledVector(n,mix(-h-.116,lift,show));
      return [p.x,p.y,-p.z,w,h,n.x,n.y,-n.z];
    }
    // The lower row fans from the rear across the haunch. Taper both
    // relief and width into the lime surface just above the brick base.
    for(let i=0;i<7;i++){
      const u=i/6,a=-.459+2.04*u,z=.14*cos(i*2.114);
      const end=3.82-.747*u+.386*sin(i*1.173+.682);
      const w=.622+.101*sin(i*1.71+1.6);
      lock(s,[
        on(6.979,a+.436,.204,.211,-.19),
        on(6.35,a+.376,.43,.327,-.035),
        on(5.69+z,a+.206,w*.906,.39,.02),
        on(5.052+z,a+.117,w,.347,.066),
        on(mix(5.052+z,end,.57),a-.023,w*.771,.298,.05),
        on(mix(5.052+z,end,.859),a+.051,w*.427,.188,.064),
        on(end+.079,a+.184,.026,.037,-.044),
      ],tint(oat,.923+.071*sin(i*1.379)),2);
    }
    for(let i=0;i<6;i++){
      const u=i/5,a=-.338+1.814*u;
      const end=4.974+.384*cos(i*1.415+.36),w=.648+.069*sin(i*1.393+.53);
      lock(s,[
        on(8.641,a+.073,.223,.227,-.206),
        on(8.116,a+.218,.454,.414,.056),
        on(7.314,a+.295,w*.888,.441,.164),
        on(6.65,a+.289,w,.453,.211),
        on(6.105,a+.141,w,.415,.253),
        on(mix(6.106,end,.574),a-.054,w*.768,.307,.291),
        on(mix(6.106,end,.854),a-.017,w*.436,.237,.291),
        on(end+.037,a+.136,.032,.069,.154)
      ],tint(sand,1.083+.093*cos(i*1.824)),3);
    }
  }
}

