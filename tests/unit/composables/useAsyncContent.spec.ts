import { describe, expect, it, vi } from 'vitest';

import { useAsyncContent } from '@/composables/useAsyncContent';

describe('useAsyncContent', () => {
  it('stores successful results and resets loading state', async () => {
    let resolveRequest!: (value: string) => void;
    const request = vi.fn<() => Promise<string>>(
      () =>
        new Promise<string>((resolve) => {
          resolveRequest = resolve;
        })
    );
    const state = useAsyncContent(request);

    const loading = state.load();
    expect(state.isLoading.value).toBe(true);
    expect(state.hasError.value).toBe(false);

    resolveRequest('content');
    await loading;

    expect(state.data.value).toBe('content');
    expect(state.isLoading.value).toBe(false);
    expect(state.hasError.value).toBe(false);
  });

  it('exposes rejected requests as an error state', async () => {
    const state = useAsyncContent(() => Promise.reject(new Error('request failed')));

    await state.load();

    expect(state.data.value).toBeNull();
    expect(state.isLoading.value).toBe(false);
    expect(state.hasError.value).toBe(true);
  });

  it('stores empty successful values without marking them as an error', async () => {
    const state = useAsyncContent<string[]>(() => Promise.resolve([]));

    await state.load();

    expect(state.data.value).toEqual([]);
    expect(state.isLoading.value).toBe(false);
    expect(state.hasError.value).toBe(false);
  });

  it('recovers from a failed request on a later successful load', async () => {
    const request = vi
      .fn<() => Promise<string>>()
      .mockRejectedValueOnce(new Error('request failed'))
      .mockResolvedValueOnce('recovered content');
    const state = useAsyncContent(request);

    await state.load();
    expect(state.hasError.value).toBe(true);

    await state.load();

    expect(state.data.value).toBe('recovered content');
    expect(state.isLoading.value).toBe(false);
    expect(state.hasError.value).toBe(false);
  });

  it('ignores results from superseded requests', async () => {
    let resolveFirst!: (value: string) => void;
    let resolveSecond!: (value: string) => void;
    const firstRequest = new Promise<string>((resolve) => {
      resolveFirst = resolve;
    });
    const secondRequest = new Promise<string>((resolve) => {
      resolveSecond = resolve;
    });
    let requestCount = 0;
    const state = useAsyncContent(() => {
      requestCount += 1;
      return requestCount === 1 ? firstRequest : secondRequest;
    });

    const firstLoad = state.load();
    const secondLoad = state.load();
    resolveSecond('new content');
    await secondLoad;
    resolveFirst('stale content');
    await firstLoad;

    expect(state.data.value).toBe('new content');
    expect(state.isLoading.value).toBe(false);
    expect(state.hasError.value).toBe(false);
  });

  it('ignores a rejected superseded request without changing the current state', async () => {
    let rejectFirst!: (reason: Error) => void;
    let resolveSecond!: (value: string) => void;
    const firstRequest = new Promise<string>((_resolve, reject) => {
      rejectFirst = reject;
    });
    const secondRequest = new Promise<string>((resolve) => {
      resolveSecond = resolve;
    });
    let requestCount = 0;
    const state = useAsyncContent(() => {
      requestCount += 1;
      return requestCount === 1 ? firstRequest : secondRequest;
    });

    const firstLoad = state.load();
    const secondLoad = state.load();
    rejectFirst(new Error('stale failure'));
    await firstLoad;

    expect(state.data.value).toBeNull();
    expect(state.isLoading.value).toBe(true);
    expect(state.hasError.value).toBe(false);

    resolveSecond('current content');
    await secondLoad;

    expect(state.data.value).toBe('current content');
    expect(state.isLoading.value).toBe(false);
    expect(state.hasError.value).toBe(false);
  });
});
