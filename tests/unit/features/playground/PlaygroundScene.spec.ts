import { WebGLRenderer } from 'three';
import { mount } from '@vue/test-utils';
import { nextTick } from 'vue';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const rendererMocks = vi.hoisted(() => ({
  setPixelRatio: vi.fn<(pixelRatio: number) => void>(),
  setSize: vi.fn<(width: number, height: number, updateStyle: boolean) => void>(),
  render: vi.fn<() => void>(),
  dispose: vi.fn<() => void>()
}));

vi.mock('three', async (importOriginal) => {
  const actual = await importOriginal<typeof import('three')>();

  return {
    ...actual,
    WebGLRenderer: vi.fn<() => typeof rendererMocks>(function MockWebGLRenderer() {
      return rendererMocks;
    })
  };
});

import i18n from '@/i18n';
import PlaygroundScene from '@/features/playground/PlaygroundScene.vue';

describe('PlaygroundScene', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal(
      'requestAnimationFrame',
      vi.fn(() => 42)
    );
    vi.stubGlobal('cancelAnimationFrame', vi.fn());
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({ matches: false }))
    );
    vi.stubGlobal('ResizeObserver', undefined);
  });

  afterEach(() => {
    i18n.global.locale.value = 'es';
    vi.unstubAllGlobals();
  });

  it('skips initialization when the mounted canvas ref is unavailable', async () => {
    vi.doMock('vue', async (importOriginal) => {
      const actual = await importOriginal<typeof import('vue')>();

      return {
        ...actual,
        onMounted: vi.fn<(callback: () => void) => void>((callback) => callback())
      };
    });

    try {
      vi.resetModules();
      const { default: PlaygroundSceneWithoutCanvas } =
        await import('@/features/playground/PlaygroundScene.vue');
      const wrapper = mount(PlaygroundSceneWithoutCanvas, {
        global: { plugins: [i18n] }
      });

      expect(WebGLRenderer).not.toHaveBeenCalled();
      expect(rendererMocks.render).not.toHaveBeenCalled();

      wrapper.unmount();
    } finally {
      vi.doUnmock('vue');
    }
  });

  it('initializes the scene and disposes its renderer and animation on unmount', () => {
    const wrapper = mount(PlaygroundScene, {
      global: { plugins: [i18n] }
    });

    expect(rendererMocks.setPixelRatio).toHaveBeenCalledWith(expect.any(Number));
    expect(rendererMocks.setSize).toHaveBeenCalledWith(
      expect.any(Number),
      expect.any(Number),
      false
    );
    expect(rendererMocks.render).toHaveBeenCalled();
    expect(window.requestAnimationFrame).toHaveBeenCalled();

    wrapper.unmount();

    expect(window.cancelAnimationFrame).toHaveBeenCalledWith(42);
    expect(rendererMocks.dispose).toHaveBeenCalledOnce();
  });

  it('observes scene size and ignores resize callbacks after unmount', () => {
    let resizeCallback: ResizeObserverCallback | undefined;
    const observe = vi.fn<(target: Element) => void>();
    const disconnect = vi.fn<() => void>();
    const resizeObserverMock = vi.fn<(callback: ResizeObserverCallback) => ResizeObserver>(
      function MockResizeObserver(callback) {
        resizeCallback = callback;

        return {
          observe,
          unobserve: vi.fn<(target: Element) => void>(),
          disconnect
        };
      }
    );
    vi.stubGlobal('ResizeObserver', resizeObserverMock);

    const wrapper = mount(PlaygroundScene, {
      global: { plugins: [i18n] }
    });

    expect(resizeObserverMock).toHaveBeenCalledOnce();
    expect(observe).toHaveBeenCalledWith(wrapper.get('div').element);

    if (!resizeCallback) {
      throw new Error('ResizeObserver callback was not captured');
    }

    wrapper.unmount();
    expect(disconnect).toHaveBeenCalledOnce();

    const setSizeCallCount = rendererMocks.setSize.mock.calls.length;
    const renderCallCount = rendererMocks.render.mock.calls.length;
    resizeCallback([], {} as ResizeObserver);

    expect(rendererMocks.setSize).toHaveBeenCalledTimes(setSizeCallCount);
    expect(rendererMocks.render).toHaveBeenCalledTimes(renderCallCount);
  });

  it('renders a static scene without animation when reduced motion is preferred', () => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({ matches: true }))
    );

    const wrapper = mount(PlaygroundScene, {
      global: { plugins: [i18n] }
    });

    expect(rendererMocks.render).toHaveBeenCalled();
    expect(window.requestAnimationFrame).not.toHaveBeenCalled();

    wrapper.unmount();
    expect(rendererMocks.dispose).toHaveBeenCalledOnce();
  });

  it('shows the localized fallback when WebGL initialization fails', async () => {
    vi.mocked(WebGLRenderer).mockImplementationOnce(function MockFailedWebGLRenderer() {
      throw new Error('WebGL is unavailable');
    });

    const wrapper = mount(PlaygroundScene, {
      global: { plugins: [i18n] }
    });
    await nextTick();

    expect(wrapper.get('[role="alert"]').text()).toBe(
      'No se pudo iniciar la escena 3D en este navegador.'
    );
    expect(wrapper.find('canvas').exists()).toBe(false);

    wrapper.unmount();
  });
});
