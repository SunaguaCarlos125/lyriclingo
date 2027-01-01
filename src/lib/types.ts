export type EnglishLevel = "A1" | "A2" | "B1" | "B2" | "C1";

export interface AudioClip {
  startSec: number;
  endSec: number;
}

export interface TrackInfo {
  title: string;
  artist: string;
  thumbnailUrl?: string;
  spotifyUrl?: string;
  trackId?: string;
  youtubeVideoId?: string;
}

export interface VocabularyItem {
  word: string;
  partOfSpeech: string;
  pronunciation: string;
  meaningEs: string;
  contextLine: string;
  contextLineEs?: string;
  originalExampleEn: string;
  originalExampleEs: string;
  clip?: AudioClip;
}

export interface ExpressionItem {
  expression: string;
  category: "phrasal_verb" | "idiom" | "slang" | "collocation";
  literalVsReal: string;
  meaningEs: string;
  lyricSnippet: string;
  lyricSnippetEs?: string;
  realLifeExampleEn: string;
  realLifeExampleEs: string;
  clip?: AudioClip;
}

export interface GrammarNote {
  title: string;
  explanationEs: string;
  lyricExample: string;
  lyricExampleEs?: string;
  formalEquivalent?: string;
  tipEs: string;
  clip?: AudioClip;
}

export interface QuizQuestion {
  id: number;
  type: "multiple_choice" | "fill_blank" | "meaning";
  questionEs: string;
  promptEn: string;
  options: string[];
  correctIndex: number;
  explanationEs: string;
}

export interface LessonData {
  summary: {
    songMeaning: string;
    estimatedLevel: string;
    learningFocus: string;
    mood: string;
  };
  vocabulary: VocabularyItem[];
  expressions: ExpressionItem[];
  grammarNotes: GrammarNote[];
  quiz: QuizQuestion[];
}

export interface LessonApiResponse {
  track: TrackInfo;
  lyricsSource: "lrclib" | "manual";
  level: EnglishLevel;
  lesson: LessonData;
}
