import * as THREE from 'three';
import { MarchingCubes } from 'three/addons/objects/MarchingCubes.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const navToggle = document.querySelector('.menu-button');
const navLinks = document.querySelector('.nav-links');
navToggle.addEventListener('click', () => {
  const open = navToggle.getAttribute('aria-expanded') !== 'true';
  navToggle.setAttribute('aria-expanded', String(open));
  navToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  navLinks.classList.toggle('open', open);
});
navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  navToggle.setAttribute('aria-expanded', 'false');
  navToggle.setAttribute('aria-label', 'Open navigation');
  navLinks.classList.remove('open');
}));
document.getElementById('year').textContent = new Date().getFullYear();

// No personal data is collected and no booking is claimed without a real endpoint.
const dialog = document.getElementById('contact-dialog');
const treatmentCopy = {
  'Dental implants': ['A consultation to understand your options.', 'Your dentist can assess bone support, oral health and whether an implant is suitable for you. Ask about planning, healing time, alternatives and the full cost of care.'],
  'Prosthodontics & dentures': ['Restore the details that make everyday life easier.', 'Crowns, bridges and dentures can address different needs. Dr. Akash’s specialist training in Maxillofacial Prosthodontics & Implantology informs an individual assessment of function, fit and appearance.'],
  'Cosmetic dentistry': ['A smile that still feels like you.', 'Discuss the changes you have in mind and the health of your teeth first. Your dentist can explain suitable options, likely outcomes, maintenance and costs.'],
  'Orthodontics': ['Make room for a more comfortable bite.', 'An assessment can help identify alignment and bite concerns. Available treatment options, duration and suitability will be confirmed by the clinic.'],
  'TMJ therapy': ['Start by understanding your jaw discomfort.', 'Discuss symptoms such as jaw pain, clicking or difficulty opening your mouth. An examination helps your dentist consider possible causes and appropriate next steps.'],
  'Restorative care': ['Preserve what makes your smile yours.', 'An examination can identify worn, damaged or decayed teeth. Discuss suitable repairs and a practical plan for protecting your oral health.']
};
function openContact(mode, treatment) {
  document.getElementById('dialog-eyebrow').textContent = treatment ? 'EXPLORE YOUR CARE' : mode === 'whatsapp' ? 'LET’S START A CONVERSATION' : 'YOUR FIRST STEP';
  const title = document.getElementById('dialog-title');
  title.textContent = treatment || 'Let’s talk about your smile.';
  document.getElementById('dialog-description').textContent = treatment ? treatmentCopy[treatment][0] : mode === 'whatsapp' ? 'Have a question for the team? Contact the clinic directly on WhatsApp.' : 'Your ₹500 consultation is a chance to discuss your concerns and understand the next step.';
  const detail = document.getElementById('treatment-detail');
  detail.replaceChildren();
  if (treatment) { const p = document.createElement('p'); p.textContent = treatmentCopy[treatment][1]; detail.append(p); }
  dialog.showModal(); document.body.classList.add('modal-open');
}
document.querySelectorAll('[data-book]').forEach(b => b.addEventListener('click', () => openContact('book')));
document.querySelectorAll('[data-whatsapp]').forEach(b => b.addEventListener('click', () => openContact('whatsapp')));
document.querySelectorAll('[data-treatment]').forEach(b => b.addEventListener('click', () => openContact('treatment', b.dataset.treatment)));
document.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('close', () => document.body.classList.remove('modal-open'));
dialog.addEventListener('click', e => { const r = dialog.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close(); });

if (!reducedMotion.matches && 'IntersectionObserver' in window) {
  document.documentElement.classList.add('js-motion');
  const observer = new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting) { e.target.classList.remove('waiting'); e.target.classList.add('visible'); observer.unobserve(e.target); } }), { threshold: .08 });
  document.querySelectorAll('.reveal').forEach(el => { el.classList.add('waiting'); observer.observe(el); });
}

