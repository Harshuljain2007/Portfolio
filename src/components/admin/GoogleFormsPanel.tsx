import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, ExternalLink, FileSpreadsheet, LogOut, Plus, RefreshCw, Save } from 'lucide-react';
import { ConfirmModal } from '@/src/components/common/ConfirmModal';
import { EmptyState } from '@/src/components/common/EmptyState';
import { LoadingState } from '@/src/components/common/LoadingState';
import { usePortfolio } from '@/src/contexts/PortfolioContext';
import {
  clearGoogleFormsAccessToken,
  connectGoogleForms,
  getGoogleFormsAccessToken,
} from '@/src/lib/auth';
import { getFirestoreErrorMessage, savePublicProfile } from '@/src/lib/firestore';
import {
  createPortfolioContactForm,
  extractGoogleFormId,
  fetchGoogleFormResponses,
  GoogleFormsAuthError,
  isValidGoogleFormUrl,
  parseGoogleFormPrefillUrl,
  type GoogleFormResponseEntry,
} from '@/src/lib/googleForms';

function formatResponseDate(iso: string): string {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

function GoogleIcon() {
  return (
    <svg
      viewBox="0 0 48 48"
      aria-hidden="true"
      className="w-4 h-4 shrink-0 block"
    >
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
  );
}

export function GoogleFormsPanel() {
  const { profile, refreshProfile } = usePortfolio();
  const [accessToken, setAccessToken] = useState<string | null>(() =>
    getGoogleFormsAccessToken()
  );
  const [connecting, setConnecting] = useState(false);
  const [creating, setCreating] = useState(false);
  const [confirmCreateOpen, setConfirmCreateOpen] = useState(false);
  const [loadingResponses, setLoadingResponses] = useState(false);
  const [formTitle, setFormTitle] = useState('');
  const [responses, setResponses] = useState<GoogleFormResponseEntry[]>([]);
  const [hasLoadedOnce, setHasLoadedOnce] = useState(false);
  const [prefillInput, setPrefillInput] = useState(profile.googleFormPrefillUrl);
  const [savingPrefill, setSavingPrefill] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setPrefillInput(profile.googleFormPrefillUrl);
  }, [profile.googleFormPrefillUrl]);

  const linkedFormId = profile.googleFormId.trim();
  const linkedFormUrl = isValidGoogleFormUrl(profile.googleFormUrl)
    ? profile.googleFormUrl.trim()
    : '';
  const activeMapping = parseGoogleFormPrefillUrl(profile.googleFormPrefillUrl);
  const draftMapping = parseGoogleFormPrefillUrl(prefillInput);

  const handleSavePrefill = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setNotice(null);

    const trimmed = prefillInput.trim();
    if (trimmed && !draftMapping) {
      setError(
        'Please paste a valid Google Form pre-filled link containing all 4 entry.<id> fields (Name, Email, Subject, Message).'
      );
      return;
    }

    setSavingPrefill(true);
    try {
      const detectedId = extractGoogleFormId(trimmed);
      await savePublicProfile({
        fullName: profile.fullName,
        headline: profile.headline,
        shortIntro: profile.shortIntro,
        aboutIntro: profile.aboutIntro,
        educationSummary: profile.educationSummary,
        aiInterests: profile.aiInterests,
        technicalJourney: profile.technicalJourney,
        currentFocus: profile.currentFocus,
        careerInterests: profile.careerInterests,
        location: profile.location,
        contactEmail: profile.contactEmail,
        githubUrl: profile.githubUrl,
        linkedinUrl: profile.linkedinUrl,
        resumeUrl: profile.resumeUrl,
        googleFormUrl: profile.googleFormUrl || draftMapping?.viewUrl || '',
        googleFormId: profile.googleFormId || detectedId || '',
        googleFormPrefillUrl: trimmed,
      });
      await refreshProfile();
      setNotice(
        trimmed
          ? 'Connected! Your dark Quick Message form now submits straight into Google Forms.'
          : 'Cleared the Google Form pre-filled link.'
      );
    } catch (err) {
      setError(getFirestoreErrorMessage(err, 'Failed to save Google Form pre-filled link.'));
    } finally {
      setSavingPrefill(false);
    }
  };

  const loadResponses = useCallback(
    async (token: string, formId: string) => {
      if (!formId) return;
      setLoadingResponses(true);
      setError(null);
      try {
        const result = await fetchGoogleFormResponses(token, formId);
        setFormTitle(result.title);
        setResponses(result.responses);
        setHasLoadedOnce(true);
      } catch (err) {
        if (err instanceof GoogleFormsAuthError) {
          clearGoogleFormsAccessToken();
          setAccessToken(null);
          setError(err.message);
        } else {
          setError(
            err instanceof Error ? err.message : 'Unable to fetch Google Form responses.'
          );
        }
      } finally {
        setLoadingResponses(false);
      }
    },
    []
  );

  useEffect(() => {
    if (accessToken && linkedFormId) {
      void loadResponses(accessToken, linkedFormId);
    }
  }, [accessToken, linkedFormId, loadResponses]);

  const handleConnect = async () => {
    setConnecting(true);
    setError(null);
    setNotice(null);
    try {
      const { accessToken: token } = await connectGoogleForms();
      setAccessToken(token);
      setNotice('Connected to Google Forms for this session.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to connect Google Forms.';
      if (msg.includes('popup-closed-by-user')) {
        setError('Google sign-in was cancelled before finishing.');
      } else {
        setError(msg);
      }
    } finally {
      setConnecting(false);
    }
  };

  const handleDisconnect = () => {
    clearGoogleFormsAccessToken();
    setAccessToken(null);
    setResponses([]);
    setHasLoadedOnce(false);
    setNotice('Disconnected Google Forms session.');
    setError(null);
  };

  const handleCreateConfirmed = async () => {
    if (!accessToken) {
      setConfirmCreateOpen(false);
      setError('Please connect Google Forms first.');
      return;
    }

    setCreating(true);
    setError(null);
    setNotice(null);
    try {
      const created = await createPortfolioContactForm(
        accessToken,
        profile.fullName || 'Harshul Jain'
      );

      try {
        await savePublicProfile({
          fullName: profile.fullName,
          headline: profile.headline,
          shortIntro: profile.shortIntro,
          aboutIntro: profile.aboutIntro,
          educationSummary: profile.educationSummary,
          aiInterests: profile.aiInterests,
          technicalJourney: profile.technicalJourney,
          currentFocus: profile.currentFocus,
          careerInterests: profile.careerInterests,
          location: profile.location,
          contactEmail: profile.contactEmail,
          githubUrl: profile.githubUrl,
          linkedinUrl: profile.linkedinUrl,
          resumeUrl: profile.resumeUrl,
          googleFormUrl: created.responderUri,
          googleFormId: created.formId,
          googleFormPrefillUrl: '',
        });
        await refreshProfile();
      } catch (saveErr) {
        setError(
          `Form created (${created.responderUri}), but failed to save it to your profile: ${getFirestoreErrorMessage(saveErr, 'Firestore save error')}`
        );
        setConfirmCreateOpen(false);
        return;
      }

      setFormTitle(created.title);
      setPrefillInput('');
      setConfirmCreateOpen(false);
      setNotice(
        'Created your Google Contact Form! Now paste its pre-filled link below (⋮ → Get pre-filled link → type NAME, EMAIL, SUBJECT, MESSAGE) so your sleek dark Quick Message form submits straight into it. Also enable "Get email notifications for new responses" inside Google Forms.'
      );
      await loadResponses(accessToken, created.formId);
    } catch (err) {
      setConfirmCreateOpen(false);
      if (err instanceof GoogleFormsAuthError) {
        clearGoogleFormsAccessToken();
        setAccessToken(null);
        setError(err.message);
      } else {
        setError(err instanceof Error ? err.message : 'Failed to create Google Form.');
      }
    } finally {
      setCreating(false);
    }
  };

  return (
    <section className="space-y-4">
      <div className="portfolio-surface rounded-2xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-1.5">
            <h2 className="font-display text-xl font-semibold text-white flex items-center gap-2">
              <FileSpreadsheet className="w-5 h-5 text-[#E5E5E5]" />
              <span>Google Forms Integration</span>
            </h2>
            <p className="text-xs text-[#8A8A8A] leading-relaxed max-w-2xl">
              Your public Contact page keeps the sleek dark <span className="text-[#D4D4D4]">Quick Message</span> UI
              and posts submissions directly into Google Forms. Paste a one-time pre-filled link below to map
              Name, Email, Subject, and Message, then turn on{' '}
              <span className="text-[#D4D4D4]">Get email notifications for new responses</span>{' '}
              inside Google Forms for Gmail alerts.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {linkedFormUrl && (
              <a
                href={linkedFormUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-white/15 text-[#FFFFFF] hover:border-[#FF5B22]/50 transition-colors whitespace-nowrap"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Open Form</span>
              </a>
            )}
            {accessToken && (
              <button
                type="button"
                onClick={handleDisconnect}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-white/10 text-[#8A8A8A] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Disconnect</span>
              </button>
            )}
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-200 leading-relaxed"
          >
            {error}
          </div>
        )}

        {notice && (
          <div
            role="status"
            className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200 leading-relaxed"
          >
            {notice}
          </div>
        )}

        <form
          onSubmit={(e) => void handleSavePrefill(e)}
          className="rounded-xl border border-white/[0.08] bg-[#080808] p-5 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-medium text-white flex items-center gap-2">
              {activeMapping ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              ) : (
                <FileSpreadsheet className="w-4 h-4 text-amber-300 shrink-0" />
              )}
              <span>
                {activeMapping
                  ? 'Custom Quick Message → Google Forms is connected'
                  : 'Connect custom Quick Message to Google Forms'}
              </span>
            </p>
            {linkedFormUrl && (
              <a
                href={linkedFormUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[11px] text-[#E5E5E5] hover:text-[#FF5B22] transition-colors inline-flex items-center gap-1"
              >
                <span>Open Form</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>

          <p className="text-xs text-[#8A8A8A] leading-relaxed">
            1. Open your Google Form editor → click <span className="text-[#D4D4D4]">⋮ → Get pre-filled link</span>.
            {' '}2. Fill the 4 fields with <span className="font-mono text-[#D4D4D4]">NAME</span>,{' '}
            <span className="font-mono text-[#D4D4D4]">EMAIL</span>,{' '}
            <span className="font-mono text-[#D4D4D4]">SUBJECT</span>,{' '}
            <span className="font-mono text-[#D4D4D4]">MESSAGE</span>.
            {' '}3. Click <span className="text-[#D4D4D4]">Get link</span>, copy it, and paste below.
          </p>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="url"
              maxLength={1000}
              value={prefillInput}
              onChange={(e) => setPrefillInput(e.target.value)}
              placeholder="https://docs.google.com/forms/d/e/.../viewform?usp=pp_url&entry.111=NAME&..."
              className="flex-1 min-w-0 px-3.5 py-2 text-xs font-mono rounded-lg bg-[#000000] border border-white/10 text-white placeholder:text-[#8A8A8A]/60 focus:border-[#FF5B22] focus:outline-none transition-colors"
            />
            <button
              type="submit"
              disabled={savingPrefill}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-[#FF5B22] text-[#000000] hover:bg-[#FF7240] transition-colors cursor-pointer disabled:opacity-60 shrink-0 whitespace-nowrap"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{savingPrefill ? 'Saving...' : 'Save Link'}</span>
            </button>
          </div>

          {prefillInput.trim() && (
            draftMapping ? (
              <p className="text-[11px] font-mono text-emerald-300/90 break-all">
                {draftMapping.matchedBySentinel ? 'Matched' : 'Detected by order'}: Name ({draftMapping.nameEntry}), Email ({draftMapping.emailEntry}), Subject ({draftMapping.subjectEntry}), Message ({draftMapping.messageEntry})
              </p>
            ) : (
              <p className="text-[11px] text-amber-300">
                Could not detect 4 entry.&lt;id&gt; parameters yet. Ensure all 4 fields are filled before clicking Get link.
              </p>
            )
          )}
        </form>

        {!accessToken ? (
          <div className="rounded-xl border border-white/[0.08] bg-[#080808] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-sm font-medium text-white">
                {activeMapping
                  ? 'Google Form responses synced privately'
                  : 'Connect your Google account'}
              </p>
              <p className="text-xs text-[#8A8A8A]">
                {linkedFormId
                  ? 'Sign in with Google to view live form responses or create a new form.'
                  : 'Unlocks creating a Contact Form in Google Forms and reading submitted responses.'}
              </p>
            </div>
            <button
              type="button"
              disabled={connecting}
              onClick={() => void handleConnect()}
              className="inline-flex items-center justify-center gap-2.5 px-5 py-2.5 rounded-lg bg-white text-[#1F1F1F] text-sm font-medium hover:bg-[#F1F3F4] transition-colors cursor-pointer disabled:opacity-60 shrink-0 whitespace-nowrap"
            >
              <GoogleIcon />
              <span>{connecting ? 'Connecting...' : 'Sign in with Google'}</span>
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="space-y-0.5 min-w-0">
                <p className="text-sm font-medium text-white truncate">
                  {formTitle || (linkedFormId ? `Linked Form (${linkedFormId})` : 'No Google Form linked yet')}
                </p>
                {linkedFormId && (
                  <p className="text-[11px] font-mono text-[#8A8A8A] truncate">
                    Form ID: {linkedFormId}
                  </p>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {linkedFormId && (
                  <button
                    type="button"
                    disabled={loadingResponses}
                    onClick={() => void loadResponses(accessToken, linkedFormId)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-white/15 text-[#FFFFFF] hover:border-[#FF5B22]/50 transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${loadingResponses ? 'animate-spin' : ''}`} />
                    <span>{loadingResponses ? 'Refreshing...' : 'Refresh Responses'}</span>
                  </button>
                )}
                <button
                  type="button"
                  disabled={creating}
                  onClick={() => setConfirmCreateOpen(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-[#FF5B22] text-[#000000] hover:bg-[#FF7240] transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{linkedFormId ? 'Create New Form' : 'Create Contact Form'}</span>
                </button>
              </div>
            </div>

            {!linkedFormId ? (
              <EmptyState
                title="No Google Form connected yet"
                description="Click Create Contact Form above to generate a Name/Email/Subject/Message form in your Google account, or paste an existing form URL in Admin → Profile."
              />
            ) : loadingResponses && !hasLoadedOnce ? (
              <LoadingState label="Loading Google Form responses..." />
            ) : responses.length === 0 ? (
              <EmptyState
                title="No Google Form responses yet"
                description="Submissions filled out through your public Google Form will appear here automatically."
              />
            ) : (
              <div className="divide-y divide-white/[0.08] rounded-xl border border-white/[0.08] bg-[#080808] overflow-hidden">
                {responses.map((entry) => (
                  <div key={entry.responseId} className="p-4 space-y-2">
                    {entry.createTime && (
                      <p className="text-[11px] font-mono text-[#E5E5E5]">
                        {formatResponseDate(entry.createTime)}
                      </p>
                    )}
                    <dl className="space-y-1.5 text-sm">
                      {entry.answers.map((ans, idx) => (
                        <div key={`${entry.responseId}-${idx}`} className="space-y-0.5">
                          <dt className="text-[11px] font-mono uppercase tracking-wider text-[#8A8A8A]">
                            {ans.label}
                          </dt>
                          <dd className="text-[#FFFFFF] whitespace-pre-line break-words">
                            {ans.value}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <ConfirmModal
        open={confirmCreateOpen}
        title={linkedFormId ? 'Create a new Google Contact Form?' : 'Create Google Contact Form?'}
        description={
          linkedFormId
            ? 'This creates a brand-new Google Form in your Google account (Name, Email, Subject, Message) and replaces the linked form shown on your public Contact page.'
            : 'This creates a new Google Form in your Google account with Name, Email, Subject, and Message fields and displays it on your public Contact page.'
        }
        confirmLabel={creating ? 'Creating...' : 'Create Form'}
        busy={creating}
        onConfirm={() => void handleCreateConfirmed()}
        onCancel={() => setConfirmCreateOpen(false)}
      />
    </section>
  );
}
