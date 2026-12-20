import { useEffect, useState, type FormEvent } from 'react';
import { Save } from 'lucide-react';
import { AdminLayout } from '@/src/components/admin/AdminLayout';
import { usePortfolio } from '@/src/contexts/PortfolioContext';
import { getFirestoreErrorMessage, savePublicProfile } from '@/src/lib/firestore';
import {
  extractGoogleFormId,
  isValidOptionalGoogleFormUrl,
} from '@/src/lib/googleForms';
import { isValidOptionalEmail, isValidOptionalUrl } from '@/src/lib/validation';
import type { PublicProfileInput } from '@/src/types/portfolio';

export function ProfileManager() {
  const { profile, profileError, refreshProfile } = usePortfolio();
  const [form, setForm] = useState<PublicProfileInput>({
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
    googleFormUrl: profile.googleFormUrl,
    googleFormId: profile.googleFormId,
  });
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const updateField = <K extends keyof PublicProfileInput>(
    key: K,
    value: PublicProfileInput[K]
  ) => {
    setDirty(true);
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  useEffect(() => {
    if (dirty) return;
    setForm({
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
      googleFormUrl: profile.googleFormUrl,
      googleFormId: profile.googleFormId,
    });
  }, [profile, dirty]);

  const handleSave = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setNotice(null);

    if (!form.fullName.trim() || !form.headline.trim() || !form.shortIntro.trim()) {
      setError('Full name, headline, and short introduction are required.');
      return;
    }
    if (!isValidOptionalEmail(form.contactEmail)) {
      setError('Public contact email must be valid or left blank.');
      return;
    }
    if (!isValidOptionalUrl(form.githubUrl)) {
      setError('GitHub URL must be a valid http(s) URL.');
      return;
    }
    if (!isValidOptionalUrl(form.linkedinUrl)) {
      setError('LinkedIn URL must be a valid http(s) URL.');
      return;
    }
    if (!isValidOptionalUrl(form.resumeUrl)) {
      setError('Resume URL must be a valid http(s) URL.');
      return;
    }
    if (!isValidOptionalGoogleFormUrl(form.googleFormUrl)) {
      setError('Google Form URL must be a valid https://docs.google.com/forms/... or https://forms.gle/... link.');
      return;
    }

    setSaving(true);
    try {
      await savePublicProfile(form);
      setDirty(false);
      await refreshProfile();
      setNotice('Public profile updated successfully.');
    } catch (err) {
      setError(getFirestoreErrorMessage(err, 'Failed to save profile changes.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout
      title="Profile"
      subtitle="Control the public introduction, social links, contact email, and resume URL shown across your site."
    >
      {(error || profileError) && (
        <div role="alert" className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          {error || profileError}
        </div>
      )}
      {notice && (
        <div role="status" className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
          {notice}
        </div>
      )}

      <form onSubmit={handleSave} className="portfolio-surface rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Display Name *">
            <input
              required
              maxLength={100}
              value={form.fullName}
              onChange={(e) => updateField('fullName', e.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label="Location (optional)">
            <input
              maxLength={120}
              value={form.location}
              onChange={(e) => updateField('location', e.target.value)}
              placeholder="City, Country"
              className={inputClass}
            />
          </Field>
        </div>

        <Field label="Hero Headline *">
          <input
            required
            maxLength={160}
            value={form.headline}
            onChange={(e) => updateField('headline', e.target.value)}
            className={inputClass}
          />
        </Field>

        <Field label="Hero Short Introduction *">
          <textarea
            required
            rows={2}
            maxLength={500}
            value={form.shortIntro}
            onChange={(e) => updateField('shortIntro', e.target.value)}
            className={inputClass}
          />
        </Field>

        <Field label="About Page Introduction">
          <textarea
            rows={4}
            maxLength={3000}
            value={form.aboutIntro}
            onChange={(e) => updateField('aboutIntro', e.target.value)}
            className={inputClass}
          />
        </Field>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Education Summary">
            <textarea
              rows={3}
              maxLength={1500}
              value={form.educationSummary}
              onChange={(e) => updateField('educationSummary', e.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label="AI & Data Science Interests">
            <textarea
              rows={3}
              maxLength={1500}
              value={form.aiInterests}
              onChange={(e) => updateField('aiInterests', e.target.value)}
              className={inputClass}
            />
          </Field>
        </div>

        <Field label="Technical Journey">
          <textarea
            rows={3}
            maxLength={2500}
            value={form.technicalJourney}
            onChange={(e) => updateField('technicalJourney', e.target.value)}
            className={inputClass}
          />
        </Field>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Current Learning Focus">
            <textarea
              rows={3}
              maxLength={1500}
              value={form.currentFocus}
              onChange={(e) => updateField('currentFocus', e.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label="Career Interests">
            <textarea
              rows={3}
              maxLength={1500}
              value={form.careerInterests}
              onChange={(e) => updateField('careerInterests', e.target.value)}
              className={inputClass}
            />
          </Field>
        </div>

        <div className="pt-4 border-t border-white/[0.08] space-y-4">
          <h2 className="font-display text-lg font-semibold text-white">
            Public Contact & Social Links
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Public Contact Email (optional)">
              <input
                type="email"
                maxLength={180}
                value={form.contactEmail}
                onChange={(e) => updateField('contactEmail', e.target.value)}
                placeholder="public@domain.com"
                className={inputClass}
              />
            </Field>
            <Field label="Resume URL (optional)">
              <input
                maxLength={500}
                value={form.resumeUrl}
                onChange={(e) => updateField('resumeUrl', e.target.value)}
                placeholder="https://..."
                className={inputClass}
              />
            </Field>
            <Field label="GitHub Profile URL (optional)">
              <input
                maxLength={500}
                value={form.githubUrl}
                onChange={(e) => updateField('githubUrl', e.target.value)}
                placeholder="https://github.com/..."
                className={inputClass}
              />
            </Field>
            <Field label="LinkedIn Profile URL (optional)">
              <input
                maxLength={500}
                value={form.linkedinUrl}
                onChange={(e) => updateField('linkedinUrl', e.target.value)}
                placeholder="https://linkedin.com/in/..."
                className={inputClass}
              />
            </Field>
            <Field label="Google Form URL (optional)">
              <input
                maxLength={500}
                value={form.googleFormUrl}
                onChange={(e) => {
                  const nextUrl = e.target.value;
                  const detectedId = extractGoogleFormId(nextUrl);
                  setDirty(true);
                  setForm((prev) => ({
                    ...prev,
                    googleFormUrl: nextUrl,
                    googleFormId: detectedId || prev.googleFormId,
                  }));
                }}
                placeholder="https://docs.google.com/forms/d/.../viewform"
                className={inputClass}
              />
            </Field>
            <Field label="Google Form ID (optional, for Admin responses)">
              <input
                maxLength={128}
                value={form.googleFormId}
                onChange={(e) => updateField('googleFormId', e.target.value.trim())}
                placeholder="Auto-filled when created or pasted from /edit URL"
                className={`${inputClass} font-mono`}
              />
            </Field>
          </div>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-medium rounded-lg bg-[#FF4D2D] text-[#050505] font-semibold hover:bg-[#FF6447] transition-colors cursor-pointer disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Profile'}</span>
          </button>
        </div>
      </form>
    </AdminLayout>
  );
}

const inputClass =
  'w-full px-3.5 py-2 text-sm rounded-lg bg-[#080707] border border-white/10 text-white placeholder:text-[#9B9590]/60 focus:border-[#FF4D2D] focus:outline-none transition-colors';

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs font-medium text-[#D7D2CC]">{label}</span>
      {children}
    </label>
  );
}
