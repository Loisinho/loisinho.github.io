import { Object3D } from 'three';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const raycastMocks = vi.hoisted(() => ({
  object: undefined as Object3D | undefined,
  setFromCamera:
    vi.fn<(pointer: import('three').Vector2, camera: import('three').Camera) => void>(),
  intersectObjects:
    vi.fn<(objects: Object3D[], recursive?: boolean) => Array<{ object: Object3D }>>()
}));

vi.mock('three', async (importOriginal) => {
  const actual = await importOriginal<typeof import('three')>();

  return {
    ...actual,
    Raycaster: vi.fn<() => object>(function MockRaycaster() {
      return {
        setFromCamera: raycastMocks.setFromCamera,
        intersectObjects: raycastMocks.intersectObjects
      };
    })
  };
});

import { PointerController } from '@/features/three/core/PointerController';
import { BaseEntity } from '@/features/three/entities/BaseEntity';

class TestEntity extends BaseEntity {
  readonly object = new Object3D();
  onPointerEnter = vi.fn<() => void>();
  onPointerLeave = vi.fn<() => void>();
  onClick = vi.fn<() => void>();
  update = vi.fn<(deltaTime: number) => void>();
  dispose = vi.fn<() => void>();
}

describe('PointerController', () => {
  let canvas: HTMLCanvasElement;
  let entity: TestEntity;

  beforeEach(() => {
    vi.clearAllMocks();
    raycastMocks.object = undefined;
    raycastMocks.intersectObjects.mockImplementation(() =>
      raycastMocks.object ? [{ object: raycastMocks.object }] : []
    );
    canvas = document.createElement('canvas');
    vi.spyOn(canvas, 'getBoundingClientRect').mockReturnValue({
      x: 0,
      y: 0,
      left: 0,
      top: 0,
      right: 100,
      bottom: 100,
      width: 100,
      height: 100,
      toJSON: () => ({})
    });
    entity = new TestEntity();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  function dispatch(type: string, clientX: number, clientY: number) {
    canvas.dispatchEvent(new MouseEvent(type, { clientX, clientY }));
  }

  it('notifies hover and click interactions, then removes all listeners', () => {
    raycastMocks.object = entity.object;
    const controller = new PointerController(canvas, new Object3D() as never, [entity]);
    const removeListener = vi.spyOn(canvas, 'removeEventListener');

    dispatch('pointermove', 10, 10);
    expect(entity.onPointerEnter).toHaveBeenCalledOnce();
    dispatch('click', 20, 15);
    expect(entity.onClick).toHaveBeenCalledOnce();

    controller.dispose();
    controller.dispose();
    expect(entity.onPointerLeave).toHaveBeenCalledOnce();
    expect(removeListener).toHaveBeenCalledTimes(3);
    dispatch('pointermove', 30, 30);
    expect(entity.onPointerEnter).toHaveBeenCalledOnce();
  });

  it('resets hover when the pointer leaves the canvas', () => {
    raycastMocks.object = entity.object;
    new PointerController(canvas, new Object3D() as never, [entity]);
    dispatch('pointermove', 10, 10);
    dispatch('pointerleave', 10, 10);

    expect(entity.onPointerEnter).toHaveBeenCalledOnce();
    expect(entity.onPointerLeave).toHaveBeenCalledOnce();
  });

  it('switches hover between entities and clears hover when a raycast misses', () => {
    const nextEntity = new TestEntity();
    const controller = new PointerController(canvas, new Object3D() as never, [entity, nextEntity]);

    raycastMocks.object = entity.object;
    dispatch('pointermove', 10, 10);
    raycastMocks.object = nextEntity.object;
    dispatch('pointermove', 20, 20);
    expect(entity.onPointerEnter).toHaveBeenCalledOnce();
    expect(entity.onPointerLeave).toHaveBeenCalledOnce();
    expect(nextEntity.onPointerEnter).toHaveBeenCalledOnce();
    expect(nextEntity.onPointerLeave).not.toHaveBeenCalled();

    raycastMocks.object = undefined;
    dispatch('pointermove', 30, 30);
    expect(nextEntity.onPointerLeave).toHaveBeenCalledOnce();
    controller.dispose();
  });

  it('does not raycast when the canvas has zero-size bounds', () => {
    vi.mocked(canvas.getBoundingClientRect).mockReturnValue({
      x: 0,
      y: 0,
      left: 0,
      top: 0,
      right: 0,
      bottom: 100,
      width: 0,
      height: 100,
      toJSON: () => ({})
    });
    const controller = new PointerController(canvas, new Object3D() as never, [entity]);

    dispatch('pointermove', 10, 10);

    expect(raycastMocks.setFromCamera).not.toHaveBeenCalled();
    expect(raycastMocks.intersectObjects).not.toHaveBeenCalled();
    expect(entity.onPointerEnter).not.toHaveBeenCalled();
    controller.dispose();
  });

  it('does not process pointer movement when disposed', () => {
    const addListener = vi.spyOn(canvas, 'addEventListener');
    const controller = new PointerController(canvas, new Object3D() as never, [entity]);
    const pointerMoveHandler = addListener.mock.calls.find(([type]) => type === 'pointermove')?.[1];

    controller.dispose();
    expect(pointerMoveHandler).toBeDefined();

    (pointerMoveHandler as EventListener)(
      new MouseEvent('pointermove', { clientX: 10, clientY: 10 })
    );

    expect(raycastMocks.setFromCamera).not.toHaveBeenCalled();
    expect(raycastMocks.intersectObjects).not.toHaveBeenCalled();
    expect(entity.onPointerEnter).not.toHaveBeenCalled();
  });

  it('does not call onClick when no entity is found', () => {
    const controller = new PointerController(canvas, new Object3D() as never, [entity]);
    raycastMocks.object = undefined;

    dispatch('click', 10, 10);

    expect(raycastMocks.setFromCamera).toHaveBeenCalledOnce();
    expect(raycastMocks.intersectObjects).toHaveBeenCalledOnce();
    expect(entity.onClick).not.toHaveBeenCalled();
    controller.dispose();
  });
});
