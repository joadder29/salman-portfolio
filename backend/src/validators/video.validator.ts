import { z } from 'zod';

const YOUTUBE_REGEX =
  /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=|shorts\/|live\/)|youtu\.be\/)[a-zA-Z0-9_-]{11}/i;

function isFacebookVideoUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  const normalized = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(normalized);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    const isFbHost =
      host === 'facebook.com' ||
      host.endsWith('.facebook.com') ||
      host === 'fb.watch' ||
      host.endsWith('.fb.watch');
    if (!isFbHost) return false;
    return parsed.pathname.length > 1 || parsed.search.length > 1;
  } catch {
    return false;
  }
}

export function isSupportedVideoUrl(url: string): boolean {
  const trimmed = url.trim();
  return YOUTUBE_REGEX.test(trimmed) || isFacebookVideoUrl(trimmed);
}

export const createVideoSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional().nullable(),
  videoUrl: z
    .string()
    .min(1, 'Video URL is required')
    .refine((url) => isSupportedVideoUrl(url), {
      message:
        'Only valid YouTube or Facebook video links are allowed (e.g. youtube.com, youtu.be, facebook.com, or fb.watch)',
    }),
  thumbnailUrl: z
    .string()
    .trim()
    .refine(
      (val) => val === '' || /^https?:\/\//i.test(val) || val.startsWith('/'),
      { message: 'Thumbnail URL must be a valid http(s) URL or relative path' }
    )
    .optional()
    .nullable(),
  category: z.string().optional().nullable(),
  duration: z.number().int().positive().optional().nullable(),
  featured: z.boolean().optional(),
  order: z.number().int().optional(),
});

export const updateVideoSchema = createVideoSchema.partial();

export type CreateVideoInput = z.infer<typeof createVideoSchema>;
export type UpdateVideoInput = z.infer<typeof updateVideoSchema>;
