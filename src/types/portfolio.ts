import type { Timestamp } from 'firebase/firestore';

export type ProjectCategory =
  | 'Artificial Intelligence'
  | 'Machine Learning'
  | 'Data Science'
  | 'Web Development'
  | 'Full Stack Development'
  | 'Automation'
  | 'Experiments'
  | 'Other';

export type ProjectStatus =
  | 'Planning'
  | 'In Progress'
  | 'Completed'
  | 'Research'
  | 'Archived';

export type SkillCategory =
  | 'Programming'
  | 'AI & Machine Learning'
  | 'Data Science'
  | 'Frontend Development'
  | 'Backend Development'
  | 'Databases'
  | 'Developer Tools';

export type ExperienceType =
  | 'Education'
  | 'Experience'
  | 'Projects'
  | 'Research'
  | 'Learning Milestone';

export type AchievementCategory =
  | 'Certifications'
  | 'Hackathons'
  | 'Achievements'
  | 'Learning Milestones'
  | 'Projects';

export interface Project {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  fullDescription: string;
  problemStatement: string;
  solution: string;
  objectives: string[];
  features: string[];
  architecture: string;
  challenges: string;
  futureImprovements: string;
  technologies: string[];
  thumbnail: string;
  gallery: string[];
  githubUrl: string;
  liveDemoUrl: string;
  category: ProjectCategory;
  status: ProjectStatus;
  featured: boolean;
  published: boolean;
  displayOrder: number;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
  updatedBy: string;
}

export type ProjectInput = Omit<Project, 'id' | 'createdAt' | 'updatedAt' | 'updatedBy'>;

export interface Skill {
  id: string;
  name: string;
  category: SkillCategory;
  notes: string;
  displayOrder: number;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
  updatedBy: string;
}

export type SkillInput = Omit<Skill, 'id' | 'createdAt' | 'updatedAt' | 'updatedBy'>;

export interface ExperienceEntry {
  id: string;
  title: string;
  organization: string;
  entryType: ExperienceType;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  description: string;
  highlights: string[];
  displayOrder: number;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
  updatedBy: string;
}

export type ExperienceInput = Omit<ExperienceEntry, 'id' | 'createdAt' | 'updatedAt' | 'updatedBy'>;

export interface Achievement {
  id: string;
  title: string;
  issuer: string;
  category: AchievementCategory;
  date: string;
  description: string;
  credentialUrl: string;
  displayOrder: number;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
  updatedBy: string;
}

export type AchievementInput = Omit<Achievement, 'id' | 'createdAt' | 'updatedAt' | 'updatedBy'>;

export interface PublicProfile {
  fullName: string;
  headline: string;
  shortIntro: string;
  aboutIntro: string;
  educationSummary: string;
  aiInterests: string;
  technicalJourney: string;
  currentFocus: string;
  careerInterests: string;
  location: string;
  contactEmail: string;
  githubUrl: string;
  linkedinUrl: string;
  resumeUrl: string;
  googleFormUrl: string;
  googleFormId: string;
  googleFormPrefillUrl: string;
  updatedAt?: Timestamp | null;
  updatedBy: string;
}

export type PublicProfileInput = Omit<PublicProfile, 'updatedAt' | 'updatedBy'>;

export interface ContactMessage {
  id: string;
  senderName: string;
  senderEmail: string;
  subject: string;
  message: string;
  createdAt?: Timestamp | null;
}

export interface ContactMessageInput {
  senderName: string;
  senderEmail: string;
  subject: string;
  message: string;
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}
