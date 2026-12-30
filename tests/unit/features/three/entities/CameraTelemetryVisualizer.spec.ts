import { CameraHelper, Material, Mesh, PerspectiveCamera, Vector3 } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { CameraTelemetryVisualizer } from '@/features/three/entities/CameraTelemetryVisualizer';

describe('CameraTelemetryVisualizer', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('tracks the original camera and target and synchronizes debug visibility', () => {
    const camera = new PerspectiveCamera(45, 1, 0.1, 100);
    const visualizer = new CameraTelemetryVisualizer(camera);
    const helper = visualizer.object.getObjectByName('original-camera-helper') as CameraHelper;
    const helperUpdate = vi.spyOn(helper, 'update');
    const positionMarker = visualizer.object.getObjectByName('original-camera-position') as Mesh;
    const targetMarker = visualizer.object.getObjectByName('original-camera-target') as Mesh;
    const target = new Vector3(4, 5, 6);

    expect(visualizer.object.visible).toBe(false);
    visualizer.setDebug(true);
    camera.position.set(1, 2, 3);
    visualizer.update(target);

    expect(visualizer.object.visible).toBe(true);
    expect(helperUpdate).toHaveBeenCalledOnce();
    expect(positionMarker.position.toArray()).toEqual([1, 2, 3]);
    expect(targetMarker.position.toArray()).toEqual([4, 5, 6]);

    visualizer.setDebug(false);
    expect(visualizer.object.visible).toBe(false);
    visualizer.dispose();
  });

  it('disposes all helper and visual-aid resources once', () => {
    const visualizer = new CameraTelemetryVisualizer(new PerspectiveCamera());
    const helper = visualizer.object.getObjectByName('original-camera-helper') as CameraHelper;
    const positionMarker = visualizer.object.getObjectByName('original-camera-position') as Mesh;
    const targetMarker = visualizer.object.getObjectByName('original-camera-target') as Mesh;
    const resources = [
      helper.geometry,
      helper.material,
      positionMarker.geometry,
      positionMarker.material,
      targetMarker.geometry,
      targetMarker.material
    ].flatMap((resource) => (Array.isArray(resource) ? resource : [resource]));
    const disposals = resources.map((resource) => vi.spyOn(resource, 'dispose'));

    visualizer.dispose();
    visualizer.dispose();

    for (const dispose of disposals) {
      expect(dispose).toHaveBeenCalledOnce();
    }
    expect(visualizer.object.children).toHaveLength(0);
  });

  it('ignores updates and visibility changes after disposal', () => {
    const camera = new PerspectiveCamera();
    const visualizer = new CameraTelemetryVisualizer(camera);
    const helper = visualizer.object.getObjectByName('original-camera-helper') as CameraHelper;
    const helperUpdate = vi.spyOn(helper, 'update');
    const positionMarker = visualizer.object.getObjectByName('original-camera-position') as Mesh;
    const positionBeforeDispose = positionMarker.position.clone();

    visualizer.dispose();
    camera.position.set(1, 2, 3);
    visualizer.setDebug(true);
    visualizer.update(new Vector3(4, 5, 6));

    expect(visualizer.object.visible).toBe(false);
    expect(helperUpdate).not.toHaveBeenCalled();
    expect(positionMarker.position).toEqual(positionBeforeDispose);
    expect(visualizer.object.children).toHaveLength(0);
  });

  it('disposes all helper materials when camera helper has multiple materials', () => {
    const visualizer = new CameraTelemetryVisualizer(new PerspectiveCamera());
    const helper = visualizer.object.getObjectByName('original-camera-helper') as CameraHelper;
    const originalMaterial = helper.material as Material;
    const secondMaterial = originalMaterial.clone();
    Object.defineProperty(helper, 'material', {
      configurable: true,
      value: [originalMaterial, secondMaterial]
    });
    const originalMaterialDispose = vi.spyOn(originalMaterial, 'dispose');
    const secondMaterialDispose = vi.spyOn(secondMaterial, 'dispose');

    visualizer.dispose();

    expect(originalMaterialDispose).toHaveBeenCalledOnce();
    expect(secondMaterialDispose).toHaveBeenCalledOnce();
    expect(visualizer.object.children).toHaveLength(0);
  });
});
