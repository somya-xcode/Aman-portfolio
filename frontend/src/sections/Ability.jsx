import { useId, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { usePortfolio } from '../hooks/usePortfolio';
import '../styles/story.css';

function Fingerprint() {
  return (
    <svg className="print" viewBox="0 0 180 140" aria-hidden="true">
      {Array.from({ length: 16 }, (_, i) => (
        <ellipse
          key={i}
          cx="90"
          cy="70"
          rx={18 + i * 3.7}
          ry={55 - i * 1.1}
          transform={`rotate(${i * 8 - 52} 90 70)`}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.1"
        />
      ))}
    </svg>
  );
}
export function AbilityCard() {
  const { skills } = usePortfolio();
  const descriptionId = useId();
  const [flipped, setFlipped] = useState(false);
  const ref = useRef(null),
    drag = useRef(null),
    moved = useRef(false);
  const reduced = useReducedMotion();
  const reset = () => {
    for (const key of ['--rx', '--ry']) ref.current?.style.setProperty(key, '0deg');
  };
  const tilt = (e) => {
    const node = ref.current;
    if (
      drag.current &&
      Math.abs(e.clientX - drag.current.x) + Math.abs(e.clientY - drag.current.y) > 8
    )
      moved.current = true;
    if (!node || reduced) return;
    const r = node.getBoundingClientRect();
    const dx = (e.clientX - r.left) / r.width - 0.5,
      dy = (e.clientY - r.top) / r.height - 0.5;
    node.style.setProperty('--rx', `${-dy * (drag.current ? 28 : 13)}deg`);
    node.style.setProperty('--ry', `${dx * (drag.current ? 38 : 16)}deg`);
  };
  const release = (e) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId))
      e.currentTarget.releasePointerCapture(e.pointerId);
    drag.current = null;
    reset();
  };
  return (
    <div className="card-stage">
      <div ref={ref} className={`ability-card ${flipped ? 'flipped' : ''}`}>
        <span className="card-face card-front" id={`${descriptionId}-front`} aria-hidden={flipped}>
          <span className="card-top mono">
            AJ / Independent studio <b>01—A</b>
          </span>
          <Fingerprint />
          <span className="card-name">
            <small className="mono">Developer identification</small>Aman Jain<span>.</span>
          </span>
          <span className="card-foot mono">
            <i className="barcode" /> Ability card / Recto
          </span>
        </span>
        <span className="card-face card-back" id={`${descriptionId}-back`} aria-hidden={!flipped}>
          <span className="card-top mono">
            Skill register <b>01—B</b>
          </span>
          <span className="skill-list">
            {skills.map((skill) => (
              <span className="skill-row" key={skill.slug}>
                <span>
                  {skill.name}
                  {skill.tools.length > 0 && <small>{skill.tools.join(' · ')}</small>}
                </span>
                <b>{skill.status || (skill.level == null ? 'Unrated' : `${skill.level}%`)}</b>
              </span>
            ))}
          </span>
          <span className="card-foot mono">
            Aman Jain / Verso <RotateCcw size={13} />
          </span>
        </span>
        <button
          className="flip-hit"
          aria-label={flipped ? 'Flip ability card to front' : 'Flip ability card to skill levels'}
          aria-pressed={flipped}
          aria-describedby={`${descriptionId}-${flipped ? 'back' : 'front'}`}
          onPointerDown={(e) => {
            drag.current = { x: e.clientX, y: e.clientY };
            moved.current = false;
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={tilt}
          onPointerLeave={() => {
            if (!drag.current) reset();
          }}
          onPointerUp={release}
          onPointerCancel={release}
          onClick={(e) => {
            if (!moved.current || !e.detail) setFlipped((f) => !f);
            moved.current = false;
          }}
        />
      </div>
      <span className="card-caption mono">
        <RotateCcw size={13} /> Drag to tilt · Tap to flip
      </span>
    </div>
  );
}
export default function Ability() {
  return (
    <section className="section ability-section" id="ability">
      <div className="wrap ability-grid">
        <div className="intro-stack">
          <span className="eyebrow">04 / Technical profile</span>
          <h2 className="display">
            My ability <em>card.</em>
          </h2>
          <p className="lead">
            A pocket-sized index of the tools and disciplines behind the work. Turn it over for the
            skill register.
          </p>
        </div>
        <AbilityCard />
      </div>
    </section>
  );
}
