import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { AdminLayout } from '@/src/components/admin/AdminLayout';
import { ConfirmModal } from '@/src/components/common/ConfirmModal';
import { EmptyState } from '@/src/components/common/EmptyState';
import { LoadingState } from '@/src/components/common/LoadingState';
import { SKILL_CATEGORIES } from '@/src/lib/constants';
import {
  createSkill,
  deleteSkill,
  getFirestoreErrorMessage,
  getSkills,
  updateSkill,
} from '@/src/lib/firestore';
import type { Skill, SkillCategory } from '@/src/types/portfolio';

export function SkillsManager() {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [category, setCategory] = useState<SkillCategory>('Programming');
  const [notes, setNotes] = useState('');
  const [displayOrder, setDisplayOrder] = useState('0');
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Skill | null>(null);
  const [deleting, setDeleting] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const loadSkills = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setSkills(await getSkills());
    } catch (err) {
      setError(getFirestoreErrorMessage(err, 'Unable to load skills.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSkills();
  }, [loadSkills]);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setCategory('Programming');
    setNotes('');
    setDisplayOrder(String(skills.length + 1));
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setNotice(null);
    if (!name.trim()) {
      setError('Skill name is required.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        category,
        notes: notes.trim(),
        displayOrder: Number.parseInt(displayOrder, 10) || 0,
      };
      if (editingId) {
        await updateSkill(editingId, payload);
        setNotice(`Updated "${payload.name}".`);
      } else {
        await createSkill(payload);
        setNotice(`Added "${payload.name}".`);
      }
      resetForm();
      await loadSkills();
    } catch (err) {
      setError(getFirestoreErrorMessage(err, 'Failed to save skill.'));
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (skill: Skill) => {
    setEditingId(skill.id);
    setName(skill.name);
    setCategory(skill.category);
    setNotes(skill.notes);
    setDisplayOrder(String(skill.displayOrder));
    setError(null);
    setNotice(null);
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteSkill(deleteTarget.id);
      setSkills((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      if (editingId === deleteTarget.id) {
        resetForm();
      }
      setNotice(`Removed "${deleteTarget.name}".`);
      setDeleteTarget(null);
    } catch (err) {
      setError(getFirestoreErrorMessage(err, 'Failed to delete skill.'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AdminLayout
      title="Skills"
      subtitle="Add, categorize, reorder, and remove technical skills without proficiency percentages."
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
          {editingId ? 'Edit Skill' : 'Add Skill'}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <input
            required
            maxLength={80}
            placeholder="Skill name (e.g. Python)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="sm:col-span-2 px-3.5 py-2 text-sm rounded-lg bg-[#080808] border border-white/10 text-white placeholder:text-[#8A8A8A]/60 focus:border-[#FF5B22] focus:outline-none"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as SkillCategory)}
            className="px-3.5 py-2 text-sm rounded-lg bg-[#080808] border border-white/10 text-white focus:border-[#FF5B22] focus:outline-none"
          >
            {SKILL_CATEGORIES.map((cat) => (
              <option key={cat} value={cat} className="bg-[#080808]">
                {cat}
              </option>
            ))}
          </select>
          <input
            type="number"
            placeholder="Order"
            value={displayOrder}
            onChange={(e) => setDisplayOrder(e.target.value)}
            className="px-3.5 py-2 text-sm rounded-lg bg-[#080808] border border-white/10 text-white tabular-nums focus:border-[#FF5B22] focus:outline-none"
          />
        </div>
        <input
          maxLength={240}
          placeholder="Optional concise note (e.g. Applied NLP and data workflows)"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="w-full px-3.5 py-2 text-sm rounded-lg bg-[#080808] border border-white/10 text-white placeholder:text-[#8A8A8A]/60 focus:border-[#FF5B22] focus:outline-none"
        />
        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg bg-[#FF5B22] text-[#000000] font-semibold hover:bg-[#FF7240] cursor-pointer disabled:opacity-60"
          >
            <Plus className="w-4 h-4" />
            <span>{saving ? 'Saving...' : editingId ? 'Save Changes' : 'Add Skill'}</span>
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="px-4 py-2 text-sm font-medium rounded-lg border border-white/10 text-[#8A8A8A] hover:text-white cursor-pointer"
            >
              Cancel Edit
            </button>
          )}
        </div>
      </form>

      {loading ? (
        <LoadingState label="Loading skills..." />
      ) : skills.length === 0 ? (
        <EmptyState
          title="No skills added yet"
          description="Add individual skills above or click Add Starter Skills on the Dashboard."
        />
      ) : (
        <div className="portfolio-surface rounded-2xl divide-y divide-white/[0.08] overflow-hidden">
          {skills.map((skill) => (
            <div
              key={skill.id}
              className="px-5 py-4 flex items-center justify-between gap-4"
            >
              <div className="space-y-0.5 min-w-0">
                <p className="text-sm font-medium text-white">
                  {skill.name}
                  <span className="text-[#8A8A8A] font-normal">
                    {' '}
                    · {skill.category} · Order {skill.displayOrder}
                  </span>
                </p>
                {skill.notes && (
                  <p className="text-xs text-[#8A8A8A] truncate">{skill.notes}</p>
                )}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleEdit(skill)}
                  aria-label={`Edit ${skill.name}`}
                  className="p-2 rounded-lg border border-white/10 text-[#8A8A8A] hover:text-white cursor-pointer"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(skill)}
                  aria-label={`Delete ${skill.name}`}
                  className="p-2 rounded-lg border border-white/10 text-[#8A8A8A] hover:text-rose-400 cursor-pointer"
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
        title="Delete skill?"
        description={`Remove "${deleteTarget?.name || ''}" from your public skills index?`}
        confirmLabel="Delete Skill"
        busy={deleting}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </AdminLayout>
  );
}
