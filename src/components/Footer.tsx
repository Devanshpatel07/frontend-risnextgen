'use client';

import React from 'react';
import Link from 'next/link';
import { Mail, Phone, Globe, Clock, ArrowUp, ShieldCheck, Award } from 'lucide-react';
import { Logo } from './Logo';

export function Footer() {
  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  return (
    <footer className="relative bg-[#07152A] text-white overflow-hidden border-t border-[#1565C0]/30">
      <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#00A8F0_1px,transparent_1px)] [background-size:20px_20px] pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 lg:gap-8 pb-12 border-b border-white/10">
          <div className="lg:col-span-2">
            <Logo variant="dark" size="lg" />
            <p className="mt-5 text-sm sm:text-base text-blue-100/75 leading-relaxed max-w-sm">
              RIS NextGen is a 100% online, remote-first technology & career education platform delivering live 6:00 PM IST cohorts, 1-on-1 mentorship, and an integrated LMS portal.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-blue-200">
                <ShieldCheck className="w-4 h-4 text-[#00A8F0]" />
                <span>Industry Recognized Credentials</span>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-blue-200">
                <Award className="w-4 h-4 text-[#E39D2D]" />
                <span>15+ Industry Experts &bull; 500+ Learners</span>
              </div>
            </div>

            <div className="mt-6 flex items-center gap-2.5">
              <a
                href="https://www.linkedin.com/company/risnextgen"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="px-3 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-xs font-semibold text-blue-200 hover:text-white hover:bg-[#1565C0] transition-all"
              >
                LinkedIn
              </a>
              <a
                href="https://www.instagram.com/risnextgen/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="px-3 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-xs font-semibold text-blue-200 hover:text-white hover:bg-[#1565C0] transition-all"
              >
                Instagram
              </a>
              <a
                href="https://www.facebook.com/risnextgen"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="px-3 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-xs font-semibold text-blue-200 hover:text-white hover:bg-[#1565C0] transition-all"
              >
                Facebook
              </a>
            </div>
          </div>

          <div>
            <h4 className="font-heading font-bold text-lg text-white tracking-wide uppercase flex items-center gap-2 mb-4">
              <span className="w-1.5 h-1.5 rounded-xs bg-[#00A8F0]" />
              Quick Links
            </h4>
            <ul className="space-y-2.5 text-sm text-blue-100/70">
              <li><Link href="/" className="hover:text-[#00A8F0] transition-colors">Home</Link></li>
              <li><Link href="/courses" className="hover:text-[#00A8F0] transition-colors">Explore Courses</Link></li>
              <li><Link href="/mentors" className="hover:text-[#00A8F0] transition-colors">Industry Mentors</Link></li>
              <li><Link href="/careers" className="hover:text-[#00A8F0] transition-colors">Remote Careers</Link></li>
              <li><Link href="/about" className="hover:text-[#00A8F0] transition-colors">About Us</Link></li>
              <li><Link href="/faq" className="hover:text-[#00A8F0] transition-colors">FAQs</Link></li>
              <li><Link href="/contact" className="hover:text-[#00A8F0] transition-colors">Contact Admissions</Link></li>
              <li><Link href="/login" className="hover:text-[#00A8F0] transition-colors font-semibold text-blue-200">Student LMS Login</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-heading font-bold text-lg text-white tracking-wide uppercase flex items-center gap-2 mb-4">
              <span className="w-1.5 h-1.5 rounded-xs bg-[#00A8F0]" />
              Popular Domains
            </h4>
            <ul className="space-y-2.5 text-sm text-blue-100/70">
              <li>
                <Link href="/courses?category=Technology" className="hover:text-[#00A8F0] transition-colors">
                  Cybersecurity & Cloud Defense
                </Link>
              </li>
              <li>
                <Link href="/courses?category=Technology" className="hover:text-[#00A8F0] transition-colors">
                  AI & Machine Learning
                </Link>
              </li>
              <li>
                <Link href="/courses?category=Technology" className="hover:text-[#00A8F0] transition-colors">
                  Full Stack Engineering
                </Link>
              </li>
              <li>
                <Link href="/courses?category=Data Science" className="hover:text-[#00A8F0] transition-colors">
                  Data Science & Analytics
                </Link>
              </li>
              <li>
                <Link href="/courses?category=Business" className="hover:text-[#00A8F0] transition-colors">
                  Product Management
                </Link>
              </li>
              <li>
                <Link href="/courses?category=Design" className="hover:text-[#00A8F0] transition-colors">
                  Enterprise UI/UX Design
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-heading font-bold text-lg text-white tracking-wide uppercase flex items-center gap-2 mb-4">
              <span className="w-1.5 h-1.5 rounded-xs bg-[#00A8F0]" />
              Remote Admissions Desk
            </h4>
            <div className="space-y-3.5 text-sm text-blue-100/75">
              <div className="flex items-start gap-2.5">
                <Globe className="w-4 h-4 text-[#00A8F0] shrink-0 mt-0.5" />
                <div>
                  <span className="block font-semibold text-white">Our Location: Remote / Online</span>
                  <span className="text-xs text-blue-200/80">
                    Work Model: 100% Remote &bull; Training Mode: Online
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#00A8F0] shrink-0" />
                <span>+91 98765 43210</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#00A8F0] shrink-0" />
                <span>risnextgenpvtltd@gmail.com</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-[#00A8F0] shrink-0" />
                <span>Live Classes: 6:00 PM IST (Online)</span>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-blue-200/60">
          <p>&copy; 2026 RIS NextGen. 100% Remote-First Online Education Platform.</p>

          <div className="flex flex-wrap items-center gap-5">
            <Link href="/legal#terms" className="hover:text-white transition-colors">Terms</Link>
            <span>&bull;</span>
            <Link href="/legal#privacy" className="hover:text-white transition-colors">Privacy</Link>
            <span>&bull;</span>
            <Link href="/legal#disclaimers" className="hover:text-white transition-colors">Disclaimers</Link>
            <span>&bull;</span>
            <Link href="/legal#refund" className="hover:text-white transition-colors">Refund Policy</Link>

            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Scroll back to top"
              className="ml-2 w-8 h-8 rounded-lg bg-white/10 hover:bg-[#00A8F0] text-white flex items-center justify-center transition-all hover:-translate-y-1 cursor-pointer"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
