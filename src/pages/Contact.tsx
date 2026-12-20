import { useState, type FormEvent } from 'react';
import { CheckCircle2, ExternalLink, FileSpreadsheet, Github, Linkedin, Mail, Send } from 'lucide-react';
import { usePortfolio } from '@/src/contexts/PortfolioContext';
import { sendContactEmailNotification } from '@/src/lib/contactEmail';
import { getFirestoreErrorMessage, submitContactMessage } from '@/src/lib/firestore';
import { isValidGoogleFormUrl, toGoogleFormEmbedUrl } from '@/src/lib/googleForms';
import { isValidEmail, safeExternalHref } from '@/src/lib/validation';

export function Contact() {
  const { profile } = usePortfolio();
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedNotice, setSubmittedNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const githubHref = safeExternalHref(profile.githubUrl);
  const linkedinHref = safeExternalHref(profile.linkedinUrl);
  const publicEmail = isValidEmail(profile.contactEmail) ? profile.contactEmail.trim() : '';
  const googleFormHref = isValidGoogleFormUrl(profile.googleFormUrl)
    ? profile.googleFormUrl.trim()
    : '';
  const googleFormEmbedUrl = googleFormHref ? toGoogleFormEmbedUrl(googleFormHref) : null;
  const [mode, setMode] = useState<'google-form' | 'direct'>('google-form');
  const activeMode = googleFormHref ? mode : 'direct';

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setSubmittedNotice(null);

    if (honeypot.trim().length > 0) {
      setSubmittedNotice('Message received. Thank you for reaching out.');
      return;
    }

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

    const payload = {
      senderName: senderName.trim(),
      senderEmail: senderEmail.trim(),
      subject: subject.trim(),
      message: message.trim(),
    };

    setSubmitting(true);
    try {
      const [dbResult, emailResult] = await Promise.allSettled([
        submitContactMessage(payload),
        sendContactEmailNotification(payload, profile.contactEmail),
      ]);

      const dbSaved = dbResult.status === 'fulfilled';
      const emailOutcome =
        emailResult.status === 'fulfilled'
          ? emailResult.value
          : {
              delivered: false,
              needsActivation: false,
              errorMessage:
                emailResult.reason instanceof Error
                  ? emailResult.reason.message
                  : 'Email forwarding request failed.',
            };

      if (!dbSaved && !emailOutcome.delivered && !emailOutcome.needsActivation) {
        const dbMessage =
          dbResult.status === 'rejected'
            ? getFirestoreErrorMessage(
                dbResult.reason,
                'Could not submit your message right now. Please try again later.'
              )
            : 'Could not submit your message right now. Please try again later.';
        setError(
          emailOutcome.errorMessage
            ? `${dbMessage} Email error: ${emailOutcome.errorMessage}`
            : dbMessage
        );
        return;
      }

      if (emailOutcome.needsActivation && !dbSaved) {
        setError(
          'Email forwarding is waiting for one-time inbox confirmation. Check your Gmail (including Spam) for FormSubmit activation and try again.'
        );
        return;
      }

      setSenderName('');
      setSenderEmail('');
      setSubject('');
      setMessage('');
      setHoneypot('');

      if (emailOutcome.delivered && dbSaved) {
        setSubmittedNotice(
          "Message sent! It has been delivered to Harshul's inbox and saved privately."
        );
      } else if (emailOutcome.delivered) {
        setSubmittedNotice("Message sent directly to Harshul's email inbox.");
      } else if (emailOutcome.needsActivation) {
        setSubmittedNotice(
          'Message saved privately. Check Gmail (including Spam/Promotions) to click FormSubmit’s one-time Activate link so emails start arriving.'
        );
      } else {
        setSubmittedNotice(
          'Message saved privately in the Admin Dashboard.'
        );
        if (emailOutcome.errorMessage) {
          setError(`Email forwarding note: ${emailOutcome.errorMessage}`);
        }
      }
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
              {googleFormHref && (
                <a
                  href={googleFormHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-3 text-[#D7D2CC] hover:text-[#F5F3EF] transition-colors"
                >
                  <FileSpreadsheet className="w-4 h-4 mt-0.5 text-[#FF4D2D] shrink-0" />
                  <div className="space-y-0.5">
                    <p className="font-medium text-[#F5F3EF]">Google Form</p>
                    <p className="text-xs text-[#9B9590]">Open form in a new tab</p>
                  </div>
                </a>
              )}
            </div>
          </div>
        </aside>

        <section className="lg:col-span-8 portfolio-surface rounded-3xl p-6 sm:p-10 space-y-6">
          {googleFormHref && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
              <div role="tablist" aria-label="Contact options" className="flex items-center gap-2">
                <button
                  role="tab"
                  type="button"
                  aria-selected={activeMode === 'google-form'}
                  onClick={() => setMode('google-form')}
                  className={`px-4 py-1.5 text-xs font-medium rounded-full transition-colors cursor-pointer ${
                    activeMode === 'google-form'
                      ? 'bg-[#FF4D2D] text-[#050505] font-semibold'
                      : 'border border-white/10 text-[#9B9590] hover:text-[#F5F3EF]'
                  }`}
                >
                  Google Form
                </button>
                <button
                  role="tab"
                  type="button"
                  aria-selected={activeMode === 'direct'}
                  onClick={() => setMode('direct')}
                  className={`px-4 py-1.5 text-xs font-medium rounded-full transition-colors cursor-pointer ${
                    activeMode === 'direct'
                      ? 'bg-[#FF4D2D] text-[#050505] font-semibold'
                      : 'border border-white/10 text-[#9B9590] hover:text-[#F5F3EF]'
                  }`}
                >
                  Quick Message
                </button>
              </div>
              <a
                href={googleFormHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs text-[#F2B49A] hover:text-[#FF4D2D] transition-colors whitespace-nowrap"
              >
                <span>Open in new tab</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          )}

          {activeMode === 'google-form' && googleFormHref ? (
            googleFormEmbedUrl ? (
              <div className="rounded-2xl overflow-hidden border border-white/10 bg-[#F5F3EF]">
                <iframe
                  src={googleFormEmbedUrl}
                  title="Google Contact Form"
                  className="w-full h-[680px] border-0 block"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  sandbox="allow-scripts allow-forms allow-same-origin allow-popups"
                />
              </div>
            ) : (
              <div className="rounded-2xl border border-white/10 bg-[#080707] p-8 text-center space-y-4">
                <FileSpreadsheet className="w-8 h-8 text-[#F2B49A] mx-auto" />
                <div className="space-y-1">
                  <p className="text-base font-medium text-[#F5F3EF]">
                    Submit via Google Forms
                  </p>
                  <p className="text-sm text-[#9B9590] max-w-md mx-auto">
                    This short link opens directly in Google Forms so your response is delivered right to Harshul.
                  </p>
                </div>
                <a
                  href={googleFormHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold text-[#050505] bg-[#FF4D2D] hover:bg-[#FF6447] transition-colors"
                >
                  <span>Open Google Form</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            )
          ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            {/* Hidden spam trap field */}
            <input
              type="text"
              name="_honey"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
              className="hidden"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-2">
                <label htmlFor="contact-name" className="block text-sm font-medium text-[#F5F3EF]">
                  Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  autoComplete="name"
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
                  autoComplete="email"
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

            {submittedNotice && (
              <div
                role="status"
                className="flex items-center gap-2.5 text-sm text-emerald-300 bg-emerald-500/10 border border-emerald-500/20 rounded-xl px-4 py-3"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{submittedNotice}</span>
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
          )}
        </section>
      </div>
    </div>
  );
}
