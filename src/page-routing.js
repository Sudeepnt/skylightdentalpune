// Keep the shared site shell alive; only the main content changes between pages.
const manifest=JSON.parse(document.getElementById('page-manifest')?.textContent||'{}');
const routes=new Set(Object.keys(manifest));
const pathKey=path=>path==='/'?path:path.replace(/\/$/,'')+'/';

export function setupPageRouting({activatePage,closeNavigation}){
 const cache=new Map(),inflight=new Map();
 const loadPage=path=>{
  if(cache.has(path))return Promise.resolve(cache.get(path));
  if(inflight.has(path))return inflight.get(path);
  const task=(async()=>{
   try{
    let response=await fetch(manifest[path]||path);
    if(!response.ok&&manifest[path])response=await fetch(path,{headers:{Accept:'text/html'}});
    if(!response.ok)throw new Error('Page unavailable');
    const type=response.headers.get('content-type')||'';
    const html=type.includes('application/json')?(await response.json()).html:await response.text();
    const parsed=new DOMParser().parseFromString(html,'text/html');
    const main=parsed.getElementById('main');
    if(!main)throw new Error('Missing page content');
    const next={main:document.adoptNode(main),title:parsed.title,
     description:parsed.querySelector('meta[name="description"]')?.content||'',
     seo:[...parsed.head.querySelectorAll('link[rel=canonical],meta[property^="og:"],script[data-page-schema]')].map(n=>document.importNode(n,true)),page:parsed.body.dataset.page||''};
    cache.set(path,next);return next;
   }finally{inflight.delete(path);}
  })();
  inflight.set(path,task);return task;
 };
 let activePath=pathKey(location.pathname),requestId=0,pageAnimation=null;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const status=document.createElement('div');
 status.className='page-navigation-status';status.setAttribute('role','status');status.hidden=true;
 document.body.append(status);
 const remember=()=>{
  const previous=cache.get(activePath);
  cache.set(activePath,{main:document.getElementById('main'),title:document.title,
   description:document.querySelector('meta[name="description"]').content,
   page:document.body.dataset.page||'',seo:[...document.head.querySelectorAll('link[rel=canonical],meta[property^="og:"],script[data-page-schema]')].map(n=>n.cloneNode(true)),...previous});
 };
 remember();
 history.scrollRestoration='manual';
 history.replaceState({...history.state,skylight:true,scrollY},'',location.href);
 const savePosition=()=>history.replaceState({...history.state,skylight:true,scrollY},'',location.href);
 const scrollToDestination=(url,position)=>{
  let target=null;
  if(url.hash){try{target=document.getElementById(decodeURIComponent(url.hash.slice(1)));}catch{}}
  if(typeof position==='number')window.scrollTo({top:position,behavior:'instant'});
  else if(target)target.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});
  else window.scrollTo({top:0,behavior:'instant'});
  const focusTarget=target||document.querySelector('main h1')||document.getElementById('main');
  focusTarget?.setAttribute('tabindex','-1');focusTarget?.focus({preventScroll:true});
 };
 async function navigate(url,{pop=false,position}={}){
  const id=++requestId,nextPath=pathKey(url.pathname);
  pageAnimation?.cancel();
  const drawerClosed=closeNavigation();status.hidden=true;
  if(!pop)savePosition();
  if(nextPath===activePath){
   await drawerClosed;if(id!==requestId)return;
   document.getElementById('main').removeAttribute('aria-busy');
   if(!pop&&url.href!==location.href)history.pushState({skylight:true},'',url);
   scrollToDestination(url,position);return;
  }
  document.getElementById('main').setAttribute('aria-busy','true');
  const statusTimer=setTimeout(()=>{if(id===requestId){status.textContent='Opening page…';status.hidden=false;}},450);
  try{
   const next=await loadPage(nextPath);
   clearTimeout(statusTimer);status.hidden=true;
   await drawerClosed;
   if(id!==requestId)return;
   const previous=document.getElementById('main');
   if(!reduced.matches){
    pageAnimation=previous.animate([{opacity:1},{opacity:0}],{duration:80,easing:'ease-out'});
    await pageAnimation.finished.catch(()=>{});
   }
   if(id!==requestId)return;
   document.getElementById('main').removeAttribute('aria-busy');
   next.main.removeAttribute('aria-busy');
   document.getElementById('main').replaceWith(next.main);
   activePath=nextPath;
   if(next.page)document.body.dataset.page=next.page;else delete document.body.dataset.page;
   document.title=next.title;
   document.head.querySelectorAll('link[rel=canonical],meta[property^="og:"],script[data-page-schema]').forEach(n=>n.remove());
   next.seo?.forEach(n=>document.head.append(n.cloneNode(true)));
   document.querySelector('meta[name="description"]').content=next.description;
   if(!pop)history.pushState({skylight:true},'',url);
   status.hidden=true;
   activatePage();scrollToDestination(url,position);
   if(!reduced.matches)pageAnimation=next.main.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'translateY(0)'}],{duration:220,easing:'cubic-bezier(.2,.65,.3,1)'});
  }catch{
   clearTimeout(statusTimer);
   if(id!==requestId)return;
   document.getElementById('main').removeAttribute('aria-busy');
   status.replaceChildren(document.createTextNode('Unable to open that page. '));
   const retry=document.createElement('a');retry.href=url.href;retry.textContent='Try again';status.append(retry);status.hidden=false;
  }
 }
 // Load only destinations the visitor shows interest in, with one shared request.
 const prefetch=event=>{
  if(navigator.connection?.saveData||navigator.connection?.effectiveType==='2g')return;
  const link=event.target.closest?.('a[href]');
  if(!link||link.hasAttribute('download')||(link.target&&link.target!=='_self'))return;
  const url=new URL(link.href,location.href),path=pathKey(url.pathname);
  if(url.origin===location.origin&&routes.has(path)&&path!==activePath)loadPage(path).catch(()=>{});
 };
 document.addEventListener('pointerover',prefetch,{passive:true});
 document.addEventListener('focusin',prefetch);
 document.addEventListener('pointerdown',prefetch,{passive:true});
 document.addEventListener('click',event=>{
  if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  const link=event.target.closest('a[href]');
  if(!link||link.hasAttribute('download')||(link.target&&link.target!=='_self'))return;
  const url=new URL(link.href,location.href);
  if(url.origin!==location.origin||!routes.has(pathKey(url.pathname)))return;
  event.preventDefault();navigate(url);
 });
 addEventListener('popstate',event=>navigate(new URL(location.href),{pop:true,position:event.state?.scrollY}));
 activatePage();
}
