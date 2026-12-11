import { roomLabel, rooms } from './portfolio.js';

const home = {
  title: 'Aman Jain — BCA Student & Developer',
  description:
    'Explore Aman Jain’s web and database projects, his Appsquadz internship and his BCA studies. Download his résumé or get in touch.',
};
const pages = {
  '/projects': [
    'Project archive',
    'Browse Aman’s web and backend projects by discipline, technology or title.',
  ],
  '/my-story': [
    'My story',
    'Aman’s timeline of education, professional experience and independent work.',
  ],
  '/contact': [
    'Project inquiry',
    'Describe your idea, budget and timeline in five short steps to get in touch with Aman Jain.',
  ],
};
export function metadata(path, projects = []) {
  path = path.replace(/\/+$/, '') || '/';
  if (path === '/' || path === '/home') return home;
  if (path === '/admin')
    return {
      title: 'Content desk — Aman Jain',
      description: 'Private portfolio content management.',
      noindex: true,
    };
  const room = rooms.find((r) => `/${r.slug}` === path);
  const project = projects.find((p) => `/projects/${p.slug}` === path);
  const page =
    pages[path] ||
    (room && [roomLabel(room), room.description]) ||
    (project && [project.title, project.summary]);
  return page
    ? {
        title: `${page[0]} — Aman Jain`,
        description: page[1],
        noindex: Boolean(project?.placeholder),
      }
    : {
        title: 'Page not found — Aman Jain',
        description: 'Return to the studio or explore the project archive.',
        noindex: true,
        notFound: true,
      };
}
