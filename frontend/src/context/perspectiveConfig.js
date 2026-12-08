export const PERSPECTIVE_STORAGE_KEY = 'suraj_visitor_perspective';

export const VALID_PERSPECTIVES = ['recruiter', 'developer', 'student', 'explorer', 'general'];
export const SELECTABLE_PERSPECTIVES = ['recruiter', 'developer', 'student', 'explorer'];

export const PERSPECTIVE_OPTIONS = [
  {
    id: 'recruiter',
    title: 'Recruiter',
    shortLabel: 'Recruiter',
    description:
      'Explore my technical skills, selected projects, education and professional direction.',
    iconName: 'briefcase-business',
  },
  {
    id: 'developer',
    title: 'Developer',
    shortLabel: 'Developer',
    description:
      'Explore the code, architecture, tools, experiments and technical decisions behind my projects.',
    iconName: 'code-2',
  },
  {
    id: 'student',
    title: 'Student',
    shortLabel: 'Student',
    description:
      'Explore my learning journey, educational resources, progress and development.',
    iconName: 'graduation-cap',
  },
  {
    id: 'explorer',
    title: 'Explorer',
    shortLabel: 'Explorer',
    description:
      'Discover my background, interests, projects and what I am building.',
    iconName: 'compass',
  },
];

export const GENERAL_PERSPECTIVE_META = {
  id: 'general',
  title: 'General',
  shortLabel: 'General',
  description: 'Default portfolio overview with no specific perspective preference.',
};

export const normalizePerspective = (value) => {
  if (typeof value !== 'string') return 'general';
  const cleaned = value.trim().toLowerCase();
  return VALID_PERSPECTIVES.includes(cleaned) ? cleaned : 'general';
};

export const getPerspectiveMeta = (id) =>
  PERSPECTIVE_OPTIONS.find((item) => item.id === id) || GENERAL_PERSPECTIVE_META;
