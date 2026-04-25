import { generateUniqueId } from "quicktrace-core";
import { lazyReportBatch } from "../request/report.js";

export default function pv(): void {
  const reportData = {
    type: "behavior",
    subType: "pv",
    startTime: performance.now(),
    pageUrl: window.location.href,
    referror: document.referrer,
    uuid: generateUniqueId()
  };
  lazyReportBatch(reportData);
}
