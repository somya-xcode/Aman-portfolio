import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Search } from 'lucide-react';
import { roomLabel, rooms } from '@aman/content/portfolio';
import { usePortfolio } from '../hooks/usePortfolio';
import { ContactCTA, InquiryLink } from '../components/Frame';
import ProjectEntry, { ProjectImage, ProjectResourceLinks, Tags } from '../components/ProjectEntry';
import '../styles/projects.css';

export function BackLink({ to = '/', children = 'Back to home' }) {
  return (
    <Link className="back-link mono" to={to}>
      <ArrowLeft size={14} />
      {children}
    </Link>
  );
}
export function NotFound() {
  return (
    <section className="wrap page-intro intro-stack">
      <span className="eyebrow">404 / Off the index</span>
      <h1 className="display">Room not found.</h1>
      <p className="lead">That address doesn’t belong to a published page.</p>
      <BackLink />
    </section>
  );
}
export function Projects() {
  const { projects } = usePortfolio();
  const [params, setParams] = useSearchParams();
  const category = rooms.find((room) => room.slug === params.get('category'))?.slug || '';
  const q = params.get('q') || '';
  const update = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true, preventScrollReset: true });
  };
  const matches = projects.filter(
    (p) =>
      (!category || p.category === category) &&
      [p.title, p.summary, ...p.technologies]
        .join(' ')
        .toLowerCase()
        .includes(q.trim().toLowerCase())
  );
  return (
    <>
      <div className="wrap">
        <div className="page-intro intro-stack">
          <BackLink />
          <span className="eyebrow">Index / All disciplines</span>
          <h1 className="display">
            Project <em>archive.</em>
          </h1>
          <p className="lead">
            Browse my web applications and backend projects by technology or discipline.
          </p>
        </div>
        <div className="archive-filters">
          <div className="filter-list" aria-label="Filter by discipline">
            {[{ slug: '', short: 'All work' }, ...rooms].map((r) => (
              <button
                key={r.slug}
                className={category === r.slug ? 'selected' : ''}
                aria-pressed={category === r.slug}
                onClick={() => update('category', r.slug)}
              >
                {roomLabel(r, true)}
              </button>
            ))}
          </div>
          <label className="search">
            <Search size={16} />
            <input
              type="search"
              aria-label="Search projects"
              placeholder="Search the archive"
              value={q}
              maxLength={100}
              onChange={(e) => update('q', e.target.value)}
            />
          </label>
        </div>
        <p className="result-count mono" aria-live="polite">
          {String(matches.length).padStart(2, '0')} {matches.length === 1 ? 'record' : 'records'}
        </p>
        <div className="work-list">
          {matches.map((p, i) => (
            <ProjectEntry key={p.slug} project={p} number={i + 1} />
          ))}
          {!matches.length && (
            <div className="empty-state">
              <h2>No matching records.</h2>
              <p>Try a different discipline or search term.</p>
              <button className="button" onClick={() => setParams({})}>
                Clear filters
              </button>
            </div>
          )}
        </div>
      </div>
      <ContactCTA />
    </>
  );
}
export function Discipline() {
  const { roomSlug } = useParams();
  const { projects } = usePortfolio();
  const i = rooms.findIndex((r) => r.slug === roomSlug),
    room = rooms[i];
  if (!room) return <NotFound />;
  const list = projects.filter((p) => p.category === roomSlug);
  const nextRoom = rooms[(i + 1) % rooms.length];
  return (
    <>
      <div className="wrap">
        <div className="page-intro intro-stack">
          <BackLink to="/#doors">Home / Back to the doors</BackLink>
          <span className="eyebrow">
            Room 0{i + 1} / {room.status || room.code}
          </span>
          <h1 className="display">
            {room.name}
            <span className="period">.</span>
          </h1>
          <p className="lead">{room.description}</p>
        </div>
        <div className="room-index">
          <span className="mono">{room.status ? 'What I’m learning' : 'Inside this room'}</span>
          <ul>
            {room.topics.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
        <div className="work-list">
          {list.map((p, n) => (
            <ProjectEntry key={p.slug} project={p} number={n + 1} />
          ))}
          {!list.length && room.status && (
            <div className="empty-state">
              <span className="eyebrow">Learning projects</span>
              <h2>First project pending.</h2>
              <p>I’ll add my first AI/ML project here when it’s ready to share.</p>
            </div>
          )}
          {!list.length && !room.status && (
            <div className="empty-state">
              <span className="eyebrow">Open archive</span>
              <h2>No published records yet.</h2>
              <p>This room is ready for Aman’s {room.short.toLowerCase()} work.</p>
              <InquiryLink className="button">
                Discuss a project <ArrowUpRight />
              </InquiryLink>
            </div>
          )}
        </div>
        <Link to={`/${nextRoom.slug}`} className="next-room">
          <span className="mono">Next room</span>
          {roomLabel(nextRoom)} <ArrowUpRight />
        </Link>
      </div>
      {!room.status && <ContactCTA />}
    </>
  );
}
function ProjectLinks({ project }) {
  return (
    <div className="actions project-links">
      <ProjectResourceLinks project={project} includeCase className="button" />
      {!project.githubUrl && <span className="mono">Repository not listed</span>}
    </div>
  );
}
export function ProjectDetail() {
  const { slug } = useParams();
  const { projects, loading } = usePortfolio();
  const p = projects.find((project) => project.slug === slug);
  if (!p)
    return loading ? (
      <div className="wrap page-intro" role="status">
        Opening record…
      </div>
    ) : (
      <NotFound />
    );
  const room = rooms.find((r) => r.slug === p.category);
  return (
    <>
      <div className="wrap">
        <div className="page-intro intro-stack">
          <BackLink to="/projects">Back to project archive</BackLink>
          <span className="eyebrow">
            {p.placeholder ? 'Editable archive slot' : 'Project record'} /{' '}
            {room && roomLabel(room, true)}
          </span>
          <h1 className="display">
            {p.title}
            <span className="period">.</span>
          </h1>
          <p className="lead">{p.summary}</p>
          <Tags values={p.technologies} />
        </div>
        {p.image && (
          <div className="detail-plate">
            <ProjectImage project={p} eager />
          </div>
        )}
        <div className="case-notes">
          <div>
            <span className="eyebrow">{p.placeholder ? 'Archive notes' : 'Case notes'}</span>
            <ProjectLinks project={p} />
          </div>
          <div>
            {p.caseStudy.map((c, i) => (
              <article key={i}>
                <span className="mono">Note / {String(i + 1).padStart(2, '0')}</span>
                <h2>{c.heading}</h2>
                <p>{c.body}</p>
                {c.image && (
                  <img
                    className="case-image"
                    src={c.image}
                    alt={c.imageAlt || c.heading}
                    loading="lazy"
                    decoding="async"
                  />
                )}
              </article>
            ))}
            {!p.caseStudy.length && (
              <p>
                {p.placeholder
                  ? 'The project name, screenshots, technologies and links will be added when Aman supplies a verified project. The illustration is a layout specimen.'
                  : 'No additional case notes have been published for this record.'}
              </p>
            )}
          </div>
        </div>
        <BackLink />
      </div>
      {!room?.status && <ContactCTA />}
    </>
  );
}
