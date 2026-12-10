import { describe, expect, it } from 'vitest';
import { CHUNK_SIZE, resumableEndpoint, resumableOptions } from '../src/utils/resumableUpload';

describe('resumable essay uploads', () => {
  it.each([
    'https://abc.supabase.co',
    'https://abc.supabase.co/',
    'https://abc.storage.supabase.co',
  ])('sends %s to the direct storage hostname', (url) => {
    expect(resumableEndpoint(url)).toBe('https://abc.storage.supabase.co/storage/v1/upload/resumable/sign');
  });

  it('keeps a self-hosted or local address as it is', () => {
    expect(resumableEndpoint('http://127.0.0.1:54321')).toBe('http://127.0.0.1:54321/storage/v1/upload/resumable/sign');
  });

  it('authorises with the signed token and uses the 6 MB chunks Supabase requires', () => {
    const options = resumableOptions({ supabaseUrl: 'https://abc.supabase.co', bucket: 'essay-videos', path: 'a.mp4', token: 't', contentType: 'video/mp4' });
    expect(options.headers).toEqual({ 'x-signature': 't' });
    expect(options.chunkSize).toBe(CHUNK_SIZE);
    expect(CHUNK_SIZE).toBe(6291456);
    expect(options.metadata).toMatchObject({ bucketName: 'essay-videos', objectName: 'a.mp4', contentType: 'video/mp4' });
  });
});
