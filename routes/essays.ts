import { randomUUID } from 'node:crypto';
import { NextFunction, Request, Response, Router } from 'express';
import rateLimit from 'express-rate-limit';
import { getServiceClient } from '../services/supabaseServer';
import { activeProUntil } from '../services/proClaims';
import { isEssayCategory } from '../src/utils/essayCategories';

// Essay-writing videos. Admins upload straight from the browser into a private bucket (the file
// never passes through this server); only Pro accounts and admins are handed a watch link.

export const essaysRouter = Router();

const BUCKET = 'essay-videos';
const LINK_SECONDS = 2 * 60 * 60;
const EXTENSIONS: Record<string, string> = { 'video/mp4': 'mp4', 'video/webm': 'webm', 'video/quicktime': 'mov' };
const UUID = '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}';
const FILE_PATH = new RegExp(`^${UUID}\\.(mp4|webm|mov)$`);
const VIDEO_ID = new RegExp(`^${UUID}$`);

const limiter = rateLimit({
  windowMs: 60_000,
  limit: 30,
  keyGenerator: (_req, res) => res.locals.userId,
  standardHeaders: true,
  legacyHeaders: false,
});

const isAdmin = async (client: any, userId: string) => {
  const { data, error } = await client.from('admin_users').select('user_id').eq('user_id', userId).maybeSingle();
  if (error) throw error;
  return Boolean(data);
};

type Handler = (client: any, req: Request, res: Response) => Promise<unknown>;

/** Shared client lookup, caching and error handling. */
const withClient = (handler: Handler) => async (req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    const client = getServiceClient();
    if (!client) return res.status(503).json({ error: 'Essay videos unavailable' });
    return await handler(client, req, res);
  } catch {
    console.warn('[Essays] Request failed');
    return res.status(503).json({ error: 'Essay videos unavailable' });
  }
};

const adminOnly = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const client = getServiceClient();
    if (client && await isAdmin(client, res.locals.userId)) return next();
    return res.status(403).json({ error: 'Administrator access required' });
  } catch {
    return res.status(503).json({ error: 'Admin access check unavailable' });
  }
};

essaysRouter.get('/essay-videos', limiter, withClient(async (client, _req, res) => {
  const userId = res.locals.userId;
  const pro = Boolean(await activeProUntil(client, userId).catch(() => null)) || await isAdmin(client, userId);
  const { data, error } = await client.from('essay_videos').select('*').order('created_at', { ascending: false });
  if (error) throw error;
  const videos = await Promise.all((data || []).map(async (row: any) => ({
    id: row.id,
    title: row.title,
    description: row.description || '',
    category: isEssayCategory(row.category) ? row.category : 'start',
    createdAt: row.created_at,
    url: pro
      ? (await client.storage.from(BUCKET).createSignedUrl(row.storage_path, LINK_SECONDS)).data?.signedUrl ?? null
      : null,
  })));
  return res.json({ pro, videos });
}));

essaysRouter.post('/admin/essay-videos/upload-url', limiter, adminOnly, withClient(async (client, req, res) => {
  const extension = EXTENSIONS[String(req.body?.contentType)];
  if (!extension) return res.status(400).json({ error: 'Choose an MP4, WebM or MOV video.' });
  const path = `${randomUUID()}.${extension}`;
  const { data, error } = await client.storage.from(BUCKET).createSignedUploadUrl(path);
  if (error) throw error;
  return res.json({ path, token: data.token });
}));

essaysRouter.post('/admin/essay-videos', limiter, adminOnly, withClient(async (client, req, res) => {
  const title = String(req.body?.title ?? '').trim();
  const description = String(req.body?.description ?? '').trim();
  const path = String(req.body?.path ?? '');
  const category = req.body?.category;
  if (!isEssayCategory(category)) return res.status(400).json({ error: 'Choose a section.' });
  if (!title || title.length > 120) return res.status(400).json({ error: 'Add a title (up to 120 characters).' });
  if (description.length > 1000) return res.status(400).json({ error: 'Keep the description under 1000 characters.' });
  if (!FILE_PATH.test(path)) return res.status(400).json({ error: 'Upload the video first.' });
  const uploaded = await client.storage.from(BUCKET).createSignedUrl(path, 60);
  if (uploaded.error) return res.status(400).json({ error: 'Upload the video first.' });
  const { error } = await client.from('essay_videos').insert({ title, description, category, storage_path: path });
  if (error) throw error;
  return res.sendStatus(201);
}));

essaysRouter.delete('/admin/essay-videos/:id', limiter, adminOnly, withClient(async (client, req, res) => {
  const id = String(req.params.id);
  if (!VIDEO_ID.test(id)) return res.status(404).json({ error: 'Video not found' });
  const { data, error } = await client.from('essay_videos').select('storage_path').eq('id', id).maybeSingle();
  if (error) throw error;
  if (!data) return res.status(404).json({ error: 'Video not found' });
  const removed = await client.storage.from(BUCKET).remove([data.storage_path]);
  if (removed.error) throw removed.error;
  const result = await client.from('essay_videos').delete().eq('id', id);
  if (result.error) throw result.error;
  return res.sendStatus(204);
}));
