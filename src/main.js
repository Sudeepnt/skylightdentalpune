import * as THREE from 'three';
import { MarchingCubes } from 'three/addons/objects/MarchingCubes.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { careGuides, concerns } from './care.js';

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
function openContact(mode, treatment, comfort = '') {
  syncAppointmentDate();
  const treatmentInfo = treatmentCopy[treatment];
  document.getElementById('dialog-eyebrow').textContent = treatmentInfo ? 'EXPLORE YOUR CARE' : mode === 'whatsapp' ? 'LET’S START A CONVERSATION' : 'YOUR FIRST STEP';
  const title = document.getElementById('dialog-title');
  title.textContent = treatmentInfo ? treatment : 'Let’s talk about your smile.';
  document.getElementById('dialog-description').textContent = treatmentInfo ? treatmentInfo[0] : mode === 'whatsapp' ? 'Have a question for the team? Contact the clinic directly on WhatsApp.' : 'Your ₹500 consultation is a chance to discuss your concerns and understand the next step.';
  const detail = document.getElementById('treatment-detail');
  detail.replaceChildren();
  if (treatmentInfo) { const p = document.createElement('p'); p.textContent = treatmentInfo[1]; detail.append(p); }
  document.querySelector('#appointment-form [name="service"]').value = treatment || 'General consultation';
  document.querySelector('#appointment-form [name="comfort"]').value = comfort;
  document.getElementById('booking-status').textContent = 'Your request opens in WhatsApp for you to send. The clinic will confirm your appointment.';
  dialog.showModal(); document.body.classList.add('modal-open');
}
document.querySelectorAll('[data-book]').forEach(b => b.addEventListener('click', () => openContact('book', b.dataset.care, b.dataset.comfort || '')));
document.querySelectorAll('[data-whatsapp]').forEach(b => b.addEventListener('click', () => openContact('whatsapp')));
document.querySelectorAll('[data-treatment]').forEach(b => b.addEventListener('click', () => openContact('treatment', b.dataset.treatment)));
document.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('close', () => document.body.classList.remove('modal-open'));
dialog.addEventListener('click', e => { const r = dialog.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close(); });

const appointmentForm=document.getElementById('appointment-form');
function syncAppointmentDate(){
  const today=new Date();
  const value=`${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}-${String(today.getDate()).padStart(2,'0')}`;
  const input=appointmentForm.elements.date;
  input.min=value;
  if(!input.value||input.value<value)input.value=value;
}
syncAppointmentDate();
appointmentForm.addEventListener('submit',e=>{
  e.preventDefault(); if(!appointmentForm.reportValidity()) return;
  const fields=new FormData(appointmentForm);
  const preference=fields.get('comfort') ? `\nA note for the team: ${fields.get('comfort')}` : '';
  const message=`Hello Skylight Dental Centre, I’d like to request an appointment.\n\nName: ${fields.get('name').trim()}\nCare: ${fields.get('service')}\nPreferred date: ${fields.get('date')}\nPreferred time: ${fields.get('time')}${preference}\n\nPlease confirm availability. Thank you.`;
  window.open('https://wa.me/917875954448?text='+encodeURIComponent(message),'_blank','noopener,noreferrer');
  document.getElementById('booking-status').textContent='Continue in WhatsApp to send your request. Your visit is booked only after the clinic confirms.';
});

