import { resumeExperiences, resumeProjects, resumeSkills } from './resume.js';

// Public information only. Blank fields mean Aman has not supplied the information.
export const profile = {
  name: 'Aman Jain',
  availability: 'Open to inquiries',
  location: 'Tikamgarh, Madhya Pradesh, India',
  introduction:
    'I’m an aspiring software developer with hands-on experience building web applications and integrating enterprise databases. I work with Java, SQL, JavaScript, and Python. I’m exploring artificial intelligence, especially machine learning and generative AI, while sharpening my problem-solving and software development skills.',
  email: 'amanjain9065@gmail.com',
  phone: '+91 87708 52056',
  github: 'https://github.com/amangit2005',
  linkedin: 'https://www.linkedin.com/in/aman-jain-1497b9341/',
  instagram: '',
  resumeUrl: '/Aman-Jain-Resume.pdf',
};

export const rooms = [
  {
    slug: 'web-development',
    name: 'Web Development',
    role: 'Web Developer',
    short: 'Web',
    code: 'WEB',
    color: '#a9674b',
    description:
      'From the first browser frame to the last API call. Websites and full-stack applications designed to hold together at every screen size.',
    topics: [
      'Responsive websites',
      'Full-stack applications',
      'E-commerce platforms',
      'Backend integrations',
    ],
  },
  {
    slug: 'app-development',
    name: 'App Development',
    role: 'App Developer',
    short: 'Apps',
    code: 'APP',
    color: '#71867d',
    description:
      'Small screens, considered interactions. A space for mobile applications, their interfaces and the features that make them useful.',
    topics: [
      'Mobile applications',
      'Application interfaces',
      'Native interactions',
      'Platform technology',
    ],
  },
  {
    slug: 'ui-ux-design',
    name: 'UI/UX Design',
    role: 'UI/UX Designer',
    short: 'UI/UX',
    code: 'UX',
    color: '#9d9379',
    description:
      'The decisions behind the interface. From mapping a user journey to a prototype you can put in someone’s hands.',
    topics: ['Figma & wireframes', 'User journeys', 'High-fidelity prototypes', 'Design systems'],
  },
  {
    slug: 'backend-development',
    name: 'Backend Development',
    role: 'Backend Developer',
    short: 'Backend',
    code: 'API',
    color: '#798793',
    description:
      'The parts you rarely see: data models, integrations and services that keep an application working.',
    topics: ['API design', 'Data modelling', 'Service integrations', 'Reliability'],
  },
  {
    slug: 'ai-machine-learning',
    name: 'AI & Machine Learning',
    role: 'AI / ML Developer',
    short: 'AI/ML',
    code: 'ML',
    color: '#8c8095',
    description:
      'A room for data experiments and applied machine learning, from a question to a model you can evaluate.',
    topics: ['Data preparation', 'Model evaluation', 'Applied AI', 'Inference interfaces'],
  },
];

export const navigation = [
  { to: '/', label: 'Home' },
  ...rooms.slice(0, 3).map((room) => ({ to: `/${room.slug}`, label: room.name })),
  { to: '/projects', label: 'Projects' },
  { to: '/my-story', label: 'My Story' },
  { to: '/contact', label: 'Contact' },
];

export const starterProjects = [
  {
    slug: 'studio-portfolio',
    title: 'The studio portfolio',
    category: 'web-development',
    order: 1,
    summary:
      'An interactive home for code and design. Five studio doors, a tactile ability card and a guided project inquiry.',
    technologies: ['React', 'Framer Motion', 'Express', 'MongoDB'],
    image: '/media/portfolio.webp',
    imageAlt:
      'Desktop screenshot of this portfolio, with the spiral-bound role index and studio terminal',
    liveUrl: '/',
    githubUrl: '',
    caseStudyUrl: '',
    placeholder: false,
    featured: true,
    caseStudy: [
      {
        heading: 'An index you can explore',
        body: 'The brief for this site was to make a developer portfolio feel like a physical space. An original desktop terminal anchors the introduction. Each discipline has a door with a different finish and a room of its own.',
      },
      {
        heading: 'Motion with a purpose',
        body: 'The role index turns like a small desk calendar. The door wall can be dragged, swiped or navigated with a keyboard. The ability card can be picked up and turned over; reduced-motion visitors get the same content without the movement.',
        image: '/media/door-study.webp',
        imageAlt:
          'The studio directory with the UI/UX door swung open, revealing its topics and entry link.',
      },
      {
        heading: 'From an idea to an inquiry',
        body: 'A five-step form collects the project brief. Express validates it, MongoDB stores it and a server-side mail worker handles the notification independently of the visitor’s browser.',
      },
    ],
  },
  {
    slug: 'mobile-application-slot',
    title: 'Mobile application',
    category: 'app-development',
    order: 2,
    summary:
      'An open place in the archive for Aman’s mobile work. The plate shows an interface layout guide, not a released application.',
    technologies: [],
    image: '/media/mobile-plate.svg',
    imageAlt: 'Original blank mobile layout plate with a screen grid and safe-area guides',
    liveUrl: '',
    githubUrl: '',
    caseStudyUrl: '',
    placeholder: true,
    featured: false,
    caseStudy: [],
  },
  {
    slug: 'interface-design-slot',
    title: 'Interface design',
    category: 'ui-ux-design',
    order: 3,
    summary:
      'Reserved for a confirmed design project. This specimen sheet marks where the wireframes, prototypes and design notes will sit.',
    technologies: [],
    image: '/media/design-plate.svg',
    imageAlt: 'Original design specimen showing typographic construction guides and a colour strip',
    liveUrl: '',
    githubUrl: '',
    caseStudyUrl: '',
    placeholder: true,
    featured: false,
    caseStudy: [],
  },
];

const skillNames = [
  'Frontend Development',
  'Backend Development',
  'Programming Languages',
  'Database Management',
  'AI/ML',
  'Tools and Technologies',
];
export const starterSkills = skillNames.map((name, i) => ({
  slug: ['frontend', 'backend', 'languages', 'databases', 'ai-ml', 'tools'][i],
  name,
  level: null,
  tools: [],
  order: i + 1,
}));

export const experienceKinds = [
  'Education',
  'Internships',
  'Work experience',
  'Freelance work',
  'Achievements',
];
export const starterExperiences = experienceKinds.map((kind, i) => ({
  slug: ['education', 'internships', 'experience', 'freelance', 'achievements'][i],
  kind,
  role: '',
  organization: '',
  startDate: '',
  endDate: '',
  current: false,
  description: '',
  responsibilities: [],
  placeholder: true,
  order: i + 1,
}));

export function orderExperiences(entries) {
  return [...entries].sort((a, b) => {
    const dateA = a.startDate || a.endDate || '';
    const dateB = b.startDate || b.endDate || '';
    return (
      Number(a.placeholder) - Number(b.placeholder) ||
      Number(!dateA) - Number(!dateB) ||
      dateA.localeCompare(dateB) ||
      a.order - b.order
    );
  });
}

// The original install is also the baseline for recognizing untouched records during upgrade.
export const originalContent = {
  projects: starterProjects,
  skills: starterSkills,
  experiences: starterExperiences,
};

export const initialContent = {
  projects: [
    starterProjects[0],
    ...resumeProjects,
    ...starterProjects.slice(1).map((slot) => ({
      ...slot,
      order: slot.order + resumeProjects.length,
    })),
  ],
  skills: resumeSkills,
  experiences: [
    ...resumeExperiences,
    ...starterExperiences.filter((entry) => ['experience', 'freelance'].includes(entry.slug)),
  ],
};
