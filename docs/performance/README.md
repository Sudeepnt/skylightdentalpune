# Loading and navigation optimisation

Measured 14 December 2026, against main commit 140135a before this change.
Byte counts use decimal KB/MB. The source images, fonts, content and 3D appearance
are preserved. These are payload measurements, not a claim about every visitor's
network or Core Web Vitals.

| Resource | Before | After |
| --- | ---: | ---: |
| Homepage HTML | 4,211,285 B | 31,582 B |
| Blogs HTML | 2,600,272 B | 17,245 B |
| Services HTML | 2,723,696 B | 16,219 B |
| Contact us HTML | 2,706,281 B | 16,333 B |
| Services navigation, uncompressed content | Full 2,723,696 B document | 3,977 B fragment |
| Services navigation, local gzip encoding | 1,585,581 B | 1,301 B |
| Shared main JavaScript | Three.js included on every route | Approximately 15 KB; Three.js separate |

The HTML reduction does not include the shared assets requested on the first
visit. Those assets are now independent files and can be reused across pages
and visits rather than transferred inside every document.

## Architecture

- All 16 public routes still have complete HTML, including titles, descriptions,
  canonical metadata and article content for direct links and search crawlers.
- Fonts, images, CSS and scripts have content-based filenames and one-year
  immutable browser caching on Vercel. HTML uses Vercel's normal revalidation.
- Same-site navigation fetches only the next page's main content and SEO metadata.
  Intent prefetching shares in-flight requests; visited content is reused in memory.
- Three.js loads only when the homepage is present. Marching-cubes geometry is
  generated during the build and stored as a 7,240-vertex indexed binary mesh.
- The model stops requesting animation frames offscreen, while hidden or paused,
  and under reduced motion. Cached homepage navigation preserves the existing model.
- Native lazy loading defers the Google Map and below-the-fold photographs.
  The lightbox does not download a hidden photograph before it is opened.
- Intrinsic brand image dimensions reserve their layout while images download.

## Checks

`npm run build`, `npm test` and `git diff --check`.
Resource-budget tests cover every route, fragment size, missing assets, eager
lightbox downloads and geometry indices/scale. Existing exact-clinic map tests
remain in place.

In-app browser checks covered all nine navigation destinations, article links,
back navigation, the original 3D appearance, the clinic photo viewer and mobile
booking dialog. A 390 × 844 viewport showed no horizontal overflow. Internal
navigation kept a single document navigation entry and one shared runtime load.

## Hosted baseline

Chrome DevTools network emulation, 150 ms latency, 200,000 B/s download,
93,750 B/s upload, browser cache disabled for the measured tab. No CPU throttle.
One sample, on the live domain before deployment.

- Direct Blogs load transferred 1,109,942 B of HTML, with DOMContentLoaded at
  5,732 ms and first contentful paint at 1,584 ms.
- Blogs → Services fetched the complete document, transferring 1,202,911 B in
  6,169.5 ms, before the page transition could finish.

Browser transfer compression is negotiated by Vercel and can differ from the
local gzip/Brotli estimates in before.json and after.json. The JSON files record
reproducible payload sizes; network samples also include transport overhead.
