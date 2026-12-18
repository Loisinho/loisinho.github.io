export type LocaleCode = 'es' | 'en';

export type LocalizedText = Readonly<Record<LocaleCode, string>>;

export interface SocialLink {
  readonly label: string;
  readonly url: string;
}

export interface Profile {
  readonly id: string;
  readonly name: string;
  readonly headline: LocalizedText;
  readonly summary: LocalizedText;
  readonly location?: LocalizedText;
  readonly avatarUrl?: string;
  readonly email?: string;
  readonly socialLinks: readonly SocialLink[];
}

export type SkillCategory =
  'languages' | 'frontend' | 'backend' | 'tools' | 'soft-skills' | 'other';

export type SkillLevel = 'beginner' | 'intermediate' | 'advanced' | 'expert';

export interface Skill {
  readonly id: string;
  readonly name: string;
  readonly category: SkillCategory;
  readonly level?: SkillLevel;
}

export interface Experience {
  readonly id: string;
  readonly company: string;
  readonly role: LocalizedText;
  readonly location?: string;
  readonly startDate: string;
  readonly endDate: string | null;
  readonly summary: LocalizedText;
  readonly achievements: readonly LocalizedText[];
  readonly technologies: readonly string[];
}

export interface Project {
  readonly id: string;
  readonly slug: string;
  readonly name: LocalizedText;
  readonly summary: LocalizedText;
  readonly description: LocalizedText;
  readonly technologies: readonly string[];
  readonly imageUrl?: string;
  readonly liveUrl?: string;
  readonly repositoryUrl?: string;
  readonly featured: boolean;
  readonly startDate?: string;
  readonly endDate?: string | null;
}
