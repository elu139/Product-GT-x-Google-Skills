// The Google Skills app shell: top bar, side rail, footer.
// Mirrors Playgrounds/shared/shell.js (same nav items, same active-item
// behaviour) so moving between the HTML playgrounds and this app feels
// like one site. The role switcher is the one addition, and it is marked
// as a prototype control rather than dressed up as a real feature.

import { NavLink, Link, useLocation, useNavigate } from 'react-router-dom';
import { Icon, IconButton, Avatar } from './ui.jsx';
import { useStore, setRole } from '../state/store.js';

// Links out to the plain-HTML playgrounds sitting next to the built app.
// '../../Playgrounds/x.html' works from Launchpad/dist/ in the repo.
const HTML = p => `../../Playgrounds/${p}`;

const NAV = [
  { id: 'home', label: 'Home', icon: 'home', href: HTML('homepage.html'), external: true },
  { id: 'catalog', label: 'Catalog', icon: 'book_2', href: HTML('catalog.html'), external: true },
  { id: 'paths', label: 'Paths', icon: 'conversion_path', href: HTML('paths.html'), external: true },
  { id: 'students', label: 'For Students', icon: 'school', href: HTML('students.html'), external: true },
  { id: 'launchpad', label: 'Launchpad', icon: 'rocket_launch', to: '/mentors' },
  { id: 'roadmaps', label: 'Roadmaps', icon: 'route', href: HTML('roadmaps.html'), external: true },
  { id: 'credentials', label: 'Credentials', icon: 'license', href: HTML('certificate.html'), external: true },
];

function RoleSwitcher() {
  const { role } = useStore();
  const navigate = useNavigate();
  const go = r => {
    setRole(r);
    navigate(r === 'mentor' ? '/mentor' : '/mentors');
  };
  return (
    <div
      className="flex items-center gap-1 rounded-full bg-surface-c p-1"
      role="group"
      aria-label="Prototype: switch role"
    >
      <span className="label-small pl-2 pr-1 text-on-surface-variant">Viewing as</span>
      {['learner', 'mentor'].map(r => (
        <button
          key={r}
          type="button"
          onClick={() => go(r)}
          aria-pressed={role === r}
          className={`cursor-pointer rounded-full px-3 py-1.5 label-medium capitalize transition-colors ${
            role === r ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:bg-surface-high'
          }`}
        >
          {r}
        </button>
      ))}
    </div>
  );
}

function TopBar() {
  return (
    <header className="sticky top-0 z-50 flex h-16 flex-none items-center gap-4 border-b border-surface-highest bg-surface px-5">
      <IconButton name="menu" label="Main menu" />
      <Link to="/mentors" className="title-large whitespace-nowrap font-medium text-on-surface no-underline">
        Google Skills
      </Link>

      <div className="mx-auto hidden min-w-0 max-w-xl flex-1 md:block">
        <div className="flex h-11 items-center gap-2.5 rounded-full bg-surface-c px-4">
          <label htmlFor="shell-search" className="sr-only">
            Search
          </label>
          <input
            id="shell-search"
            placeholder="What do you want to learn today?"
            className="body-medium min-w-0 flex-1 bg-transparent outline-none placeholder:text-on-surface-variant"
          />
          <Icon name="search" size={20} className="text-on-surface-variant" />
        </div>
      </div>

      <div className="ml-auto flex items-center gap-3">
        <RoleSwitcher />
        <span className="hidden items-center gap-1.5 label-large lg:inline-flex">
          <Icon name="star" size={20} filled className="text-[#f9ab00]" />
          230
        </span>
        <Avatar initials="AR" size={32} index={0} />
      </div>
    </header>
  );
}

function Rail() {
  const { pathname } = useLocation();
  const launchpadActive = ['/mentors', '/course', '/pod', '/mentor'].some(p => pathname.startsWith(p));

  return (
    <nav
      aria-label="Main"
      className="hidden w-24 flex-none flex-col items-center gap-1 border-r border-surface-highest bg-surface py-3 md:flex"
    >
      {NAV.map(item => {
        const active = item.to ? launchpadActive : false;
        const inner = (
          <>
            <span
              className={`relative grid h-8 w-14 place-items-center rounded-full transition-colors ${
                active ? 'bg-[var(--color-primary-container)]' : 'group-hover:bg-surface-c'
              }`}
            >
              <Icon
                name={item.icon}
                size={22}
                filled={active}
                className={active ? 'text-[var(--color-on-primary-container)]' : 'text-on-surface-variant'}
              />
            </span>
            <span
              className={`px-1 text-center label-small leading-tight ${
                active ? 'text-on-surface' : 'text-on-surface-variant'
              }`}
            >
              {item.label}
            </span>
          </>
        );

        const cls = 'group flex w-full flex-col items-center gap-1 py-1.5 no-underline';
        return item.external ? (
          <a key={item.id} href={item.href} className={cls}>
            {inner}
          </a>
        ) : (
          <NavLink key={item.id} to={item.to} className={cls}>
            {inner}
          </NavLink>
        );
      })}
    </nav>
  );
}

export default function Shell({ children }) {
  const { storageOk } = useStore();
  return (
    <div className="flex min-h-screen flex-col bg-surface-low">
      <a className="skip-link" href="#main">
        Jump to content
      </a>
      <TopBar />
      <div className="flex flex-1 items-stretch">
        <Rail />
        <div className="flex min-w-0 flex-1 flex-col">
          {!storageOk && (
            <p className="m-4 rounded-xl bg-amber-container px-4 py-3 body-small text-[#b06000]">
              This browser is blocking storage, so bookings and feedback will not be remembered
              after you leave the page.
            </p>
          )}
          <main id="main" tabIndex={-1} className="min-w-0 flex-1 px-6 pb-14 pt-6 lg:px-8">
            {children}
          </main>
          <footer className="border-t border-surface-highest px-8 py-6 body-small text-on-surface-variant">
            Launchpad prototype. Mentors, reviews and sessions on these screens are sample data.
          </footer>
        </div>
      </div>
    </div>
  );
}
