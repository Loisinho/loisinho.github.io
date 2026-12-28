import { AxesHelper, GridHelper, Mesh, MeshStandardMaterial, PlaneGeometry } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { StageFloor } from '@/features/three/entities/StageFloor';

describe('StageFloor', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('creates a horizontal deded5 plane and no debug helpers by default', () => {
    const floor = new StageFloor();
    const plane = floor.object.getObjectByName('stage-floor');

    expect(plane).toBeInstanceOf(Mesh);
    expect((plane as Mesh).geometry).toBeInstanceOf(PlaneGeometry);
    expect((plane as Mesh).material).toBeInstanceOf(MeshStandardMaterial);
    expect(((plane as Mesh).material as MeshStandardMaterial).color.getHexString()).toBe('deded5');
    expect(plane?.rotation.x).toBe(-Math.PI / 2);
    expect(floor.object.getObjectByName('stage-grid')).toBeUndefined();
    expect(floor.object.getObjectByName('stage-axes')).toBeUndefined();

    floor.dispose();
  });

  it('adds grid and axis helpers only when debug is enabled', () => {
    const floor = new StageFloor({ debug: true });

    expect(floor.object.getObjectByName('stage-grid')).toBeInstanceOf(GridHelper);
    expect(floor.object.getObjectByName('stage-axes')).toBeInstanceOf(AxesHelper);

    floor.dispose();
  });

  it('toggles debug helpers and updates the floor color at runtime', () => {
    const floor = new StageFloor();
    const material = (floor.object.getObjectByName('stage-floor') as Mesh)
      .material as MeshStandardMaterial;

    floor.setDebug(true);
    expect(floor.object.getObjectByName('stage-grid')).toBeInstanceOf(GridHelper);
    expect(floor.object.getObjectByName('stage-axes')).toBeInstanceOf(AxesHelper);

    floor.setColor('#123456');
    expect(material.color.getHexString()).toBe('123456');

    floor.setDebug(false);
    expect(floor.object.getObjectByName('stage-grid')).toBeUndefined();
    expect(floor.object.getObjectByName('stage-axes')).toBeUndefined();

    floor.dispose();
  });

  it('disposes floor and debug resources once', () => {
    const floor = new StageFloor({ debug: true });
    const disposables: Array<{ dispose: ReturnType<typeof vi.fn> }> = [];

    floor.object.traverse((object) => {
      if ('geometry' in object) {
        const resource = object as { geometry: { dispose: () => void } };
        const geometryDispose = vi.spyOn(resource.geometry, 'dispose');
        disposables.push({ dispose: vi.mocked(geometryDispose) });
      }
    });

    floor.dispose();
    floor.dispose();

    for (const disposable of disposables) {
      expect(disposable.dispose).toHaveBeenCalledOnce();
    }
    expect(floor.object.children).toHaveLength(0);
  });
});
