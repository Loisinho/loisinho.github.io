import { createI18n } from 'vue-i18n';

import type { LocaleCode, SkillCategory } from '@/types/portfolio';
import enMessages from './locales/en.json';
import esMessages from './locales/es.json';

export type SupportedLocale = LocaleCode;

export type PlaceholderPage = 'experience' | 'skills' | 'projects' | 'projectDetail' | 'contact';

export interface PageMessages {
  title: string;
}

export interface MessageSchema {
  navigation: {
    home: string;
    experience: string;
    skills: string;
    projects: string;
    contact: string;
    label: string;
    skipToContent: string;
    switchToEnglish: string;
    switchToSpanish: string;
    switchToLight: string;
    switchToDark: string;
  };
  footer: {
    copyright: string;
    backToTop: string;
  };
  home: {
    featuredProjects: string;
  };
  playground: {
    title: string;
    description: string;
    sceneLabel: string;
    webglError: string;
  };
  content: {
    loading: string;
    loadError: string;
    empty: string;
    current: string;
    liveProject: string;
    repository: string;
    email: string;
  };
  skillCategories: Record<SkillCategory, string>;
  placeholder: Record<PlaceholderPage, PageMessages>;
  notFound: {
    title: string;
    description: string;
    home: string;
  };
}

export const messages = {
  es: esMessages,
  en: enMessages
} satisfies Record<SupportedLocale, MessageSchema>;

const i18n = createI18n<MessageSchema, SupportedLocale, false>({
  legacy: false,
  locale: 'es',
  fallbackLocale: 'en',
  messages
});

export default i18n;
