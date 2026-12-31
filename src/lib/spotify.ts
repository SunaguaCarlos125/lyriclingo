import type { TrackInfo } from "./types";

const SPOTIFY_TRACK_REGEX =
  /(?:https?:\/\/open\.spotify\.com\/(?:intl-[a-z]{2}\/)?track\/|spotify:track:)([a-zA-Z0-9]{22})/;

export function extractSpotifyTrackId(input: string): string | null {
  const match = input.trim().match(SPOTIFY_TRACK_REGEX);
  return match ? match[1] : null;
}

function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .trim();
}

export async function resolveSpotifyTrack(spotifyUrl: string): Promise<TrackInfo> {
  const trackId = extractSpotifyTrackId(spotifyUrl);
  if (!trackId) {
    throw new Error(
      "El enlace no parece ser una canción válida de Spotify. Usa un link como https://open.spotify.com/track/..."
    );
  }

  const canonicalUrl = `https://open.spotify.com/track/${trackId}`;
  let title = "";
  let artist = "";
  let thumbnailUrl: string | undefined;

  // 1. Try Spotify oEmbed (fast, reliable for title + cover art)
  try {
    const oembedRes = await fetch(
      `https://open.spotify.com/oembed?url=${encodeURIComponent(canonicalUrl)}`,
      {
        headers: { "User-Agent": "LyricLingo/1.0" },
        signal: AbortSignal.timeout(8000),
      }
    );
    if (oembedRes.ok) {
      const data = (await oembedRes.json()) as {
        title?: string;
        thumbnail_url?: string;
      };
      if (data.title) title = data.title.trim();
      if (data.thumbnail_url) thumbnailUrl = data.thumbnail_url;
    }
  } catch {
    // Fallback to HTML scraping below
  }

  // 2. Fetch Spotify public track page metadata to reliably extract the artist
  try {
    const pageRes = await fetch(canonicalUrl, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
        "Accept-Language": "en-US,en;q=0.9",
      },
      signal: AbortSignal.timeout(8000),
    });

    if (pageRes.ok) {
      const html = await pageRes.text();

      // Match <title>Song Name - song and lyrics by Artist Name | Spotify</title>
      const titleTagMatch = html.match(/<title>([^<]+)<\/title>/i);
      if (titleTagMatch) {
        const rawTitle = decodeHtmlEntities(titleTagMatch[1]);
        const byMatch = rawTitle.match(
          /^(.+?)\s*-\s*(?:song(?:\s+and\s+lyrics)?\s+by|canción(?:\s+y\s+letra)?\s+de)\s+(.+?)\s*\|\s*Spotify$/i
        );
        if (byMatch) {
          if (!title) title = byMatch[1].trim();
          artist = byMatch[2].trim();
        }
      }

      // Prefer music:musician_description if present
      if (!artist) {
        const musicianMatch = html.match(
          /<meta[^>]+name=["']music:musician_description["'][^>]+content=["']([^"']+)["']/i
        );
        if (musicianMatch) {
          artist = decodeHtmlEntities(musicianMatch[1]);
        }
      }

      // Fallback: og:description is usually "Artist · Song · 2020" or "Listen to Song on Spotify. Artist · Song · 2020."
      if (!artist) {
        const ogDescMatch = html.match(
          /<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']+)["']/i
        );
        if (ogDescMatch) {
          const desc = decodeHtmlEntities(ogDescMatch[1])
            .replace(/^Listen to .+? on Spotify\.\s*/i, "")
            .replace(/^Escucha .+? en Spotify\.\s*/i, "");
          const parts = desc.split("·").map((p) => p.trim());
          if (parts.length >= 2 && parts[0] && parts[0].toLowerCase() !== title.toLowerCase()) {
            artist = parts[0];
          }
        }
      }

      if (artist && title && artist.toLowerCase() === title.toLowerCase()) {
        artist = "";
      }

      // Fallback for title via og:title
      if (!title) {
        const ogTitleMatch = html.match(
          /<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i
        );
        if (ogTitleMatch) {
          title = decodeHtmlEntities(ogTitleMatch[1]);
        }
      }

      // Fallback for thumbnail via og:image
      if (!thumbnailUrl) {
        const ogImageMatch = html.match(
          /<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i
        );
        if (ogImageMatch) {
          thumbnailUrl = ogImageMatch[1];
        }
      }
    }
  } catch {
    // Ignore page fetch errors if oEmbed worked
  }

  if (!title) {
    throw new Error(
      "No pudimos leer la información de esa canción de Spotify. Verifica que el enlace sea público o ingresa el título y artista manualmente."
    );
  }

  return {
    title,
    artist: artist || "Artista desconocido",
    thumbnailUrl,
    spotifyUrl: canonicalUrl,
    trackId,
  };
}
