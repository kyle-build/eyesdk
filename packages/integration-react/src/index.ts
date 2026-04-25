import { type EyeSdkConfig } from "eyesdk-core";
import { init, lazyReportBatch } from "eyesdk-platform-browser";

let isInitialized = false;

export function setup(options: EyeSdkConfig = {}): void {
  if (isInitialized) return;
  isInitialized = true;
  init(options);
}

export function errorBoundary(err: any, info: any): void {
  const reportData = {
    error: err?.stack ?? String(err),
    info,
    subType: "react",
    type: "error",
    startTime: window.performance.now(),
    pageURL: window.location.href
  };
  lazyReportBatch(reportData);
}

export default {
  setup,
  errorBoundary
};

