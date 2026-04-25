import { generateUniqueId } from "quicktrace-core";
import { lazyReportBatch } from "../request/report.js";

export default function pageChange(): void {
  let oldUrl = "";
  window.addEventListener(
    "hashchange",
    function (event: HashChangeEvent) {
      const newUrl = event.newURL;
      const reportData = {
        from: oldUrl,
        to: newUrl,
        type: "behavior",
        subType: "hashchange",
        startTime: performance.now(),
        uuid: generateUniqueId()
      };
      lazyReportBatch(reportData);
      oldUrl = newUrl;
    },
    true
  );

  let from = "";
  window.addEventListener(
    "popstate",
    function () {
      const to = window.location.href;
      const reportData = {
        from,
        to,
        type: "behavior",
        subType: "popstate",
        startTime: performance.now(),
        uuid: generateUniqueId()
      };
      lazyReportBatch(reportData);
      from = to;
    },
    true
  );
}
