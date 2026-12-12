export const NAV_LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'coding', label: 'Coding' },
  { id: 'education', label: 'Education' },
  { id: 'achievements', label: 'Achievements' },
  { id: 'contact', label: 'Contact' },
]

export const SKILLS = [
  { name: 'Java', type: 'Language', icon: '☕' },
  { name: 'Python', type: 'Language', icon: '🐍' },
  { name: 'DSA', type: 'Concept', icon: '🧠' },
  { name: 'OOP', type: 'Concept', icon: '🧩' },
  { name: 'DBMS', type: 'Concept', icon: '🗃️' },
  { name: 'Git', type: 'Tool', icon: '🔧' },
  { name: 'VS Code', type: 'Tool', icon: '💻' },
]

export const PROJECTS = [
  {
    title: 'Deep Learning EEG Sleep Stage Classification System',
    description:
      'Built a deep learning pipeline to classify sleep stages from EEG signals with preprocessing, feature extraction, and sequence modeling.',
    stack: ['Python', 'TensorFlow', 'NumPy', 'Signal Processing'],
    github: 'https://github.com/hemnath/eeg-sleep-stage-classification',
  },
  {
    title: 'Java DSA Problem Tracker',
    description:
      'Developed a Java-based console application to practice, tag, and track DSA problems by topic, difficulty, and revision status.',
    stack: ['Java', 'OOP', 'Collections', 'File Handling'],
    github: 'https://github.com/hemnath/java-dsa-problem-tracker',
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
