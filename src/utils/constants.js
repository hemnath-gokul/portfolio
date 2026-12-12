import sleep from '../assets/projects/sleep.svg'
import inventory from '../assets/projects/inventory.webp'
import pedestrians from '../assets/projects/pedestrians.webp'
import loan from '../assets/projects/loan.svg'
import student from '../assets/projects/student.svg'

export const EDUCATION = {
  degree: 'B.E. in Computer Science and Engineering',
  institute: 'Sathyabama Institute of Science and Technology, Chennai',
  year: 2026,
}

export const PROFILE = {
  name: 'Hemnath Gokul',
  title: 'Java Full-Stack Developer',
  introduction:
    'I build web apps with Java, Spring Boot and React, from inventory dashboards to AI-powered sleep reports.',
  initials: 'HG',
  badge: 'Fresher · Software Engineer · Java & Full-Stack',
  status: EDUCATION.year + ' graduate | Fresher | Open to Software Engineer roles',
  about: [
    'I graduated from ' +
      EDUCATION.institute +
      ', in ' +
      EDUCATION.year +
      ' with a ' +
      EDUCATION.degree +
      '. I’m a fresher looking for my first Software Engineer role.',
    'I build full-stack applications with Java, Spring Boot and React. In my AI/ML projects, I use Python to turn EEG recordings into sleep-stage reports and detect pedestrians in images.',
  ],
}

export const GITHUB = 'https://github.com/hemnath-gokul'
export const EMAIL = 'hemsist@gmail.com'
export const SOCIALS = [
  { label: 'Email', href: 'mailto:' + EMAIL, text: EMAIL },
  { label: 'GitHub', href: GITHUB, text: GITHUB.slice('https://'.length) },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/hemnathcs/', text: 'linkedin.com/in/hemnathcs' },
]

export const CERTIFICATIONS = [
  // TODO: Add verified entries as { title, url }.
]

export const NAV_LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'projects', label: 'Projects' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'coding', label: 'Profiles' },
  { id: 'education', label: 'Education' },
  ...(CERTIFICATIONS.length ? [{ id: 'certifications', label: 'Certifications' }] : []),
  { id: 'contact', label: 'Contact' },
]

export const SKILLS = [
  { category: 'Languages', items: ['Java', 'Python', 'JavaScript', 'SQL'] },
  {
    category: 'Backend',
    items: ['Spring Boot', 'Spring Data JPA', 'Spring Security', 'REST APIs', 'FastAPI', 'Node/Express'],
  },
  { category: 'Frontend', items: ['React', 'Vite', 'Tailwind CSS'] },
  { category: 'AI/ML', items: ['PyTorch', 'TensorFlow', 'OpenCV', 'CNN-LSTM'] },
  { category: 'Databases', items: ['MySQL', 'MongoDB'] },
  { category: 'Tools', items: ['Git', 'GitHub Actions', 'Docker', 'Postman', 'Maven'] },
]

export const PROJECTS_INTRO = 'Personal and academic projects in full-stack development and AI/ML.'

export const PROJECTS = [
  {
    title: 'SleepSense AI',
    description: [
      'Classifies sleep stages from EEG signals using a CNN-LSTM model.',
      'Turns predictions into readable sleep reports with Gemini.',
    ],
    stack: ['PyTorch', 'CNN-LSTM', 'FastAPI', 'React', 'Node.js', 'MongoDB', 'Gemini', 'Docker Compose'],
    github: GITHUB + '/SleepSense_AI',
    id: 'sleep',
    image: sleep,
    alt: 'Illustration of an EEG signal and a sleep-stage chart',
    featured: true,
  },
  {
    title: 'Inventory & Order Management System',
    description: [
      'Combines role-based login, low-stock alerts and a sales dashboard for tracking orders.',
      'Built with feature branches, pull requests and CI checks.',
    ],
    stack: ['Java', 'Spring Boot', 'MySQL', 'Spring Data JPA', 'Spring Security', 'React', 'GitHub Actions'],
    github: GITHUB + '/inventory-order-management',
    live: 'https://inventory-order-management-system-ashen-two.vercel.app',
    id: 'inventory',
    image: inventory,
    alt: 'StockLedger dashboard showing sales, orders, low stock and revenue trends',
    featured: true,
  },
  {
    title: 'Pedestrian Detection',
    description: [
      'Detects pedestrians in street images using HOG features and a linear classifier.',
      'Compares the predicted boxes with OpenCV detections.',
    ],
    stack: ['Python', 'OpenCV', 'HOG', 'SVM'],
    github: GITHUB + '/hog-pedestrian-detection',
    id: 'pedestrians',
    image: pedestrians,
    alt: 'Street photographs with bounding boxes comparing predicted and labelled pedestrians',
    featured: false,
  },
  {
    title: 'Home Loan EMI Calculator',
    description: [
      'Estimates monthly repayments from the loan amount, interest rate and term.',
      'Lets borrowers compare repayment options in a React app hosted on Vercel.',
    ],
    stack: ['React', 'Vercel'],
    github: '', // TODO: Public repository URL
    live: '', // TODO: Vercel deployment URL
    id: 'loan',
    image: loan,
    alt: 'Illustration of a house and a rupee calculator',
    featured: false,
  },
  {
    title: 'Student Management System',
    description: [
      'Manages student records through Spring Boot REST APIs.',
      'Stores records in SQL so they can be retrieved and updated.',
    ],
    stack: ['Java', 'Spring Boot', 'REST APIs', 'SQL'],
    github: '', // TODO: Public repository URL
    id: 'student',
    image: student,
    alt: 'Illustration of student records in a table',
    featured: false,
  },
]

export function isWebLink(url) {
  return /^https?:\/\//i.test(url) && URL.canParse(url)
}

export const PROFILES = [
  // TODO: Fill in public profile URLs and verified values.
  { name: 'LeetCode', description: 'Data structures and algorithms', url: '', value: '' },
  { name: 'HackerRank', description: 'Programming challenges', url: '', value: '' },
  { name: 'GitHub', description: 'Source code and project repositories', url: GITHUB, value: '' },
]

export const CONTACT = {
  heading: 'Open to fresher roles and opportunities',
  invitation: 'Have a Software Engineer opening or a question about a project? Get in touch.',
  messages: {
    sending: 'Sending your message…',
    success: 'Thanks for getting in touch. Your message was sent.',
    empty: 'Please complete all fields before sending.',
    limited: 'Too many requests. Please wait a few minutes and try again, or email me directly.',
    error: 'Your message could not be sent. Please try again or email me directly.',
  },
}
