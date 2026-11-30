import { Link, useLocation } from 'react-router-dom';
import { dashboardPath } from '../../lib/paths';

const links = [
  { name: 'Dashboard', path: dashboardPath() },
  { name: 'Output Analysis', path: dashboardPath('output') },
  { name: 'Impact Analysis', path: dashboardPath('impact') },
  { name: 'N4G Dashboard', path: dashboardPath('n4g-dashboard') },
  { name: 'Profile', path: dashboardPath('profile') },
  { name: 'Import Data', path: dashboardPath('data-import') },
  { name: 'About Us', path: dashboardPath('about') },
];

// The one local navigation of the dashboard. The site header above it stays the main navigation.
const SubNav = () => {
  const { pathname } = useLocation();
  const current = pathname.replace(/\/$/, '');

  return (
    <nav aria-label="Nutrition Dashboard" className="border-b border-line bg-surface">
      <div className="mx-auto max-w-content px-4 lg:px-6">
        {/* The list scrolls sideways on a phone, so every link keeps its full width. */}
        <ul className="-mx-4 flex overflow-x-auto px-4 lg:mx-0 lg:px-0">
          {links.map(({ name, path }) => (
            <li key={path} className="shrink-0">
              <Link
                to={path}
                aria-current={current === path ? 'page' : undefined}
                className="flex min-h-11 items-center border-b-2 border-transparent px-3 text-sm font-medium text-muted transition-colors first:pl-0 hover:text-green aria-[current=page]:border-green aria-[current=page]:text-green"
              >
                {name}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
};

export default SubNav;
