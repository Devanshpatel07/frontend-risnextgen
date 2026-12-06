'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Menu,
  X,
  PhoneCall,
  LogIn,
  ChevronRight,
  GraduationCap,
  ShieldCheck
} from 'lucide-react';
import { Logo } from './Logo';
import { CTAButton } from './CTAButton';
import { useAuth } from '@/hooks/useAuth';
import { useModals } from '@/context/ModalContext';

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const { user } = useAuth();
  const { openEnroll, openCounselor } = useModals();

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Courses', path: '/courses' },
    { name: 'Mentors', path: '/mentors' },
    { name: 'Careers', path: '/careers' },
    { name: 'About', path: '/about' },
    { name: 'FAQs', path: '/faq' },
    { name: 'Contact', path: '/contact' }
  ];

  const isAdmin = user?.role === 'Admin' || user?.role === 'SuperAdmin';
  const portalHref = isAdmin ? '/admin' : '/learn';

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-all duration-300 ${
        scrolled
          ? 'bg-white/95 backdrop-blur-md shadow-md shadow-[#0B3A8C]/5 border-b border-[#D8E8F8]'
          : 'bg-white/90 backdrop-blur-sm border-b border-[#E1ECF8]'
      }`}
    >
      <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          <div className="shrink-0">
            <Logo size="md" />
          </div>

          <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1">
            {navLinks.map((link) => {
              const isActive =
                link.path === '/' ? pathname === '/' : pathname.startsWith(link.path);
              return (
                <Link
                  key={link.name}
                  href={link.path}
                  className={`px-2.5 xl:px-3 py-2 rounded-lg text-xs xl:text-sm font-semibold transition-all relative whitespace-nowrap ${
                    isActive
                      ? 'text-[#0B3A8C] bg-[#EAF5FF] font-bold'
                      : 'text-[#5B6B82] hover:text-[#0B3A8C] hover:bg-[#EAF5FF]'
                  }`}
                >
                  <span>{link.name}</span>
                  {isActive && (
                    <span className="absolute bottom-0 left-2.5 right-2.5 h-0.5 bg-gradient-to-r from-[#0B3A8C] to-[#00A8F0] rounded-full" />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="hidden lg:flex items-center gap-2.5">
            <button
              type="button"
              onClick={openCounselor}
              className="text-xs font-semibold text-[#0B3A8C] hover:text-[#00A8F0] px-2.5 py-2 flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <PhoneCall className="w-3.5 h-3.5 text-[#00A8F0]" />
              <span>Talk to Counsellor</span>
            </button>

            {user ? (
              <CTAButton
                href={portalHref}
                variant="outline"
                size="sm"
                icon={isAdmin ? ShieldCheck : GraduationCap}
                iconPosition="left"
              >
                {isAdmin ? 'Admin Console' : 'Student LMS'}
              </CTAButton>
            ) : (
              <CTAButton
                href="/login"
                variant="outline"
                size="sm"
                icon={LogIn}
                iconPosition="left"
              >
                Student Login
              </CTAButton>
            )}

            <CTAButton variant="gradient" size="sm" onClick={() => openEnroll(null)}>
              Enroll Now
            </CTAButton>
          </div>

          <div className="flex lg:hidden items-center gap-2 shrink-0">
            <CTAButton
              href={user ? portalHref : '/login'}
              variant="outline"
              size="sm"
              className="px-3 py-1.5 text-xs"
            >
              {user ? (isAdmin ? 'Admin' : 'LMS') : 'Student Login'}
            </CTAButton>

            <button
              type="button"
              onClick={() => setIsOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              aria-expanded={isOpen}
              className="p-2 rounded-xl border border-[#D8E8F8] text-[#0A1A33] hover:bg-[#EAF5FF] hover:text-[#0B3A8C] transition-colors cursor-pointer"
            >
              {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {isOpen && (
        <div className="lg:hidden border-b border-[#D8E8F8] bg-white px-4 pt-3 pb-6 shadow-xl">
          <div className="flex flex-col gap-1 mb-4">
            {navLinks.map((link) => {
              const isActive =
                link.path === '/' ? pathname === '/' : pathname.startsWith(link.path);
              return (
                <Link
                  key={link.name}
                  href={link.path}
                  onClick={() => setIsOpen(false)}
                  className={`flex items-center justify-between px-4 py-3 rounded-xl text-base font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#EAF5FF] text-[#0B3A8C] font-bold'
                      : 'text-[#5B6B82] hover:bg-[#EAF5FF] hover:text-[#0B3A8C]'
                  }`}
                >
                  <span>{link.name}</span>
                  <ChevronRight className="w-4 h-4 text-[#00A8F0]" />
                </Link>
              );
            })}
          </div>

          <div className="flex flex-col gap-2.5 pt-3 border-t border-[#E1ECF8]">
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                openCounselor();
              }}
              className="w-full py-3 px-4 rounded-xl text-sm font-semibold text-[#0B3A8C] bg-[#EAF5FF] hover:bg-[#d8eefc] transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <PhoneCall className="w-4 h-4 text-[#00A8F0]" />
              <span>Talk to Academic Counsellor</span>
            </button>

            <div className="grid grid-cols-2 gap-2">
              <CTAButton
                href={user ? portalHref : '/login'}
                variant="outline"
                size="md"
                icon={LogIn}
                iconPosition="left"
                fullWidth
              >
                {user ? 'Open Portal' : 'Student Login'}
              </CTAButton>

              <CTAButton
                variant="gradient"
                size="md"
                fullWidth
                onClick={() => {
                  setIsOpen(false);
                  openEnroll(null);
                }}
              >
                Enroll Now
              </CTAButton>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
