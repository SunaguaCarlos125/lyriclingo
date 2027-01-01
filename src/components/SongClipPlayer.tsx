"use client";

import { useState } from "react";
import { Minus, Plus, RotateCcw, X } from "lucide-react";
import type { AudioClip } from "@/lib/types";

export interface ActiveClipState {
  snippet: string;
  clip: AudioClip;
}

interface SongClipPlayerProps {
  videoId: string;
  active: ActiveClipState;
  onClose: () => void;
}

export function formatTime(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function SongClipPlayer({
  videoId,
  active,
  onClose,
}: SongClipPlayerProps) {
  const [offsetSec, setOffsetSec] = useState(0);
  const [replayNonce, setReplayNonce] = useState(0);

  const startSec = Math.max(0, active.clip.startSec + offsetSec);
  const endSec = Math.max(startSec + 4, active.clip.endSec + offsetSec);

  const embedUrl = `https://www.youtube.com/embed/${videoId}?start=${startSec}&end=${endSec}&autoplay=1&rel=0&playsinline=1&modestbranding=1`;

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-800 bg-slate-950/95 p-3 shadow-2xl backdrop-blur-lg sm:bottom-4 sm:inset-x-auto sm:right-4 sm:w-[400px] sm:rounded-2xl sm:border">
      <div className="mb-2 flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-medium italic text-emerald-200">
            “{active.snippet}”
          </p>
          <p className="mt-0.5 text-[11px] text-slate-400">
            Fragmento {formatTime(startSec)} – {formatTime(endSec)}
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar reproductor"
          className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-400 transition hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-800 bg-black">
        <iframe
          key={`${videoId}-${startSec}-${endSec}-${replayNonce}`}
          src={embedUrl}
          title="Fragmento de la canción"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="h-[110px] w-full sm:h-[120px]"
        />
      </div>

      <div className="mt-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setOffsetSec((prev) => prev - 2)}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1 text-[11px] font-medium text-slate-300 transition hover:border-slate-700 hover:text-white"
          >
            <Minus className="h-3 w-3" />
            2s
          </button>
          <button
            type="button"
            onClick={() => setOffsetSec((prev) => prev + 2)}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1 text-[11px] font-medium text-slate-300 transition hover:border-slate-700 hover:text-white"
          >
            <Plus className="h-3 w-3" />
            2s
          </button>
        </div>

        <button
          type="button"
          onClick={() => setReplayNonce((n) => n + 1)}
          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-300 transition hover:bg-emerald-500/20"
        >
          <RotateCcw className="h-3 w-3" />
          Repetir
        </button>
      </div>
    </div>
  );
}
