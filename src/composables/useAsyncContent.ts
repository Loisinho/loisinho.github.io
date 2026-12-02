import { ref, shallowRef } from 'vue';
import type { Ref } from 'vue';

export interface AsyncContentState<T> {
  data: Ref<T | null>;
  isLoading: Ref<boolean>;
  hasError: Ref<boolean>;
  load(): Promise<void>;
}

export function useAsyncContent<T>(request: () => Promise<T>): AsyncContentState<T> {
  const data = shallowRef<T | null>(null);
  const isLoading = ref(false);
  const hasError = ref(false);
  let latestRequest = 0;

  async function load(): Promise<void> {
    const requestId = ++latestRequest;
    isLoading.value = true;
    hasError.value = false;

    try {
      const result = await request();
      if (requestId === latestRequest) {
        data.value = result;
      }
    } catch {
      if (requestId === latestRequest) {
        data.value = null;
        hasError.value = true;
      }
    } finally {
      if (requestId === latestRequest) {
        isLoading.value = false;
      }
    }
  }

  return { data, isLoading, hasError, load };
}
