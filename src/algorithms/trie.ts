export interface AutocompleteMatch<T> {
  readonly term: string;
  readonly value: T;
}

interface TrieNode<T> {
  readonly children: Map<string, TrieNode<T>>;
  value: T | undefined;
  term: string | undefined;
}

function createTrieNode<T>(): TrieNode<T> {
  return { children: new Map<string, TrieNode<T>>(), value: undefined, term: undefined };
}

/** A case-insensitive prefix index that retains the original display term and value. */
export class Trie<T> {
  private readonly root = createTrieNode<T>();

  /**
   * Adds or replaces a term's value.
   *
   * @param term - Non-empty display term; matching uses its locale-independent lowercase form.
   * @param value - Payload returned by autocomplete.
   * @returns This trie for fluent construction.
   * @complexity O(k) time and space for a new term, where k is the term length.
   * Empty terms are rejected to avoid an ambiguous all-index query.
   */
  insert(term: string, value: T): this {
    const normalized = normalizeTerm(term);
    let node = this.root;
    for (const character of normalized) {
      let child = node.children.get(character);
      if (child === undefined) {
        child = createTrieNode<T>();
        node.children.set(character, child);
      }
      node = child;
    }
    node.value = value;
    node.term = term;
    return this;
  }

  /**
   * Returns lexically ordered term/value matches for a prefix.
   *
   * @param prefix - Case-insensitive search prefix. An empty prefix lists all terms.
   * @param limit - Maximum number of matches; must be a non-negative integer.
   * @returns At most `limit` matches in deterministic code-point lexical order.
   * @complexity O(p + m log b), where p is prefix length, m visited matches, and b
   * is average branching factor. A zero limit avoids subtree traversal.
   */
  autocomplete(prefix: string, limit = 10): readonly AutocompleteMatch<T>[] {
    if (!Number.isInteger(limit) || limit < 0) {
      throw new Error('Autocomplete limit must be a non-negative integer.');
    }
    if (limit === 0) {
      return [];
    }
    let node = this.root;
    for (const character of prefix.toLocaleLowerCase()) {
      const child = node.children.get(character);
      if (child === undefined) {
        return [];
      }
      node = child;
    }
    const matches: AutocompleteMatch<T>[] = [];
    const collect = (current: TrieNode<T>): void => {
      if (matches.length >= limit) {
        return;
      }
      if (current.term !== undefined && current.value !== undefined) {
        matches.push({ term: current.term, value: current.value });
      }
      const children = [...current.children.entries()].sort(([left], [right]) =>
        left < right ? -1 : left > right ? 1 : 0,
      );
      for (const [, child] of children) {
        collect(child);
        if (matches.length >= limit) {
          return;
        }
      }
    };
    collect(node);
    return matches;
  }
}

function normalizeTerm(term: string): string {
  const normalized = term.toLocaleLowerCase();
  if (normalized.length === 0) {
    throw new Error('Trie terms must not be empty.');
  }
  return normalized;
}
