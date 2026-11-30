import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Avatar, Button, Card, Chip, Icon, Panel, Pill, ProgressBar, Stars, Toggle, VerifiedBadge,
} from '../components/ui.jsx';
import { DAYS, getMentor } from '../data/mentors.js';
import { addBooking, progressOf, setShareContext, toast, useStore } from '../state/store.js';

function RatingBreakdown({ breakdown }) {
  return (
    <div className="flex flex-col gap-1.5">
      {[5, 4, 3, 2, 1].map(n => (
        <div key={n} className="flex items-center gap-2">
          <span className="w-3 body-small text-on-surface-variant">{n}</span>
          <ProgressBar value={breakdown[n]} tone="amber" height={8} label={`${n} star`} />
          <span className="w-9 text-right body-small text-on-surface-variant">{breakdown[n]}%</span>
        </div>
      ))}
    </div>
  );
}

// The consent panel. This is the screen's real argument: the learner sees
// exactly what leaves Skills before it leaves, and can switch it off.
function ContextPanel({ roadmap, share, onToggle, mentorName }) {
  const pct = progressOf(roadmap);
  const rows = [
    ['flag', `Goal: ${roadmap.title}`],
    ['route', `Roadmap ${pct}% complete`],
    ['workspace_premium', `${(roadmap.badges || []).length} skill badges earned`],
    ['schedule', `Stuck on: ${roadmap.currentModule}`],
  ];
  return (
    <Panel tone="info" className="flex flex-col gap-2.5">
      <p className="flex items-center gap-2 label-large text-primary">
        <Icon name="rocket_launch" size={18} />
        What {mentorName.split(' ')[0]} will see
      </p>

      <ul className={`flex flex-col gap-1.5 transition-opacity ${share ? '' : 'opacity-40'}`}>
        {rows.map(([icon, label]) => (
          <li key={label} className="flex items-center gap-2 body-small text-on-surface">
            <Icon name={icon} size={15} className="text-on-surface-variant" />
            {label}
          </li>
        ))}
      </ul>

      <div className="border-t border-[#c5dafb] pt-2.5">
        <Toggle id="share-ctx" checked={share} onChange={onToggle} label="Share my progress with this mentor" />
      </div>

      {!share && (
        <p className="body-small text-on-surface-variant">
          Without this, the session starts like any other platform: they will not know what you have
          already done.
        </p>
      )}
    </Panel>
  );
}

