import { Scene, type WebGLRenderer } from 'three';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const pmremMocks = vi.hoisted(() => ({
  target: { texture: {}, dispose: vi.fn<() => void>() },
  fromScene: vi.fn<(scene: object) => { texture: object; dispose: () => void }>(),
  dispose: vi.fn<() => void>(),
  environmentSceneDispose: vi.fn<() => void>()
}));

vi.mock('three', async (importOriginal) => {
  const actual = await importOriginal<typeof import('three')>();

  return {
    ...actual,
    PMREMGenerator: vi.fn<() => object>(function MockPMREMGenerator() {
      return { fromScene: pmremMocks.fromScene, dispose: pmremMocks.dispose };
    })
  };
});

vi.mock('three/examples/jsm/environments/RoomEnvironment.js', () => ({
  RoomEnvironment: vi.fn<() => object>(function MockRoomEnvironment() {
    return { dispose: pmremMocks.environmentSceneDispose };
  })
}));

import { LightingRig } from '@/features/three/core/LightingRig';

describe('LightingRig', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    pmremMocks.fromScene.mockReturnValue(pmremMocks.target);
    pmremMocks.target.dispose = vi.fn<() => void>();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('adds environment lighting and releases its generated resources', () => {
    const scene = new Scene();
    const rig = new LightingRig({} as WebGLRenderer, scene);
    expect(scene.environment).toBe(pmremMocks.target.texture);
    expect(scene.children).toHaveLength(2);

    rig.dispose(scene);
    rig.dispose(scene);

    expect(scene.environment).toBeNull();
    expect(scene.children).toHaveLength(0);
    expect(pmremMocks.target.dispose).toHaveBeenCalledOnce();
    expect(pmremMocks.environmentSceneDispose).toHaveBeenCalledOnce();
    expect(pmremMocks.dispose).toHaveBeenCalledOnce();
  });

  it('disposes allocated PMREM resources and clears its environment if light setup fails', () => {
    const scene = new Scene();
    const addToScene = scene.add.bind(scene);
    vi.spyOn(scene, 'add').mockImplementationOnce((...objects) => {
      addToScene(...objects);
      throw new Error('Light setup failed');
    });

    expect(() => new LightingRig({} as WebGLRenderer, scene)).toThrow('Light setup failed');

    expect(scene.environment).toBeNull();
    expect(scene.children).toHaveLength(0);
    expect(pmremMocks.target.dispose).toHaveBeenCalledOnce();
    expect(pmremMocks.environmentSceneDispose).toHaveBeenCalledOnce();
    expect(pmremMocks.dispose).toHaveBeenCalledOnce();
  });

  it('disposes the generator and environment scene when PMREM generation fails', () => {
    const scene = new Scene();
    pmremMocks.fromScene.mockImplementationOnce(() => {
      throw new Error('PMREM generation failed');
    });

    expect(() => new LightingRig({} as WebGLRenderer, scene)).toThrow('PMREM generation failed');

    expect(scene.environment).toBeNull();
    expect(pmremMocks.environmentSceneDispose).toHaveBeenCalledOnce();
    expect(pmremMocks.dispose).toHaveBeenCalledOnce();
    expect(pmremMocks.target.dispose).not.toHaveBeenCalled();
  });
});
