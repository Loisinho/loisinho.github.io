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
  onDrag = vi.fn<(deltaX: number, deltaY: number) => void>();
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

  it('notifies hover and click interactions, supports dragging, then removes all listeners', () => {
    raycastMocks.object = entity.object;
    const controller = new PointerController(canvas, new Object3D() as never, [entity]);
    const removeListener = vi.spyOn(canvas, 'removeEventListener');

    dispatch('pointermove', 10, 10);
    expect(entity.onPointerEnter).toHaveBeenCalledOnce();
    dispatch('pointerdown', 10, 10);
    dispatch('pointermove', 20, 15);
    expect(entity.onDrag).toHaveBeenCalledWith(10, 5);
    expect(entity.object.position.x).toBeCloseTo(0.1);
    expect(entity.object.position.y).toBeCloseTo(-0.05);
    dispatch('pointerup', 20, 15);
    expect(entity.onClick).toHaveBeenCalledOnce();

    controller.dispose();
    controller.dispose();
    expect(entity.onPointerLeave).toHaveBeenCalledOnce();
    expect(removeListener).toHaveBeenCalledTimes(5);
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
});
