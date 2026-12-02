import type { Project } from '@/types/portfolio';

export const projects: readonly Project[] = [
  {
    id: 'plexus-nextbpm',
    slug: 'plexus-nextbpm',
    name: {
      es: 'NextBPM',
      en: 'NextBPM'
    },
    summary: {
      es: 'Plataforma de gestión de procesos electrónicos.',
      en: 'Electronic process management platform.'
    },
    description: {
      es: 'Coordiné al equipo durante la modernización de la plataforma, incluyendo la reconstrucción del frontend y la creación de APIs y servicios con Vue 3, TypeScript y Django.',
      en: 'Coordinated the team during the platform modernization, including the frontend rebuild and creation of APIs and services with Vue 3, TypeScript and Django.'
    },
    technologies: ['Vue 3', 'TypeScript', 'Django', 'Python'],
    liveUrl: 'https://www.plexus.es/productos/nextbpm/',
    featured: true,
    startDate: '2022-05'
  },
  {
    id: 'obsidian',
    slug: 'obsidian',
    name: {
      es: 'Obsidian',
      en: 'Obsidian'
    },
    summary: {
      es: 'Plataforma de monitorización y telemetría en tiempo real de herramientas corporativas y las constantes vitales de cada servicio.',
      en: 'Real-time monitoring and telemetry platform for corporate tools and the vital signs of each service.'
    },
    description: {
      es: 'Desarrollé una interfaz 3D con Three.js y Vue, respaldada por TypeScript, SASS y pruebas con Jest.',
      en: 'Developed a 3D interface with Three.js and Vue, supported by TypeScript, SASS and Jest tests.'
    },
    technologies: ['Three.js', 'WebGL', 'Vue', 'TypeScript', 'SASS', 'Jest'],
    liveUrl: 'https://www.obsidiansoft.com/',
    featured: true,
    startDate: '2021-03',
    endDate: '2022-05'
  },
  {
    id: 'mmbuxan-gender-violence-system',
    slug: 'mmbuxan-gender-violence-system',
    name: {
      es: 'Sistema confidencial de gestión',
      en: 'Confidential management system'
    },
    summary: {
      es: 'Plataforma para la gestión confidencial de casos de violencia de género.',
      en: 'Platform for the confidential management of gender-based violence cases.'
    },
    description: {
      es: 'Desarrollé la plataforma con Laravel, PHP y Vue para un colegio de psicología y entidades similares.',
      en: 'Developed the platform with Laravel, PHP and Vue for a psychology association and similar organizations.'
    },
    technologies: ['Vue', 'JavaScript', 'Laravel', 'PHP'],
    featured: true,
    startDate: '2020-09',
    endDate: '2021-03'
  }
];
