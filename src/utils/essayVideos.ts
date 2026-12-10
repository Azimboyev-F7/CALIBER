import { getApiHeaders } from './apiClient';
import type { EssayCategory } from './essayCategories';

export interface EssayVideo {
  id: string;
  title: string;
  description: string;
  category: EssayCategory;
  createdAt: string;
  /** A temporary watch link; null for accounts without Pro. */
  url: string | null;
}

export async function fetchEssayVideos(): Promise<{ pro: boolean; videos: EssayVideo[] }> {
  const response = await fetch('/api/essay-videos', { headers: await getApiHeaders() });
  if (!response.ok) throw new Error('Essay videos are unavailable right now.');
  return response.json();
}
