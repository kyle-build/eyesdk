import { lazyReportBatch } from "../request/report.js";

const originalFetch = window.fetch;

function overwriteFetch(): void {
  window.fetch = function newFetch(input: RequestInfo | URL, init?: RequestInit) {
    const startTime = Date.now();
    const reportData: Record<string, any> = {
      type: "performance",
      subType: "fetch",
      url: typeof input === "string" ? input : (input as any)?.url ?? String(input),
      startTime,
      method: init?.method
    };
    return originalFetch(input, init)
      .then((res) => {
        const endTime = Date.now();
        reportData.endTime = endTime;
        reportData.duration = endTime - startTime;
        const data = res.clone();
        reportData.status = data.status;
        reportData.success = data.ok;
        lazyReportBatch(reportData);
        return res;
      })
      .catch((err) => {
        const endTime = Date.now();
        reportData.endTime = endTime;
        reportData.duration = endTime - startTime;
        reportData.status = 0;
        reportData.success = false;
        reportData.error = (err as any)?.message ?? String(err);
        lazyReportBatch(reportData);
        throw err;
      });
  };
}

export default function fetch(): void {
  overwriteFetch();
}

