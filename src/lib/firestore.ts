import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type DocumentData,
} from 'firebase/firestore';
import { COLLECTION_LIMITS, DEFAULT_PUBLIC_PROFILE } from '@/src/lib/constants';
import { auth, db } from '@/src/lib/firebase';
import { INITIAL_DRAFT_PROJECTS, INITIAL_SKILL_SUGGESTIONS } from '@/src/lib/seedData';
import { clampString, sanitizeSlug } from '@/src/lib/validation';
import {
  OperationType,
  type Achievement,
  type AchievementInput,
  type ContactMessage,
  type ContactMessageInput,
  type ExperienceEntry,
  type ExperienceInput,
  type FirestoreErrorInfo,
  type Project,
  type ProjectInput,
  type PublicProfile,
  type PublicProfileInput,
  type Skill,
  type SkillInput,
} from '@/src/types/portfolio';

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export function getFirestoreErrorMessage(error: unknown, fallback: string): string {
  const raw = error instanceof Error ? error.message : String(error ?? '');
  let detail = raw;
  let path = '';
  let operation = '';
  let email = '';
  let emailVerified: boolean | null | undefined;

  try {
    const parsed = JSON.parse(raw) as Partial<FirestoreErrorInfo>;
    if (parsed && typeof parsed.error === 'string') {
      detail = parsed.error;
      path = parsed.path ?? '';
      operation = parsed.operationType ?? '';
      email = parsed.authInfo?.email ?? '';
      emailVerified = parsed.authInfo?.emailVerified;
    }
  } catch {
    // Plain error message
  }

  const lower = detail.toLowerCase();
  const context = [operation, path].filter(Boolean).join(' ');

  if (lower.includes('insufficient permissions') || lower.includes('permission-denied')) {
    const accountNote = email
      ? ` Signed in as ${email}${emailVerified === false ? ' (email not verified)' : ''}.`
      : '';
    return `Permission denied${context ? ` (${context})` : ''}.${accountNote} Ensure you are signed in with the authorized Google account and Firestore rules are deployed.`;
  }

  if (lower.includes('quota exceeded')) {
    return 'Firestore daily free-tier quota exceeded. Quota resets at midnight Pacific Time.';
  }

  if (lower.includes('client is offline') || lower.includes('network')) {
    return 'Could not reach Firestore (client appears offline). Check your internet connection and Firebase configuration.';
  }

  if (lower.includes('no document to update') || lower.includes('not-found')) {
    return `This record no longer exists${context ? ` (${context})` : ''}. Refresh the page and try again.`;
  }

  return detail && detail !== '[object Object]'
    ? `${fallback} (${detail})`
    : fallback;
}

function getRequireUid(): string {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('Authentication required to modify portfolio content.');
  }
  return uid;
}

function mapProject(id: string, data: DocumentData): Project {
  return {
    id,
    title: String(data.title ?? ''),
    slug: String(data.slug ?? id),
    shortDescription: String(data.shortDescription ?? ''),
    fullDescription: String(data.fullDescription ?? ''),
    problemStatement: String(data.problemStatement ?? ''),
    solution: String(data.solution ?? ''),
    objectives: Array.isArray(data.objectives) ? data.objectives.map(String) : [],
    features: Array.isArray(data.features) ? data.features.map(String) : [],
    architecture: String(data.architecture ?? ''),
    challenges: String(data.challenges ?? ''),
    futureImprovements: String(data.futureImprovements ?? ''),
    technologies: Array.isArray(data.technologies) ? data.technologies.map(String) : [],
    thumbnail: String(data.thumbnail ?? ''),
    gallery: Array.isArray(data.gallery) ? data.gallery.map(String) : [],
    githubUrl: String(data.githubUrl ?? ''),
    liveDemoUrl: String(data.liveDemoUrl ?? ''),
    category: data.category ?? 'Other',
    status: data.status ?? 'Planning',
    featured: Boolean(data.featured),
    published: Boolean(data.published),
    displayOrder: typeof data.displayOrder === 'number' ? data.displayOrder : 0,
    createdAt: data.createdAt ?? null,
    updatedAt: data.updatedAt ?? null,
    updatedBy: String(data.updatedBy ?? ''),
  };
}

