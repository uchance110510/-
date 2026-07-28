import { describe, expect, it } from 'vitest';

import { Trie } from './trie';

describe('Trie', () => {
  it('returns case-insensitive, lexically ordered prefix matches', () => {
    const trie = new Trie<number>().insert('Astronomy', 1).insert('Astrophysics', 2).insert('Biology', 3);

    expect(trie.autocomplete('AST', 2)).toEqual([
      { term: 'Astronomy', value: 1 },
      { term: 'Astrophysics', value: 2 },
    ]);
  });

  it('replaces matching terms and validates inputs', () => {
    const trie = new Trie<string>().insert('Tree', 'first').insert('tree', 'replacement');

    expect(trie.autocomplete('tree')).toEqual([{ term: 'tree', value: 'replacement' }]);
    expect(() => trie.insert('', 'invalid')).toThrow('must not be empty');
    expect(() => trie.autocomplete('', -1)).toThrow('non-negative integer');
  });
});
