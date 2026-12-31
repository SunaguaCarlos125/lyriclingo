"use client";

import { useState } from "react";
import { CheckCircle2, RotateCcw, Trophy, XCircle } from "lucide-react";
import type { QuizQuestion } from "@/lib/types";

interface QuizPanelProps {
  questions: QuizQuestion[];
}

export function QuizPanel({ questions }: QuizPanelProps) {
  const [answers, setAnswers] = useState<Record<number, number>>({});

  const answeredCount = Object.keys(answers).length;
  const correctCount = questions.reduce((acc, q) => {
    return acc + (answers[q.id] === q.correctIndex ? 1 : 0);
  }, 0);
  const allAnswered = answeredCount === questions.length && questions.length > 0;

  const handleSelect = (questionId: number, optionIndex: number) => {
    if (answers[questionId] !== undefined) return;
    setAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
  };

  const handleReset = () => {
    setAnswers({});
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
            <Trophy className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-white">
              Progreso del Mini Quiz
            </p>
            <p className="text-xs text-slate-400">
              {answeredCount} de {questions.length} respondidas ·{" "}
              <span className="font-medium text-emerald-400">
                {correctCount} correctas
              </span>
            </p>
          </div>
        </div>

        {answeredCount > 0 && (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-slate-600 hover:bg-slate-800"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reiniciar quiz
          </button>
        )}
      </div>

      {allAnswered && (
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-5 text-center">
          <p className="text-lg font-bold text-emerald-300">
            ¡Quiz completado! Obtuviste {correctCount} / {questions.length}
          </p>
          <p className="mt-1 text-sm text-emerald-100/80">
            {correctCount === questions.length
              ? "Dominaste por completo el vocabulario y las expresiones de esta canción."
              : correctCount >= Math.ceil(questions.length * 0.6)
                ? "¡Muy buen trabajo! Repasa las tarjetas que fallaste para fijarlas."
                : "Buen calentamiento. Revisa las pestañas de vocabulario y expresiones e inténtalo de nuevo."}
          </p>
        </div>
      )}

      <div className="space-y-4">
        {questions.map((q, idx) => {
          const selected = answers[q.id];
          const isAnswered = selected !== undefined;
          const isCorrect = selected === q.correctIndex;

          return (
            <div
              key={q.id}
              className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 sm:p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="inline-block rounded-full bg-slate-800 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-slate-300">
                    Pregunta {idx + 1}
                  </span>
                  <h3 className="mt-2 text-base font-semibold text-white">
                    {q.questionEs}
                  </h3>
                </div>
              </div>

              {q.promptEn && (
                <p className="mt-3 rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-3 font-medium text-emerald-200">
                  “{q.promptEn}”
                </p>
              )}

              <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                {q.options.map((option, optIdx) => {
                  const isThisSelected = selected === optIdx;
                  const isThisCorrect = optIdx === q.correctIndex;

                  let buttonClasses =
                    "border-slate-800 bg-slate-950/60 text-slate-200 hover:border-emerald-500/50 hover:bg-slate-900";

                  if (isAnswered) {
                    if (isThisCorrect) {
                      buttonClasses =
                        "border-emerald-500 bg-emerald-500/15 text-emerald-200";
                    } else if (isThisSelected) {
                      buttonClasses =
                        "border-rose-500 bg-rose-500/15 text-rose-200";
                    } else {
                      buttonClasses =
                        "border-slate-800/70 bg-slate-950/40 text-slate-500";
                    }
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      disabled={isAnswered}
                      onClick={() => handleSelect(q.id, optIdx)}
                      className={`flex items-center justify-between gap-2 rounded-xl border px-4 py-3 text-left text-sm font-medium transition ${buttonClasses} ${
                        !isAnswered ? "cursor-pointer" : "cursor-default"
                      }`}
                    >
                      <span>{option}</span>
                      {isAnswered && isThisCorrect && (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                      )}
                      {isAnswered && isThisSelected && !isThisCorrect && (
                        <XCircle className="h-4 w-4 shrink-0 text-rose-400" />
                      )}
                    </button>
                  );
                })}
              </div>

              {isAnswered && (
                <div
                  className={`mt-4 rounded-xl border px-4 py-3 text-sm ${
                    isCorrect
                      ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-100"
                      : "border-amber-500/30 bg-amber-500/10 text-amber-100"
                  }`}
                >
                  <span className="font-semibold">
                    {isCorrect ? "¡Correcto! " : "Casi: "}
                  </span>
                  {q.explanationEs}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
