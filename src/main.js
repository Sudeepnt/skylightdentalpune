import {setupGallery} from './gallery.js';
import {setupNavigation} from './navigation.js';
import {setupPageRouting} from './page-routing.js';
import {placeContactDock} from './dock-placement.js';

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const navigation=setupNavigation();
document.getElementById('year').textContent = new Date().getFullYear();
// The current chapter is underlined as visitors move down the homepage.
const sectionToNav={
  home:'home','vision-mission':'direction',about:'about',doctors:'doctors','meet-akash':'doctors','meet-deepa':'doctors','care-philosophy':'about',services:'services',
  clinic:'infrastructure',visit:'contact-us'
};
let navTargets=[];
const navItems=[...document.querySelectorAll('.site-menu [data-nav],.desktop-links [data-nav]')];
let navFrame=0;
function updateActiveNav(){
  navFrame=0;let current=document.body.dataset.page?.split('/')[0]||'home';const line=(document.querySelector('.header').getBoundingClientRect().bottom+36);
  for(const [section,nav] of navTargets)if(section.getBoundingClientRect().top<=line)current=nav;
  for(const link of navItems){if(link.dataset.nav===current)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');}
}
addEventListener('scroll',()=>{if(!navFrame)navFrame=requestAnimationFrame(updateActiveNav);},{passive:true});
addEventListener('resize',updateActiveNav);updateActiveNav();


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
  dialog.showModal();dialog.querySelector('.booking-body').scrollTop=0; document.body.classList.add('modal-open');
}
document.addEventListener('click',event=>{
 const button=event.target.closest('[data-book],[data-whatsapp],[data-treatment]');
 if(!button)return;
 if(button.hasAttribute('data-book'))openContact('book',button.dataset.care,button.dataset.comfort||'');
 else if(button.hasAttribute('data-whatsapp'))openContact('whatsapp');
 else openContact('treatment',button.dataset.treatment);
});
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

setupGallery();

const dock=document.querySelector('.contact-dock');
placeContactDock(dock);
let toothModule;
function activateTooth(){
 const stage=document.querySelector('.tooth-stage');
 if(!stage||stage.dataset.initialized)return;
 // Paint the resting illustration and working navigation before starting WebGL.
 requestAnimationFrame(()=>requestAnimationFrame(()=>{
  if(!stage.isConnected)return;
  toothModule ||= import('./tooth.js');
  toothModule.then(module=>{if(stage.isConnected)return module.setupTooth();}).catch(()=>{});
 }));
}
let dockObserver=null,revealObserver=null;
function activatePage(){
 dockObserver?.disconnect();revealObserver?.disconnect();
 navTargets=[...document.querySelectorAll('main section[id]')]
  .map(section=>[section,sectionToNav[section.id]]).filter(([,nav])=>nav);
 if(document.body.dataset.page)navTargets=[];
 updateActiveNav();
 const cover=document.querySelector('.hero,.page-cover');
 if(cover&&'IntersectionObserver' in window){
  dockObserver=new IntersectionObserver(entries=>{const show=!entries[0].isIntersecting;dock.hidden=!show;document.body.classList.toggle('dock-visible',show);},{threshold:0});
  dockObserver.observe(cover);
 }else{dock.hidden=false;document.body.classList.add('dock-visible');}
 if(!reducedMotion.matches&&'IntersectionObserver' in window){
  document.documentElement.classList.add('js-motion');
  revealObserver=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.remove('waiting');e.target.classList.add('visible');revealObserver.unobserve(e.target);}}),{threshold:.08});
  document.querySelectorAll('main .reveal:not(.visible)').forEach(el=>{el.classList.add('waiting');revealObserver.observe(el);});
 }
 activateTooth();
}
setupPageRouting({activatePage,closeNavigation:()=>navigation.close(false)});
