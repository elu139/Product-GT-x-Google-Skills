// Launchpad prototype state.
//
// This app shares storage with the plain-HTML playgrounds so the two halves of
// the prototype are one journey, not two demos:
//
//   localStorage  "roadmap.items"    the learner's saved roadmaps  (shared/roadmap.js)
//   localStorage  "roadmap.signedIn" mock sign-in flag             (shared/roadmap.js)
//   sessionStorage "skills-flow-v1"  in-flight roadmap answers     (shared/flow.js)
//   localStorage  "launchpad.v1"     this app only: bookings, pod, feedback, role
//
// The first three are read in the same shape shared/roadmap.js writes them, so a
// roadmap built in the HTML pages shows up here, and feedback written here shows
// up there. Keep the shapes in sync with that file.

import { useSyncExternalStore } from 'react';
import { GOALS, getGoal } from '../data/mentors.js';

const RM_KEY = 'roadmap.items';
const SIGN_KEY = 'roadmap.signedIn';
const FLOW_KEY = 'skills-flow-v1';
const LP_KEY = 'launchpad.v1';

let storageOk = true;
const mem = {};

function rd(key, area) {
  try {
    return (area || localStorage).getItem(key);
  } catch {
    storageOk = false;
    return key in mem ? mem[key] : null;
  }
}
function wr(key, value, area) {
  try {
    (area || localStorage).setItem(key, value);
  } catch {
    storageOk = false;
    mem[key] = value;
  }
}
function parse(raw, fallback) {
  if (raw == null) return fallback;
  try {
    const v = JSON.parse(raw);
    return v ?? fallback;
  } catch {
    return fallback;
  }
}

export const isStorageOk = () => storageOk;

// ---------------------------------------------------------------- demo persona
// A tester who opens Launchpad without having built a roadmap still needs
// roadmap context, since that context is the whole point of the feature.
// Flagged isDemo so the UI can say so rather than implying real data.
function demoRoadmapFor(goalId) {
  const g = getGoal(goalId);
  return {
    id: 'demo-' + g.id,
    goalId: g.id,
    title: g.title,
    targetType: 'job',
    roles: [g.title],
    stage: '3rd year',
    timeline: '1 month',
    isDemo: true,
    gaps: g.gaps.map(x => ({ ...x })),
    badges: [...g.badges],
    currentModule: g.currentModule,
    currentCourse: g.course,
    roadmapName: g.roadmap,
    updatedAt: new Date().toISOString(),
  };
}

export const ALL_GOALS = GOALS;

export function progressOf(roadmap) {
  // Mentor-flagged focus areas are guidance, not curriculum: they show up on the
  // roadmap but do not enlarge the denominator, so taking a mentor's advice
  // never makes a learner's completion percentage go down.
  const gaps = (roadmap?.gaps || []).filter(g => !g.fromMentor);
  if (!gaps.length) return 0;
  return Math.round((gaps.filter(g => g.status === 'Done').length / gaps.length) * 100);
}

// Reads the learner's real roadmap if the HTML flow saved one, else the demo.
// Folds mentor-flagged skills into a roadmap's gaps: an existing gap is marked
// as a focus area, and anything the mentor named that the roadmap does not have
// is appended rather than silently dropped.
function withFocus(roadmap) {
  const focus = getLP().focusSkills || [];
  if (!focus.length) return roadmap;

  const gaps = [...(roadmap.gaps || [])];
  for (const f of focus) {
    const i = gaps.findIndex(g => g.skill.toLowerCase() === f.skill.toLowerCase());
    if (i >= 0) {
      gaps[i] = { ...gaps[i], status: 'In progress', source: f.source, fromMentor: true };
    } else {
      gaps.push({
        skill: f.skill,
        demand: 'Flagged',
        status: 'In progress',
        source: f.source,
        fromMentor: true,
      });
    }
  }
  return { ...roadmap, gaps, focusSkills: focus };
}

export function getRoadmap() {
  const { goalId } = getLP();
  const DEMO_ROADMAP = demoRoadmapFor(goalId);
  const list = parse(rd(RM_KEY), null);
  if (Array.isArray(list) && list.length) {
    const r = list[0];
    return withFocus({
      ...DEMO_ROADMAP,
      ...r,
      isDemo: false,
      // these fields are Launchpad's own; a roadmap from the HTML flow won't have them
      badges: r.badges || DEMO_ROADMAP.badges,
      currentModule:
        r.currentModule ||
        (r.gaps || []).find(g => g.status === 'In progress')?.skill ||
        DEMO_ROADMAP.currentModule,
      currentCourse: r.currentCourse || DEMO_ROADMAP.currentCourse,
      title: r.title || (r.roles && r.roles[0]) || DEMO_ROADMAP.title,
    });
  }
  return withFocus(DEMO_ROADMAP);
}

export function getFlow() {
  return parse(rd(FLOW_KEY, sessionStorage), {});
}

export const isSignedIn = () => rd(SIGN_KEY) === 'true';
export function setSignedIn(v) {
  wr(SIGN_KEY, v ? 'true' : 'false');
  emit();
}

