export const configuration = Object.freeze({
  url : "https://dev-api.zuperapps.com",
  // url: "https://d12lx33fnww84r.cloudfront.net"
});
export type Configuration = keyof typeof configuration;
export const getApiBaseUrl = (path: Partial<Configuration>) => {
  return configuration[path];
};
