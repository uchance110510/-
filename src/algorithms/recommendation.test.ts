import { describe, expect, it } from 'vitest';

import { scoreRecommendations, type RecommendationCandidate } from './recommendation';

const candidates: readonly RecommendationCandidate[] = [
  { id: 'a', title: 'Astronomy', categories: ['science'], tags: ['space'], quality: 0.8 },
  { id: 'b', title: 'Botany', categories: ['science'], tags: ['plants'], quality: 1 },
  { id: 'c', title: 'Cooking', categories: ['food'], tags: ['plants'], quality: 0.5 },
];

describe('scoreRecommendations', () => {
  it('ranks grounded metadata matches with explainable contributions', () => {
    const results = scoreRecommendations(candidates, {
      preferredCategories: ['science'],
      preferredTags: ['space'],
    });

    expect(results.map((result) => result.candidate.id)).toEqual(['a', 'b', 'c']);
    expect(results[0]?.score).toBeCloseTo(0.96);
    expect(results[0]?.reasons.map((reason) => reason.criterion)).toEqual(['category', 'tag', 'quality']);
    expect(results[0]?.reasons[0]?.contribution).toBeCloseTo(0.5);
    expect(results[0]?.reasons[1]?.contribution).toBeCloseTo(0.3);
    expect(results[0]?.reasons[2]?.contribution).toBeCloseTo(0.16);
    expect(results[0]?.reasons[0]?.matchedValues).toEqual(['science']);
    expect(results[0]?.reasons[1]?.matchedValues).toEqual(['space']);
  });

  it('excludes consumed candidates and normalizes custom weights', () => {
    const results = scoreRecommendations(
      candidates,
      { preferredCategories: ['science'], preferredTags: [], excludedIds: ['a'] },
      { category: 2, tag: 0, quality: 0 },
    );

    expect(results.map((result) => result.candidate.id)).toEqual(['b', 'c']);
    expect(results[0]?.score).toBe(1);
    expect(results[1]?.score).toBe(0);
  });

  it('rejects invalid scoring inputs', () => {
    expect(() =>
      scoreRecommendations(candidates, { preferredCategories: [], preferredTags: [] }, { category: 0, tag: 0, quality: 0 }),
    ).toThrow('At least one');
    expect(() =>
      scoreRecommendations([{ ...candidates[0]!, quality: 2 }], { preferredCategories: [], preferredTags: [] }),
    ).toThrow('0 through 1');
  });
});
