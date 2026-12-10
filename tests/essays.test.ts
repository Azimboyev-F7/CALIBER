import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';

// In-memory stand-ins for the tables and the storage bucket.
const videos: any[] = [];
const proClaims = new Map<string, any>();
const files = new Set<string>();

const filtered = (table: string, id: string) => {
  if (table === 'admin_users') return id === 'admin' ? { user_id: 'admin' } : null;
  if (table === 'pro_claims') return proClaims.get(id) ?? null;
  return videos.find((v) => v.id === id) ?? null;
};

const fakeClient = {
  from: (table: string) => ({
    select: () => ({
      eq: (_c: string, id: string) => ({ maybeSingle: async () => ({ data: filtered(table, id), error: null }) }),
      order: async () => ({ data: [...videos], error: null }),
    }),
    insert: async (row: any) => {
      videos.push({ id: '11111111-1111-4111-8111-111111111111', created_at: '2026-12-10T00:00:00Z', ...row });
      return { error: null };
    },
    delete: () => ({ eq: async (_c: string, id: string) => {
      videos.splice(videos.findIndex((v) => v.id === id), 1);
      return { error: null };
    } }),
  }),
  storage: {
    from: () => ({
      createSignedUploadUrl: async (path: string) => ({ data: { path, token: 'upload-token' }, error: null }),
      createSignedUrl: async (path: string) =>
        files.has(path)
          ? { data: { signedUrl: `https://signed.example/${path}` }, error: null }
          : { data: null, error: new Error('missing') },
      remove: async (paths: string[]) => {
        paths.forEach((p) => files.delete(p));
        return { error: null };
      },
    }),
  },
};

vi.mock('../services/supabaseServer', () => ({
  getServerSupabaseClient: () => ({
    auth: {
      getUser: async (token: string) => ({ data: { user: { id: token } }, error: null }),
    },
  }),
  getServiceClient: () => fakeClient,
}));

import { createApp } from '../server';

const PATH = '22222222-2222-4222-8222-222222222222.mp4';

describe('essay videos', () => {
  let app: any;
  beforeAll(() => {
    process.env.NODE_ENV = 'test';
    app = createApp();
  });
  beforeEach(() => {
    videos.length = 0;
    proClaims.clear();
    files.clear();
  });

  const as = (user: string) => ({ Authorization: `Bearer ${user}` });
  const seed = () => {
    files.add(PATH);
    videos.push({ id: '11111111-1111-4111-8111-111111111111', title: 'Hooks', description: '', storage_path: PATH, created_at: 'x' });
  };

  it('requires a signed-in account', async () => {
    expect((await request(app).get('/api/essay-videos')).status).toBe(401);
  });

  it('shows free students the titles but never a video link', async () => {
    seed();
    const res = await request(app).get('/api/essay-videos').set(as('free'));
    expect(res.body).toMatchObject({ pro: false, videos: [{ title: 'Hooks', url: null }] });
    expect(JSON.stringify(res.body)).not.toContain(PATH);
  });

  it('does not count an expired claim as Pro', async () => {
    seed();
    proClaims.set('late', { pro_until: '2020-01-01T00:00:00Z' });
    expect((await request(app).get('/api/essay-videos').set(as('late'))).body.videos[0].url).toBeNull();
  });

  it.each(['paid', 'admin'])('gives %s a temporary link', async (user) => {
    seed();
    proClaims.set('paid', { pro_until: '2999-01-01T00:00:00Z' });
    const res = await request(app).get('/api/essay-videos').set(as(user));
    expect(res.body.videos[0].url).toBe(`https://signed.example/${PATH}`);
  });

  it('lets only admins upload, add and delete', async () => {
    seed();
    const id = '11111111-1111-4111-8111-111111111111';
    expect((await request(app).post('/api/admin/essay-videos/upload-url').set(as('paid')).send({ contentType: 'video/mp4' })).status).toBe(403);
    expect((await request(app).post('/api/admin/essay-videos').set(as('paid')).send({ title: 'x', path: PATH })).status).toBe(403);
    expect((await request(app).delete(`/api/admin/essay-videos/${id}`).set(as('paid'))).status).toBe(403);
    expect(videos).toHaveLength(1);
  });

  it('only accepts video files', async () => {
    const res = await request(app).post('/api/admin/essay-videos/upload-url').set(as('admin')).send({ contentType: 'text/html' });
    expect(res.status).toBe(400);
  });

  it('names the upload itself', async () => {
    const res = await request(app).post('/api/admin/essay-videos/upload-url').set(as('admin')).send({ contentType: 'video/mp4' });
    expect(res.body.path).toMatch(/^[0-9a-f-]{36}\.mp4$/);
    expect(res.body.token).toBe('upload-token');
  });

  it.each([
    ['no title', { title: '  ', path: PATH, category: 'tips' }],
    ['an unknown section', { title: 'x', path: PATH, category: 'other' }],
    ['a path it did not issue', { title: 'x', path: '../secret.mp4', category: 'tips' }],
    ['a file that was never uploaded', { title: 'x', path: PATH, category: 'tips' }],
  ])('rejects %s', async (_case, body) => {
    const res = await request(app).post('/api/admin/essay-videos').set(as('admin')).send(body);
    expect(res.status).toBe(400);
    expect(videos).toHaveLength(0);
  });

  it('adds an uploaded video, then deletes the row and the file', async () => {
    files.add(PATH);
    const added = await request(app).post('/api/admin/essay-videos').set(as('admin')).send({ title: ' Hooks ', path: PATH, category: 'tips' });
    expect(added.status).toBe(201);
    expect(videos[0]).toMatchObject({ title: 'Hooks', category: 'tips' });
    expect((await request(app).delete(`/api/admin/essay-videos/${videos[0].id}`).set(as('admin'))).status).toBe(204);
    expect(videos).toHaveLength(0);
    expect(files.size).toBe(0);
  });
});
