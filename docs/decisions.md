# Design decisions

Why the portfolio is built this way. Each entry says what was decided, why, and what it costs.
Measurements come from one laptop (Intel Iris Xe, Chrome 158) in December 2026.

## 1. Scrolling drives the camera

The page is an ordinary long document. [route.js](../src/warehouse/route.js) turns the scroll
position into a place on the walk. The camera, light, distance meter and text are all worked out
from that place, and there is no animation clock.

This keeps the browser's own behavior. The wheel, keys, touch, scroll bar, links and Back button
work as they do on any page, and scrolling up plays the walk in reverse. Nothing is drawn while
the page is still.

**Cost:** the building is motionless until the visitor scrolls.

## 2. One floor plan sets every distance

[plan.js](../src/warehouse/plan.js) lays the chapters end to end and adds up their lengths. The 3D
scene, the meter, the menu and the tests all read the same plan. Another project makes the gallery
longer and moves everything after it, and the meter's total follows.

**Cost:** a new project needs a size in `plan.js` and an exhibit in `scene/stations` before it can appear
in 3D.

## 3. The 3D walk and the simple view share one page

Both views use the same text, headings and links. The walk adds a canvas behind them and pins each
section while the camera moves. The simple view is a normal page with pictures.

Visitors get the simple view when they choose it, when they prefer reduced motion, on very short
screens, and whenever 3D can't run: no WebGL 2, a failed download or a lost graphics context. They
keep their place when the view changes.

In the walk, light follows the chapters: evening on the plaza, day inside, night in the gallery.
The light and dark switch is therefore only in the simple view.

## 4. Text sits on a soft scrim

Text over a moving scene needs steady contrast, but a solid box would hide the building. Each text
block has a gradient behind it that fades out at the edges.

Across six screen sizes, the lowest contrast measured from painted pixels was 6.08:1. WCAG AA asks
for 4.5:1. Brass is only used for marks, large shapes and button fills, never for small text.

**Cost:** axe can't see the scrim, because it is a pseudo-element, and reports false contrast
failures in the walk. [contrast.test.js](../tests/unit/contrast.test.js) checks the colors instead.

## 5. The 3D starts on the visitor's first move

The first screen is a picture rendered from the scene, so the page can be read before any 3D code
loads. Three.js loads on the first scroll, key press, pointer movement or touch.

Starting 3D can freeze a page, so the slow work is arranged in this order:

1. Set the canvas size. Doing it later would make the page wait for all queued graphics work.
2. Let the graphics driver compile the shaders in the background.
3. Paint the signs a few at a time, pausing after every 8 ms of work.
4. Draw the first frame and fade out the picture.

Signs are painted on canvases kept in ordinary memory. Copying them to the graphics card took 78 ms
in total, down from 255 ms with the default kind.

| Median of 9 starts | Previous site | This site |
| --- | --- | --- |
| First 3D frame | 401 ms | 412 ms |
| Longest blocked task | 176 ms | 128 ms |

## 6. Quality adapts to the device

The scene is drawn at up to 1.5 times the screen's CSS resolution, or 1.2 times below 896 px. After
25 slow frames it lowers the resolution by a fifth, and never goes below 0.75 times.

## 7. Each 3D session gets its own canvas

The canvas exists only while the walk is on. Switching to the simple view removes it and frees its
textures, shapes and shaders, so switching back always starts clean.

## 8. The address names the current stop

The address changes 300 ms after scrolling stops, so gliding past a stop doesn't write its name.
Reloading or copying the link returns to the same stop. Only links add to the browser's history.
Links from earlier versions, such as `#skills` and `#education`, lead to the matching chapter.

## 9. Asset links are relative

One build works at the root of a domain, under `/portfolio/` on GitHub Pages and in a local preview.

## 10. Tests run in Node and in the installed Chrome

The route, floor plan, content and color maths don't touch the page, so Node's own test runner
covers them without another dependency.

Everything else is tested with Playwright against the production build. It uses the Chrome that is
already installed, so there is no browser to download. Every browser test also fails on a console
warning, an error or a failed request.

**Cost:** `npm run test:e2e` needs Chrome and takes over a minute. Firefox and Safari are not
covered.

## 11. Only work with a public link is shown

[constants.js](../src/utils/constants.js) holds every fact on the site. A project or profile is
listed once it has a public repository or a live link, so visitors can check everything they read.
The Student Management System and the LeetCode and HackerRank profiles are written but hidden.
Adding a link shows them, and the walk grows to make room.

**Cost:** real work without a public link stays out of sight.

## 12. Only the mouse wheel is smoothed

A mouse wheel moves in steps, and the camera would jump with each one. Lenis spreads a step over a
few frames and keeps its length. Keys, links, the scroll bar, the Back button and touch stay native,
and take over at once from a wheel that is still turning.

