export type EyeSdkConfig = {
  url?: string;
  projectName?: string;
  appId?: string;
  userId?: string;
  isImageUpload?: boolean;
  batchSize?: number;
};

const config: Required<EyeSdkConfig> = {
  url: "",
  projectName: "eyesdk",
  appId: "123456",
  userId: "123456",
  isImageUpload: false,
  batchSize: 5
};

export function setConfig(options: EyeSdkConfig = {}): void {
  for (const key in config) {
    const value = options[key as keyof EyeSdkConfig];
    if (value !== undefined) {
      (config as any)[key] = value;
    }
  }
}

export default config;

