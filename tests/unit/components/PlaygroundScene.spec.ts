import { mount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { nextTick } from 'vue';

type PaneChangeHandler = (event: { value: boolean | string }) => void;
type PaneBindingMock = {
  label: string;
  on: ReturnType<typeof vi.fn<(eventName: string, handler: PaneChangeHandler) => void>>;
};

const controllerMocks = vi.hoisted(() => ({
  resize: vi.fn<(width: number, height: number) => void>(),
  setDebug: vi.fn<(enabled: boolean) => void>(),
  setFloorColor: vi.fn<(color: string) => void>(),
  dispose: vi.fn<() => void>(),
  createdWith: vi.fn<(canvas: HTMLCanvasElement, options: { reducedMotion: boolean }) => void>()
}));

const paneMocks = vi.hoisted(() => ({
  createdWith: vi.fn<(options: { container: HTMLElement }) => void>(),
  addBinding:
    vi.fn<
      (
        target: Record<string, unknown>,
        key: string,
        options: { label: string; view?: string }
      ) => PaneBindingMock
    >(),
  dispose: vi.fn<() => void>(),
  bindings: new Map<string, PaneBindingMock>(),
  handlers: new Map<string, PaneChangeHandler>()
}));

vi.mock('@/features/three/scene/CircuitBoardSceneController', () => ({
  CircuitBoardSceneController: vi.fn<
    (canvas: HTMLCanvasElement, options: { reducedMotion: boolean }) => object
  >(function MockSceneController(canvas: HTMLCanvasElement, options: { reducedMotion: boolean }) {
    controllerMocks.createdWith(canvas, options);
    return {
      resize: controllerMocks.resize,
      setDebug: controllerMocks.setDebug,
      setFloorColor: controllerMocks.setFloorColor,
      dispose: controllerMocks.dispose
    };
  })
}));

vi.mock('tweakpane', () => ({
  Pane: vi.fn<(options: { container: HTMLElement }) => object>(function MockPane(options: {
    container: HTMLElement;
  }) {
    paneMocks.createdWith(options);
    return { addBinding: paneMocks.addBinding, dispose: paneMocks.dispose };
  })
}));

import PlaygroundScene from '@/components/PlaygroundScene.vue';
import { CircuitBoardSceneController } from '@/features/three/scene/CircuitBoardSceneController';
import i18n from '@/i18n';
import { Pane } from 'tweakpane';

describe('PlaygroundScene', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    paneMocks.bindings.clear();
    paneMocks.handlers.clear();
    paneMocks.addBinding.mockImplementation((target, key, options) => {
      const binding: PaneBindingMock = {
        label: options.label,
        on: vi.fn<(eventName: string, handler: PaneChangeHandler) => void>(
          (_eventName, handler) => {
            paneMocks.handlers.set(key, handler);
          }
        )
      };
      paneMocks.bindings.set(key, binding);
      target[key] = key === 'enabled' ? false : '#000000';
      return binding;
    });
    vi.mocked(CircuitBoardSceneController).mockImplementation(function MockSceneController(
      canvas: HTMLCanvasElement,
      options: { reducedMotion?: boolean } = {}
    ) {
      controllerMocks.createdWith(canvas, {
        reducedMotion: options.reducedMotion ?? false
      });
      return {
        resize: controllerMocks.resize,
        setDebug: controllerMocks.setDebug,
        setFloorColor: controllerMocks.setFloorColor,
        dispose: controllerMocks.dispose
      };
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

    expect(Pane).toHaveBeenCalledOnce();
    expect(paneMocks.createdWith).toHaveBeenCalledWith({
      container: wrapper.get('[data-testid="debug-pane-host"]').element
    });
    expect(paneMocks.bindings.get('enabled')?.label).toBe('Debug mode');
    expect(paneMocks.bindings.get('color')?.label).toBe('Floor color');
    expect(
      (wrapper.get('[data-testid="debug-pane-host"]').element as HTMLElement).style.display
    ).toBe('none');
    expect(controllerMocks.createdWith).toHaveBeenCalledWith(canvas.element, {
      reducedMotion: false
    });
    expect(controllerMocks.resize).toHaveBeenCalledWith(expect.any(Number), expect.any(Number));
    expect(canvas.attributes('role')).toBe('img');
    expect(canvas.attributes('aria-label')).toBe('Escena 3D');

    wrapper.unmount();

    expect(controllerMocks.dispose).toHaveBeenCalledOnce();
    expect(paneMocks.dispose).toHaveBeenCalledOnce();
  });

  it('toggles the hidden pane with Ctrl+D or Cmd+D and removes the listener', async () => {
    const addListener = vi.spyOn(window, 'addEventListener');
    const removeListener = vi.spyOn(window, 'removeEventListener');
    const wrapper = mount(PlaygroundScene, { global: { plugins: [i18n] } });
    const paneHost = wrapper.get('[data-testid="debug-pane-host"]').element as HTMLElement;

    expect(paneHost.style.display).toBe('none');
    const ctrlShortcut = new KeyboardEvent('keydown', {
      key: 'd',
      ctrlKey: true,
      cancelable: true
    });
    window.dispatchEvent(ctrlShortcut);
    await nextTick();
    expect(ctrlShortcut.defaultPrevented).toBe(true);
    expect(paneHost.style.display).not.toBe('none');

    const metaShortcut = new KeyboardEvent('keydown', {
      key: 'd',
      metaKey: true,
      cancelable: true
    });
    window.dispatchEvent(metaShortcut);
    await nextTick();
    expect(metaShortcut.defaultPrevented).toBe(true);
    expect(paneHost.style.display).toBe('none');
    expect(addListener).toHaveBeenCalledWith('keydown', expect.any(Function));

    wrapper.unmount();

    expect(removeListener).toHaveBeenCalledWith('keydown', expect.any(Function));
  });

  it('forwards pane controls and keeps pane labels in English across locale changes', async () => {
    i18n.global.locale.value = 'es';
    const wrapper = mount(PlaygroundScene, { global: { plugins: [i18n] } });
    const debugChange = paneMocks.handlers.get('enabled');
    const colorChange = paneMocks.handlers.get('color');

    expect(debugChange).toBeDefined();
    expect(colorChange).toBeDefined();
    debugChange?.({ value: true });
    colorChange?.({ value: '#123456' });
    expect(controllerMocks.setDebug).toHaveBeenCalledWith(true);
    expect(controllerMocks.setFloorColor).toHaveBeenCalledWith('#123456');
    expect(paneMocks.bindings.get('enabled')?.label).toBe('Debug mode');
    expect(paneMocks.bindings.get('color')?.label).toBe('Floor color');

    i18n.global.locale.value = 'en';
    await nextTick();
    expect(paneMocks.bindings.get('enabled')?.label).toBe('Debug mode');
    expect(paneMocks.bindings.get('color')?.label).toBe('Floor color');

    i18n.global.locale.value = 'es';
    await nextTick();
    expect(paneMocks.bindings.get('enabled')?.label).toBe('Debug mode');
    expect(paneMocks.bindings.get('color')?.label).toBe('Floor color');

    wrapper.unmount();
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
