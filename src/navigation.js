export function setupNavigation(){
 const navToggle=document.querySelector('.menu-button');
 const navLinks=document.getElementById('nav-links');
 const closeButton=document.querySelector('.menu-close');
 const scrim=document.querySelector('.menu-scrim');
 let returnFocus=null;
 const close=(restoreFocus=true)=>{
  if(navLinks.hidden)return;
  navLinks.hidden=true;scrim.hidden=true;
  document.body.classList.remove('navigation-open');
  navToggle.setAttribute('aria-expanded','false');
  navToggle.setAttribute('aria-label','Open navigation');
  if(restoreFocus&&returnFocus?.isConnected)returnFocus.focus({preventScroll:true});
 };
 const open=()=>{
  returnFocus=document.activeElement;
  navLinks.hidden=false;scrim.hidden=false;
  document.body.classList.add('navigation-open');
  navToggle.setAttribute('aria-expanded','true');
  navToggle.setAttribute('aria-label','Close navigation');
  closeButton.focus({preventScroll:true});
 };
 navToggle.addEventListener('click',()=>navLinks.hidden?open():close());
 closeButton.addEventListener('click',()=>close());
 scrim.addEventListener('click',()=>close());
 navLinks.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>close(false)));
 navLinks.querySelectorAll('[data-book]').forEach(button=>button.addEventListener('click',()=>close(false)));
 document.addEventListener('keydown',event=>{
  if(navLinks.hidden)return;
  if(event.key==='Escape'){event.preventDefault();close();return;}
  if(event.key!=='Tab')return;
  const items=[...navLinks.querySelectorAll('a[href],button:not([disabled])')].filter(item=>item.getClientRects().length);
  const first=items[0],last=items.at(-1);
  if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
  else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
 });
 return {navToggle,navLinks,close};
}
