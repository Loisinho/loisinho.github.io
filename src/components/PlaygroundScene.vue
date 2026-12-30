<script setup lang="ts">
import { Pane, type TabParams } from 'tweakpane';
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';

import { CircuitBoardSceneController } from '@/features/three/scene/CircuitBoardSceneController';

interface PaneBinding<T> {
  hidden: boolean;
  on(event: 'change', callback: (event: { value: T }) => void): void;
}

interface PlaygroundPane extends Pick<Pane, 'dispose'> {
  addBinding<T extends object, K extends keyof T>(
    target: T,
    key: K,
    options: {
      label: string;
      view?: 'color';
      disabled?: boolean;
      readonly?: boolean;
      hidden?: boolean;
    }
  ): PaneBinding<T[K]>;
  addTab(options: TabParams): PlaygroundTab;
  refresh(): void;
}

interface PlaygroundTab {
  pages: PlaygroundPane[];
}

const { t } = useI18n();
const container = ref<HTMLDivElement | null>(null);
const canvas = ref<HTMLCanvasElement | null>(null);
const paneHost = ref<HTMLDivElement | null>(null);
const hasError = ref(false);
const debugPanelVisible = ref(false);

let sceneController: CircuitBoardSceneController | undefined;
let pane: PlaygroundPane | undefined;
let cameraTelemetryBindings: Array<{ hidden: boolean }> = [];
let resizeObserver: ResizeObserver | undefined;
let cameraTelemetryRefreshTimer: number | undefined;

const helpersSettings = { helpersEnabled: false };
const debugCameraSettings = { cameraEnabled: false };
const cameraTelemetrySettings = {
  position: { x: 0, y: 0, z: 0 },
  target: { x: 0, y: 0, z: 0 },
  pitch: 0,
  yaw: 0,
  roll: 0
};
const floorColorSettings = { color: '#000000' };

function refreshCameraTelemetry() {
  const telemetry = sceneController?.getCameraTelemetry();
  if (!telemetry) {
    return;
  }

  Object.assign(cameraTelemetrySettings, {
    position: { x: telemetry.position.x, y: telemetry.position.y, z: telemetry.position.z },
    target: { x: telemetry.target.x, y: telemetry.target.y, z: telemetry.target.z },
    pitch: telemetry.orientation.pitch,
    yaw: telemetry.orientation.yaw,
    roll: telemetry.orientation.roll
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

function setDebugCamera(enabled: boolean) {
  sceneController?.setDebugCamera(enabled);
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

function disposeResources() {
  stopCameraTelemetryRefresh();
  resizeObserver?.disconnect();
  resizeObserver = undefined;
  window.removeEventListener('resize', resizeScene);
  window.removeEventListener('keydown', toggleDebugPanel);
  pane?.dispose();
  pane = undefined;
  cameraTelemetryBindings = [];
  sceneController?.dispose();
  sceneController = undefined;
}

onMounted(() => {
  if (!canvas.value || !paneHost.value) {
    return;
  }

  try {
    pane = new Pane({
      container: paneHost.value,
      title: 'Debug Mode'
    }) as Pane & PlaygroundPane;

    const helpersBinding = pane.addBinding(helpersSettings, 'helpersEnabled', {
      label: 'Helpers'
    });
    helpersBinding.on('change', ({ value }) => setDebugMode(value));

    const debugTab = pane.addTab({
      pages: [{ title: 'Camera' }, { title: 'Stage' }]
    });

    const cameraPage = debugTab.pages[0];
    if (cameraPage) {
      const debugCameraBinding = cameraPage.addBinding(debugCameraSettings, 'cameraEnabled', {
        label: 'B-cam'
      });
      debugCameraBinding.on('change', ({ value }) => setDebugCamera(value));

      cameraTelemetryBindings = [
        cameraPage.addBinding(cameraTelemetrySettings, 'position', {
          label: 'Pos X,Y,Z',
          disabled: true,
          hidden: true
        }),
        cameraPage.addBinding(cameraTelemetrySettings, 'target', {
          label: 'Trg X,Y,Z',
          disabled: true,
          hidden: true
        }),
        cameraPage.addBinding(cameraTelemetrySettings, 'pitch', {
          label: 'Pitch (°)',
          disabled: true,
          hidden: true
        }),
        cameraPage.addBinding(cameraTelemetrySettings, 'yaw', {
          label: 'Yaw (°)',
          disabled: true,
          hidden: true
        }),
        cameraPage.addBinding(cameraTelemetrySettings, 'roll', {
          label: 'Roll (°)',
          disabled: true,
          hidden: true
        })
      ];
    }

    const stagePage = debugTab.pages[1];
    if (stagePage) {
      const floorColorBinding = stagePage.addBinding(floorColorSettings, 'color', {
        label: 'Floor',
        view: 'color'
      });
      floorColorBinding.on('change', ({ value }: { value: string }) =>
        sceneController?.setFloorColor(value)
      );
    }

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
    }

    resizeScene();
  } catch {
    disposeResources();
    hasError.value = true;
  }
});

onBeforeUnmount(disposeResources);
</script>

<template>
  <div
    ref="container"
    class="relative aspect-video w-full overflow-hidden rounded-xl border border-(--color-border) bg-(--color-background-soft)"
  >
    <div
      v-show="debugPanelVisible"
      ref="paneHost"
      class="absolute top-3 right-3 z-10 w-64"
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
