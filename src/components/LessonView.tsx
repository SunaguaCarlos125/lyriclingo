"use client";

import { useState } from "react";
import {
  BookOpen,
  GraduationCap,
  HelpCircle,
  MessageSquareQuote,
  Music2,
  Play,
  Sparkles,
  Volume2,
} from "lucide-react";
import type { AudioClip, ExpressionItem, LessonApiResponse } from "@/lib/types";
import { QuizPanel } from "./QuizPanel";
import {
  formatTime,
  SongClipPlayer,
  type ActiveClipState,
} from "./SongClipPlayer";

type TabId = "vocabulary" | "expressions" | "grammar" | "quiz";

const CATEGORY_LABELS: Record<
  ExpressionItem["category"],
  { label: string; color: string }
> = {
  phrasal_verb: {
    label: "Phrasal Verb",
    color: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  },
  idiom: {
    label: "Idiom / Modismo",
    color: "bg-violet-500/15 text-violet-300 border-violet-500/30",
  },
  slang: {
    label: "Slang / Coloquial",
    color: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  },
  collocation: {
    label: "Colocación natural",
    color: "bg-sky-500/15 text-sky-300 border-sky-500/30",
  },
};

function speakEnglish(text: string) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-US";
  utterance.rate = 0.92;
  window.speechSynthesis.speak(utterance);
}

interface LessonViewProps {
  data: LessonApiResponse;
}

