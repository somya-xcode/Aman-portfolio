import './styles/base.css';
import { lazy, Suspense, useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Link, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import {
  AnimatePresence,
  domAnimation,
  LazyMotion,
  m as motion,
  MotionConfig,
  useReducedMotion,
} from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { metadata } from '@aman/content/metadata';
import { PortfolioProvider, usePortfolio } from './hooks/usePortfolio';
import { Header, Footer, ContactCTA } from './components/Frame';
import Dialog from './components/Dialog';
import Home from './pages/Home';
import Timeline from './sections/Timeline';

const work = () => import('./pages/Work');
const Projects = lazy(() => work().then((m) => ({ default: m.Projects })));
const Discipline = lazy(() => work().then((m) => ({ default: m.Discipline })));
const ProjectDetail = lazy(() => work().then((m) => ({ default: m.ProjectDetail })));
const NotFound = lazy(() => work().then((m) => ({ default: m.NotFound })));
const Contact = lazy(() => import('./pages/Contact'));
const Admin = lazy(() => import('./pages/Admin'));
const loading = (
  <div className="wrap page-intro" role="status">
    Opening studio page…
  </div>
);

function PageInfo({ location }) {
  const { projects } = usePortfolio();
  useEffect(() => {
    const info = metadata(location.pathname, projects);
    document.title = info.title;
    document.querySelector('meta[name="description"]').content = info.description;
    document.querySelector('meta[property="og:title"]').content = info.title;
    document.querySelector('meta[property="og:description"]').content = info.description;
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) {
      const url = new URL(location.pathname === '/home' ? '/' : location.pathname, canonical.href);
      canonical.href = url.href;
      document.querySelector('meta[property="og:url"]')?.setAttribute('content', url.href);
    }
    let robots = document.querySelector('meta[name="robots"]');
    if (!robots) {
      robots = document.createElement('meta');
      robots.name = 'robots';
      document.head.append(robots);
    }
    robots.content = info.noindex ? 'noindex,follow' : 'index,follow';
  }, [location.pathname, projects]);
  return null;
}
function ScrollPosition({ location }) {
  const previous = useRef(null);
  useEffect(() => {
    const { pathname, hash, search } = location;
    const last = previous.current;
    previous.current = location;
    if (
      last &&
      last.pathname === pathname &&
      last.hash === hash &&
      (last.key === location.key || last.search !== search)
    )
      return;
    if (hash) {
      const target = () => {
        const el = document.getElementById(hash.slice(1));
        const page = el?.closest('[data-page]');
        if (!el || (page && page.dataset.page !== pathname)) return false;
        el.scrollIntoView();
        return true;
      };
      if (!target()) {
        const observer = new MutationObserver(() => {
          if (target()) observer.disconnect();
        });
        observer.observe(document.getElementById('main'), { childList: true, subtree: true });
        return () => observer.disconnect();
      }
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' });
      if (last) document.getElementById('main')?.focus({ preventScroll: true });
    }
  }, [location]);
  return null;
}
function App() {
  const location = useLocation(),
    navigate = useNavigate();
  const reduced = useReducedMotion();
  const background = location.pathname === '/contact' && location.state?.backgroundLocation;
  const base = background || location;
  const close = () => navigate(-1);
  return (
    <>
      <PageInfo location={location} />
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Header />
      <main id="main" tabIndex={-1}>
        <ScrollPosition location={base} />
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={base.pathname}
            data-page={base.pathname}
            initial={{ opacity: reduced ? 1 : 0.2, y: reduced ? 0 : 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: reduced ? 1 : 0 }}
            transition={{ duration: reduced ? 0 : 0.16 }}
          >
            <Suspense fallback={loading}>
              <Routes location={base}>
                <Route path="/" element={<Home />} />
                <Route path="/home" element={<Home />} />
                <Route path="/projects" element={<Projects />} />
                <Route path="/projects/:slug" element={<ProjectDetail />} />
                <Route
                  path="/my-story"
                  element={
                    <>
                      <div className="wrap story-back">
                        <Link to="/" className="back-link mono">
                          <ArrowLeft size={14} />
                          Back to home
                        </Link>
                      </div>
                      <Timeline page />
                      <ContactCTA />
                    </>
                  }
                />
                <Route path="/contact" element={<Contact />} />
                <Route path="/:roomSlug" element={<Discipline />} />
                <Route path="*" element={<NotFound />} />
                <Route path="/admin" element={<Admin />} />
              </Routes>
            </Suspense>
          </motion.div>
        </AnimatePresence>
      </main>
      <Footer />
      {background && (
        <Dialog label="project inquiry" className="inquiry-dialog" onClose={close}>
          <Suspense fallback={loading}>
            <Contact modal onDone={close} />
          </Suspense>
        </Dialog>
      )}
    </>
  );
}
createRoot(document.getElementById('root')).render(
  <MotionConfig reducedMotion="user">
    <LazyMotion features={domAnimation} strict>
      <BrowserRouter>
        <PortfolioProvider>
          <App />
        </PortfolioProvider>
      </BrowserRouter>
    </LazyMotion>
  </MotionConfig>
);
