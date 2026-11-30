import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Avatar, Breadcrumbs, Button, Card, Chip, FocusAreas, Icon, Panel, Pill, ProgressBar, Stars,
  VerifiedBadge, EmptyState,
} from '../components/ui.jsx';
import GoalDialog from '../components/GoalDialog.jsx';
import { MENTORS, SESSION_TYPES, SORTS, sortMentors } from '../data/mentors.js';
import { useStore, progressOf } from '../state/store.js';

function RoadmapBanner({ roadmap, onChangeGoal }) {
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
        <div className="w-32 flex-none">
          <ProgressBar value={pct} label="Roadmap progress" />
        </div>
        <span className="label-large text-primary">{pct}%</span>
      </div>
      <Button kind="outlined" size="small" icon="edit" onClick={onChangeGoal}>
        Change goal
      </Button>
      <FocusAreas skills={roadmap.focusSkills} className="w-full border-t border-[#c5dafb] pt-3" />
    </Panel>
  );
}

function MentorCard({ mentor, goalId }) {
  const offGoal = !mentor.goals.includes(goalId);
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

      {offGoal ? (
        <Panel className="flex items-center gap-2 !px-3 !py-2">
          <Icon name="info" size={16} className="text-on-surface-variant" />
          <span className="label-medium text-on-surface-variant">Works outside your goal</span>
        </Panel>
      ) : (
        <Panel tone="positive" className="flex items-center gap-2 !px-3 !py-2">
          <Icon name="trending_up" size={16} className="text-green-dark" />
          <span className="label-medium text-green-dark">{mentor.roadmapSignal}</span>
        </Panel>
      )}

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
  const goalId = roadmap.goalId || 'pm';
  const [type, setType] = useState('Mock interview');
  const [sort, setSort] = useState('relevance');
  const [goalOnly, setGoalOnly] = useState(true);
  const [goalOpen, setGoalOpen] = useState(false);

  const list = useMemo(() => {
    let out = MENTORS.filter(m => m.sessionTypes.includes(type));
    if (goalOnly) out = out.filter(m => m.goals.includes(goalId));
    return sortMentors(out, sort, goalId);
  }, [type, sort, goalOnly, goalId]);

  const sortLabel = SORTS.find(s => s.id === sort)?.label;

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-5">
      <Breadcrumbs items={['Launchpad', 'Mentors']} />

      <div>
        <h1 className="display-small text-on-surface">Find a mentor</h1>
        <p className="body-large mt-1 text-on-surface-variant">
          Verified industry professionals who can see where you are on your roadmap.
        </p>
      </div>

      <RoadmapBanner roadmap={roadmap} onChangeGoal={() => setGoalOpen(true)} />

      <div>
        <p className="mb-2 label-large text-on-surface-variant">Session type</p>
        <div className="flex flex-wrap gap-2">
          {SESSION_TYPES.map(t => (
            <Pill key={t} selected={type === t} onClick={() => setType(t)}>
              {t}
            </Pill>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <p className="mr-1 label-large text-on-surface-variant">Sort by</p>
        {SORTS.map(s => (
          <Pill key={s.id} selected={sort === s.id} onClick={() => setSort(s.id)}>
            {s.label}
          </Pill>
        ))}
        <span className="flex-1" />
        <Pill selected={goalOnly} onClick={() => setGoalOnly(v => !v)}>
          {roadmap.title} only
        </Pill>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <p className="body-small text-on-surface-variant">
          <strong className="font-medium text-on-surface">{list.length} mentors</strong> for{' '}
          {type.toLowerCase()}
          {goalOnly ? ` matching ${roadmap.title}` : ' across all goals'}
        </p>
        <span className="flex-1" />
        <p className="body-small text-on-surface-variant">Sorted by {sortLabel?.toLowerCase()}</p>
      </div>

      {list.length ? (
        <div
          key={`${type}-${sort}-${goalOnly}-${goalId}`}
          className="lp-stagger grid gap-5 md:grid-cols-2 xl:grid-cols-3"
        >
          {list.map((m, i) => (
            <div key={m.id} style={{ '--i': Math.min(i, 8) }}>
              <MentorCard mentor={m} goalId={goalId} />
            </div>
          ))}
        </div>
      ) : (
        <EmptyState icon="person_search" title="No mentors match those filters">
          {goalOnly
            ? `No ${roadmap.title} mentors offer ${type.toLowerCase()} right now. Turn off the goal filter to see mentors from other tracks.`
            : `Nobody is offering ${type.toLowerCase()} this week. Try another session type.`}
        </EmptyState>
      )}

      <GoalDialog open={goalOpen} onClose={() => setGoalOpen(false)} />
    </div>
  );
}
