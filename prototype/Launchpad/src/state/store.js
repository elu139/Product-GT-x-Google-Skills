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
const DEMO_ROADMAP = {
  id: 'demo-pm',
  title: 'Product Manager',
  targetType: 'job',
  roles: ['Product Manager'],
  stage: '3rd year',
  timeline: '1 month',
  isDemo: true,
  gaps: [
    { skill: 'Defining success metrics', demand: 'High', status: 'In progress', source: 'Role listings' },
    { skill: 'SQL for product analytics', demand: 'High', status: 'Done', source: 'Role listings' },
    { skill: 'Data storytelling', demand: 'Medium', status: 'Not started', source: 'Role listings' },
    { skill: 'Experiment design', demand: 'Medium', status: 'Done', source: 'Resume gap' },
    { skill: 'Prototyping', demand: 'Low', status: 'Done', source: 'Resume gap' },
  ],
  badges: ['Data Fundamentals', 'SQL Basics', 'Product Analytics', 'Prototyping'],
  currentModule: 'Defining success metrics',
  currentCourse: 'Using BigQuery Machine Learning for Inference',
  updatedAt: new Date().toISOString(),
};

export function progressOf(roadmap) {
  const gaps = roadmap?.gaps || [];
  if (!gaps.length) return 0;
  return Math.round((gaps.filter(g => g.status === 'Done').length / gaps.length) * 100);
}

// Reads the learner's real roadmap if the HTML flow saved one, else the demo.
export function getRoadmap() {
  const list = parse(rd(RM_KEY), null);
  if (Array.isArray(list) && list.length) {
    const r = list[0];
    return {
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
    };
  }
  return DEMO_ROADMAP;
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
    const list = parse(rd(RM_KEY), null);
    if (Array.isArray(list) && list.length) {
      const r = { ...list[0] };
      r.gaps = (r.gaps || []).map(g =>
        flagged.includes(g.skill) && !g.touched
          ? { ...g, status: 'In progress', source: 'Mentor feedback' }
          : g
      );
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
