export const site = {
  name: "Manifesto Guide",
  manifestoUrl: "https://drive.google.com/file/d/12zOisdafrl36cpg2_5LMX-9f7Jmy-Tg6/view",
  description: "An independent illustrated guide to manifesto proposals, with original-source references.",
};

export function siteUrl(): URL | undefined {
  if (!process.env.SITE_URL) return undefined;
  const url = new URL(process.env.SITE_URL);
  if (url.protocol !== "https:" || url.username || url.password || url.pathname !== "/" || url.search || url.hash) {
    throw new Error("SITE_URL must be an HTTPS origin without credentials, path, query, or fragment");
  }
  return url;
}
