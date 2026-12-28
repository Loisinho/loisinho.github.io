<script setup lang="ts">
import { Pane } from 'tweakpane';
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';

import { CircuitBoardSceneController } from '@/features/three/scene/CircuitBoardSceneController';

interface PaneBinding<T> {
  label: string;
  on(event: 'change', callback: (event: { value: T }) => void): void;
}

interface PlaygroundPane {
  addBinding<T extends object, K extends keyof T>(
    target: T,
    key: K,
    options: { label: string; view?: 'color' }
  ): PaneBinding<T[K]>;
  dispose(): void;
}

const { t } = useI18n();
const container = ref<HTMLDivElement | null>(null);
const canvas = ref<HTMLCanvasElement | null>(null);
const paneHost = ref<HTMLDivElement | null>(null);
const hasError = ref(false);
const debugPanelVisible = ref(false);

let sceneController: CircuitBoardSceneController | undefined;
let pane: PlaygroundPane | undefined;
let resizeObserver: ResizeObserver | undefined;
let usesWindowResize = false;

const debugSettings = { enabled: false };
const floorColorSettings = { color: '#deded5' };

function resizeScene() {
  if (!sceneController || !container.value) {
    return;
  }

  const { width, height } = container.value.getBoundingClientRect();
  sceneController.resize(Math.max(width, 1), Math.max(height, 1));
}

function toggleDebugPanel(event: KeyboardEvent) {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'd') {
    event.preventDefault();
    debugPanelVisible.value = !debugPanelVisible.value;
  }
}

onMounted(() => {
  if (!canvas.value || !paneHost.value) {
    return;
  }

  try {
    pane = new Pane({ container: paneHost.value }) as unknown as PlaygroundPane;
    const debugBinding = pane.addBinding(debugSettings, 'enabled', {
      label: 'Debug mode'
    });
    debugBinding.on('change', ({ value }) => sceneController?.setDebug(value));

    const floorColorBinding = pane.addBinding(floorColorSettings, 'color', {
      label: 'Floor color',
      view: 'color'
    });
    floorColorBinding.on('change', ({ value }) => sceneController?.setFloorColor(value));

    const prefersReducedMotion =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    sceneController = new CircuitBoardSceneController(canvas.value, {
      reducedMotion: prefersReducedMotion
    });
    window.addEventListener('keydown', toggleDebugPanel);

    if (container.value && typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(resizeScene);
      resizeObserver.observe(container.value);
    } else {
      window.addEventListener('resize', resizeScene);
      usesWindowResize = true;
    }

    resizeScene();
  } catch {
    resizeObserver?.disconnect();
    resizeObserver = undefined;
    window.removeEventListener('resize', resizeScene);
    window.removeEventListener('keydown', toggleDebugPanel);
    usesWindowResize = false;
    pane?.dispose();
    pane = undefined;
    sceneController?.dispose();
    sceneController = undefined;
    hasError.value = true;
  }
});

onBeforeUnmount(() => {
  resizeObserver?.disconnect();

  if (usesWindowResize) {
    window.removeEventListener('resize', resizeScene);
  }

  window.removeEventListener('keydown', toggleDebugPanel);
  pane?.dispose();
  pane = undefined;
  sceneController?.dispose();
});
</script>

<template>
  <div
    ref="container"
    class="relative aspect-video w-full overflow-hidden rounded-xl border border-(--color-border) bg-(--color-background-soft)"
  >
    <div
      v-show="debugPanelVisible"
      ref="paneHost"
      class="absolute top-3 right-3 z-10"
      data-testid="debug-pane-host"
    />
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
