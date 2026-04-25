import { lazyReportBatch } from "../request/report.js";

const originalProto = XMLHttpRequest.prototype as any;
const originalSend = originalProto.send;
const originalOpen = originalProto.open;

function overwriteOpenAndSend(): void {
  originalProto.open = function newOpen(...args: any[]) {
    this.url = args[1];
    this.method = args[0];
    return originalOpen.apply(this, args);
  };

  originalProto.send = function newSend(...args: any[]) {
    this.startTime = Date.now();

    const onLoaded = () => {
      this.endTime = Date.now();
      this.duration = this.endTime - this.startTime;
      const { url, method, startTime, endTime, duration, status } = this;
      const reportData = {
        status,
        duration,
        startTime,
        endTime,
        url,
        method: String(method).toUpperCase(),
        type: "performance",
        success: status >= 200 && status < 300,
        subType: "xhr"
      };
      lazyReportBatch(reportData);
      this.removeEventListener("loadend", onLoaded, true);
    };

    this.addEventListener("loadend", onLoaded, true);
    return originalSend.apply(this, args);
  };
}

export default function xhr(): void {
  overwriteOpenAndSend();
}

