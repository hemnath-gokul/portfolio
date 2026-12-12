export const EDUCATION = {
  degree: 'B.E. in Computer Science and Engineering',
  institute: 'Sathyabama Institute of Science and Technology, Chennai',
  year: 2026,
}

export const PROFILE = {
  name: 'Hemnath Gokul',
  initials: 'HG',
  badge: 'Fresher · Software Engineer · Java & Full-Stack',
  status: EDUCATION.year + ' graduate | Fresher | Open to Software Engineer roles',
  summary: 'B.E. CSE from ' + EDUCATION.institute + '.',
  about: [
    'I graduated from ' + EDUCATION.institute + ', in ' + EDUCATION.year + ' with a B.E. in Computer Science and Engineering. I’m a fresher looking for my first Software Engineer role.',
    'I build full-stack applications with Java, Spring Boot and React. In my AI/ML projects, I use Python to turn EEG recordings into sleep-stage reports and detect pedestrians in images.',
  ],
}

export const GITHUB = 'https://github.com/hemnath-gokul'
export const EMAIL = 'hemsist@gmail.com'
export const SOCIALS = [
  { label: 'Email', href: 'mailto:' + EMAIL, text: EMAIL },
  { label: 'GitHub', href: GITHUB, text: 'github.com/hemnath-gokul' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/hemnathcs/', text: 'linkedin.com/in/hemnathcs' },
]

export const NAV_LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'projects', label: 'Projects' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'coding', label: 'Profiles' },
  { id: 'education', label: 'Education' },
  { id: 'contact', label: 'Contact' },
]

export const SKILLS = [
  { category: 'Languages', items: ['Java', 'Python', 'JavaScript', 'SQL'] },
  { category: 'Backend', items: ['Spring Boot', 'Spring Data JPA', 'Spring Security', 'REST APIs', 'FastAPI', 'Node/Express'] },
  { category: 'Frontend', items: ['React', 'Vite', 'Tailwind CSS'] },
  { category: 'AI/ML', items: ['PyTorch', 'TensorFlow', 'OpenCV', 'CNN-LSTM'] },
  { category: 'Databases', items: ['MySQL', 'MongoDB'] },
  { category: 'Tools', items: ['Git', 'GitHub Actions', 'Docker', 'Postman', 'Maven'] },
]

export const PROJECTS = [
  {
    title: 'Deep Learning EEG Sleep Stage Classification System',
    description:
      'Built a deep learning pipeline to classify sleep stages from EEG signals with preprocessing, feature extraction, and sequence modeling.',
    stack: ['Python', 'TensorFlow', 'NumPy', 'Signal Processing'],
    github: 'https://github.com/hemnath-gokul/eeg-sleep-stage-classification',
  },
  {
    title: 'Java DSA Problem Tracker',
    description:
      'Developed a Java-based console application to practice, tag, and track DSA problems by topic, difficulty, and revision status.',
    stack: ['Java', 'OOP', 'Collections', 'File Handling'],
    github: 'https://github.com/hemnath-gokul/java-dsa-problem-tracker',
  },
]

export const CODING_STATS = [
  { label: 'LeetCode Problems', value: '250+' },
  { label: 'HackerRank Badges', value: '6' },
  { label: 'Weekly Practice', value: '5 days' },
]

export const ACHIEVEMENTS = [
  'Solved 250+ DSA problems across coding platforms.',
  'Completed Java and DBMS certification coursework.',
  'Consistently practiced placement-focused coding rounds.',
]
