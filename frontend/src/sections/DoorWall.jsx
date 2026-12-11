import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight, Grip, X } from 'lucide-react';
import { rooms } from '@aman/content/portfolio';
import Reveal from '../components/Reveal';
import '../styles/doors.css';

export default function DoorWall() {
  const rail = useRef(null);
  const drag = useRef(null);
  const suppressClick = useRef(false);
  const [open, setOpen] = useState(null);
  const [edges, setEdges] = useState({ start: true, end: false });
  const canScroll = !edges.start || !edges.end;
  useEffect(() => {
    const node = rail.current;
    const measure = () =>
      setEdges({
        start: node.scrollLeft < 2,
        end: node.scrollLeft + node.clientWidth >= node.scrollWidth - 2,
      });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    node.addEventListener('scroll', measure, { passive: true });
    return () => {
      observer.disconnect();
      node.removeEventListener('scroll', measure);
    };
  }, []);
  const move = (direction) => {
    const node = rail.current;
    node.scrollBy({
      left: direction * (node.children[1].offsetLeft - node.children[0].offsetLeft),
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  };
  const startDrag = (e) => {
    suppressClick.current = false;
    if (canScroll && e.pointerType === 'mouse' && e.button === 0)
      drag.current = { x: e.clientX, left: rail.current.scrollLeft };
  };
  const moveDrag = (e) => {
    if (!drag.current) return;
    if (!e.buttons) {
      drag.current = null;
      return;
    }
    const distance = e.clientX - drag.current.x;
    if (Math.abs(distance) < 5 && !suppressClick.current) return;
    suppressClick.current = true;
    rail.current.classList.add('dragging');
    rail.current.setPointerCapture(e.pointerId);
    rail.current.scrollLeft = drag.current.left - distance;
  };
  const stopDrag = (e) => {
    drag.current = null;
    rail.current.classList.remove('dragging');
    if (rail.current.hasPointerCapture(e.pointerId))
      rail.current.releasePointerCapture(e.pointerId);
  };
  return (
    <section id="doors" className="section door-section" aria-labelledby="door-title">
      <div className="wrap">
        <Reveal className="section-head">
          <div>
            <span className="eyebrow">01 / The studio directory</span>
            <h2 className="display" id="door-title">
              Inside <em>the studio.</em>
            </h2>
          </div>
          <p className="section-aside">
            Explore my web and backend projects, or open the learning room to see what I’m studying.
          </p>
        </Reveal>
        <div
          className="door-rail"
          ref={rail}
          role="region"
          aria-label={canScroll ? 'Studio doors, use left or right arrow to scroll' : 'Studio doors'}
          tabIndex={canScroll ? 0 : undefined}
          onKeyDown={(e) => {
            if (canScroll && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
              e.preventDefault();
              move(e.key === 'ArrowRight' ? 1 : -1);
            }
          }}
          onPointerDown={startDrag}
          onPointerMove={moveDrag}
          onPointerUp={stopDrag}
          onPointerCancel={stopDrag}
          onClickCapture={(e) => {
            if (suppressClick.current && e.detail) {
              e.preventDefault();
              e.stopPropagation();
              suppressClick.current = false;
            }
          }}
        >
          {rooms.map((room, i) => (
            <article
              className={`room ${open === room.slug ? 'is-open' : ''}`}
              style={{ '--door': room.color }}
              key={room.slug}
            >
              <div className="room-top mono">
                <span>Room / 0{i + 1}</span>
                <span>{room.code}</span>
              </div>
              <div className="portal">
                <div className="room-inside" id={`inside-${room.slug}`} inert={open !== room.slug}>
                  <span className="mono">{room.status || `Discipline 0${i + 1}`}</span>
                  <h3>{room.short} room</h3>
                  <ul>
                    {room.topics.slice(0, 3).map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                  <Link to={`/${room.slug}`}>
                    Enter room <ArrowUpRight size={15} />
                  </Link>
                </div>
                <button
                  className="door-leaf"
                  aria-controls={`inside-${room.slug}`}
                  aria-expanded={open === room.slug}
                  tabIndex={open === room.slug ? -1 : 0}
                  onClick={(e) => {
                    setOpen(room.slug);
                    if (e.detail === 0)
                      requestAnimationFrame(() =>
                        document
                          .querySelector(`#inside-${room.slug} a`)
                          ?.focus({ preventScroll: true })
                      );
                  }}
                >
                  <span className="door-skin" />
                  <span className="door-plaque">
                    <b>{room.status || `Studio / 0${i + 1}`}</b>
                    {room.name}
                  </span>
                  <span className="handle" />
                  <span className="door-kick" />
                  <span className="sr-only"> — Open {room.name} door</span>
                </button>
              </div>
              <div className="room-caption">
                <span>
                  {room.name}
                  {room.status && <small className="room-status">{room.status}</small>}
                </span>
                {open === room.slug ? (
                  <button
                    aria-label={`Close ${room.name} door`}
                    onClick={() => {
                      setOpen(null);
                      rail.current.querySelector(`[aria-controls="inside-${room.slug}"]`)?.focus();
                    }}
                  >
                    <X size={16} />
                  </button>
                ) : (
                  <span aria-hidden="true">↗</span>
                )}
              </div>
            </article>
          ))}
        </div>
        {canScroll && (
          <div className="rail-tools">
            <span className="mono">
              <Grip size={15} /> Drag or swipe to explore
            </span>
            <div>
              <button
                className="round"
                aria-label="Previous doors"
                disabled={edges.start}
                onClick={() => move(-1)}
              >
                <ArrowLeft />
              </button>
              <button
                className="round"
                aria-label="Next doors"
                disabled={edges.end}
                onClick={() => move(1)}
              >
                <ArrowRight />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
