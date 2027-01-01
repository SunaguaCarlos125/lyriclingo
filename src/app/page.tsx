"use client";

import { useState } from "react";
import { AlertCircle, Loader2, Music, Sparkles } from "lucide-react";
import type { EnglishLevel, LessonApiResponse } from "@/lib/types";
import { LessonView } from "@/components/LessonView";
import { MinuetLogo } from "@/components/MinuetLogo";

const LEVELS: { value: EnglishLevel; label: string; desc: string }[] = [
  { value: "A1", label: "A1", desc: "Principiante" },
  { value: "A2", label: "A2", desc: "Elemental" },
  { value: "B1", label: "B1", desc: "Intermedio" },
  { value: "B2", label: "B2", desc: "Intermedio+" },
  { value: "C1", label: "C1", desc: "Avanzado" },
];

export default function HomePage() {
  const [spotifyUrl, setSpotifyUrl] = useState("");
  const [level, setLevel] = useState<EnglishLevel>("B1");

  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<LessonApiResponse | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!spotifyUrl.trim()) {
      setError("Pega un enlace de Spotify.");
      return;
    }

    setLoading(true);
    setLoadingStep("Buscando tu canción...");

    const timer = setTimeout(() => {
      setLoadingStep("Estamos haciendo tu lección...");
    }, 2200);

    try {
      const res = await fetch("/api/lesson", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          spotifyUrl: spotifyUrl.trim(),
          level,
        }),
      });

      const payload = await res.json();

      if (!res.ok) {
        setError(payload.error || "No se pudo generar la lección.");
        return;
      }

      setResult(payload as LessonApiResponse);
    } catch {
      setError("No pudimos conectar con el servidor. Inténtalo de nuevo.");
    } finally {
      clearTimeout(timer);
      setLoading(false);
      setLoadingStep("");
    }
  };

  return (
    <main className="relative min-h-screen overflow-x-hidden">
      {/* Subtle background glow */}
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute -top-40 left-1/2 h-[320px] w-[520px] -translate-x-1/2 rounded-full bg-emerald-500/10 blur-3xl sm:h-[420px] sm:w-[720px]" />
        <div className="absolute bottom-0 right-0 h-[240px] w-[320px] rounded-full bg-indigo-500/10 blur-3xl sm:h-[300px] sm:w-[420px]" />
      </div>

      <div className="mx-auto max-w-5xl px-3.5 py-8 sm:px-6 sm:py-12 lg:px-8">
        {/* Minimal Header */}
        <header className="mb-7 flex items-center justify-center gap-3 sm:mb-9">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-emerald-500/35 bg-emerald-500/10 shadow-[0_0_24px_rgba(16,185,129,0.22)] sm:h-13 sm:w-13">
            <MinuetLogo className="h-9 w-9 sm:h-10 sm:w-10" />
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
            Minuet<span className="text-emerald-400">.</span>
          </h1>
        </header>

        {/* Minimal Form Card */}
        <form
          onSubmit={handleSubmit}
          className="mb-8 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 shadow-2xl backdrop-blur sm:mb-10 sm:rounded-3xl sm:p-6"
        >
          <div className="space-y-4 sm:space-y-5">
            {/* Spotify URL Input */}
            <div>
              <label
                htmlFor="spotify-url"
                className="mb-2 block text-sm font-semibold text-slate-200"
              >
                Enlace de Spotify
              </label>
              <div className="relative">
                <Music className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-emerald-400 sm:left-4" />
                <input
                  id="spotify-url"
                  type="text"
                  inputMode="url"
                  value={spotifyUrl}
                  onChange={(e) => setSpotifyUrl(e.target.value)}
                  className="w-full rounded-2xl border border-slate-700/80 bg-slate-950/80 py-3.5 pl-11 pr-3.5 text-base text-white focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 sm:pl-12 sm:pr-4 sm:text-sm"
                />
              </div>
            </div>

            {/* Level Selector */}
            <div>
              <span className="mb-2 block text-sm font-semibold text-slate-200">
                Nivel
              </span>
              <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
                {LEVELS.map((lvl) => {
                  const selected = level === lvl.value;
                  return (
                    <button
                      key={lvl.value}
                      type="button"
                      onClick={() => setLevel(lvl.value)}
                      className={`cursor-pointer rounded-xl border px-1.5 py-2.5 text-center transition sm:rounded-2xl sm:px-2 ${
                        selected
                          ? "border-emerald-500 bg-emerald-500/15 text-emerald-300"
                          : "border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700 hover:text-slate-200"
                      }`}
                    >
                      <div className="text-sm font-bold">{lvl.label}</div>
                      <div className="hidden text-[11px] opacity-80 sm:block">
                        {lvl.desc}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-2.5 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-200">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-6 py-3.5 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>{loadingStep || "Estamos haciendo tu lección..."}</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  <span>Generar lección</span>
                </>
              )}
            </button>
          </div>
        </form>

        {/* Lesson Result */}
        {result && <LessonView data={result} />}
      </div>
    </main>
  );
}
