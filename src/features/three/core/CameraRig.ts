import { PerspectiveCamera } from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export class CameraRig {
  readonly camera: PerspectiveCamera;
  readonly controls: OrbitControls;

  private transition:
    | {
        from: [number, number, number];
        to: [number, number, number];
        elapsed: number;
        duration: number;
      }
    | undefined;

  constructor(canvas: HTMLCanvasElement) {
    this.camera = new PerspectiveCamera(45, 1, 0.1, 100);
    this.camera.position.z = 4;
    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableDamping = true;
  }

  transitionTo(position: [number, number, number], duration = 0.5) {
    this.transition = {
      from: [this.camera.position.x, this.camera.position.y, this.camera.position.z],
      to: position,
      elapsed: 0,
      duration: Math.max(duration, 0)
    };

    if (this.transition.duration === 0) {
      this.camera.position.set(...position);
      this.transition = undefined;
    }
  }

  update(deltaTime: number) {
    const transition = this.transition;
    if (transition) {
      transition.elapsed += deltaTime;
      const progress = Math.min(transition.elapsed / transition.duration, 1);
      const easedProgress = progress * progress * (3 - 2 * progress);

      this.camera.position.set(
        transition.from[0] + (transition.to[0] - transition.from[0]) * easedProgress,
        transition.from[1] + (transition.to[1] - transition.from[1]) * easedProgress,
        transition.from[2] + (transition.to[2] - transition.from[2]) * easedProgress
      );

      if (progress === 1) {
        this.transition = undefined;
      }
    }

    this.controls.update();
  }

  dispose() {
    this.transition = undefined;
    this.controls.dispose();
  }
}
