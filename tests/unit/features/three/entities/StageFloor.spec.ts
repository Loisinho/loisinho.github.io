import { AxesHelper, GridHelper, Mesh, MeshStandardMaterial, PlaneGeometry } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { StageFloor } from '@/features/three/entities/StageFloor';

describe('StageFloor', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('creates a horizontal 000000 plane and no debug helpers by default', () => {
    const floor = new StageFloor();
    const plane = floor.object.getObjectByName('stage-floor');

    expect(plane).toBeInstanceOf(Mesh);
    expect((plane as Mesh).geometry).toBeInstanceOf(PlaneGeometry);
    expect((plane as Mesh).material).toBeInstanceOf(MeshStandardMaterial);
    expect(((plane as Mesh).material as MeshStandardMaterial).color.getHexString()).toBe('000000');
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

    const grid = floor.object.getObjectByName('stage-grid') as GridHelper;
    const axes = floor.object.getObjectByName('stage-axes') as AxesHelper;
    const helperResources = [grid.geometry, axes.geometry];
    const helperMaterials = [grid.material, axes.material].flatMap((resource) =>
      Array.isArray(resource) ? resource : [resource]
    );
    const helperDisposals = [...helperResources, ...helperMaterials].map((resource) =>
      vi.spyOn(resource, 'dispose')
    );

    floor.setDebug(false);
    expect(floor.object.getObjectByName('stage-grid')).toBeUndefined();
    expect(floor.object.getObjectByName('stage-axes')).toBeUndefined();
    for (const dispose of helperDisposals) {
      expect(dispose).toHaveBeenCalledOnce();
    }

    floor.dispose();
    floor.setColor('#789abc');

    expect(material.color.getHexString()).toBe('123456');
  });

  it('disposes floor and debug resources once', () => {
    const floor = new StageFloor({ debug: true });
    const geometryDisposals: Array<{ dispose: ReturnType<typeof vi.fn> }> = [];
    const materialDisposals: Array<{ dispose: ReturnType<typeof vi.fn> }> = [];

    floor.object.traverse((object) => {
      if ('geometry' in object) {
        const resource = object as { geometry: { dispose: () => void } };
        const geometryDispose = vi.spyOn(resource.geometry, 'dispose');
        geometryDisposals.push({ dispose: vi.mocked(geometryDispose) });
      }
      if ('material' in object) {
        const resource = object as {
          material: { dispose: () => void } | Array<{ dispose: () => void }>;
        };
        const materials = Array.isArray(resource.material)
          ? resource.material
          : [resource.material];
        for (const material of materials) {
          const materialDispose = vi.spyOn(material, 'dispose');
          materialDisposals.push({ dispose: vi.mocked(materialDispose) });
        }
      }
    });

    floor.dispose();
    floor.dispose();

    for (const disposal of [...geometryDisposals, ...materialDisposals]) {
      expect(disposal.dispose).toHaveBeenCalledOnce();
    }
    expect(floor.object.children).toHaveLength(0);
  });

  it('disposes objects with multiple materials', () => {
    const floor = new StageFloor();
    const geometry = new PlaneGeometry(1, 1);
    const materials = [
      new MeshStandardMaterial({ color: '#ff0000' }),
      new MeshStandardMaterial({ color: '#00ff00' })
    ];
    const mesh = new Mesh(geometry, materials);
    floor.object.add(mesh);
    const geometryDispose = vi.spyOn(geometry, 'dispose');
    const materialDisposals = materials.map((material) => vi.spyOn(material, 'dispose'));

    floor.dispose();

    expect(geometryDispose).toHaveBeenCalledOnce();
    for (const dispose of materialDisposals) {
      expect(dispose).toHaveBeenCalledOnce();
    }
  });
});
