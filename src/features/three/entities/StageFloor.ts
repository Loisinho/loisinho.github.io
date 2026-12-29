import { AxesHelper, GridHelper, Group, Mesh, MeshStandardMaterial, PlaneGeometry } from 'three';

export interface StageFloorOptions {
  debug?: boolean;
}

export class StageFloor {
  readonly object = new Group();
  private readonly floorMaterial = new MeshStandardMaterial({
    color: '#000000',
    roughness: 0.75,
    metalness: 0
  });
  private debugObjects: Group | undefined;
  private disposed = false;

  constructor({ debug = false }: StageFloorOptions = {}) {
    const floor = new Mesh(new PlaneGeometry(20, 20), this.floorMaterial);
    floor.name = 'stage-floor';
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.object.add(floor);

    this.setDebug(debug);
  }

  setDebug(enabled: boolean) {
    if (this.disposed || enabled === (this.debugObjects !== undefined)) {
      return;
    }

    if (enabled) {
      const helpers = new Group();
      const grid = new GridHelper(20, 20, '#888888', '#606060');
      grid.name = 'stage-grid';
      grid.position.y = 0.001;
      helpers.add(grid);

      const axes = new AxesHelper(5);
      axes.name = 'stage-axes';
      axes.position.y = 0.002;
      axes.setColors('#ff3653', '#8adb00', '#2d89ff');
      helpers.add(axes);

      this.debugObjects = helpers;
      this.object.add(helpers);
      return;
    }

    if (this.debugObjects) {
      this.object.remove(this.debugObjects);
      this.disposeObjects(this.debugObjects);
      this.debugObjects = undefined;
    }
  }

  setColor(color: string) {
    if (this.disposed) {
      return;
    }

    this.floorMaterial.color.set(color);
  }

  dispose() {
    if (this.disposed) {
      return;
    }

    this.disposed = true;
    if (this.debugObjects) {
      this.object.remove(this.debugObjects);
      this.disposeObjects(this.debugObjects);
      this.debugObjects = undefined;
    }
    this.disposeObjects(this.object);
    this.object.clear();
  }

  private disposeObjects(root: Group) {
    const geometries = new Set<object & { dispose: () => void }>();
    const materials = new Set<object & { dispose: () => void }>();

    root.traverse((object) => {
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
  }
}
