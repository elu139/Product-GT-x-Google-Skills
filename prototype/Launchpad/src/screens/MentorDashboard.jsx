import { Link } from 'react-router-dom';
import {
  Avatar, Breadcrumbs, Button, Card, Chip, Icon, Panel, ProgressBar,
} from '../components/ui.jsx';
import { MENTEES, MENTOR_BADGES } from '../data/mentors.js';
import { progressOf, useStore } from '../state/store.js';

function MenteeRow({ m }) {
  const tone = m.deltaKind === 'warn' ? 'warn' : m.deltaKind === 'good' ? 'positive' : 'neutral';
  return (
    <li className="flex flex-wrap items-center gap-3.5 border-b border-surface-highest py-3.5 last:border-0">
      <Avatar initials={m.initials} size={44} index={m.index} />
      <div className="w-44 flex-none">
        <p className="title-small">{m.name}</p>
        <p className="body-small text-on-surface-variant">Goal: {m.goal}</p>
      </div>
      <div className="min-w-40 flex-1">
        <div className="flex items-center gap-2.5">
          <ProgressBar value={m.progress} className="max-w-32" label={`${m.name} roadmap`} />
          <span className="label-medium">{m.progress}%</span>
        </div>
        <p className="mt-1 body-small text-on-surface-variant">Focus: {m.focus}</p>
      </div>
      <Chip tone={tone}>{m.delta}</Chip>
      <span
        className={`w-28 text-right body-small ${
          m.next === 'Not scheduled' ? 'text-outline' : 'text-on-surface-variant'
        }`}
      >
        {m.next}
      </span>
      <Button as={Link} to={`/mentor/session/${m.id}`} kind="outlined" size="small">
        Open
      </Button>
    </li>
  );
}

function BadgeRow({ b }) {
  return (
    <li className="flex items-center gap-3 border-b border-surface-highest py-3 last:border-0">
      <span
        className={`grid h-13 w-13 flex-none place-items-center rounded-2xl ${
          b.earned ? 'bg-amber-container' : 'bg-surface-c'
        }`}
      >
        <Icon
          name={b.earned ? 'workspace_premium' : 'lock'}
          size={26}
          filled={b.earned}
          className={b.earned ? 'text-[#e37400]' : 'text-outline'}
        />
      </span>
      <div className="min-w-0 flex-1">
        <p className="title-small">{b.name}</p>
        <p className="body-small text-on-surface-variant">{b.desc}</p>
      </div>
      {b.earned ? (
        <Chip tone="positive">Earned</Chip>
      ) : (
        <div className="flex w-24 flex-col items-end gap-1">
          <ProgressBar value={Math.round((b.current / b.total) * 100)} height={6} label={b.name} />
          <span className="body-small text-on-surface-variant">
            {b.current} of {b.total}
          </span>
        </div>
      )}
    </li>
  );
}

