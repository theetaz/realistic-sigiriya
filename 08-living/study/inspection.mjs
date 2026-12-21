import {PerspectiveCamera, Vector3, Box3} from 'three';

// OrbitControls moves toward a pivot, often inside the mountain. Once near
// the rock, continue zooming optically. The scale at the pivot stays constant
// across the transition, and panning and reset still use the orbit camera.
export function inspectionLens(site) {
  const lens=new PerspectiveCamera(),direction=new Vector3();
  const westEdge=new Box3().setFromObject(site).min.x;
  // Sample existing positions without another copy of the scene. The margin is
  // intentionally wider than the spacing between samples on the upper cliff.
  const surfaces=site.children.map(mesh=>({mesh,p:mesh.geometry.attributes.position.array}));
  return (camera,pivot,passage=false)=>{
    // The boulder stop looks up the steps through a deliberate opening
    // below an overhang. An exterior-only zoom cannot see into this gap.
    if(passage&&camera.position.x< -153&&pivot.x< -153)return camera;
    // An orbit between the ponds and the west entrance can have the hill
    // behind the eye. Extending the ray through that hill would jump the
    // camera hundreds of metres when the user turns round on the causeway.
    if(camera.view?.enabled||Math.max(pivot.x,camera.position.x)<westEdge-camera.near)return camera;
    const distance=direction.subVectors(camera.position,pivot).length();
    if(distance>pivot.length()+340)return camera;
    direction.normalize();
    let radius=distance;
    for(const {mesh,p} of surfaces) {
      if(!mesh.visible)continue;
      for(let i=0;i<p.length;i+=9) {
        const x=p[i]-pivot.x,y=p[i+1]-pivot.y,z=p[i+2]-pivot.z;
        const along=x*direction.x+y*direction.y+z*direction.z;
        // Taper the guard away from the view axis. Low, distant slopes
        // should not push the camera away from a higher, overhanging face.
        const reach=along+47-.99*Math.max(0,-y-10);
        if(reach<=radius)continue;
        const lateral2=Math.max(0,x*x+y*y+z*z-along*along);
        radius=Math.max(radius,reach-1.2*Math.sqrt(100+lateral2));
      }
    }
    if(distance>=radius)return camera;
    lens.copy(camera,false);
    lens.position.copy(pivot).addScaledVector(direction,radius);
    if(lens.position.y<2.6&&camera.position.y>=2.6){
      lens.position.y=2.6;
      lens.lookAt(pivot);
      radius=lens.position.distanceTo(pivot);
    }
    lens.zoom=radius/distance;
    lens.updateProjectionMatrix();
    return lens;
  };
}

// Preserve the perspective originally composed against the summit while
// moving the orbit centre to a nearer point along the very same ray.
export function setOrbitCentre(view,eye,target){
  if(view.orbitDistance)target.lerp(eye,1-view.orbitDistance/eye.distanceTo(target));
}
