import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { AdminLayout } from '@/src/components/admin/AdminLayout';
import { ConfirmModal } from '@/src/components/common/ConfirmModal';
import { EmptyState } from '@/src/components/common/EmptyState';
import { LoadingState } from '@/src/components/common/LoadingState';
import { EXPERIENCE_TYPES } from '@/src/lib/constants';
import {
  createExperience,
  deleteExperience,
  getExperienceEntries,
  getFirestoreErrorMessage,
  updateExperience,
} from '@/src/lib/firestore';
import { parseLineList } from '@/src/lib/validation';
import type { ExperienceEntry, ExperienceType } from '@/src/types/portfolio';

export function ExperienceManager() {
  const [entries, setEntries] = useState<ExperienceEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [organization, setOrganization] = useState('');
  const [entryType, setEntryType] = useState<ExperienceType>('Education');
  const [location, setLocation] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [current, setCurrent] = useState(false);
  const [description, setDescription] = useState('');
  const [highlightsText, setHighlightsText] = useState('');
  const [displayOrder, setDisplayOrder] = useState('0');
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ExperienceEntry | null>(null);
  const [deleting, setDeleting] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const loadEntries = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setEntries(await getExperienceEntries());
    } catch (err) {
      setError(getFirestoreErrorMessage(err, 'Unable to load experience and education entries.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadEntries();
  }, [loadEntries]);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setOrganization('');
    setEntryType('Education');
    setLocation('');
    setStartDate('');
    setEndDate('');
    setCurrent(false);
    setDescription('');
    setHighlightsText('');
    setDisplayOrder(String(entries.length + 1));
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setNotice(null);

    if (!title.trim() || !organization.trim() || !startDate.trim()) {
      setError('Title, organization, and start date are required.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        organization: organization.trim(),
        entryType,
        location: location.trim(),
        startDate: startDate.trim(),
        endDate: current ? '' : endDate.trim(),
        current,
        description: description.trim(),
        highlights: parseLineList(highlightsText, 10, 240),
        displayOrder: Number.parseInt(displayOrder, 10) || 0,
      };
      if (editingId) {
        await updateExperience(editingId, payload);
        setNotice(`Updated "${payload.title}".`);
      } else {
        await createExperience(payload);
        setNotice(`Added "${payload.title}".`);
      }
      resetForm();
      await loadEntries();
    } catch (err) {
      setError(getFirestoreErrorMessage(err, 'Failed to save timeline entry.'));
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (entry: ExperienceEntry) => {
    setEditingId(entry.id);
    setTitle(entry.title);
    setOrganization(entry.organization);
    setEntryType(entry.entryType);
    setLocation(entry.location);
    setStartDate(entry.startDate);
    setEndDate(entry.endDate);
    setCurrent(entry.current);
    setDescription(entry.description);
    setHighlightsText(entry.highlights.join('\n'));
    setDisplayOrder(String(entry.displayOrder));
    setError(null);
    setNotice(null);
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteExperience(deleteTarget.id);
      setEntries((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      if (editingId === deleteTarget.id) {
        resetForm();
      }
      setNotice(`Removed "${deleteTarget.title}".`);
      setDeleteTarget(null);
    } catch (err) {
      setError(getFirestoreErrorMessage(err, 'Failed to delete entry.'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AdminLayout
      title="Experience & Education"
      subtitle="Manage education, experience, research, and learning milestones on your public Journey page."
    >
      {error && (
        <div role="alert" className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          {error}
        </div>
      )}
      {notice && (
        <div role="status" className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
          {notice}
        </div>
      )}

      <form
        ref={formRef}
        onSubmit={handleSubmit}
        className="portfolio-surface rounded-2xl p-6 space-y-4 scroll-mt-20"
      >
        <h2 className="font-display text-lg font-semibold text-white">
          {editingId ? 'Edit Entry' : 'Add Entry'}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            required
            maxLength={140}
            placeholder="Title (e.g. B.Tech in AI & Data Science)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={fieldClass}
          />
          <input
            required
            maxLength={140}
            placeholder="Institution or Organization"
            value={organization}
            onChange={(e) => setOrganization(e.target.value)}
            className={fieldClass}
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <select
            value={entryType}
            onChange={(e) => setEntryType(e.target.value as ExperienceType)}
            className={fieldClass}
          >
            {EXPERIENCE_TYPES.map((t) => (
              <option key={t} value={t} className="bg-[#0A0909]">
                {t}
              </option>
            ))}
          </select>
          <input
            required
            maxLength={40}
            placeholder="Start (e.g. 2024)"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className={fieldClass}
          />
          <input
            disabled={current}
            maxLength={40}
            placeholder="End (optional)"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className={`${fieldClass} disabled:opacity-40`}
          />
          <input
            type="number"
            placeholder="Order"
            value={displayOrder}
            onChange={(e) => setDisplayOrder(e.target.value)}
            className={`${fieldClass} tabular-nums`}
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
          <input
            maxLength={120}
            placeholder="Location (optional)"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className={fieldClass}
          />
          <label className="inline-flex items-center gap-2 text-sm text-white cursor-pointer">
            <input
              type="checkbox"
              checked={current}
              onChange={(e) => setCurrent(e.target.checked)}
              className="w-4 h-4 accent-[#FF4D2D]"
            />
            <span>Currently active / ongoing</span>
          </label>
        </div>
        <textarea
          rows={3}
          maxLength={2000}
          placeholder="Concise description (optional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className={fieldClass}
        />
        <textarea
          rows={2}
          placeholder="Highlights (one per line, optional)"
          value={highlightsText}
          onChange={(e) => setHighlightsText(e.target.value)}
          className={fieldClass}
        />
        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg bg-[#FF4D2D] text-[#050505] font-semibold hover:bg-[#FF6447] cursor-pointer disabled:opacity-60"
          >
            <Plus className="w-4 h-4" />
            <span>{saving ? 'Saving...' : editingId ? 'Save Changes' : 'Add Entry'}</span>
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="px-4 py-2 text-sm font-medium rounded-lg border border-white/10 text-[#9B9590] hover:text-white cursor-pointer"
            >
              Cancel Edit
            </button>
          )}
        </div>
      </form>

      {loading ? (
        <LoadingState label="Loading entries..." />
      ) : entries.length === 0 ? (
        <EmptyState
          title="No timeline entries yet"
          description="Add your verified education or learning milestones above."
        />
      ) : (
        <div className="portfolio-surface rounded-2xl divide-y divide-white/[0.08] overflow-hidden">
          {entries.map((entry) => (
            <div key={entry.id} className="p-5 flex items-start justify-between gap-4">
              <div className="space-y-1 min-w-0">
                <p className="text-xs text-[#9B9590]">
                  {entry.entryType} · {entry.startDate}
                  {entry.current ? ' — Present' : entry.endDate ? ` — ${entry.endDate}` : ''}
                </p>
                <h3 className="text-base font-semibold text-white">{entry.title}</h3>
                <p className="text-sm text-[#9B9590]">{entry.organization}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleEdit(entry)}
                  aria-label={`Edit ${entry.title}`}
                  className="p-2 rounded-lg border border-white/10 text-[#9B9590] hover:text-white cursor-pointer"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(entry)}
                  aria-label={`Delete ${entry.title}`}
                  className="p-2 rounded-lg border border-white/10 text-[#9B9590] hover:text-rose-400 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete entry?"
        description={`Remove "${deleteTarget?.title || ''}" from the timeline?`}
        confirmLabel="Delete Entry"
        busy={deleting}
        onConfirm={() => void handleDeleteConfirm()}
        onCancel={() => setDeleteTarget(null)}
      />
    </AdminLayout>
  );
}

const fieldClass =
  'w-full px-3.5 py-2 text-sm rounded-lg bg-[#080707] border border-white/10 text-white placeholder:text-[#9B9590]/60 focus:border-[#FF4D2D] focus:outline-none';
