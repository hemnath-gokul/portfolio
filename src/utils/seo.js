import {
  ALL_PROJECTS,
  CONTACT,
  EDUCATION,
  EMAIL,
  MILESTONES,
  PROFILE,
  PROJECTS,
  SITE_URL,
  SKILLS,
  SOCIALS,
  isWebLink,
} from './constants.js'

const escapeHtml = (value) =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')

const escapeJson = (value) => JSON.stringify(value).replaceAll('<', '\\u003c')

export const SITE_TITLE = `${PROFILE.name} | ${PROFILE.role} (${EDUCATION.year} CSE)`
export const META_DESCRIPTION = `${PROFILE.name} — ${PROFILE.status} ${PROFILE.statement} Built with Java, Spring Boot, React, TypeScript, MySQL, and Python.`
export const PREVIEW_IMAGE_URL = new URL('preview.jpg', SITE_URL).href
export const SITEMAP_URL = new URL('sitemap.xml', SITE_URL).href

export function buildStructuredData() {
  const sameAs = SOCIALS.map(({ href }) => href).filter(isWebLink)
  const skills = SKILLS.flatMap(({ items }) => items)

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': `${SITE_URL}#person`,
        name: PROFILE.name,
        jobTitle: PROFILE.role,
        description: PROFILE.about[0],
        url: SITE_URL,
        email: `mailto:${EMAIL}`,
        alumniOf: {
          '@type': 'CollegeOrUniversity',
          name: EDUCATION.institute,
        },
        sameAs,
        knowsAbout: skills,
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}#website`,
        name: `${PROFILE.name} — The Engineering Pavilion`,
        url: SITE_URL,
        description: META_DESCRIPTION,
        author: { '@id': `${SITE_URL}#person` },
      },
      {
        '@type': 'ItemList',
        '@id': `${SITE_URL}#projects`,
        name: 'Software Engineering Projects',
        itemListElement: PROJECTS.map((project, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          item: {
            '@type': 'SoftwareSourceCode',
            name: project.title,
            description: project.description.join(' '),
            url: project.live || project.github,
            ...(isWebLink(project.github) ? { codeRepository: project.github } : {}),
            programmingLanguage: project.stack,
            author: { '@id': `${SITE_URL}#person` },
          },
        })),
      },
    ],
  }
}

export function buildHeadTags() {
  const title = escapeHtml(SITE_TITLE)
  const description = escapeHtml(META_DESCRIPTION)
  const url = escapeHtml(SITE_URL)
  const image = escapeHtml(PREVIEW_IMAGE_URL)
  const imageAlt = escapeHtml(
    `${PROFILE.name} — The Engineering Pavilion architectural plaza showing extruded HEMNATH lettering`,
  )
  const jsonLd = escapeJson(buildStructuredData())

  return [
    `<title>${title}</title>`,
    `<link rel="canonical" href="${url}" />`,
    `<meta name="description" content="${description}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${escapeHtml(PROFILE.name)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    `<meta property="og:image" content="${image}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${imageAlt}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${title}" />`,
    `<meta name="twitter:description" content="${description}" />`,
    `<meta name="twitter:image" content="${image}" />`,
    `<meta name="twitter:image:alt" content="${imageAlt}" />`,
    `<script type="application/ld+json">${jsonLd}</script>`,
  ].join('\n    ')
}

export function buildNoscriptHtml() {
  const skillsHtml = SKILLS.map(
    ({ category, items }) =>
      `<li><strong>${escapeHtml(category)}:</strong> ${items.map(escapeHtml).join(', ')}</li>`,
  ).join('')

  const projectsHtml = PROJECTS.map(({ title, description, stack, github, live, liveNote }) => {
    const links = [
      isWebLink(github) ? `<a href="${escapeHtml(github)}">GitHub</a>` : '',
      isWebLink(live)
        ? `<a href="${escapeHtml(live)}">Live demo${liveNote ? ` (${escapeHtml(liveNote)})` : ''}</a>`
        : '',
    ]
      .filter(Boolean)
      .join(' · ')
    return `<li>
      <h3>${escapeHtml(title)}</h3>
      <p>${escapeHtml(description.join(' '))}</p>
      <p><small>Stack: ${stack.map(escapeHtml).join(', ')}</small></p>
      <p>${links}</p>
    </li>`
  }).join('')

  const milestonesHtml = MILESTONES.map(
    ({ date, text }) => `<li><strong>${escapeHtml(date)}:</strong> ${escapeHtml(text)}</li>`,
  ).join('')

  const socialsHtml = SOCIALS.map(
    ({ label, href, text }) =>
      `<li><strong>${escapeHtml(label)}:</strong> <a href="${escapeHtml(href)}">${escapeHtml(text)}</a></li>`,
  ).join('')

  // Note: ALL_PROJECTS count is intentionally filtered to PROJECTS so hidden projects stay omitted.
  void ALL_PROJECTS

  return `<noscript>
      <style>
        #loader { display: none !important; }
        .nojs { max-width: 52rem; margin: 0 auto; padding: 2.5rem 1.25rem 4rem; color: #f5f5f0; font-family: system-ui, sans-serif; line-height: 1.6; background: #111820; }
        .nojs a { color: #c9a66b; }
        .nojs section { margin-top: 2rem; padding-top: 1.5rem; border-top: 1px solid rgb(245 245 240 / 0.22); }
        .nojs ul { padding-left: 1.2rem; }
      </style>
      <main class="nojs">
        <header>
          <p>${escapeHtml(PROFILE.availability)}</p>
          <h1>${escapeHtml(PROFILE.name)}</h1>
          <p><strong>${escapeHtml(PROFILE.role)}</strong> — ${escapeHtml(PROFILE.status)}</p>
          <p>${escapeHtml(PROFILE.statement)}</p>
        </header>
        <section>
          <h2>About</h2>
          ${PROFILE.about.map((text) => `<p>${escapeHtml(text)}</p>`).join('')}
        </section>
        <section>
          <h2>Technical Expertise</h2>
          <ul>${skillsHtml}</ul>
        </section>
        <section>
          <h2>Projects</h2>
          <ul>${projectsHtml}</ul>
        </section>
        <section>
          <h2>Journey &amp; Education</h2>
          <p><strong>${escapeHtml(EDUCATION.degree)}</strong> — ${escapeHtml(EDUCATION.institute)} (${escapeHtml(EDUCATION.year)})</p>
          <ul>${milestonesHtml}</ul>
        </section>
        <section>
          <h2>Contact</h2>
          <p>${escapeHtml(CONTACT.heading)} ${escapeHtml(CONTACT.invitation)}</p>
          <ul>${socialsHtml}</ul>
        </section>
      </main>
    </noscript>`
}

export function buildSitemapXml() {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${escapeHtml(SITE_URL)}</loc>
    <changefreq>monthly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>
`
}

export function buildRobotsTxt() {
  return `User-agent: *
Allow: /
Sitemap: ${SITEMAP_URL}
`
}
