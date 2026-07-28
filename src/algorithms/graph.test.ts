import { describe, expect, it } from 'vitest';

import { breadthFirstSearch, depthFirstSearch, shortestPath, type Graph } from './graph';

const graph: Graph = {
  nodeIds: ['a', 'b', 'c', 'd'],
  edges: [
    { from: 'a', to: 'c', weight: 10 },
    { from: 'a', to: 'b', weight: 2 },
    { from: 'b', to: 'c', weight: 2 },
    { from: 'c', to: 'd', weight: 1 },
  ],
};

describe('graph algorithms', () => {
  it('visits each reachable node once in deterministic breadth-first order', () => {
    expect(breadthFirstSearch(graph, 'a')).toEqual(['a', 'b', 'c', 'd']);
    expect(depthFirstSearch(graph, 'a')).toEqual(['a', 'b', 'c', 'd']);
    expect(breadthFirstSearch(graph, 'missing')).toEqual([]);
  });

  it('finds a least-cost directed path and handles unreachable nodes', () => {
    expect(shortestPath(graph, 'a', 'd')).toEqual({ distance: 5, path: ['a', 'b', 'c', 'd'] });
    expect(shortestPath(graph, 'd', 'a')).toBeUndefined();
  });

  it('rejects graph edges with invalid endpoints or negative weights', () => {
    expect(() => breadthFirstSearch({ nodeIds: ['a'], edges: [{ from: 'a', to: 'b' }] }, 'a')).toThrow(
      'unknown node',
    );
    expect(() => shortestPath({ nodeIds: ['a'], edges: [{ from: 'a', to: 'a', weight: -1 }] }, 'a', 'a')).toThrow(
      'non-negative',
    );
  });
});
