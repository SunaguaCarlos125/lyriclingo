function cleanForSearch(title: string): string {
  return title
    .replace(/\s*\(feat\..*?\)/gi, "")
    .replace(/\s*\[feat\..*?\]/gi, "")
    .replace(/\s*-\s*(Remaster(ed)?|Radio Edit|Single Version).*$/i, "")
    .trim();
}

async function isEmbeddable(videoId: string): Promise<boolean> {
  try {
    const res = await fetch(
      `https://www.youtube.com/oembed?url=${encodeURIComponent(
        `https://www.youtube.com/watch?v=${videoId}`
      )}&format=json`,
      {
        headers: { "User-Agent": "Minuet/1.0" },
        signal: AbortSignal.timeout(4000),
      }
    );
    return res.ok;
  } catch {
    return false;
  }
}

async function searchCandidateIds(query: string): Promise<string[]> {
  try {
    const res = await fetch(
      `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`,
      {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
          "Accept-Language": "en-US,en;q=0.9",
        },
        signal: AbortSignal.timeout(6000),
      }
    );
    if (!res.ok) return [];
    const html = await res.text();
    const matches = [
      ...html.matchAll(/"videoRenderer":\{"videoId":"([a-zA-Z0-9_-]{11})"/g),
    ];
    const unique = new Set<string>();
    for (const m of matches) {
      unique.add(m[1]);
      if (unique.size >= 4) break;
    }
    return [...unique];
  } catch {
    return [];
  }
}

export async function findYouTubeAudioVideoId(
  title: string,
  artist: string
): Promise<string | null> {
  const cleanedTitle = cleanForSearch(title);
  const primaryArtist =
    artist && artist.toLowerCase() !== "artista desconocido"
      ? artist.split(",")[0].trim()
      : "";

  const queries = [
    // Official Topic/auto-generated audio matches Spotify studio timing 1:1
    `${cleanedTitle} ${primaryArtist} "Provided to YouTube"`.trim(),
    `${cleanedTitle} ${primaryArtist} official audio`.trim(),
  ];

  for (const query of queries) {
    const candidates = await searchCandidateIds(query);
    for (const id of candidates.slice(0, 3)) {
      if (await isEmbeddable(id)) {
        return id;
      }
    }
  }

  return null;
}
