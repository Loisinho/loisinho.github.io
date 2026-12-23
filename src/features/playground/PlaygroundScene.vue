<script setup lang="ts">
import {
  AmbientLight,
  BoxGeometry,
  DirectionalLight,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  Scene,
  WebGLRenderer
} from 'three';
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';

const { t } = useI18n();
const container = ref<HTMLDivElement | null>(null);
const canvas = ref<HTMLCanvasElement | null>(null);
const hasError = ref(false);

let renderer: WebGLRenderer | undefined;
let scene: Scene | undefined;
let camera: PerspectiveCamera | undefined;
let geometry: BoxGeometry | undefined;
let material: MeshStandardMaterial | undefined;
let sampleMesh: Mesh<BoxGeometry, MeshStandardMaterial> | undefined;
let resizeObserver: ResizeObserver | undefined;
let animationFrame: number | undefined;
let usesWindowResize = false;

function renderScene() {
  if (renderer && scene && camera) {
    renderer.render(scene, camera);
  }
}

function resizeScene() {
  if (!renderer || !camera || !container.value) {
    return;
  }

  const { width, height } = container.value.getBoundingClientRect();
  const sceneWidth = Math.max(width, 1);
  const sceneHeight = Math.max(height, 1);

  camera.aspect = sceneWidth / sceneHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(sceneWidth, sceneHeight, false);
  renderScene();
}

function animate() {
  if (!sampleMesh) {
    return;
  }

  sampleMesh.rotation.x += 0.005;
  sampleMesh.rotation.y += 0.01;
  renderScene();
  animationFrame = window.requestAnimationFrame(animate);
}

onMounted(() => {
  if (!canvas.value) {
    return;
  }

  try {
    renderer = new WebGLRenderer({ canvas: canvas.value, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    scene = new Scene();
    camera = new PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.z = 4;

    geometry = new BoxGeometry(1.5, 1.5, 1.5);
    material = new MeshStandardMaterial({ color: '#ff5714', roughness: 0.35, metalness: 0.15 });
    sampleMesh = new Mesh(geometry, material);
    scene.add(sampleMesh);
    scene.add(new AmbientLight(0xffffff, 1.5));

    const keyLight = new DirectionalLight(0xffffff, 2);
    keyLight.position.set(2, 3, 4);
    scene.add(keyLight);

    if (container.value && typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(resizeScene);
      resizeObserver.observe(container.value);
    } else {
      window.addEventListener('resize', resizeScene);
      usesWindowResize = true;
    }

    resizeScene();

    const prefersReducedMotion =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    if (!prefersReducedMotion) {
      animationFrame = window.requestAnimationFrame(animate);
    }
  } catch {
    hasError.value = true;
  }
});

onBeforeUnmount(() => {
  if (animationFrame !== undefined) {
    window.cancelAnimationFrame(animationFrame);
  }

  resizeObserver?.disconnect();

  if (usesWindowResize) {
    window.removeEventListener('resize', resizeScene);
  }

  geometry?.dispose();
  material?.dispose();
  renderer?.dispose();
});
</script>

<template>
  <div
    ref="container"
    class="aspect-video w-full overflow-hidden rounded-xl border border-(--color-border) bg-(--color-background-soft)"
  >
    <canvas
      v-if="!hasError"
      ref="canvas"
      :aria-label="t('playground.sceneLabel')"
      class="block size-full"
      role="img"
    />
    <p
      v-else
      class="flex size-full items-center justify-center p-6 text-center text-(--color-text-secondary)"
      role="alert"
    >
      {{ t('playground.webglError') }}
    </p>
  </div>
</template>
