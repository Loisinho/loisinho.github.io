import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const controlsMocks = vi.hoisted(() => ({
  update: vi.fn<() => void>(),
  dispose: vi.fn<() => void>()
}));

vi.mock('three/examples/jsm/controls/OrbitControls.js', () => ({
  OrbitControls: vi.fn<() => object>(function MockOrbitControls() {
    return { enableDamping: false, update: controlsMocks.update, dispose: controlsMocks.dispose };
  })
}));

import { CameraRig } from '@/features/three/core/CameraRig';

describe('CameraRig', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('transitions camera position, updates controls, and disposes them', () => {
    const rig = new CameraRig(document.createElement('canvas'));
    expect(rig.camera.position.z).toBe(4);
    expect(rig.controls.enableDamping).toBe(true);

    rig.transitionTo([2, 0, 6], 1);
    rig.update(0.5);
    expect(rig.camera.position.x).toBeCloseTo(1);
    expect(rig.camera.position.z).toBeCloseTo(5);
    expect(controlsMocks.update).toHaveBeenCalledOnce();

    rig.update(0.5);
    expect(rig.camera.position.x).toBe(2);
    expect(rig.camera.position.z).toBe(6);
    rig.dispose();
    expect(controlsMocks.dispose).toHaveBeenCalledOnce();
  });
});
