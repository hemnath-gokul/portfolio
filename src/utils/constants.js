// Facts, links and copy for the whole site. Keep this file free of image imports so
// that Node can load it in tests.

export function isWebLink(url) {
  return /^https?:\/\//i.test(url) && URL.canParse(url)
}

// A project or profile appears on the site once it has a public link to back it up.
const isPublic = ({ github, live, url }) => [github, live, url].some((link) => link && isWebLink(link))

export const EDUCATION = {
  degree: 'B.E. in Computer Science and Engineering',
  institute: 'Sathyabama Institute of Science and Technology, Chennai',
  year: 2026,
}

export const PROFILE = {
  name: 'Hemnath Gokul',
  role: 'Java Full-Stack Developer',
  statement: 'Building reliable software, intelligent systems, and meaningful digital experiences.',
  status: EDUCATION.year + ' Computer Science graduate from Chennai, looking for a first role.',
  availability: 'Open to entry-level roles',
  about: [
    'I graduated from ' +
      EDUCATION.institute +
      ', in ' +
      EDUCATION.year +
      ' with a ' +
      EDUCATION.degree +
      '. I’m a fresher looking for my first Software Engineer role.',
    'I build full-stack applications: REST APIs in Java and Spring Boot, data in MySQL, and React interfaces on top. In my AI/ML projects, I use Python to turn EEG recordings into sleep-stage reports and detect pedestrians in images.',
  ],
  // Each point describes something that can be checked in a public repository.
  approach: [
    {
      title: 'Keep each rule in one place',
      text: 'In StockLedger, every stock change goes through a single service that also writes the history, so the count and its record are saved together.',
    },
    {
      title: 'Test what is likely to break',
      text: 'One test sends two orders for the last item at the same moment and checks that only one succeeds.',
    },
    {
      title: 'Measure it, then say where it falls short',
      text: 'The pedestrian detector is scored against OpenCV’s on the same images, and its README lists its limits.',
    },
  ],
}

export const GITHUB = 'https://github.com/hemnath-gokul'
export const EMAIL = 'hemsist@gmail.com'
export const SITE_URL = 'https://hemnath-gokul.github.io/portfolio/'
export const SOCIALS = [
  { label: 'Email', href: 'mailto:' + EMAIL, text: EMAIL },
  { label: 'GitHub', href: GITHUB, text: GITHUB.slice('https://'.length) },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/hemnathcs/', text: 'linkedin.com/in/hemnathcs' },
]

// Each shelving bay in the 3D scene has room for six.
export const SKILLS = [
  { category: 'Languages', items: ['Java', 'Python', 'JavaScript', 'TypeScript', 'SQL'] },
  {
    category: 'Backend',
    items: ['Spring Boot', 'Spring Data JPA', 'Spring Security', 'REST APIs', 'FastAPI', 'Node/Express'],
  },
  { category: 'Frontend', items: ['React', 'Vite', 'Tailwind CSS', 'Material UI'] },
  { category: 'AI/ML', items: ['PyTorch', 'OpenCV', 'CNN-LSTM'] },
  { category: 'Databases', items: ['MySQL', 'MongoDB', 'Flyway'] },
  {
    category: 'Tools',
    items: ['Git', 'GitHub Actions', 'Docker', 'Postman', 'Maven', 'Testcontainers'],
  },
]

export const PROJECTS_INTRO = 'Personal and academic projects in full-stack development and AI/ML.'