// Native range inputs provide keyboard operation; pointer capture adds precise
// mouse, pen and touch dragging over the whole before/after photograph.
document.querySelectorAll('.comparison').forEach(comparison=>{
  const range=comparison.querySelector('input');
  const update=value=>{value=Math.max(0,Math.min(100,Number(value)));range.value=String(value);comparison.style.setProperty('--split',value+'%');range.setAttribute('aria-valuetext',`${Math.round(value)} percent before, ${100-Math.round(value)} percent after`);};
  range.addEventListener('input',()=>update(range.value));
  const move=e=>{const rect=comparison.getBoundingClientRect();update((e.clientX-rect.left)/rect.width*100);};
  comparison.addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();range.focus({preventScroll:true});comparison.setPointerCapture(e.pointerId);move(e);});
  comparison.addEventListener('pointermove',e=>{if(comparison.hasPointerCapture(e.pointerId))move(e);});
  comparison.addEventListener('pointerup',e=>{if(comparison.hasPointerCapture(e.pointerId))comparison.releasePointerCapture(e.pointerId);});
  comparison.parentElement.querySelectorAll('[data-show]').forEach(button=>button.addEventListener('click',()=>update(button.dataset.show==='before'?100:0)));
});
const caseDialog=document.getElementById('case-dialog');
document.querySelector('.expand-case').addEventListener('click',()=>{caseDialog.showModal();document.body.classList.add('modal-open');});
document.querySelectorAll('[data-open-case]').forEach(button=>button.addEventListener('click',()=>{caseDialog.showModal();caseDialog.scrollTop=0;document.body.classList.add('modal-open');}));
document.querySelector('.case-close').addEventListener('click',()=>caseDialog.close());
caseDialog.addEventListener('close',()=>document.body.classList.remove('modal-open'));
const gallery=JSON.parse(document.getElementById('gallery-data').textContent);
const photoDialog=document.getElementById('photo-dialog');
let photoIndex=0;
function showPhoto(index){
  photoIndex=(index+gallery.length)%gallery.length;
  const item=gallery[photoIndex];
  const image=document.getElementById('lightbox-image');image.src=item.src;image.alt=item.alt;
  document.getElementById('photo-title').textContent=item.title;
  document.getElementById('photo-count').textContent=`${photoIndex+1} / ${gallery.length}`;
}
document.querySelectorAll('.gallery-open').forEach(button=>button.addEventListener('click',()=>{showPhoto(Number(button.dataset.gallery));photoDialog.showModal();document.body.classList.add('modal-open');}));
document.getElementById('photo-previous').addEventListener('click',()=>showPhoto(photoIndex-1));
document.getElementById('photo-next').addEventListener('click',()=>showPhoto(photoIndex+1));
document.querySelector('.photo-close').addEventListener('click',()=>photoDialog.close());
photoDialog.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();showPhoto(photoIndex+1);}if(e.key==='ArrowLeft'){e.preventDefault();showPhoto(photoIndex-1);}});
photoDialog.addEventListener('close',()=>document.body.classList.remove('modal-open'));
for(const modal of [photoDialog,caseDialog])modal.addEventListener('click',e=>{const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close();});

