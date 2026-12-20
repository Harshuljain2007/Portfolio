import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Eye, EyeOff, Pencil, Plus, Star, Trash2, X } from 'lucide-react';
import { AdminLayout } from '@/src/components/admin/AdminLayout';
import { ConfirmModal } from '@/src/components/common/ConfirmModal';
import { EmptyState } from '@/src/components/common/EmptyState';
import { LoadingState } from '@/src/components/common/LoadingState';
import { PROJECT_CATEGORIES, PROJECT_STATUSES } from '@/src/lib/constants';
import {
  createProject,
  deleteProject,
  getAllProjectsAdmin,
  getFirestoreErrorMessage,
  patchProjectFlags,
  updateProject,
} from '@/src/lib/firestore';
import {
  isValidOptionalUrl,
  parseCommaList,
  parseLineList,
  sanitizeSlug,
  sanitizeSlugInput,
} from '@/src/lib/validation';
import type { Project, ProjectCategory, ProjectInput, ProjectStatus } from '@/src/types/portfolio';

interface ProjectFormState {
  title: string;
  slug: string;
  shortDescription: string;
  fullDescription: string;
  problemStatement: string;
  solution: string;
  objectivesText: string;
  featuresText: string;
  architecture: string;
  challenges: string;
  futureImprovements: string;
  technologiesText: string;
  thumbnail: string;
  galleryText: string;
  githubUrl: string;
  liveDemoUrl: string;
  category: ProjectCategory;
  status: ProjectStatus;
  featured: boolean;
  published: boolean;
  displayOrder: string;
}

const EMPTY_FORM: ProjectFormState = {
  title: '',
  slug: '',
  shortDescription: '',
  fullDescription: '',
  problemStatement: '',
  solution: '',
  objectivesText: '',
  featuresText: '',
  architecture: '',
  challenges: '',
  futureImprovements: '',
  technologiesText: '',
  thumbnail: '',
  galleryText: '',
  githubUrl: '',
  liveDemoUrl: '',
  category: 'Artificial Intelligence',
  status: 'Planning',
  featured: false,
  published: false,
  displayOrder: '0',
};

function projectToForm(project: Project): ProjectFormState {
  return {
    title: project.title,
    slug: project.slug,
    shortDescription: project.shortDescription,
    fullDescription: project.fullDescription,
    problemStatement: project.problemStatement,
    solution: project.solution,
    objectivesText: project.objectives.join('\n'),
    featuresText: project.features.join('\n'),
    architecture: project.architecture,
    challenges: project.challenges,
    futureImprovements: project.futureImprovements,
    technologiesText: project.technologies.join(', '),
    thumbnail: project.thumbnail,
    galleryText: project.gallery.join('\n'),
    githubUrl: project.githubUrl,
    liveDemoUrl: project.liveDemoUrl,
    category: project.category,
    status: project.status,
    featured: project.featured,
    published: project.published,
    displayOrder: String(project.displayOrder),
  };
}

