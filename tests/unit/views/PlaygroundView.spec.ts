import { mount } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vitest';

import i18n from '@/i18n';
import PlaygroundView from '@/views/PlaygroundView.vue';

describe('PlaygroundView', () => {
  afterEach(() => {
    i18n.global.locale.value = 'es';
  });

  it.each([
    ['es', 'Zona de pruebas', 'Entorno de desarrollo para la evolución 3D con Three.js.'],
    ['en', 'Playground', 'Development environment for 3D evolution with Three.js.']
  ] as const)('renders the localized playground content in %s', (locale, title, description) => {
    i18n.global.locale.value = locale;
    const wrapper = mount(PlaygroundView, {
      global: {
        plugins: [i18n],
        stubs: { PlaygroundScene: true }
      }
    });

    expect(wrapper.get('h1').text()).toBe(title);
    expect(wrapper.get('p').text()).toBe(description);
    expect(wrapper.get('section > div').find('playground-scene-stub').exists()).toBe(true);

    wrapper.unmount();
  });
});
