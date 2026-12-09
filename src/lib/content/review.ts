// This switch cannot enable draft content in a production build or Worker.
export function isEditorialReview(environment = process.env.NODE_ENV, enabled = process.env.MANIFESTO_REVIEW) {
  return environment === "development" && enabled === "1";
}
