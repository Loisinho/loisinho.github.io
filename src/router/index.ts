import { createRouter, createWebHistory } from 'vue-router';

import i18n from '../i18n';
import NotFoundView from '../views/NotFoundView.vue';
import HomeView from '../views/HomeView.vue';
import PlaceholderView from '../views/PlaceholderView.vue';

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      redirect: '/es'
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
          path: 'about',
          name: 'about',
          component: () => import('../views/AboutView.vue')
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
  }
});

export default router;
