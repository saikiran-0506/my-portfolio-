export type ProjectCategory = 'all' | 'ml' | 'field' | 'fullstack';

export interface ArchitectureStep {
  id: string;
  layer: string;
  title: string;
  detail: string;
}

export interface ProjectItem {
  id: 'recovery' | 'volttrack' | 'taskstream';
  index: string;
  title: string;
  subtitle: string;
  category: Exclude<ProjectCategory, 'all'>;
  categoryLabel: string;
  stack: string[];
  summary: string;
  highlights: string[];
  sandboxTab: 'recovery' | 'volttrack' | 'taskstream';
  architecture: ArchitectureStep[];
  featuredSpan: 'wide' | 'tall';
}

export interface SkillGroup {
  id: string;
  label: string;
  items: string[];
  relatedProjects: ProjectItem['id'][];
}

export interface EducationEntry {
  period: string;
  degree: string;
  institution: string;
  score: string;
}

export interface CertificationEntry {
  title: string;
  issuer: string;
  detail: string;
}

export const RESUME_URL = '/assets/aistudio/saikiran_resume_ab1e8206.pdf';

export const PROFILE = {
  fullName: 'Dulla Sai Kiran',
  displayName: 'Dulla Sai Kiran',
  location: 'Hyderabad, Telangana, India',
  graduation: 'B.Tech CSE, Class of 2026',
  phone: '+91 8247260305',
  email: 'saikirandulla1@gmail.com',
  githubUrl: 'https://github.com/saikiran-0506',
  githubHandle: 'saikiran-0506',
  linkedinUrl: 'https://www.linkedin.com/in/sai-kiran-dulla-40856839a/',
  portfolioUrl: 'https://ais-pre-ighnhigjncgksojr47wlyq-456131682978.asia-northeast1.run.app',
  headline: 'Software shaped by logic, data, and field craft.',
  summary:
    'Entry-level Software Developer and 2026 B.Tech Computer Science and Engineering graduate with project experience across Python, JavaScript, React, Node.js, Flask, and SQL. Focused on junior software, backend, full-stack, and QA automation engineering.',
  languages: [
    { name: 'English', level: 'Professional' },
    { name: 'Telugu', level: 'Native' },
    { name: 'Hindi', level: 'Professional' },
  ],
  problemSolving:
    'Practicing coding problems in Python and Java on LeetCode and HackerRank; currently studying trees, graphs, and dynamic programming.',
};