export default function MentorDashboard() {
  const { feedback, roadmap } = useStore();
  const sessionsDone = 38 + feedback.length;
  // Alex is the learner whose roadmap this prototype actually tracks, so his
  // numbers come from the same source the learner screens read.
  const alexPct = progressOf(roadmap);
  const mentees = MENTEES.map(m => (m.id === 'alex' ? { ...m, progress: alexPct } : m));

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-5">
      <Breadcrumbs items={['Launchpad', 'Mentor dashboard']} />

      <div className="flex flex-wrap items-end gap-4">
        <div>
          <h1 className="display-small text-on-surface">Mentor dashboard</h1>
          <p className="body-large mt-1 text-on-surface-variant">
            What your mentees are working on, and what mentoring is earning you.
          </p>
        </div>
        <div className="ml-auto flex flex-wrap gap-2.5">
          <Chip tone="outline">Availability: Thu 6-8 PM ET</Chip>
          <Button kind="outlined" icon="edit">
            Edit availability
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-start gap-5">
        <div className="flex min-w-0 flex-[999_1_560px] flex-col gap-5">
          <Card className="flex flex-wrap items-center gap-5 p-5">
            <div className="grid h-17 w-17 flex-none place-items-center rounded-2xl bg-primary text-on-primary">
              <span className="label-small">THU</span>
              <span className="headline-small leading-none">26</span>
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <p className="title-large">Mock interview with Alex R.</p>
                <Chip tone="info">In 2 days</Chip>
              </div>
              <p className="body-medium text-on-surface-variant">
                6:00 PM ET &middot; 30 min &middot; Google Meet
              </p>
              <p className="mt-1.5 flex items-center gap-2 body-small text-[#3c4043]">
                <Icon name="rocket_launch" size={15} className="text-primary" />
                They shared: {roadmap.title} {alexPct}%, stuck on{' '}
                <strong className="font-medium">{roadmap.currentModule}</strong>
              </p>
            </div>
            <div className="flex flex-col gap-2.5">
              <Button icon="videocam">Join Meet</Button>
              <Button as={Link} to="/mentor/session/alex" kind="outlined">
                Open prep
              </Button>
            </div>
          </Card>

          <Card className="flex flex-col gap-3 p-6">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="title-large">Your mentees</h2>
              <Chip>{mentees.length} active</Chip>
              <span className="flex-1" />
              <span className="body-small text-on-surface-variant">
                Progress shown with learner consent
              </span>
            </div>
            <ul className="flex flex-col">
              {mentees.map(m => (
                <MenteeRow key={m.id} m={m} />
              ))}
            </ul>
          </Card>
        </div>

        <div className="flex flex-[1_1_340px] flex-col gap-5">
          <Card className="flex flex-col gap-3 p-6">
            <div className="flex items-center gap-2">
              <h2 className="title-large">Your mentor credentials</h2>
              <Icon name="workspace_premium" size={20} className="ml-auto text-on-surface-variant" />
            </div>
            <p className="body-small text-on-surface-variant">
              Earned on Google Skills. Verifiable, and shareable to your profile.
            </p>
            <ul className="flex flex-col">
              {MENTOR_BADGES.map(b => (
                <BadgeRow key={b.name} b={b} />
              ))}
            </ul>
            <div className="flex gap-2.5 pt-1">
              <Button className="flex-1">Share profile</Button>
              <Button kind="outlined" className="flex-1">
                Add to LinkedIn
              </Button>
            </div>
          </Card>

          <Card className="flex flex-col gap-3 p-6">
            <h2 className="title-medium">Impact this quarter</h2>
            <div className="flex gap-4">
              {[
                [sessionsDone, 'Sessions'],
                [24, 'Learners'],
                [4.9, 'Rating'],
              ].map(([v, l]) => (
                <div key={l} className="min-w-0 flex-1">
                  <p className="headline-small leading-tight">{v}</p>
                  <p className="body-small text-on-surface-variant">{l}</p>
                </div>
              ))}
            </div>
            <div className="border-t border-surface-highest pt-3">
              <p className="flex items-start gap-2.5 body-small text-[#3c4043]">
                <Icon name="trending_up" size={20} className="text-green-dark" />
                <span>
                  <strong className="font-medium text-green-dark">12 learners</strong> advanced a
                  roadmap level within 2 weeks of meeting you
                </span>
              </p>
              <p className="mt-2 body-small text-on-surface-variant">
                Measured from Skills roadmap progress, not self-reported.
              </p>
            </div>
          </Card>

          {feedback.length > 0 && (
            <Panel tone="positive" className="flex items-start gap-2.5">
              <Icon name="check_circle" size={18} className="mt-0.5 text-green-dark" />
              <p className="body-small text-[#3c4043]">
                You have sent {feedback.length} piece{feedback.length > 1 ? 's' : ''} of feedback in
                this session of the prototype. Each one updated the learner&rsquo;s roadmap.
              </p>
            </Panel>
          )}
        </div>
      </div>
    </div>
  );
}
