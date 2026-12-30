import type { CameraTelemetry } from '../core/CameraRig';
import { CameraRig } from '../core/CameraRig';
import { Engine } from '../core/Engine';
import { LightingRig } from '../core/LightingRig';
import { PointerController } from '../core/PointerController';
import type { BaseEntity } from '../entities/BaseEntity';
import { CameraTelemetryVisualizer } from '../entities/CameraTelemetryVisualizer';
import { ContainerEntity } from '../entities/ContainerEntity';
import { StageFloor } from '../entities/StageFloor';

export interface CircuitBoardSceneOptions {
  reducedMotion?: boolean;
  debug?: boolean;
  debugCamera?: boolean;
}

export class CircuitBoardSceneController {
  private readonly engine: Engine;
  private readonly canvas: HTMLCanvasElement;
  private cameraRig: CameraRig | undefined;
  private cameraTelemetryVisualizer: CameraTelemetryVisualizer | undefined;
  private lightingRig: LightingRig | undefined;
  private stageFloor: StageFloor | undefined;
  private pointerController: PointerController | undefined;
  private entities: BaseEntity[] = [];
  private disposed = false;
  private debugEnabled = false;
  private debugCameraEnabled = false;
  private width = 1;
  private height = 1;

  constructor(
    canvas: HTMLCanvasElement,
    { reducedMotion = false, debug = false, debugCamera = false }: CircuitBoardSceneOptions = {}
  ) {
    this.canvas = canvas;
    this.engine = new Engine(canvas);

    try {
      this.cameraRig = new CameraRig(canvas);
      this.debugCameraEnabled = debugCamera;
      this.cameraRig.setDebug(debugCamera);
      this.debugEnabled = debug;
      this.cameraTelemetryVisualizer = new CameraTelemetryVisualizer(this.cameraRig.camera);
      this.cameraTelemetryVisualizer.setDebug(debug);
      this.engine.scene.add(this.cameraTelemetryVisualizer.object);
      this.cameraTelemetryVisualizer.update(this.cameraRig.controls.target);
      this.lightingRig = new LightingRig(this.engine.renderer, this.engine.scene);
      this.stageFloor = new StageFloor({ debug });
      this.engine.scene.add(this.stageFloor.object);
      const containerEntity = new ContainerEntity();
      containerEntity.object.position.y = 0.75;
      this.entities = [containerEntity];
      this.engine.scene.add(containerEntity.object);
      this.pointerController = new PointerController(
        canvas,
        this.cameraRig.activeCamera,
        this.entities
      );
      this.engine.resize(this.width, this.height, this.cameraRig.activeCamera);
      this.engine.start((deltaTime) => this.update(deltaTime), reducedMotion);
    } catch (error) {
      this.dispose();
      throw error;
    }
  }

  resize(width: number, height: number) {
    if (this.disposed || !this.cameraRig) {
      return;
    }

    this.width = Math.max(width, 1);
    this.height = Math.max(height, 1);
    this.engine.resize(this.width, this.height, this.cameraRig.activeCamera);
  }

  setDebug(enabled: boolean) {
    if (this.disposed) {
      return;
    }

    if (this.debugEnabled === enabled) {
      return;
    }

    this.debugEnabled = enabled;
    this.cameraTelemetryVisualizer?.setDebug(enabled);
    this.stageFloor?.setDebug(enabled);
  }

  setDebugCamera(enabled: boolean) {
    if (this.disposed) {
      return;
    }

    if (this.debugCameraEnabled === enabled) {
      return;
    }

    this.debugCameraEnabled = enabled;
    this.cameraRig?.setDebug(enabled);
    if (this.cameraRig && this.entities.length > 0) {
      this.pointerController?.dispose();
      this.pointerController = new PointerController(
        this.canvas,
        this.cameraRig.activeCamera,
        this.entities
      );
      this.engine.resize(this.width, this.height, this.cameraRig.activeCamera);
    }
  }

  getCameraTelemetry(): CameraTelemetry | undefined {
    return this.cameraRig?.getCameraTelemetry();
  }

  setFloorColor(color: string) {
    if (this.disposed) {
      return;
    }

    this.stageFloor?.setColor(color);
  }

  private update(deltaTime: number) {
    if (this.disposed || !this.cameraRig) {
      return;
    }

    this.cameraRig.update(deltaTime);
    this.cameraTelemetryVisualizer?.update(this.cameraRig.controls.target);
    for (const entity of this.entities) {
      entity.update(deltaTime);
    }
    this.engine.render(this.cameraRig.activeCamera);
  }

  dispose() {
    if (this.disposed) {
      return;
    }

    this.disposed = true;
    this.pointerController?.dispose();
    for (const entity of this.entities) {
      this.engine.scene.remove(entity.object);
      entity.dispose();
    }
    this.entities = [];
    if (this.cameraTelemetryVisualizer) {
      this.engine.scene.remove(this.cameraTelemetryVisualizer.object);
      this.cameraTelemetryVisualizer.dispose();
      this.cameraTelemetryVisualizer = undefined;
    }
    if (this.lightingRig) {
      this.lightingRig.dispose(this.engine.scene);
    }
    if (this.stageFloor) {
      this.engine.scene.remove(this.stageFloor.object);
      this.stageFloor.dispose();
      this.stageFloor = undefined;
    }
    this.cameraRig?.dispose();
    this.engine.dispose();
  }
}