// Listed in gallery order.
export const ALL_PROJECTS = [
  {
    id: 'inventory',
    title: 'StockLedger',
    description: [
      'An inventory and order management system with role-based login, low-stock alerts and a sales dashboard.',
      'Each order locks the product it sells, so two people can’t buy the same last item.',
    ],
    stack: ['Java', 'Spring Boot', 'Spring Security', 'MySQL', 'React', 'TypeScript', 'Docker', 'GitHub Actions'],
    tools: ['SQL', 'Spring Data JPA', 'REST APIs', 'Vite', 'Material UI', 'Flyway', 'Git', 'Postman', 'Maven', 'Testcontainers'],
    github: GITHUB + '/inventory-order-management',
    live: 'https://inventory-order-management-system-ashen-two.vercel.app',
    liveNote: 'sign-in required',
    alt: 'StockLedger dashboard showing sales, orders, low stock and revenue trends',
  },
  {
    id: 'sleep',
    title: 'SleepSense AI',
    description: [
      'Classifies sleep stages from EEG recordings with a CNN-LSTM model, then turns the result into a readable report with Gemini.',
      'It is a learning project, not a clinical tool.',
    ],
    stack: ['PyTorch', 'CNN-LSTM', 'FastAPI', 'React', 'Node.js', 'MongoDB', 'Gemini', 'Docker Compose'],
    tools: ['Python', 'JavaScript', 'REST APIs', 'Vite', 'Tailwind CSS', 'Git'],
    github: GITHUB + '/SleepSense_AI',
    alt: 'Illustration of an EEG signal and a sleep-stage chart',
  },
  {
    id: 'pedestrians',
    title: 'Pedestrian Detection',
    description: [
      'Finds pedestrians in street images using HOG features written from scratch in NumPy and a linear classifier.',
      'Scored against OpenCV’s built-in detector on the same test images.',
    ],
    stack: ['Python', 'NumPy', 'scikit-learn', 'OpenCV'],
    tools: ['Git', 'GitHub Actions'],
    github: GITHUB + '/hog-pedestrian-detection',
    alt: 'Street photographs with bounding boxes comparing predicted and labelled pedestrians',
  },
  {
    id: 'loan',
    title: 'Home Loan EMI Calculator',
    description: [
      'Estimates the monthly repayment from the loan amount, interest rate and term.',
      'A chart shows how much of the total goes to interest.',
    ],
    stack: ['React', 'Material UI', 'Chart.js'],
    tools: ['JavaScript'],
    github: '', // The repository is private.
    live: 'https://loan-emi-calculator-livid.vercel.app',
    alt: 'Illustration of a house and a rupee calculator',
  },
  {
    id: 'student',
    title: 'Student Management System',
    description: [
      'Manages student records through Spring Boot REST APIs.',
      'Stores records in SQL so they can be retrieved and updated.',
    ],
    stack: ['Java', 'Spring Boot', 'REST APIs', 'SQL'],
    github: '', // TODO: Public repository URL. The exhibit stays hidden until there is one.
    alt: 'Illustration of student records in a table',
  },
]
export const PROJECTS = ALL_PROJECTS.filter(isPublic)

export const MILESTONES = [
  { date: 'Dec 2026', text: 'Published StockLedger, SleepSense AI and Pedestrian Detection on GitHub.' },
  { date: 'Mar 2026', text: 'Published the Home Loan EMI Calculator.' },
]

export const ALL_PROFILES = [
  // TODO: Fill in public profile URLs and verified values.
  { name: 'GitHub', description: 'Source code and project repositories', url: GITHUB, value: '' },
  { name: 'LeetCode', description: 'Data structures and algorithms', url: '', value: '' },
  { name: 'HackerRank', description: 'Programming challenges', url: '', value: '' },
]
export const PROFILES = ALL_PROFILES.filter(isPublic)

export const CERTIFICATIONS = [
  // TODO: Add verified entries as { title, url }.
]

export const ARTICLES = [
  // TODO: Add published technical writing as { title, url }.
]

export const CONTACT = {
  heading: 'Let’s build something meaningful.',
  invitation: 'Have a Software Engineer opening or a question about a project? Get in touch.',
  messages: {
    sending: 'Sending your message…',
    success: 'Thanks for getting in touch. Your message was sent.',
    empty: 'Please complete all fields before sending.',
    limited: 'Too many requests. Please wait a few minutes and try again, or email me directly.',
    error: 'Your message could not be sent. Please try again or email me directly.',
  },
}
