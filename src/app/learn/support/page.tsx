'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { LifeBuoy, Send, AlertCircle, CheckCircle2 } from 'lucide-react';
import { ApiService } from '@/services/api';
import { useAuth } from '@/hooks/useAuth';
import { submitWeb3Forms } from '@/utils/web3forms';
import { SupportTicketItem } from '@/types/lms';
import { CTAButton } from '@/components/CTAButton';
import { EmptyStateBox } from '@/dashboard/DashboardCards';
import { formatDateTime } from '@/utils/format';

export default function StudentSupportPage() {
  const { user } = useAuth();
  const [tickets, setTickets] = useState<SupportTicketItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState('technical');
  const [priority, setPriority] = useState('medium');
  const [message, setMessage] = useState('');
  const [replyDraft, setReplyDraft] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const loadTickets = useCallback(() => {
    setLoading(true);
    ApiService.listTickets()
      .then((res) => setTickets(res.items || []))
      .catch((err) => setErrorMsg((err as Error).message || 'Failed to load support tickets.'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadTickets();
  }, [loadTickets]);

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setSubmitting(true);
    try {
      const res = await ApiService.createTicket({
        subject: subject.trim(),
        category,
        priority,
        message: message.trim()
      });
      await submitWeb3Forms({
        name: user?.fullName || 'RIS Enrolled Student',
        email: user?.email || 'risnextgenpvtltd@gmail.com',
        subject: `[Student Query ${res.ticket?.ticketCode || ''}] ${subject.trim()}`,
        formType: 'Student Portal Support Query',
        message: message.trim(),
        extraFields: {
          ticket_code: res.ticket?.ticketCode,
          student_code: user?.studentCode,
          category,
          priority
        }
      });
      setSubject('');
      setMessage('');
      setSuccessMsg('Support ticket submitted to helpdesk & emailed via Web3Forms.');
      loadTickets();
    } catch (err) {
      setErrorMsg((err as Error).message || 'Could not create support ticket.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReply = async (ticketId: string) => {
    const text = (replyDraft[ticketId] || '').trim();
    if (!text) return;
    setErrorMsg('');
    try {
      const targetTicket = tickets.find((t) => t._id === ticketId);
      await ApiService.replyToTicket(ticketId, { message: text });
      await submitWeb3Forms({
        name: user?.fullName || 'RIS Enrolled Student',
        email: user?.email || 'risnextgenpvtltd@gmail.com',
        subject: `[Student Reply ${targetTicket?.ticketCode || ticketId}] ${targetTicket?.subject || 'Support Follow-up'}`,
        formType: 'Student Support Ticket Reply',
        message: text,
        extraFields: {
          ticket_code: targetTicket?.ticketCode,
          student_code: user?.studentCode
        }
      });
      setReplyDraft((prev) => ({ ...prev, [ticketId]: '' }));
      setSuccessMsg('Reply added to ticket and mailed to support.');
      loadTickets();
    } catch (err) {
      setErrorMsg((err as Error).message || 'Failed to send reply.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading font-bold text-3xl text-[#0A1A33]">Help &amp; Support</h1>
        <p className="text-sm text-[#5B6B82]">
          Raise online support tickets for lab access, billing, or technical troubleshooting.
        </p>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-[#D8E8F8]">
          <h2 className="font-heading font-bold text-xl text-[#0A1A33] mb-4 flex items-center gap-2">
            <LifeBuoy className="w-5 h-5 text-[#00A8F0]" />
            <span>Create Support Ticket</span>
          </h2>
          <form onSubmit={handleCreateTicket} className="space-y-3.5">
            <input
              type="text"
              required
              minLength={3}
              placeholder="Ticket Subject *"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-[#D8E8F8] text-sm"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="px-3 py-2.5 rounded-xl border border-[#D8E8F8] text-xs bg-white"
              >
                <option value="technical">Technical / LMS</option>
                <option value="course">Course Curriculum</option>
                <option value="live_session">Live Session</option>
                <option value="billing">Billing &amp; EMI</option>
              </select>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="px-3 py-2.5 rounded-xl border border-[#D8E8F8] text-xs bg-white"
              >
                <option value="low">Low Priority</option>
                <option value="medium">Medium Priority</option>
                <option value="high">High Priority</option>
              </select>
            </div>
            <textarea
              rows={4}
              required
              minLength={3}
              placeholder="Describe your question or issue..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-[#D8E8F8] text-sm"
            />
            <CTAButton type="submit" variant="gradient" size="md" fullWidth disabled={submitting} icon={Send}>
              {submitting ? 'Submitting...' : 'Submit Ticket'}
            </CTAButton>
          </form>
        </div>

        <div className="lg:col-span-7 space-y-4">
          {loading ? (
            <div className="text-sm text-[#5B6B82]">Loading tickets...</div>
          ) : tickets.length === 0 ? (
            <EmptyStateBox
              title="No Support Tickets"
              description="Need help with labs or scheduling? Create a ticket on the left."
            />
          ) : (
            tickets.map((t) => (
              <div key={t._id} className="bg-white rounded-2xl p-5 border border-[#D8E8F8] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-mono font-bold text-[#0B3A8C]">{t.ticketCode}</span>
                  <span className="px-2.5 py-0.5 rounded-full font-bold bg-[#EAF5FF] text-[#0B3A8C] uppercase">
                    {t.status.replace('_', ' ')}
                  </span>
                </div>
                <h3 className="font-heading font-bold text-lg text-[#0A1A33]">{t.subject}</h3>
                <div className="space-y-2">
                  {t.messages.map((m, idx) => (
                    <div
                      key={idx}
                      className={`p-3 rounded-xl text-xs ${
                        m.senderRole === 'Admin' || m.senderRole === 'SuperAdmin'
                          ? 'bg-emerald-50 border border-emerald-200'
                          : 'bg-[#F8FBFE] border border-[#E1ECF8]'
                      }`}
                    >
                      <div className="font-bold text-[#0A1A33] mb-0.5">
                        {m.senderName} ({m.senderRole}) &bull; {formatDateTime(m.createdAt)}
                      </div>
                      <p className="text-[#5B6B82]">{m.body}</p>
                    </div>
                  ))}
                </div>

                {t.status !== 'closed' && (
                  <div className="flex gap-2 pt-2 border-t border-[#E1ECF8]">
                    <input
                      type="text"
                      placeholder="Add follow-up message..."
                      value={replyDraft[t._id] || ''}
                      onChange={(e) =>
                        setReplyDraft((prev) => ({ ...prev, [t._id]: e.target.value }))
                      }
                      className="flex-1 px-3 py-2 rounded-xl border border-[#D8E8F8] text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => handleReply(t._id)}
                      className="px-4 py-2 rounded-xl bg-[#0B3A8C] text-white text-xs font-bold cursor-pointer"
                    >
                      Reply
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
