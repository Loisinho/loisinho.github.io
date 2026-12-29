<script setup lang="ts">
import { Pane } from 'tweakpane';
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';

import { CircuitBoardSceneController } from '@/features/three/scene/CircuitBoardSceneController';

interface PaneBinding<T> {
  label: string;
  hidden: boolean;
  on(event: 'change', callback: (event: { value: T }) => void): void;
}

interface PlaygroundPane {
  addBinding<T extends object, K extends keyof T>(
    target: T,
    key: K,
    options: { label: string; view?: 'color'; readonly?: boolean; hidden?: boolean }
  ): PaneBinding<T[K]>;
  refresh(): void;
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
let cameraTelemetryBindings: PaneBinding<number>[] = [];
let resizeObserver: ResizeObserver | undefined;
let cameraTelemetryRefreshTimer: number | undefined;
let usesWindowResize = false;

const debugSettings = { enabled: false };
const floorColorSettings = { color: '#000000' };
const cameraTelemetrySettings = {
  positionX: 0,
  positionY: 0,
  positionZ: 0,
  pitch: 0,
  yaw: 0,
  roll: 0,
  targetX: 0,
  targetY: 0,
  targetZ: 0
};

function refreshCameraTelemetry() {
  const telemetry = sceneController?.getCameraTelemetry();
  if (!telemetry) {
    return;
  }

  Object.assign(cameraTelemetrySettings, {
    positionX: telemetry.position.x,
    positionY: telemetry.position.y,
    positionZ: telemetry.position.z,
    pitch: telemetry.orientation.pitch,
    yaw: telemetry.orientation.yaw,
    roll: telemetry.orientation.roll,
    targetX: telemetry.target.x,
    targetY: telemetry.target.y,
    targetZ: telemetry.target.z
  });
  pane?.refresh();
}

function stopCameraTelemetryRefresh() {
  if (cameraTelemetryRefreshTimer !== undefined) {
    window.clearInterval(cameraTelemetryRefreshTimer);
    cameraTelemetryRefreshTimer = undefined;
  }
}

function setCameraTelemetryVisibility(visible: boolean) {
  for (const binding of cameraTelemetryBindings) {
    binding.hidden = !visible;
  }
}

function setDebugMode(enabled: boolean) {
  sceneController?.setDebug(enabled);
  stopCameraTelemetryRefresh();
  setCameraTelemetryVisibility(enabled);
  if (enabled) {
    refreshCameraTelemetry();
    cameraTelemetryRefreshTimer = window.setInterval(refreshCameraTelemetry, 100);
  }
}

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
    debugBinding.on('change', ({ value }) => setDebugMode(value));

    const floorColorBinding = pane.addBinding(floorColorSettings, 'color', {
      label: 'Floor color',
      view: 'color'
    });
    floorColorBinding.on('change', ({ value }) => sceneController?.setFloorColor(value));

    cameraTelemetryBindings = [
      pane.addBinding(cameraTelemetrySettings, 'positionX', {
        label: 'Position X',
        readonly: true,
        hidden: true
      }),
      pane.addBinding(cameraTelemetrySettings, 'positionY', {
        label: 'Position Y',
        readonly: true,
        hidden: true
      }),
      pane.addBinding(cameraTelemetrySettings, 'positionZ', {
        label: 'Position Z',
        readonly: true,
        hidden: true
      }),
      pane.addBinding(cameraTelemetrySettings, 'pitch', {
        label: 'Pitch (°)',
        readonly: true,
        hidden: true
      }),
      pane.addBinding(cameraTelemetrySettings, 'yaw', {
        label: 'Yaw (°)',
        readonly: true,
        hidden: true
      }),
      pane.addBinding(cameraTelemetrySettings, 'roll', {
        label: 'Roll (°)',
        readonly: true,
        hidden: true
      }),
      pane.addBinding(cameraTelemetrySettings, 'targetX', {
        label: 'Target X',
        readonly: true,
        hidden: true
      }),
      pane.addBinding(cameraTelemetrySettings, 'targetY', {
        label: 'Target Y',
        readonly: true,
        hidden: true
      }),
      pane.addBinding(cameraTelemetrySettings, 'targetZ', {
        label: 'Target Z',
        readonly: true,
        hidden: true
      })
    ];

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
    stopCameraTelemetryRefresh();
    resizeObserver?.disconnect();
    resizeObserver = undefined;
    window.removeEventListener('resize', resizeScene);
    window.removeEventListener('keydown', toggleDebugPanel);
    usesWindowResize = false;
    pane?.dispose();
    pane = undefined;
    cameraTelemetryBindings = [];
    sceneController?.dispose();
    sceneController = undefined;
    hasError.value = true;
  }
});

onBeforeUnmount(() => {
  stopCameraTelemetryRefresh();
  resizeObserver?.disconnect();

  if (usesWindowResize) {
    window.removeEventListener('resize', resizeScene);
  }

  window.removeEventListener('keydown', toggleDebugPanel);
  pane?.dispose();
  pane = undefined;
  cameraTelemetryBindings = [];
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
