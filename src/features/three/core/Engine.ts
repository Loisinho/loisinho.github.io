import { Scene, WebGLRenderer, type PerspectiveCamera } from 'three';

export class Engine {
  readonly renderer: WebGLRenderer;
  readonly scene: Scene;

  private animationFrame: number | undefined;
  private lastFrameTime: number | undefined;
  private disposed = false;

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.scene = new Scene();
  }

  resize(width: number, height: number, camera: PerspectiveCamera) {
    if (this.disposed) {
      return;
    }

    const sceneWidth = Math.max(width, 1);
    const sceneHeight = Math.max(height, 1);
    camera.aspect = sceneWidth / sceneHeight;
    camera.updateProjectionMatrix();
    this.renderer.setSize(sceneWidth, sceneHeight, false);
    this.renderer.render(this.scene, camera);
  }

  render(camera: PerspectiveCamera) {
    if (!this.disposed) {
      this.renderer.render(this.scene, camera);
    }
  }

  start(animate: (deltaTime: number) => void, reducedMotion: boolean) {
    if (this.disposed) {
      return;
    }

    if (reducedMotion) {
      return;
    }

    const tick = (time: number) => {
      if (this.disposed) {
        return;
      }

      const deltaTime =
        this.lastFrameTime === undefined ? 0 : Math.min((time - this.lastFrameTime) / 1000, 0.1);
      this.lastFrameTime = time;
      animate(deltaTime);
      this.animationFrame = window.requestAnimationFrame(tick);
    };

    this.animationFrame = window.requestAnimationFrame(tick);
  }

  dispose() {
    if (this.disposed) {
      return;
    }

    this.disposed = true;
    if (this.animationFrame !== undefined) {
      window.cancelAnimationFrame(this.animationFrame);
      this.animationFrame = undefined;
    }
    this.scene.environment = null;
    this.scene.clear();
    this.renderer.dispose();
  }
}
