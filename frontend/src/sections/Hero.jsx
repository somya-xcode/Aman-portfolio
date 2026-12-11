import { useEffect, useState } from 'react';
import { AnimatePresence, m as motion, useReducedMotion } from 'framer-motion';
import {
  ArrowDown,
  ArrowDownRight,
  ArrowUpRight,
  Download,
  Layers2,
  MapPin,
  Pause,
  Play,
  Plus,
} from 'lucide-react';
import { activeRooms, profile } from '@aman/content/portfolio';
import { InquiryLink } from '../components/Frame';
import '../styles/hero.css';

function RoleIndex() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced || paused) return;
    const id = setInterval(() => {
      if (!document.hidden) setIndex((i) => (i + 1) % activeRooms.length);
    }, 4200);
    return () => clearInterval(id);
  }, [reduced, paused]);
  return (
    <div className="role-index">
      <div className="binding" aria-hidden="true">
        {Array.from({ length: 9 }, (_, i) => (
          <i key={i} />
        ))}
      </div>
      <button
        type="button"
        className="role-sheet"
        onClick={() => {
          setPaused(true);
          setIndex((index + 1) % activeRooms.length);
        }}
      >
        <span className="sheet-meta mono">
          <span>Discipline index</span>
          <span>0{index + 1} / {String(activeRooms.length).padStart(2, '0')}</span>
        </span>
        <span className="sheet-word">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={index}
              initial={{ rotateX: reduced ? 0 : -50, opacity: 0.2 }}
              animate={{ rotateX: 0, opacity: 1 }}
              exit={{ rotateX: reduced ? 0 : 46, opacity: 0.1 }}
              transition={{ duration: reduced ? 0 : 0.19 }}
            >
              {activeRooms[index].role}
            </motion.span>
          </AnimatePresence>
        </span>
        <span className="sr-only"> — Show next role</span>
      </button>
      {!reduced && (
        <button
          className="role-pause"
          aria-label={paused ? 'Play role rotation' : 'Pause role rotation'}
          onClick={() => setPaused(!paused)}
        >
          {paused ? <Play size={12} /> : <Pause size={12} />}
        </button>
      )}
    </div>
  );
}
export default function Hero({ openAbility }) {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="wrap">
        <div className="hero-main">
          <div className="hero-copy">
            <div className="eyebrow hero-intro">
              BCA Student <span>/</span> Full-stack Developer
            </div>
            <h1 id="hero-title">
              <span>Hi, I'm</span>{' '}
              <span>
                Aman Jain<span className="period">.</span>
              </span>
            </h1>
            <RoleIndex />
            <p className="hero-description">{profile.introduction}</p>
            <div className="actions">
              <InquiryLink className="button primary">
                Hire Me <ArrowUpRight />
              </InquiryLink>
              <a href="#projects" className="button">
                Explore My Work <ArrowDownRight />
              </a>
              <a href={profile.resumeUrl} className="text-link" download>
                Download résumé (PDF) <Download />
              </a>
            </div>
          </div>
          <figure className="terminal-figure">
            <div className="object-top mono">
              <span>
                <i /> Fig. 01
              </span>
              <span>Studio objects / 001</span>
            </div>
            <div className="object-stage">
              <i className="cross c1" />
              <i className="cross c2" />
              <i className="cross c3" />
              <i className="cross c4" />
              <picture>
                <source media="(max-width: 600px)" srcSet="/media/terminal-small.webp" />
                <img
                  src="/media/terminal.webp"
                  width="1100"
                  height="947"
                  fetchPriority="high"
                  alt="Original ivory studio terminal with an amber AJ monogram, keyboard and wired mouse"
                />
              </picture>
            </div>
            <figcaption>
              <span className="object-name">
                <span className="mono">Object no. 01</span>Studio terminal
              </span>
              <button className="ability-link" onClick={openAbility}>
                <Layers2 size={15} /> My ability card <Plus size={14} />
              </button>
            </figcaption>
          </figure>
        </div>
        <div className="hero-strip mono">
          <span className="status-line">
            <i className="status-dot" />
            {profile.availability}
          </span>
          <span className="location">
            <MapPin size={13} />
            {profile.location}
          </span>
          <a href="#doors">
            Scroll to explore <ArrowDown size={14} />
          </a>
        </div>
      </div>
    </section>
  );
}
