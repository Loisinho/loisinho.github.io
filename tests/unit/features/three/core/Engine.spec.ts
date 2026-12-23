import { Object3D, PerspectiveCamera, type Texture } from 'three';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const rendererMocks = vi.hoisted(() => ({
  setPixelRatio: vi.fn<(pixelRatio: number) => void>(),
  setSize: vi.fn<(width: number, height: number, updateStyle: boolean) => void>(),
  render: vi.fn<(scene: import('three').Scene, camera: import('three').Camera) => void>(),
  dispose: vi.fn<() => void>()
}));

vi.mock('three', async (importOriginal) => {
  const actual = await importOriginal<typeof import('three')>();

  return {
    ...actual,
    WebGLRenderer: vi.fn<() => object>(function MockWebGLRenderer() {
      return rendererMocks;
    })
  };
});

import { Engine } from '@/features/three/core/Engine';

describe('Engine', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal(
      'requestAnimationFrame',
      vi.fn(() => 42)
    );
    vi.stubGlobal('cancelAnimationFrame', vi.fn());
    Object.defineProperty(window, 'devicePixelRatio', { configurable: true, value: 3 });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('resizes, renders, and caps renderer pixel ratio', () => {
    const engine = new Engine(document.createElement('canvas'));
    const camera = new PerspectiveCamera();

    expect(rendererMocks.setPixelRatio).toHaveBeenCalledWith(2);
    engine.resize(320, 0, camera);

    expect(camera.aspect).toBe(320);
    expect(rendererMocks.setSize).toHaveBeenCalledWith(320, 1, false);
    expect(rendererMocks.render).toHaveBeenCalledWith(engine.scene, camera);
    engine.dispose();
  });

  it('runs animation frames and cancels the pending frame exactly once on disposal', () => {
    const engine = new Engine(document.createElement('canvas'));
    const animate = vi.fn<(deltaTime: number) => void>();
    let frame: FrameRequestCallback | undefined;
    vi.stubGlobal(
      'requestAnimationFrame',
      vi.fn<(callback: FrameRequestCallback) => number>((callback) => {
        frame = callback;
        return 42;
      })
    );

    engine.start(animate, false);
    frame?.(1000);
    expect(animate.mock.calls[0]).toEqual([0]);
    expect(window.requestAnimationFrame).toHaveBeenCalledTimes(2);

    engine.dispose();
    engine.dispose();

    expect(window.cancelAnimationFrame).toHaveBeenCalledWith(42);
    expect(rendererMocks.dispose).toHaveBeenCalledOnce();
    frame?.(1016);
    expect(animate).toHaveBeenCalledOnce();
  });

  it('does not request animation frames when reduced motion is enabled', () => {
    const engine = new Engine(document.createElement('canvas'));

    engine.start(vi.fn(), true);

    expect(window.requestAnimationFrame).not.toHaveBeenCalled();
    engine.dispose();
  });

  it('clears scene contents and environment when disposed', () => {
    const engine = new Engine(document.createElement('canvas'));
    engine.scene.add(new Object3D());
    engine.scene.environment = {} as Texture;

    engine.dispose();

    expect(engine.scene.children).toHaveLength(0);
    expect(engine.scene.environment).toBeNull();
  });
});
