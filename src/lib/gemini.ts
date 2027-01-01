import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import type { EnglishLevel, LessonData, TrackInfo } from "./types";

const lessonSchemaZod = z.object({
  summary: z.object({
    songMeaning: z.string(),
    estimatedLevel: z.string(),
    learningFocus: z.string(),
    mood: z.string(),
  }),
  vocabulary: z.array(
    z.object({
      word: z.string(),
      partOfSpeech: z.string(),
      pronunciation: z.string(),
      meaningEs: z.string(),
      contextLine: z.string(),
      contextLineEs: z.string().optional(),
      originalExampleEn: z.string(),
      originalExampleEs: z.string(),
    })
  ),
  expressions: z.array(
    z.object({
      expression: z.string(),
      category: z.enum(["phrasal_verb", "idiom", "slang", "collocation"]),
      literalVsReal: z.string(),
      meaningEs: z.string(),
      lyricSnippet: z.string(),
      lyricSnippetEs: z.string().optional(),
      realLifeExampleEn: z.string(),
      realLifeExampleEs: z.string(),
    })
  ),
  grammarNotes: z.array(
    z.object({
      title: z.string(),
      explanationEs: z.string(),
      lyricExample: z.string(),
      lyricExampleEs: z.string().optional(),
      formalEquivalent: z.string().optional(),
      tipEs: z.string(),
    })
  ),
  quiz: z.array(
    z.object({
      id: z.number(),
      type: z.enum(["multiple_choice", "fill_blank", "meaning"]),
      questionEs: z.string(),
      promptEn: z.string(),
      options: z.array(z.string()).min(2),
      correctIndex: z.number().int().min(0),
      explanationEs: z.string(),
    })
  ),
});

const lessonJsonSchema = {
  type: "object",
  properties: {
    summary: {
      type: "object",
      properties: {
        songMeaning: {
          type: "string",
          description: "Resumen claro en español de qué trata la canción (2-3 oraciones).",
        },
        estimatedLevel: {
          type: "string",
          description: "Nivel CEFR estimado de la canción (ej. 'B1 - Intermedio').",
        },
        learningFocus: {
          type: "string",
          description: "Qué habilidades de inglés se practican mejor con esta canción.",
        },
        mood: {
          type: "string",
          description: "Tono o emoción de la canción en 2-4 palabras en español.",
        },
      },
      required: ["songMeaning", "estimatedLevel", "learningFocus", "mood"],
    },
    vocabulary: {
      type: "array",
      description: "6 a 8 palabras útiles de la canción adaptadas al nivel del estudiante.",
      items: {
        type: "object",
        properties: {
          word: { type: "string", description: "Palabra en inglés." },
          partOfSpeech: {
            type: "string",
            description: "Categoría gramatical en español (verbo, sustantivo, adjetivo, adverbio).",
          },
          pronunciation: {
            type: "string",
            description: "Guía de pronunciación amigable + IPA breve.",
          },
          meaningEs: {
            type: "string",
            description: "Significado en español según el contexto de la canción.",
          },
          contextLine: {
            type: "string",
            description: "Una sola línea corta de la letra donde aparece la palabra.",
          },
          contextLineEs: {
            type: "string",
            description: "Traducción natural al español de esa línea de la canción.",
          },
          originalExampleEn: {
            type: "string",
            description: "Un ejemplo nuevo y cotidiano en inglés usando esa palabra.",
          },
          originalExampleEs: {
            type: "string",
            description: "Traducción natural al español del ejemplo nuevo.",
          },
        },
        required: [
          "word",
          "partOfSpeech",
          "pronunciation",
          "meaningEs",
          "contextLine",
          "contextLineEs",
          "originalExampleEn",
          "originalExampleEs",
        ],
      },
    },
    expressions: {
      type: "array",
      description: "4 a 6 frases, phrasal verbs, idioms, colocaciones o slang útiles de la canción.",
      items: {
        type: "object",
        properties: {
          expression: { type: "string", description: "La frase o expresión en inglés." },
          category: {
            type: "string",
            enum: ["phrasal_verb", "idiom", "slang", "collocation"],
          },
          literalVsReal: {
            type: "string",
            description: "Explicación breve en español de qué suena literal vs qué significa realmente.",
          },
          meaningEs: { type: "string", description: "Significado natural en español." },
          lyricSnippet: {
            type: "string",
            description: "Fragmento corto (máximo 1 línea) de la canción donde aparece.",
          },
          lyricSnippetEs: {
            type: "string",
            description: "Traducción natural al español de ese fragmento de la canción.",
          },
          realLifeExampleEn: {
            type: "string",
            description: "Ejemplo de uso en conversación real en inglés.",
          },
          realLifeExampleEs: {
            type: "string",
            description: "Traducción al español del ejemplo de conversación real.",
          },
        },
        required: [
          "expression",
          "category",
          "literalVsReal",
          "meaningEs",
          "lyricSnippet",
          "lyricSnippetEs",
          "realLifeExampleEn",
          "realLifeExampleEs",
        ],
      },
    },
    grammarNotes: {
      type: "array",
      description: "3 a 4 notas prácticas de gramática, contracciones o inglés informal presentes en la letra.",
      items: {
        type: "object",
        properties: {
          title: { type: "string", description: "Título claro en español del punto gramatical." },
          explanationEs: {
            type: "string",
            description: "Explicación sencilla y práctica en español.",
          },
          lyricExample: {
            type: "string",
            description: "Línea corta de la letra que ilustra el punto.",
          },
          lyricExampleEs: {
            type: "string",
            description: "Traducción natural al español de esa línea de la letra.",
          },
          formalEquivalent: {
            type: "string",
            description: "Equivalente estándar/formal si la letra usa slang o contracciones (opcional).",
          },
          tipEs: {
            type: "string",
            description: "Consejo práctico en español para usarlo sin errores.",
          },
        },
        required: ["title", "explanationEs", "lyricExample", "lyricExampleEs", "tipEs"],
      },
    },
    quiz: {
      type: "array",
      description: "Exactamente 5 preguntas interactivas basadas en el vocabulario y expresiones de la lección.",
      items: {
        type: "object",
        properties: {
          id: { type: "integer" },
          type: {
            type: "string",
            enum: ["multiple_choice", "fill_blank", "meaning"],
          },
          questionEs: {
            type: "string",
            description: "Consigna clara en español.",
          },
          promptEn: {
            type: "string",
            description: "Frase o contexto en inglés (para fill_blank usa '_____').",
          },
          options: {
            type: "array",
            items: { type: "string" },
            description: "Exactamente 4 opciones de respuesta.",
          },
          correctIndex: {
            type: "integer",
            description: "Índice (0 a 3) de la opción correcta.",
          },
          explanationEs: {
            type: "string",
            description: "Explicación breve en español de por qué esa respuesta es correcta.",
          },
        },
        required: [
          "id",
          "type",
          "questionEs",
          "promptEn",
          "options",
          "correctIndex",
          "explanationEs",
        ],
      },
    },
  },
  required: ["summary", "vocabulary", "expressions", "grammarNotes", "quiz"],
};

