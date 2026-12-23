import { AmbientLight, DirectionalLight, PMREMGenerator, Scene, WebGLRenderer } from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export class LightingRig {
  private environmentGenerator: PMREMGenerator | undefined;
  private environmentTarget: ReturnType<PMREMGenerator['fromScene']> | undefined;
  private environmentScene: RoomEnvironment | undefined;
  private ambientLight: AmbientLight | undefined;
  private directionalLight: DirectionalLight | undefined;
  private disposed = false;

  constructor(renderer: WebGLRenderer, scene: Scene) {
    let environmentGenerator: PMREMGenerator | undefined;
    let environmentTarget: ReturnType<PMREMGenerator['fromScene']> | undefined;
    let environmentScene: RoomEnvironment | undefined;
    let ambientLight: AmbientLight | undefined;
    let directionalLight: DirectionalLight | undefined;

    try {
      environmentGenerator = new PMREMGenerator(renderer);
      environmentScene = new RoomEnvironment();
      environmentTarget = environmentGenerator.fromScene(environmentScene);
      scene.environment = environmentTarget.texture;

      ambientLight = new AmbientLight(0xffffff, 1.5);
      scene.add(ambientLight);
      directionalLight = new DirectionalLight(0xffffff, 2);
      directionalLight.position.set(2, 3, 4);
      scene.add(directionalLight);
    } catch (error) {
      if (environmentTarget && scene.environment === environmentTarget.texture) {
        scene.environment = null;
      }
      if (ambientLight) {
        scene.remove(ambientLight);
      }
      if (directionalLight) {
        scene.remove(directionalLight);
      }
      environmentTarget?.dispose();
      environmentScene?.dispose();
      environmentGenerator?.dispose();
      throw error;
    }

    this.environmentGenerator = environmentGenerator;
    this.environmentTarget = environmentTarget;
    this.environmentScene = environmentScene;
    this.ambientLight = ambientLight;
    this.directionalLight = directionalLight;
  }

  dispose(scene: Scene) {
    if (this.disposed) {
      return;
    }

    this.disposed = true;
    const environmentTarget = this.environmentTarget;
    if (environmentTarget && scene.environment === environmentTarget.texture) {
      scene.environment = null;
    }
    if (this.ambientLight) {
      scene.remove(this.ambientLight);
      this.ambientLight = undefined;
    }
    if (this.directionalLight) {
      scene.remove(this.directionalLight);
      this.directionalLight = undefined;
    }
    environmentTarget?.dispose();
    this.environmentTarget = undefined;
    this.environmentScene?.dispose();
    this.environmentScene = undefined;
    this.environmentGenerator?.dispose();
    this.environmentGenerator = undefined;
  }
}