function sanitizeProjectPayload(input: ProjectInput, uid: string) {
  const slug = sanitizeSlug(input.slug || input.title) || 'project';
  return {
    title: clampString(input.title, 120),
    slug,
    shortDescription: clampString(input.shortDescription, 320),
    fullDescription: clampString(input.fullDescription, 6000),
    problemStatement: clampString(input.problemStatement, 3000),
    solution: clampString(input.solution, 3000),
    objectives: input.objectives.slice(0, 12).map((item) => clampString(item, 240)).filter(Boolean),
    features: input.features.slice(0, 16).map((item) => clampString(item, 240)).filter(Boolean),
    architecture: clampString(input.architecture, 3000),
    challenges: clampString(input.challenges, 3000),
    futureImprovements: clampString(input.futureImprovements, 3000),
    technologies: input.technologies.slice(0, 20).map((item) => clampString(item, 60)).filter(Boolean),
    thumbnail: clampString(input.thumbnail, 600),
    gallery: input.gallery.slice(0, 10).map((item) => clampString(item, 500)).filter(Boolean),
    githubUrl: clampString(input.githubUrl, 500),
    liveDemoUrl: clampString(input.liveDemoUrl, 500),
    category: input.category,
    status: input.status,
    featured: Boolean(input.featured),
    published: Boolean(input.published),
    displayOrder: Number.isFinite(input.displayOrder) ? Math.round(input.displayOrder) : 0,
    updatedBy: uid,
  };
}

// ---------- Public Reads ----------

