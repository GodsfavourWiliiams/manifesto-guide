import type { MetadataRoute } from "next";
export default function robots(): MetadataRoute.Robots {
  // Remove this publication hold only after designs and source review are complete.
  return { rules: { userAgent: "*", disallow: "/" } };
}
