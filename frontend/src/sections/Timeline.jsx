import { useState } from 'react';
import { AnimatePresence, m as motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { orderExperiences } from '@aman/content/portfolio';
import { usePortfolio } from '../hooks/usePortfolio';
import '../styles/story.css';

const dateFormat = new Intl.DateTimeFormat('en', {
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});
function formatDate(value) {
  if (!value || value.length === 4) return value;
  return dateFormat.format(new Date(`${value}-01T00:00:00Z`));
}
function chapterMeta(entry) {
  let end = formatDate(entry.endDate);
  if (entry.current) end = end ? `Expected ${end}` : 'Present';
  const dates = [formatDate(entry.startDate), end].filter(Boolean).join(' — ');
  return [dates, entry.organization].filter(Boolean).join(' / ');
}
export default function Timeline({ page = false }) {
  const { experiences } = usePortfolio();
  const published = experiences.filter((entry) => !entry.placeholder);
  const entries = orderExperiences(published.length ? published : experiences);
  const [selection, setSelection] = useState('');
  const reduced = useReducedMotion();
  const index = Math.max(
    0,
    entries.findIndex((e) => e.slug === selection)
  );
  const selected = entries[index];
  const Heading = page ? 'h1' : 'h2';
  return (
    <section id="story" className="story-section section">
      <div className="wrap">
        <div className="story-grid">
          <div className="intro-stack">
            <span className="eyebrow">03 / My story</span>
            <Heading className="display">
              The story
              <br />
              <em>so far.</em>
            </Heading>
            <p className="lead">
              A chronological notebook of learning, work and the milestones in between.
            </p>
            {!page && (
              <Link className="text-link" to="/my-story">
                Open story index <ArrowUpRight />
              </Link>
            )}
          </div>
          {selected ? (
            <div className="timeline">
              <div className="chapter-tabs" aria-label="Timeline chapters">
                {entries.map((entry, i) => (
                  <button
                    key={entry.slug}
                    aria-label={`Chapter ${String(i + 1).padStart(2, '0')}: ${entry.role || entry.kind}`}
                    aria-pressed={i === index}
                    onClick={() => setSelection(entry.slug)}
                    className={i === index ? 'selected' : ''}
                  >
                    <i />
                    <span className="mono">{String(i + 1).padStart(2, '0')}</span>
                  </button>
                ))}
              </div>
              <AnimatePresence mode="wait" initial={false}>
                <motion.article
                  className="chapter"
                  key={selected.slug}
                  initial={{ opacity: 0, x: reduced ? 0 : 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: reduced ? 0 : 0.15 }}
                >
                  <span className="mono">
                    {selected.placeholder ? 'Unfilled chapter' : selected.kind} /{' '}
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <h3>{selected.role || selected.kind}</h3>
                  <div className="chapter-meta">
                    {chapterMeta(selected)}
                  </div>
                  <p>
                    {selected.description ||
                      'This space is reserved for a confirmed entry in Aman’s timeline.'}
                  </p>
                  {selected.responsibilities.length > 0 && (
                    <ul>
                      {selected.responsibilities.map((r) => (
                        <li key={r}>{r}</li>
                      ))}
                    </ul>
                  )}
                </motion.article>
              </AnimatePresence>
              <div className="timeline-tools">
                <span className="mono">
                  Chapter {String(index + 1).padStart(2, '0')} /{' '}
                  {String(entries.length).padStart(2, '0')}
                </span>
                <div>
                  <button
                    className="round"
                    aria-label="Previous chapter"
                    disabled={index === 0}
                    onClick={() => setSelection(entries[index - 1].slug)}
                  >
                    <ArrowLeft />
                  </button>
                  <button
                    className="round"
                    aria-label="Next chapter"
                    disabled={index === entries.length - 1}
                    onClick={() => setSelection(entries[index + 1].slug)}
                  >
                    <ArrowRight />
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <p className="lead">The timeline is open for its first entry.</p>
          )}
        </div>
      </div>
    </section>
  );
}
