import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowUp, ArrowUpRight, Menu, Radio } from 'lucide-react';
import { navigation, profile, roomLabel, rooms } from '@aman/content/portfolio';
import Dialog from './Dialog';
import '../styles/frame.css';

const clock = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Kolkata',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});
export function LocalTime() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(id);
  }, []);
  return (
    <time dateTime={now.toISOString()} aria-label={`India local time ${clock.format(now)}`}>
      {clock.format(now)} IST
    </time>
  );
}
export function InquiryLink({ children, className, onClick, ...props }) {
  const location = useLocation();
  return (
    <Link
      to="/contact"
      state={location.pathname === '/contact' ? location.state : { backgroundLocation: location }}
      className={className}
      onClick={onClick}
      {...props}
    >
      {children}
    </Link>
  );
}
export function Brand() {
  return (
    <Link to="/" className="brand">
      <span className="brand-mark" aria-hidden="true">
        AJ<span>.</span>
      </span>
      <span className="brand-type">
        AMAN JAIN<small>DEVELOPER PORTFOLIO</small>
      </span>
      <span className="sr-only"> — Home</span>
    </Link>
  );
}

export function DirectContactLinks() {
  return (
    <>
      {profile.email && <a href={`mailto:${profile.email}`}>{profile.email}</a>}
      {profile.phone && <a href={`tel:${profile.phone.replace(/\s/g, '')}`}>{profile.phone}</a>}
    </>
  );
}
function NavItems({ close, numbered = false, section }) {
  const { pathname } = useLocation();
  const path = pathname.replace(/\/+$/, '') || '/';
  const current = section || (path === '/home' ? '/' : path);
  return navigation.map(({ to, label }, i) => {
    const active = current === to || (to === '/projects' && current.startsWith('/projects/'));
    const children = (
      <>
        {numbered && <small className="mono">0{i + 1}</small>}
        {label}
        {to === '/contact' && <ArrowUpRight size={14} />}
      </>
    );
    return to === '/contact' ? (
      <InquiryLink
        key={to}
        className={`nav-contact${pathname === to ? ' active' : ''}`}
        aria-current={pathname === to ? 'page' : undefined}
        onClick={close}
      >
        {children}
      </InquiryLink>
    ) : (
      <Link
        key={to}
        to={to}
        onClick={close}
        aria-current={active ? (path === to ? 'page' : 'location') : undefined}
        className={active ? 'active' : undefined}
      >
        {children}
      </Link>
    );
  });
}
export function Header() {
  const [menu, setMenu] = useState(false);
  const [section, setSection] = useState('');
  const { pathname } = useLocation();
  const home = pathname === '/' || pathname === '/home';
  useEffect(() => {
    if (!home) {
      setSection('');
      return;
    }
    const update = () => {
      const target = ['story', 'projects'].find((id) => {
        const r = document.getElementById(id)?.getBoundingClientRect();
        return r && r.top <= innerHeight * 0.45 && r.bottom >= innerHeight * 0.45;
      });
      setSection(target === 'story' ? '/my-story' : target === 'projects' ? '/projects' : '/');
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, [home]);
  return (
    <>
      <header className="mast">
        <div className="wrap mast-inner">
          <Brand />
          <nav className="desktop-nav" aria-label="Primary">
            <NavItems section={home ? section : ''} />
          </nav>
          <div className="mast-clock mono">
            <i className="status-dot" />
            <LocalTime />
          </div>
          <button
            className="menu-button"
            aria-label="Open menu"
            aria-expanded={menu}
            onClick={() => setMenu(true)}
          >
            <Menu size={19} /> Menu
          </button>
        </div>
      </header>
      {menu && (
        <Dialog label="navigation" className="menu-dialog" onClose={() => setMenu(false)}>
          <div className="mono menu-title">AJ. / Studio index</div>
          <nav aria-label="Mobile navigation">
            <NavItems close={() => setMenu(false)} section={home ? section : ''} numbered />
          </nav>
          <div className="mono menu-foot">
            <i className="status-dot" /> India / <LocalTime />
          </div>
        </Dialog>
      )}
    </>
  );
}
export function ContactCTA() {
  return (
    <section className="cta">
      <div className="wrap cta-inner">
        <div>
          <span className="eyebrow">Studio inquiries</span>
          <h2>
            Have something in mind?
            <br />
            <em>Let's build it together.</em>
          </h2>
          <p>Have an idea, a project or an opportunity? I'd love to hear about it.</p>
        </div>
        <div className="cta-actions">
          <InquiryLink className="button primary">
            Hire Me <ArrowUpRight />
          </InquiryLink>
          <InquiryLink className="text-link">
            Contact Me <ArrowUpRight />
          </InquiryLink>
          <Link to="/projects" className="text-link">
            View My Work <ArrowUpRight />
          </Link>
        </div>
      </div>
    </section>
  );
}
export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer-grid">
          <div>
            <Brand />
            <p>
              BCA student and developer from {profile.location}, working with Java, Python and web
              technologies.
            </p>
            <span className="status-line mono">
              <i className="status-dot" />
              {profile.availability}
            </span>
          </div>
          <div>
            <h2 className="mono">Disciplines</h2>
            {rooms.map((room) => (
              <Link key={room.slug} to={`/${room.slug}`}>
                {roomLabel(room)}
              </Link>
            ))}
          </div>
          <div>
            <h2 className="mono">Index</h2>
            <Link to="/">Home</Link>
            <Link to="/projects">Projects</Link>
            <Link to="/my-story">My Story</Link>
            <a href={profile.resumeUrl} download>
              Résumé (PDF) ↓
            </a>
            <InquiryLink>Contact</InquiryLink>
          </div>
          <div>
            <h2 className="mono">Elsewhere</h2>
            {['github', 'linkedin', ...(profile.instagram ? ['instagram'] : [])].map((key) =>
              profile[key] ? (
                <a key={key} href={profile[key]} target="_blank" rel="noreferrer">
                  {{ github: 'GitHub', linkedin: 'LinkedIn', instagram: 'Instagram' }[key]} ↗
                </a>
              ) : (
                <span className="unlisted" key={key}>
                  {key === 'github' ? 'GitHub' : 'LinkedIn'} <small>Unlisted</small>
                </span>
              )
            )}
            <DirectContactLinks />
            {!profile.email && <InquiryLink>Email via inquiry ↗</InquiryLink>}
            <span className="local">
              <Radio size={14} /> <LocalTime />
            </span>
          </div>
        </div>
        <div className="footer-bottom mono">
          <span>© {new Date().getFullYear()} Aman Jain</span>
          <span>Independent portfolio / AJ</span>
          <button
            onClick={() => {
              window.scrollTo({
                top: 0,
                behavior: matchMedia('(prefers-reduced-motion: reduce)').matches
                  ? 'instant'
                  : 'smooth',
              });
              document.querySelector('.mast .brand')?.focus({ preventScroll: true });
            }}
          >
            Back to top <ArrowUp size={14} />
          </button>
        </div>
      </div>
    </footer>
  );
}
