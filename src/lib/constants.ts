import type {
  AchievementCategory,
  ExperienceType,
  ProjectCategory,
  ProjectStatus,
  PublicProfileInput,
  SkillCategory,
} from '@/src/types/portfolio';

export const PROJECT_CATEGORIES: ProjectCategory[] = [
  'Artificial Intelligence',
  'Machine Learning',
  'Data Science',
  'Web Development',
  'Full Stack Development',
  'Automation',
  'Experiments',
  'Other',
];

export const PROJECT_STATUSES: ProjectStatus[] = [
  'Planning',
  'In Progress',
  'Completed',
  'Research',
  'Archived',
];

export const SKILL_CATEGORIES: SkillCategory[] = [
  'Programming',
  'AI & Machine Learning',
  'Data Science',
  'Frontend Development',
  'Backend Development',
  'Databases',
  'Developer Tools',
];

export const EXPERIENCE_TYPES: ExperienceType[] = [
  'Education',
  'Experience',
  'Projects',
  'Research',
  'Learning Milestone',
];

export const ACHIEVEMENT_CATEGORIES: AchievementCategory[] = [
  'Certifications',
  'Hackathons',
  'Achievements',
  'Learning Milestones',
  'Projects',
];

export const HERO_VISUAL_URL = '/src/assets/images/hero_neural_monolith_1797686658138.jpg';

export const PROJECT_IMAGE_URLS: Record<string, string> = {
  'rise-llm': '/src/assets/images/project_rise_llm_1797686650750.jpg',
  'jarvis-ai': '/src/assets/images/project_jarvis_ai_1797686653348.jpg',
  'taskflow': '/src/assets/images/project_taskflow_1797686650108.jpg',
  'campusos': '/src/assets/images/project_campus_os_1797686656878.jpg',
  'smart-attendance-parent-alert': '/src/assets/images/project_attendance_alert_1797686650163.jpg',
};

/**
 * Authorized bootstrap admin email matching Firestore Security Rules.
 * Administrators can also be added strictly by Firebase UID in /admins/{uid}.
 */
export const AUTHORIZED_ADMIN_EMAIL = 'iam.harshuljain@gmail.com';

/**
 * Default inbox that receives contact form notifications via FormSubmit.
 * Overridden automatically if a valid public contact email is set in Admin → Profile.
 */
export const CONTACT_NOTIFICATION_EMAIL = 'iam.harshuljain@gmail.com';

export const DEFAULT_PUBLIC_PROFILE: PublicProfileInput = {
  fullName: 'Harshul Jain',
  headline: 'Building Intelligence. Creating Impact.',
  shortIntro:
    'AI & Data Science student passionate about building intelligent systems, AI-powered applications and meaningful digital products.',
  aboutIntro:
    'I am Harshul Jain, an AI & Data Science student focused on understanding how modern intelligent systems are designed, trained, and turned into practical software products. I enjoy moving between foundational learning and hands-on engineering across language models, automation workflows, and full-stack web applications.',
  educationSummary:
    'Pursuing studies in Artificial Intelligence & Data Science. Detailed academic milestones can be added and updated anytime through the portfolio admin dashboard.',
  aiInterests:
    'Large language models, applied natural language processing, personal AI assistants, data-driven decision systems, and practical automation.',
  technicalJourney:
    'My work centers on learning by building. Every project in this portfolio represents an active exploration—from language model experiments to productivity software and student-focused platforms.',
  currentFocus:
    'Deepening foundations in machine learning, LLM architectures, full-stack TypeScript development, and reliable cloud-backed applications.',
  careerInterests:
    'AI engineering, machine learning research applications, data science, and full-stack product engineering roles.',
  location: '',
  contactEmail: '',
  githubUrl: '',
  linkedinUrl: '',
  resumeUrl: '',
  googleFormUrl: '',
  googleFormId: '',
  googleFormPrefillUrl: '',
};

export const COLLECTION_LIMITS = {
  projects: 100,
  skills: 150,
  experience: 80,
  achievements: 80,
  contactMessages: 50,
} as const;