export function LessonView({ data }: LessonViewProps) {
  const [activeTab, setActiveTab] = useState<TabId>("vocabulary");
  const [activeClip, setActiveClip] = useState<ActiveClipState | null>(null);
  const { track, lesson, level } = data;

  const playClip = (snippet: string, clip?: AudioClip) => {
    if (!track.youtubeVideoId || !clip) return;
    setActiveClip({ snippet, clip });
  };

  const tabs: {
    id: TabId;
    label: string;
    count: number;
    icon: React.ReactNode;
  }[] = [
    {
      id: "vocabulary",
      label: "Vocabulario",
      count: lesson.vocabulary.length,
      icon: <BookOpen className="h-4 w-4" />,
    },
    {
      id: "expressions",
      label: "Frases y Slang",
      count: lesson.expressions.length,
      icon: <MessageSquareQuote className="h-4 w-4" />,
    },
    {
      id: "grammar",
      label: "Gramática",
      count: lesson.grammarNotes.length,
      icon: <GraduationCap className="h-4 w-4" />,
    },
    {
      id: "quiz",
      label: "Mini Quiz",
      count: lesson.quiz.length,
      icon: <HelpCircle className="h-4 w-4" />,
    },
  ];

  return (
    <section className={`space-y-6 ${activeClip ? "pb-72 sm:pb-64" : ""}`}>
      {/* Track & Summary Header */}
      <div className="overflow-hidden rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900/95 to-emerald-950/30 p-4 shadow-xl sm:rounded-3xl sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-5">
          <div className="flex items-center gap-3.5 sm:contents">
            {track.thumbnailUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={track.thumbnailUrl}
                alt={track.title}
                className="h-16 w-16 shrink-0 rounded-2xl object-cover shadow-lg ring-1 ring-white/10 sm:h-24 sm:w-24"
              />
            ) : (
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30 sm:h-24 sm:w-24">
                <Music2 className="h-8 w-8 sm:h-10 sm:w-10" />
              </div>
            )}

            <div className="min-w-0 flex-1 sm:hidden">
              <h2 className="truncate text-lg font-bold text-white">
                {track.title}
              </h2>
              <p className="truncate text-sm font-medium text-slate-400">
                {track.artist}
              </p>
            </div>
          </div>

          <div className="min-w-0 flex-1 space-y-3 sm:space-y-2">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <span className="rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-300 sm:px-3">
                Tu nivel: {level}
              </span>
              <span className="rounded-full border border-slate-700 bg-slate-800/80 px-2.5 py-0.5 text-xs font-medium text-slate-300 sm:px-3">
                Canción: {lesson.summary.estimatedLevel}
              </span>
              <span className="rounded-full border border-slate-700 bg-slate-800/80 px-2.5 py-0.5 text-xs font-medium text-slate-300 sm:px-3">
                {lesson.summary.mood}
              </span>
            </div>

            <div className="hidden min-w-0 sm:block">
              <h2 className="truncate text-2xl font-bold text-white">
                {track.title}
              </h2>
              <p className="truncate text-sm font-medium text-slate-400">
                {track.artist}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-4 grid gap-3 border-t border-slate-800/80 pt-4 sm:mt-5 sm:gap-4 sm:pt-5 md:grid-cols-2">
          <div className="rounded-2xl bg-slate-950/50 p-3.5 sm:p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              ¿De qué trata la canción?
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-200">
              {lesson.summary.songMeaning}
            </p>
          </div>
          <div className="rounded-2xl bg-slate-950/50 p-3.5 sm:p-4">
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-400">
              <Sparkles className="h-3.5 w-3.5" />
              Enfoque de esta lección
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-200">
              {lesson.summary.learningFocus}
            </p>
          </div>
        </div>
      </div>

      {/* Navigation Tabs — 2x2 grid on mobile, inline pills on desktop */}
      <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-2xl border px-3 py-2.5 text-xs font-semibold transition sm:justify-start sm:gap-2 sm:px-4 sm:text-sm ${
                isActive
                  ? "border-emerald-500 bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/20"
                  : "border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700 hover:text-white"
              }`}
            >
              {tab.icon}
              <span className="truncate">{tab.label}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[11px] sm:px-2 sm:text-xs ${
                  isActive
                    ? "bg-slate-950/20 text-slate-950"
                    : "bg-slate-800 text-slate-400"
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {activeTab === "vocabulary" && (
        <div className="grid gap-4 md:grid-cols-2">
          {lesson.vocabulary.map((item, idx) => (
            <article
              key={`${item.word}-${idx}`}
              className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/60 p-4 transition hover:border-slate-700 sm:p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-xl font-bold text-white">
                        {item.word}
                      </h3>
                      <span className="rounded-lg bg-slate-800 px-2 py-0.5 text-xs font-medium text-slate-300">
                        {item.partOfSpeech}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-400">
                      {item.pronunciation}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => speakEnglish(item.word)}
                    title="Escuchar pronunciación"
                    className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-slate-700 bg-slate-800/80 text-emerald-400 transition hover:border-emerald-500/50 hover:bg-emerald-500/10"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                </div>

                <p className="mt-3 text-base font-semibold text-emerald-300">
                  {item.meaningEs}
                </p>

                <div className="mt-3 rounded-xl border border-slate-800/90 bg-slate-950/60 px-3.5 py-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      En la canción
                    </p>
                    {track.youtubeVideoId && item.clip && (
                      <button
                        type="button"
                        onClick={() => playClip(item.contextLine, item.clip)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300 transition hover:bg-emerald-500/20"
                      >
                        <Play className="h-3 w-3 fill-current" />
                        {formatTime(item.clip.startSec)}
                      </button>
                    )}
                  </div>
                  <p className="mt-1 text-sm italic text-slate-200">
                    “{item.contextLine}”
                  </p>
                  {item.contextLineEs && (
                    <p className="mt-1 text-xs text-slate-400">
                      {item.contextLineEs}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-3 rounded-xl bg-slate-800/40 px-3.5 py-2.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Úsala en la vida real
                  </p>
                  <button
                    type="button"
                    onClick={() => speakEnglish(item.originalExampleEn)}
                    className="cursor-pointer text-xs text-emerald-400 hover:text-emerald-300"
                    title="Escuchar ejemplo"
                  >
                    Escuchar
                  </button>
                </div>
                <p className="mt-1 text-sm font-medium text-white">
                  {item.originalExampleEn}
                </p>
                <p className="mt-0.5 text-xs text-slate-400">
                  {item.originalExampleEs}
                </p>
              </div>
            </article>
          ))}
        </div>
      )}

      {activeTab === "expressions" && (
        <div className="grid gap-4 md:grid-cols-2">
          {lesson.expressions.map((expr, idx) => {
            const badge =
              CATEGORY_LABELS[expr.category] ?? CATEGORY_LABELS.collocation;
            return (
              <article
                key={`${expr.expression}-${idx}`}
                className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/60 p-4 transition hover:border-slate-700 sm:p-5"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span
                        className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${badge.color}`}
                      >
                        {badge.label}
                      </span>
                      <h3 className="mt-2 text-lg font-bold text-white">
                        {expr.expression}
                      </h3>
                    </div>

                    <button
                      type="button"
                      onClick={() => speakEnglish(expr.expression)}
                      title="Escuchar expresión"
                      className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-slate-700 bg-slate-800/80 text-emerald-400 transition hover:border-emerald-500/50 hover:bg-emerald-500/10"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                  </div>

                  <p className="mt-2 text-base font-semibold text-emerald-300">
                    {expr.meaningEs}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                    {expr.literalVsReal}
                  </p>

                  <div className="mt-3 rounded-xl border border-slate-800 bg-slate-950/60 px-3.5 py-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        En la canción
                      </p>
                      {track.youtubeVideoId && expr.clip && (
                        <button
                          type="button"
                          onClick={() => playClip(expr.lyricSnippet, expr.clip)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300 transition hover:bg-emerald-500/20"
                        >
                          <Play className="h-3 w-3 fill-current" />
                          {formatTime(expr.clip.startSec)}
                        </button>
                      )}
                    </div>
                    <p className="mt-1 text-sm italic text-slate-200">
                      “{expr.lyricSnippet}”
                    </p>
                    {expr.lyricSnippetEs && (
                      <p className="mt-1 text-xs text-slate-400">
                        {expr.lyricSnippetEs}
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-3 rounded-xl bg-slate-800/40 px-3.5 py-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Ejemplo en conversación
                    </p>
                    <button
                      type="button"
                      onClick={() => speakEnglish(expr.realLifeExampleEn)}
                      className="cursor-pointer text-xs text-emerald-400 hover:text-emerald-300"
                    >
                      Escuchar
                    </button>
                  </div>
                  <p className="mt-1 text-sm font-medium text-white">
                    {expr.realLifeExampleEn}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-400">
                    {expr.realLifeExampleEs}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {activeTab === "grammar" && (
        <div className="space-y-4">
          {lesson.grammarNotes.map((note, idx) => (
            <article
              key={`${note.title}-${idx}`}
              className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 sm:p-5"
            >
              <h3 className="text-lg font-bold text-white">{note.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                {note.explanationEs}
              </p>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      Cómo aparece en la letra
                    </p>
                    {track.youtubeVideoId && note.clip && (
                      <button
                        type="button"
                        onClick={() => playClip(note.lyricExample, note.clip)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300 transition hover:bg-emerald-500/20"
                      >
                        <Play className="h-3 w-3 fill-current" />
                        {formatTime(note.clip.startSec)}
                      </button>
                    )}
                  </div>
                  <p className="mt-1 text-sm font-medium italic text-emerald-200">
                    “{note.lyricExample}”
                  </p>
                  {note.lyricExampleEs && (
                    <p className="mt-1 text-xs text-slate-400">
                      {note.lyricExampleEs}
                    </p>
                  )}
                </div>

                {note.formalEquivalent && (
                  <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      Forma estándar / formal
                    </p>
                    <p className="mt-1 text-sm font-medium text-sky-200">
                      {note.formalEquivalent}
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-100">
                <span className="font-semibold text-emerald-300">
                  Tip práctico:{" "}
                </span>
                {note.tipEs}
              </div>
            </article>
          ))}
        </div>
      )}

      {activeTab === "quiz" && <QuizPanel questions={lesson.quiz} />}

      {track.youtubeVideoId && activeClip && (
        <SongClipPlayer
          key={`${activeClip.snippet}-${activeClip.clip.startSec}`}
          videoId={track.youtubeVideoId}
          active={activeClip}
          onClose={() => setActiveClip(null)}
        />
      )}
    </section>
  );
}
