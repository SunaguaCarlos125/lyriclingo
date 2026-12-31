interface LrcLibItem {
  id: number;
  trackName?: string;
  artistName?: string;
  plainLyrics?: string | null;
  syncedLyrics?: string | null;
  instrumental?: boolean;
}

export interface LyricsLookupResult {
  lyrics: string;
  matchedTitle?: string;
  matchedArtist?: string;
}

function cleanTrackTitle(title: string): string {
  return title
    .replace(/\s*\(feat\..*?\)/gi, "")
    .replace(/\s*\[feat\..*?\]/gi, "")
    .replace(/\s*-\s*(Remaster(ed)?|Radio Edit|Single Version|Live|Acoustic|Bonus Track).*$/i, "")
    .replace(/\s*\((Remaster(ed)?|Radio Edit|Single Version|Live|Acoustic|Official.*?)\)/gi, "")
    .trim();
}

function stripLrcTimestamps(synced: string): string {
  return synced
    .replace(/\[\d{1,2}:\d{2}(?:\.\d{1,3})?\]\s*/g, "")
    .trim();
}

function extractLyricsFromItem(item: LrcLibItem): string | null {
  if (item.instrumental) return null;
  if (item.plainLyrics && item.plainLyrics.trim().length > 20) {
    return item.plainLyrics.trim();
  }
  if (item.syncedLyrics && item.syncedLyrics.trim().length > 20) {
    return stripLrcTimestamps(item.syncedLyrics);
  }
  return null;
}

export async function fetchLyricsFromLrcLib(
  title: string,
  artist: string
): Promise<LyricsLookupResult | null> {
  const cleanedTitle = cleanTrackTitle(title);
  const primaryArtist = artist.split(",")[0].trim();

  // 1. Direct lookup with artist + track
  if (primaryArtist && primaryArtist.toLowerCase() !== "artista desconocido") {
    try {
      const params = new URLSearchParams({
        track_name: cleanedTitle,
        artist_name: primaryArtist,
      });
      const res = await fetch(`https://lrclib.net/api/get?${params.toString()}`, {
        headers: { "User-Agent": "LyricLingo/1.0 (Educational English App)" },
        signal: AbortSignal.timeout(8000),
      });

      if (res.ok) {
        const item = (await res.json()) as LrcLibItem;
        const lyrics = extractLyricsFromItem(item);
        if (lyrics) {
          return {
            lyrics,
            matchedTitle: item.trackName,
            matchedArtist: item.artistName,
          };
        }
      }
    } catch {
      // Fall through to search endpoint
    }
  }

  // 2. Broader search endpoint fallback
  try {
    const query =
      primaryArtist && primaryArtist.toLowerCase() !== "artista desconocido"
        ? `${cleanedTitle} ${primaryArtist}`
        : cleanedTitle;

    const searchParams = new URLSearchParams({ q: query });
    const searchRes = await fetch(
      `https://lrclib.net/api/search?${searchParams.toString()}`,
      {
        headers: { "User-Agent": "LyricLingo/1.0 (Educational English App)" },
        signal: AbortSignal.timeout(8000),
      }
    );

    if (searchRes.ok) {
      const items = (await searchRes.json()) as LrcLibItem[];
      for (const item of items) {
        const lyrics = extractLyricsFromItem(item);
        if (lyrics) {
          return {
            lyrics,
            matchedTitle: item.trackName,
            matchedArtist: item.artistName,
          };
        }
      }
    }
  } catch {
    // Return null so caller can offer manual lyrics fallback
  }

  return null;
}
