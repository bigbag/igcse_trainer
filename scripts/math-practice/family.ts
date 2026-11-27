import type { ImageAsset } from '../../src/content/types.ts';

export interface VariantCase {
  key: string | number;
  prompt: string;
  answer: string;
  distractors: readonly string[];
  steps: string[];
  alsoCorrect?: readonly string[];
  context?: string;
  images?: ImageAsset[];
}

export type AddFamily = (topicId: string, family: string, objectiveIds: readonly string[], cases: Iterable<VariantCase>, levelIds?: readonly string[]) => void;
