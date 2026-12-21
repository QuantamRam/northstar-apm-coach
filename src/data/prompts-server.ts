import type { InterviewTrack, PublicPrompt, ServerPrompt } from "@/lib/types";
import { SENSE_AND_RCA_PROMPTS } from "./prompts-sense-rca";
import { METRICS_AND_AI_PROMPTS } from "./prompts-metrics-ai";

const ALL_SERVER_PROMPTS: ServerPrompt[] = [
  ...SENSE_AND_RCA_PROMPTS,
  ...METRICS_AND_AI_PROMPTS,
];

export function getAllServerPrompts(): ServerPrompt[] {
  return ALL_SERVER_PROMPTS;
}

export function getServerPromptById(id: string): ServerPrompt | undefined {
  return ALL_SERVER_PROMPTS.find((p) => p.id === id || p.slug === id);
}

/**
 * Strips hiddenContext (true RCA root causes & clue triggers) and strongHireOutline
 * before sending prompt metadata to client UI components.
 */
export function toPublicPrompt(prompt: ServerPrompt): PublicPrompt {
  return {
    id: prompt.id,
    slug: prompt.slug,
    title: prompt.title,
    track: prompt.track,
    companyStyle: prompt.companyStyle,
    difficulty: prompt.difficulty,
    companyArchetype: prompt.companyArchetype,
    promptStatement: prompt.promptStatement,
    durationMinutes: prompt.durationMinutes,
    tags: prompt.tags,
    hasHiddenRootCause: prompt.hasHiddenRootCause,
    clueCount: prompt.clueCount,
    recommendedPersona: prompt.recommendedPersona,
  };
}

export function getAllPublicPrompts(): PublicPrompt[] {
  return ALL_SERVER_PROMPTS.map(toPublicPrompt);
}

export function getPromptCountsByTrack(): Record<InterviewTrack, number> {
  return ALL_SERVER_PROMPTS.reduce(
    (acc, p) => {
      acc[p.track] += 1;
      return acc;
    },
    {
      "product-sense": 0,
      rca: 0,
      metrics: 0,
      "ai-strategy": 0,
    } as Record<InterviewTrack, number>
  );
}
