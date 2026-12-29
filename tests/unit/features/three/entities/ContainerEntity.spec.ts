import { afterEach, describe, expect, it, vi } from 'vitest';

import { ContainerEntity } from '@/features/three/entities/ContainerEntity';

describe('ContainerEntity', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('supports the inherited no-op update and disposes its geometry and material', () => {
    const entity = new ContainerEntity();
    const geometryDispose = vi.spyOn(entity.object.geometry, 'dispose');
    const materialDispose = vi.spyOn(entity.object.material, 'dispose');

    const rotationX = entity.object.rotation.x;
    const rotationY = entity.object.rotation.y;
    expect(() => entity.update(0.5)).not.toThrow();
    expect(entity.object.rotation.x).toBe(rotationX);
    expect(entity.object.rotation.y).toBe(rotationY);

    entity.dispose();
    expect(geometryDispose).toHaveBeenCalledOnce();
    expect(materialDispose).toHaveBeenCalledOnce();
  });
});
