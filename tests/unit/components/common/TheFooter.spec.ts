import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';

import TheFooter from '@/components/common/TheFooter.vue';
import i18n from '@/i18n';

describe('TheFooter', () => {
  it('renders localized copyright text and a back-to-top link', () => {
    const wrapper = mount(TheFooter, {
      global: {
        plugins: [i18n]
      }
    });

    expect(wrapper.text()).toContain(`© ${new Date().getFullYear()} Diego Lois`);
    const backToTopLink = wrapper.get('a');

    expect(backToTopLink.get('svg').attributes('aria-hidden')).toBe('true');
    expect(backToTopLink.text()).toBe('');
    expect(backToTopLink.attributes('href')).toBe('#app-layout');
    expect(backToTopLink.classes()).toEqual(
      expect.arrayContaining([
        'w-fit',
        'rounded-full',
        'border',
        'border-(--color-border)',
        'px-2',
        'py-2',
        'text-xs',
        'font-medium',
        'tracking-wide',
        'transition-colors',
        'hover:border-(--color-accent)',
        'hover:text-(--color-accent)',
        'focus-visible:outline-2',
        'focus-visible:outline-offset-2',
        'focus-visible:outline-(--color-accent)'
      ])
    );
  });
});
