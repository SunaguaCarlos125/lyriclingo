import type { AudioClip } from "./types";

interface LrcLibItem {
  id: number;
  trackName?: string;
  artistName?: string;
  plainLyrics?: string | null;
  syncedLyrics?: string | null;
  instrumental?: boolean;
}

export interface TimedLyricLine {
  timeSec: number;
  text: string;
}

export interface LyricsLookupResult {
  lyrics: string;
  timedLines: TimedLyricLine[];
  matchedTitle?: string;
  matchedArtist?: string;
}

function cleanTrackTitle(title: string): string {
  return title
    .replace(/\s*\(feat\..*?\)/gi, "")
    .replace(/\s*\[feat\..*?\]/gi, "")
    .replace(
      /\s*-\s*(Remaster(ed)?|Radio Edit|Single Version|Live|Acoustic|Bonus Track).*$/i,
      ""
    )
    .replace(
      /\s*\((Remaster(ed)?|Radio Edit|Single Version|Live|Acoustic|Official.*?)\)/gi,
      ""
    )
    .trim();
}

export function parseSyncedLyrics(synced?: string | null): TimedLyricLine[] {
  if (!synced) return [];
  const lines: TimedLyricLine[] = [];
  const regex = /\[(\d{1,2}):(\d{2})(?:\.(\d{1,3}))?\]\s*(.*)/;

  for (const rawLine of synced.split(/\r?\n/)) {
    const match = rawLine.match(regex);
    if (!match) continue;
    const mins = Number(match[1]);
    const secs = Number(match[2]);
    const msPart = match[3] ? Number(match[3].padEnd(3, "0")) / 1000 : 0;
    const text = match[4].trim();
    if (!text) continue;
    lines.push({
      timeSec: mins * 60 + secs + msPart,
      text,
    });
  }

  return lines.sort((a, b) => a.timeSec - b.timeSec);
}

function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/[^a-z0-9'\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function findClipForSnippet(
  timedLines: TimedLyricLine[],
  snippet: string
): AudioClip | null {
  if (!timedLines.length || !snippet) return null;

  const targetNorm = normalizeText(snippet);
  if (targetNorm.length < 4) return null;

  const targetWords = targetNorm.split(" ").filter((w) => w.length > 1);
  if (!targetWords.length) return null;

  let bestIndex = -1;
  let bestScore = 0;

  for (let i = 0; i < timedLines.length; i++) {
    const lineNorm = normalizeText(timedLines[i].text);
    if (!lineNorm) continue;

    // Strong substring match
    if (lineNorm.includes(targetNorm) || targetNorm.includes(lineNorm)) {
      bestIndex = i;
      bestScore = 1;
      break;
    }

    // Check overlap with current line (and combined with next line in case snippet spans 2 lines)
    const combinedNorm =
      i + 1 < timedLines.length
        ? `${lineNorm} ${normalizeText(timedLines[i + 1].text)}`
        : lineNorm;

    const candidateWords = new Set(combinedNorm.split(" "));
    let hits = 0;
    for (const word of targetWords) {
      if (candidateWords.has(word)) hits++;
    }

    const score = hits / targetWords.length;
    if (score > bestScore) {
      bestScore = score;
      bestIndex = i;
    }
  }

  if (bestIndex === -1 || bestScore < 0.55) {
    return null;
  }

  const matched = timedLines[bestIndex];
  const next = timedLines[bestIndex + 1];
  const startSec = Math.max(0, Math.floor(matched.timeSec) - 1);
  const defaultEnd = startSec + 8;
  const endSec = next
    ? Math.max(startSec + 5, Math.min(startSec + 11, Math.ceil(next.timeSec) + 2))
    : defaultEnd;

  return { startSec, endSec };
}

function stripLrcTimestamps(synced: string): string {
  return synced
    .replace(/\[\d{1,2}:\d{2}(?:\.\d{1,3})?\]\s*/g, "")
    .trim();
}

function extractLyricsFromItem(item: LrcLibItem): {
  lyrics: string;
  timedLines: TimedLyricLine[];
} | null {
  if (item.instrumental) return null;
  const timedLines = parseSyncedLyrics(item.syncedLyrics);

  if (item.plainLyrics && item.plainLyrics.trim().length > 20) {
    return {
      lyrics: item.plainLyrics.trim(),
      timedLines,
    };
  }
  if (item.syncedLyrics && item.syncedLyrics.trim().length > 20) {
    return {
      lyrics: stripLrcTimestamps(item.syncedLyrics),
      timedLines,
    };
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
        headers: { "User-Agent": "Minuet/1.0 (Educational English App)" },
        signal: AbortSignal.timeout(8000),
      });

      if (res.ok) {
        const item = (await res.json()) as LrcLibItem;
        const extracted = extractLyricsFromItem(item);
        if (extracted) {
          return {
            ...extracted,
            matchedTitle: item.trackName,
            matchedArtist: item.artistName,
          };
        }
      }
    } catch {
      // Fall through to search endpoint
    }
  }

  // 2. Broader search endpoint fallback (prefer entries that have syncedLyrics)
  try {
    const query =
      primaryArtist && primaryArtist.toLowerCase() !== "artista desconocido"
        ? `${cleanedTitle} ${primaryArtist}`
        : cleanedTitle;

    const searchParams = new URLSearchParams({ q: query });
    const searchRes = await fetch(
      `https://lrclib.net/api/search?${searchParams.toString()}`,
      {
        headers: { "User-Agent": "Minuet/1.0 (Educational English App)" },
        signal: AbortSignal.timeout(8000),
      }
    );

    if (searchRes.ok) {
      const items = (await searchRes.json()) as LrcLibItem[];
      // Prefer items with synced lyrics first
      const sorted = [...items].sort(
        (a, b) => (b.syncedLyrics ? 1 : 0) - (a.syncedLyrics ? 1 : 0)
      );
      for (const item of sorted) {
        const extracted = extractLyricsFromItem(item);
        if (extracted) {
          return {
            ...extracted,
            matchedTitle: item.trackName,
            matchedArtist: item.artistName,
          };
        }
      }
    }
  } catch {
    // Return null so caller can report not found
  }

  return null;
}
