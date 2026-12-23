import { afterEach, describe, expect, it, vi } from 'vitest';

import { ContainerEntity } from '@/features/three/entities/ContainerEntity';

describe('ContainerEntity', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('rotates the orange sample at a time-based rate and disposes its geometry and material', () => {
    const entity = new ContainerEntity();
    const geometryDispose = vi.spyOn(entity.object.geometry, 'dispose');
    const materialDispose = vi.spyOn(entity.object.material, 'dispose');

    expect(entity.object.material.color.getHexString()).toBe('ff5714');
    entity.update(0.5);
    expect(entity.object.rotation.x).toBeCloseTo(0.15);
    expect(entity.object.rotation.y).toBeCloseTo(0.3);

    entity.dispose();
    expect(geometryDispose).toHaveBeenCalledOnce();
    expect(materialDispose).toHaveBeenCalledOnce();
  });
});
