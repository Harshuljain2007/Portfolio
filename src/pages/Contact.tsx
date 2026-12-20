import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, FileSpreadsheet, Github, Linkedin, Mail, Send, X } from 'lucide-react';
import { usePortfolio } from '@/src/contexts/PortfolioContext';
import { sendContactEmailNotification } from '@/src/lib/contactEmail';
import { getFirestoreErrorMessage, submitContactMessage } from '@/src/lib/firestore';
import {
  isValidGoogleFormUrl,
  parseGoogleFormPrefillUrl,
  submitToGoogleForm,
} from '@/src/lib/googleForms';
import { isValidEmail, safeExternalHref } from '@/src/lib/validation';

export function Contact() {
  const { profile } = usePortfolio();
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successModalOpen, setSuccessModalOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState(
    'Thanks for reaching out. Your message has been received and Harshul will get back to you soon.'
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!successModalOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSuccessModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [successModalOpen]);

  const showSuccessPopup = (
    copy = 'Thanks for reaching out. Your message has been received and Harshul will get back to you soon.'
  ) => {
    setSuccessMessage(copy);
    setSuccessModalOpen(true);
  };

  const githubHref = safeExternalHref(profile.githubUrl);
  const linkedinHref = safeExternalHref(profile.linkedinUrl);
  const publicEmail = isValidEmail(profile.contactEmail) ? profile.contactEmail.trim() : '';
  const googleFormMapping = parseGoogleFormPrefillUrl(profile.googleFormPrefillUrl);
  const googleFormHref = isValidGoogleFormUrl(profile.googleFormUrl)
    ? profile.googleFormUrl.trim()
    : (googleFormMapping?.viewUrl ?? '');

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setSuccessModalOpen(false);

    if (honeypot.trim().length > 0) {
      showSuccessPopup();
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
      if (googleFormMapping) {
        const [dbResult, formResult] = await Promise.allSettled([
          submitContactMessage(payload),
          submitToGoogleForm(googleFormMapping, payload),
        ]);

        const dbSaved = dbResult.status === 'fulfilled';
        const formSent = formResult.status === 'fulfilled';

        if (!dbSaved && !formSent) {
          const formErr =
            formResult.status === 'rejected' && formResult.reason instanceof Error
              ? formResult.reason.message
              : 'Could not reach Google Forms.';
          const dbErr =
            dbResult.status === 'rejected'
              ? getFirestoreErrorMessage(
                  dbResult.reason,
                  'Could not save your message right now.'
                )
              : '';
          setError(dbErr ? `${formErr} ${dbErr}` : formErr);
          return;
        }

        setSenderName('');
        setSenderEmail('');
        setSubject('');
        setMessage('');
        setHoneypot('');

        if (formSent || dbSaved) {
          showSuccessPopup();
          if (!formSent && formResult.status === 'rejected' && formResult.reason instanceof Error) {
            setError(`Delivery note: ${formResult.reason.message}`);
          }
        }
        return;
      }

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

      if (emailOutcome.delivered) {
        showSuccessPopup();
      } else if (emailOutcome.needsActivation) {
        showSuccessPopup(
          'Your message has been received. Inbox forwarding is awaiting one-time activation.'
        );
      } else {
        showSuccessPopup();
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
          <div className="space-y-1">
            <h2 className="font-display text-lg font-semibold text-[#F5F3EF]">
              Quick Message
            </h2>
            <p className="text-xs text-[#9B9590]">
              {googleFormMapping
                ? 'Responses are delivered straight through Google Forms.'
                : 'Send a direct message straight to Harshul.'}
            </p>
          </div>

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

      <AnimatePresence>
        {successModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setSuccessModalOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="message-sent-title"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 8 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              onClick={(event) => event.stopPropagation()}
              className="relative w-full max-w-sm portfolio-surface rounded-3xl p-7 text-center space-y-5 shadow-2xl border border-white/10"
            >
              <button
                type="button"
                onClick={() => setSuccessModalOpen(false)}
                aria-label="Close confirmation popup"
                className="absolute top-4 right-4 p-1.5 rounded-full text-[#9B9590] hover:text-[#F5F3EF] hover:bg-white/[0.06] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="mx-auto w-14 h-14 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
                <CheckCircle2 className="w-7 h-7 text-emerald-400" />
              </div>

              <div className="space-y-2">
                <h2
                  id="message-sent-title"
                  className="font-display text-2xl font-bold tracking-tight text-[#F5F3EF]"
                >
                  Message <span className="font-editorial text-[#F2B49A] font-normal">Sent.</span>
                </h2>
                <p className="text-sm text-[#9B9590] leading-relaxed">
                  {successMessage}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSuccessModalOpen(false)}
                className="w-full inline-flex items-center justify-center px-6 py-2.5 rounded-full text-sm font-semibold text-[#050505] bg-[#FF4D2D] hover:bg-[#FF6447] transition-colors cursor-pointer"
              >
                Done
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
