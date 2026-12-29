import type { Object3D } from 'three';

export abstract class BaseEntity {
  abstract readonly object: Object3D;

  abstract dispose(): void;

  onPointerEnter() {}

  onPointerLeave() {}

  onClick() {}

  update(_deltaTime: number) {}
}
