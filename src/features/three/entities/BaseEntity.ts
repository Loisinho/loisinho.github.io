import type { Object3D } from 'three';

export abstract class BaseEntity {
  abstract readonly object: Object3D;

  abstract update(deltaTime: number): void;
  abstract dispose(): void;

  onPointerEnter() {}

  onPointerLeave() {}

  onClick() {}

  onDrag(_deltaX: number, _deltaY: number) {}
}