Lenis loads together with the 3D scene. It is left out on phones and tablets, with reduced motion and
in the simple view. If it fails to load, the wheel scrolls natively.

**Cost:** 6 KB of gzipped code, and the page comes to rest about a second after the wheel does. It
covers 95% of the distance in the first 0.4 seconds.

## 13. Text takes the same space before and after its font loads

Sora and DM Mono are served with the site, so no font service learns about its visitors. Until Sora
arrives, text is set in Arial or Roboto, scaled to the same size. With the fonts held back for 0.9
seconds, the layout shift was at most 0.0004 in the walk and 0.026 in the simple view. Anything up
to 0.1 counts as good.

The fonts are not preloaded, because on a slow connection they would compete with the code.

**Cost:** the scaling in [tokens.css](../src/styles/tokens.css) has to be measured again if the
typeface changes.

## 14. One surface shader and one atlas draw the building

[surface.js](../src/warehouse/scene/surface.js) renders cast concrete, panel joints, tie holes,
metallic trim, a precomputed light plan and sky gradients in one shader. Static plaques and skill
cards share a single canvas atlas in [kit.js](../src/warehouse/scene/kit.js), and repeated
exhibits (skills, hypnogram segments, pedestrian frames, loan bars) are batched into instanced
meshes. This brought peak draw calls down from 188 to 96 on desktop and 55 on phone.

The wet concrete plaza reflects the extruded `HEMNATH` roofline letters and parting portal doors
using mirrored instances under a puddle-masked surface rather than a second render pass.

**Cost:** signs cannot be added after `prepare()` finishes without rebuilding the atlas.

## 15. Quality steps down before frame rate drops

[quality.js](../src/warehouse/scene/quality.js) selects a starting tier from screen width, pointer
type and reported device memory (`high` on capable desktops; `low` below 896 px or on coarse
pointers, with reflections and dynamic shadows off). [pace.js](../src/warehouse/pace.js) then times
each drawing to the very next animation frame, because the scene is only drawn while scrolling and
a pause between two scrolls is not a slow frame. When slow frames (over 34 ms) outnumber quick ones by 25,
`stepDown()` lowers pixel ratio down to 0.75, then disables reflections, then disables shadows.

## 16. The opening loader tracks real milestones and opens within 6 seconds

[index.html](../index.html) paints the split-seam preloader before JavaScript loads, with a link to
the simple view active from first paint. [loader.js](../src/loader.js) advances progress only as the
app mounts, the matching poster decodes and fonts finish loading, then splits open along the brass
seam (or opens automatically after 6 seconds if assets stall).

A small script inside the page covers the case where the site's own code fails or takes more than
6 seconds: it removes the loader and shows the `<noscript>` text with a Try again link. If the code
arrives after that, the full site replaces the text.

## 17. A lost graphics context recovers once before falling back

On the first `webglcontextlost`, [walk.js](../src/warehouse/walk.js) prevents default browser discard,
frees the stale Three.js scene and waits up to 1.5 seconds for `webglcontextrestored` to rebuild
at the visitor’s current stop. If restoration fails or a second context loss occurs, the page
switches cleanly to the simple view.

## 18. First-frame posters are rendered from the live scene

[render-stills.mjs](../scripts/render-stills.mjs) drives the real Three.js plaza scene in Chrome at
3200 × 3200 and 1600 × 1600 with matching optical framing so the opening poster matches the first
3D frame without layout or camera jump.

## 19. Technology relationships derive from project metadata

[relations.js](../src/utils/relations.js) derives all category filters, technology matches, and
co-occurring technologies directly from `SKILLS` and `PROJECTS` in [constants.js](../src/utils/constants.js).
Nothing is maintained in two places.

## 20. Case studies load on demand and use replace-on-step history

Each project’s case study in `src/content/case-studies/` is dynamically imported only when opened,
keeping the initial bundle unaffected. Opening pushes `#/projects/<id>`, while Previous and Next
replace the current entry so Browser Back always closes the dialog and returns to the gallery.

## 21. Audio and cursor load only where active

[ambience.js](../src/audio/ambience.js) synthesizes subtle room tone with the Web Audio API and
is imported only after a visitor turns sound on. A returning visitor who left it on hears it again
from their first click or key. Turning it off, or hiding the tab, suspends the audio engine. [Cursor.jsx](../src/components/Cursor.jsx) is
loaded only on fine-pointer devices without reduced motion.

## 22. Safe areas, 44 px touch targets and mobile bar separation

[index.html](../index.html) enables `viewport-fit=cover` so [hud.css](../src/styles/hud.css),
[beats.css](../src/styles/beats.css), [dialogs.css](../src/styles/dialogs.css) and
[simple.css](../src/styles/simple.css) respect notch insets in portrait and landscape. Under
`56 rem`, `.hud-actions .hud-sound` hides cleanly in favor of the Menu drawer so the compact
distance readout never overlaps the header pills down to `360 × 800`, while meter markers,
menu exhibit links, and contact rows maintain at least `44 px` (`2.75 rem`) hit height.

