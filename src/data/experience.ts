import type { Experience } from '@/types/portfolio';

export const experiences: readonly Experience[] = [
  {
    id: 'plexus-lead-full-stack-developer',
    company: 'Plexus Tech',
    role: {
      es: 'Lead Full Stack Developer',
      en: 'Lead Full Stack Developer'
    },
    startDate: '2022-01',
    endDate: null,
    summary: {
      es: 'Coordinación del equipo de desarrollo durante la modernización completa de un sistema.',
      en: 'Led the development team during the complete modernization of a system.'
    },
    achievements: [
      {
        es: 'Reconstrucción del frontend con Vue 3 y TypeScript.',
        en: 'Rebuilt the frontend with Vue 3 and TypeScript.'
      },
      {
        es: 'Creación de APIs y servicios con Django.',
        en: 'Created APIs and services with Django.'
      }
    ],
    technologies: ['Vue 3', 'TypeScript', 'Django', 'Python']
  },
  {
    id: 'obsidian-lead-front-end-developer',
    company: 'Obsidian Soft',
    role: {
      es: 'Lead Front End Developer',
      en: 'Lead Front End Developer'
    },
    startDate: '2021-01',
    endDate: '2021-12',
    summary: {
      es: 'Implementación de una interfaz interactiva 3D y coordinación de un equipo de desarrollo de Ucrania.',
      en: 'Implemented an interactive 3D interface and coordinated a development team in Ukraine.'
    },
    achievements: [
      {
        es: 'Desarrollo de la interfaz con Three.js, Vue, TypeScript y SASS.',
        en: 'Built the interface with Three.js, Vue, TypeScript and SASS.'
      },
      {
        es: 'Garantía de fiabilidad mediante pruebas con Jest.',
        en: 'Ensured reliability through Jest testing.'
      }
    ],
    technologies: ['Three.js', 'Vue', 'TypeScript', 'SASS', 'Jest', 'WebGL']
  },
  {
    id: 'mmbuxan-full-stack-developer',
    company: 'MMBuxan',
    role: {
      es: 'Full Stack Developer',
      en: 'Full Stack Developer'
    },
    startDate: '2020-01',
    endDate: '2020-12',
    summary: {
      es: 'Desarrollo de plataformas web a medida para pymes y entidades.',
      en: 'Developed custom web platforms for small businesses and organizations.'
    },
    achievements: [
      {
        es: 'Implementación de soluciones con Laravel PHP y Vue.',
        en: 'Implemented solutions with Laravel PHP and Vue.'
      },
      {
        es: 'Desarrollo de un sistema confidencial de gestión de violencia de género para un colegio de psicología.',
        en: 'Built a confidential gender-based violence management system for a psychology school.'
      }
    ],
    technologies: ['Laravel', 'PHP', 'Vue', 'JavaScript']
  }
];
