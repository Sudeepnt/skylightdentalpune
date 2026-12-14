SKYLIGHT DENTAL CENTRE

DEPLOYMENT
Deploy the entire dist/ directory, including dist/static/. Every route has complete
HTML for direct links, search engines and visitors with JavaScript disabled.
The pages share fingerprinted images, fonts, CSS and JavaScript instead of embedding
those files repeatedly. Keep static files alongside the HTML when uploading.
vercel.json sets the output directory and immutable caching for fingerprinted assets.
HTML remains revalidated so visitors receive new releases.

LOCAL DEVELOPMENT
Run npm ci, npm run build, npm test, then npm run preview.
Open http://127.0.0.1:4173/ while the preview server is running.
Source files are in src/. Build output is in dist/ (public/ is an ignored mirror).
The build uses the existing cached fonts and original local images, without a
runtime font or script CDN. The Google Map requires an internet connection.

PERFORMANCE
The shared browser runtime handles navigation and booking. Only the homepage
loads the separate Three.js module. The original molar is baked at build time,
with four crown cusps and three curved roots, rather than calculated on a phone.
The model stops drawing when offscreen or the browser tab is hidden.
Between pages, navigation downloads only the next page's main content and metadata.
It preserves the shared menu, footer, booking dialog and already loaded resources.
Intent prefetching and in-memory page reuse reduce repeat navigation work.
Images below the fold and the verified Google Map load near the viewport.
Resource budgets and geometry checks are in tests/performance.test.mjs.
Measurements and methodology are recorded in docs/performance/.

CONTACT AND CONTENT
Phone +91 78759 54448. Office 003, Ground Floor, 90 Madhukunj, Aundh Road,
above Prakash Stores, QMTI Quarters, Range Hills, Pune 411020.
The map and directions use the exact verified Google Business listing
(CID 12388274428330224079). Location regression tests protect that identity.
The appointment form prepares a WhatsApp request. The visitor reviews and sends
it in WhatsApp; the clinic confirms availability. The site does not store form
data or claim to reserve appointments. The date defaults to the visitor's date.

Real clinic photo provenance is in assets/sources.json. Concept photography is
identified on the page. Dr. Deepa's full approved biography is still pending.
The research articles explain external publications and are marked as drafts
for Dr. Akash's clinical review, with the original studies linked separately.
Article publication dates remain stable across style and performance builds.

ACCESSIBILITY AND MOTION
Semantic landmarks, keyboard focus styles, native dialogs, a skip link, and
reduced-motion support are included. The tooth has an immediate resting
illustration if WebGL is unavailable. Reduced motion freezes its rotation.
The photo viewer supports arrow keys, Escape and previous/next buttons.

THIRD-PARTY SOFTWARE
Three.js, Fraunces and DM Sans licenses are in THIRD-PARTY-LICENSES.txt.
A copy is included in dist/static/ and linked from every page.
