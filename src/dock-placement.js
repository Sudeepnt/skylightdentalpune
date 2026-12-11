// Reserve only the bar's actual height and anchor it at the page end.
export function placeContactDock(dock){
  if(!dock)return;
  const slot=document.createElement('div');
  slot.className='contact-dock-slot';
  dock.before(slot);slot.append(dock);
  const update=()=>{
    if(!dock.hidden){
      const height=dock.getBoundingClientRect().height;
      if(height)slot.style.setProperty('--contact-bar-height',`${height}px`);
    }
    dock.classList.toggle('at-page-end',slot.getBoundingClientRect().bottom<=innerHeight+1);
  };
  let frame=0;
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(()=>{frame=0;update();});};
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',schedule);
  new ResizeObserver(schedule).observe(dock);
  new MutationObserver(schedule).observe(dock,{attributes:true,attributeFilter:['hidden']});
  update();
}
