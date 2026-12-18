import type { Profile } from '@/types/portfolio';

export const profile: Profile = {
  id: 'diego-lois',
  name: 'Diego Lois Espasandín',
  headline: {
    es: 'Desarrollador web full-stack con perfil frontend-heavy',
    en: 'Full-stack web developer with a frontend-heavy profile'
  },
  summary: {
    es: 'Desarrollador apasionado por las arquitecturas limpias y las interfaces interactivas bien resueltas. Facilitador de equipo con criterio técnico, mentalidad ágil en Scrum y capacidad para coordinar desarrolladores con empatía y claridad.',
    en: 'Developer passionate about clean architectures and well-crafted interactive interfaces. Team facilitator with technical judgement, an agile Scrum mindset and the ability to coordinate developers with empathy and clarity.'
  },
  location: {
    es: 'Santiago de Compostela, España',
    en: 'Santiago de Compostela, Spain'
  },
  email: 'diegolois96@gmail.com',
  socialLinks: [
    {
      label: 'GitHub',
      url: 'https://github.com/Loisinho'
    }
  ]
};
