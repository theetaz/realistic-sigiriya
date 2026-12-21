import {panel} from './relief-carving.mjs';
import {pad,mural,hanging,valance} from './textiles.mjs';

const {sin,cos,PI}=Math;
const iron=[.129,.085,.064],wood=[.416,.203,.113],teak=[.532,.282,.122];
const cane=[.78,.53,.27],gold=[.845,.489,.151],brass=[.646,.31,.069],black=[.04,.022,.015];
const clay=[.543,.165,.072],slate=[.071,.149,.136],cream=[.895,.712,.468];
const tint=(c,k)=>c.map(v=>v*k);
const both=[-1,1];

function turned(mesh,x,y,z,profile,c,n=18,{scale=1,cap=true}={}){
  const first=mesh.positions.length/3;
  mesh.turn(x,z,profile.map(([r,h])=>[r*scale,y+scale*h]),c,n,cap);
  mesh.rounded.push([first,mesh.positions.length/3]);
}

// Hollow burnished ware with a rolled lip, painted shoulder and dark
// interior. Different ratios give drinking cups, storage jars and ewers.
export function vessel({ceramic,brass:bands,contact},x,y,z,s,type=0,glaze=clay){
  if(s<.7)contact(x,z,s*.24,s*.24,s*.18,.824,1);
  const body=[
    [[.136,0],[.143,.029],[.121,.061],[.202,.136],[.253,.242],[.26,.322],[.241,.411],[.194,.47],[.118,.501],[.111,.554],[.139,.567],[.132,.591],[.106,.588],[.094,.557],[.098,.521],[.153,.468]],
    [[.105,0],[.112,.022],[.093,.049],[.129,.178],[.175,.303],[.184,.384],[.167,.446],[.085,.519],[.049,.572],[.054,.72],[.081,.751],[.081,.768],[.061,.769],[.042,.726],[.035,.575]],
    [[.094,0],[.098,.018],[.081,.036],[.177,.075],[.234,.137],[.242,.176],[.245,.19],[.228,.191],[.217,.153],[.166,.091],[.089,.057],[.035,.054]]
  ][type];
  turned(ceramic,x,y,z,body,glaze,20,{scale:s,cap:false});
  const last=body.at(-1);
  ceramic.turn(x,z,[[last[0]*s,y+last[1]*s],[last[0]*s*.6,y+(last[1]-.027)*s]],type===2?glaze:black,18);
  const decoration=[
    [[.26,.349],[.237,.427],[.213,.453]],
    [[.181,.402],[.138,.48],[.061,.693]],
    [[.237,.141],[.247,.167]]
  ][type];
  for(const [w,h] of decoration)bands.turn(x,z,[[w*s,y+(h-.006)*s],[w*s,y+(h+.006)*s]],gold,20,false);
}

export function jars(kit,x,y,z,size,pattern=0){
  const s=size;
  vessel(kit,x,y,z,s,pattern%2,pattern===1?slate:clay);
  const r=pattern%2?.185:.253;
  kit.block(x,y,z,2*r*s,2*r*s,(pattern%2?.769:.59)*s,true);
  if(s<.95)return;
  vessel(kit,x-.15*s,y,z-.352*s,s*.685,1-pattern%2,pattern%2?clay:slate);
  kit.block(x-.15*s,y,z-.352*s,.304*s,.304*s,.43*s,true);
}

export function lamp(kit,x,y,z,h){
  const {brass:metal,ceramic,lamps}=kit;
  const foot=.6*h;
  turned(metal,x,y,z,[[.207,0],[.211,.029],[.18,.047],[.155,.058],[.15,.095],
    [.084,.136],[.044,.188],[.045,.212],[.069,.224],[.046,.249],[.035,foot-.045],
    [.064,foot],[.043,foot+.049],[.027,h-.217],[.074,h-.183],[.037,h-.143],[.054,h-.127]],brass);
  // A shallow dish with a pinched spout, a pool of oil and a short wick.
  turned(metal,x,y,z,[[.053,h-.135],[.154,h-.094],[.19,h-.047],[.194,h-.021],
    [.177,h-.014],[.167,h-.037],[.115,h-.076]],gold,24,{cap:false});
  ceramic.turn(x,z,[[.143,y+h-.057],[.149,y+h-.05]],black,18);
  turned(metal,x,y+h,z,[[.045,-.061],[.032,-.023],[.017,-.015]],brass,12);
  ceramic.turn(x,z,[[.015,y+h-.023],[.009,y+h+.006]],black,8);
  kit.block(x,y,z,.272,.272,h,true);
  lamps.push([x,y+h,z]);
}

