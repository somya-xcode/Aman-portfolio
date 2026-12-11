// Public catalogue entries transcribed from Aman Jain's résumé.
export const learningStatus = 'Currently learning';

const project = {
  image: '',
  imageAlt: '',
  liveUrl: '',
  githubUrl: '',
  caseStudyUrl: '',
  caseStudy: [],
  featured: true,
  placeholder: false,
};

export const resumeProjects = [
  {
    ...project,
    slug: 'universal-database-system-interface',
    title: 'Universal Database System Interface',
    category: 'backend-development',
    order: 2,
    summary:
      'At Appsquadz, I built a core module for an enterprise tool that lets users query databases, manage their structure, import and export data, and run advanced searches.',
    technologies: ['Java', 'JSP', 'Servlets', 'JDBC', 'SQL', 'JavaScript', 'AJAX', 'Apache Tomcat'],
    githubUrl: 'https://github.com/amangit2005/Universal-Database-Integration',
    caseStudy: [
      {
        heading: 'Connecting different databases',
        body: 'I implemented connectivity across multiple database types using Java, JSP, Servlets, JDBC and SQL.',
      },
      {
        heading: 'From interface to deployment',
        body: 'I built responsive interfaces with HTML, CSS, JavaScript and AJAX, deployed and tested them on Apache Tomcat, and documented the system with UML use-case and sequence diagrams.',
      },
    ],
  },
  {
    ...project,
    slug: 'expense-tracker',
    title: 'Expense Tracker',
    category: 'web-development',
    order: 3,
    summary:
      'A personal finance dashboard for recording expenses, grouping them by category and visualizing spending.',
    technologies: ['HTML', 'CSS', 'JavaScript'],
  },
  {
    ...project,
    slug: 'weather-app',
    title: 'Weather App',
    category: 'web-development',
    order: 4,
    summary:
      'Search for a city to see its current temperature, humidity and weather conditions, fetched from a public REST API.',
    technologies: ['HTML', 'CSS', 'JavaScript', 'REST API'],
    githubUrl: 'https://github.com/amangit2005/weather-app',
  },
];

export const resumeSkills = [
  {
    slug: 'frontend',
    name: 'Frontend Development',
    tools: ['HTML', 'CSS', 'JavaScript', 'Bootstrap', 'AJAX'],
  },
  { slug: 'backend', name: 'Backend Development', tools: ['Java Servlets', 'JSP', 'Apache Tomcat'] },
  { slug: 'languages', name: 'Programming Languages', tools: ['Python', 'Java'] },
  { slug: 'databases', name: 'Database Management', tools: ['SQL', 'JDBC'] },
  {
    slug: 'ai-ml',
    name: 'AI/ML',
    status: learningStatus,
    tools: ['Machine Learning', 'Generative AI', 'Pandas'],
  },
  {
    slug: 'tools',
    name: 'Tools and Technologies',
    tools: ['Git', 'GitHub', 'UML use-case and sequence diagrams'],
  },
  {
    slug: 'core-cs',
    name: 'Computer Science',
    tools: ['Data Structures & Algorithms', 'Operating Systems'],
  },
  {
    slug: 'working-style',
    name: 'Working Style',
    tools: ['Growth mindset', 'Solution-oriented', 'Collaborative', 'Detail-oriented'],
  },
].map((skill, i) => ({ ...skill, order: i + 1, level: null }));

const chapter = {
  startDate: '',
  endDate: '',
  current: false,
  responsibilities: [],
  placeholder: false,
};
const school = 'Saroj Convent Higher Secondary School (M.P. Board)';

export const resumeExperiences = [
  {
    ...chapter,
    slug: 'class-x',
    kind: 'Education',
    role: 'Secondary — Class X',
    organization: school,
    endDate: '2022',
    description: 'Completed Class X under the Madhya Pradesh Board.',
  },
  {
    ...chapter,
    slug: 'class-xii',
    kind: 'Education',
    role: 'Higher Secondary — Class XII',
    organization: school,
    endDate: '2024',
    description: 'Completed Class XII under the Madhya Pradesh Board.',
  },
  {
    ...chapter,
    slug: 'internships',
    kind: 'Internships',
    role: 'Software Development Intern',
    organization: 'Appsquadz',
    startDate: '2026',
    description: 'Built a core module for the Universal Database System Interface (UDBI).',
    responsibilities: [
      'Connected multiple database types using Java, JSP, Servlets, JDBC and SQL.',
      'Built responsive web interfaces with HTML, CSS, JavaScript and AJAX and tested them on Apache Tomcat.',
      'Documented the system with UML use-case and sequence diagrams.',
    ],
  },
  {
    ...chapter,
    slug: 'education',
    kind: 'Education',
    role: 'Bachelor of Computer Application (BCA)',
    organization: 'Teerthankar Mahaveer University',
    current: true,
    endDate: '2027',
    description:
      'I’m pursuing my BCA with an interest in full-stack development, enterprise databases and applied AI.',
  },
  {
    ...chapter,
    slug: 'achievements',
    kind: 'Achievements',
    role: 'Certifications & achievements',
    organization: '',
    description:
      'My certifications and practical programs in AI, data analytics and communications:',
    responsibilities: [
      'Oracle Generative AI Certified Professional — Oracle',
      'AI Agent Development — Kaggle (by Google)',
      'IEEE Certification — Hands-on Experience in Communication Domain',
      'Working with AI — HP LIFE',
      'Gen AI-Powered Data Analytics Virtual Program — Forage',
    ],
  },
].map((entry, i) => ({ ...entry, order: i + 1 }));
