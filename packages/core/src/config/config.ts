export type QuickTraceConfig = {
  url?: string;
  projectName?: string;
  appId?: string;
  userId?: string;
  isImageUpload?: boolean;
  batchSize?: number;
};

const config: Required<QuickTraceConfig> = {
  url: "",
  projectName: "quicktrace",
  appId: "123456",
  userId: "123456",
  isImageUpload: false,
  batchSize: 5
};

export function setConfig(options: QuickTraceConfig = {}): void {
  for (const key in config) {
    const value = options[key as keyof QuickTraceConfig];
    if (value !== undefined) {
      (config as any)[key] = value;
    }
  }
}

export default config;
