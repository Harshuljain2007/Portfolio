import { useState, type FormEvent } from 'react';
import { CheckCircle2, Github, Linkedin, Mail, Send } from 'lucide-react';
import { usePortfolio } from '@/src/contexts/PortfolioContext';
import { submitContactMessage } from '@/src/lib/firestore';
import { isValidEmail, safeExternalHref } from '@/src/lib/validation';

export function Contact() {
  const { profile } = usePortfolio();
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const githubHref = safeExternalHref(profile.githubUrl);
  const linkedinHref = safeExternalHref(profile.linkedinUrl);
  const publicEmail = isValidEmail(profile.contactEmail) ? profile.contactEmail.trim() : '';

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setSubmitted(false);

    if (senderName.trim().length < 2) {
      setError('Please enter your name (at least 2 characters).');
      return;
    }
    if (!isValidEmail(senderEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (subject.trim().length < 2) {
      setError('Please enter a concise subject.');
      return;
    }
    if (message.trim().length < 10) {
      setError('Please write a message of at least 10 characters.');
      return;
    }

    setSubmitting(true);
    try {
      await submitContactMessage({
        senderName,
        senderEmail,
        subject,
        message,
      });
      setSenderName('');
      setSenderEmail('');
      setSubject('');
      setMessage('');
      setSubmitted(true);
    } catch {
      setError('Could not submit your message right now. Please try again later.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-5 sm:px-8 py-14 sm:py-20 space-y-12">
      <header className="space-y-4 max-w-2xl">
        <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-white">
          Contact
        </h1>
        <p className="text-base text-[#A1A1B5] leading-relaxed">
          Send a note regarding AI projects, collaborations, research discussions, or software engineering opportunities.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Direct Channels */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="pt-5 border-t border-white/[0.1] space-y-4">
            <h2 className="font-display text-lg font-semibold text-white">
              Direct Channels
            </h2>

            <div className="space-y-4 text-sm">
              {publicEmail ? (
                <a
                  href={`mailto:${publicEmail}`}
                  className="flex items-start gap-3 text-[#D4D4E4] hover:text-white transition-colors"
                >
                  <Mail className="w-4 h-4 mt-0.5 text-[#C4B5FD] shrink-0" />
                  <div className="space-y-0.5 min-w-0">
                    <p className="font-medium text-white">Email</p>
                    <p className="text-xs text-[#A1A1B5] break-all">{publicEmail}</p>
                  </div>
                </a>
              ) : (
                <div className="flex items-start gap-3 text-[#A1A1B5]">
                  <Mail className="w-4 h-4 mt-0.5 text-[#A1A1B5]/70 shrink-0" />
                  <div className="space-y-0.5">
                    <p className="font-medium text-white">Email</p>
                    <p className="text-xs text-[#A1A1B5]">
                      Public contact email can be configured from the Admin Dashboard.
                    </p>
                  </div>
                </div>
              )}

              {githubHref ? (
                <a
                  href={githubHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-3 text-[#D4D4E4] hover:text-white transition-colors"
                >
                  <Github className="w-4 h-4 mt-0.5 text-[#C4B5FD] shrink-0" />
                  <div className="space-y-0.5">
                    <p className="font-medium text-white">GitHub</p>
                    <p className="text-xs text-[#A1A1B5]">View public repositories</p>
                  </div>
                </a>
              ) : (
                <div className="flex items-start gap-3 text-[#A1A1B5]">
                  <Github className="w-4 h-4 mt-0.5 text-[#A1A1B5]/70 shrink-0" />
                  <div className="space-y-0.5">
                    <p className="font-medium text-white">GitHub</p>
                    <p className="text-xs text-[#A1A1B5]">Link not yet published</p>
                  </div>
                </div>
              )}

              {linkedinHref ? (
                <a
                  href={linkedinHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-3 text-[#D4D4E4] hover:text-white transition-colors"
                >
                  <Linkedin className="w-4 h-4 mt-0.5 text-[#C4B5FD] shrink-0" />
                  <div className="space-y-0.5">
                    <p className="font-medium text-white">LinkedIn</p>
                    <p className="text-xs text-[#A1A1B5]">Connect professionally</p>
                  </div>
                </a>
              ) : (
                <div className="flex items-start gap-3 text-[#A1A1B5]">
                  <Linkedin className="w-4 h-4 mt-0.5 text-[#A1A1B5]/70 shrink-0" />
                  <div className="space-y-0.5">
                    <p className="font-medium text-white">LinkedIn</p>
                    <p className="text-xs text-[#A1A1B5]">Link not yet published</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </aside>

        {/* Contact Form */}
        <section className="lg:col-span-8 portfolio-surface rounded-2xl p-6 sm:p-8">
          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-2">
                <label htmlFor="contact-name" className="block text-sm font-medium text-white">
                  Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  maxLength={100}
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="Your name"
                  className="w-full px-4 py-2.5 text-sm rounded-lg bg-[#0C0C16] border border-white/10 text-white placeholder:text-[#A1A1B5]/60 focus:border-[#8B5CF6] focus:outline-none transition-colors"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="contact-email" className="block text-sm font-medium text-white">
                  Email
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  maxLength={180}
                  value={senderEmail}
                  onChange={(e) => setSenderEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-4 py-2.5 text-sm rounded-lg bg-[#0C0C16] border border-white/10 text-white placeholder:text-[#A1A1B5]/60 focus:border-[#8B5CF6] focus:outline-none transition-colors"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="contact-subject" className="block text-sm font-medium text-white">
                Subject
              </label>
              <input
                id="contact-subject"
                type="text"
                required
                maxLength={160}
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="What is this regarding?"
                className="w-full px-4 py-2.5 text-sm rounded-lg bg-[#0C0C16] border border-white/10 text-white placeholder:text-[#A1A1B5]/60 focus:border-[#8B5CF6] focus:outline-none transition-colors"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="contact-message" className="block text-sm font-medium text-white">
                Message
              </label>
              <textarea
                id="contact-message"
                required
                rows={5}
                maxLength={3000}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share details about your project, idea, or inquiry..."
                className="w-full px-4 py-2.5 text-sm rounded-lg bg-[#0C0C16] border border-white/10 text-white placeholder:text-[#A1A1B5]/60 focus:border-[#8B5CF6] focus:outline-none transition-colors resize-y"
              />
            </div>

            {error && (
              <p role="alert" className="text-sm text-rose-400">
                {error}
              </p>
            )}

            {submitted && (
              <div
                role="status"
                className="flex items-center gap-2.5 text-sm text-emerald-300 bg-emerald-500/10 border border-emerald-500/20 rounded-lg px-4 py-3"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Message received and saved privately for Harshul to review.</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg text-sm font-medium text-white bg-[#8B5CF6] hover:bg-[#7C3AED] transition-colors cursor-pointer disabled:opacity-60"
            >
              <Send className="w-4 h-4" />
              <span>{submitting ? 'Sending...' : 'Send Message'}</span>
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
