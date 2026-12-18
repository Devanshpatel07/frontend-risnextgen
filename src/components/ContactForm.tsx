'use client';

import React, { useState } from 'react';
import { Send } from 'lucide-react';
import { submitWeb3Forms, WEB3FORMS_ACCESS_KEY } from '@/utils/web3forms';
import { VerifiedEmailInput } from './VerifiedEmailInput';

interface ContactFormProps {
  title?: string;
  formType?: string;
  defaultSubject?: string;
  onSubmitted?: (details: { name: string; email: string; message: string }) => void;
}

export default function ContactForm({
  title = 'Quick Student Query / Mail Desk',
  formType = 'Direct Contact & Query Form',
  defaultSubject = 'Student Query — RIS NextGen LMS',
  onSubmitted
}: ContactFormProps) {
  const [result, setResult] = useState('');
  const [sending, setSending] = useState(false);
  const [emailVal, setEmailVal] = useState('');

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setResult('Sending....');
    setSending(true);
    const formEl = event.currentTarget;
    const raw = new FormData(formEl);
    const name = String(raw.get('name') || '').trim();
    const email = (emailVal || String(raw.get('email') || '')).trim();
    const message = String(raw.get('message') || '').trim();

    const data = await submitWeb3Forms({
      name,
      email,
      subject: defaultSubject,
      message,
      formType,
      extraFields: {
        access_key_id: WEB3FORMS_ACCESS_KEY.slice(0, 8)
      }
    });

    setSending(false);
    if (data.success) {
      setResult('Form Submitted Successfully');
      setEmailVal('');
      formEl.reset();
      onSubmitted?.({ name, email, message });
    } else {
      setResult(data.message || 'Error');
    }
  };

  return (
    <form
      onSubmit={onSubmit}
      className="bg-white rounded-2xl border border-[#D8E8F8] p-5 space-y-3.5"
    >
      {title && <h3 className="font-heading font-bold text-lg text-[#0A1A33]">{title}</h3>}
      <div>
        <input
          type="text"
          name="name"
          required
          placeholder="Your Full Name *"
          className="w-full px-3.5 py-2.5 rounded-xl border border-[#D8E8F8] text-sm"
        />
      </div>
      <div>
        <VerifiedEmailInput
          required
          value={emailVal}
          onChange={setEmailVal}
          placeholder="Your Email Address *"
          className="w-full px-3.5 py-2.5 rounded-xl border border-[#D8E8F8] text-sm"
        />
        <input type="hidden" name="email" value={emailVal} />
      </div>
      <div>
        <textarea
          name="message"
          required
          rows={3}
          placeholder="Write your query, OTP help request, or callback message..."
          className="w-full px-3.5 py-2.5 rounded-xl border border-[#D8E8F8] text-sm"
        />
      </div>
      <button
        type="submit"
        disabled={sending}
        className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#0B3A8C] to-[#00A8F0] text-white text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
      >
        <Send className="w-4 h-4" />
        <span>{sending ? 'Sending....' : 'Submit Form'}</span>
      </button>
      {result && (
        <span
          className={`block text-xs font-semibold ${
            result.includes('Success')
              ? 'text-emerald-700'
              : result === 'Sending....'
                ? 'text-[#0B3A8C]'
                : 'text-rose-600'
          }`}
        >
          {result}
        </span>
      )}
    </form>
  );
}
