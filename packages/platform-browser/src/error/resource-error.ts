import { lazyReportBatch } from "../request/report.js";

export function resourceLoadError(): void {
  window.addEventListener(
    "error",
    function (e: Event) {
      const target = (e as any).target as any;
      if (target?.src || target?.href) {
        const url = target.src || target.href;
        const reportData = {
          type: "error",
          subType: "resource",
          url,
          html: target.outerHTML,
          pageUrl: window.location.href,
          paths: (e as any).path
        };
        lazyReportBatch(reportData);
      }
    },
    true
  );
}