## 23. React error boundaries isolate optional chunks and protect core access

[ErrorBoundary.jsx](../src/components/ErrorBoundary.jsx) wraps the root `<App />` in
[main.jsx](../src/main.jsx) with an accessible recovery view carrying core profile, email, GitHub,
and LinkedIn links, and wraps [CaseStudy.jsx](../src/components/CaseStudy.jsx),
[ResumeSheet.jsx](../src/components/ResumeSheet.jsx) and lazy [Cursor.jsx](../src/components/Cursor.jsx)
in [App.jsx](../src/App.jsx) so a failed chunk or subtree error cannot crash the page.
[useCaseRoute.js](../src/hooks/useCaseRoute.js) restores opener focus without scrolling after
`dialog.close()` and `popstate`.

## 24. Build-time SEO, JSON-LD, sitemap and `<noscript>` derive from constants

[constants.js](../src/utils/constants.js) defines one canonical `SITE_URL`, and
[seo.js](../src/utils/seo.js) builds `<title>`, canonical `<link>`, Open Graph and Twitter metadata,
Schema.org JSON-LD (`Person`, `WebSite`, `ItemList`), `sitemap.xml`, `robots.txt` and the
accessible `<noscript>` portfolio summary. [vite.config.js](../vite.config.js) injects these tags
into the root `index.html` during dev and build without modifying `experiments/`.

To keep initial 3D startup responsive, [scene/index.js](../src/warehouse/scene/index.js) builds
individual rooms and exhibits in `8 ms` yielded slices inside `prepare(signal)` before
`compileAsync()` completes. Shaders ready, it draws the building in groups of four objects while the
canvas is still hidden, so the graphics card receives it over several frames. The first drawing
used to block the page for 82–147 ms on desktop (4 starts) and now takes about 50 ms. With the
processor slowed 4 times, that step went from 140–239 ms to about 60 ms on a phone-sized screen;
loading and building the code still has tasks of up to about 200 ms there.

## 25. Every view can be printed

[print.css](../src/styles/print.css) prints an open résumé or case study on its own, and otherwise
the whole page as plain text from either view. The résumé fits one sheet of A4.

## 26. The parcel waits past each exhibit, and the gallery walls catch light

In [camera.js](../src/warehouse/scene/camera.js) the parcel crosses to the far side of an exhibit
before the visitor stops there, so it never stands in front of one. The gallery is still the dark
room of the walk, but its walls are mid-slate and each pool of light reaches them.

## 27. A statue of the site's owner stands in the entrance hall

The owner's own 3D model replaces the photo that hung there. The original is a 293 MB file with
1.45 million triangles; [shrink-model.mjs](../scripts/shrink-model.mjs) turns it into 435 KB with
48,000. The original is not in the repository. It has no skeleton, so the statue turns with the
scroll instead of moving its limbs.

The scan ends at the knees. [legs.mjs](../scripts/legs.mjs) carries the trousers on from the scan's
own outline, following a full-length photo of the owner. The shoes are not in any photo, so they
are plain black ones. The same script darkens the suit, which was scanned grey but is black.

The statue is the only object with a physically based material. It keeps the scan's roughness
picture, so the sunglasses, buttons and shoes shine and the cloth doesn't, and it reflects a small
studio that is drawn once. The gallery's spotlight lights it too, so the scene has no extra light.

[figure.js](../src/warehouse/scene/figure.js) loads it after the 3D view is running, so neither the
first screen nor the start of the walk waits for it. Its shader and pictures are made ready before
it appears. If it can't load, or the visitor's browser asks to save data, the photo is shown on a
stone slab. The simple view keeps the photo.

[glb.js](../src/warehouse/scene/glb.js) reads only files made by that script. Three.js has a general
loader, but that would add about 22 KB compressed and put the three.js file over its 125 KB budget.

## 28. The résumé button downloads the owner's PDF

`public/Hemnath_Gokul_Resume.pdf` is the owner's own résumé, published with their approval. The
résumé page built from `constants.js` stays as the fallback. The browser tests build the site a
second time without the PDF, on port 4175, so the fallback stays tested.

## 29. The graduate stands in the corridor, and the cap comes to rest

[graduate.js](../src/warehouse/scene/graduate.js) shows the same model a second time, on the same
kind of plinth ([owner.js](../src/warehouse/scene/owner.js)). The file is loaded once and shared.
The mortarboard spins above the head, then lands with a burst of confetti as the visitor scrolls.

The spin is the only thing in the walk that moves without scrolling. It slows to a stop about four
seconds after the visitor last moved, because anything that runs for more than five seconds needs a
pause button (WCAG 2.2.2), and so that an idle page draws nothing. With reduced motion it follows
the scroll only. If the model can't load, a larger cap floats over the plinth alone.