export function ProjectManager() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProjectFormState>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadProjects = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getAllProjectsAdmin();
      setProjects(data);
    } catch (err) {
      setError(getFirestoreErrorMessage(err, 'Unable to load projects from Firestore.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProjects();
  }, [loadProjects]);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, displayOrder: String(projects.length + 1) });
    setFormError(null);
    setEditorOpen(true);
  };

  const openEdit = (project: Project) => {
    setEditingId(project.id);
    setForm(projectToForm(project));
    setFormError(null);
    setEditorOpen(true);
  };

  const handleTogglePublished = async (project: Project) => {
    setError(null);
    setNotice(null);
    try {
      await patchProjectFlags(project.id, { published: !project.published });
      setProjects((prev) =>
        prev.map((item) =>
          item.id === project.id ? { ...item, published: !project.published } : item
        )
      );
      setNotice(
        !project.published
          ? `"${project.title}" is now published publicly.`
          : `"${project.title}" moved back to draft.`
      );
    } catch (err) {
      setError(getFirestoreErrorMessage(err, 'Could not update publish status.'));
    }
  };

  const handleToggleFeatured = async (project: Project) => {
    setError(null);
    setNotice(null);
    try {
      await patchProjectFlags(project.id, { featured: !project.featured });
      setProjects((prev) =>
        prev.map((item) =>
          item.id === project.id ? { ...item, featured: !project.featured } : item
        )
      );
      setNotice(
        !project.featured
          ? `"${project.title}" marked as featured.`
          : `"${project.title}" removed from featured.`
      );
    } catch (err) {
      setError(getFirestoreErrorMessage(err, 'Could not update featured flag.'));
    }
  };

  const handleSave = async (event: FormEvent) => {
    event.preventDefault();
    setFormError(null);

    if (!form.title.trim()) {
      setFormError('Project title is required.');
      return;
    }
    if (!form.shortDescription.trim()) {
      setFormError('Short description is required.');
      return;
    }
    const slug = sanitizeSlug(form.slug || form.title);
    if (!slug) {
      setFormError('Slug must contain letters or numbers.');
      return;
    }
    if (!isValidOptionalUrl(form.thumbnail)) {
      setFormError('Thumbnail must be a valid http(s) URL or local /src/assets/ path.');
      return;
    }
    if (!isValidOptionalUrl(form.githubUrl)) {
      setFormError('GitHub URL must be a valid http(s) URL.');
      return;
    }
    if (!isValidOptionalUrl(form.liveDemoUrl)) {
      setFormError('Live demo URL must be a valid http(s) URL.');
      return;
    }

    const gallery = parseLineList(form.galleryText, 10, 500);
    if (gallery.some((url) => !isValidOptionalUrl(url))) {
      setFormError('All gallery URLs must be valid http(s) URLs or local /src/assets/ paths.');
      return;
    }

    const payload: ProjectInput = {
      title: form.title.trim(),
      slug,
      shortDescription: form.shortDescription.trim(),
      fullDescription: form.fullDescription.trim(),
      problemStatement: form.problemStatement.trim(),
      solution: form.solution.trim(),
      objectives: parseLineList(form.objectivesText, 12, 240),
      features: parseLineList(form.featuresText, 16, 240),
      architecture: form.architecture.trim(),
      challenges: form.challenges.trim(),
      futureImprovements: form.futureImprovements.trim(),
      technologies: parseCommaList(form.technologiesText, 20, 60),
      thumbnail: form.thumbnail.trim(),
      gallery,
      githubUrl: form.githubUrl.trim(),
      liveDemoUrl: form.liveDemoUrl.trim(),
      category: form.category,
      status: form.status,
      featured: form.featured,
      published: form.published,
      displayOrder: Number.parseInt(form.displayOrder, 10) || 0,
    };

    setSaving(true);
    try {
      if (editingId) {
        await updateProject(editingId, payload);
        setNotice(
          payload.published
            ? `Updated "${payload.title}" (published publicly).`
            : `Saved "${payload.title}" as Draft — click Publish to show it on the public site.`
        );
      } else {
        await createProject(payload);
        setNotice(
          payload.published
            ? `Created "${payload.title}" (published publicly).`
            : `Created "${payload.title}" as Draft — click Publish to show it on the public site.`
        );
      }
      setEditorOpen(false);
      await loadProjects();
    } catch (err) {
      setFormError(
        getFirestoreErrorMessage(err, 'Failed to save project. Verify field lengths and permissions.')
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteProject(deleteTarget.id);
      setProjects((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      setNotice(`Deleted "${deleteTarget.title}".`);
      setDeleteTarget(null);
    } catch (err) {
      setError(getFirestoreErrorMessage(err, 'Failed to delete project.'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AdminLayout
      title="Projects"
      subtitle="Create, edit, publish, and feature portfolio projects. Unpublished drafts stay hidden from the public."
      action={
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-[#FF4D2D] text-[#050505] font-semibold hover:bg-[#FF6447] transition-colors cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>New Project</span>
        </button>
      }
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

      {loading ? (
        <LoadingState label="Loading projects..." />
      ) : projects.length === 0 ? (
        <EmptyState
          title="No projects in Firestore yet"
          description="Create a new project or use Initialize 6 Draft Projects from the Dashboard."
          action={
            <button
              type="button"
              onClick={openCreate}
              className="px-4 py-2 text-sm font-medium rounded-lg bg-[#FF4D2D] text-[#050505] font-semibold hover:bg-[#FF6447] cursor-pointer"
            >
              Add First Project
            </button>
          }
        />
      ) : (
        <div className="portfolio-surface rounded-2xl overflow-hidden divide-y divide-white/[0.08]">
          {projects.map((project) => (
            <div
              key={project.id}
              className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#9B9590]">
                  <span>{project.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{project.status}</span>
                  <span aria-hidden="true">·</span>
                  <span className={project.published ? 'text-emerald-300' : 'text-amber-300'}>
                    {project.published ? 'Published' : 'Draft'}
                  </span>
                  {project.featured && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#F2B49A]">Featured</span>
                    </>
                  )}
                </div>
                <h2 className="font-display text-lg font-semibold text-white truncate">
                  {project.title}
                </h2>
                <p className="text-sm text-[#9B9590] line-clamp-1">{project.shortDescription}</p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => void handleToggleFeatured(project)}
                  title={project.featured ? 'Unfeature project' : 'Mark as featured'}
                  aria-label={project.featured ? 'Unfeature project' : 'Mark as featured'}
                  className={`p-2 rounded-lg border transition-colors cursor-pointer ${
                    project.featured
                      ? 'border-[#FF4D2D]/50 bg-[#FF4D2D]/20 text-[#F5F3EF]'
                      : 'border-white/10 text-[#9B9590] hover:text-white'
                  }`}
                >
                  <Star className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => void handleTogglePublished(project)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                    project.published
                      ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-200 hover:bg-emerald-500/20'
                      : 'border-white/10 text-[#D7D2CC] hover:border-[#FF4D2D]/50'
                  }`}
                >
                  {project.published ? (
                    <>
                      <EyeOff className="w-3.5 h-3.5" />
                      <span>Unpublish</span>
                    </>
                  ) : (
                    <>
                      <Eye className="w-3.5 h-3.5" />
                      <span>Publish</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => openEdit(project)}
                  aria-label={`Edit ${project.title}`}
                  className="p-2 rounded-lg border border-white/10 text-[#9B9590] hover:text-white hover:border-white/25 transition-colors cursor-pointer"
                >
                  <Pencil className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setDeleteTarget(project)}
                  aria-label={`Delete ${project.title}`}
                  className="p-2 rounded-lg border border-white/10 text-[#9B9590] hover:text-rose-400 hover:border-rose-500/40 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Editor Modal */}
      {editorOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-start justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-3xl my-8 portfolio-surface rounded-2xl overflow-hidden shadow-2xl">
            <div className="px-6 py-4 border-b border-white/[0.08] flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold text-white">
                {editingId ? 'Edit Project' : 'New Project'}
              </h2>
              <button
                type="button"
                aria-label="Close editor"
                onClick={() => setEditorOpen(false)}
                className="p-2 text-[#9B9590] hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Title *">
                  <input
                    required
                    maxLength={120}
                    value={form.title}
                    onChange={(e) => {
                      const nextTitle = e.target.value;
                      setForm((prev) => ({
                        ...prev,
                        title: nextTitle,
                        slug: editingId ? prev.slug : sanitizeSlug(nextTitle),
                      }));
                    }}
                    className={inputClass}
                  />
                </Field>
                <Field label="Slug *">
                  <input
                    required
                    maxLength={120}
                    value={form.slug}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, slug: sanitizeSlugInput(e.target.value) }))
                    }
                    onBlur={(e) =>
                      setForm((prev) => ({ ...prev, slug: sanitizeSlug(e.target.value) }))
                    }
                    className={`${inputClass} font-mono`}
                  />
                </Field>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Field label="Category">
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        category: e.target.value as ProjectCategory,
                      }))
                    }
                    className={inputClass}
                  >
                    {PROJECT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat} className="bg-[#0A0909]">
                        {cat}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field label="Development Status">
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        status: e.target.value as ProjectStatus,
                      }))
                    }
                    className={inputClass}
                  >
                    {PROJECT_STATUSES.map((st) => (
                      <option key={st} value={st} className="bg-[#0A0909]">
                        {st}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field label="Display Order">
                  <input
                    type="number"
                    value={form.displayOrder}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, displayOrder: e.target.value }))
                    }
                    className={`${inputClass} tabular-nums`}
                  />
                </Field>
              </div>

              <Field label="Short Description *">
                <input
                  required
                  maxLength={320}
                  value={form.shortDescription}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, shortDescription: e.target.value }))
                  }
                  className={inputClass}
                />
              </Field>

              <Field label="Full Description">
                <textarea
                  rows={4}
                  maxLength={6000}
                  value={form.fullDescription}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, fullDescription: e.target.value }))
                  }
                  className={inputClass}
                />
              </Field>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Problem Statement">
                  <textarea
                    rows={3}
                    maxLength={3000}
                    value={form.problemStatement}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, problemStatement: e.target.value }))
                    }
                    className={inputClass}
                  />
                </Field>
                <Field label="Solution">
                  <textarea
                    rows={3}
                    maxLength={3000}
                    value={form.solution}
                    onChange={(e) => setForm((prev) => ({ ...prev, solution: e.target.value }))}
                    className={inputClass}
                  />
                </Field>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Objectives (one per line)">
                  <textarea
                    rows={3}
                    value={form.objectivesText}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, objectivesText: e.target.value }))
                    }
                    className={inputClass}
                  />
                </Field>
                <Field label="Features (one per line)">
                  <textarea
                    rows={3}
                    value={form.featuresText}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, featuresText: e.target.value }))
                    }
                    className={inputClass}
                  />
                </Field>
              </div>

              <Field label="Architecture">
                <textarea
                  rows={3}
                  maxLength={3000}
                  value={form.architecture}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, architecture: e.target.value }))
                  }
                  className={inputClass}
                />
              </Field>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Challenges">
                  <textarea
                    rows={3}
                    maxLength={3000}
                    value={form.challenges}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, challenges: e.target.value }))
                    }
                    className={inputClass}
                  />
                </Field>
                <Field label="Future Improvements">
                  <textarea
                    rows={3}
                    maxLength={3000}
                    value={form.futureImprovements}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, futureImprovements: e.target.value }))
                    }
                    className={inputClass}
                  />
                </Field>
              </div>

              <Field label="Technologies (comma-separated)">
                <input
                  value={form.technologiesText}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, technologiesText: e.target.value }))
                  }
                  placeholder="Python, PyTorch, React, TypeScript"
                  className={inputClass}
                />
              </Field>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="GitHub URL">
                  <input
                    maxLength={500}
                    value={form.githubUrl}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, githubUrl: e.target.value }))
                    }
                    placeholder="https://github.com/..."
                    className={inputClass}
                  />
                </Field>
                <Field label="Live Demo URL">
                  <input
                    maxLength={500}
                    value={form.liveDemoUrl}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, liveDemoUrl: e.target.value }))
                    }
                    placeholder="https://..."
                    className={inputClass}
                  />
                </Field>
              </div>

              <Field label="Thumbnail URL">
                <input
                  maxLength={600}
                  value={form.thumbnail}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, thumbnail: e.target.value }))
                  }
                  placeholder="/src/assets/images/... or https://..."
                  className={inputClass}
                />
              </Field>

              <Field label="Screenshot Gallery URLs (one per line)">
                <textarea
                  rows={2}
                  value={form.galleryText}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, galleryText: e.target.value }))
                  }
                  className={inputClass}
                />
              </Field>

              <div className="flex flex-wrap items-center gap-6 pt-2">
                <label className="inline-flex items-center gap-2.5 text-sm text-white cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.published}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, published: e.target.checked }))
                    }
                    className="w-4 h-4 accent-[#FF4D2D]"
                  />
                  <span>Publish publicly</span>
                </label>

                <label className="inline-flex items-center gap-2.5 text-sm text-white cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, featured: e.target.checked }))
                    }
                    className="w-4 h-4 accent-[#FF4D2D]"
                  />
                  <span>Feature on home page</span>
                </label>
              </div>

              {formError && (
                <p role="alert" className="text-sm text-rose-400">
                  {formError}
                </p>
              )}

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/[0.08]">
                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  className="px-4 py-2 text-sm font-medium rounded-lg text-[#9B9590] hover:text-white border border-white/10 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 text-sm font-medium rounded-lg bg-[#FF4D2D] text-[#050505] font-semibold hover:bg-[#FF6447] transition-colors cursor-pointer disabled:opacity-60"
                >
                  {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete project?"
        description={`This permanently deletes "${deleteTarget?.title || ''}" from Firestore.`}
        confirmLabel="Delete Project"
        busy={deleting}
        onConfirm={() => void handleDeleteConfirm()}
        onCancel={() => setDeleteTarget(null)}
      />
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
