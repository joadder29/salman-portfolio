import { createCrudService } from './crud.factory';
import prisma from '../config/db';
import { NotFoundError } from '../helpers/errors';
import type { CreateVideoInput, UpdateVideoInput } from '../validators/video.validator';
import type { PaginationParams } from '../helpers/pagination';

const baseCrud = createCrudService<CreateVideoInput, UpdateVideoInput>('video');

function extractYouTubeId(url: string): string | null {
  if (!url) return null;
  const match = url.trim().match(
    /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=|shorts\/|live\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/i
  );
  return match ? match[1] : null;
}

function normalizeVideoData(data: any) {
  const out = { ...data };

  if (typeof out.videoUrl === 'string') {
    const trimmedUrl = out.videoUrl.trim();
    const ytId = extractYouTubeId(trimmedUrl);
    if (!ytId && trimmedUrl && !/^https?:\/\//i.test(trimmedUrl)) {
      out.videoUrl = `https://${trimmedUrl}`;
    } else {
      out.videoUrl = trimmedUrl;
    }
  }

  if (typeof out.thumbnailUrl === 'string') {
    const trimmedThumb = out.thumbnailUrl.trim();
    out.thumbnailUrl = trimmedThumb === '' ? null : trimmedThumb;
  }

  if (out.videoUrl && !out.thumbnailUrl) {
    const id = extractYouTubeId(out.videoUrl);
    if (id) {
      out.thumbnailUrl = `https://img.youtube.com/vi/${id}/hqdefault.jpg`;
    }
  }
  return out;
}

export const videoService = {
  ...baseCrud,

  /** Automatically generate and attach YouTube thumbnail if not explicitly provided */
  async create(data: CreateVideoInput) {
    return baseCrud.create(normalizeVideoData(data));
  },

  /** Ensure video URL and thumbnail are normalized on update */
  async update(id: string, data: UpdateVideoInput) {
    return baseCrud.update(id, normalizeVideoData(data));
  },

  /** Override findAll to support category filtering + fallback YouTube thumbnails */
  async findAll(params?: PaginationParams, filters?: { category?: string; featured?: boolean }) {
    const where: Record<string, unknown> = {};
    if (filters?.category) where.category = filters.category;
    if (filters?.featured !== undefined) where.featured = filters.featured;

    const result = await baseCrud.findAll(params, where);
    return {
      items: (result.items as any[]).map(normalizeVideoData),
      total: result.total,
    };
  },

  /** Override findById to include approved comments */
  async findByIdWithComments(id: string) {
    const item = await prisma.video.findUnique({
      where: { id },
      include: {
        comments: {
          where: { status: 'APPROVED' },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!item) {
      throw new NotFoundError('Video');
    }

    return normalizeVideoData(item);
  },
};
