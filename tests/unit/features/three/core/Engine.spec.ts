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
    vi.stubGlobal('devicePixelRatio', 3);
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

  it('uses pixelRatio 1 when devicePixelRatio is unavailable', () => {
    vi.stubGlobal('devicePixelRatio', undefined);
    const engine = new Engine(document.createElement('canvas'));

    expect(rendererMocks.setPixelRatio).toHaveBeenCalledWith(1);
    engine.dispose();
  });

  it('renders the scene with the provided camera', () => {
    const engine = new Engine(document.createElement('canvas'));
    const camera = new PerspectiveCamera();

    engine.render(camera);

    expect(engine.renderer.render).toHaveBeenCalledTimes(1);
    expect(engine.renderer.render).toHaveBeenCalledWith(engine.scene, camera);
    engine.dispose();
  });

  it('does not render if the engine has been disposed', () => {
    const engine = new Engine(document.createElement('canvas'));
    const camera = new PerspectiveCamera();

    engine.dispose();
    engine.render(camera);

    expect(engine.renderer.render).not.toHaveBeenCalled();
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
    frame?.(5000);
    expect(animate.mock.calls[1]).toEqual([0.1]);

    engine.dispose();
    engine.dispose();

    expect(window.cancelAnimationFrame).toHaveBeenCalledWith(42);
    expect(rendererMocks.dispose).toHaveBeenCalledOnce();
    const renderCallCount = rendererMocks.render.mock.calls.length;
    const resizeCallCount = rendererMocks.setSize.mock.calls.length;
    const animationFrameCount = vi.mocked(window.requestAnimationFrame).mock.calls.length;
    engine.resize(640, 360, new PerspectiveCamera());
    engine.render(new PerspectiveCamera());
    engine.start(animate, false);
    expect(rendererMocks.render).toHaveBeenCalledTimes(renderCallCount);
    expect(rendererMocks.setSize).toHaveBeenCalledTimes(resizeCallCount);
    expect(window.requestAnimationFrame).toHaveBeenCalledTimes(animationFrameCount);
    frame?.(1016);
    expect(animate).toHaveBeenCalledTimes(2);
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
