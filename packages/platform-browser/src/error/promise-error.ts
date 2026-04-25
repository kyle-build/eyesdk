import { lazyReportBatch } from "../request/report.js";

export function promiseError(): void {
  window.addEventListener(
    "unhandledrejection",
    function (e: PromiseRejectionEvent) {
      const reportData = {
        type: "error",
        subType: "promise",
        reason: (e.reason as any)?.stack ?? e.reason,
        pageUrl: window.location.href,
        startTime: e.timeStamp
      };
      lazyReportBatch(reportData);
    },
    true
  );
}

