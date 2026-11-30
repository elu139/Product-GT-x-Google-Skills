import { Link } from 'react-router-dom';
import {
  Avatar, Breadcrumbs, Button, Card, Chip, Icon, Panel, ProgressBar,
} from '../components/ui.jsx';
import { POD_ACTIVITY, POD_MEMBERS } from '../data/mentors.js';
import { progressOf, useStore } from '../state/store.js';

// Renders **bold** segments in the activity feed strings.
function RichText({ text }) {
  return (
    <>
      {text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
        part.startsWith('**') ? (
          <strong key={i} className="font-medium">
            {part.slice(2, -2)}
          </strong>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  );
}

function Member({ m }) {
  const sameModule = m.module === 'Module 4';
  return (
    <div className="flex w-26 flex-none flex-col items-center gap-1.5">
      <Avatar initials={m.initials} size={52} index={m.index} ring={m.you} />
      <p className="text-center title-small">{m.name}</p>
      <ProgressBar value={m.progress} className="w-18" height={6} label={`${m.name} progress`} />
      <span className="body-small text-on-surface-variant">{m.progress}%</span>
      <Chip tone={sameModule ? 'info' : 'neutral'} className="!px-2">
        {m.module}
      </Chip>
    </div>
  );
}

export default function PodSpace() {
  const { roadmap } = useStore();
  // 'You' in the pod is the same learner the rest of the prototype tracks.
  const myPct = progressOf(roadmap);
  const members = POD_MEMBERS.map(m => (m.you ? { ...m, progress: myPct } : m));
  const toneClass = { green: 'text-green-dark', amber: 'text-[#e37400]', default: 'text-on-surface-variant' };

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-5">
      <Breadcrumbs items={['Launchpad', 'My pod']} />

      <div className="flex flex-wrap items-end gap-4">
        <div>
          <h1 className="display-small text-on-surface">PM Intern Pod 12</h1>
          <p className="body-large mt-1 text-on-surface-variant">
            Five students on the same roadmap, matched by where you are in it.
          </p>
        </div>
        <div className="ml-auto flex gap-2.5">
          <Button kind="outlined" icon="person_add">
            Invite
          </Button>
          <Button kind="outlined">Pod settings</Button>
        </div>
      </div>

      <div className="flex flex-wrap items-start gap-5">
        <div className="flex min-w-0 flex-[999_1_540px] flex-col gap-5">
          <Card className="flex flex-col gap-4 p-6">
            <div className="flex flex-wrap items-start gap-3.5">
              <Icon name="group" size={22} className="mt-0.5 text-primary" />
              <div className="min-w-0 flex-1">
                <h2 className="title-large">Three of you are on Module 4 this week</h2>
                <p className="body-medium mt-0.5 text-on-surface-variant">
                  Skills matched this pod on roadmap position, not just role.
                </p>
              </div>
              <Chip tone="positive" icon="local_fire_department">
                Pod streak: 3 weeks
              </Chip>
            </div>
            <div className="flex flex-wrap gap-3.5 pt-1">
              {members.map(m => (
                <Member key={m.name} m={m} />
              ))}
            </div>
          </Card>

          <Card className="flex flex-wrap items-center gap-5 p-5">
            <div className="grid h-17 w-17 flex-none place-items-center rounded-2xl bg-green text-white">
              <span className="label-small">THU</span>
              <span className="headline-small leading-none">26</span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="title-large">Weekly practice session</p>
              <p className="body-medium text-on-surface-variant">
                6:00 PM ET &middot; 45 min &middot; Google Meet
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                <Chip>Peer mock interviews</Chip>
                <Chip>Topic: success metrics</Chip>
              </div>
            </div>
            <div className="flex flex-col items-center gap-1.5">
              <Button icon="videocam">Join Meet</Button>
              <span className="body-small text-on-surface-variant">4 of 5 going</span>
            </div>
          </Card>

          <Card className="flex flex-col gap-2 p-6">
            <h2 className="title-large mb-1">Pod activity</h2>
            <ul className="flex flex-col">
              {POD_ACTIVITY.map(a => (
                <li
                  key={a.text}
                  className="flex items-center gap-2.5 border-b border-surface-highest py-3 last:border-0"
                >
                  <Icon name={a.icon} size={18} className={toneClass[a.tone]} />
                  <span className="flex-1 body-medium text-[#3c4043]">
                    <RichText text={a.text} />
                  </span>
                  <span className="body-small text-on-surface-variant">{a.when}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        <div className="flex flex-[1_1_320px] flex-col gap-5">
          <Card className="flex flex-col gap-3 p-5">
            <h2 className="title-medium">This week&rsquo;s pairing</h2>
            <p className="body-small text-on-surface-variant">
              Rotates weekly so nobody interviews the same person twice.
            </p>
            <Panel className="flex flex-col gap-2.5">
              <div className="flex items-center gap-2">
                <Avatar initials="AR" size={32} index={0} />
                <span className="title-small">You</span>
                <span className="body-small text-on-surface-variant">interview</span>
                <Avatar initials="SK" size={32} index={2} />
                <span className="title-small">Sam</span>
              </div>
              <div className="flex items-center gap-2">
                <Avatar initials="PS" size={32} index={1} />
                <span className="title-small">Priya</span>
                <span className="body-small text-on-surface-variant">interview</span>
                <Avatar initials="DM" size={32} index={4} />
                <span className="title-small">Dev</span>
              </div>
            </Panel>
            <Button kind="outlined" className="w-full">
              Open prompt pack
            </Button>
          </Card>

          <Card className="flex flex-col gap-2.5 p-5">
            <div className="flex items-center gap-2">
              <h2 className="title-medium">Pod goal</h2>
              <Chip className="ml-auto">Week 4</Chip>
            </div>
            <p className="body-medium text-[#3c4043]">Everyone through Module 5 by Dec 1</p>
            <ProgressBar value={60} tone="green" height={10} label="Pod goal progress" />
            <p className="body-small text-on-surface-variant">3 of 5 done</p>
            <div className="border-t border-surface-highest pt-2.5">
              <p className="flex items-center gap-2 body-small text-[#3c4043]">
                <Icon name="rocket_launch" size={16} className="text-primary" />
                Stuck as a group?{' '}
                <Link to="/mentors" className="label-medium text-primary no-underline hover:underline">
                  Bring in a mentor
                </Link>
              </p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
