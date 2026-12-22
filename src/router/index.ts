import { createRouter, createWebHistory } from 'vue-router';

import i18n from '../i18n';
import HomeView from '../views/HomeView.vue';
import NotFoundView from '../views/NotFoundView.vue';
import PlaceholderView from '../views/PlaceholderView.vue';

function getPreferredLocale(): 'es' | 'en' {
  if (typeof navigator === 'undefined') {
    return 'en';
  }

  const preferredLanguage = navigator.languages?.[0] || navigator.language;

  return preferredLanguage?.split('-')[0]?.toLowerCase() === 'es' ? 'es' : 'en';
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      redirect: () => `/${getPreferredLocale()}`
    },
    {
      path: '/:locale(es|en)',
      children: [
        {
          path: '',
          name: 'home',
          component: HomeView
        },
        {
          path: 'experience',
          name: 'experience',
          component: PlaceholderView,
          props: { page: 'experience' }
        },
        {
          path: 'skills',
          name: 'skills',
          component: PlaceholderView,
          props: { page: 'skills' }
        },
        {
          path: 'projects',
          children: [
            {
              path: '',
              name: 'projects',
              component: PlaceholderView,
              props: { page: 'projects' }
            },
            {
              path: ':slug',
              name: 'project-detail',
              component: PlaceholderView,
              props: (route) => ({
                page: 'projectDetail',
                slug: typeof route.params.slug === 'string' ? route.params.slug : undefined
              })
            }
          ]
        },
        {
          path: 'contact',
          name: 'contact',
          component: PlaceholderView,
          props: { page: 'contact' }
        },
        {
          path: 'playground',
          name: 'playground',
          component: () => import('../views/PlaygroundView.vue')
        },
        {
          path: ':pathMatch(.*)*',
          name: 'localized-not-found',
          component: NotFoundView
        }
      ]
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: NotFoundView
    }
  ]
});

router.beforeEach((to) => {
  const locale = to.params.locale;

  if (locale === 'es' || locale === 'en') {
    i18n.global.locale.value = locale;

    if (typeof document !== 'undefined') {
      document.documentElement.lang = locale;
    }
  }
});

export default router;
