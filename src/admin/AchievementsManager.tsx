import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { AdminLayout } from '@/src/components/admin/AdminLayout';
import { ConfirmModal } from '@/src/components/common/ConfirmModal';
import { EmptyState } from '@/src/components/common/EmptyState';
import { LoadingState } from '@/src/components/common/LoadingState';
import { ACHIEVEMENT_CATEGORIES } from '@/src/lib/constants';
import {
  createAchievement,
  deleteAchievement,
  getAchievements,
  getFirestoreErrorMessage,
  updateAchievement,
} from '@/src/lib/firestore';
import { isValidOptionalUrl } from '@/src/lib/validation';
import type { Achievement, AchievementCategory } from '@/src/types/portfolio';

export function AchievementsManager() {
  const [items, setItems] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [issuer, setIssuer] = useState('');
  const [category, setCategory] = useState<AchievementCategory>('Certifications');
  const [date, setDate] = useState('');
  const [description, setDescription] = useState('');
  const [credentialUrl, setCredentialUrl] = useState('');
  const [displayOrder, setDisplayOrder] = useState('0');
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Achievement | null>(null);
  const [deleting, setDeleting] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const loadItems = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setItems(await getAchievements());
    } catch (err) {
      setError(getFirestoreErrorMessage(err, 'Unable to load achievements.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadItems();
  }, [loadItems]);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setIssuer('');
    setCategory('Certifications');
    setDate('');
    setDescription('');
    setCredentialUrl('');
    setDisplayOrder(String(items.length + 1));
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setNotice(null);

    if (!title.trim() || !date.trim()) {
      setError('Title and date are required.');
      return;
    }
    if (!isValidOptionalUrl(credentialUrl)) {
      setError('Credential URL must be a valid http(s) URL.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        issuer: issuer.trim(),
        category,
        date: date.trim(),
        description: description.trim(),
        credentialUrl: credentialUrl.trim(),
        displayOrder: Number.parseInt(displayOrder, 10) || 0,
      };
      if (editingId) {
        await updateAchievement(editingId, payload);
        setNotice(`Updated "${payload.title}".`);
      } else {
        await createAchievement(payload);
        setNotice(`Added "${payload.title}".`);
      }
      resetForm();
      await loadItems();
    } catch (err) {
      setError(getFirestoreErrorMessage(err, 'Failed to save achievement.'));
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (item: Achievement) => {
    setEditingId(item.id);
    setTitle(item.title);
    setIssuer(item.issuer);
    setCategory(item.category);
    setDate(item.date);
    setDescription(item.description);
    setCredentialUrl(item.credentialUrl);
    setDisplayOrder(String(item.displayOrder));
    setError(null);
    setNotice(null);
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteAchievement(deleteTarget.id);
      setItems((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      if (editingId === deleteTarget.id) {
        resetForm();
      }
      setNotice(`Removed "${deleteTarget.title}".`);
      setDeleteTarget(null);
    } catch (err) {
      setError(getFirestoreErrorMessage(err, 'Failed to delete achievement.'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AdminLayout
      title="Achievements"
      subtitle="Manage certifications, hackathons, awards, and verified credential links."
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
          {editingId ? 'Edit Achievement' : 'Add Achievement'}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            required
            maxLength={140}
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={fieldClass}
          />
          <input
            maxLength={140}
            placeholder="Issuer / Event (optional)"
            value={issuer}
            onChange={(e) => setIssuer(e.target.value)}
            className={fieldClass}
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as AchievementCategory)}
            className={fieldClass}
          >
            {ACHIEVEMENT_CATEGORIES.map((c) => (
              <option key={c} value={c} className="bg-[#0A0909]">
                {c}
              </option>
            ))}
          </select>
          <input
            required
            maxLength={40}
            placeholder="Date (e.g. Mar 2026)"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className={fieldClass}
          />
          <input
            type="number"
            placeholder="Order"
            value={displayOrder}
            onChange={(e) => setDisplayOrder(e.target.value)}
            className={`${fieldClass} tabular-nums`}
          />
        </div>
        <input
          maxLength={500}
          placeholder="Credential / Certificate URL (optional)"
          value={credentialUrl}
          onChange={(e) => setCredentialUrl(e.target.value)}
          className={fieldClass}
        />
        <textarea
          rows={3}
          maxLength={2000}
          placeholder="Description (optional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className={fieldClass}
        />
        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg bg-[#FF4D2D] text-[#050505] font-semibold hover:bg-[#FF6447] cursor-pointer disabled:opacity-60"
          >
            <Plus className="w-4 h-4" />
            <span>{saving ? 'Saving...' : editingId ? 'Save Changes' : 'Add Achievement'}</span>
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
        <LoadingState label="Loading achievements..." />
      ) : items.length === 0 ? (
        <EmptyState
          title="No achievements added yet"
          description="Record verified certificates, hackathons, or milestones above."
        />
      ) : (
        <div className="portfolio-surface rounded-2xl divide-y divide-white/[0.08] overflow-hidden">
          {items.map((item) => (
            <div key={item.id} className="p-5 flex items-start justify-between gap-4">
              <div className="space-y-1 min-w-0">
                <p className="text-xs text-[#9B9590]">
                  {item.category} · {item.date}
                </p>
                <h3 className="text-base font-semibold text-white">{item.title}</h3>
                {item.issuer && <p className="text-sm text-[#9B9590]">{item.issuer}</p>}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleEdit(item)}
                  aria-label={`Edit ${item.title}`}
                  className="p-2 rounded-lg border border-white/10 text-[#9B9590] hover:text-white cursor-pointer"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(item)}
                  aria-label={`Delete ${item.title}`}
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
        title="Delete achievement?"
        description={`Remove "${deleteTarget?.title || ''}" from your public Journey timeline?`}
        confirmLabel="Delete Achievement"
        busy={deleting}
        onConfirm={() => void handleDeleteConfirm()}
        onCancel={() => setDeleteTarget(null)}
      />
    </AdminLayout>
  );
}

const fieldClass =
  'w-full px-3.5 py-2 text-sm rounded-lg bg-[#080707] border border-white/10 text-white placeholder:text-[#9B9590]/60 focus:border-[#FF4D2D] focus:outline-none';
