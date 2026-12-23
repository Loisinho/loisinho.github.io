import { BoxGeometry, Mesh, MeshStandardMaterial } from 'three';

import { BaseEntity } from './BaseEntity';

export class ContainerEntity extends BaseEntity {
  readonly object: Mesh<BoxGeometry, MeshStandardMaterial>;

  constructor() {
    super();
    this.object = new Mesh(
      new BoxGeometry(1.5, 1.5, 1.5),
      new MeshStandardMaterial({ color: '#ff5714', roughness: 0.35, metalness: 0.15 })
    );
  }

  update(deltaTime: number) {
    this.object.rotation.x += 0.3 * deltaTime;
    this.object.rotation.y += 0.6 * deltaTime;
  }

  dispose() {
    this.object.geometry.dispose();
    this.object.material.dispose();
  }
}
