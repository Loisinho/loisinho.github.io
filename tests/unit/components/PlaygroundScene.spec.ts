import { mount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { nextTick } from 'vue';

type PaneChangeHandler = (event: { value: boolean | string }) => void;
type PaneBindingMock = {
  label: string;
  hidden: boolean;
  options: PaneOptionsMock;
  on: ReturnType<typeof vi.fn<(eventName: string, handler: PaneChangeHandler) => void>>;
};
type PaneAddBinding = (
  target: TargetMock,
  key: string,
  options: PaneOptionsMock
) => PaneBindingMock;
type PaneTabMock = { pages: { addBinding: PaneAddBinding }[] };
type PaneOptionsMock = {
  label: string;
  view?: string;
  disabled?: boolean;
  readonly?: boolean;
  hidden?: boolean;
};
type TargetMock = {
  position: { x: number; y: number; z: number };
  target: { x: number; y: number; z: number };
  pitch: number;
  yaw: number;
  roll: number;
};

const controllerMocks = vi.hoisted(() => ({
  resize: vi.fn<(width: number, height: number) => void>(),
  setDebug: vi.fn<(enabled: boolean) => void>(),
  setDebugCamera: vi.fn<(enabled: boolean) => void>(),
  setFloorColor: vi.fn<(color: string) => void>(),
  cameraTelemetry: {
    position: { x: 1, y: 2, z: 3 },
    target: { x: 4, y: 5, z: 6 },
    orientation: { pitch: 7, yaw: 8, roll: 9 }
  },
  getCameraTelemetry: vi.fn<
    () =>
      | {
          position: { x: number; y: number; z: number };
          target: { x: number; y: number; z: number };
          orientation: { pitch: number; yaw: number; roll: number };
        }
      | undefined
  >(),
  dispose: vi.fn<() => void>(),
  createdWith: vi.fn<(canvas: HTMLCanvasElement, options: { reducedMotion: boolean }) => void>()
}));

const paneMocks = vi.hoisted(() => ({
  createdWith: vi.fn<(options: { container: HTMLElement; title?: string }) => void>(),
  addTab: vi.fn<(options: { pages: { title: string }[] }) => PaneTabMock>(),
  addBinding: vi.fn<PaneAddBinding>(),
  dispose: vi.fn<() => void>(),
  refresh: vi.fn<() => void>(),
  bindings: new Map<string, PaneBindingMock>(),
  targets: new Map<string, TargetMock>(),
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
      setDebugCamera: controllerMocks.setDebugCamera,
      setFloorColor: controllerMocks.setFloorColor,
      getCameraTelemetry: controllerMocks.getCameraTelemetry,
      dispose: controllerMocks.dispose
    };
  })
}));

vi.mock('tweakpane', () => ({
  Pane: vi.fn<(options: { container: HTMLElement; title?: string }) => object>(
    function MockPane(options: { container: HTMLElement; title?: string }) {
      paneMocks.createdWith(options);
      return {
        addBinding: paneMocks.addBinding,
        addTab: paneMocks.addTab,
        refresh: paneMocks.refresh,
        dispose: paneMocks.dispose
      };
    }
  )
}));

import PlaygroundScene from '@/components/PlaygroundScene.vue';
import { CircuitBoardSceneController } from '@/features/three/scene/CircuitBoardSceneController';
import i18n from '@/i18n';
import { Pane } from 'tweakpane';

