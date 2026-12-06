'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Users, BookOpen, UserCheck, Building2 } from 'lucide-react';

interface StatsCounterProps {
  stats?: {
    industryExperts?: number;
    learnersCount?: number;
    hiringPartnersCount?: number;
    programsCount?: number;
  };
}

export function StatsCounter({ stats }: StatsCounterProps) {
  const items = [
    {
      id: 1,
      target: stats?.industryExperts ?? 15,
      suffix: '+',
      label: 'Industry Experts',
      subtext: 'Senior tech practitioners & mentors',
      icon: UserCheck,
      color: '#0B3A8C'
    },
    {
      id: 2,
      target: stats?.learnersCount ?? 500,
      suffix: '+',
      label: 'Active Learners',
      subtext: 'Trained across 100% online live cohorts',
      icon: Users,
      color: '#00A8F0'
    },
    {
      id: 3,
      target: stats?.hiringPartnersCount ?? 3,
      suffix: '',
      label: 'Verified Hiring Partners',
      subtext: 'Eldeco, Technowise & RISIIT',
      icon: Building2,
      color: '#1565C0'
    },
    {
      id: 4,
      target: stats?.programsCount ?? 10,
      suffix: '+',
      label: 'Specialization Programs',
      subtext: 'Cybersecurity, AI/ML, Cloud & DBs',
      icon: BookOpen,
      color: '#28AEB7'
    }
  ];

  const [counts, setCounts] = useState(items.map((i) => i.target));
  const [hasAnimated, setHasAnimated] = useState(false);
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !hasAnimated) {
          setHasAnimated(true);
          const steps = 32;
          let step = 0;
          const timer = setInterval(() => {
            step++;
            const progress = 1 - Math.pow(1 - step / steps, 3);
            setCounts(items.map((item) => Math.max(1, Math.floor(item.target * progress))));
            if (step >= steps) {
              setCounts(items.map((item) => item.target));
              clearInterval(timer);
            }
          }, 30);
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [hasAnimated, stats]);

  return (
    <section
      ref={sectionRef}
      className="relative z-20 -mt-10 sm:-mt-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
    >
      <div className="bg-white rounded-3xl p-6 sm:p-8 md:p-10 border border-[#D8E8F8] shadow-xl shadow-[#0B3A8C]/8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-[#EAF5FF] to-transparent rounded-bl-full pointer-events-none" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 divide-y lg:divide-y-0 lg:divide-x divide-[#E1ECF8]">
          {items.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.id}
                className={`flex flex-col items-center text-center group ${
                  index > 1 ? 'pt-6 lg:pt-0' : ''
                } lg:px-4`}
              >
                <div
                  className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center mb-3 transition-transform duration-300 group-hover:scale-110 shadow-xs bg-[#EAF5FF]"
                  style={{ color: stat.color }}
                >
                  <Icon className="w-6 h-6 sm:w-7 sm:h-7" />
                </div>
                <div className="font-heading font-extrabold text-3xl sm:text-4xl lg:text-5xl text-[#0A1A33] tracking-tight">
                  {counts[index]}
                  {stat.suffix}
                </div>
                <div className="font-semibold text-sm sm:text-base text-[#0B3A8C] mt-1">
                  {stat.label}
                </div>
                <div className="text-xs text-[#5B6B82] mt-0.5">{stat.subtext}</div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
