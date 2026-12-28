import { AxesHelper, GridHelper, Group, Mesh, MeshStandardMaterial, PlaneGeometry } from 'three';

export interface StageFloorOptions {
  debug?: boolean;
}

export class StageFloor {
  readonly object = new Group();
  private disposed = false;

  constructor({ debug = false }: StageFloorOptions = {}) {
    const floor = new Mesh(
      new PlaneGeometry(20, 20),
      new MeshStandardMaterial({ color: '#deded5', roughness: 0.75, metalness: 0 })
    );
    floor.name = 'stage-floor';
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.object.add(floor);

    if (debug) {
      const grid = new GridHelper(20, 20);
      grid.name = 'stage-grid';
      grid.position.y = 0.001;
      this.object.add(grid);

      const axes = new AxesHelper(5);
      axes.name = 'stage-axes';
      axes.position.y = 0.002;
      this.object.add(axes);
    }
  }

  dispose() {
    if (this.disposed) {
      return;
    }

    this.disposed = true;
    const geometries = new Set<object & { dispose: () => void }>();
    const materials = new Set<object & { dispose: () => void }>();

    this.object.traverse((object) => {
      if (
        !(object instanceof Mesh) &&
        !(object instanceof GridHelper) &&
        !(object instanceof AxesHelper)
      ) {
        return;
      }

      geometries.add(object.geometry);
      const objectMaterials = Array.isArray(object.material) ? object.material : [object.material];
      for (const material of objectMaterials) {
        materials.add(material);
      }
    });

    for (const geometry of geometries) {
      geometry.dispose();
    }
    for (const material of materials) {
      material.dispose();
    }
    this.object.clear();
  }
}
