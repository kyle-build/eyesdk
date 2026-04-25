import { lazyReportBatch } from "../request/report.js";

export default function observerFcp(): void {
  const entryHandler = (list: PerformanceObserverEntryList, observer: PerformanceObserver) => {
    for (const entry of list.getEntries() as PerformanceEntry[]) {
      if (entry.name === "first-contentful-paint") {
        observer.disconnect();
        const json = (entry as any).toJSON ? (entry as any).toJSON() : entry;
        const reportData = {
          ...(json as any),
          type: "performance",
          subType: entry.name,
          pageUrl: window.location.href
        };
        lazyReportBatch(reportData);
      }
    }
  };
  const observer = new PerformanceObserver(entryHandler);
  observer.observe({ type: "paint", buffered: true });
}