function legs(kit,x,y,z,w,d,h,scale=1){
  for(const i of both)for(const j of both){
    const u=x+i*(w*.5-.084*scale),v=z+j*(d*.5-.084*scale);
    const profile=[[.058,0],[.066,.061],[.046,.16],[.041,.51],[.065,.72],[.067,.81],[.056,.85],[.056,1]];
    turned(kit.timber,u,y,v,profile.map(([r,a])=>[scale*r,h*a]),teak,10);
    kit.brass.turn(u,v,[[.066*scale,y+.061*h],[.068*scale,y+.117*h]],brass,10,false);
    kit.contact(u,v,.115*scale,.115*scale,.069,.826);
  }
  kit.timber.rim(x,z,w-.027,d-.027,y+h-.11,.068,.106,wood);
  kit.timber.box(x,z,w+.038,d+.038,y+h-.013,y+h+.032,teak);
  kit.timber.prism(kit.timber.rect(x,z,w+.073,d+.073,y+h+.031),
    kit.timber.rect(x,z,w+.041,d+.041,y+h+.064),teak);
}

export function chest(kit,x,y,z,w,d,dir){
  legs(kit,x,y,z,w,d,.201,.84);
  const {timber,brass:metal}=kit;
  timber.box(x,z,w-.016,d-.016,y+.244,y+.707,wood);
  timber.box(x,z,w+.023,d+.026,y+.7,y+.76,teak);
  timber.prism(timber.rect(x,z,w,d,y+.759),timber.rect(x,z,w-.138,d-.143,y+.824),wood);
  for(const side of both)metal.box(x,z+side*d*.382,w+.031,.058,y+.268,y+.828,brass);
  metal.rim(x,z,w+.009,d+.019,y+.629,.035,.038,brass);
  const face=panel(metal,x+dir*w*.5,y,z,dir,0);
  face.strip(0,.633,.124,.213,-.014,.028,gold);
  face.ring(0,.587,.036,.049,.012,.014,gold,16);
  for(const i of both){
    face.flower(i*d*.221,.461,.002,.121,gold,8);
    for(const t of [.321,.462,.59,.731])face.boss(i*d*.382,t,.016,.018,.012,gold,8);
  }
  kit.block(x,y,z,w+.044,d+.044,.83);
}

// Two writing leaves and a bound stack. The thin ruled parallel incisions
// are decorative marks and don't assert any particular surviving text.
function leaves(kit,x,y,z){
  const {woven,ceramic,timber}=kit;
  for(let i=0;i<6;i++)woven.box(x+.004*sin(i),z,.131,.413,y+i*.009,y+(i+.977)*.009,tint(cane,.954-.083*(i%2)));
  timber.box(x,z,.143,.423,y+.054,y+.071,teak);
  for(const s of both)woven.box(x,z+s*.125,.148,.012,y,y+.075,cream);
  kit.contact(x,z,.136,.398,.073,.731,1);
  const cx=x+.198;
  woven.box(cx,z,.103,.43,y+.0005,y+.0057,cream);
  for(let j=0;j<4;j++)for(let i=0;i<5;i++){
    const len=.054+.007*cos(41*i+j);
    ceramic.box(cx+(j-1.5)*.021,z+(i-2)*.077,.0038,len,y+.0055,y+.0062,iron);
  }
  kit.contact(cx,z,.104,.423,.034,.53,1);
  timber.beam([cx+.079,y+.016,z-.146],[cx+.109,y+.015,z+.157],.012,.013,wood);
}

