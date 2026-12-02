import { describe, expect, it } from 'vitest';

import { experiences } from '@/data/experience';
import { profile } from '@/data/profile';
import { projects } from '@/data/projects';
import { skills } from '@/data/skills';
import type { LocalizedText } from '@/types/portfolio';

function expectLocalizedText(text: LocalizedText) {
  expect(text.es.trim()).not.toBe('');
  expect(text.en.trim()).not.toBe('');
}

describe('bilingual portfolio data', () => {
  it('uses Diego Lois profile details', () => {
    expect(profile.id).toBe('diego-lois');
    expect(profile.name).toBe('Diego Lois Espasandín');
    expect(profile.email).toBe('diegolois96@gmail.com');
  });

  it('provides a complete mock profile', () => {
    expect(profile.name).not.toBe('');
    expectLocalizedText(profile.headline);
    expectLocalizedText(profile.summary);
  });

  it('provides typed mock skills', () => {
    expect(skills.length).toBeGreaterThan(0);
    expect(new Set(skills.map((skill) => skill.id)).size).toBe(skills.length);
  });

  it('provides bilingual experience data', () => {
    expect(experiences.length).toBeGreaterThan(0);

    for (const experience of experiences) {
      expectLocalizedText(experience.role);
      expectLocalizedText(experience.summary);
      experience.achievements.forEach(expectLocalizedText);
    }
  });

  it('provides unique, bilingual project records', () => {
    expect(projects.length).toBeGreaterThan(0);
    expect(projects.some((project) => project.featured)).toBe(true);
    expect(new Set(projects.map((project) => project.slug)).size).toBe(projects.length);

    for (const project of projects) {
      expectLocalizedText(project.name);
      expectLocalizedText(project.summary);
      expectLocalizedText(project.description);
    }
  });
});