const LEVEL_GUIDANCE: Record<EnglishLevel, string> = {
  A1: "Principiante (A1): prioriza palabras frecuentes, frases básicas, estructuras simples y explicaciones muy accesibles.",
  A2: "Elemental (A2): enfócate en vocabulario cotidiano, verbos comunes, contracciones básicas y frases útiles para conversar.",
  B1: "Intermedio (B1): incluye phrasal verbs prácticos, expresiones naturales, tiempos verbales intermedios y matices de significado.",
  B2: "Intermedio Alto (B2): destaca idioms, colocaciones naturales, slang real, matices culturales y estructuras más ricas.",
  C1: "Avanzado (C1): enfócate en lenguaje figurado, matices sutiles, expresiones idiomáticas avanzadas, registros y estilo.",
};

export async function generateEnglishLesson(params: {
  track: TrackInfo;
  lyrics: string;
  level: EnglishLevel;
}): Promise<LessonData> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "Falta configurar GEMINI_API_KEY en el archivo .env.local del servidor."
    );
  }

  const ai = new GoogleGenAI({ apiKey });

  // Trim overly long lyrics to stay concise and fast
  const trimmedLyrics = params.lyrics.slice(0, 6000);

  const systemInstruction = `Eres un profesor experto de inglés para hispanohablantes que enseña con música real.
Tu tarea es analizar la letra de una canción en inglés y crear una lección práctica, amena y precisa en español.
Reglas:
- Adapta la selección de vocabulario, expresiones, gramática y quiz al nivel indicado por el estudiante.
- Usa solo fragmentos muy breves (1 línea corta) de la letra como referencia educativa; nunca reproduzcas la letra completa.
- Si la canción tiene pocas expresiones idiomáticas, incluye colocaciones útiles (collocation) o frases naturales del inglés hablado.
- En el quiz, asegúrate de que cada pregunta tenga exactamente 4 opciones distintas y que correctIndex corresponda exactamente a la opción correcta (0, 1, 2 o 3).
- Responde únicamente con JSON válido siguiendo el esquema solicitado.`;

  const prompt = `Crea una lección de inglés basada en esta canción:
- Canción: ${params.track.title}
- Artista: ${params.track.artist}
- Nivel objetivo del estudiante: ${params.level} — ${LEVEL_GUIDANCE[params.level]}

Letra de referencia:
"""
${trimmedLyrics}
"""`;

  const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

  const interaction = await ai.interactions.create({
    model,
    system_instruction: systemInstruction,
    input: prompt,
    store: false,
    response_format: {
      type: "text",
      mime_type: "application/json",
      schema: lessonJsonSchema,
    },
  });

  const rawText = interaction.output_text;
  if (!rawText) {
    throw new Error("No pudimos generar la lección para esta canción. Intenta nuevamente.");
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error("Hubo un problema al armar la lección. Intenta nuevamente.");
  }

  const validated = lessonSchemaZod.parse(parsed);
  return validated;
}
