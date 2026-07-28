export interface RecommendationCandidate {
  readonly id: string;
  readonly title: string;
  readonly categories: readonly string[];
  readonly tags: readonly string[];
  /** Normalized editorial quality signal in the inclusive range 0 through 1. */
  readonly quality: number;
}

export interface RecommendationProfile {
  readonly preferredCategories: readonly string[];
  readonly preferredTags: readonly string[];
  /** Candidate IDs already consumed by the reader. */
  readonly excludedIds?: readonly string[];
}

export interface RecommendationWeights {
  readonly category: number;
  readonly tag: number;
  readonly quality: number;
}

export interface RecommendationReason {
  readonly criterion: 'category' | 'tag' | 'quality';
  readonly contribution: number;
  readonly matchedValues: readonly string[];
}

export interface ScoredRecommendation {
  readonly candidate: RecommendationCandidate;
  /** Score in the inclusive range 0 through 1. */
  readonly score: number;
  readonly reasons: readonly RecommendationReason[];
}

const DEFAULT_WEIGHTS: RecommendationWeights = {
  category: 0.5,
  tag: 0.3,
  quality: 0.2,
};

/**
 * Produces explainable, deterministic recommendations from supplied catalog metadata.
 * It makes no network calls or inferred claims: every score contribution is grounded
 * in category/tag overlap or an explicit candidate quality signal.
 *
 * @param candidates - Catalog records to rank. Duplicate IDs are retained and ordered
 * deterministically, allowing callers to decide their own catalog uniqueness rules.
 * @param profile - Reader preferences and optional IDs to omit.
 * @param weights - Optional non-negative score weights; they are normalized internally.
 * @returns Eligible candidates ordered by descending score, then title and ID. Reasons
 * include only non-zero contributions and expose the matching source values.
 * @complexity O(n * (c + t + log n)) time and O(n * (c + t)) space for n candidates,
 * c categories, and t tags. Empty preferences simply contribute zero relevance.
 */
export function scoreRecommendations(
  candidates: readonly RecommendationCandidate[],
  profile: RecommendationProfile,
  weights: RecommendationWeights = DEFAULT_WEIGHTS,
): readonly ScoredRecommendation[] {
  validateWeights(weights);
  const normalizedWeights = normalizeWeights(weights);
  const excludedIds = new Set(profile.excludedIds ?? []);
  const categories = new Set(profile.preferredCategories);
  const tags = new Set(profile.preferredTags);

  return candidates
    .filter((candidate) => !excludedIds.has(candidate.id))
    .map((candidate) => scoreCandidate(candidate, categories, tags, normalizedWeights))
    .sort(
      (left, right) =>
        right.score - left.score ||
        compareText(left.candidate.title, right.candidate.title) ||
        compareText(left.candidate.id, right.candidate.id),
    );
}

function scoreCandidate(
  candidate: RecommendationCandidate,
  preferredCategories: ReadonlySet<string>,
  preferredTags: ReadonlySet<string>,
  weights: RecommendationWeights,
): ScoredRecommendation {
  if (!Number.isFinite(candidate.quality) || candidate.quality < 0 || candidate.quality > 1) {
    throw new Error(`Candidate quality must be a finite value from 0 through 1: ${candidate.id}`);
  }
  const categoryMatches = uniqueMatches(candidate.categories, preferredCategories);
  const tagMatches = uniqueMatches(candidate.tags, preferredTags);
  const categoryRatio = overlapRatio(categoryMatches.length, preferredCategories.size);
  const tagRatio = overlapRatio(tagMatches.length, preferredTags.size);
  const reasons: RecommendationReason[] = [];
  addReason(reasons, 'category', categoryRatio * weights.category, categoryMatches);
  addReason(reasons, 'tag', tagRatio * weights.tag, tagMatches);
  addReason(reasons, 'quality', candidate.quality * weights.quality, []);
  const score = reasons.reduce((total, reason) => total + reason.contribution, 0);
  return { candidate, score, reasons };
}

function uniqueMatches(values: readonly string[], preferred: ReadonlySet<string>): readonly string[] {
  return [...new Set(values.filter((value) => preferred.has(value)))].sort(compareText);
}

function overlapRatio(matchCount: number, preferenceCount: number): number {
  return preferenceCount === 0 ? 0 : matchCount / preferenceCount;
}

function addReason(
  reasons: RecommendationReason[],
  criterion: RecommendationReason['criterion'],
  contribution: number,
  matchedValues: readonly string[],
): void {
  if (contribution > 0) {
    reasons.push({ criterion, contribution, matchedValues });
  }
}

function validateWeights(weights: RecommendationWeights): void {
  const values = [weights.category, weights.tag, weights.quality];
  if (values.some((weight) => !Number.isFinite(weight) || weight < 0)) {
    throw new Error('Recommendation weights must be finite non-negative numbers.');
  }
  if (values.every((weight) => weight === 0)) {
    throw new Error('At least one recommendation weight must be greater than zero.');
  }
}

function normalizeWeights(weights: RecommendationWeights): RecommendationWeights {
  const total = weights.category + weights.tag + weights.quality;
  return {
    category: weights.category / total,
    tag: weights.tag / total,
    quality: weights.quality / total,
  };
}

function compareText(left: string, right: string): number {
  return left < right ? -1 : left > right ? 1 : 0;
}
