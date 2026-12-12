# Hemnath Gokul · 3D portfolio

Follow a parcel through an interactive warehouse to explore five personal and academic projects, skills, coding profiles and education. The app uses React 19, Vite 8, Tailwind CSS 4 and Three.js. The main route serves the tour. The previous 3D URL forwards visitors to it.

## Run locally

Use Node.js 20.19+ on the 20.x line or 22.12 and newer, with npm. From the repository root, run

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. The site works without an environment file. The first visit opens in dark mode. The theme switch saves a visitor’s choice locally.

## Explore the warehouse

Scroll, use the next and previous controls, or jump to a section in the header. Choose **Preview** on a project to see its image. Use the category buttons to move between the six skill shelves.

The opening portrait uses a responsive transparent WebP with separate lighting and orbit layers. Scroll or select **Enter 3D warehouse** to reach the shutter. Scrolling or opening a deep link loads the local Three.js bundle. The renderer updates on scroll, resize and theme changes. Visitors can turn off 3D to read the same content in a linear layout. This layout also works with reduced motion or without WebGL.

The scene and its camera positions live in [scene.js](src/warehouse/scene.js). Each project ID identifies a camera stop. When adjusting the opening camera, shutter or name, refresh both warehouse WebP files in the assets directory. They use the first frame at 3200 × 3200 with the camera centered on a 1120 × 800 viewing area.

## Edit the portfolio

Use [src/utils/constants.js](src/utils/constants.js) for the profile, navigation, skills, education, contact links and project content. Search for `TODO` there to find incomplete entries. Keep unconfirmed URLs and profile values empty.

| Item | How to update it |
| --- | --- |
| Projects | Keep the scene ID and add a title, two short description strings, stack, imported image, alt text, GitHub URL, optional live URL and featured flag. Keep the two featured entries first. |
| Screenshots | Replace imported files under `src/assets/projects/`. The walkthrough opens the entire image in a dialog. The linear layout shows a 16∶9 crop. |
| Profile photo | Replace the three cutouts in `src/assets/character/` at widths 480, 800 and 1200, keeping the 10∶17 proportions and transparent margins. The fade is applied in `src/hero.css`. Failed image loads fall back to initials. |
| Résumé | Add `public/Hemnath_Gokul_Resume.pdf`. Vite checks for this file at startup and build time. Both download links stay hidden until it exists. |
| Coding profiles | Fill in each public `url` and a verified `value`. Cards without a value use their description. |
| Certifications | Add objects with a `title` and optional public credential `url` to `CERTIFICATIONS`. The section and navigation link appear together. |
| Search and sharing | Update `index.html` for page metadata and `public/favicon.svg` for the parcel icon. |

Restart Vite after adding optional files or changing configuration. Rebuild before publishing. Files in `public/` are included in the published site, so use a résumé intended for public download.

The two project images come from the [Inventory dashboard](https://github.com/hemnath-gokul/inventory-order-management) and [Pedestrian Detection results](https://github.com/hemnath-gokul/hog-pedestrian-detection). The remaining project previews are SVG illustrations.

## Enable the contact form

1. Create a form in [Formspree](https://formspree.io/) and confirm its receiving address.
2. Copy `.env.example` to `.env.local`. Set `VITE_FORMSPREE_ID` to the form ID, the final segment of the endpoint after `/f/`.
3. Restart Vite. Set the same variable in your host's build environment before deploying.

The ID is public in the client bundle. Keep secrets out of `VITE_` variables. Without an ID, visitors can still use the email and social links. A configured form sends the name, email and message to Formspree, preserves input on failure and clears the fields on success.

## Check and publish

```sh
npm run lint -- --max-warnings=0
npm run build
npm run preview
```

Check the preview on a phone-sized screen and desktop in both themes. Test the skip link, menu, section anchors and reduced motion. Check that optional sections and downloads match the supplied content. Run Lighthouse on the production preview in Chrome with mobile settings and aim for at least 90 in each category.

Publish the generated `dist/` directory to a static host. For hosting at a subpath such as GitHub Pages under `/portfolio/`, build with `npm run build -- --base=/portfolio/` and preview with `npm run preview -- --base=/portfolio/`. The résumé link follows Vite's configured base.

## Archived layout

The original standalone flat experiment is available at `/experiments/portfolio.html` during development. It is separate from the main portfolio and its built-in linear view.
