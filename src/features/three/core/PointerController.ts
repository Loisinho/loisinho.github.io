import { Raycaster, Vector2, type Camera } from 'three';

import type { BaseEntity } from '../entities/BaseEntity';

export class PointerController {
  private readonly raycaster = new Raycaster();
  private readonly pointer = new Vector2();
  private readonly entities: BaseEntity[];
  private hoveredEntity: BaseEntity | undefined;
  private disposed = false;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly camera: Camera,
    entities: BaseEntity[]
  ) {
    this.entities = entities;
    canvas.addEventListener('pointermove', this.handlePointerMove);
    canvas.addEventListener('click', this.handleClick);
    canvas.addEventListener('pointerleave', this.handlePointerLeave);
  }

  private readonly handlePointerMove = (event: PointerEvent) => {
    if (this.disposed) {
      return;
    }

    const entity = this.getEntityAt(event);
    if (entity !== this.hoveredEntity) {
      this.hoveredEntity?.onPointerLeave();
      entity?.onPointerEnter();
      this.hoveredEntity = entity;
    }
  };

  private readonly handleClick = (event: MouseEvent) => {
    const entity = this.getEntityAt(event);
    if (entity) {
      entity.onClick();
    }
  };

  private readonly handlePointerLeave = () => {
    this.hoveredEntity?.onPointerLeave();
    this.hoveredEntity = undefined;
  };

  private getEntityAt(event: Pick<MouseEvent, 'clientX' | 'clientY'>) {
    const bounds = this.canvas.getBoundingClientRect();
    if (bounds.width === 0 || bounds.height === 0) {
      return undefined;
    }

    this.pointer.set(
      ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
      -((event.clientY - bounds.top) / bounds.height) * 2 + 1
    );
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const objects = this.entities.map((entity) => entity.object);
    const intersection = this.raycaster.intersectObjects(objects, true)[0];
    if (!intersection) {
      return undefined;
    }

    return this.entities.find(
      (entity) =>
        entity.object === intersection.object || entity.object === intersection.object.parent
    );
  }

  dispose() {
    if (this.disposed) {
      return;
    }

    this.disposed = true;
    this.canvas.removeEventListener('pointermove', this.handlePointerMove);
    this.canvas.removeEventListener('click', this.handleClick);
    this.canvas.removeEventListener('pointerleave', this.handlePointerLeave);
    this.hoveredEntity?.onPointerLeave();
    this.hoveredEntity = undefined;
  }
}
