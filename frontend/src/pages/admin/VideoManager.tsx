import React from 'react';
import { Sparkles } from 'lucide-react';
import { EntityManager, FieldConfig } from './EntityManager';
import { videoApi, Video } from '@/api/content.api';
import { YouTubeIcon } from '@/utils/youtube';
import { FacebookIcon } from '@/utils/video';

const fields: FieldConfig[] = [
  {
    key: 'title',
    label: 'Video Title',
    type: 'text',
    placeholder: 'e.g. Smart Hall IoT Demo & Pitch',
    required: true,
  },
  {
    key: 'category',
    label: 'Category',
    type: 'text',
    placeholder: 'e.g. IoT / Keynote / Travel / Tech Talk',
  },
  {
    key: 'videoUrl',
    label: 'Video Link (YouTube or Facebook)',
    type: 'youtube',
    placeholder: 'https://www.youtube.com/watch?v=..., https://www.facebook.com/..., or https://fb.watch/...',
    required: true,
  },
  {
    key: 'thumbnailUrl',
    label: 'Custom Thumbnail Image (Recommended for Facebook, Optional for YouTube)',
    type: 'image',
    placeholder: 'Paste direct thumbnail image URL or upload one...',
    required: false,
  },
  {
    key: 'description',
    label: 'Video Overview & Context',
    type: 'textarea',
    placeholder: 'Summary of the demonstration, project scope, or presentation context...',
  },
];

export const VideoManager: React.FC = () => {
  return (
    <EntityManager<Video>
      title="Video Showcase"
      singularTitle="Video"
      description="Manage video presentations with YouTube and Facebook links, automatic YouTube thumbnails, and custom Facebook thumbnail URLs."
      icon={<YouTubeIcon className="w-5 h-5 text-red-500" />}
      fields={fields}
      useGetAll={videoApi.useGetAll}
      useCreate={videoApi.useCreate}
      useUpdate={videoApi.useUpdate}
      useDelete={videoApi.useDelete}
      headerBanner={
        <div className="relative overflow-hidden rounded-3xl border border-red-500/20 bg-gradient-to-r from-red-500/10 via-card/80 to-blue-500/10 p-5 shadow-xl backdrop-blur-xl">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-2xl bg-red-500/15 border border-red-500/25 text-red-500 shrink-0 mt-0.5 shadow-inner flex items-center gap-1.5">
              <YouTubeIcon className="w-5 h-5" />
              <FacebookIcon className="w-5 h-5 text-blue-500" />
            </div>
            <div className="space-y-1.5 max-w-4xl">
              <div className="flex items-center gap-2.5 flex-wrap">
                <span className="text-xs font-bold uppercase tracking-wider text-red-400 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" /> YouTube &amp; Facebook Video Showcase
                </span>
                <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-red-500/10 text-red-400 border border-red-500/20 font-mono font-medium">
                  Auto YouTube Thumbnails
                </span>
                <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 font-mono font-medium">
                  Custom Facebook Thumbnails
                </span>
              </div>
              <p className="text-xs sm:text-sm text-foreground/90 leading-relaxed font-medium">
                Add videos by pasting YouTube links (<code className="text-red-400 font-mono">youtube.com</code>, <code className="text-red-400 font-mono">youtu.be</code>, Shorts) or Facebook video/post links (<code className="text-blue-400 font-mono">facebook.com</code>, <code className="text-blue-400 font-mono">fb.watch</code>). YouTube thumbnails are generated automatically; for Facebook videos, upload or paste a Custom Thumbnail Image URL below.
              </p>
            </div>
          </div>
        </div>
      }
    />
  );
};
