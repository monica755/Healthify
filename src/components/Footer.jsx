import React from 'react';
import { Link } from 'react-router-dom';
import { BrandMark } from './BrandLogo';

const FOOTER_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/health-tracker', label: 'Health Tracker' },
  { to: '/diet-planner', label: 'Diet Planner' },
  { to: '/diet-challenge', label: 'Diet Challenge' },
  { to: '/find-doctors', label: 'Find Doctors' },
  { to: '/find-gyms', label: 'Find Gyms' },
  { to: '/login', label: 'Login' },
  { to: '/register', label: 'Register' },
];

/**
 * Clean minimal footer with Healthify branding and navigation links.
 */
export default function Footer() {
  return (
    <footer className="border-t border-[#E6DEC8] bg-[#F3EDE2]/70">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <div className="flex items-center gap-3">
          <BrandMark size="sm" />
          <div>
            <p className="font-display text-base font-semibold text-[#1B4332]">Healthify</p>
            <p className="text-xs text-[#52665B]">
              Mindful daily habits, balanced nutrition, and trusted care.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-[#3F5348]">
          {FOOTER_LINKS.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="transition-colors hover:text-[#1B4332] hover:underline underline-offset-4"
            >
              {link.label}
            </Link>
          ))}
        </div>

        <p className="text-xs text-[#64786D]">
          &copy; {new Date().getFullYear()} Healthify Wellness
        </p>
      </div>
    </footer>
  );
}
