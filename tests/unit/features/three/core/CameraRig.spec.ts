import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const controlsMocks = vi.hoisted(() => ({
  instances: [] as Array<{
    enableDamping: boolean;
    enabled: boolean;
    target: {
      x: number;
      y: number;
      z: number;
      copy: (source: { x: number; y: number; z: number }) => void;
    };
    update: ReturnType<typeof vi.fn<() => void>>;
    dispose: ReturnType<typeof vi.fn<() => void>>;
  }>
}));

vi.mock('three/examples/jsm/controls/OrbitControls.js', () => ({
  OrbitControls: vi.fn<() => object>(function MockOrbitControls() {
    const controls = {
      enableDamping: false,
      enabled: true,
      target: {
        x: 0,
        y: 0,
        z: 0,
        copy(source: { x: number; y: number; z: number }) {
          this.x = source.x;
          this.y = source.y;
          this.z = source.z;
          return this;
        }
      },
      update: vi.fn<() => void>(),
      dispose: vi.fn<() => void>()
    };
    controlsMocks.instances.push(controls);
    return controls;
  })
}));

import { CameraRig } from '@/features/three/core/CameraRig';

describe('CameraRig', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    controlsMocks.instances.length = 0;
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('preserves primary camera transitions and independently switches debug navigation', () => {
    const rig = new CameraRig(document.createElement('canvas'));
    const primaryControls = controlsMocks.instances[0]!;
    const debugControls = controlsMocks.instances[1]!;

    expect(rig.camera.position.toArray()).toEqual([-4, 2, 8]);
    expect(rig.debugCamera.position.toArray()).toEqual([-4, 2, 8]);
    expect(primaryControls.enableDamping).toBe(true);
    expect(rig.activeCamera).toBe(rig.camera);
    expect(primaryControls.enabled).toBe(true);
    expect(debugControls.enabled).toBe(false);

    rig.transitionTo([2, 0, 6], 1);
    rig.update(0.5);
    expect(rig.camera.position.toArray()).toEqual([-1, 1, 7]);
    expect(primaryControls.update).toHaveBeenCalledOnce();
    expect(debugControls.update).not.toHaveBeenCalled();

    rig.update(0.5);
    expect(rig.camera.position.x).toBe(2);
    expect(rig.camera.position.z).toBe(6);
    expect(primaryControls.update).toHaveBeenCalledTimes(2);

    rig.camera.position.set(1, 2, 3);
    rig.camera.rotation.set(Math.PI / 2, Math.PI, -Math.PI / 4);
    Object.assign(rig.controls.target, { x: 4, y: 5, z: 6 });
    rig.debugCamera.position.set(-7, 8, 9);
    rig.debugCamera.rotation.set(0, 0, 0);
    rig.setDebug(true);
    expect(rig.activeCamera).toBe(rig.debugCamera);
    expect(primaryControls.enabled).toBe(false);
    expect(debugControls.enabled).toBe(true);
    expect(debugControls.target).toMatchObject({ x: 4, y: 5, z: 6 });
    const normalizedDirection = -1 / Math.sqrt(3);
    expect(rig.debugCamera.position.x).toBeCloseTo(1 + normalizedDirection + 0.4);
    expect(rig.debugCamera.position.y).toBeCloseTo(2 + normalizedDirection);
    expect(rig.debugCamera.position.z).toBeCloseTo(3 + normalizedDirection);
    rig.update(0.016);
    expect(debugControls.update).toHaveBeenCalledTimes(2);
    const telemetry = rig.getCameraTelemetry();
    expect(telemetry).toEqual({
      position: { x: 1, y: 2, z: 3 },
      orientation: { pitch: 90, yaw: 180, roll: -45 },
      target: { x: 4, y: 5, z: 6 }
    });
    expect(Object.isFrozen(telemetry)).toBe(true);
    expect(Object.isFrozen(telemetry.position)).toBe(true);
    expect(Object.isFrozen(telemetry.orientation)).toBe(true);
    expect(Object.isFrozen(telemetry.target)).toBe(true);
    expect(telemetry.position).not.toEqual({
      x: rig.debugCamera.position.x,
      y: rig.debugCamera.position.y,
      z: rig.debugCamera.position.z
    });

    rig.setDebug(false);
    expect(rig.activeCamera).toBe(rig.camera);
    expect(primaryControls.enabled).toBe(true);
    expect(debugControls.enabled).toBe(false);

    rig.dispose();
    expect(primaryControls.dispose).toHaveBeenCalledOnce();
    expect(debugControls.dispose).toHaveBeenCalledOnce();
  });

  it('immediately completes transitions with zero or negative durations', () => {
    const rig = new CameraRig(document.createElement('canvas'));

    for (const duration of [0, -1]) {
      const position: [number, number, number] = [duration, 3, 5];
      rig.transitionTo(position, duration);

      expect(rig.camera.position.toArray()).toEqual(position);
    }

    rig.dispose();
  });
});
