import { CameraRig } from '../core/CameraRig';
import { Engine } from '../core/Engine';
import { LightingRig } from '../core/LightingRig';
import { PointerController } from '../core/PointerController';
import { ContainerEntity } from '../entities/ContainerEntity';
import type { BaseEntity } from '../entities/BaseEntity';
import { StageFloor } from '../entities/StageFloor';

export interface CircuitBoardSceneOptions {
  reducedMotion?: boolean;
  debug?: boolean;
}

export class CircuitBoardSceneController {
  private readonly engine: Engine;
  private cameraRig: CameraRig | undefined;
  private lightingRig: LightingRig | undefined;
  private stageFloor: StageFloor | undefined;
  private pointerController: PointerController | undefined;
  private entities: BaseEntity[] = [];
  private disposed = false;

  constructor(
    canvas: HTMLCanvasElement,
    { reducedMotion = false, debug = false }: CircuitBoardSceneOptions = {}
  ) {
    this.engine = new Engine(canvas);

    try {
      this.cameraRig = new CameraRig(canvas);
      this.lightingRig = new LightingRig(this.engine.renderer, this.engine.scene);
      this.stageFloor = new StageFloor({ debug });
      this.engine.scene.add(this.stageFloor.object);
      const containerEntity = new ContainerEntity();
      containerEntity.object.position.y = 0.75;
      this.entities = [containerEntity];
      this.engine.scene.add(containerEntity.object);
      this.pointerController = new PointerController(canvas, this.cameraRig.camera, this.entities);
      this.engine.resize(1, 1, this.cameraRig.camera);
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

    this.engine.resize(width, height, this.cameraRig.camera);
  }

  setDebug(enabled: boolean) {
    if (this.disposed) {
      return;
    }

    this.stageFloor?.setDebug(enabled);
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
    for (const entity of this.entities) {
      entity.update(deltaTime);
    }
    this.engine.render(this.cameraRig.camera);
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
