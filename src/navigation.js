export function setupNavigation(){
 const navToggle=document.querySelector('.menu-button');
 const navLinks=document.getElementById('nav-links');
 const closeButton=document.querySelector('.menu-close');
 const scrim=document.querySelector('.menu-scrim');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let returnFocus=null,closing=null,finishClose=null,animations=[];
 const cancelAnimations=()=>{animations.forEach(a=>a.cancel());animations=[];};
 const close=(restoreFocus=true)=>{
  if(closing)return closing;
  if(navLinks.hidden)return Promise.resolve();
  cancelAnimations();
  navToggle.setAttribute('aria-expanded','false');
  navToggle.setAttribute('aria-label','Open navigation');
  navLinks.inert=true;
  if(restoreFocus&&returnFocus?.isConnected)returnFocus.focus({preventScroll:true});
  closing=new Promise(resolve=>{finishClose=resolve;});
  const pending=closing;
  const finish=()=>{
   navLinks.hidden=true;scrim.hidden=true;navLinks.inert=false;
   document.body.classList.remove('navigation-open');
   cancelAnimations();finishClose?.();closing=null;finishClose=null;
  };
  if(reduced.matches){finish();return pending;}
  const drawer=navLinks.animate([{transform:'translateX(0)'},{transform:'translateX(-102%)'}],{duration:300,easing:'cubic-bezier(.4,0,.2,1)',fill:'forwards'});
  const shade=scrim.animate([{opacity:1},{opacity:0}],{duration:280,easing:'ease',fill:'forwards'});
  animations=[drawer,shade];drawer.finished.then(finish).catch(()=>{});
  return pending;
 };
 const open=()=>{
  cancelAnimations();finishClose?.();closing=null;finishClose=null;
  returnFocus=document.activeElement;
  navLinks.hidden=false;scrim.hidden=false;navLinks.inert=false;
  document.body.classList.add('navigation-open');
  navToggle.setAttribute('aria-expanded','true');
  navToggle.setAttribute('aria-label','Close navigation');
  if(!reduced.matches)animations=[
   navLinks.animate([{transform:'translateX(-102%)'},{transform:'translateX(0)'}],{duration:360,easing:'cubic-bezier(.2,.75,.25,1)'}),
   scrim.animate([{opacity:0},{opacity:1}],{duration:300,easing:'ease'})
  ];
  closeButton.focus({preventScroll:true});
 };
 navToggle.addEventListener('click',()=>navToggle.getAttribute('aria-expanded')==='true'?close():open());
 closeButton.addEventListener('click',()=>close());
 scrim.addEventListener('click',()=>close());
 navLinks.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>close(false)));
 navLinks.querySelectorAll('[data-book]').forEach(button=>button.addEventListener('click',()=>close(false)));
 document.addEventListener('keydown',event=>{
  if(navLinks.hidden||closing)return;
  if(event.key==='Escape'){event.preventDefault();close();return;}
  if(event.key!=='Tab')return;
  const items=[...navLinks.querySelectorAll('a[href],button:not([disabled])')].filter(item=>item.getClientRects().length);
  const first=items[0],last=items.at(-1);
  if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
  else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
 });
 const desktop=matchMedia('(min-width:1100px)');
 desktop.addEventListener('change',event=>{
  if(event.matches&&!navLinks.hidden){
   const moveFocus=navLinks.contains(document.activeElement);
   close(false);
   if(moveFocus)document.querySelector('.desktop-links a')?.focus({preventScroll:true});
  }
 });
 return {navToggle,navLinks,close};
}
