'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  BookOpen,
  Video,
  Radio,
  FileText,
  HelpCircle,
  Award,
  Bell,
  User as UserIcon,
  LifeBuoy,
  LogOut,
  Menu,
  X,
  ArrowLeft,
  ShieldCheck
} from 'lucide-react';
import { Logo } from '@/components/Logo';
import { useAuth } from '@/hooks/useAuth';
import { ApiService } from '@/services/api';

export function StudentLmsLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!user) return;
    ApiService.listNotifications()
      .then((res) => setUnreadCount(res.unreadCount || 0))
      .catch(() => {});
  }, [user, pathname]);

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login');
    }
  }, [loading, user, router]);

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FBFE] text-sm text-[#5B6B82]">
        Authenticating Student LMS session...
      </div>
    );
  }

  const navItems = [
    { label: 'Dashboard', href: '/learn', icon: LayoutDashboard },
    { label: 'My Courses', href: '/learn/courses', icon: BookOpen },
    { label: 'Course Recordings', href: '/learn/recordings', icon: Video },
    { label: 'Live Classes', href: '/learn/live-classes', icon: Radio },
    { label: 'Assignments', href: '/learn/assignments', icon: FileText },
    { label: 'Quizzes', href: '/learn/quizzes', icon: HelpCircle },
    { label: 'Certificates', href: '/learn/certificates', icon: Award },
    { label: 'Notifications', href: '/learn/notifications', icon: Bell },
    { label: 'My Profile', href: '/learn/profile', icon: UserIcon },
    { label: 'Help & Support', href: '/learn/support', icon: LifeBuoy }
  ];

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  return (
    <div className="min-h-screen bg-[#F8FBFE] flex">
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-[#0A1A33]/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-68 bg-white border-r border-[#D8E8F8] flex flex-col transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-5 border-b border-[#E1ECF8] flex items-center justify-between">
          <Logo size="sm" showTagline={false} />
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-[#5B6B82]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3.5 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === '/learn'
                ? pathname === '/learn'
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                  active
                    ? 'bg-gradient-to-r from-[#0B3A8C] to-[#1565C0] text-white shadow-sm'
                    : 'text-[#5B6B82] hover:bg-[#EAF5FF] hover:text-[#0B3A8C]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="flex-1">{item.label}</span>
                {item.href === '/learn/notifications' && unreadCount > 0 && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      active ? 'bg-white text-[#0B3A8C]' : 'bg-[#00A8F0] text-white'
                    }`}
                  >
                    {unreadCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#E1ECF8] space-y-2">
          {(user.role === 'Admin' || user.role === 'SuperAdmin') && (
            <Link
              href="/admin"
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold bg-[#EAF5FF] text-[#0B3A8C]"
            >
              <ShieldCheck className="w-4 h-4 text-[#00A8F0]" />
              <span>Switch to Admin Console</span>
            </Link>
          )}

          <Link
            href="/courses"
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold text-[#5B6B82] hover:bg-slate-100"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Public Website</span>
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#E1ECF8] px-4 sm:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open Student Menu"
              className="lg:hidden p-2 rounded-xl border border-[#D8E8F8] text-[#0A1A33]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#00A8F0] block">
                Student Learning Portal
              </span>
              <span className="font-heading font-bold text-lg text-[#0A1A33] leading-none">
                {user.fullName}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-block px-3 py-1 rounded-full bg-[#EAF5FF] text-[#0B3A8C] text-xs font-bold">
              {user.studentCode || user.role}
            </span>
            <Link
              href="/learn/notifications"
              className="relative p-2 rounded-xl border border-[#D8E8F8] text-[#0B3A8C] hover:bg-[#EAF5FF]"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#00A8F0] text-white text-[10px] font-bold flex items-center justify-center">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
