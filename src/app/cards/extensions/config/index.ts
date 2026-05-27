import { configuration } from "./config";

export type Configuration = keyof typeof configuration;
export const getApiBaseUrl = (path: Partial<Configuration>) => {
  return configuration[path];
};
