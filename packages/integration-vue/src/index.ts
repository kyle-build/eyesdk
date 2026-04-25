import { type EyeSdkConfig } from "eyesdk-core";
import { init, lazyReportBatch } from "eyesdk-platform-browser";

let isInstalled = false;

export function install(Vue: any, options: EyeSdkConfig = {}): void {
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

