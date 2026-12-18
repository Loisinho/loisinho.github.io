import { describe, expect, it } from 'vitest';

import type { Experience, Profile, Project, Skill } from '@/types/portfolio';

describe('portfolio domain models', () => {
  it('accepts a complete profile', () => {
    const profile: Profile = {
      id: 'profile',
      name: 'Portfolio Owner',
      headline: { es: 'Desarrollo web', en: 'Web development' },
      summary: { es: 'Resumen profesional', en: 'Professional summary' },
      location: { es: 'Remoto', en: 'Remote' },
      socialLinks: [{ label: 'GitHub', url: 'https://github.com/' }]
    };

    expect(profile.socialLinks).toHaveLength(1);
  });

  it('accepts skills with categories and levels', () => {
    const skill: Skill = {
      id: 'typescript',
      name: 'TypeScript',
      category: 'languages',
      level: 'advanced'
    };

    expect(skill.category).toBe('languages');
  });

  it('supports current and completed experience', () => {
    const completed: Experience = {
      id: 'completed',
      company: 'Example',
      role: { es: 'Desarrollador', en: 'Developer' },
      startDate: '2024-01',
      endDate: '2025-12',
      summary: { es: 'Resumen', en: 'Summary' },
      achievements: [],
      technologies: ['TypeScript']
    };
    const current: Experience = { ...completed, id: 'current', endDate: null };

    expect(completed.endDate).toBe('2025-12');
    expect(current.endDate).toBeNull();
  });

  it('supports optional project metadata', () => {
    const project: Project = {
      id: 'portfolio',
      slug: 'portfolio',
      name: { es: 'Portafolio', en: 'Portfolio' },
      summary: { es: 'Resumen', en: 'Summary' },
      description: { es: 'Descripción', en: 'Description' },
      technologies: ['Vue', 'TypeScript'],
      featured: true,
      repositoryUrl: 'https://github.com/'
    };

    expect(project.featured).toBe(true);
  });
});
