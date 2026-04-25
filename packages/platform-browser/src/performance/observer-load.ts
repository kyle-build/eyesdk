import { lazyReportBatch } from "../request/report.js";

export default function observerLoad(): void {
  window.addEventListener("pageshow", function (event: PageTransitionEvent) {
    requestAnimationFrame(() => {
      const reportData = {
        type: "performance",
        subType: "load",
        pageUrl: window.location.href,
        startTime: performance.now() - event.timeStamp
      };
      lazyReportBatch(reportData);
    });
  });
}

