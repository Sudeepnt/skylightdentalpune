import * as THREE from 'three';
import {MarchingCubes} from 'three/addons/objects/MarchingCubes.js';

export function createMolar(material) {
  const n = 88, domain = 2.5;
  const mesh = new MarchingCubes(n, material, false, false, 65000);
  mesh.isolation = 0; mesh.scale.setScalar(domain);
  const smoothMin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
  const ellipsoid = (x,y,z,rx,ry,rz) => {
    const k0 = Math.hypot(x/rx,y/ry,z/rz);
    const k1 = Math.hypot(x/(rx*rx),y/(ry*ry),z/(rz*rz));
    return k1 === 0 ? -Math.min(rx,ry,rz) : k0 * (k0 - 1) / k1;
  };
  const roots = [
    {x:-.38,z:-.27,endX:-.74,endZ:-.38,length:1.72,r:.34},
    {x:.39,z:-.24,endX:.71,endZ:-.40,length:1.60,r:.32},
    {x:.03,z:.35,endX:.18,endZ:.65,length:1.65,r:.34}
  ];
  for(let z=0;z<n;z++) for(let y=0;y<n;y++) for(let x=0;x<n;x++) {
    const px=(x/n*2-1)*domain, py=(y/n*2-1)*domain, pz=(z/n*2-1)*domain;
    const qx=Math.abs(px)-.56, qy=Math.abs(py-.64)-.25, qz=Math.abs(pz)-.44;
    let d=Math.hypot(Math.max(qx,0),Math.max(qy,0),Math.max(qz,0))+Math.min(Math.max(qx,qy,qz),0)-.30;
    for(const cx of [-.40,.40]) for(const cz of [-.29,.29]) {
      d=smoothMin(d,ellipsoid(px-cx,py-1.00,pz-cz,.47,.39+(cx<0?.025:0),.43),.14);
    }
    d=smoothMin(d,ellipsoid(px,py-.04,pz,.66,.40,.58),.18);
    for(const root of roots) {
      const t=THREE.MathUtils.clamp((-py-.04)/root.length,0,1);
      const curve=t*t*(3-2*t);
      const rx=root.x+(root.endX-root.x)*curve;
      const rz=root.z+(root.endZ-root.z)*curve;
      const radius=root.r*Math.pow(1-t,.78)+.045;
      const dy=py-(-.04-t*root.length);
      const rd=Math.hypot(px-rx,dy,pz-rz)-radius;
      d=smoothMin(d,rd,.20);
    }
    if(py>1.01) {
      const groove=.058*(Math.exp(-pz*pz/.004)*Math.exp(-px*px/.43)+.75*Math.exp(-px*px/.005)*Math.exp(-pz*pz/.24));
      d+=groove*THREE.MathUtils.smoothstep(py,1.01,1.29);
    }
    mesh.field[z*n*n+y*n+x]=-d;
  }
  mesh.update(); mesh.castShadow=true; mesh.frustumCulled=false;
  return mesh;
}
