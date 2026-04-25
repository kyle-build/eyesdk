import { lazyReportBatch } from "../request/report.js";

export default function observerEntries(): void {
  if (document.readyState === "complete") {
    observerEvent();
    return;
  }

  const onLoad = () => {
    observerEvent();
    window.removeEventListener("load", onLoad, true);
  };
  window.addEventListener("load", onLoad, true);
}

export function observerEvent(): void {
  const entryHandler = (list: PerformanceObserverEntryList) => {
    const data = list.getEntries() as PerformanceResourceTiming[];
    for (const entry of data) {
      const reportData = {
        name: entry.name,
        type: "performance",
        subType: entry.entryType,
        sourceType: entry.initiatorType,
        duration: entry.duration,
        dns: entry.domainLookupEnd - entry.domainLookupStart,
        tcp: entry.connectEnd - entry.connectStart,
        redirect: entry.redirectEnd - entry.redirectStart,
        ttfb: entry.responseStart,
        protocol: (entry as any).nextHopProtocol,
        responseBodySize: entry.encodedBodySize,
        responseHeaderSize: entry.transferSize - entry.encodedBodySize,
        transferSize: entry.transferSize,
        resourceSize: entry.decodedBodySize,
        startTime: performance.now()
      };
      lazyReportBatch(reportData);
    }
  };

  const observer = new PerformanceObserver(entryHandler);
  observer.observe({ type: "resource", buffered: true });
}

