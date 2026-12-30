import { PerspectiveCamera, Vector3 } from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export interface CameraTelemetryVector3 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

export interface CameraTelemetryOrientation {
  readonly pitch: number;
  readonly yaw: number;
  readonly roll: number;
}

export interface CameraTelemetry {
  readonly position: CameraTelemetryVector3;
  readonly target: CameraTelemetryVector3;
  readonly orientation: CameraTelemetryOrientation;
}

export class CameraRig {
  readonly camera: PerspectiveCamera;
  readonly controls: OrbitControls;
  readonly debugCamera: PerspectiveCamera;
  readonly debugControls: OrbitControls;

  private debugEnabled = false;
  private readonly debugDirection = new Vector3();
  private readonly debugOffset = new Vector3(0.4, 0, 0);

  private transition:
    | {
        from: [number, number, number];
        to: [number, number, number];
        elapsed: number;
        duration: number;
      }
    | undefined;

  constructor(canvas: HTMLCanvasElement) {
    this.camera = this.createCamera();
    this.camera.position.set(-4, 2, 8);
    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableDamping = true;

    this.debugCamera = this.createCamera();
    this.debugCamera.position.copy(this.camera.position);
    this.debugControls = new OrbitControls(this.debugCamera, canvas);
    this.debugControls.enableDamping = true;
    this.debugControls.enabled = false;
  }

  get activeCamera() {
    return this.debugEnabled ? this.debugCamera : this.camera;
  }

  private createCamera(): PerspectiveCamera {
    const camera = new PerspectiveCamera(45, 1, 0.1, 100);
    camera.rotation.order = 'YXZ';
    return camera;
  }

  setDebug(enabled: boolean) {
    this.debugEnabled = enabled;
    this.controls.enabled = !enabled;
    this.debugControls.enabled = enabled;

    if (enabled) {
      this.debugControls.target.copy(this.controls.target);
      this.debugDirection.subVectors(this.camera.position, this.controls.target).normalize();
      this.debugCamera.position
        .copy(this.camera.position)
        .addScaledVector(this.debugDirection, 1)
        .add(this.debugOffset);
      this.debugControls.update();
    }
  }

  getCameraTelemetry(): CameraTelemetry {
    const { x, y, z } = this.camera.position;
    const { x: pitch, y: yaw, z: roll } = this.camera.rotation;
    const degrees = 180 / Math.PI;

    return Object.freeze({
      position: Object.freeze({ x, y, z }),
      target: Object.freeze({
        x: this.controls.target.x,
        y: this.controls.target.y,
        z: this.controls.target.z
      }),
      orientation: Object.freeze({
        pitch: pitch * degrees,
        yaw: yaw * degrees,
        roll: roll * degrees
      })
    });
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

    if (this.debugEnabled) {
      this.debugControls.update();
    } else {
      this.controls.update();
    }
  }

  dispose() {
    this.transition = undefined;
    this.controls.dispose();
    this.debugControls.dispose();
  }
}
