import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Avatar, Breadcrumbs, Button, Card, Chip, Icon, Panel, Pill, ProgressBar,
} from '../components/ui.jsx';
import Dialog from '../components/Dialog.jsx';
import { MENTEES, MENTOR_BADGES } from '../data/mentors.js';
import { progressOf, setMentorAvailability, toast, useStore } from '../state/store.js';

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

const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const HOURS = ['4:00 PM', '5:00 PM', '6:00 PM', '7:00 PM', '8:00 PM'];

export default function MentorDashboard() {
  const { feedback, roadmap, mentorAvailability } = useStore();
  const [availOpen, setAvailOpen] = useState(false);
  const [metricsOpen, setMetricsOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const profileLink = 'https://skills.google/launchpad/mentors/priya-n';

  const slot = mentorAvailability[0] || { day: 'Thu', from: '6:00 PM', to: '8:00 PM' };
  const setSlot = patch => setMentorAvailability([{ ...slot, ...patch }]);

  const copyProfile = async () => {
    try {
      await navigator.clipboard.writeText(profileLink);
      setCopied(true);
      toast('Mentor profile link copied.');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast('Could not copy. Select the link and copy it manually.');
    }
  };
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
          <Chip tone="outline">
            Availability: {slot.day} {slot.from.replace(':00', '')}&ndash;{slot.to.replace(':00', '')} ET
          </Chip>
          <Button kind="outlined" icon="edit" onClick={() => setAvailOpen(true)}>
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
              <Button
                as="a"
                href="https://meet.google.com/"
                target="_blank"
                rel="noopener noreferrer"
                icon="videocam"
              >
                Join Meet
              </Button>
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
              <Button className="flex-1" onClick={() => setShareOpen(true)} icon="share">
                Share profile
              </Button>
              <Button
                as="a"
                href="https://www.linkedin.com/in/me/edit/forms/certification/new/"
                target="_blank"
                rel="noopener noreferrer"
                kind="outlined"
                className="flex-1"
              >
                Add to LinkedIn
              </Button>
            </div>
          </Card>

          <Card className="flex flex-col gap-3 p-6">
            <div className="flex items-center gap-2">
              <h2 className="title-medium">Impact this quarter</h2>
              <Button
                kind="text"
                size="small"
                className="ml-auto"
                onClick={() => setMetricsOpen(true)}
              >
                See all metrics
              </Button>
            </div>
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
      <Dialog
        open={availOpen}
        onClose={() => setAvailOpen(false)}
        title="Edit your availability"
        description="One recurring window a week, the way ADPList does it. Learners can only book inside it."
        footer={
          <>
            <Button kind="outlined" onClick={() => setAvailOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                setAvailOpen(false);
                toast(`Availability set to ${slot.day} ${slot.from} to ${slot.to} ET.`);
              }}
            >
              Save availability
            </Button>
          </>
        }
      >
        <div>
          <p className="title-small mb-2">Day</p>
          <div className="flex flex-wrap gap-2">
            {DAY_NAMES.map(d => (
              <Pill key={d} selected={slot.day === d} onClick={() => setSlot({ day: d })}>
                {d}
              </Pill>
            ))}
          </div>
        </div>
        <div>
          <p className="title-small mb-2">From</p>
          <div className="flex flex-wrap gap-2">
            {HOURS.map(h => (
              <Pill key={h} selected={slot.from === h} onClick={() => setSlot({ from: h })}>
                {h}
              </Pill>
            ))}
          </div>
        </div>
        <div>
          <p className="title-small mb-2">To</p>
          <div className="flex flex-wrap gap-2">
            {HOURS.filter(h => HOURS.indexOf(h) > HOURS.indexOf(slot.from)).map(h => (
              <Pill key={h} selected={slot.to === h} onClick={() => setSlot({ to: h })}>
                {h}
              </Pill>
            ))}
          </div>
        </div>
        <Panel tone="info" className="body-small text-[#3c4043]">
          That is {Math.max(0, HOURS.indexOf(slot.to) - HOURS.indexOf(slot.from)) * 2} bookable
          30-minute slots a week.
        </Panel>
      </Dialog>

      <Dialog
        open={metricsOpen}
        onClose={() => setMetricsOpen(false)}
        title="Your mentoring metrics"
        description="Measured from Skills roadmap data, not self-reported."
        width="max-w-2xl"
        footer={<Button onClick={() => setMetricsOpen(false)}>Close</Button>}
      >
        <div className="grid gap-3 sm:grid-cols-2">
          {[
            ['Sessions this quarter', sessionsDone, 'Up from 29 last quarter'],
            ['Learners met', 24, '6 of them more than once'],
            ['Average rating', '4.9', 'From 41 rated sessions'],
            ['Show-up rate', '92%', '3 no-shows this quarter'],
            ['Learners who advanced a level', 12, 'Within 2 weeks of meeting you'],
            ['Median response time', '4h', 'To a new booking request'],
          ].map(([label, value, note]) => (
            <Panel key={label} className="flex flex-col gap-1">
              <span className="body-small text-on-surface-variant">{label}</span>
              <span className="headline-small">{value}</span>
              <span className="body-small text-on-surface-variant">{note}</span>
            </Panel>
          ))}
        </div>
        <Panel tone="positive" className="flex items-start gap-2.5">
          <Icon name="trending_up" size={18} className="mt-0.5 text-green-dark" />
          <p className="body-small text-[#3c4043]">
            Roadmap Mover needs 10 learners to advance a level after meeting you. You are at 7.
          </p>
        </Panel>
      </Dialog>

      <Dialog
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        title="Share your mentor profile"
        description="Your verified credentials and session history, in one public link."
        footer={
          <>
            <Button kind="outlined" onClick={() => setShareOpen(false)}>
              Done
            </Button>
            <Button onClick={copyProfile} icon={copied ? 'check' : 'content_copy'}>
              {copied ? 'Copied' : 'Copy link'}
            </Button>
          </>
        }
      >
        <Panel className="break-all body-small text-on-surface-variant">{profileLink}</Panel>
        <div className="flex flex-wrap gap-2">
          {MENTOR_BADGES.filter(b => b.earned).map(b => (
            <Chip key={b.name} tone="warn" icon="workspace_premium">
              {b.name}
            </Chip>
          ))}
        </div>
        <p className="body-small text-on-surface-variant">
          Only earned credentials appear on a shared profile. In-progress ones stay private.
        </p>
      </Dialog>
    </div>
  );
}
