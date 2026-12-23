import { mount } from '@vue/test-utils';
import { nextTick } from 'vue';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const controllerMocks = vi.hoisted(() => ({
  resize: vi.fn<(width: number, height: number) => void>(),
  dispose: vi.fn<() => void>(),
  createdWith: vi.fn<(canvas: HTMLCanvasElement, options: { reducedMotion: boolean }) => void>()
}));

vi.mock('@/features/three/scene/CircuitBoardSceneController', () => ({
  CircuitBoardSceneController: vi.fn<
    (canvas: HTMLCanvasElement, options: { reducedMotion: boolean }) => object
  >(function MockSceneController(canvas: HTMLCanvasElement, options: { reducedMotion: boolean }) {
    controllerMocks.createdWith(canvas, options);
    return { resize: controllerMocks.resize, dispose: controllerMocks.dispose };
  })
}));

import i18n from '@/i18n';
import { CircuitBoardSceneController } from '@/features/three/scene/CircuitBoardSceneController';
import PlaygroundScene from '@/components/PlaygroundScene.vue';

describe('PlaygroundScene', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(CircuitBoardSceneController).mockImplementation(function MockSceneController(
      canvas: HTMLCanvasElement,
      options: { reducedMotion?: boolean } = {}
    ) {
      controllerMocks.createdWith(canvas, {
        reducedMotion: options.reducedMotion ?? false
      });
      return { resize: controllerMocks.resize, dispose: controllerMocks.dispose };
    });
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
      const { default: SceneWithoutCanvas } = await import('@/components/PlaygroundScene.vue');
      const wrapper = mount(SceneWithoutCanvas, { global: { plugins: [i18n] } });

      expect(CircuitBoardSceneController).not.toHaveBeenCalled();
      wrapper.unmount();
    } finally {
      vi.doUnmock('vue');
    }
  });

  it('initializes the scene controller and disposes it on unmount', () => {
    const wrapper = mount(PlaygroundScene, { global: { plugins: [i18n] } });
    const canvas = wrapper.get('canvas');

    expect(controllerMocks.createdWith).toHaveBeenCalledWith(canvas.element, {
      reducedMotion: false
    });
    expect(controllerMocks.resize).toHaveBeenCalledWith(expect.any(Number), expect.any(Number));
    expect(canvas.attributes('role')).toBe('img');
    expect(canvas.attributes('aria-label')).toBe('Escena 3D');

    wrapper.unmount();

    expect(controllerMocks.dispose).toHaveBeenCalledOnce();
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

    const wrapper = mount(PlaygroundScene, { global: { plugins: [i18n] } });

    expect(resizeObserverMock).toHaveBeenCalledOnce();
    expect(observe).toHaveBeenCalledWith(wrapper.get('div').element);
    expect(controllerMocks.resize).toHaveBeenCalledTimes(1);

    if (!resizeCallback) {
      throw new Error('ResizeObserver callback was not captured');
    }

    wrapper.unmount();
    expect(disconnect).toHaveBeenCalledOnce();

    const resizeCallCount = controllerMocks.resize.mock.calls.length;
    resizeCallback([], {} as ResizeObserver);
    expect(controllerMocks.resize).toHaveBeenCalledTimes(resizeCallCount);
  });

  it('passes reduced-motion preference to the scene controller', () => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({ matches: true }))
    );

    const wrapper = mount(PlaygroundScene, { global: { plugins: [i18n] } });

    expect(controllerMocks.createdWith).toHaveBeenCalledWith(expect.any(HTMLCanvasElement), {
      reducedMotion: true
    });
    wrapper.unmount();
  });

  it('shows the localized fallback when scene initialization fails', async () => {
    vi.mocked(CircuitBoardSceneController).mockImplementationOnce(function MockFailedController() {
      throw new Error('WebGL is unavailable');
    });

    const wrapper = mount(PlaygroundScene, { global: { plugins: [i18n] } });
    await nextTick();

    expect(wrapper.get('[role="alert"]').text()).toBe(
      'No se pudo iniciar la escena 3D en este navegador.'
    );
    expect(wrapper.find('canvas').exists()).toBe(false);

    wrapper.unmount();
  });
});
