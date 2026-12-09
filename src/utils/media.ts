const mediaBase = (import.meta.env.PUBLIC_MEDIA_BASE_URL || '/media').replace(/\/$/, '');

/** Resolve an editorial image reference to a URL. Absolute URLs and site paths pass through. */
export function mediaUrl(src: string | undefined): string | undefined {
  if (!src) return undefined;
  if (/^https?:\/\//.test(src) || src.startsWith('/')) return src;
  return `${mediaBase}/${src.replace(/^\/+/, '')}`;
}
