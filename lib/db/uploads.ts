import { getCloudflareContext } from "@opennextjs/cloudflare";

/**
 * Returns the R2 uploads bucket for contact / project inquiry files.
 */
export async function getUploadsBucket(): Promise<R2Bucket> {
  const { env } = await getCloudflareContext({ async: true });
  if (!env.UPLOADS) {
    throw new Error("R2 binding UPLOADS is not configured");
  }
  return env.UPLOADS;
}
