import { NextResponse } from "next/server";
import { z } from "zod";
import { generateEnglishLesson } from "@/lib/gemini";
import { fetchLyricsFromLrcLib } from "@/lib/lyrics";
import { resolveSpotifyTrack } from "@/lib/spotify";
import type { LessonApiResponse, TrackInfo } from "@/lib/types";

const requestSchema = z.object({
  spotifyUrl: z.string().trim().optional().default(""),
  manualTitle: z.string().trim().optional().default(""),
  manualArtist: z.string().trim().optional().default(""),
  manualLyrics: z.string().trim().optional().default(""),
  level: z.enum(["A1", "A2", "B1", "B2", "C1"]).default("B1"),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = requestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Datos de solicitud inválidos. Revisa el enlace o el nivel seleccionado." },
        { status: 400 }
      );
    }

    const { spotifyUrl, manualTitle, manualArtist, manualLyrics, level } = parsed.data;

    if (!spotifyUrl && !manualTitle && !manualLyrics) {
      return NextResponse.json(
        {
          error:
            "Pega un enlace de Spotify o escribe el nombre de la canción / letra para generar la lección.",
        },
        { status: 400 }
      );
    }

    // 1. Resolve track metadata
    let track: TrackInfo;
    if (spotifyUrl) {
      track = await resolveSpotifyTrack(spotifyUrl);
      if (manualTitle) track.title = manualTitle;
      if (manualArtist) track.artist = manualArtist;
    } else {
      track = {
        title: manualTitle || "Canción personalizada",
        artist: manualArtist || "Artista desconocido",
      };
    }

    // 2. Obtain lyrics (manual override or LRCLIB lookup)
    let lyrics = manualLyrics;
    let lyricsSource: "lrclib" | "manual" = "manual";

    if (!lyrics) {
      const lookup = await fetchLyricsFromLrcLib(track.title, track.artist);
      if (!lookup) {
        return NextResponse.json(
          {
            code: "LYRICS_NOT_FOUND",
            track,
            error:
              "Encontramos la canción, pero no su letra automática. Pega la letra abajo para generar tu lección de inglés.",
          },
          { status: 422 }
        );
      }

      lyrics = lookup.lyrics;
      lyricsSource = "lrclib";
      if (
        lookup.matchedArtist &&
        (track.artist === "Artista desconocido" ||
          track.artist.toLowerCase() === track.title.toLowerCase())
      ) {
        track.artist = lookup.matchedArtist;
      }
    }

    if (lyrics.length < 30) {
      return NextResponse.json(
        {
          error:
            "La letra es demasiado corta para crear una lección útil. Pega al menos un verso o coro.",
        },
        { status: 400 }
      );
    }

    // 3. Generate lesson with Gemini API
    const lesson = await generateEnglishLesson({
      track,
      lyrics,
      level,
    });

    const response: LessonApiResponse = {
      track,
      lyricsSource,
      level,
      lesson,
    };

    return NextResponse.json(response);
  } catch (err: unknown) {
    const message =
      err instanceof Error
        ? err.message
        : "Ocurrió un error inesperado al generar la lección.";
    console.error("[/api/lesson] Error:", err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
