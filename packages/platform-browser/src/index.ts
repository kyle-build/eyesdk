import { setConfig, type QuickTraceConfig } from "quicktrace-core";
import performance from "./performance/index.js";
import error from "./error/index.js";
import behavior from "./behavior/index.js";

export function init(options: QuickTraceConfig = {}): void {
  setConfig(options);
  performance();
  error();
  behavior();
}

export { report, lazyReportBatch } from "./request/report.js";
export { default as performance } from "./performance/index.js";
export { default as error } from "./error/index.js";
export { default as behavior } from "./behavior/index.js";
