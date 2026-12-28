type Lease = { promise: Promise<string>; release(): void };
type Entry = { promise: Promise<string>; controller: AbortController; users: number; settled: boolean; navigation?: ReturnType<typeof setTimeout> };

function xhrFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  return new Promise((resolve, reject) => {
    const signal = init?.signal;
    if (signal?.aborted) {
      reject(new DOMException("Aborted", "AbortError"));
      return;
    }
    const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    const request = new XMLHttpRequest();
    const onAbort = () => {
      request.abort();
    };
    request.open("GET", url);
    // An inspector can log a rejected window.fetch before the caller handles it,
    // and can read responseText on loadend even after an aborted or failed XHR.
    request.responseType = "text";
    request.onloadend = () => {
      signal?.removeEventListener("abort", onAbort);
      if (signal?.aborted) {
        reject(new DOMException("Aborted", "AbortError"));
        return;
      }
      if (request.status === 0) {
        reject(new TypeError("Failed to fetch"));
        return;
      }
      resolve({
        ok: request.status >= 200 && request.status < 300,
        status: request.status,
        text: async () => request.responseText,
      } as Response);
    };
    signal?.addEventListener("abort", onAbort, { once: true });
    request.send();
  });
}

const defaultFetch: typeof fetch = (...args) =>
  typeof XMLHttpRequest !== "undefined" ? xhrFetch(...args) : fetch(...args);

/** Share document bytes between cards and details, without keeping abandoned downloads alive. */
export function createMotionDocumentLoader({ fetch: fetcher = defaultFetch, capacity = 4, handoffMs = 10000 }: {
  fetch?: typeof fetch; capacity?: number; handoffMs?: number;
} = {}) {
  const entries = new Map<string, Entry>();
  const prune = () => {
    const idle = [...entries].filter(([, entry]) => entry.settled && entry.users === 0 && !entry.navigation);
    for (const [url] of idle.slice(0, Math.max(0, idle.length - capacity))) entries.delete(url);
  };
  const cancelUnused = (url: string, entry: Entry) => {
    if (entry.users === 0 && !entry.settled && !entry.navigation) {
      if (entries.get(url) === entry) entries.delete(url);
      entry.controller.abort();
    }
    prune();
  };
  const getOrCreate = (url: string) => {
    let entry = entries.get(url);
    if (!entry) {
      const controller = new AbortController();
      const promise = fetcher(url, { signal: controller.signal }).then(response => {
        if (!response.ok) throw new Error(`Preview unavailable (${response.status})`);
        return response.text();
      });
      entry = { promise, controller, users: 0, settled: false };
      entries.set(url, entry);
      const current = entry;
      promise.then(() => { current.settled = true; prune(); }, () => {
        current.settled = true;
        clearTimeout(current.navigation);
        if (entries.get(url) === current) entries.delete(url);
      });
    }
    return entry;
  };
  return {
    prepareNavigation(url: string) {
      const entry = getOrCreate(url);
      clearTimeout(entry.navigation);
      entry.navigation = setTimeout(() => { entry.navigation = undefined; cancelUnused(url, entry); }, handoffMs);
    },
    acquire(url: string, { preview = false } = {}): Lease {
      const entry = getOrCreate(url);
      // A focus-triggered card can mount between pointerdown and the detail.
      // Only the detail takes ownership of the navigation reservation.
      if (!preview) {
        clearTimeout(entry.navigation);
        entry.navigation = undefined;
      }
      entries.delete(url); entries.set(url, entry); entry.users++;
      let released = false;
      return {
        promise: entry.promise,
        release() {
          if (released) return;
          released = true;
          entry.users--;
          if (entry.settled) { prune(); return; }
          // React can unmount the card and mount the detail in the same commit.
          // Let the next consumer take ownership before cancelling the request.
          setTimeout(() => {
            cancelUnused(url, entry);
          }, 0);
        },
      };
    },
  };
}

export const motionDocuments = createMotionDocumentLoader();