// A continuous implicit-surface molar: a rounded crown, four cusps and three curved roots.
// Smooth unions avoid the seams of assembling separate primitive meshes.
function createMolar(material) {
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

const stage=document.querySelector('.tooth-stage');
const host=document.getElementById('tooth-canvas');
const motionButton=document.getElementById('motion-toggle');
try {
  const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));
  renderer.setClearColor(0x000000,0);
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.08;
  renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFShadowMap;
  host.appendChild(renderer.domElement);
  renderer.domElement.setAttribute('aria-hidden','true');
  const scene=new THREE.Scene();
  const camera=new THREE.PerspectiveCamera(33,1,.1,50);
  camera.position.set(0,1.35,7.0); camera.lookAt(0,-.05,0);
  const pmrem=new THREE.PMREMGenerator(renderer);
  const room=new RoomEnvironment();
  const env=pmrem.fromScene(room,.04);
  scene.environment=env.texture; room.dispose(); pmrem.dispose();
  const porcelain=new THREE.MeshPhysicalMaterial({color:0xfffcf5,metalness:0,roughness:.23,clearcoat:.7,clearcoatRoughness:.18,ior:1.48,envMapIntensity:.52,transmission:.035,thickness:.75,attenuationColor:new THREE.Color(0xe1e9ed),attenuationDistance:2.6});
  const model=new THREE.Group();
  const tooth=createMolar(porcelain);model.add(tooth);scene.add(model);
  model.position.y=.08; model.rotation.set(.06,-.5,-.13);
  scene.add(new THREE.AmbientLight(0xe8f0f5,1.35));
  const key=new THREE.DirectionalLight(0xffe8ce,4.2); key.position.set(-3,5,4);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.camera.left=-3;key.shadow.camera.right=3;key.shadow.camera.top=3;key.shadow.camera.bottom=-3;key.shadow.normalBias=.02;key.shadow.bias=-.0001;key.shadow.radius=5;scene.add(key);
  const fill=new THREE.DirectionalLight(0xf1f7ff,1.8);fill.position.set(3,2,4);scene.add(fill);
  const rim=new THREE.DirectionalLight(0x5c99c8,3.8);rim.position.set(3,1,-3);scene.add(rim);
  const shadowCanvas=document.createElement('canvas');shadowCanvas.width=128;shadowCanvas.height=128;
  const ctx=shadowCanvas.getContext('2d');const g=ctx.createRadialGradient(64,64,1,64,64,63);g.addColorStop(0,'rgba(37,72,97,.25)');g.addColorStop(.35,'rgba(37,72,97,.11)');g.addColorStop(1,'rgba(37,72,97,0)');ctx.fillStyle=g;ctx.fillRect(0,0,128,128);
  const shadow=new THREE.Mesh(new THREE.PlaneGeometry(3.4,2.6),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(shadowCanvas),transparent:true,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.position.y=-1.91;scene.add(shadow);
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(30,30),new THREE.ShadowMaterial({opacity:.015}));floor.rotation.x=-Math.PI/2;floor.position.y=-1.93;floor.receiveShadow=true;scene.add(floor);
  function resize(){const {width,height}=host.getBoundingClientRect();renderer.setSize(width,height);camera.aspect=width/height;camera.updateProjectionMatrix();renderer.render(scene,camera);}
  const ro=new ResizeObserver(resize);ro.observe(host);resize();stage.classList.add('loaded');
  let manualPause=false,visible=true,last=0,rotation=-.5,px=0,py=0,tiltX=0,tiltY=0;
  const setMotionUI=()=>{const paused=manualPause||reducedMotion.matches;motionButton.setAttribute('aria-label',paused?'Resume tooth rotation':'Pause tooth rotation');motionButton.setAttribute('aria-pressed',String(paused));motionButton.innerHTML=paused?'<svg viewBox="0 0 20 20"><path d="m7 5 8 5-8 5Z"/></svg>':'<svg viewBox="0 0 20 20"><path d="M7 5v10m6-10v10"/></svg>';motionButton.disabled=reducedMotion.matches;};
  setMotionUI();motionButton.addEventListener('click',()=>{manualPause=!manualPause;setMotionUI();});
  reducedMotion.addEventListener('change',()=>{px=0;py=0;tiltX=0;tiltY=0;setMotionUI();});
  window.addEventListener('pointermove',e=>{if(e.pointerType==='touch'||reducedMotion.matches)return;px=(e.clientX/innerWidth-.5)*.12;py=(e.clientY/innerHeight-.5)*.07;},{passive:true});
  const visibilityObserver=new IntersectionObserver(es=>{visible=es[0].isIntersecting;},{threshold:0});visibilityObserver.observe(stage);
  document.addEventListener('visibilitychange',()=>{last=0;});
  function frame(now){requestAnimationFrame(frame);const dt=last?Math.min((now-last)/1000,.05):0;last=now;if(!visible||document.hidden)return;
    if(!manualPause&&!reducedMotion.matches)rotation+=dt*Math.PI*2/20;
    const ease=1-Math.exp(-dt*4);tiltX+=(py-tiltX)*ease;tiltY+=(px-tiltY)*ease;
    model.rotation.set(.06+(reducedMotion.matches?0:tiltX),rotation+(reducedMotion.matches?0:tiltY),-.13);
    renderer.render(scene,camera);
  }requestAnimationFrame(frame);
  renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();stage.classList.remove('loaded');});
  renderer.domElement.addEventListener('webglcontextrestored',()=>{resize();stage.classList.add('loaded');});
  window.__skylight={renderer,scene,camera,model,mesh:tooth,pause:()=>{manualPause=true;setMotionUI();}};
} catch(error) {
  host.replaceChildren(); motionButton.hidden=true;
  console.warn('3D rendering unavailable. Showing the porcelain tooth illustration.',error);
}
