import {clinicMapsUrl} from './clinic-location.js';

export function googleFeedbackLink(){
 const stars=Array.from({length:5},()=>'<svg viewBox="0 0 24 24" focusable="false"><path d="m12 3 2.78 5.64L21 9.55l-4.5 4.39 1.06 6.2L12 17.21l-5.56 2.93 1.06-6.2L3 9.55l6.22-.91L12 3Z"/></svg>').join('');
 return `<section class="google-reviews section" id="reviews" aria-labelledby="google-reviews-title"><div class="container google-reviews-layout"><div class="google-reviews-copy"><p class="eyebrow">PUBLIC FEEDBACK</p><h2 id="google-reviews-title">Skylight Dental Centre<br><em>on Google.</em></h2><p>View the clinic’s Google profile and read publicly shared reviews.</p><span class="feedback-stars" aria-hidden="true">${stars}</span></div><a class="button outline" href="${clinicMapsUrl}" target="_blank" rel="noopener noreferrer" aria-label="View Skylight Dental Centre’s Google profile and reviews (opens in a new tab)">View profile &amp; reviews <span aria-hidden="true">↗</span></a></div></section>`;
}

export const serviceGroups=[
 {slug:'prevent',name:'Prevent',icon:'i-shield',intro:'Routine check-ups and everyday oral health.',image:'founder-deepa-concept',imageNote:'Illustrative concept photograph',focus:['Routine dental check-ups','Oral health conversations','Personalised care planning'],service:'General consultation'},
 {slug:'restore',name:'Restore',icon:'i-tooth',intro:'Care for teeth that need attention.',image:'treatment-room',focus:['Restorative care','Assessment of damaged teeth','A plan explained by your dentist'],service:'Restorative care'},
 {slug:'rehabilitate',name:'Rehabilitate',icon:'i-implant',intro:'Discuss function, comfort and oral rehabilitation.',image:'founder-akash-equipment',imageNote:'AI-assisted concept photograph',focus:['Dental implants','Prosthodontics and dentures','Full oral rehabilitation'],service:'Prosthodontics & dentures'},
 {slug:'enhance',name:'Enhance',icon:'i-smile',intro:'Explore your smile and alignment concerns.',image:'founder-akash-equipment',imageNote:'AI-assisted concept photograph',focus:['Cosmetic dentistry','Orthodontics','A personalised conversation about your smile'],service:'Cosmetic dentistry'}
];
export function serviceOverview({home=false}={}){
 return `<section class="service-showcase section" id="services"><div class="container"><div class="visual-section-heading"><p class="eyebrow">PREVENT · RESTORE · REHABILITATE · ENHANCE</p><h2>Care for every<br><em>part of your smile.</em></h2><p>From a routine check-up to oral rehabilitation, start with what matters to you.</p></div><div class="service-choice-grid">${serviceGroups.map(c=>`<a class="service-choice" href="/services/${c.slug}/"><span class="service-choice-art"><svg viewBox="0 0 32 36" aria-hidden="true"><use href="#${c.icon}"/></svg></span><span class="service-choice-copy"><h3>${c.name}</h3><p>${c.intro}</p><span class="service-choice-link">Explore ${c.name.toLowerCase()}</span></span></a>`).join('')}</div>${home?'<div class="section-action"><a class="button outline" href="/services/">Explore our services</a></div>':''}</div></section>`;
}
const clinicPhotos=[
 {asset:'treatment-room',label:'Treatment room',index:1,alt:'The dental chair and equipment at Skylight Dental Centre'},
 {asset:'reception',label:'Reception',index:0,alt:'Skylight Dental Centre reception with steel-blue panels and warm wood'},
 {asset:'lounge',label:'Waiting lounge',index:2,alt:'Blue lounge seating inside Skylight Dental Centre'},
 {asset:'entrance',label:'The entrance',index:3,alt:'The entrance to Skylight Dental Centre in Range Hills'},
 {asset:'waiting-area',label:'A place to settle in',index:4,alt:'Another view of the Skylight Dental Centre waiting area'}
];
export function clinicGallery(){
 return `<section class="clinic-collage section" id="clinic"><div class="container"><div class="visual-section-heading"><p class="eyebrow">TAKE A LOOK AROUND</p><h2>A little familiar.<br><em>Before your first visit.</em></h2><p>The actual spaces at Skylight Dental Centre, Range Hills.</p></div><div class="clinic-collage-grid">${clinicPhotos.map(p=>`<figure><button type="button" class="gallery-open clinic-collage-photo" data-gallery="${p.index}" aria-label="Enlarge photograph of ${p.label.toLowerCase()}"><img src="asset:${p.asset}" alt="${p.alt}" width="1200" height="800" loading="lazy"><span class="clinic-collage-caption">${p.label}<span aria-hidden="true">+</span></span></button></figure>`).join('')}</div><p class="photo-source-note">Actual clinic photographs from the clinic’s Google Business listing. <a href="https://share.google/rTUgECoDaGjJ9WEht" target="_blank" rel="noopener noreferrer">View the listing</a></p></div></section>`;
}
export function imageSplit({label,title,copy,image,alt,reverse=false,action='',note=''}){
 return `<section class="editorial-split section${reverse?' editorial-split-reverse':''}"><div class="container editorial-split-grid"><div class="editorial-split-copy"><p class="eyebrow">${label}</p><h2>${title}</h2>${copy}${action}</div><figure><img src="asset:${image}" alt="${alt}" width="1100" height="1000" loading="lazy">${note?`<figcaption>${note}</figcaption>`:''}</figure></div></section>`;
}
