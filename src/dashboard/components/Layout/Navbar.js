import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { Button } from '../ui/button';
import { dashboardPath } from '../../lib/paths';

const navLinks = [
  { name: 'Dashboard', path: dashboardPath() },
  { name: 'Output Analysis', path: dashboardPath('output') },
  { name: 'Impact Analysis', path: dashboardPath('impact') },
  { name: 'N4G Dashboard', path: dashboardPath('n4g-dashboard') },
  { name: 'Profile', path: dashboardPath('profile') },
  { name: 'Import Data', path: dashboardPath('data-import') },
  { name: 'About Us', path: dashboardPath('about') },
];

// The sub-navigation of the dashboard. It sits under the sticky site header.
const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();

  // The body scroll lock is a browser side effect, so it must also end when the menu unmounts.
  useEffect(() => {
    document.body.style.overflow = isMenuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMenuOpen]);

  const closeMenu = () => setIsMenuOpen(false);

  const isActive = (path) => {
    return location.pathname.replace(/\/$/, '') === path;
  };

  return (
    <nav
      aria-label="Nutrition Dashboard"
      className="bg-white shadow-sm sticky top-16 lg:top-[72px] w-full z-40"
    >
      <div className="w-full px-4">
        <div className="flex justify-between h-14 max-w-[98%] mx-auto">
          <div className="hidden sm:flex sm:items-center space-x-1">
            {navLinks.map((link) => (
              <Link key={link.path} to={link.path}>
                <Button
                  variant={isActive(link.path) ? 'default' : 'ghost'}
                  className={`${
                    isActive(link.path)
                      ? 'bg-[#22C55E] hover:bg-[#16A34A] text-white'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  } px-3 py-2 text-sm font-medium`}
                  onClick={closeMenu}
                >
                  {link.name}
                </Button>
              </Link>
            ))}
          </div>
          <div className="flex items-center justify-between w-full sm:hidden">
            <span className="text-base font-semibold text-gray-900">Nutrition Dashboard</span>
            <Button
              variant="ghost"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="inline-flex items-center justify-center p-2"
              aria-label="Toggle menu"
            >
              {isMenuOpen ? (
                <X className="block h-6 w-6" aria-hidden="true" />
              ) : (
                <Menu className="block h-6 w-6" aria-hidden="true" />
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      <div
        className={`fixed inset-0 bg-black bg-opacity-50 transition-opacity duration-300 sm:hidden ${
          isMenuOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={closeMenu}
      >
        <div
          className={`fixed inset-y-0 right-0 w-64 bg-white shadow-xl transform transition-transform duration-300 ease-in-out ${
            isMenuOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
          onClick={e => e.stopPropagation()}
        >
          <div className="pt-20 pb-3 space-y-1 px-2">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`${
                  isActive(link.path)
                    ? 'bg-[#22C55E] text-white'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                } block px-3 py-2 rounded-md text-base font-medium transition-colors duration-200`}
                onClick={closeMenu}
              >
                {link.name}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
