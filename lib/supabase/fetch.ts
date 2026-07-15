export function createTimedFetch(timeoutMs: number): typeof fetch {
  return async (input, init) => {
    const controller = new AbortController();
    const sourceSignal = init?.signal;
    const abortFromSource = () => controller.abort(sourceSignal?.reason);
    const timeout = setTimeout(() => controller.abort(), timeoutMs);

    if (sourceSignal?.aborted) {
      abortFromSource();
    } else {
      sourceSignal?.addEventListener("abort", abortFromSource, { once: true });
    }

    try {
      return await fetch(input, { ...init, signal: controller.signal });
    } finally {
      clearTimeout(timeout);
      sourceSignal?.removeEventListener("abort", abortFromSource);
    }
  };
}
