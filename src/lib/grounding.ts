import type { Locale } from "./content/schema";

// Contract only: no provider, API key, microphone capture, or invented answers.
export type GroundedQuestion = { text: string; locale: Locale; topicId?: string };
export type GroundedAnswer =
  | { status: "answered"; text: string; citations: { documentId: string; pdfPage: number; sceneId: string }[] }
  | { status: "unavailable" | "insufficient-evidence"; reason: string };

export interface ManifestoQuestionService {
  answer(question: GroundedQuestion): Promise<GroundedAnswer>;
}
