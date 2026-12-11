import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { roomLabel, rooms } from '@aman/content/portfolio';
import Reveal from './Reveal';
import '../styles/projects.css';

export function Tags({ values }) {
  return (
    values?.length > 0 && (
      <ul className="tags" aria-label="Technologies">
        {values.map((tag) => (
          <li key={tag}>{tag}</li>
        ))}
      </ul>
    )
  );
}
export function ProjectResourceLinks({ project, className = 'text-link', includeCase = false }) {
  const links = [
    [project.liveUrl, 'Live website'],
    [project.githubUrl, 'GitHub repository'],
  ];
  if (includeCase) links.push([project.caseStudyUrl, 'External case study']);
  return links
    .filter(([url]) => url)
    .map(([url, title]) =>
      url.startsWith('/') ? (
        <Link key={title} className={className} to={url}>
          {title}
          <ArrowUpRight />
        </Link>
      ) : (
        <a key={title} className={className} href={url} target="_blank" rel="noreferrer">
          {title}
          <ArrowUpRight />
        </a>
      )
    );
}
export function ProjectImage({ project, eager = false }) {
  return (
    <div className={`project-plate ${project.slug === 'studio-portfolio' ? 'folio-plate' : ''}`}>
      {project.image ? (
        <img
          src={project.image}
          alt={project.imageAlt || `Preview of ${project.title}`}
          width="1080"
          height="660"
          loading={eager ? 'eager' : 'lazy'}
        />
      ) : (
        <span className="project-title-plate" aria-hidden="true">
          <small className="mono">AJ / Project archive</small>
          {project.title}
        </span>
      )}
      {project.slug === 'studio-portfolio' && (
        <span className="plate-stamp mono">AJ / Browser study — 01</span>
      )}
    </div>
  );
}
export default function ProjectEntry({ project, number }) {
  const room = rooms.find((r) => r.slug === project.category);
  return (
    <Reveal>
      <article className="project-entry">
        <Link to={`/projects/${project.slug}`} className="preview-link">
          <span className="sr-only">View {project.title}: </span>
          <ProjectImage project={project} />
          <span className="preview-action">
            <ArrowUpRight />
          </span>
        </Link>
        <div className="project-copy">
          <span className="mono project-index">
            No. {String(number).padStart(2, '0')} / {room && roomLabel(room)}
          </span>
          <span className="record-label">
            {project.placeholder ? 'Open archive slot' : 'Project record'}
          </span>
          <h3>
            <Link to={`/projects/${project.slug}`}>{project.title}</Link>
          </h3>
          <p>{project.summary}</p>
          <Tags values={project.technologies} />
          <div className="actions">
            <Link className="text-link" to={`/projects/${project.slug}`}>
              {project.placeholder
                ? 'View archive slot'
                : project.caseStudy?.length
                  ? 'Read case study'
                  : 'Project details'}{' '}
              <ArrowUpRight />
            </Link>
            <ProjectResourceLinks project={project} />
          </div>
        </div>
      </article>
    </Reveal>
  );
}
