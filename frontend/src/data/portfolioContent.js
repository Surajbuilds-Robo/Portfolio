/**
 * Editable public portfolio content.
 * Replace placeholder strings with your verified personal details.
 */
export const PORTFOLIO_CONTENT = {
  hero: {
    statusText: 'Available for engineering collaborations',
    headlinePrefix: 'Engineering',
    headlineAccent: 'software & autonomous',
    headlineSuffix: 'systems.',
    intro:
      'Suraj — Software engineer focused on full-stack web architecture, robotics, and autonomous systems. Replace this introduction with your own verified summary.',
    // Set portraitImageSrc to an imported asset or public path (e.g. '/portrait.jpg'), or leave null to show the placeholder frame
    portraitImageSrc: null,
    portraitAlt: 'Portrait of Suraj',
    portraitCode: 'SUR.01',
    portraitCaption: 'PORTFOLIO EDITION',
  },
  about: {
    summary:
      'Focused on building reliable backend services, responsive web interfaces, and software for robotics and autonomous systems. Replace this section with your verified background and engineering philosophy.',
    focusAreas: [
      {
        title: 'Software Engineering',
        description:
          'Designing modular REST APIs, data models, and maintainable full-stack applications.',
      },
      {
        title: 'Robotics & Autonomous Systems',
        description:
          'Exploring perception, control pipelines, simulation workflows, and embedded software integration.',
      },
      {
        title: 'Developer Tooling & Linux',
        description:
          'Building reproducible environments, CLI workflows, and clean system automation.',
      },
    ],
  },
  skills: [
    {
      group: 'Programming Languages',
      note: 'Editable placeholder — confirm your primary languages.',
      items: ['JavaScript', 'Python', 'C++', 'SQL'],
    },
    {
      group: 'Frontend Development',
      note: 'Editable placeholder — confirm your frontend stack.',
      items: ['React', 'Vite', 'HTML5', 'CSS3'],
    },
    {
      group: 'Backend Development',
      note: 'Editable placeholder — confirm your backend & database stack.',
      items: ['Node.js', 'Express.js', 'MongoDB', 'Mongoose', 'REST APIs'],
    },
    {
      group: 'Robotics and Autonomous Systems',
      note: 'Editable placeholder — add your confirmed robotics frameworks & tools.',
      items: ['ROS / ROS 2 (Placeholder)', 'Simulation & Control (Placeholder)'],
    },
    {
      group: 'Linux and Development Tools',
      note: 'Editable placeholder — confirm your daily tooling.',
      items: ['Linux', 'Git', 'Bash', 'Docker (Placeholder)'],
    },
  ],
  journey: [
    {
      period: 'Phase 01 (Editable)',
      title: 'Foundations in Software & Systems',
      description:
        'Editable milestone placeholder — add your verified academic or early engineering milestone.',
    },
    {
      period: 'Phase 02 (Editable)',
      title: 'Full-Stack & Robotics Exploration',
      description:
        'Editable milestone placeholder — add your verified projects, research, or focus areas.',
    },
    {
      period: 'Current (Editable)',
      title: 'Building Suraj.dev & Engineering Systems',
      description:
        'Editable milestone placeholder — describe what you are currently building and exploring.',
    },
  ],
  contact: {
    intro:
      'Have an engineering problem, collaboration idea, or question? Send a message directly using the form or reach out through the channels below.',
    emailPlaceholder: 'hello@suraj.dev (placeholder)',
    socials: [
      { label: 'GitHub', href: 'https://github.com/your-username', placeholder: true },
      { label: 'LinkedIn', href: 'https://linkedin.com/in/your-username', placeholder: true },
    ],
  },
};
