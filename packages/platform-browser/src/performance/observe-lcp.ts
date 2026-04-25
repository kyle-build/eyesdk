import { lazyReportBatch } from "../request/report.js";

export default function observeLcp(): void {
  const entryHandler = (list: PerformanceObserverEntryList, observer: PerformanceObserver) => {
    for (const entry of list.getEntries() as any[]) {
      const json = typeof (entry as any).toJSON === "function" ? (entry as any).toJSON() : entry;
      const reportData = {
        ...(json as any),
        type: "performance",
        subType: (entry as any).name,
        pageUrl: window.location.href
      };
      lazyReportBatch(reportData);
    }
    observer.disconnect();
  };
  const observer = new PerformanceObserver(entryHandler);
  observer.observe({ type: "largest-contentful-paint", buffered: true });
}