// Roving focus keeps both explorers operable with arrows, Home, End and Tab.
function bindTabs(buttons, onSelect) {
  const items=[...buttons];
  items.forEach((button,index)=>{
    button.addEventListener('click',()=>onSelect(index));
    button.addEventListener('keydown',event=>{
      let next=index;
      if(['ArrowRight','ArrowDown'].includes(event.key)) next=(index+1)%items.length;
      else if(['ArrowLeft','ArrowUp'].includes(event.key)) next=(index-1+items.length)%items.length;
      else if(event.key==='Home') next=0;
      else if(event.key==='End') next=items.length-1;
      else return;
      event.preventDefault();onSelect(next);items[next].focus({preventScroll:Boolean(items[next].closest('.tour-room-list'))});
    });
  });
}
const careTabs=[...document.querySelectorAll('[data-care-index]')];
function selectCare(index) {
  const care=careGuides[index];
  careTabs.forEach((tab,i)=>{tab.setAttribute('aria-selected',String(i===index));tab.tabIndex=i===index?0:-1;});
  document.getElementById('care-panel').setAttribute('aria-labelledby','care-tab-'+index);
  for(const key of ['name','title','intro','fit','recovery','questions'])document.getElementById('care-'+key).textContent=care[key];
  document.querySelector('#care-icon use').setAttribute('href','#'+care.icon);
  document.getElementById('care-steps').replaceChildren(...care.steps.map(text=>{const li=document.createElement('li');li.textContent=text;return li;}));
  const book=document.getElementById('care-book');book.dataset.care=care.name;book.textContent='Discuss '+care.name.toLowerCase();
  const source=document.getElementById('care-source');source.hidden=!care.source;
  if(care.source){source.href=care.source;source.textContent=care.sourceLabel;}
}
bindTabs(careTabs,selectCare);selectCare(0);
let selectedConcern='nervous';
document.querySelectorAll('[data-concern]').forEach(button=>button.addEventListener('click',()=>{
  selectedConcern=button.dataset.concern;
  document.querySelectorAll('[data-concern]').forEach(item=>item.setAttribute('aria-pressed',String(item===button)));
  const concern=concerns[selectedConcern];
  document.getElementById('concern-title').textContent=concern.title;
  document.getElementById('concern-copy').textContent=concern.copy;
  document.getElementById('concern-explore').textContent=concern.action;
}));
document.getElementById('concern-explore').addEventListener('click',()=>{
  const concern=concerns[selectedConcern];
  if(concern.guide!==undefined)selectCare(concern.guide);
  document.getElementById(concern.target||'treatments').scrollIntoView({behavior:reducedMotion.matches?'auto':'smooth',block:'start'});
});
document.getElementById('concern-book').addEventListener('click',()=>{const concern=concerns[selectedConcern];openContact('book',concern.care,concern.comfort||'');});

