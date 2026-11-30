# Prototype (staged here)

`Launchpad/` is the clickable Launchpad prototype. It is **staged in this repo
temporarily** because pushes to `nkohad/google_skills` are blocked for the
automation account.

Its real home is `nkohad/google_skills`, on a branch off
`feat/student-roadmap-flow`, where it sits next to the plain-HTML playgrounds it
links to and shares browser storage with.

## What that means while it lives here

- The app runs: `cd Launchpad && npm install && npm run dev`
- Links out to `../../Playgrounds/*.html` (Home, Catalog, Roadmaps, For Students)
  will 404 here, because those pages are in the other repo.
- The roadmap hand-off still demonstrates, because the app falls back to a
  labelled sample roadmap when it cannot find one in `localStorage`.

## Moving it to its real home

Copy `Launchpad/` to the root of `nkohad/google_skills` on a branch off
`feat/student-roadmap-flow`, and copy `../decisions/003-react-for-launchpad.md`
to `why/003-react-for-launchpad.md` there. Nothing else needs changing: the
relative links already assume that layout.

See [`Launchpad/README.md`](Launchpad/README.md) for the screens, the routes and
the shared storage contract.
