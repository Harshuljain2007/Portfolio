import { useCallback, useEffect, useState } from 'react';
import { Check, Copy, Database, FolderPlus, Mail, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AdminLayout } from '@/src/components/admin/AdminLayout';
import { GoogleFormsPanel } from '@/src/components/admin/GoogleFormsPanel';
import { ConfirmModal } from '@/src/components/common/ConfirmModal';
import { EmptyState } from '@/src/components/common/EmptyState';
import { LoadingState } from '@/src/components/common/LoadingState';
import { useAuth } from '@/src/contexts/AuthContext';
import { usePortfolio } from '@/src/contexts/PortfolioContext';
import {
  resolveNotificationEmail,
  sendContactEmailNotification,
} from '@/src/lib/contactEmail';
import {
  deleteContactMessage,
  getAllProjectsAdmin,
  getContactMessagesAdmin,
  getFirestoreErrorMessage,
  getSkills,
  seedInitialPortfolioDrafts,
  seedInitialSkills,
} from '@/src/lib/firestore';
import { formatTimestamp } from '@/src/lib/validation';
import type { ContactMessage, Project, Skill } from '@/src/types/portfolio';

export function AdminDashboard() {
  const { user } = useAuth();
  const { profile, refreshProfile } = usePortfolio();
  const notificationEmail = resolveNotificationEmail(profile.contactEmail);
  const [projects, setProjects] = useState<Project[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);
  const [seedNotice, setSeedNotice] = useState<string | null>(null);
  const [copiedUid, setCopiedUid] = useState(false);
  const [testingEmail, setTestingEmail] = useState(false);
  const [emailTestStatus, setEmailTestStatus] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);
  const [messageToDelete, setMessageToDelete] = useState<ContactMessage | null>(null);
  const [deletingMessage, setDeletingMessage] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [projRes, skillRes, msgRes] = await Promise.allSettled([
        getAllProjectsAdmin(),
        getSkills(),
        getContactMessagesAdmin(),
      ]);

      const errors: string[] = [];

      if (projRes.status === 'fulfilled') {
        setProjects(projRes.value);
      } else {
        errors.push(getFirestoreErrorMessage(projRes.reason, 'Failed to load projects.'));
      }

      if (skillRes.status === 'fulfilled') {
        setSkills(skillRes.value);
      } else {
        errors.push(getFirestoreErrorMessage(skillRes.reason, 'Failed to load skills.'));
      }

      if (msgRes.status === 'fulfilled') {
        setMessages(msgRes.value);
      } else {
        errors.push(getFirestoreErrorMessage(msgRes.reason, 'Failed to load contact messages.'));
      }

      if (errors.length > 0) {
        setError(errors[0]);
      }
    } catch (err) {
      setError(
        getFirestoreErrorMessage(
          err,
          'Unable to load dashboard metrics. Verify your Firebase rules and network.'
        )
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleSeedDrafts = async () => {
    setSeeding(true);
    setSeedNotice(null);
    setError(null);
    try {
      const result = await seedInitialPortfolioDrafts();
      await refreshProfile();
      await loadData();
      if (result.projectsAdded === 0 && !result.profileInitialized) {
        setSeedNotice('All initial draft projects and the public profile already exist.');
      } else {
        setSeedNotice(
          `Initialized ${result.projectsAdded} editable draft project(s)${
            result.profileInitialized ? ' and default public profile.' : '.'
          }`
        );
      }
    } catch (err) {
      setError(
        getFirestoreErrorMessage(
          err,
          'Failed to initialize draft projects. Please check your permissions.'
        )
      );
    } finally {
      setSeeding(false);
    }
  };

  const handleSeedSkills = async () => {
    setSeeding(true);
    setSeedNotice(null);
    setError(null);
    try {
      const added = await seedInitialSkills();
      await loadData();
      setSeedNotice(
        added > 0
          ? `Added ${added} editable starter skill entries.`
          : 'Skills collection already contains records. No duplicates were added.'
      );
    } catch (err) {
      setError(getFirestoreErrorMessage(err, 'Failed to initialize starter skills.'));
    } finally {
      setSeeding(false);
    }
  };

  const handleCopyUid = async () => {
    if (!user?.uid) return;
    try {
      await navigator.clipboard.writeText(user.uid);
      setCopiedUid(true);
      setTimeout(() => setCopiedUid(false), 2000);
    } catch {
      setCopiedUid(false);
    }
  };

  const handleTestEmail = async () => {
    setTestingEmail(true);
    setEmailTestStatus(null);
    try {
      const result = await sendContactEmailNotification(
        {
          senderName: profile.fullName || 'Portfolio Test',
          senderEmail: notificationEmail,
          subject: 'Portfolio Gmail Test',
          message:
            'This is a test message from your Portfolio Admin Dashboard to verify contact form delivery.',
        },
        profile.contactEmail
      );

      if (result.delivered) {
        setEmailTestStatus({
          ok: true,
          message: `Test email sent to ${notificationEmail}! Check your Gmail inbox (and Spam/Promotions).`,
        });
      } else if (result.needsActivation) {
        setEmailTestStatus({
          ok: false,
          message: `Activation needed: ${result.errorMessage || `Open ${notificationEmail} (check Spam/Promotions too) and click FormSubmit's Activate button.`}`,
        });
      } else {
        setEmailTestStatus({
          ok: false,
          message: result.errorMessage || 'Could not reach FormSubmit to send a test email.',
        });
      }
    } finally {
      setTestingEmail(false);
    }
  };

  const handleConfirmDeleteMessage = async () => {
    if (!messageToDelete) return;
    setDeletingMessage(true);
    try {
      await deleteContactMessage(messageToDelete.id);
      setMessages((prev) => prev.filter((m) => m.id !== messageToDelete.id));
      setMessageToDelete(null);
    } catch (err) {
      setError(getFirestoreErrorMessage(err, 'Failed to delete message.'));
    } finally {
      setDeletingMessage(false);
    }
  };

  const totalProjects = projects.length;
  const publishedProjects = projects.filter((p) => p.published).length;
  const draftProjects = totalProjects - publishedProjects;
  const featuredProjects = projects.filter((p) => p.featured).length;

  return (
    <AdminLayout
      title="Dashboard"
      subtitle="Overview of your portfolio database, editable draft records, and private inquiries."
      action={
        <Link
          to="/admin/projects"
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-[#FF5B22] text-[#000000] font-semibold hover:bg-[#FF7240] transition-colors whitespace-nowrap"
        >
          <FolderPlus className="w-4 h-4" />
          <span>Manage Projects</span>
        </Link>
      }
    >
      {error && (
        <div role="alert" className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          {error}
        </div>
      )}

      {seedNotice && (
        <div role="status" className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
          {seedNotice}
        </div>
      )}

      {loading ? (
        <LoadingState label="Loading dashboard overview..." />
      ) : (
        <div className="space-y-10">
          {/* Metrics */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <MetricCard label="Total Projects" value={totalProjects} />
            <MetricCard label="Published" value={publishedProjects} />
            <MetricCard label="Drafts" value={draftProjects} />
            <MetricCard label="Featured" value={featuredProjects} />
            <MetricCard label="Skills" value={skills.length} />
          </div>

          {/* Initial Content Actions & UID Reference */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <section className="lg:col-span-7 portfolio-surface rounded-2xl p-6 space-y-4">
              <div className="space-y-1">
                <h2 className="font-display text-lg font-semibold text-white flex items-center gap-2">
                  <Database className="w-4 h-4 text-[#E5E5E5]" />
                  <span>Workspace Setup</span>
                </h2>
                <p className="text-sm text-[#8A8A8A] leading-relaxed">
                  Seed your 6 real portfolio project titles as editable drafts (Rise-LLM, JARVIS AI,
                  TaskFlow, CampusOS, Smart Attendance &amp; Parent Alert System, and Billionaire
                  Empire) without inventing URLs or metrics. Existing records are never overwritten.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  disabled={seeding}
                  onClick={() => void handleSeedDrafts()}
                  className="px-4 py-2 text-sm font-medium rounded-lg bg-[#FF5B22] text-[#000000] font-semibold hover:bg-[#FF7240] transition-colors cursor-pointer disabled:opacity-60"
                >
                  {seeding ? 'Working...' : 'Initialize 6 Draft Projects'}
                </button>
                <button
                  type="button"
                  disabled={seeding}
                  onClick={() => void handleSeedSkills()}
                  className="px-4 py-2 text-sm font-medium rounded-lg border border-white/15 text-white hover:border-[#FF5B22]/50 transition-colors cursor-pointer disabled:opacity-60"
                >
                  Add Starter Skills
                </button>
              </div>
            </section>

            <section className="lg:col-span-5 portfolio-surface rounded-2xl p-6 space-y-3">
              <h2 className="font-display text-lg font-semibold text-white">
                Owner-Only Access
              </h2>
              <p className="text-xs text-[#8A8A8A] leading-relaxed">
                Admin access and all database writes are strictly locked to your verified Google
                account (<span className="text-[#D4D4D4]">iam.harshuljain@gmail.com</span>). No
                other account can access this panel.
              </p>
              <div className="flex items-center gap-2 bg-[#080808] border border-white/10 rounded-lg px-3 py-2">
                <code className="font-mono text-xs text-[#D4D4D4] truncate flex-1">
                  {user?.email || user?.uid || 'Unavailable'}
                </code>
                <button
                  type="button"
                  onClick={() => void handleCopyUid()}
                  aria-label="Copy Firebase UID"
                  className="p-1.5 text-[#8A8A8A] hover:text-white transition-colors cursor-pointer shrink-0"
                >
                  {copiedUid ? (
                    <Check className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>
            </section>
          </div>

          {/* Google Forms Integration */}
          <GoogleFormsPanel />

          {/* Private Contact Messages */}
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <h2 className="font-display text-xl font-semibold text-white">
                  Recent Contact Inquiries
                </h2>
                <p className="text-xs text-[#8A8A8A]">
                  New inquiries are also forwarded to{' '}
                  <span className="text-[#D4D4D4] font-mono">{notificationEmail}</span> via
                  FormSubmit (confirm the one-time activation email sent on the first submission).
                </p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  disabled={testingEmail}
                  onClick={() => void handleTestEmail()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-lg border border-white/15 text-[#FFFFFF] hover:border-[#FF5B22]/60 transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>{testingEmail ? 'Sending...' : 'Send Test Email'}</span>
                </button>
                <span className="text-xs text-[#8A8A8A] tabular-nums whitespace-nowrap">
                  {messages.length} stored
                </span>
              </div>
            </div>

            {emailTestStatus && (
              <div
                role={emailTestStatus.ok ? 'status' : 'alert'}
                className={`rounded-xl border px-4 py-3 text-xs leading-relaxed ${
                  emailTestStatus.ok
                    ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
                    : 'border-amber-500/35 bg-amber-500/10 text-amber-200'
                }`}
              >
                {emailTestStatus.message}
              </div>
            )}

            {messages.length === 0 ? (
              <EmptyState
                title="No messages yet"
                description="Submissions sent from the public Contact page appear privately here."
              />
            ) : (
              <div className="divide-y divide-white/[0.08] portfolio-surface rounded-2xl overflow-hidden">
                {messages.map((msg) => (
                  <div key={msg.id} className="p-5 space-y-2">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-0.5 min-w-0">
                        <h3 className="text-sm font-semibold text-white">{msg.subject}</h3>
                        <p className="text-xs text-[#8A8A8A]">
                          {msg.senderName} · {msg.senderEmail}
                          {formatTimestamp(msg.createdAt)
                            ? ` · ${formatTimestamp(msg.createdAt)}`
                            : ''}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setMessageToDelete(msg)}
                        aria-label={`Delete message ${msg.subject}`}
                        className="p-2 rounded-lg text-[#8A8A8A] hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-sm text-[#D4D4D4] leading-relaxed whitespace-pre-line">
                      {msg.message}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      <ConfirmModal
        open={Boolean(messageToDelete)}
        title="Delete inquiry?"
        description="This permanently removes the selected contact message from Firestore."
        confirmLabel="Delete Message"
        busy={deletingMessage}
        onConfirm={() => void handleConfirmDeleteMessage()}
        onCancel={() => setMessageToDelete(null)}
      />
    </AdminLayout>
  );
}

function MetricCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="portfolio-surface rounded-xl p-5 space-y-1.5">
      <p className="text-xs text-[#8A8A8A]">{label}</p>
      <p className="font-display text-3xl font-semibold text-white tabular-nums">{value}</p>
    </div>
  );
}