describe('PlaygroundScene', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    paneMocks.bindings.clear();
    paneMocks.targets.clear();
    paneMocks.handlers.clear();
    controllerMocks.cameraTelemetry = {
      position: { x: 1, y: 2, z: 3 },
      target: { x: 4, y: 5, z: 6 },
      orientation: { pitch: 7, yaw: 8, roll: 9 }
    };
    controllerMocks.getCameraTelemetry.mockImplementation(() => controllerMocks.cameraTelemetry);
    paneMocks.addTab.mockReturnValue({
      pages: [{ addBinding: paneMocks.addBinding }, { addBinding: paneMocks.addBinding }]
    });
    paneMocks.addBinding.mockImplementation((target, key, options) => {
      const binding: PaneBindingMock = {
        label: options.label,
        hidden: options.hidden ?? false,
        options,
        on: vi.fn<(eventName: string, handler: PaneChangeHandler) => void>(
          (_eventName, handler) => {
            paneMocks.handlers.set(key, handler);
          }
        )
      };
      paneMocks.bindings.set(key, binding);
      paneMocks.targets.set(key, target);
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
        setDebugCamera: controllerMocks.setDebugCamera,
        setFloorColor: controllerMocks.setFloorColor,
        getCameraTelemetry: controllerMocks.getCameraTelemetry,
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
      container: wrapper.get('[data-testid="debug-pane-host"]').element,
      title: 'Debug Mode'
    });
    expect(paneMocks.addTab).toHaveBeenCalledExactlyOnceWith({
      pages: [{ title: 'Camera' }, { title: 'Stage' }]
    });
    expect(paneMocks.addBinding).toHaveBeenCalledTimes(8);
    expect(wrapper.get('[data-testid="debug-pane-host"]').classes()).toEqual(
      expect.arrayContaining(['w-64'])
    );
    expect(paneMocks.bindings.get('helpersEnabled')?.label).toBe('Helpers');
    expect(paneMocks.bindings.get('cameraEnabled')?.label).toBe('B-cam');
    expect(paneMocks.bindings.get('color')?.label).toBe('Floor');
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

  it('skips page bindings when there are no pages in the tab', () => {
    paneMocks.addTab.mockReturnValueOnce({ pages: [] });
    const wrapper = mount(PlaygroundScene, { global: { plugins: [i18n] } });

    expect(paneMocks.addBinding).toHaveBeenCalledTimes(1);

    wrapper.unmount();
  });

  it('toggles the hidden pane with Ctrl+D or Cmd+D and removes the listener', async () => {
    const addListener = vi.spyOn(window, 'addEventListener');
    const removeListener = vi.spyOn(window, 'removeEventListener');
    const wrapper = mount(PlaygroundScene, { global: { plugins: [i18n] } });
    const paneHost = wrapper.get('[data-testid="debug-pane-host"]').element as HTMLElement;

    expect(paneHost.style.display).toBe('none');
    const singleKey = new KeyboardEvent('keydown', {
      key: 'd',
      cancelable: true
    });
    window.dispatchEvent(singleKey);
    await nextTick();
    expect(singleKey.defaultPrevented).toBe(false);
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
    expect(removeListener).toHaveBeenCalledWith('resize', expect.any(Function));
  });

  it('forwards pane controls and keeps pane labels in English across locale changes', async () => {
    i18n.global.locale.value = 'es';
    const wrapper = mount(PlaygroundScene, { global: { plugins: [i18n] } });
    const debugChange = paneMocks.handlers.get('helpersEnabled');
    const debugCameraChange = paneMocks.handlers.get('cameraEnabled');
    const colorChange = paneMocks.handlers.get('color');

    expect(debugChange).toBeDefined();
    expect(debugCameraChange).toBeDefined();
    expect(colorChange).toBeDefined();
    debugChange?.({ value: true });
    debugCameraChange?.({ value: true });
    colorChange?.({ value: '#123456' });
    expect(controllerMocks.setDebug).toHaveBeenCalledWith(true);
    expect(controllerMocks.setDebugCamera).toHaveBeenCalledWith(true);
    expect(controllerMocks.setFloorColor).toHaveBeenCalledWith('#123456');
    expect(paneMocks.bindings.get('helpersEnabled')?.label).toBe('Helpers');
    expect(paneMocks.bindings.get('cameraEnabled')?.label).toBe('B-cam');
    expect(paneMocks.bindings.get('color')?.label).toBe('Floor');

    i18n.global.locale.value = 'en';
    await nextTick();
    expect(paneMocks.bindings.get('helpersEnabled')?.label).toBe('Helpers');
    expect(paneMocks.bindings.get('cameraEnabled')?.label).toBe('B-cam');
    expect(paneMocks.bindings.get('color')?.label).toBe('Floor');

    i18n.global.locale.value = 'es';
    await nextTick();
    expect(paneMocks.bindings.get('helpersEnabled')?.label).toBe('Helpers');
    expect(paneMocks.bindings.get('cameraEnabled')?.label).toBe('B-cam');
    expect(paneMocks.bindings.get('color')?.label).toBe('Floor');

    wrapper.unmount();
  });

  it('displays and refreshes read-only original camera telemetry while debug mode is active', async () => {
    vi.useFakeTimers();
    const wrapper = mount(PlaygroundScene, { global: { plugins: [i18n] } });
    let unmounted = false;

    try {
      expect(paneMocks.bindings.get('helpersEnabled')?.hidden).toBe(false);
      expect(paneMocks.bindings.get('cameraEnabled')?.hidden).toBe(false);
      expect(paneMocks.bindings.get('color')?.hidden).toBe(false);
      for (const key of ['position', 'target', 'pitch', 'yaw', 'roll']) {
        expect(paneMocks.bindings.get(key)?.hidden).toBe(true);
      }

      expect(paneMocks.bindings.get('position')).toMatchObject({
        label: 'Pos X,Y,Z',
        options: { hidden: true }
      });
      expect(paneMocks.bindings.get('target')).toMatchObject({
        label: 'Trg X,Y,Z',
        options: { hidden: true }
      });
      expect(paneMocks.bindings.get('pitch')?.label).toBe('Pitch (°)');
      expect(paneMocks.bindings.get('yaw')?.label).toBe('Yaw (°)');
      expect(paneMocks.bindings.get('roll')?.label).toBe('Roll (°)');

      paneMocks.handlers.get('helpersEnabled')?.({ value: true });
      expect(controllerMocks.setDebug).toHaveBeenCalledWith(true);
      for (const key of ['position', 'target', 'pitch', 'yaw', 'roll']) {
        expect(paneMocks.bindings.get(key)?.hidden).toBe(false);
      }
      expect(paneMocks.bindings.get('helpersEnabled')?.hidden).toBe(false);
      expect(paneMocks.bindings.get('cameraEnabled')?.hidden).toBe(false);
      expect(paneMocks.bindings.get('color')?.hidden).toBe(false);
      expect(paneMocks.targets.get('position')?.position.x).toBe(1);
      expect(paneMocks.targets.get('target')?.target.z).toBe(6);
      expect(paneMocks.targets.get('pitch')?.pitch).toBe(7);
      expect(paneMocks.refresh).toHaveBeenCalledOnce();

      controllerMocks.cameraTelemetry = {
        position: { x: 10, y: 11, z: 12 },
        target: { x: 13, y: 14, z: 15 },
        orientation: { pitch: 16, yaw: 17, roll: 18 }
      };
      await vi.advanceTimersByTimeAsync(100);
      expect(paneMocks.targets.get('position')?.position.x).toBe(10);
      expect(paneMocks.targets.get('target')?.target.z).toBe(15);
      expect(paneMocks.targets.get('roll')?.roll).toBe(18);
      expect(paneMocks.refresh).toHaveBeenCalledTimes(2);

      paneMocks.handlers.get('helpersEnabled')?.({ value: false });
      expect(controllerMocks.setDebug).toHaveBeenLastCalledWith(false);
      for (const key of ['position', 'target', 'pitch', 'yaw', 'roll']) {
        expect(paneMocks.bindings.get(key)?.hidden).toBe(true);
      }
      expect(paneMocks.bindings.get('helpersEnabled')?.hidden).toBe(false);
      expect(paneMocks.bindings.get('cameraEnabled')?.hidden).toBe(false);
      expect(paneMocks.bindings.get('color')?.hidden).toBe(false);
      const refreshCount = controllerMocks.getCameraTelemetry.mock.calls.length;
      await vi.advanceTimersByTimeAsync(200);
      expect(controllerMocks.getCameraTelemetry).toHaveBeenCalledTimes(refreshCount);
      wrapper.unmount();
      unmounted = true;
    } finally {
      if (!unmounted) {
        wrapper.unmount();
      }
      vi.useRealTimers();
    }
  });

  it('skips unavailable telemetry and stops refreshing when unmounted in debug mode', async () => {
    vi.useFakeTimers();
    controllerMocks.getCameraTelemetry.mockReturnValueOnce(undefined);
    const wrapper = mount(PlaygroundScene, { global: { plugins: [i18n] } });
    const initialRefreshCount = paneMocks.refresh.mock.calls.length;

    try {
      paneMocks.handlers.get('helpersEnabled')?.({ value: true });
      expect(paneMocks.refresh).toHaveBeenCalledTimes(initialRefreshCount);

      await vi.advanceTimersByTimeAsync(100);
      expect(controllerMocks.getCameraTelemetry).toHaveBeenCalledTimes(2);

      const callCountBeforeUnmount = controllerMocks.getCameraTelemetry.mock.calls.length;
      wrapper.unmount();
      await vi.advanceTimersByTimeAsync(200);
      expect(controllerMocks.getCameraTelemetry).toHaveBeenCalledTimes(callCountBeforeUnmount);
    } finally {
      wrapper.unmount();
      vi.useRealTimers();
    }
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

  it('passes reduced-motion false when matchMedia is unavailable', () => {
    vi.stubGlobal('matchMedia', undefined);

    const wrapper = mount(PlaygroundScene, { global: { plugins: [i18n] } });

    expect(controllerMocks.createdWith).toHaveBeenCalledWith(expect.any(HTMLCanvasElement), {
      reducedMotion: false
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
    expect(paneMocks.dispose).toHaveBeenCalledOnce();

    wrapper.unmount();
  });
});
