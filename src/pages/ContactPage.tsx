import React, { useEffect, useState } from 'react';
import { CheckCircle2, Mail, Send, ShieldCheck } from 'lucide-react';
import type { InquiryRecord } from '../types';

const STORAGE_KEY = 'trevora_submitted_inquiries_v1';

const CATEGORIES = [
  'Research Collaboration',
  'Developer API Access',
  'Safety Report',
  'Business & Licensing',
  'General Inquiry',
];

export function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [organization, setOrganization] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<{ receiptId: string; note: string; receivedAt: string } | null>(null);
  const [history, setHistory] = useState<InquiryRecord[]>([]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setHistory(parsed);
      }
    } catch {
      // Ignore corrupt storage
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setReceipt(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (trimmedName.length < 2) {
      setError('Please enter your name (at least 2 characters).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (trimmedMessage.length < 15) {
      setError('Please share a message of at least 15 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const resp = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          organization: organization.trim(),
          category,
          message: trimmedMessage,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setError(data?.error || 'Unable to submit your message. Please check your inputs and retry.');
        return;
      }

      const record: InquiryRecord = {
        receiptId: data.receiptId,
        category: data.category,
        name: trimmedName,
        email: trimmedEmail,
        organization: organization.trim(),
        message: trimmedMessage,
        receivedAt: data.receivedAt,
      };
      const updated = [record, ...history].slice(0, 10);
      setHistory(updated);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Ignore quota errors
      }

      setReceipt({
        receiptId: data.receiptId,
        note: data.note,
        receivedAt: data.receivedAt,
      });
      setName('');
      setEmail('');
      setOrganization('');
      setMessage('');
    } catch {
      setError('Network error while submitting your inquiry. Ensure the server is running and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <div className="max-w-2xl mb-10">
        <p className="text-sm font-medium text-blue-400 mb-3">Contact</p>
        <h1 className="font-display text-[clamp(2rem,3.4vw,2.9rem)] font-bold tracking-[-0.025em] text-white">
          Connect with TREVORA AI
        </h1>
        <p className="mt-3 text-base text-slate-400 leading-relaxed">
          Reach out for open research collaboration, safety disclosures, developer API feedback, or
          future commercial inquiries.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Form */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="lg:col-span-7 rounded-xl border border-[#1F2E4D] bg-[#0C1322] p-6 sm:p-8 space-y-5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="contact-name" className="block text-sm font-medium text-slate-200">
                Full name
              </label>
              <input
                id="contact-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Aarav Mehta"
                maxLength={100}
                className="w-full rounded-lg border border-[#1F2E4D] bg-[#060A14] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="contact-email" className="block text-sm font-medium text-slate-200">
                Email address
              </label>
              <input
                id="contact-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                maxLength={160}
                className="w-full rounded-lg border border-[#1F2E4D] bg-[#060A14] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="contact-org" className="block text-sm font-medium text-slate-200">
                Organization <span className="text-slate-500 font-normal">(optional)</span>
              </label>
              <input
                id="contact-org"
                type="text"
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                placeholder="University or independent"
                maxLength={120}
                className="w-full rounded-lg border border-[#1F2E4D] bg-[#060A14] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="contact-category" className="block text-sm font-medium text-slate-200">
                Topic
              </label>
              <select
                id="contact-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-lg border border-[#1F2E4D] bg-[#060A14] px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="contact-message" className="block text-sm font-medium text-slate-200">
                Message
              </label>
              <span className="text-xs text-slate-500 tabular-nums">{message.length} / 3000</span>
            </div>
            <textarea
              id="contact-message"
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              maxLength={3000}
              placeholder="Share details about your research question, bug report, or collaboration idea."
              className="w-full rounded-lg border border-[#1F2E4D] bg-[#060A14] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500 resize-y"
            />
          </div>

          {error && (
            <div className="rounded-lg border border-rose-500/40 bg-rose-950/30 px-4 py-3 text-sm text-rose-200">
              {error}
            </div>
          )}

          {receipt && (
            <div className="rounded-lg border border-blue-500/40 bg-blue-950/30 px-4 py-3 text-sm text-blue-100 space-y-1">
              <div className="flex items-center gap-2 font-medium text-white">
                <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0" />
                <span>Inquiry received · Reference {receipt.receiptId}</span>
              </div>
              <p className="text-xs text-blue-200/80 leading-relaxed">{receipt.note}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-medium text-white trevora-btn-primary disabled:opacity-60 cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>{submitting ? 'Sending...' : 'Send Message'}</span>
          </button>
        </form>

        {/* Side details & recent test log */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-xl border border-[#1F2E4D] bg-[#0C1322] p-6 space-y-4">
            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-blue-400 mt-0.5 shrink-0" />
              <div>
                <h2 className="font-display text-base font-semibold text-white">Prototype Handling</h2>
                <p className="mt-1 text-sm text-slate-400 leading-relaxed">
                  Submissions validate against the Express <code className="font-mono text-xs text-slate-200">/api/contact</code> route
                  and return a real receipt ID without pretending to send external SMTP emails.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 pt-4 border-t border-[#1F2E4D]/70">
              <ShieldCheck className="w-5 h-5 text-violet-400 mt-0.5 shrink-0" />
              <div>
                <h2 className="font-display text-base font-semibold text-white">Safety Reports</h2>
                <p className="mt-1 text-sm text-slate-400 leading-relaxed">
                  Select &ldquo;Safety Report&rdquo; to document inaccurate outputs, unintended refusals,
                  or security concerns for evaluation tracking.
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[#1F2E4D] bg-[#0C1322] p-6">
            <h2 className="font-display text-base font-semibold text-white mb-3">
              Your Recent Submissions
            </h2>
            {history.length === 0 ? (
              <p className="text-sm text-slate-500">
                No inquiries sent from this device yet. Submit the form to test the server validation flow.
              </p>
            ) : (
              <ul className="divide-y divide-[#1F2E4D]/70">
                {history.slice(0, 4).map((item) => (
                  <li key={item.receiptId} className="py-3 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                      <span className="font-mono text-blue-300 tabular-nums">{item.receiptId}</span>
                      <span>{item.category}</span>
                    </div>
                    <p className="mt-1 text-sm text-slate-200 truncate">{item.message}</p>
                    <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
                      {new Date(item.receivedAt).toLocaleString()}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
