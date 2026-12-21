// Integrate an exponentially thinning layer over the whole view ray.
// Direct shafts only sample the nearest few dozen metres. The three
// existing orthographic shadow cameras supply depth, so this needs no
// full-screen render target, extra depth pass or regenerated terrain.
export function shafts(compact){
  return `
    #if defined(USE_SHADOWMAP) && defined(SHADOWMAP_TYPE_PCF) && NUM_DIR_LIGHT_SHADOWS >= 3
      uniform mat4 directionalShadowMatrix[NUM_DIR_LIGHT_SHADOWS];
    #endif
    float beamAlong(vec3 ray,float distanceToPoint){
      #if defined(USE_SHADOWMAP) && defined(SHADOWMAP_TYPE_PCF) && NUM_DIR_LIGHT_SHADOWS >= 3
        if(mirrorPass>.5||distanceToPoint<.84)return 0.;
        // The middle camera follows the local terrain. Fade to zero by
        // its edge instead of sampling sunlight from beyond its bounds.
        vec3 a=(directionalShadowMatrix[1]*vec4(cameraPosition,1.)).xyz;
        vec3 uvw=min(a,1.-a);
        float coverage=smoothstep(.004,.124,min(min(uvw.x,uvw.y),uvw.z));
        if(coverage<=.001)return 0.;
        float span=min(43.,distanceToPoint);
        vec3 v=(directionalShadowMatrix[1]*vec4(ray*span,0.)).xyz;
        const int steps=${compact?6:11};
        float jitter=interleavedGradientNoise(gl_FragCoord.xy);
        float lit=0.;
        for(int i=0;i<steps;i++){
          float f=(float(i)+jitter)/float(steps);
          vec3 q=a+v*f;
          vec3 edge=min(q,1.-q);
          float fade=smoothstep(.0,.082,min(min(edge.x,edge.y),edge.z));
          lit+=texture(directionalShadowMap[1],q)*fade;
        }
        return lit*(span/float(steps))*coverage;
      #else
        return 0.;
      #endif
    }
    vec3 aerialPerspective(vec3 rgb,vec3 point){
      if(landscape<.5)return rgb;
      vec3 delta=point-cameraPosition;
      float r=length(delta);
      vec3 ray=delta/max(r,.001);
      float facing=clamp(dot(ray,sunlight),0.,1.);
      float start=max(cameraPosition.y,0.),end=max(point.y,0.);
      float seam=(end-start)*.0177;
      float level=abs(seam)>.012?(exp(-start*.0177)-exp(-end*.0177))/seam:exp(-.00885*(start+end));
      float trench=texture2D(cloudMap,point.xz/1280.+vec2(.416,.291)).r;
      float pockets=level*(.534+.697*trench);
      float thickness=1.-.463*lightHeight+.185*blueHour;
      float optical=pow(r*.001*density,1.79)*exp(-.000808*(start+end));
      optical+=.000154*min(r,1870.)*pockets*thickness;
      optical+=pow(max(0.,r-1760.)*.000453,1.91);
      vec3 haze=airTint*(1.+.29*smoothstep(2200.,5650.,r));
      float glow=pow(facing,4.);
      vec3 amber=mix(vec3(1.,.705,.412),vec3(.917,.348,.111),blueHour);
      amber=mix(amber,vec3(.971,.913,.847),lightHeight);
      haze+=amber*glow*(.292+.37*blueHour);
      float mist=beamAlong(ray,r);
      float intensity=.000258+.000971*glow+.00283*pow(facing,21.);
      vec3 shaft=amber*(intensity*thickness*mist)*(.66+.34*exp(-start*.03));
      return mix(rgb,haze,1.-exp(-optical))+shaft;
    }
  `;
}
