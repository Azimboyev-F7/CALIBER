import React, { useCallback, useEffect, useRef, useState } from 'react';
import { getApiHeaders } from '../utils/apiClient';
import * as tus from 'tus-js-client';
import { resumableOptions } from '../utils/resumableUpload';
import { EssayVideo, fetchEssayVideos } from '../utils/essayVideos';
import { ESSAY_CATEGORIES, EssayCategory } from '../utils/essayCategories';

const api = async (url: string, init: RequestInit) => {
  const response = await fetch(url, { ...init, headers: await getApiHeaders() });
  const body = response.status === 204 || response.status === 201 ? {} : await response.json().catch(() => ({}));
  if (!response.ok) throw new Error((body as any).error || 'Request failed.');
  return body as any;
};

interface PendingUpload {
  file: File;
  path: string;
  upload: tus.Upload;
  /** The file is in storage; only saving its title is left. */
  sent: boolean;
}

/** Asks the server where to put the file, and prepares a chunked upload straight to storage. */
const prepareUpload = async (file: File): Promise<PendingUpload> => {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
  if (!supabaseUrl) throw new Error('Storage is not configured.');
  const { path, token } = await api('/api/admin/essay-videos/upload-url', {
    method: 'POST',
    body: JSON.stringify({ contentType: file.type }),
  });
  const upload = new tus.Upload(file, resumableOptions({ supabaseUrl, bucket: 'essay-videos', path, token, contentType: file.type }));
  return { file, path, upload, sent: false };
};

/** Starts, or carries on from where it stopped, calling back with percent sent. */
const send = (pending: PendingUpload, onProgress: (percent: number) => void) =>
  new Promise<void>((resolve, reject) => {
    pending.upload.options.onProgress = (sent, total) => onProgress(Math.floor((sent / total) * 100));
    pending.upload.options.onSuccess = () => resolve();
    pending.upload.options.onError = (error) => {
      const status = (error as tus.DetailedError).originalResponse?.getStatus();
      reject(new Error(status === 413
        ? 'This video is larger than your Supabase plan allows.'
        : 'The upload was interrupted. Press "Resume upload" to carry on.'));
    };
    pending.upload.start();
  });

const field = 'w-full rounded-xl border border-white/10 bg-[#12121e]/90 px-3 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none focus:border-indigo-400/60';

export const AdminEssays: React.FC = () => {
  const [videos, setVideos] = useState<EssayVideo[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [category, setCategory] = useState<EssayCategory>('start');
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  // Kept after a failure so the next press resumes instead of starting over.
  const pending = useRef<PendingUpload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  const load = useCallback(() => {
    fetchEssayVideos()
      .then((data) => setVideos(data.videos))
      .catch((reason) => setError(reason.message));
  }, []);

  useEffect(load, [load]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!file || !title.trim()) return;
    setBusy(true);
    setError(null);
    try {
      if (pending.current?.file !== file) pending.current = await prepareUpload(file);
      const current = pending.current;
      if (!current.sent) {
        setProgress((value) => value ?? 0);
        await send(current, setProgress);
        current.sent = true;
      }
      await api('/api/admin/essay-videos', { method: 'POST', body: JSON.stringify({ title, description, category, path: current.path }) });
      pending.current = null;
      setProgress(null);
      setTitle('');
      setDescription('');
      setFile(null);
      if (fileInput.current) fileInput.current.value = '';
      load();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Upload failed.');
    } finally {
      setBusy(false);
    }
  };

  const remove = async (video: EssayVideo) => {
    if (!window.confirm(`Delete "${video.title}"? The video file is removed permanently.`)) return;
    setError(null);
    try {
      await api(`/api/admin/essay-videos/${video.id}`, { method: 'DELETE' });
      load();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Delete failed.');
    }
  };

  return (
    <section className="max-w-[900px] mx-auto px-4 md:px-8 py-7 md:py-10 space-y-6">
      <div className="pb-2 border-b border-white/5">
        <h1 className="text-3xl font-extrabold tracking-tight text-white">Essay Videos</h1>
        <p className="text-sm text-slate-400 mt-1">Videos about essay writing. Only Pro students can watch them.</p>
      </div>

      <form onSubmit={submit} className="rounded-2xl border border-white/10 bg-[#0e0e18]/80 p-5 space-y-3">
        <select value={category} onChange={(e) => setCategory(e.target.value as EssayCategory)} aria-label="Section" className={field}>
          {ESSAY_CATEGORIES.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
        </select>
        <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} required placeholder="Title" aria-label="Title" className={field} />
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} maxLength={1000} rows={3} placeholder="What students will learn (optional)" aria-label="Description" className={field} />
        <input
          ref={fileInput}
          type="file"
          accept="video/mp4,video/webm,video/quicktime"
          required
          aria-label="Video file"
          onChange={(e) => {
            setFile(e.target.files?.[0] ?? null);
            pending.current = null;
            setProgress(null);
            setError(null);
          }}
          className="block w-full text-sm text-slate-300 file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-500/20 file:px-3 file:py-2 file:text-indigo-200"
        />
        {progress !== null && (
          <div className="flex items-center gap-3">
            <div role="progressbar" aria-label="Upload progress" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} className="flex-1 h-2 rounded-full bg-white/10 overflow-hidden">
              <div className="h-full bg-indigo-400 transition-[width]" style={{ width: `${progress}%` }} />
            </div>
            <span className="text-xs text-slate-300 font-mono w-10 text-right">{progress}%</span>
          </div>
        )}
        <button type="submit" disabled={busy} className="px-4 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white text-sm font-semibold cursor-pointer disabled:opacity-60">
          {busy ? 'Uploading… keep this tab open' : progress !== null ? 'Resume upload' : 'Upload video'}
        </button>
      </form>

      {error && <div role="alert" className="rounded-xl border border-rose-400/30 bg-rose-500/10 p-4 text-sm text-rose-200">{error}</div>}

      <ul className="space-y-2">
        {videos.map((video) => (
          <li key={video.id} className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3">
            <div className="min-w-0">
              <div className="text-sm font-semibold text-white truncate">{video.title}</div>
              <div className="text-xs text-slate-400">{ESSAY_CATEGORIES.find((item) => item.id === video.category)?.label} · {new Date(video.createdAt).toLocaleDateString()}</div>
            </div>
            <div className="flex items-center gap-3 shrink-0 text-xs">
              {video.url && <a href={video.url} target="_blank" rel="noreferrer" className="text-indigo-300 hover:underline">Preview</a>}
              <button onClick={() => remove(video)} className="text-rose-300 hover:underline cursor-pointer">Delete</button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
};
