'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Bell, CheckCheck, Megaphone, Pin, AlertCircle } from 'lucide-react';
import { ApiService } from '@/services/api';
import { AnnouncementItem, NotificationItem } from '@/types/lms';
import { EmptyStateBox } from '@/dashboard/DashboardCards';
import { formatDateTime } from '@/utils/format';

export default function StudentNotificationsPage() {
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);
  const [activeTab, setActiveTab] = useState<'notifications' | 'announcements'>('notifications');
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const tab = new URLSearchParams(window.location.search).get('tab');
    if (tab === 'announcements') {
      setActiveTab('announcements');
    }
  }, []);

  const loadData = useCallback(() => {
    setLoading(true);
    setErrorMsg('');
    Promise.all([ApiService.listNotifications(), ApiService.listAnnouncements()])
      .then(([notifs, anns]) => {
        setItems(notifs.items || []);
        setAnnouncements(anns.items || []);
      })
      .catch((err) => setErrorMsg((err as Error).message || 'Failed to load updates.'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const markRead = async (id: string) => {
    setErrorMsg('');
    try {
      await ApiService.markNotificationRead(id);
      setItems((prev) => prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
    } catch (err) {
      setErrorMsg((err as Error).message || 'Could not mark notification as read.');
    }
  };

  const markAllRead = async () => {
    setErrorMsg('');
    try {
      await ApiService.markAllNotificationsRead();
      setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch (err) {
      setErrorMsg((err as Error).message || 'Could not update notifications.');
    }
  };

  const unreadCount = items.filter((n) => !n.isRead).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading font-bold text-3xl text-[#0A1A33]">
            Notifications &amp; Announcements
          </h1>
          <p className="text-sm text-[#5B6B82]">
            Class reminders, graded assignment alerts, and official cohort announcements.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex gap-1 bg-white p-1 rounded-xl border border-[#D8E8F8]">
            <button
              type="button"
              onClick={() => setActiveTab('notifications')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'notifications' ? 'bg-[#0B3A8C] text-white' : 'text-[#5B6B82]'
              }`}
            >
              <Bell className="w-3.5 h-3.5" />
              <span>Notifications ({unreadCount} unread)</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('announcements')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'announcements' ? 'bg-[#0B3A8C] text-white' : 'text-[#5B6B82]'
              }`}
            >
              <Megaphone className="w-3.5 h-3.5" />
              <span>Announcements ({announcements.length})</span>
            </button>
          </div>

          {activeTab === 'notifications' && (
            <button
              type="button"
              onClick={markAllRead}
              className="px-3.5 py-2 rounded-xl border border-[#D8E8F8] bg-white text-xs font-bold text-[#0B3A8C] hover:bg-[#EAF5FF] flex items-center gap-1.5 cursor-pointer"
            >
              <CheckCheck className="w-4 h-4 text-[#00A8F0]" />
              <span>Mark All Read</span>
            </button>
          )}
        </div>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {loading ? (
        <div className="text-sm text-[#5B6B82]">Loading notifications &amp; announcements...</div>
      ) : activeTab === 'announcements' ? (
        announcements.length === 0 ? (
          <EmptyStateBox
            title="No Announcements Yet"
            description="Official updates from RIS NextGen mentors and admins will appear here."
          />
        ) : (
          <div className="space-y-3">
            {announcements.map((a) => (
              <div key={a._id} className="p-5 rounded-2xl bg-white border border-[#D8E8F8] shadow-xs space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded bg-[#EAF5FF] text-[#0B3A8C] text-[10px] font-bold uppercase">
                    {a.priority || 'info'}
                  </span>
                  {a.isPinned && (
                    <span className="px-2.5 py-0.5 rounded bg-[#FEF5E4] text-[#B45309] text-[10px] font-bold inline-flex items-center gap-1">
                      <Pin className="w-3 h-3" /> Pinned
                    </span>
                  )}
                  {(a as any).course?.title && (
                    <span className="text-xs font-semibold text-[#1565C0]">
                      {(a as any).course.title}
                    </span>
                  )}
                </div>
                <h3 className="font-heading font-bold text-xl text-[#0A1A33]">{a.title}</h3>
                <p className="text-sm text-[#5B6B82] whitespace-pre-line">{a.content}</p>
                <span className="text-[11px] text-[#5B6B82] block">
                  {formatDateTime(a.publishedAt)}
                </span>
              </div>
            ))}
          </div>
        )
      ) : items.length === 0 ? (
        <EmptyStateBox title="All Caught Up" description="You have no notifications yet." />
      ) : (
        <div className="space-y-3">
          {items.map((n) => (
            <div
              key={n._id}
              className={`p-5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                n.isRead
                  ? 'bg-white border-[#E1ECF8]'
                  : 'bg-[#EAF5FF]/60 border-[#00A8F0]/50 shadow-xs'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-white border border-[#D8E8F8] flex items-center justify-center shrink-0">
                  <Bell className="w-4 h-4 text-[#00A8F0]" />
                </div>
                <div>
                  <h3 className="font-heading font-bold text-lg text-[#0A1A33]">{n.title}</h3>
                  <p className="text-xs sm:text-sm text-[#5B6B82] mt-0.5">{n.message}</p>
                  <span className="text-[11px] text-[#5B6B82] block mt-1">
                    {formatDateTime(n.createdAt)}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {n.actionUrl && (
                  <Link
                    href={n.actionUrl}
                    className="px-3 py-1.5 rounded-lg bg-[#0B3A8C] text-white text-xs font-bold"
                  >
                    View
                  </Link>
                )}
                {!n.isRead && (
                  <button
                    type="button"
                    onClick={() => markRead(n._id)}
                    className="px-3 py-1.5 rounded-lg border border-[#D8E8F8] bg-white text-xs font-semibold text-[#5B6B82] cursor-pointer"
                  >
                    Mark Read
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
