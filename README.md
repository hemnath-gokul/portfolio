# Hemnath Gokul · 3D portfolio

Walk through a building to explore projects, skills and education. Scrolling moves the camera along one route, from a plaza at dusk, through a skills hall and a project gallery, to a terrace. The site uses React 19, Vite 8, Tailwind CSS 4, Three.js and Lenis, and is set in Sora and DM Mono.

## Run locally

Use Node.js 20.19+ on the 20.x line or 22.12 and newer, with npm. From the repository root, run

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. The site works without an environment file.

## Find your way around

Scroll, use the arrows below the distance meter, pick a mark on the meter or open the menu. Choose **Preview** on a project to see its image. Use the category buttons to move between the skill shelves.

The menu also switches to the simple view, which has the same content as a normal page. Visitors get it automatically if they prefer reduced motion or their browser can't run 3D. It follows the system color scheme until a visitor picks a theme, then saves that choice locally. Add `?view=flat` or `?view=3d` to a link to choose the view it opens in.

## Where the code is

| File | What it does |
| --- | --- |
| [src/utils/constants.js](src/utils/constants.js) | Profile, skills, projects, canonical `SITE_URL`, links and messages |
| [src/utils/seo.js](src/utils/seo.js) | SEO tags, Schema.org JSON-LD, sitemap and `<noscript>` builder |
| [src/warehouse/plan.js](src/warehouse/plan.js) | Floor plan: the order and length of each chapter |
| [src/warehouse/route.js](src/warehouse/route.js) | Turns the scroll position into a place on the walk |
| [src/warehouse/walk.js](src/warehouse/walk.js) | Connects scrolling to the scene, the meter and the text |
| [src/warehouse/scene](src/warehouse/scene) | The building, its rooms, the exhibits and the camera |
| [src/styles/tokens.css](src/styles/tokens.css) | Colors, type sizes and spacing |
| [tests/](tests/) | Unit tests in `unit/`, E2E and snapshot tests in `e2e/` |

[docs/decisions.md](docs/decisions.md) explains why it is built this way.

## Edit the portfolio

Most edits happen in [src/utils/constants.js](src/utils/constants.js). Search for `TODO` there to find incomplete entries. Keep unconfirmed URLs and profile values empty.

| Item | How to update it |
| --- | --- |
| Projects | Edit `ALL_PROJECTS`. Their order is the gallery order. A project stays hidden until it has a GitHub or live URL. A new `id` also needs a picture, a size in `plan.js` and an exhibit in `scene/stations`. |
| Screenshots | Replace the files in `src/assets/projects/`. Each is named after the id of its project. The walk opens the entire image in a dialog. The simple view shows a 16∶10 crop. |
| Résumé | Replace `public/Hemnath_Gokul_Resume.pdf`. Vite checks for this file at startup and build time; without it, the résumé button opens a print-ready fallback built from `constants.js`. |
| 3D statue | Run [scripts/shrink-model.mjs](scripts/shrink-model.mjs) on the original GLB file. Its first lines explain how. Never commit the original. |
| Coding profiles | Fill in each public `url` and a verified `value` in `ALL_PROFILES`. Profiles without a URL stay hidden. Those without a value show their description. |
| Milestones | Add a `date` and `text` to `MILESTONES`, newest first. Only list what has been finished. |
| Certifications | Add objects with a `title` and optional public credential `url` to `CERTIFICATIONS`. They appear in the Journey chapter. |
| Search and sharing | Canonical URL, Open Graph tags, Schema.org JSON-LD, `sitemap.xml`, `robots.txt` and `<noscript>` copy are generated from `constants.js` via `src/utils/seo.js` and `vite.config.js`. |
| First picture & OG card | `src/assets/pavilion.webp` (3200 × 3200), `pavilion-small.webp` (1600 × 1600) and `public/preview.jpg` (1200 × 630) are rendered from the plaza scene by running `node scripts/render-stills.mjs`. |

Restart Vite after adding optional files or changing configuration. Rebuild before publishing. Files in `public/` are included in the published site, so use a résumé intended for public download.

The two project images come from the [Inventory dashboard](https://github.com/hemnath-gokul/inventory-order-management) and [Pedestrian Detection results](https://github.com/hemnath-gokul/hog-pedestrian-detection). The remaining project previews are SVG illustrations.

## Enable the contact form

1. Create a form in [Formspree](https://formspree.io/) and confirm its receiving address.
2. Copy `.env.example` to `.env.local`. Set `VITE_FORMSPREE_ID` to the form ID, the final segment of the endpoint after `/f/`.
3. Restart Vite. Set the same variable in your host's build environment before deploying.

The ID is public in the client bundle. Keep secrets out of `VITE_` variables. Without an ID, visitors can still use the email and social links. A configured form sends the name, email and message to Formspree, preserves input on failure and clears the fields on success.

## Check and publish

```sh
npm run check:content
npm run lint -- --max-warnings=0
npm test
npm run test:e2e
npm run build
npm run preview
```

`npm run test:e2e` builds the site and walks through it in Google Chrome, which has to be installed. It tests keys, wheel, scroll bar, touch, links and the menu, seven screen sizes, accessibility rules, and what visitors see when 3D can't run.

Tests can't judge how the site looks. Check the preview on a real phone and on a desktop, in the walk and in both themes of the simple view. Check that optional sections and downloads match the supplied content. Run Lighthouse on the production preview in Chrome with mobile settings and aim for at least 90 in each category.

Publish the generated `dist/` directory to a static host. Links to assets are relative, so the same build works at any address, including `/portfolio/` on GitHub Pages.

## Archived layout

The original standalone flat experiment is available at `/experiments/portfolio.html` during development. It is separate from the main portfolio and its simple view. The previous 3D address, `/experiments/portfolio-3d.html`, forwards visitors to the main page.
