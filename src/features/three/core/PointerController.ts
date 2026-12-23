import { Raycaster, Vector2, type Camera, type Object3D } from 'three';

import type { BaseEntity } from '../entities/BaseEntity';

export class PointerController {
  private readonly raycaster = new Raycaster();
  private readonly pointer = new Vector2();
  private readonly entities: BaseEntity[];
  private hoveredEntity: BaseEntity | undefined;
  private draggedEntity: BaseEntity | undefined;
  private lastPointer = { x: 0, y: 0 };
  private disposed = false;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly camera: Camera,
    entities: BaseEntity[]
  ) {
    this.entities = entities;
    canvas.addEventListener('pointermove', this.handlePointerMove);
    canvas.addEventListener('pointerdown', this.handlePointerDown);
    canvas.addEventListener('pointerup', this.handlePointerUp);
    canvas.addEventListener('pointercancel', this.handlePointerCancel);
    canvas.addEventListener('pointerleave', this.handlePointerLeave);
  }

  private readonly handlePointerMove = (event: PointerEvent) => {
    if (this.disposed) {
      return;
    }

    if (this.draggedEntity) {
      const deltaX = event.clientX - this.lastPointer.x;
      const deltaY = event.clientY - this.lastPointer.y;
      this.draggedEntity.onDrag(deltaX, deltaY);
      const object = this.draggedEntity.object as Object3D & {
        position: { x: number; y: number };
      };
      object.position.x += deltaX * 0.01;
      object.position.y -= deltaY * 0.01;
    } else {
      const entity = this.getEntityAt(event);
      if (entity !== this.hoveredEntity) {
        this.hoveredEntity?.onPointerLeave();
        entity?.onPointerEnter();
        this.hoveredEntity = entity;
      }
    }

    this.lastPointer = { x: event.clientX, y: event.clientY };
  };

  private readonly handlePointerDown = (event: PointerEvent) => {
    this.lastPointer = { x: event.clientX, y: event.clientY };
    this.draggedEntity = this.getEntityAt(event);
  };

  private readonly handlePointerUp = (event: PointerEvent) => {
    const entity = this.getEntityAt(event);
    if (this.draggedEntity && this.draggedEntity === entity) {
      this.draggedEntity.onClick();
    }
    this.draggedEntity = undefined;
  };

  private readonly handlePointerCancel = () => {
    this.draggedEntity = undefined;
  };

  private readonly handlePointerLeave = () => {
    this.hoveredEntity?.onPointerLeave();
    this.hoveredEntity = undefined;
    this.draggedEntity = undefined;
  };

  private getEntityAt(event: PointerEvent) {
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
    this.canvas.removeEventListener('pointerdown', this.handlePointerDown);
    this.canvas.removeEventListener('pointerup', this.handlePointerUp);
    this.canvas.removeEventListener('pointercancel', this.handlePointerCancel);
    this.canvas.removeEventListener('pointerleave', this.handlePointerLeave);
    this.hoveredEntity?.onPointerLeave();
    this.hoveredEntity = undefined;
    this.draggedEntity = undefined;
  }
}