function fruit(kit,x,y,z){
  const {ceramic,brass:metal}=kit;
  turned(metal,x,y,z,[[.098,0],[.104,.022],[.176,.039],[.254,.088],
    [.258,.106],[.245,.104],[.231,.079],[.153,.047],[.052,.029]],gold,24);
  kit.contact(x,z,.263,.263,.168,.841,1);
  // A low ring around a central fruit with three smaller ones above it.
  // Gentle taper, a flushed shoulder and a leaf break the circular profiles.
  const table=[[.677,.327,.019],[.294,.346,.039],[.571,.134,.021],[.896,.575,.069]];
  for(let i=0;i<11;i++){
    const a=PI*2*(i<7?i/7:(i-8)/3+.038),b=i<7?.149:i===7?0:.078;
    const u=x+b*sin(a),v=z+b*cos(a),h=y+(i<7?.049:i===7?.03:.134);
    const r=(i===7?1.22:1)+.076*sin(i*3.59);
    const colour=table[i%4],N=14,profile=[[.019,0],[.041,.014],[.056,.032],[.061,.059],
      [.059,.079],[.048,.101],[.031,.118],[.013,.121],[.004,.117]];
    const start=ceramic.positions.length/3;
    const pos=(k,j)=>{
      const [radius,t]=profile[k],p=j*2*PI/N;
      const wobble=1+.026*sin(4*p+i)+.021*cos(5*p);
      return [u+r*(radius*sin(p)*wobble+.014*(t-.055)*9*sin(i)),
        h+t*r,v+r*(radius*cos(p)*wobble+.011*(t-.055)*9*cos(i))];
    };
    for(let k=1;k<profile.length;k++)for(let j=0;j<N;j++){
      const tone=.299+.084*k+.063*sin(i+j*.449);
      const paint=tint(colour,tone);
      paint[0]+=.056*(1+sin(j*.45+i))*(k/8);
      ceramic.face(pos(k-1,j),pos(k-1,j+1),pos(k,j+1),pos(k,j),paint);
    }
    ceramic.rounded.push([start,ceramic.positions.length/3]);
    const [sx,sy,sz]=pos(8,0);
    ceramic.turn(sx,sz,[[.005,sy-.009],[.002,sy+.015]],iron,6);
    if(i===9||i===4)for(const e of [-1,1]){
      const A=[sx,sy+.009,sz],B=[sx-.04,sy+.029,sz-.045];
      const C=[sx-.081,sy+.012,sz-.082],D=[B[0]+e*.015,sy+.016,B[2]-e*.015];
      ceramic.face(A,D,C,B,[.104,.221,.018]);
    }
  }
}

export function table(kit,x,y,z,w,d,place='writing'){
  const h=place==='drinks'?.394:.489;
  legs(kit,x,y,z,w,d,h,w<.59?.656:.89);
  const top=y+h+.064;
  const p=panel(kit.brass,x-w*.5+.011,y,z,-1,0);
  for(const s of both)p.strip(s*d*.419,h-.064,.042,.083,-.004,.012,gold,.004);
  if(place==='writing'){
    leaves(kit,x-.112,top,z+.116);
    vessel(kit,x+.099,top,z-.334,.342,2,slate);
  }else if(place==='feast'){
    fruit(kit,x,top,z+.292);
    vessel(kit,x+.086,top,z-.357,.612,1,slate);
    vessel(kit,x-.133,top,z-.296,.369,2,clay);
  }else{
    vessel(kit,x,top,z-.165,.49,1,slate);
    vessel(kit,x-.049,top,z+.164,.334,2,clay);
  }
  kit.block(x,y,z,w+.038,d+.038,h+.19);
}

