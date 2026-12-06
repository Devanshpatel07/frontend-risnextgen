const YOUTUBE_ID_REGEX = /^[a-zA-Z0-9_-]{11}$/;

/**
 * Extracts a canonical 11-character YouTube video ID from standard watch URLs
 * (regardless of query param ordering), youtu.be, youtube-nocookie, studio.youtube.com,
 * shorts, live, embed URLs, full <iframe> embed snippets, or raw 11-char IDs.
 */
export function extractYouTubeVideoId(rawInput: string): string | null {
  if (!rawInput) return null;
  const trimmed = rawInput.replace(/[\u200B-\u200D\uFEFF]/g, '').trim();
  if (!trimmed) return null;

  // Support pasting full <iframe src="..."> embed snippets copied from YouTube
  const iframeSrcMatch = trimmed.match(/<iframe[^>]+src=["']([^"']+)["']/i);
  const cleaned = (iframeSrcMatch ? iframeSrcMatch[1] : trimmed)
    .trim()
    .replace(/^["'<]+|["'>]+$/g, '');
  if (!cleaned) return null;

  if (YOUTUBE_ID_REGEX.test(cleaned)) {
    return cleaned;
  }

  let parsed: URL;
  try {
    parsed = new URL(
      /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(cleaned) ? cleaned : `https://${cleaned}`
    );
  } catch {
    return null;
  }

  const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
  if (host === 'youtu.be') {
    const seg = parsed.pathname.split('/').filter(Boolean)[0] || '';
    return YOUTUBE_ID_REGEX.test(seg) ? seg : null;
  }

  const allowedHosts = new Set([
    'youtube.com',
    'm.youtube.com',
    'youtube-nocookie.com',
    'music.youtube.com',
    'studio.youtube.com',
    'gaming.youtube.com'
  ]);
  if (!allowedHosts.has(host)) {
    return null;
  }

  // Handle YouTube attribution links wrapping /watch?v=...
  const attrU = parsed.searchParams.get('u');
  if (parsed.pathname === '/attribution_link' && attrU) {
    return extractYouTubeVideoId(
      `https://www.youtube.com${attrU.startsWith('/') ? '' : '/'}${attrU}`
    );
  }

  const vParam = parsed.searchParams.get('v') || parsed.searchParams.get('vi');
  if (vParam && YOUTUBE_ID_REGEX.test(vParam)) {
    return vParam;
  }

  const segments = parsed.pathname.split('/').filter(Boolean);
  for (const prefix of ['embed', 'shorts', 'live', 'v', 'e', 'video']) {
    if (segments[0] === prefix && segments[1] && YOUTUBE_ID_REGEX.test(segments[1])) {
      return segments[1];
    }
  }

  return null;
}
