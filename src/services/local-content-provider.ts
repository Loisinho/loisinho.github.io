import { experiences } from '@/data/experience';
import { profile } from '@/data/profile';
import { projects } from '@/data/projects';
import { skills } from '@/data/skills';
import type { Experience, Profile, Project, Skill } from '@/types/portfolio';

import type { ContentService } from './content';

export class LocalContentProvider implements ContentService {
  async getProfile(): Promise<Profile> {
    return profile;
  }

  async getSkills(): Promise<readonly Skill[]> {
    return skills;
  }

  async getExperiences(): Promise<readonly Experience[]> {
    return experiences;
  }

  async getProjects(): Promise<readonly Project[]> {
    return projects;
  }

  async getProjectBySlug(slug: string): Promise<Project | undefined> {
    return projects.find((project) => project.slug === slug);
  }
}

export const contentService: ContentService = new LocalContentProvider();