const tourTabs=[...document.querySelectorAll('[data-tour]')];
const tourDescriptions={
  0:'Steel blue, warm wood and a familiar space at the front desk. Explore the clinic’s real rooms at your own pace.',
  5:'A look inside the consultation room, where patients can raise concerns and discuss their dental care.',
  1:'See the bright treatment room and dental chair before you arrive. Ask the team about any detail you would like explained.',
  2:'Blue seating, warm wood and daylight in the clinic’s waiting lounge.',
  3:'Look for the Skylight Dental Centre sign above Prakash Stores at 90 Madhukunj, Aundh Road.'
};
let selectedRoom=-1;
function selectRoom(index) {
  if(index===selectedRoom)return;
  selectedRoom=index;
  const selected=tourTabs[index],galleryIndex=Number(selected.dataset.tour),item=gallery[galleryIndex];
  tourTabs.forEach((tab,i)=>{tab.setAttribute('aria-selected',String(i===index));tab.tabIndex=i===index?0:-1;});
  document.getElementById('tour-panel').setAttribute('aria-labelledby',selected.id);
  const image=document.getElementById('tour-image');image.src=item.src;image.alt=item.alt;
  const button=document.getElementById('tour-image-button');button.dataset.gallery=String(galleryIndex);button.setAttribute('aria-label','Enlarge photograph: '+selected.querySelector('span').textContent);
  document.getElementById('tour-title').textContent=item.title;
  document.getElementById('tour-description').textContent=tourDescriptions[galleryIndex];
  document.getElementById('tour-count').textContent=`${index+1} / ${tourTabs.length}`;
  const list=selected.parentElement;
  if(list.getAttribute('aria-orientation')==='horizontal')list.scrollTo({left:selected.offsetLeft-list.offsetLeft-(list.clientWidth-selected.clientWidth)/2,behavior:'instant'});
  if(tourTrack.classList.contains('scroll-ready'))fitTourPanel();
}
const tourTrack=document.querySelector('.tour-scroll-track');
const tourPanel=tourTrack.querySelector('.guided-tour');
let tourTop=0,tourTravel=0,tourScrollFrame=0;
function fitTourPanel(){
  const available=innerHeight-tourTop-(innerWidth<=800?106:90);
  const overflow=tourPanel.getBoundingClientRect().height-available;
  if(overflow>0){
    const height=parseFloat(tourTrack.style.getPropertyValue('--tour-image-height'));
    tourTrack.style.setProperty('--tour-image-height',Math.max(100,height-overflow)+'px');
  }
  tourTrack.style.setProperty('--tour-panel-height',tourPanel.getBoundingClientRect().height+'px');
}
function updateTourFromScroll(){
  tourScrollFrame=0;
  if(innerWidth<=800)return;
  const progress=THREE.MathUtils.clamp((tourTop-tourTrack.getBoundingClientRect().top)/tourTravel,0,1);
  selectRoom(Math.round(progress*(tourTabs.length-1)));
}
function configureTour(){
  tourTop=document.querySelector('.header').getBoundingClientRect().height+16;
  const mobile=innerWidth<=800;
  if(mobile){
    tourTrack.classList.remove('scroll-ready');
    tourTrack.style.removeProperty('--tour-panel-height');
    tourTrack.style.removeProperty('--tour-travel');
    tourTrack.style.removeProperty('--tour-image-height');
    return;
  }
  const available=innerHeight-tourTop-(mobile?106:90);
  const imageHeight=Math.max(150,available-(mobile?280:155));
  tourTravel=Math.max(380,innerHeight*.65)*(tourTabs.length-1);
  tourTrack.style.setProperty('--tour-top',tourTop+'px');
  tourTrack.style.setProperty('--tour-image-height',imageHeight+'px');
  tourTrack.style.setProperty('--tour-travel',tourTravel+'px');
  tourTrack.classList.add('scroll-ready');
  fitTourPanel();
  updateTourFromScroll();
}
function chooseRoom(index){
  selectRoom(index);
  if(innerWidth<=800)return;
  const start=scrollY+tourTrack.getBoundingClientRect().top-tourTop;
  window.scrollTo({top:start+tourTravel*index/(tourTabs.length-1),behavior:reducedMotion.matches?'instant':'smooth'});
}
bindTabs(tourTabs,chooseRoom);selectRoom(0);
window.addEventListener('scroll',()=>{if(!tourScrollFrame)tourScrollFrame=requestAnimationFrame(updateTourFromScroll);},{passive:true});
window.addEventListener('resize',configureTour);
configureTour();
document.fonts.ready.then(configureTour);
const explorerBreakpoint=matchMedia('(max-width:800px)');
function setOrientations(){for(const list of document.querySelectorAll('.care-tabs,.tour-room-list'))list.setAttribute('aria-orientation',explorerBreakpoint.matches?'horizontal':'vertical');}
explorerBreakpoint.addEventListener('change',setOrientations);setOrientations();

