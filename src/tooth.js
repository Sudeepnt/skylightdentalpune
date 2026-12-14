import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');

export async function setupTooth(){
const stage=document.querySelector('.tooth-stage');
if(!stage||stage.dataset.initialized)return;
stage.dataset.initialized='true';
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
  const response=await fetch(__TOOTH_GEOMETRY_URL__);
  if(!response.ok)throw new Error('Tooth geometry unavailable');
  const bytes=await response.arrayBuffer();
  if(!stage.isConnected){renderer.dispose();host.replaceChildren();delete stage.dataset.initialized;return;}
  const header=new Uint32Array(bytes,0,2),vertices=header[0],indices=header[1];
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.BufferAttribute(new Float32Array(bytes,8,vertices*3),3));
  geometry.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(bytes,8+vertices*12,vertices*3),3));
  geometry.setIndex(new THREE.BufferAttribute(new Uint32Array(bytes,8+vertices*24,indices),1));
  const tooth=new THREE.Mesh(geometry,porcelain);tooth.castShadow=true;tooth.frustumCulled=false;model.add(tooth);scene.add(model);
  model.position.y=.08; model.rotation.set(.06,-.5,-.13);
  scene.add(new THREE.AmbientLight(0xe8f0f5,1.35));
  const key=new THREE.DirectionalLight(0xffe8ce,4.2); key.position.set(-3,5,4);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.camera.left=-3;key.shadow.camera.right=3;key.shadow.camera.top=3;key.shadow.camera.bottom=-3;key.shadow.normalBias=.02;key.shadow.bias=-.0001;key.shadow.radius=5;scene.add(key);
  const fill=new THREE.DirectionalLight(0xf1f7ff,1.8);fill.position.set(3,2,4);scene.add(fill);
  const rim=new THREE.DirectionalLight(0x5c99c8,3.8);rim.position.set(3,1,-3);scene.add(rim);
  const shadowCanvas=document.createElement('canvas');shadowCanvas.width=128;shadowCanvas.height=128;
  const ctx=shadowCanvas.getContext('2d');const g=ctx.createRadialGradient(64,64,1,64,64,63);g.addColorStop(0,'rgba(37,72,97,.25)');g.addColorStop(.35,'rgba(37,72,97,.11)');g.addColorStop(1,'rgba(37,72,97,0)');ctx.fillStyle=g;ctx.fillRect(0,0,128,128);
  const shadow=new THREE.Mesh(new THREE.PlaneGeometry(3.4,2.6),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(shadowCanvas),transparent:true,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.position.y=-1.91;scene.add(shadow);
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(30,30),new THREE.ShadowMaterial({opacity:.015}));floor.rotation.x=-Math.PI/2;floor.position.y=-1.93;floor.receiveShadow=true;scene.add(floor);
  let manualPause=false,visible=true,last=0,rotation=-.5,px=0,py=0,tiltX=0,tiltY=0,frameId=0;
  function queueFrame(){if(!frameId&&host.isConnected&&visible&&!document.hidden&&!manualPause&&!reducedMotion.matches)frameId=requestAnimationFrame(frame);}
  function resize(){const {width,height}=host.getBoundingClientRect();if(!width||!height)return;renderer.setSize(width,height);camera.aspect=width/height;camera.updateProjectionMatrix();renderer.render(scene,camera);queueFrame();}
  const ro=new ResizeObserver(resize);ro.observe(host);resize();stage.classList.add('loaded');
  // Keep a keyboard-accessible motion control without a visible overlay icon.
  const setMotionUI=()=>{const paused=manualPause||reducedMotion.matches;motionButton.setAttribute('aria-label',paused?'Resume tooth motion':'Pause tooth motion');motionButton.setAttribute('aria-pressed',String(paused));motionButton.textContent=paused?'Resume motion':'Pause motion';motionButton.disabled=reducedMotion.matches;};
  setMotionUI();motionButton.addEventListener('click',()=>{manualPause=!manualPause;setMotionUI();renderer.render(scene,camera);queueFrame();});
  reducedMotion.addEventListener('change',()=>{px=0;py=0;tiltX=0;tiltY=0;model.position.set(0,.08,0);setMotionUI();renderer.render(scene,camera);queueFrame();});
  const hero=document.querySelector('.hero');
  const resetPointer=()=>{px=0;py=0;};
  const trackPointer=e=>{
    if(reducedMotion.matches||manualPause)return;
    const rect=e.pointerType==='touch'?stage.getBoundingClientRect():hero.getBoundingClientRect();
    const {width,height}=rect;
    px=THREE.MathUtils.clamp((e.clientX-rect.left)/width*2-1,-1,1);
    py=THREE.MathUtils.clamp((e.clientY-rect.top)/height*2-1,-1,1);
  };
  hero.addEventListener('pointermove',trackPointer,{passive:true});
  stage.addEventListener('pointerdown',trackPointer,{passive:true});
  hero.addEventListener('pointerleave',event=>{if(event.pointerType!=='touch')resetPointer();});
  stage.addEventListener('pointercancel',resetPointer,{passive:true});
  stage.addEventListener('pointerup',()=>{if(matchMedia('(pointer:coarse)').matches)setTimeout(resetPointer,450);});
  window.addEventListener('blur',resetPointer);
  const visibilityObserver=new IntersectionObserver(es=>{visible=es[0].isIntersecting;if(!visible){cancelAnimationFrame(frameId);frameId=0;last=0;}else queueFrame();},{threshold:0});visibilityObserver.observe(stage);
  document.addEventListener('visibilitychange',()=>{last=0;if(document.hidden){cancelAnimationFrame(frameId);frameId=0;}else queueFrame();});
  function frame(now){frameId=0;const dt=last?Math.min((now-last)/1000,.05):0;last=now;if(!host.isConnected||!visible||document.hidden)return;
    if(!manualPause&&!reducedMotion.matches){
      rotation+=dt*Math.PI*2/20;
      const ease=1-Math.exp(-dt*6);
      tiltX+=(py-tiltX)*ease;tiltY+=(px-tiltY)*ease;
      model.rotation.set(.06+tiltX*.24,rotation+tiltY*.38,-.13-tiltY*.055);
      model.position.set(tiltY*.22,.08-tiltX*.14,0);
    }
    renderer.render(scene,camera);queueFrame();
  }queueFrame();
  renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();stage.classList.remove('loaded');});
  renderer.domElement.addEventListener('webglcontextrestored',()=>{resize();stage.classList.add('loaded');});
  window.__skylight={renderer,scene,camera,model,mesh:tooth,pause:()=>{manualPause=true;setMotionUI();}};
} catch(error) {
  host.replaceChildren(); motionButton.hidden=true;
  console.warn('3D rendering unavailable. Showing the porcelain tooth illustration.',error);
}

}
