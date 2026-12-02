import type { Experience, Profile, Project, Skill } from '@/types/portfolio';

export interface ContentService {
  getProfile(): Promise<Profile>;
  getSkills(): Promise<readonly Skill[]>;
  getExperiences(): Promise<readonly Experience[]>;
  getProjects(): Promise<readonly Project[]>;
  getProjectBySlug(slug: string): Promise<Project | undefined>;
}
