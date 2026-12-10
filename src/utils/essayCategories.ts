/** The tabs on the Essays page, in order. The ids are stored in `essay_videos.category`. */
export const ESSAY_CATEGORIES = [
  { id: 'start', label: 'How to start the Personal Statement' },
  { id: 'tips', label: 'Most hidden tips to boost the Essays' },
  { id: 'preview', label: 'Final Preview of the Essay' },
] as const;

export type EssayCategory = (typeof ESSAY_CATEGORIES)[number]['id'];

export const isEssayCategory = (value: unknown): value is EssayCategory =>
  ESSAY_CATEGORIES.some((category) => category.id === value);
