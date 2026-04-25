import { addCache, clearCache, config, generateUniqueId, getCache } from "quicktrace-core";

const originalOpen = XMLHttpRequest.prototype.open;
const originalSend = XMLHttpRequest.prototype.send;

export function isSupportSendBeacon(): boolean {
  return "sendBeacon" in navigator;
}

export function report(data: unknown): void {
  if (!config.url) return;

  const payload = JSON.stringify({
    id: generateUniqueId(),
    data
  });

  if (config.isImageUpload) {
    imgRequest(payload);
    return;
  }

  if ("sendBeacon" in window.navigator && typeof window.navigator.sendBeacon === "function") {
    beaconRequest(payload);
    return;
  }

  xhrRequest(payload);
}

export function lazyReportBatch(data: unknown): void {
  addCache(data);
  const dataCache = getCache<unknown[]>();
  if (dataCache.length && dataCache.length >= config.batchSize) {
    report(dataCache);
    clearCache();
  }
}

export function imgRequest(payload: string): void {
  if (!config.url) return;
  const img = new Image();
  img.src = `${config.url}?data=${encodeURIComponent(payload)}`;
}

export function xhrRequest(payload: string): void {
  if (!config.url) return;

  const send = () => {
    const xhr = new XMLHttpRequest();
    originalOpen.call(xhr, "post", config.url, true);
    originalSend.call(xhr, payload);
  };

  if (window.requestIdleCallback) {
    window.requestIdleCallback(send, { timeout: 3000 });
  } else {
    setTimeout(send);
  }
}

export function beaconRequest(payload: string): void {
  if (!config.url) return;

  const send = () => {
    window.navigator.sendBeacon(config.url, payload);
  };

  if (window.requestIdleCallback) {
    window.requestIdleCallback(send, { timeout: 3000 });
  } else {
    setTimeout(send);
  }
}