// A voluntary pause gives the 3D centerpiece a useful, patient-centred interaction.
const calmDialog=document.getElementById('calm-dialog');
let breathTimer=0;
function stopBreathing(){clearTimeout(breathTimer);calmDialog.classList.remove('is-breathing');document.getElementById('breath-instruction').textContent='Ready when you are.';document.getElementById('breath-start').textContent='Start a quiet moment';}
document.querySelectorAll('[data-calm]').forEach(button=>button.addEventListener('click',()=>{
  stopBreathing();calmDialog.showModal();document.body.classList.add('modal-open');window.dispatchEvent(new CustomEvent('skylight:calm',{detail:true}));
}));
document.querySelector('.calm-close').addEventListener('click',()=>calmDialog.close());
calmDialog.addEventListener('close',()=>{stopBreathing();document.body.classList.remove('modal-open');window.dispatchEvent(new CustomEvent('skylight:calm',{detail:false}));});
document.getElementById('breath-start').addEventListener('click',()=>{
  stopBreathing();const circle=calmDialog.querySelector('.breath-circle');circle.style.animation='none';void circle.offsetHeight;circle.style.animation='';calmDialog.classList.add('is-breathing');
  document.getElementById('breath-start').textContent='Start again';let cycle=0;
  function inhale(){document.getElementById('breath-instruction').textContent='Breathe in, gently.';breathTimer=setTimeout(()=>{document.getElementById('breath-instruction').textContent='And breathe out, at your own pace.';breathTimer=setTimeout(()=>{cycle++;if(cycle<3)inhale();else{calmDialog.classList.remove('is-breathing');document.getElementById('breath-instruction').textContent='A little more space. Take all the time you need.';}},6000);},4000);}
  inhale();
});
const dock=document.querySelector('.contact-dock');
if('IntersectionObserver' in window){new IntersectionObserver(entries=>{const show=!entries[0].isIntersecting;dock.hidden=!show;document.body.classList.toggle('dock-visible',show);},{threshold:0}).observe(document.querySelector('.hero'));}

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
  let manualPause=false,calmPause=false,visible=true,last=0,rotation=-.5,px=0,py=0,tiltX=0,tiltY=0;
  // Keep a keyboard-accessible motion control without a visible overlay icon.
  const setMotionUI=()=>{const paused=manualPause||reducedMotion.matches||calmPause;motionButton.setAttribute('aria-label',paused?'Resume tooth motion':'Pause tooth motion');motionButton.setAttribute('aria-pressed',String(paused));motionButton.textContent=paused?'Resume motion':'Pause motion';motionButton.disabled=reducedMotion.matches||calmPause;};
  setMotionUI();motionButton.addEventListener('click',()=>{manualPause=!manualPause;setMotionUI();});
  reducedMotion.addEventListener('change',()=>{px=0;py=0;tiltX=0;tiltY=0;model.position.set(0,.08,0);setMotionUI();});
  window.addEventListener('skylight:calm',event=>{calmPause=Boolean(event.detail);setMotionUI();});
  const hero=document.querySelector('.hero');
  const resetPointer=()=>{px=0;py=0;};
  hero.addEventListener('pointermove',e=>{
    if(reducedMotion.matches||manualPause||calmPause)return;
    const rect=e.pointerType==='touch'?stage.getBoundingClientRect():hero.getBoundingClientRect();
    const width=e.pointerType==='touch'?rect.width:rect.width;
    const height=e.pointerType==='touch'?rect.height:rect.height;
    px=THREE.MathUtils.clamp((e.clientX-rect.left)/width*2-1,-1,1);
    py=THREE.MathUtils.clamp((e.clientY-rect.top)/height*2-1,-1,1);
  },{passive:true});
  hero.addEventListener('pointerleave',resetPointer);
  stage.addEventListener('pointerup',()=>{if(matchMedia('(pointer:coarse)').matches)setTimeout(resetPointer,450);});
  window.addEventListener('blur',resetPointer);
  const visibilityObserver=new IntersectionObserver(es=>{visible=es[0].isIntersecting;},{threshold:0});visibilityObserver.observe(stage);
  document.addEventListener('visibilitychange',()=>{last=0;});
  function frame(now){requestAnimationFrame(frame);const dt=last?Math.min((now-last)/1000,.05):0;last=now;if(!visible||document.hidden)return;
    if(!manualPause&&!reducedMotion.matches&&!calmPause){
      rotation+=dt*Math.PI*2/20;
      const ease=1-Math.exp(-dt*6);
      tiltX+=(py-tiltX)*ease;tiltY+=(px-tiltY)*ease;
      model.rotation.set(.06+tiltX*.24,rotation+tiltY*.38,-.13-tiltY*.055);
      model.position.set(tiltY*.22,.08-tiltX*.14,0);
    }
    renderer.render(scene,camera);
  }requestAnimationFrame(frame);
  renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();stage.classList.remove('loaded');});
  renderer.domElement.addEventListener('webglcontextrestored',()=>{resize();stage.classList.add('loaded');});
  window.__skylight={renderer,scene,camera,model,mesh:tooth,pause:()=>{manualPause=true;setMotionUI();}};
} catch(error) {
  host.replaceChildren(); motionButton.hidden=true;
  console.warn('3D rendering unavailable. Showing the porcelain tooth illustration.',error);
}
