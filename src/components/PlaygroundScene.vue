<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';

import { CircuitBoardSceneController } from '@/features/three/scene/CircuitBoardSceneController';

const { t } = useI18n();
const container = ref<HTMLDivElement | null>(null);
const canvas = ref<HTMLCanvasElement | null>(null);
const hasError = ref(false);

let sceneController: CircuitBoardSceneController | undefined;
let resizeObserver: ResizeObserver | undefined;
let usesWindowResize = false;

function resizeScene() {
  if (!sceneController || !container.value) {
    return;
  }

  const { width, height } = container.value.getBoundingClientRect();
  sceneController.resize(Math.max(width, 1), Math.max(height, 1));
}

onMounted(() => {
  if (!canvas.value) {
    return;
  }

  try {
    const prefersReducedMotion =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    sceneController = new CircuitBoardSceneController(canvas.value, {
      reducedMotion: prefersReducedMotion
    });

    if (container.value && typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(resizeScene);
      resizeObserver.observe(container.value);
    } else {
      window.addEventListener('resize', resizeScene);
      usesWindowResize = true;
    }

    resizeScene();
  } catch {
    hasError.value = true;
  }
});

onBeforeUnmount(() => {
  resizeObserver?.disconnect();

  if (usesWindowResize) {
    window.removeEventListener('resize', resizeScene);
  }

  sceneController?.dispose();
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
