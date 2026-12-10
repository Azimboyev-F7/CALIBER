/** Resumable (TUS) upload settings for Supabase Storage, authorised by a signed upload token. */

// Supabase requires exactly 6 MB chunks.
export const CHUNK_SIZE = 6 * 1024 * 1024;

/** Large uploads go to the project's direct storage hostname. */
export const resumableEndpoint = (supabaseUrl: string) => {
  const url = new URL(supabaseUrl);
  url.hostname = url.hostname.replace(/\.supabase\.co$/, '.storage.supabase.co').replace('.storage.storage.', '.storage.');
  return `${url.origin}/storage/v1/upload/resumable/sign`;
};

export const resumableOptions = (target: { supabaseUrl: string; bucket: string; path: string; token: string; contentType: string }) => ({
  endpoint: resumableEndpoint(target.supabaseUrl),
  chunkSize: CHUNK_SIZE,
  // Waits between automatic retries when the connection drops.
  retryDelays: [0, 3000, 5000, 10000, 20000],
  headers: { 'x-signature': target.token },
  uploadDataDuringCreation: true,
  removeFingerprintOnSuccess: true,
  // Each upload has its own new path, so never resume from another upload's saved URL.
  storeFingerprintForResuming: false,
  metadata: {
    bucketName: target.bucket,
    objectName: target.path,
    contentType: target.contentType,
    cacheControl: '3600',
  },
});
