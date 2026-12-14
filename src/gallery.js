export function setupGallery(){
 const data=document.getElementById('gallery-data');
 const dialog=document.getElementById('photo-dialog');
 if(!data||!dialog)return;
 const photographs=JSON.parse(data.textContent);
 let index=0,opener=null;
 const show=(next)=>{
  index=(next+photographs.length)%photographs.length;
  const photo=photographs[index],image=document.getElementById('lightbox-image');
  image.src=photo.src;image.alt=photo.alt;
  document.getElementById('photo-title').textContent=photo.title;
  document.getElementById('photo-count').textContent=`${index+1} / ${photographs.length}`;
 };
 document.addEventListener('click',event=>{
  const button=event.target.closest('.gallery-open');
  if(!button)return;
  opener=button;show(Number(button.dataset.gallery));dialog.showModal();document.body.classList.add('modal-open');
 });
 document.getElementById('photo-previous').addEventListener('click',()=>show(index-1));
 document.getElementById('photo-next').addEventListener('click',()=>show(index+1));
 dialog.querySelector('.photo-close').addEventListener('click',()=>dialog.close());
 dialog.addEventListener('keydown',event=>{
  if(event.key==='ArrowRight'){event.preventDefault();show(index+1);}
  if(event.key==='ArrowLeft'){event.preventDefault();show(index-1);}
 });
 dialog.addEventListener('close',()=>{document.body.classList.remove('modal-open');opener?.focus({preventScroll:true});});
 dialog.addEventListener('click',event=>{const rect=dialog.getBoundingClientRect();if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)dialog.close();});
 // Fetch the full photograph only when the viewer is opened.
}
