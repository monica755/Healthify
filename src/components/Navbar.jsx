import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { LogOut, Menu, User, X } from 'lucide-react';
import BrandLogo from './BrandLogo';
import { useAuth } from '../context/AuthContext';

const CORE_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/health-tracker', label: 'Health Tracker' },
  { to: '/diet-planner', label: 'Diet Planner' },
  { to: '/diet-challenge', label: 'Diet Challenge' },
  { to: '/find-doctors', label: 'Find Doctors' },
  { to: '/find-gyms', label: 'Find Gyms' },
];

const AUTH_LINKS = [
  { to: '/login', label: 'Login' },
  { to: '/register', label: 'Register' },
];

/**
 * Simple responsive top navigation bar with page links and login/logout actions.
 */
export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const firstName = user?.fullName?.split(' ')[0] || 'Member';

  const linkClassName = ({ isActive }) =>
    `whitespace-nowrap px-2.5 lg:px-3.5 py-2 rounded-xl text-xs lg:text-sm font-medium transition-colors duration-200 ${
      isActive
        ? 'bg-[#1B4332] text-white shadow-xs'
        : 'text-[#2C3E35] hover:text-[#1B4332] hover:bg-[#F3EDE2]'
    }`;

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E6DEC8] bg-white/90 backdrop-blur-md">
      <nav
        aria-label="Primary Navigation"
        className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8"
      >
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2.5 group"
        >
          <BrandLogo size="md" showTagline />
        </Link>

        {/* Desktop links */}
        <div className="hidden md:flex md:items-center md:gap-1.5">
          {CORE_LINKS.map((item) => (
            <NavLink key={item.to} to={item.to} className={linkClassName} end={item.to === '/'}>
              {item.label}
            </NavLink>
          ))}

          {isAuthenticated ? (
            <div className="ml-2 flex items-center gap-2 border-l border-[#E6DEC8] pl-3">
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#EDF8F0] px-3 py-1.5 text-xs font-semibold text-[#1B4332]">
                <User className="h-3.5 w-3.5 text-[#2D6A4F]" />
                {firstName}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E6DEC8] bg-[#FAF7F2] px-3 py-1.5 text-xs font-semibold text-[#1B4332] transition hover:bg-[#F3EDE2] cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                Logout
              </button>
            </div>
          ) : (
            AUTH_LINKS.map((item) => (
              <NavLink key={item.to} to={item.to} className={linkClassName}>
                {item.label}
              </NavLink>
            ))
          )}
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
          className="inline-flex items-center justify-center rounded-xl border border-[#E6DEC8] bg-[#FAF7F2] p-2 text-[#1B4332] hover:bg-[#F3EDE2] md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="border-t border-[#E6DEC8] bg-white px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1.5">
            {CORE_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={linkClassName}
              >
                {item.label}
              </NavLink>
            ))}

            {isAuthenticated ? (
              <div className="mt-2 flex items-center justify-between border-t border-[#F3EDE2] pt-3">
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#EDF8F0] px-3 py-1.5 text-xs font-semibold text-[#1B4332]">
                  <User className="h-3.5 w-3.5 text-[#2D6A4F]" />
                  {user.fullName}
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#E6DEC8] bg-[#FAF7F2] px-3 py-1.5 text-xs font-semibold text-[#1B4332] hover:bg-[#F3EDE2] cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Logout
                </button>
              </div>
            ) : (
              AUTH_LINKS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={linkClassName}
                >
                  {item.label}
                </NavLink>
              ))
            )}
          </div>
        </div>
      )}
    </header>
  );
}
