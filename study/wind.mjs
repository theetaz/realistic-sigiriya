import {heave,wakeUniforms} from './footfalls.mjs';

// Movement follows the same site-space front through treetops and low leaves.
// A still image and the near pass must divide at the same radius.
export const windRange=74;
const branchMotion=`
  vec3 root=instanceMatrix[3].xyz;
  float proximity=1.-smoothstep(27.,${windRange}.,distance(root,cameraPosition));
  if(proximity>0.){
    vec3 site=(instanceMatrix*vec4(position,1.)).xyz;
    float bend=pow(max(0.,position.y),1.85);
    float blade=step(.02,max(uv.x,uv.y));
    float t=breeze*1.63;
    float front=dot(site.xz,vec2(.332,-.174))-t;
    float gust=sin(front)+.44*sin(1.71*front+1.87*site.y);
    float edge=blade*(.27+.73*abs(fract(uv.y*4.)-.5));
    float twist=sin(3.2*t+dot(site,vec3(-2.41,3.8,1.67)));
    vec2 lean=vec2(1.,-.39)*gust*bend*.011+vec2(.008,.005)*edge*twist;
    // Express the global horizontal displacement in the rotated tree's basis.
    mat2 axis=mat2(normalize(instanceMatrix[0].xz),normalize(instanceMatrix[2].xz));
    transformed.xz+=(lean*axis)*proximity;
    transformed.y+=edge*proximity*.0041*twist;
  }
`;
const padMotion=`
  float rise=position.y-.48;
  float bank=position.y>1.36?1.:0.;
  float root=position.x< -628.&&position.y>2.2?2.809:1.55;
  float bend=bank>.5?max(0.,position.y-root):max(0.,rise);
  float front=dot(position.xz,vec2(.332,-.174))-1.63*breeze;
  float pulse=sin(front)+.49*sin(2.46*front+.32*position.z+1.3*breeze);
  float drift=sin(position.x*3.13+position.z*2.35-2.42*breeze);
  float proximity=1.-smoothstep(35.,94.,distance(position,cameraPosition));
  transformed.xz+=vec2(.091,-.046)*bend*pulse*proximity;
  if(bank<.5){
    float onTop=smoothstep(-.032,.008,rise);
    transformed.y+=proximity*onTop*(.0047*drift+.0032*pulse);
    transformed.xz+=proximity*onTop*vec2(.011*drift,.006*pulse);
    ${heave}
  }
`;

export function wind(scene,clock,footprints){
  const done=new Set();
  scene.traverse(obj=>{
    const pads=obj.userData.surface==='pads';
    if(!pads&&!obj.isInstancedMesh)return;
    obj.layers.enable(3);
    const mat=obj.material;
    if(done.has(mat))return;
    done.add(mat);
    const before=mat.onBeforeCompile,key=mat.customProgramCacheKey();
    mat.customProgramCacheKey=()=>key+'-breeze-'+pads;
    mat.onBeforeCompile=function(shader,renderer){
      before.call(this,shader,renderer);
      if(pads)Object.assign(shader.uniforms,footprints);
      shader.uniforms.breeze=clock;
      shader.vertexShader=shader.vertexShader
        .replace('#include <common>','#include <common>\nuniform float breeze;'+(pads?wakeUniforms:''))
        .replace('#include <begin_vertex>','#include <begin_vertex>\n'+(pads?padMotion:branchMotion));
    };
  });
}
