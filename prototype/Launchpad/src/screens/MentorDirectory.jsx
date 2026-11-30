import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Avatar, Breadcrumbs, Button, Card, Chip, FocusAreas, Icon, Panel, Pill, ProgressBar, Stars, VerifiedBadge, EmptyState,
} from '../components/ui.jsx';
import { MENTORS, SESSION_TYPES } from '../data/mentors.js';
import { useStore, progressOf } from '../state/store.js';

function RoadmapBanner({ roadmap }) {
  const pct = progressOf(roadmap);
  return (
    <Panel tone="info" className="flex flex-wrap items-center gap-4">
      <Icon name="rocket_launch" size={22} className="text-primary" />
      <div className="min-w-0 flex-1">
        <p className="body-medium text-on-surface">
          Matched to your goal: <strong className="font-medium">{roadmap.title}</strong>
        </p>
        <p className="body-small text-on-surface-variant">
          {roadmap.isDemo ? 'Sample roadmap. ' : ''}
          {pct}% complete &middot; currently on {roadmap.currentModule}
        </p>
      </div>
      <div className="flex items-center gap-3">
        <ProgressBar value={pct} className="w-32" label="Roadmap progress" />
        <span className="label-large text-primary">{pct}%</span>
      </div>
      <a href="../../Playgrounds/roadmaps.html" className="label-large text-primary no-underline hover:underline">
        Change goal
      </a>
      <FocusAreas skills={roadmap.focusSkills} className="w-full border-t border-[#c5dafb] pt-3" />
    </Panel>
  );
}

function MentorCard({ mentor }) {
  return (
    <Card className="flex h-full flex-col gap-3 p-5">
      <div className="flex items-start gap-3.5">
        <Avatar initials={mentor.initials} size={52} index={mentor.avatarIndex} />
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 title-medium text-on-surface">
            {mentor.name} <VerifiedBadge />
          </p>
          <p className="body-small text-on-surface-variant">{mentor.role}</p>
          <p className="body-small text-on-surface-variant">
            {mentor.company} &middot; {mentor.years} yrs
          </p>
        </div>
      </div>

      <Stars value={mentor.rating} count={mentor.reviewCount} />

      <div className="flex flex-wrap gap-1.5">
        {mentor.topics.map(t => (
          <Chip key={t}>{t}</Chip>
        ))}
      </div>

      <Panel tone="positive" className="flex items-center gap-2 !px-3 !py-2">
        <Icon name="trending_up" size={16} className="text-green-dark" />
        <span className="label-medium text-green-dark">{mentor.roadmapSignal}</span>
      </Panel>

      <div className="mt-auto flex items-center gap-3 pt-1">
        <span className="flex items-center gap-1.5 body-small text-on-surface-variant">
          <Icon name="schedule" size={16} />
          Next: {mentor.nextSlot}
        </span>
        <Button as={Link} to={`/mentors/${mentor.id}`} size="small" className="ml-auto">
          Book
        </Button>
      </div>
    </Card>
  );
}

export default function MentorDirectory() {
  const { roadmap } = useStore();
  const [type, setType] = useState('Mock interview');
  const [topRated, setTopRated] = useState(false);

  const list = useMemo(() => {
    let out = MENTORS.filter(m => m.sessionTypes.includes(type));
    if (topRated) out = [...out].sort((a, b) => b.rating - a.rating);
    return out;
  }, [type, topRated]);

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-5">
      <Breadcrumbs items={['Launchpad', 'Mentors']} />

      <div>
        <h1 className="display-small text-on-surface">Find a mentor</h1>
        <p className="body-large mt-1 text-on-surface-variant">
          Verified industry professionals who can see where you are on your roadmap.
        </p>
      </div>

      <RoadmapBanner roadmap={roadmap} />

      <div className="flex flex-wrap items-center gap-2">
        {SESSION_TYPES.map(t => (
          <Pill key={t} selected={type === t} onClick={() => setType(t)}>
            {t}
          </Pill>
        ))}
        <span className="flex-1" />
        <Pill selected={topRated} onClick={() => setTopRated(v => !v)}>
          Top rated
        </Pill>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <p className="body-small text-on-surface-variant">
          <strong className="font-medium text-on-surface">{list.length} mentors</strong> available for{' '}
          {type.toLowerCase()}
        </p>
        <span className="flex-1" />
        <p className="body-small text-on-surface-variant">Sorted by relevance to your roadmap</p>
      </div>

      {list.length ? (
        <div key={type} className="lp-stagger grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {list.map((m, i) => (
            <div key={m.id} style={{ "--i": Math.min(i, 8) }}>
              <MentorCard mentor={m} />
            </div>
          ))}
        </div>
      ) : (
        <EmptyState icon="person_search" title={`No mentors offer ${type.toLowerCase()} this week`}>
          Try another session type, or check back next week when new availability opens.
        </EmptyState>
      )}
    </div>
  );
}
