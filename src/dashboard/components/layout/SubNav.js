import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { dashboardPath } from '../../lib/paths';

const links = [
  { name: 'Overview', path: dashboardPath() },
  { name: 'Output', path: dashboardPath('output') },
  { name: 'Impact', path: dashboardPath('impact') },
  { name: 'N4G', path: dashboardPath('n4g-dashboard') },
  { name: 'Profile', path: dashboardPath('profile') },
  { name: 'Import data', path: dashboardPath('data-import') },
  { name: 'About', path: dashboardPath('about') },
];

const MENU_ID = 'dashboard-pages';

// A slim bar under the site header: the section name on the left, the pages on the right.
// On a phone the pages fold into a menu under the current page name.
const SubNav = () => {
  const { pathname } = useLocation();
  const current = pathname.replace(/\/$/, '');
  // The menu is open for one address only, so Back closes it too.
  const [openAt, setOpenAt] = useState(null);
  const open = openAt === pathname;
  const setOpen = (value) => setOpenAt(value ? pathname : null);
  const here = links.find((l) => l.path === current)?.name ?? 'Pages';

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => event.key === 'Escape' && setOpenAt(null);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <nav
      aria-label="Nutrition Dashboard"
      className="sticky top-[var(--nf-header-h,0px)] z-30 border-b border-line bg-paper/90 backdrop-blur"
    >
      <div className="mx-auto flex max-w-content items-center justify-between gap-6 px-4 lg:px-6">
        <p className="py-3 font-serif text-lg font-semibold text-ink">Nutrition Dashboard</p>
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls={MENU_ID}
          className="flex min-h-11 items-center gap-1 text-[15px] font-medium text-ink lg:hidden"
        >
          {here}
          <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
        </button>
        <ul className="hidden items-center gap-6 lg:flex">
          {links.map(({ name, path }) => (
            <li key={path}>
              <Link
                to={path}
                aria-current={current === path ? 'page' : undefined}
                className="flex min-h-11 items-center text-[15px] text-muted transition-colors hover:text-ink aria-[current=page]:font-semibold aria-[current=page]:text-ink"
              >
                {name}
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <ul id={MENU_ID} hidden={!open} className="max-h-[calc(100dvh-var(--nf-header-h,0px)-52px)] overflow-y-auto overscroll-contain border-t border-line px-4 pb-2 lg:hidden">
        {links.map(({ name, path }) => (
          <li key={path}>
            <Link
              to={path}
              onClick={() => setOpen(false)}
              aria-current={current === path ? 'page' : undefined}
              className="flex min-h-11 items-center text-[15px] text-muted aria-[current=page]:font-semibold aria-[current=page]:text-ink"
            >
              {name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
};

export default SubNav;