export default function MentorProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const mentor = getMentor(id);
  const { roadmap, shareContext } = useStore();

  const [type, setType] = useState(mentor?.sessionTypes[0] || 'Mock interview');
  const firstDay = useMemo(() => Object.keys(mentor?.slots || {})[0], [mentor]);
  const [day, setDay] = useState(firstDay);
  const [time, setTime] = useState(null);
  const [focus, setFocus] = useState('');

  if (!mentor) {
    return (
      <div className="mx-auto max-w-2xl py-20 text-center">
        <p className="headline-small">That mentor does not exist.</p>
        <Button as={Link} to="/mentors" className="mt-6">
          Back to mentors
        </Button>
      </div>
    );
  }

  const times = mentor.slots[day] || [];
  const dayMeta = DAYS.find(d => d.n === day);
  const canConfirm = Boolean(day && time);

  function confirm() {
    const booking = addBooking({
      mentorId: mentor.id,
      mentorName: mentor.name,
      mentorInitials: mentor.initials,
      avatarIndex: mentor.avatarIndex,
      type,
      day: dayMeta?.full,
      date: day,
      time,
      focus,
      shareContext,
      roadmapTitle: roadmap.title,
      roadmapPct: progressOf(roadmap),
      module: roadmap.currentModule,
    });
    toast(`Booked with ${mentor.name} for ${dayMeta?.label} ${day}, ${time}`);
    navigate(`/booked/${booking.id}`);
  }

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-4">
      <Link to="/mentors" className="flex w-fit items-center gap-1.5 label-large text-primary no-underline hover:underline">
        <Icon name="arrow_back" size={18} />
        Back to mentors
      </Link>

      <div className="flex flex-wrap items-start gap-5">
        {/* ---------------- left: profile ---------------- */}
        <div className="flex min-w-0 flex-[999_1_520px] flex-col gap-5">
          <Card className="flex flex-wrap items-start gap-5 p-6">
            <Avatar initials={mentor.initials} size={88} index={mentor.avatarIndex} />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="headline-small text-on-surface">{mentor.name}</h1>
                <VerifiedBadge size={20} />
                <Chip tone="info">Verified mentor</Chip>
              </div>
              <p className="body-medium mt-1 text-on-surface-variant">
                {mentor.role} &middot; {mentor.company} &middot; {mentor.years} years
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2.5">
                <Stars value={mentor.rating} count={`${mentor.reviewCount} reviews`} />
                <span className="text-outline-variant">&middot;</span>
                <span className="body-small text-on-surface-variant">{mentor.sessions} sessions</span>
                <span className="text-outline-variant">&middot;</span>
                <span className="body-small text-on-surface-variant">Responds in {mentor.responds}</span>
              </div>
            </div>
            <div className="flex flex-col items-end gap-1.5">
              <Chip>{mentor.timezone}</Chip>
              <span className="body-small text-on-surface-variant">Verified {mentor.verifiedOn}</span>
            </div>
          </Card>

          <Card className="flex flex-col gap-3 p-6">
            <h2 className="title-large">About</h2>
            <p className="body-medium text-[#3c4043]">{mentor.about}</p>
            <h3 className="title-medium mt-1">What I can help with</h3>
            <div className="flex flex-wrap gap-2">
              {mentor.helpWith.map(h => (
                <Chip key={h} tone="info">
                  {h}
                </Chip>
              ))}
            </div>
          </Card>

          <Card className="flex flex-col gap-4 p-6">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="title-large">Reviews</h2>
              <span className="flex-1" />
              <span className="body-small text-on-surface-variant">From learners who booked on Skills</span>
            </div>

            <div className="flex flex-wrap items-center gap-6 border-b border-surface-highest pb-4">
              <div className="flex w-32 flex-col items-center gap-1.5">
                <span className="display-small leading-none text-on-surface">{mentor.rating}</span>
                <Stars value={mentor.rating} showValue={false} />
                <span className="body-small text-on-surface-variant">{mentor.reviewCount} reviews</span>
              </div>
              <div className="min-w-50 flex-1">
                <RatingBreakdown breakdown={mentor.breakdown} />
              </div>
            </div>

            <ul className="flex flex-col">
              {mentor.reviews.map(r => (
                <li key={r.name} className="flex flex-col gap-2.5 border-b border-surface-highest py-4 last:border-0">
                  <div className="flex items-center gap-2.5">
                    <Avatar initials={r.initials} size={36} index={r.index} />
                    <div className="min-w-0 flex-1">
                      <p className="title-small">{r.name}</p>
                      <p className="body-small text-on-surface-variant">{r.who}</p>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <Stars value={r.stars} showValue={false} size={13} />
                      <span className="body-small text-on-surface-variant">{r.date}</span>
                    </div>
                  </div>
                  <p className="body-medium text-[#3c4043]">{r.text}</p>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        {/* ---------------- right: booking ---------------- */}
        <div className="flex-[1_1_360px] lg:sticky lg:top-20">
          <Card className="flex flex-col gap-4 p-6">
            <h2 className="title-large">Book a session</h2>

            <div className="flex flex-col gap-2">
              <p className="title-small">Session type</p>
              <div className="flex flex-wrap gap-2">
                {mentor.sessionTypes.map(t => (
                  <Pill key={t} selected={type === t} onClick={() => setType(t)}>
                    {t} &middot; 30 min
                  </Pill>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <p className="title-small">November 2026</p>
              <div className="flex gap-2">
                {DAYS.map(d => {
                  const open = Boolean(mentor.slots[d.n]);
                  const sel = day === d.n;
                  return (
                    <button
                      key={d.n}
                      type="button"
                      disabled={!open}
                      aria-pressed={sel}
                      aria-label={d.full + (open ? '' : ', no availability')}
                      onClick={() => {
                        setDay(d.n);
                        setTime(null);
                      }}
                      className={`flex flex-1 cursor-pointer flex-col items-center rounded-xl border py-2 transition-colors ${
                        sel ? 'border-primary bg-primary text-on-primary' : 'border-outline-variant bg-surface'
                      } ${open ? '' : 'cursor-not-allowed opacity-40'}`}
                    >
                      <span className={`label-small ${sel ? 'text-on-primary' : 'text-on-surface-variant'}`}>
                        {d.label}
                      </span>
                      <span className="title-medium">{d.n}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <p className="title-small">Available times ({mentor.timezone.match(/\(([^)]+)\)/)?.[1]})</p>
              <div className="flex flex-wrap gap-2">
                {times.length ? (
                  times.map(t => (
                    <Pill key={t} selected={time === t} onClick={() => setTime(t)} className="flex-1 justify-center">
                      {t}
                    </Pill>
                  ))
                ) : (
                  <p className="body-small text-on-surface-variant">Nothing open that day.</p>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="focus" className="title-small">
                What do you want to practice?
              </label>
              <textarea
                id="focus"
                rows={3}
                value={focus}
                onChange={e => setFocus(e.target.value)}
                placeholder="e.g. behavioral answers for a PM intern loop"
                className="resize-none rounded-xl border border-outline-variant bg-surface px-3.5 py-3 body-medium outline-none placeholder:text-on-surface-variant focus-visible:border-primary"
              />
            </div>

            <ContextPanel
              roadmap={roadmap}
              share={shareContext}
              onToggle={setShareContext}
              mentorName={mentor.name}
            />

            <Panel className="flex items-center gap-2.5 border-dashed">
              <Icon name="calendar_month" size={20} className="text-on-surface-variant" />
              <Icon name="videocam" size={20} className="text-on-surface-variant" />
              <span className="body-small text-on-surface-variant">
                Added to your Google Calendar with a Meet link
              </span>
            </Panel>

            <Button onClick={confirm} disabled={!canConfirm} className="w-full">
              {canConfirm ? `Confirm ${dayMeta?.label} ${day} · ${time}` : 'Pick a day and time'}
            </Button>
            <p className="text-center body-small text-on-surface-variant">
              Free for Skills learners. Cancel up to 2h before.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}
