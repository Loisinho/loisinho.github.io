import { describe, expect, it } from 'vitest';

import { experiences } from '@/data/experience';
import { profile } from '@/data/profile';
import { projects } from '@/data/projects';
import { skills } from '@/data/skills';
import { LocalContentProvider, contentService } from '@/services';

describe('LocalContentProvider', () => {
  const provider = new LocalContentProvider();

  it('returns the local profile', async () => {
    await expect(provider.getProfile()).resolves.toBe(profile);
  });

  it('returns all local skill and experience collections', async () => {
    await expect(provider.getSkills()).resolves.toBe(skills);
    await expect(provider.getExperiences()).resolves.toBe(experiences);
  });

  it('returns all local projects', async () => {
    await expect(provider.getProjects()).resolves.toBe(projects);
  });

  it('finds a project by slug and returns undefined for unknown slugs', async () => {
    await expect(provider.getProjectBySlug('obsidian')).resolves.toBe(projects[1]);
    await expect(provider.getProjectBySlug('unknown-project')).resolves.toBeUndefined();
  });

  it('exports a shared content service', () => {
    expect(contentService).toBeInstanceOf(LocalContentProvider);
  });
});
