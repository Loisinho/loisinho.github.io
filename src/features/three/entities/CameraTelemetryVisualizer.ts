import {
  CameraHelper,
  Color,
  Group,
  Mesh,
  MeshBasicMaterial,
  SphereGeometry,
  Vector3,
  type PerspectiveCamera
} from 'three';

export class CameraTelemetryVisualizer {
  readonly object = new Group();
  private readonly cameraHelper: CameraHelper;
  private readonly positionMarker: Mesh<SphereGeometry, MeshBasicMaterial>;
  private readonly targetMarker: Mesh<SphereGeometry, MeshBasicMaterial>;
  private disposed = false;

  constructor(private readonly camera: PerspectiveCamera) {
    this.object.name = 'camera-telemetry-visualizer';

    this.cameraHelper = new CameraHelper(camera);
    this.cameraHelper.name = 'original-camera-helper';
    const blue = new Color('#2d89ff');
    const neutral = new Color('#888888');
    this.cameraHelper.setColors(blue, blue, neutral, neutral, neutral);
    this.object.add(this.cameraHelper);

    this.positionMarker = new Mesh(
      new SphereGeometry(0.04, 12, 8),
      new MeshBasicMaterial({ color: '#888888' })
    );
    this.positionMarker.name = 'original-camera-position';
    this.object.add(this.positionMarker);

    this.targetMarker = new Mesh(
      new SphereGeometry(0.04, 12, 8),
      new MeshBasicMaterial({ color: '#2d89ff' })
    );
    this.targetMarker.name = 'original-camera-target';
    this.object.add(this.targetMarker);

    this.setDebug(false);
  }

  setDebug(enabled: boolean) {
    if (this.disposed) {
      return;
    }

    this.object.visible = enabled;
  }

  update(target: Vector3) {
    if (this.disposed) {
      return;
    }

    this.camera.updateMatrixWorld(true);
    this.cameraHelper.update();
    this.positionMarker.position.copy(this.camera.position);
    this.targetMarker.position.copy(target);
  }

  dispose() {
    if (this.disposed) {
      return;
    }

    this.disposed = true;
    this.cameraHelper.geometry.dispose();
    const helperMaterials = Array.isArray(this.cameraHelper.material)
      ? this.cameraHelper.material
      : [this.cameraHelper.material];
    for (const material of helperMaterials) {
      material.dispose();
    }
    this.positionMarker.geometry.dispose();
    this.positionMarker.material.dispose();
    this.targetMarker.geometry.dispose();
    this.targetMarker.material.dispose();
    this.object.clear();
  }
}