export async function getPublicProfile(): Promise<PublicProfile> {
  const path = 'profile/public';
  try {
    const snap = await getDoc(doc(db, 'profile', 'public'));
    if (!snap.exists()) {
      return {
        ...DEFAULT_PUBLIC_PROFILE,
        updatedAt: null,
        updatedBy: '',
      };
    }
    const data = snap.data();
    return {
      fullName: String(data.fullName ?? DEFAULT_PUBLIC_PROFILE.fullName),
      headline: String(data.headline ?? DEFAULT_PUBLIC_PROFILE.headline),
      shortIntro: String(data.shortIntro ?? DEFAULT_PUBLIC_PROFILE.shortIntro),
      aboutIntro: String(data.aboutIntro ?? DEFAULT_PUBLIC_PROFILE.aboutIntro),
      educationSummary: String(data.educationSummary ?? DEFAULT_PUBLIC_PROFILE.educationSummary),
      aiInterests: String(data.aiInterests ?? DEFAULT_PUBLIC_PROFILE.aiInterests),
      technicalJourney: String(data.technicalJourney ?? DEFAULT_PUBLIC_PROFILE.technicalJourney),
      currentFocus: String(data.currentFocus ?? DEFAULT_PUBLIC_PROFILE.currentFocus),
      careerInterests: String(data.careerInterests ?? DEFAULT_PUBLIC_PROFILE.careerInterests),
      location: String(data.location ?? ''),
      contactEmail: String(data.contactEmail ?? ''),
      githubUrl: String(data.githubUrl ?? ''),
      linkedinUrl: String(data.linkedinUrl ?? ''),
      resumeUrl: String(data.resumeUrl ?? ''),
      googleFormUrl: String(data.googleFormUrl ?? ''),
      googleFormId: String(data.googleFormId ?? ''),
      googleFormPrefillUrl: String(data.googleFormPrefillUrl ?? ''),
      updatedAt: data.updatedAt ?? null,
      updatedBy: String(data.updatedBy ?? ''),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function getPublishedProjects(): Promise<Project[]> {
  const path = 'projects';
  try {
    const q = query(
      collection(db, path),
      where('published', '==', true),
      limit(COLLECTION_LIMITS.projects)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapProject(d.id, d.data()))
      .sort((a, b) => a.displayOrder - b.displayOrder || a.title.localeCompare(b.title));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function getPublishedProjectBySlug(slug: string): Promise<Project | null> {
  const path = 'projects';
  try {
    const q = query(
      collection(db, path),
      where('published', '==', true),
      where('slug', '==', slug),
      limit(1)
    );
    const snap = await getDocs(q);
    if (snap.empty) return null;
    const d = snap.docs[0];
    return mapProject(d.id, d.data());
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function getSkills(): Promise<Skill[]> {
  const path = 'skills';
  try {
    const q = query(
      collection(db, path),
      orderBy('displayOrder', 'asc'),
      limit(COLLECTION_LIMITS.skills)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        name: String(data.name ?? ''),
        category: data.category ?? 'Programming',
        notes: String(data.notes ?? ''),
        displayOrder: typeof data.displayOrder === 'number' ? data.displayOrder : 0,
        createdAt: data.createdAt ?? null,
        updatedAt: data.updatedAt ?? null,
        updatedBy: String(data.updatedBy ?? ''),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function getExperienceEntries(): Promise<ExperienceEntry[]> {
  const path = 'experience';
  try {
    const q = query(
      collection(db, path),
      orderBy('displayOrder', 'asc'),
      limit(COLLECTION_LIMITS.experience)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        title: String(data.title ?? ''),
        organization: String(data.organization ?? ''),
        entryType: data.entryType ?? 'Education',
        location: String(data.location ?? ''),
        startDate: String(data.startDate ?? ''),
        endDate: String(data.endDate ?? ''),
        current: Boolean(data.current),
        description: String(data.description ?? ''),
        highlights: Array.isArray(data.highlights) ? data.highlights.map(String) : [],
        displayOrder: typeof data.displayOrder === 'number' ? data.displayOrder : 0,
        createdAt: data.createdAt ?? null,
        updatedAt: data.updatedAt ?? null,
        updatedBy: String(data.updatedBy ?? ''),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function getAchievements(): Promise<Achievement[]> {
  const path = 'achievements';
  try {
    const q = query(
      collection(db, path),
      orderBy('displayOrder', 'asc'),
      limit(COLLECTION_LIMITS.achievements)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        title: String(data.title ?? ''),
        issuer: String(data.issuer ?? ''),
        category: data.category ?? 'Achievements',
        date: String(data.date ?? ''),
        description: String(data.description ?? ''),
        credentialUrl: String(data.credentialUrl ?? ''),
        displayOrder: typeof data.displayOrder === 'number' ? data.displayOrder : 0,
        createdAt: data.createdAt ?? null,
        updatedAt: data.updatedAt ?? null,
        updatedBy: String(data.updatedBy ?? ''),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function submitContactMessage(input: ContactMessageInput): Promise<string> {
  const path = 'contactMessages';
  try {
    const docRef = await addDoc(collection(db, path), {
      senderName: clampString(input.senderName, 100),
      senderEmail: clampString(input.senderEmail, 180),
      subject: clampString(input.subject, 160),
      message: clampString(input.message, 3000),
      createdAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// ---------- Admin Reads & Mutations ----------

export async function getAllProjectsAdmin(): Promise<Project[]> {
  const path = 'projects';
  try {
    const q = query(
      collection(db, path),
      orderBy('displayOrder', 'asc'),
      limit(COLLECTION_LIMITS.projects)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapProject(d.id, d.data()));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createProject(input: ProjectInput): Promise<string> {
  const uid = getRequireUid();
  const sanitized = sanitizeProjectPayload(input, uid);
  const docId = sanitized.slug;
  const path = `projects/${docId}`;
  try {
    const targetRef = doc(db, 'projects', docId);
    const existing = await getDoc(targetRef);
    const finalId = existing.exists() ? `${docId}-${Date.now().toString(36)}` : docId;
    await setDoc(doc(db, 'projects', finalId), {
      ...sanitized,
      slug: finalId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return finalId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateProject(id: string, input: ProjectInput): Promise<void> {
  const uid = getRequireUid();
  const sanitized = sanitizeProjectPayload(input, uid);
  const path = `projects/${id}`;
  try {
    await updateDoc(doc(db, 'projects', id), {
      ...sanitized,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function patchProjectFlags(
  id: string,
  flags: Partial<Pick<Project, 'published' | 'featured'>>
): Promise<void> {
  const uid = getRequireUid();
  const path = `projects/${id}`;
  try {
    await updateDoc(doc(db, 'projects', id), {
      ...flags,
      updatedBy: uid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteProject(id: string): Promise<void> {
  getRequireUid();
  const path = `projects/${id}`;
  try {
    await deleteDoc(doc(db, 'projects', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createSkill(input: SkillInput): Promise<string> {
  const uid = getRequireUid();
  const path = 'skills';
  try {
    const ref = await addDoc(collection(db, path), {
      name: clampString(input.name, 80),
      category: input.category,
      notes: clampString(input.notes, 240),
      displayOrder: Number.isFinite(input.displayOrder) ? Math.round(input.displayOrder) : 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateSkill(id: string, input: SkillInput): Promise<void> {
  const uid = getRequireUid();
  const path = `skills/${id}`;
  try {
    await updateDoc(doc(db, 'skills', id), {
      name: clampString(input.name, 80),
      category: input.category,
      notes: clampString(input.notes, 240),
      displayOrder: Number.isFinite(input.displayOrder) ? Math.round(input.displayOrder) : 0,
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteSkill(id: string): Promise<void> {
  getRequireUid();
  const path = `skills/${id}`;
  try {
    await deleteDoc(doc(db, 'skills', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createExperience(input: ExperienceInput): Promise<string> {
  const uid = getRequireUid();
  const path = 'experience';
  try {
    const ref = await addDoc(collection(db, path), {
      title: clampString(input.title, 140),
      organization: clampString(input.organization, 140),
      entryType: input.entryType,
      location: clampString(input.location, 120),
      startDate: clampString(input.startDate, 40),
      endDate: clampString(input.endDate, 40),
      current: Boolean(input.current),
      description: clampString(input.description, 2000),
      highlights: input.highlights.slice(0, 10).map((h) => clampString(h, 240)).filter(Boolean),
      displayOrder: Number.isFinite(input.displayOrder) ? Math.round(input.displayOrder) : 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateExperience(id: string, input: ExperienceInput): Promise<void> {
  const uid = getRequireUid();
  const path = `experience/${id}`;
  try {
    await updateDoc(doc(db, 'experience', id), {
      title: clampString(input.title, 140),
      organization: clampString(input.organization, 140),
      entryType: input.entryType,
      location: clampString(input.location, 120),
      startDate: clampString(input.startDate, 40),
      endDate: clampString(input.endDate, 40),
      current: Boolean(input.current),
      description: clampString(input.description, 2000),
      highlights: input.highlights.slice(0, 10).map((h) => clampString(h, 240)).filter(Boolean),
      displayOrder: Number.isFinite(input.displayOrder) ? Math.round(input.displayOrder) : 0,
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteExperience(id: string): Promise<void> {
  getRequireUid();
  const path = `experience/${id}`;
  try {
    await deleteDoc(doc(db, 'experience', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createAchievement(input: AchievementInput): Promise<string> {
  const uid = getRequireUid();
  const path = 'achievements';
  try {
    const ref = await addDoc(collection(db, path), {
      title: clampString(input.title, 140),
      issuer: clampString(input.issuer, 140),
      category: input.category,
      date: clampString(input.date, 40),
      description: clampString(input.description, 2000),
      credentialUrl: clampString(input.credentialUrl, 500),
      displayOrder: Number.isFinite(input.displayOrder) ? Math.round(input.displayOrder) : 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateAchievement(id: string, input: AchievementInput): Promise<void> {
  const uid = getRequireUid();
  const path = `achievements/${id}`;
  try {
    await updateDoc(doc(db, 'achievements', id), {
      title: clampString(input.title, 140),
      issuer: clampString(input.issuer, 140),
      category: input.category,
      date: clampString(input.date, 40),
      description: clampString(input.description, 2000),
      credentialUrl: clampString(input.credentialUrl, 500),
      displayOrder: Number.isFinite(input.displayOrder) ? Math.round(input.displayOrder) : 0,
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteAchievement(id: string): Promise<void> {
  getRequireUid();
  const path = `achievements/${id}`;
  try {
    await deleteDoc(doc(db, 'achievements', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function savePublicProfile(input: PublicProfileInput): Promise<void> {
  const uid = getRequireUid();
  const path = 'profile/public';
  try {
    await setDoc(doc(db, 'profile', 'public'), {
      fullName: clampString(input.fullName, 100),
      headline: clampString(input.headline, 160),
      shortIntro: clampString(input.shortIntro, 500),
      aboutIntro: clampString(input.aboutIntro, 3000),
      educationSummary: clampString(input.educationSummary, 1500),
      aiInterests: clampString(input.aiInterests, 1500),
      technicalJourney: clampString(input.technicalJourney, 2500),
      currentFocus: clampString(input.currentFocus, 1500),
      careerInterests: clampString(input.careerInterests, 1500),
      location: clampString(input.location, 120),
      contactEmail: clampString(input.contactEmail, 180),
      githubUrl: clampString(input.githubUrl, 500),
      linkedinUrl: clampString(input.linkedinUrl, 500),
      resumeUrl: clampString(input.resumeUrl, 500),
      googleFormUrl: clampString(input.googleFormUrl, 500),
      googleFormId: clampString(input.googleFormId, 128),
      googleFormPrefillUrl: clampString(input.googleFormPrefillUrl, 1000),
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function getContactMessagesAdmin(): Promise<ContactMessage[]> {
  const path = 'contactMessages';
  try {
    const q = query(
      collection(db, path),
      orderBy('createdAt', 'desc'),
      limit(COLLECTION_LIMITS.contactMessages)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        senderName: String(data.senderName ?? ''),
        senderEmail: String(data.senderEmail ?? ''),
        subject: String(data.subject ?? ''),
        message: String(data.message ?? ''),
        createdAt: data.createdAt ?? null,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function deleteContactMessage(id: string): Promise<void> {
  getRequireUid();
  const path = `contactMessages/${id}`;
  try {
    await deleteDoc(doc(db, 'contactMessages', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/**
 * Explicitly invoked by the authorized admin to initialize the 6 editable draft projects
 * and default profile document once, without overwriting existing records.
 */
export async function seedInitialPortfolioDrafts(): Promise<{
  projectsAdded: number;
  profileInitialized: boolean;
}> {
  const uid = getRequireUid();
  let projectsAdded = 0;
  let profileInitialized = false;

  try {
    const batch = writeBatch(db);

    for (const draft of INITIAL_DRAFT_PROJECTS) {
      const ref = doc(db, 'projects', draft.slug);
      const snap = await getDoc(ref);
      if (!snap.exists()) {
        batch.set(ref, {
          ...draft,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          updatedBy: uid,
        });
        projectsAdded += 1;
      }
    }

    const profileRef = doc(db, 'profile', 'public');
    const profileSnap = await getDoc(profileRef);
    if (!profileSnap.exists()) {
      batch.set(profileRef, {
        ...DEFAULT_PUBLIC_PROFILE,
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
      profileInitialized = true;
    }

    if (projectsAdded > 0 || profileInitialized) {
      await batch.commit();
    }

    return { projectsAdded, profileInitialized };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'projects');
  }
}

export async function seedInitialSkills(): Promise<number> {
  const uid = getRequireUid();
  let added = 0;
  try {
    const existingSnap = await getDocs(query(collection(db, 'skills'), limit(1)));
    if (!existingSnap.empty) return 0;

    const batch = writeBatch(db);
    INITIAL_SKILL_SUGGESTIONS.forEach((item, index) => {
      const id = `skill-${index + 1}-${sanitizeSlug(item.name).slice(0, 24)}`;
      batch.set(doc(db, 'skills', id), {
        name: item.name,
        category: item.category,
        notes: item.notes,
        displayOrder: index + 1,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
      added += 1;
    });
    await batch.commit();
    return added;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'skills');
  }
}