// ------------------------------------------------------------- launchpad state
const LP_DEFAULTS = {
  role: 'learner', // 'learner' | 'mentor'
  bookings: [], // { id, mentorId, mentorName, type, day, date, time, focus, shareContext, createdAt }
  shareContext: true,
  podJoined: true,
  feedback: [], // { id, bookingId, menteeId, well, improve, skills: [], recommend, rating, sentAt }
  // Skills a mentor flagged, kept here rather than only in roadmap.items so the
  // loop is visible even on the sample roadmap, and so Launchpad never invents
  // a roadmap inside the plain-HTML flow's storage.
  focusSkills: [], // { skill, source, addedAt }
  goalId: 'pm', // which career goal the learner is working toward
  podSettings: { reminders: true, weeklySlot: 'Thu 6:00 PM', visibility: 'Pod members only' },
  mentorAvailability: [
    { day: 'Thu', from: '6:00 PM', to: '8:00 PM' },
  ],
  drafts: {}, // feedback drafts by mentee id
  seenInCourseNudge: false,
};

export function getLP() {
  return { ...LP_DEFAULTS, ...parse(rd(LP_KEY), {}) };
}
function setLP(patch) {
  const next = { ...getLP(), ...patch };
  wr(LP_KEY, JSON.stringify(next));
  emit();
  return next;
}

export const setRole = role => setLP({ role });
// Switching goal clears mentor focus areas, which belonged to the old roadmap.
export const setGoal = goalId => setLP({ goalId, focusSkills: [] });
export const setPodSettings = patch => setLP({ podSettings: { ...getLP().podSettings, ...patch } });
export const setMentorAvailability = slots => setLP({ mentorAvailability: slots });
export const saveDraft = (menteeId, draft) =>
  setLP({ drafts: { ...getLP().drafts, [menteeId]: { ...draft, savedAt: new Date().toISOString() } } });
export const setShareContext = v => setLP({ shareContext: !!v });

export function addBooking(booking) {
  const lp = getLP();
  const item = {
    id: 'bk-' + Date.now().toString(36),
    createdAt: new Date().toISOString(),
    ...booking,
  };
  setLP({ bookings: [item, ...lp.bookings] });
  return item;
}

export function cancelBooking(id) {
  setLP({ bookings: getLP().bookings.filter(b => b.id !== id) });
}

// Mentor feedback writes back into the learner's roadmap gap statuses, which is
// the loop the design argues for: the mentor's read changes the roadmap.
export function sendFeedback(fb) {
  const lp = getLP();
  const item = { id: 'fb-' + Date.now().toString(36), sentAt: new Date().toISOString(), ...fb };
  setLP({ feedback: [item, ...lp.feedback] });

  const flagged = fb.skills || [];
  if (flagged.length) {
    // Record on Launchpad's side first, so the learner sees the focus areas
    // whether or not a roadmap from the HTML flow exists.
    const existing = getLP().focusSkills || [];
    const names = new Set(existing.map(f => f.skill.toLowerCase()));
    const added = flagged
      .filter(skill => !names.has(skill.toLowerCase()))
      .map(skill => ({ skill, source: 'Mentor feedback', addedAt: new Date().toISOString() }));
    if (added.length) setLP({ focusSkills: [...existing, ...added] });

    const list = parse(rd(RM_KEY), null);
    if (Array.isArray(list) && list.length) {
      const r = { ...list[0] };
      const gaps = [...(r.gaps || [])];
      for (const skill of flagged) {
        const i = gaps.findIndex(g => g.skill.toLowerCase() === skill.toLowerCase());
        if (i >= 0) {
          gaps[i] = { ...gaps[i], status: 'In progress', source: 'Mentor feedback' };
        } else {
          gaps.push({ skill, demand: 'Flagged', status: 'In progress', source: 'Mentor feedback' });
        }
      }
      r.gaps = gaps;
      r.updatedAt = new Date().toISOString();
      wr(RM_KEY, JSON.stringify([r, ...list.slice(1)]));
    }
  }
  emit();
  return item;
}

export function resetPrototype() {
  try {
    localStorage.removeItem(LP_KEY);
  } catch {
    delete mem[LP_KEY];
  }
  emit();
}

// ------------------------------------------------------------------ subscribe
const listeners = new Set();
function emit() {
  listeners.forEach(fn => fn());
}
function subscribe(fn) {
  listeners.add(fn);
  const onStorage = () => fn();
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(fn);
    window.removeEventListener('storage', onStorage);
  };
}

// One snapshot cached so useSyncExternalStore sees a stable reference between emits.
let snap = null;
let snapDirty = true;
const markDirty = () => {
  snapDirty = true;
};
listeners.add(markDirty);

function getSnapshot() {
  if (snapDirty || snap === null) {
    const lp = getLP();
    snap = {
      ...lp,
      roadmap: getRoadmap(),
      flow: getFlow(),
      signedIn: isSignedIn(),
      storageOk,
    };
    snapDirty = false;
  }
  return snap;
}

export function useStore() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

// ---------------------------------------------------------------------- toast
// Small transient messages, mirroring Flow.toast() in the plain-HTML playgrounds
// so an action feels the same on both sides of the prototype.
const toastListeners = new Set();
let toastSeq = 0;

export function toast(message) {
  const item = { id: ++toastSeq, message };
  toastListeners.forEach(fn => fn(item));
  return item;
}

export function onToast(fn) {
  toastListeners.add(fn);
  return () => toastListeners.delete(fn);
}
