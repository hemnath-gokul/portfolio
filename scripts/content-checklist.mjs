import { existsSync } from 'node:fs'
import { ALL_PROFILES, ALL_PROJECTS, ARTICLES, CERTIFICATIONS, isWebLink } from '../src/utils/constants.js'

const missing = []
const resumePath = new URL('../public/Hemnath_Gokul_Resume.pdf', import.meta.url)

if (!existsSync(resumePath)) {
  missing.push('Resume PDF -> add public/Hemnath_Gokul_Resume.pdf (currently using ResumeSheet fallback)')
}

for (const project of ALL_PROJECTS) {
  if (!isWebLink(project.github) && !isWebLink(project.live)) {
    missing.push(`Project "${project.title}" hidden -> add github or live URL in src/utils/constants.js`)
  } else if (!isWebLink(project.github)) {
    missing.push(`Project "${project.title}" -> optional public github URL missing in src/utils/constants.js`)
  }
}

for (const profile of ALL_PROFILES) {
  if (!isWebLink(profile.url)) {
    missing.push(`Profile "${profile.name}" hidden -> add public url in src/utils/constants.js`)
  } else if (!profile.value) {
    missing.push(`Profile "${profile.name}" -> optional metric value empty in src/utils/constants.js`)
  }
}

if (!CERTIFICATIONS.length) {
  missing.push('Certifications hidden -> add { title, url } items to CERTIFICATIONS in src/utils/constants.js')
}
if (!ARTICLES.length) {
  missing.push('Technical writing hidden -> add { title, url } items to ARTICLES in src/utils/constants.js')
}

const envLocal = new URL('../.env.local', import.meta.url)
if (!existsSync(envLocal)) {
  missing.push('Contact form disabled -> copy .env.example to .env.local and set VITE_FORMSPREE_ID')
}

console.log('Content Governance Checklist (src/utils/constants.js):')
for (const item of missing) console.log('- ' + item)
console.log(`Total optional/pending items: ${missing.length}`)
