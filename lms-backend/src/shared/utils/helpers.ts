import { v4 as uuidv4 } from 'uuid';

/**
 * Generate a URL-friendly slug from a string.
 * Appends a short UUID suffix to ensure uniqueness.
 */
export function generateSlug(text: string): string {
  const base = text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
    .substring(0, 80);

  const suffix = uuidv4().split('-')[0]; // 8-char hex
  return `${base}-${suffix}`;
}

/**
 * Calculate estimated reading/watch time in minutes.
 */
export function estimateDuration(contentLength: number, type: 'text' | 'video' = 'text'): number {
  if (type === 'video') return Math.ceil(contentLength / 60); // seconds to minutes
  return Math.ceil(contentLength / 1500); // ~1500 chars per minute reading
}
