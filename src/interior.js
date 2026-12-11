import {placeContactDock} from './dock-placement.js';
const navToggle=document.querySelector('.menu-button');
const navLinks=document.querySelector('.nav-links');
navToggle?.addEventListener('click',()=>{const open=navToggle.getAttribute('aria-expanded')!=='true';navToggle.setAttribute('aria-expanded',String(open));navToggle.setAttribute('aria-label',open?'Close navigation':'Open navigation');navLinks.classList.toggle('open',open);});
const page=document.body.dataset.page;
const currentKey={about:'about',doctors:'doctors',services:'services',infrastructure:'infrastructure','patient-stories':'stories',blogs:'blogs','contact-us':'contact-us'}[page];
for(const link of document.querySelectorAll('.nav-links [data-nav]'))if(link.dataset.nav===currentKey)link.setAttribute('aria-current','page');
if(page==='contact')document.querySelector('.nav>.button')?.setAttribute('aria-current','page');
document.getElementById('year').textContent=new Date().getFullYear();
const dialog=document.getElementById('contact-dialog');
const appointmentForm=document.getElementById('appointment-form');
function syncDate(){const now=new Date();const value=`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;appointmentForm.elements.date.min=value;if(!appointmentForm.elements.date.value||appointmentForm.elements.date.value<value)appointmentForm.elements.date.value=value;}
function openContact(button){syncDate();document.getElementById('dialog-description').textContent='Your ₹500 consultation is a chance to discuss your concerns and understand the next step.';document.querySelector('#appointment-form [name=service]').value=button.dataset.care||'General consultation';document.querySelector('#appointment-form [name=comfort]').value=button.dataset.comfort||'';dialog.showModal();dialog.querySelector('.booking-body').scrollTop=0;document.body.classList.add('modal-open');}
for(const button of document.querySelectorAll('[data-book]'))button.addEventListener('click',()=>openContact(button));
dialog.querySelector('.dialog-close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('close',()=>document.body.classList.remove('modal-open'));
dialog.addEventListener('click',e=>{const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();});
syncDate();
appointmentForm.addEventListener('submit',e=>{e.preventDefault();if(!appointmentForm.reportValidity())return;const f=new FormData(appointmentForm);const note=f.get('comfort')?`\nA note for the team: ${f.get('comfort')}`:'';const message=`Hello Skylight Dental Centre, I’d like to request an appointment.\n\nName: ${String(f.get('name')).trim()}\nCare: ${f.get('service')}\nPreferred date: ${f.get('date')}\nPreferred time: ${f.get('time')}${note}\n\nPlease confirm availability. Thank you.`;window.open('https://wa.me/917875954448?text='+encodeURIComponent(message),'_blank','noopener,noreferrer');document.getElementById('booking-status').textContent='Continue in WhatsApp to send your request. Your visit is booked only after the clinic confirms.';});
if(!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.remove('waiting');entry.target.classList.add('visible');observer.unobserve(entry.target);}}),{threshold:.08});for(const element of document.querySelectorAll('.reveal')){element.classList.add('waiting');observer.observe(element);}}

// Keep the appointment form within reach after the page introduction.
const dock=document.querySelector('.contact-dock');
placeContactDock(dock);
const cover=document.querySelector('.page-cover');
if(dock&&cover&&'IntersectionObserver' in window){
 new IntersectionObserver(entries=>{const show=!entries[0].isIntersecting;dock.hidden=!show;document.body.classList.toggle('dock-visible',show);},{threshold:0}).observe(cover);
}else if(dock){dock.hidden=false;document.body.classList.add('dock-visible');}
