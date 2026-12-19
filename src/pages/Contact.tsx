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
    <div className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-24 space-y-12">
      <header className="space-y-4 max-w-2xl">
        <p className="font-mono text-xs tracking-[0.2em] uppercase text-[#F2B49A]">
          Get in Touch
        </p>
        <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#F5F3EF]">
          Let&apos;s <span className="font-editorial text-[#F2B49A] font-normal">connect.</span>
        </h1>
        <p className="text-base text-[#9B9590] leading-relaxed">
          Send a note regarding AI projects, collaborations, research discussions, or software engineering opportunities.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <aside className="lg:col-span-4 space-y-6">
          <div className="pt-5 border-t border-white/[0.1] space-y-5">
            <h2 className="font-display text-lg font-semibold text-[#F5F3EF]">
              Direct Channels
            </h2>

            <div className="space-y-4 text-sm">
              {publicEmail ? (
                <a
                  href={`mailto:${publicEmail}`}
                  className="flex items-start gap-3 text-[#D7D2CC] hover:text-[#F5F3EF] transition-colors"
                >
                  <Mail className="w-4 h-4 mt-0.5 text-[#FF4D2D] shrink-0" />
                  <div className="space-y-0.5 min-w-0">
                    <p className="font-medium text-[#F5F3EF]">Email</p>
                    <p className="text-xs text-[#9B9590] break-all">{publicEmail}</p>
                  </div>
                </a>
              ) : (
                <div className="flex items-start gap-3 text-[#9B9590]">
                  <Mail className="w-4 h-4 mt-0.5 text-[#9B9590]/70 shrink-0" />
                  <div className="space-y-0.5">
                    <p className="font-medium text-[#F5F3EF]">Email</p>
                    <p className="text-xs text-[#9B9590]">
                      Public contact email can be configured from Admin → Profile.
                    </p>
                  </div>
                </div>
              )}

              {githubHref ? (
                <a
                  href={githubHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-3 text-[#D7D2CC] hover:text-[#F5F3EF] transition-colors"
                >
                  <Github className="w-4 h-4 mt-0.5 text-[#FF4D2D] shrink-0" />
                  <div className="space-y-0.5">
                    <p className="font-medium text-[#F5F3EF]">GitHub</p>
                    <p className="text-xs text-[#9B9590]">View public repositories</p>
                  </div>
                </a>
              ) : (
                <div className="flex items-start gap-3 text-[#9B9590]">
                  <Github className="w-4 h-4 mt-0.5 text-[#9B9590]/70 shrink-0" />
                  <div className="space-y-0.5">
                    <p className="font-medium text-[#F5F3EF]">GitHub</p>
                    <p className="text-xs text-[#9B9590]">Link not yet published</p>
                  </div>
                </div>
              )}

              {linkedinHref ? (
                <a
                  href={linkedinHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-3 text-[#D7D2CC] hover:text-[#F5F3EF] transition-colors"
                >
                  <Linkedin className="w-4 h-4 mt-0.5 text-[#FF4D2D] shrink-0" />
                  <div className="space-y-0.5">
                    <p className="font-medium text-[#F5F3EF]">LinkedIn</p>
                    <p className="text-xs text-[#9B9590]">Connect professionally</p>
                  </div>
                </a>
              ) : (
                <div className="flex items-start gap-3 text-[#9B9590]">
                  <Linkedin className="w-4 h-4 mt-0.5 text-[#9B9590]/70 shrink-0" />
                  <div className="space-y-0.5">
                    <p className="font-medium text-[#F5F3EF]">LinkedIn</p>
                    <p className="text-xs text-[#9B9590]">Link not yet published</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </aside>

        <section className="lg:col-span-8 portfolio-surface rounded-3xl p-6 sm:p-10">
          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-2">
                <label htmlFor="contact-name" className="block text-sm font-medium text-[#F5F3EF]">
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
                  className="w-full px-4 py-2.5 text-sm rounded-xl bg-[#080707] border border-white/10 text-[#F5F3EF] placeholder:text-[#9B9590]/60 focus:border-[#FF4D2D] focus:outline-none transition-colors"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="contact-email" className="block text-sm font-medium text-[#F5F3EF]">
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
                  className="w-full px-4 py-2.5 text-sm rounded-xl bg-[#080707] border border-white/10 text-[#F5F3EF] placeholder:text-[#9B9590]/60 focus:border-[#FF4D2D] focus:outline-none transition-colors"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="contact-subject" className="block text-sm font-medium text-[#F5F3EF]">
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
                className="w-full px-4 py-2.5 text-sm rounded-xl bg-[#080707] border border-white/10 text-[#F5F3EF] placeholder:text-[#9B9590]/60 focus:border-[#FF4D2D] focus:outline-none transition-colors"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="contact-message" className="block text-sm font-medium text-[#F5F3EF]">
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
                className="w-full px-4 py-2.5 text-sm rounded-xl bg-[#080707] border border-white/10 text-[#F5F3EF] placeholder:text-[#9B9590]/60 focus:border-[#FF4D2D] focus:outline-none transition-colors resize-y"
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
                className="flex items-center gap-2.5 text-sm text-emerald-300 bg-emerald-500/10 border border-emerald-500/20 rounded-xl px-4 py-3"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Message received and saved privately for Harshul to review.</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-sm font-semibold text-[#050505] bg-[#FF4D2D] hover:bg-[#FF6447] transition-colors cursor-pointer disabled:opacity-60"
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