export const PROOF_METRICS = [
  { value: '3', label: 'Featured Projects', note: 'Full-stack, ML, field UI' },
  { value: '7.5', label: 'B.Tech CGPA', note: '2022–2026 CSE' },
  { value: '2', label: 'Certifications', note: 'IBM SkillsBuild · Infosys' },
  { value: '3', label: 'Languages', note: 'English · Telugu · Hindi' },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'recovery',
    index: '01',
    title: 'Recovery Time Prediction',
    subtitle: 'Clinical Analytics Web App',
    category: 'ml',
    categoryLabel: 'ML & Analytics',
    stack: ['Python', 'Flask', 'Scikit-learn', 'Pandas', 'JavaScript', 'Chart.js'],
    summary:
      'A web application that estimates recovery duration from clinical dataset inputs and renders validation-backed trend curves in the browser.',
    highlights: [
      'Built a web application to estimate recovery duration from clinical dataset inputs.',
      'Used Pandas and Scikit-learn to prepare data and train regression models; reviewed model performance using validation data.',
      'Created Flask REST endpoints to return prediction results and connected them to a browser interface with Chart.js visualizations.',
    ],
    sandboxTab: 'recovery',
    featuredSpan: 'wide',
    architecture: [
      {
        id: 'input',
        layer: 'Client',
        title: 'Clinical Input Form',
        detail: 'Collects structured patient parameters in JavaScript before posting JSON payloads.',
      },
      {
        id: 'api',
        layer: 'API',
        title: 'Flask REST Endpoint',
        detail: 'Validates inputs, aligns feature columns, and invokes the trained Scikit-learn regressor.',
      },
      {
        id: 'ml',
        layer: 'Pipeline',
        title: 'Pandas & Regression Model',
        detail: 'Handles dataset cleaning, train/validation splits, and duration estimation.',
      },
      {
        id: 'viz',
        layer: 'Visualization',
        title: 'Chart.js Trend View',
        detail: 'Displays predicted recovery curves and comparative validation baselines.',
      },
    ],
  },
  {
    id: 'volttrack',
    index: '02',
    title: 'VoltTrack Pro',
    subtitle: 'Field Operations Interface',
    category: 'field',
    categoryLabel: 'Field Systems',
    stack: ['JavaScript (ES6+)', 'Tailwind CSS', 'HTML5', 'LocalStorage'],
    summary:
      'A responsive, offline-capable interface for Lockout/Tagout (LOTO) field workflows with role-based administrative access patterns.',
    highlights: [
      'Developed a responsive interface for field workflows, including Lockout/Tagout (LOTO) procedures.',
      'Used LocalStorage to retain field activity in the browser for offline access.',
      'Added role-based access patterns to administrative screens to separate access by clearance level.',
    ],
    sandboxTab: 'volttrack',
    featuredSpan: 'tall',
    architecture: [
      {
        id: 'role',
        layer: 'Access',
        title: 'Clearance Gate',
        detail: 'Separates field operator workflows from supervisor and administrator release controls.',
      },
      {
        id: 'loto',
        layer: 'Workflow',
        title: 'LOTO State Machine',
        detail: 'Tracks isolated, tagged, verified, and energized states across electrical panels.',
      },
      {
        id: 'store',
        layer: 'Storage',
        title: 'Offline LocalStorage',
        detail: 'Persists panel lock states and timestamps in the browser with zero network dependency.',
      },
      {
        id: 'ui',
        layer: 'Interface',
        title: 'Responsive Field Grid',
        detail: 'Built with ES6+ and Tailwind CSS for high-contrast operation on desktop and tablet.',
      },
    ],
  },
  {
    id: 'taskstream',
    index: '03',
    title: 'TaskStream',
    subtitle: 'Full-Stack Task Collaboration Platform',
    category: 'fullstack',
    categoryLabel: 'Full-Stack',
    stack: ['React.js', 'Node.js', 'Express.js', 'SQL', 'Tailwind CSS'],
    summary:
      'A full-stack task-tracking platform with project boards, JWT-authenticated REST APIs, parameterized SQL queries, and debounced search controls.',
    highlights: [
      'Built a task-tracking application with task assignment, project boards, and status filters.',
      'Created authenticated REST API routes using JWT and used parameterized SQL queries for database operations.',
      'Developed reusable React components with shared state and debounced input controls.',
    ],
    sandboxTab: 'taskstream',
    featuredSpan: 'wide',
    architecture: [
      {
        id: 'react',
        layer: 'Frontend',
        title: 'Reusable React Board',
        detail: 'Shared state, status filters, and debounced input controls keep filtering smooth.',
      },
      {
        id: 'auth',
        layer: 'Security',
        title: 'JWT Route Guard',
        detail: 'Express middleware verifies bearer tokens before granting access to project mutations.',
      },
      {
        id: 'sql',
        layer: 'Database',
        title: 'Parameterized SQL',
        detail: 'All reads and writes bind query values separately to prevent SQL injection.',
      },
      {
        id: 'state',
        layer: 'API',
        title: 'REST Resource Layer',
        detail: 'Clean endpoints handle assignment, board status transitions, and filter queries.',
      },
    ],
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: 'programming',
    label: 'Programming',
    items: ['C', 'C++', 'Python', 'Java', 'JavaScript (ES6+)', 'SQL'],
    relatedProjects: ['recovery', 'volttrack', 'taskstream'],
  },
  {
    id: 'web',
    label: 'Web',
    items: ['React.js', 'Node.js', 'Express.js', 'Flask', 'HTML5', 'CSS3', 'Tailwind CSS'],
    relatedProjects: ['recovery', 'volttrack', 'taskstream'],
  },
  {
    id: 'data',
    label: 'Data & ML',
    items: ['Pandas', 'Scikit-learn', 'Chart.js'],
    relatedProjects: ['recovery'],
  },
  {
    id: 'tools',
    label: 'Tools',
    items: ['Git', 'GitHub', 'Linux/Unix', 'GitHub Pages'],
    relatedProjects: ['volttrack', 'taskstream'],
  },
  {
    id: 'fundamentals',
    label: 'Fundamentals',
    items: ['Data Structures & Algorithms', 'OOP', 'DBMS', 'REST APIs'],
    relatedProjects: ['recovery', 'taskstream'],
  },
];

export const EDUCATION: EducationEntry[] = [
  {
    period: '2022–2026',
    degree: 'B.Tech in Computer Science and Engineering',
    institution: 'Siddhartha Institute of Technology and Sciences, Hyderabad',
    score: 'CGPA 7.5',
  },
  {
    period: 'Intermediate',
    degree: 'Higher Secondary Education',
    institution: 'Sri Chaitanya Junior Kalasala',
    score: 'CGPA 6.0',
  },
  {
    period: 'Secondary',
    degree: 'Secondary School Certificate',
    institution: 'Sai Siddhartha High School',
    score: 'CGPA 9.2',
  },
];

export const CERTIFICATIONS: CertificationEntry[] = [
  {
    title: 'Artificial Intelligence Fundamentals',
    issuer: 'IBM SkillsBuild',
    detail: 'Core concepts in machine learning workflows, data preparation, and applied AI.',
  },
  {
    title: 'Arduino Traffic Lights & Neural Networks',
    issuer: 'Infosys Springboard Workshop',
    detail: 'Hands-on workshop combining embedded traffic control logic with neural network fundamentals.',
  },
];

export const PORTFOLIO_RESUME_ENTRY = {
  title: 'Interactive Developer Portfolio Website',
  subtitle: 'Personal Engineering Portfolio & Interactive Sandbox',
  stack: ['React.js', 'TypeScript', 'Tailwind CSS', 'Vite', 'HTML5 Canvas', 'LocalStorage'],
  url: PROFILE.portfolioUrl,
  highlights: [
    'Built a responsive developer portfolio featuring interactive case studies, a live ML recovery estimator, and BFS/DP algorithm visualizers.',
    'Engineered interactive CS question quizzes, code-output challenges, and logic mini-games with LocalStorage persistence and unit-tested scoring logic.',
    'Implemented keyboard-accessible dialogs, high-contrast dark/light themes, and a print-ready ATS-friendly resume view with plain-text export.',
  ],
};

export const MARQUEE_TOKENS = [
  'Python',
  'React.js',
  'Node.js',
  'Express.js',
  'Flask',
  'SQL',
  'Pandas',
  'Scikit-learn',
  'Chart.js',
  'JavaScript (ES6+)',
  'Tailwind CSS',
  'REST APIs',
  'Data Structures',
  'Git & GitHub',
  'Linux/Unix',
];
