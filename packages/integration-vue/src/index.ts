import { type QuickTraceConfig } from "quicktrace-core";
import { init, lazyReportBatch } from "quicktrace-platform-browser";

let isInstalled = false;

export function install(Vue: any, options: QuickTraceConfig = {}): void {
  if (isInstalled) return;
  isInstalled = true;

  init(options);

  const handler = Vue?.config?.errorHandler;
  if (!Vue?.config) return;

  Vue.config.errorHandler = function (err: any, vm: any, info: any) {
    const reportData = {
      info,
      error: err?.stack ?? String(err),
      subType: "vue",
      type: "error",
      startTime: window.performance.now(),
      pageURL: window.location.href
    };
    lazyReportBatch(reportData);
    if (handler) {
      handler.call(this, err, vm, info);
    }
  };
}

export default {
  install
};
