// Verified directly from the clinic's supplied Google listing on 13 Dec 2026.
// A business ID identifies the clinic; an address search may select a neighbour.
export const clinicFeatureId='0x3bc2bf85c9bbddbb:0xabebfdf4e8ada9cf';
export const clinicMapsUrl='https://www.google.com/maps?cid=12388274428330224079';

export function assertClinicLocation(html,{requireMap=false}={}){
  const maps=[...html.matchAll(/<iframe\b[^>]*\bclass="[^"]*\blive-map\b[^"]*"[^>]*>/g)];
  if(requireMap&&maps.length!==1)throw new Error('Expected one verified Skylight clinic map.');
  for(const [frame] of maps){
    const source=frame.match(/\bsrc="([^"]+)"/)?.[1];
    if(!source)throw new Error('Clinic map is missing its source.');
    const url=new URL(source.replaceAll('&amp;','&'));
    if(url.origin!=='https://www.google.com'||url.pathname!=='/maps/embed'||!url.searchParams.get('pb')?.includes(clinicFeatureId)){
      throw new Error('Clinic map must use the verified Skylight business ID. Free-text map searches can select another business.');
    }
  }
  const schema=html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
  if(!schema||JSON.parse(schema).hasMap!==clinicMapsUrl)throw new Error('Business metadata must reference the same verified Skylight listing.');
}
