import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { usePortfolio } from '../hooks/usePortfolio';
import Dialog from '../components/Dialog';
import { ContactCTA } from '../components/Frame';
import ProjectEntry from '../components/ProjectEntry';
import Reveal from '../components/Reveal';
import Hero from '../sections/Hero';
import DoorWall from '../sections/DoorWall';
import Timeline from '../sections/Timeline';
import Ability, { AbilityCard } from '../sections/Ability';

export default function Home() {
  const [showCard, setShowCard] = useState(false);
  const { projects } = usePortfolio();
  const featured = projects.filter((p) => p.featured && !p.placeholder);
  return (
    <>
      <Hero openAbility={() => setShowCard(true)} />
      <DoorWall />
      <section id="projects" className="section">
        <div className="wrap">
          <Reveal className="section-head">
            <div>
              <span className="eyebrow">02 / Selected work</span>
              <h2 className="display">
                Featured <em>projects.</em>
              </h2>
            </div>
            <Link className="text-link" to="/projects">
              View the archive <ArrowUpRight />
            </Link>
          </Reveal>
          {featured.length ? (
            featured.map((p, i) => <ProjectEntry key={p.slug} project={p} number={i + 1} />)
          ) : (
            <p className="lead">
              The next featured selection will appear here. Browse the archive for all project
              records.
            </p>
          )}
        </div>
      </section>
      <Timeline />
      <Ability />
      <ContactCTA />
      {showCard && (
        <Dialog label="ability card" className="ability-dialog" onClose={() => setShowCard(false)}>
          <span className="eyebrow">Studio object / 02</span>
          <h2>My ability card.</h2>
          <AbilityCard />
        </Dialog>
      )}
    </>
  );
}
