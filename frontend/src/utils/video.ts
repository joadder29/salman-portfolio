import React from 'react';
import {
  extractYouTubeId,
  getYouTubeEmbedUrl,
  getYouTubeThumbnail,
  getYouTubeWatchUrl,
  isValidYouTubeUrl,
} from './youtube';

export type VideoPlatform = 'youtube' | 'facebook';

/**
 * Checks whether a URL is a valid Facebook video/post/reel link
 * (`facebook.com` subdomains or `fb.watch` short links).
 */
export function isFacebookVideoUrl(url: string): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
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

export function getVideoPlatform(url: string): VideoPlatform | null {
  if (isFacebookVideoUrl(url)) return 'facebook';
  if (isValidYouTubeUrl(url)) return 'youtube';
  return null;
}

export function isValidVideoUrl(url: string): boolean {
  return getVideoPlatform(url) !== null;
}

/**
 * Normalizes a Facebook video/post link into an openable https URL.
 */
export function getFacebookWatchUrl(url: string): string {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

/**
 * Returns Facebook plugin embed URL for standalone video pages.
 */
export function getFacebookEmbedUrl(url: string): string {
  const watchUrl = getFacebookWatchUrl(url);
  if (!watchUrl) return '';
  return `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(watchUrl)}&show_text=false&t=0`;
}

/**
 * Returns the canonical external watch URL for either YouTube or Facebook.
 */
export function getVideoWatchUrl(url: string): string {
  if (!url || typeof url !== 'string') return '';
  if (isFacebookVideoUrl(url)) return getFacebookWatchUrl(url);
  if (extractYouTubeId(url)) return getYouTubeWatchUrl(url);
  const trimmed = url.trim();
  return /^https?:\/\//i.test(trimmed) ? trimmed : '';
}

/**
 * Resolves the display thumbnail: explicit custom thumbnailUrl takes precedence,
 * falling back to automatic CDN thumbnails for YouTube.
 */
export function getVideoThumbnail(videoUrl: string, thumbnailUrl?: string | null): string {
  const custom = thumbnailUrl?.trim();
  if (custom) return custom;
  if (isValidYouTubeUrl(videoUrl)) return getYouTubeThumbnail(videoUrl);
  return '';
}

/**
 * Returns the appropriate iframe embed URL for YouTube or Facebook.
 */
export function getVideoEmbedUrl(url: string, autoplay = true): string {
  if (isFacebookVideoUrl(url)) return getFacebookEmbedUrl(url);
  return getYouTubeEmbedUrl(url, autoplay);
}

export const FacebookIcon: React.FC<React.SVGProps<SVGSVGElement>> = ({ className, ...props }) =>
  React.createElement(
    'svg',
    {
      viewBox: '0 0 24 24',
      fill: 'currentColor',
      className: className || 'w-5 h-5',
      ...props,
    },
    React.createElement('path', {
      d: 'M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z',
    })
  );
