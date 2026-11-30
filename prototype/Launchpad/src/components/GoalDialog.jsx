import { useState } from 'react';
import Dialog from './Dialog.jsx';
import { Button, Chip, Icon } from './ui.jsx';
import { ALL_GOALS, setGoal, toast, useStore } from '../state/store.js';
import { MENTORS } from '../data/mentors.js';

// Changing the goal swaps the roadmap, the course, and which mentors are
// treated as relevant, so it is worth demonstrating live rather than
// describing. Mentor focus areas are cleared because they belonged to the
// previous roadmap.
export default function GoalDialog({ open, onClose }) {
  const { roadmap } = useStore();
  const current = roadmap.goalId || 'pm';
  const [picked, setPicked] = useState(current);

  function apply() {
    if (picked !== current) {
      setGoal(picked);
      const g = ALL_GOALS.find(x => x.id === picked);
      toast(`Goal changed to ${g.title}. Your roadmap and mentors updated.`);
    }
    onClose();
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Change your goal"
      description="Your roadmap, the course you are working through, and which mentors are relevant all follow your goal."
      footer={
        <>
          <Button kind="outlined" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={apply} disabled={picked === current}>
            {picked === current ? 'No change' : 'Update goal'}
          </Button>
        </>
      }
    >
      <ul className="flex flex-col gap-2">
        {ALL_GOALS.map(g => {
          const sel = picked === g.id;
          const count = MENTORS.filter(m => m.goals.includes(g.id)).length;
          return (
            <li key={g.id}>
              <button
                type="button"
                onClick={() => setPicked(g.id)}
                aria-pressed={sel}
                className={`flex w-full cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3 text-left transition-colors ${
                  sel ? 'border-primary bg-[var(--color-primary-container)]/45' : 'border-outline-variant bg-surface'
                }`}
              >
                <span
                  className={`grid h-10 w-10 flex-none place-items-center rounded-full ${
                    sel ? 'bg-primary text-on-primary' : 'bg-surface-c text-on-surface-variant'
                  }`}
                >
                  <Icon name={sel ? 'check' : 'flag'} size={20} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block title-medium">{g.title}</span>
                  <span className="block body-small text-on-surface-variant">
                    {g.roadmap} &middot; {g.gaps.length} skills tracked
                  </span>
                </span>
                <Chip tone={sel ? 'info' : 'neutral'}>{count} mentors</Chip>
                {g.id === current && <Chip tone="positive">Current</Chip>}
              </button>
            </li>
          );
        })}
      </ul>
    </Dialog>
  );
}
