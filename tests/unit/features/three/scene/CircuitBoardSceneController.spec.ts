import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const ownershipMocks = vi.hoisted(() => ({
  engine: {
    renderer: {},
    scene: {
      add: vi.fn<(object: unknown) => void>(),
      remove: vi.fn<(object: unknown) => void>()
    },
    resize: vi.fn<(width: number, height: number, camera: unknown) => void>(),
    render: vi.fn<(camera: unknown) => void>(),
    start: vi.fn<(frame: (deltaTime: number) => void, reducedMotion: boolean) => void>(),
    dispose: vi.fn<() => void>()
  },
  cameraRig: {
    camera: {},
    update: vi.fn<(deltaTime: number) => void>(),
    dispose: vi.fn<() => void>()
  },
  lightingRig: { dispose: vi.fn<(scene: unknown) => void>() },
  pointerController: { dispose: vi.fn<() => void>() },
  stageFloor: {
    object: {},
    setDebug: vi.fn<(enabled: boolean) => void>(),
    setColor: vi.fn<(color: string) => void>(),
    dispose: vi.fn<() => void>()
  },
  entity: {
    object: { position: { y: 0 } },
    update: vi.fn<(deltaTime: number) => void>(),
    dispose: vi.fn<() => void>()
  },
  frame: undefined as ((deltaTime: number) => void) | undefined
}));

vi.mock('@/features/three/core/Engine', () => ({
  Engine: vi.fn<() => object>(function MockEngine() {
    return ownershipMocks.engine;
  })
}));
vi.mock('@/features/three/core/CameraRig', () => ({
  CameraRig: vi.fn<() => object>(function MockCameraRig() {
    return ownershipMocks.cameraRig;
  })
}));
vi.mock('@/features/three/core/LightingRig', () => ({
  LightingRig: vi.fn<() => object>(function MockLightingRig() {
    return ownershipMocks.lightingRig;
  })
}));
vi.mock('@/features/three/core/PointerController', () => ({
  PointerController: vi.fn<() => object>(function MockPointerController() {
    return ownershipMocks.pointerController;
  })
}));
vi.mock('@/features/three/entities/ContainerEntity', () => ({
  ContainerEntity: vi.fn<() => object>(function MockContainerEntity() {
    return ownershipMocks.entity;
  })
}));
vi.mock('@/features/three/entities/StageFloor', () => ({
  StageFloor: vi.fn<(_options?: object) => object>(function MockStageFloor() {
    return ownershipMocks.stageFloor;
  })
}));

import { CircuitBoardSceneController } from '@/features/three/scene/CircuitBoardSceneController';
import { Engine } from '@/features/three/core/Engine';
import { CameraRig } from '@/features/three/core/CameraRig';
import { LightingRig } from '@/features/three/core/LightingRig';
import { PointerController } from '@/features/three/core/PointerController';
import { ContainerEntity } from '@/features/three/entities/ContainerEntity';
import { StageFloor } from '@/features/three/entities/StageFloor';

describe('CircuitBoardSceneController', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    ownershipMocks.frame = undefined;
    ownershipMocks.entity.object.position.y = 0;
    vi.mocked(ownershipMocks.engine.start).mockImplementation((frame) => {
      ownershipMocks.frame = frame;
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('coordinates initialization, updates, resize, and complete disposal', () => {
    const canvas = document.createElement('canvas');
    const controller = new CircuitBoardSceneController(canvas, { reducedMotion: true });

    expect(ContainerEntity).toHaveBeenCalledOnce();
    expect(Engine).toHaveBeenCalledWith(canvas);
    expect(CameraRig).toHaveBeenCalledWith(canvas);
    expect(LightingRig).toHaveBeenCalledWith(
      ownershipMocks.engine.renderer,
      ownershipMocks.engine.scene
    );
    expect(StageFloor).toHaveBeenCalledWith({ debug: false });
    expect(ownershipMocks.engine.scene.add).toHaveBeenCalledWith(ownershipMocks.stageFloor.object);
    expect(ownershipMocks.entity.object.position.y).toBe(0.75);
    expect(PointerController).toHaveBeenCalledWith(canvas, ownershipMocks.cameraRig.camera, [
      ownershipMocks.entity
    ]);
    expect(ownershipMocks.engine.start).toHaveBeenCalledWith(expect.any(Function), true);

    ownershipMocks.frame?.(0.016);
    expect(ownershipMocks.cameraRig.update).toHaveBeenCalledWith(0.016);
    expect(ownershipMocks.entity.update).toHaveBeenCalledWith(0.016);
    expect(ownershipMocks.engine.render).toHaveBeenCalledWith(ownershipMocks.cameraRig.camera);

    controller.resize(640, 360);
    expect(ownershipMocks.engine.resize).toHaveBeenLastCalledWith(
      640,
      360,
      ownershipMocks.cameraRig.camera
    );

    controller.dispose();
    controller.dispose();
    expect(ownershipMocks.pointerController.dispose).toHaveBeenCalledOnce();
    expect(ownershipMocks.engine.scene.remove).toHaveBeenCalledWith(ownershipMocks.entity.object);
    expect(ownershipMocks.entity.dispose).toHaveBeenCalledOnce();
    expect(ownershipMocks.engine.scene.remove).toHaveBeenCalledWith(
      ownershipMocks.stageFloor.object
    );
    expect(ownershipMocks.stageFloor.dispose).toHaveBeenCalledOnce();
    expect(ownershipMocks.lightingRig.dispose).toHaveBeenCalledWith(ownershipMocks.engine.scene);
    expect(ownershipMocks.cameraRig.dispose).toHaveBeenCalledOnce();
    expect(ownershipMocks.engine.dispose).toHaveBeenCalledOnce();

    const resizeCallCount = ownershipMocks.engine.resize.mock.calls.length;
    controller.resize(100, 100);
    expect(ownershipMocks.engine.resize).toHaveBeenCalledTimes(resizeCallCount);
  });

  it('disposes already-created owners if later initialization fails', () => {
    vi.mocked(LightingRig).mockImplementationOnce(function MockFailedLightingRig() {
      throw new Error('Environment initialization failed');
    });

    expect(() => new CircuitBoardSceneController(document.createElement('canvas'))).toThrow(
      'Environment initialization failed'
    );
    expect(ownershipMocks.cameraRig.dispose).toHaveBeenCalledOnce();
    expect(ownershipMocks.engine.dispose).toHaveBeenCalledOnce();
    expect(ownershipMocks.pointerController.dispose).not.toHaveBeenCalled();
  });

  it('forwards debug mode to the stage floor', () => {
    const controller = new CircuitBoardSceneController(document.createElement('canvas'));

    controller.setDebug(true);
    controller.setFloorColor('#123456');

    expect(ownershipMocks.stageFloor.setDebug).toHaveBeenCalledExactlyOnceWith(true);
    expect(ownershipMocks.stageFloor.setColor).toHaveBeenCalledExactlyOnceWith('#123456');
    expect(ownershipMocks.entity.update).not.toHaveBeenCalled();

    controller.dispose();
    controller.setDebug(false);
    controller.setFloorColor('#ffffff');
    expect(ownershipMocks.stageFloor.setDebug).toHaveBeenCalledTimes(1);
    expect(ownershipMocks.stageFloor.setColor).toHaveBeenCalledTimes(1);
  });
});