export function divan(kit,x,y,z,w,d,colour,canopy=false){
  const {paint,cloth,woven,timber,brass:metal}=kit;
  legs(kit,x,y,z,w,d,.42);
  const face=panel(metal,x-w*.5+.01,y,z,-1,0);
  for(let i=-1;i<=1;i++)face.flower(i*d*.31,.361,.002,.049,gold,8);
  pad(kit,x,y+.48,z,w-.06,d-.073,.203,cream,true);
  const quilt=d*.544;
  // A draped cover follows the cushion top and rolls over the front edge.
  const roll=(u,v)=>{
    const f=Math.max(0,u-.69)/.31;
    const px=x-.38*w+.877*w*Math.max(0,1-u/.69)-.149*w*sin(f*PI*.627);
    const relief=.011*sin(PI*v*11+u*5)+.007*cos(v*37);
    return [px-relief*f,y+.705-.481*f*f+relief*(.67-.56*f),z+(v-.5)*quilt];
  };
  // A woven cotton cover with two end borders differs from the floor
  // textile. Its colour picks up the contrasting thread of the canopy.
  const blue=[.047,.149,.153],berry=[.363,.062,.04];
  const field=colour[0]>.25?blue:berry;
  for(const [a,b,band]of [[0,.076,1],[.076,.889,0],[.889,1,2]]){
    const sample=(u,v)=>roll(a+(b-a)*v,1-u);
    if(band)paint.patch(sample,.927,band===1?[0,1796,2048,2044]:[0,1540,2048,1788],36,4,band===1?1.14:.927);
    else for(const [start,count,stripe]of [[0,1,0],[1,2,1],[3,30,0],[33,2,1],[35,1,0]]){
      const cut=(u,v)=>sample((start+count*u)/36,v);
      if(stripe)paint.patch((u,v)=>cut(v,u),.939,[0,1796,2048,2044],24,count,1.58);
      else cloth.patch(cut,field,[0,0,count*124,4174],count,24,1,
        (u,v)=>.819+.137*sin(17*u+v)+.214*Math.cos(88*u+.5*v));
    }
  }
  for(const e of both){
    const length=Math.min(d*.176,.697);
    pad(kit,x+.034,y+.652,z+e*d*.337,w*.723,length,.293,colour,true);
    kit.contact(x+.034,z+e*d*.337,w*.717,length*.954,.197,.765,2);
    if(canopy)kit.contact(x+.22,z+e*d*.351,w*.51,length*.859,.144,.685,3);
    if(canopy)pad(kit,x+.22,y+.882,z+e*d*.351,w*.493,length*.86,.209,tint(cane,.894),true);
  }
  kit.block(x,y,z,w+.037,d+.039,.87);
  if(!canopy)return;

  const h=2.753;
  for(const i of both)for(const j of both){
    const u=x+i*(w*.5-.071),v=z+j*(d*.5-.072);
    turned(timber,u,y,v,[[.062,.422],[.069,.626],[.074,.744],[.047,.821],[.045,2.236],
      [.084,2.333],[.057,2.394],[.071,h-.128],[.09,h-.063],[.081,h+.045]],teak,12);
    for(const t of [.656,.731,2.327,2.629])turned(metal,u,y,v,[[.079,t],[.084,t+.013],[.078,t+.031]],gold,12);
    turned(metal,u,y+h,v,[[.044,.036],[.057,.092],[.038,.141],[.017,.154],[.008,.204]],gold,12);
    kit.block(u,y,v,.156,.156,h,true);
    hanging(kit,u+i*.073,y+h-.087,v-j*.203,i,0,.713,h-.351,-i*j,colour);
  }
  timber.rim(x,z,w+.126,d+.138,y+h-.137,.136,.185,teak);
  metal.rim(x,z,w+.138,d+.153,y+h-.031,.021,.022,brass);
  woven.box(x,z,w,d,y+h-.067,y+h-.027,tint(cream,.862));
  for(const s of both){
    mural(paint,x+s*(w*.5+.068),y+h-.128,z,s,0,d+.013,.084,'vine');
    valance(kit,x+s*(w*.5+.074),y+h-.13,z,s,0,d+.091,.421,colour,4);
    valance(kit,x,y+h-.13,z+s*(d*.5+.075),0,s,w+.091,.399,colour,2);
  }
}

