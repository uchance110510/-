import { describe, expect, it } from 'vitest';

import { findTreeNode, findTreePath, traverseTree, validateTree, type TreeNode } from './tree';

const tree: TreeNode<string> = {
  id: 'root',
  value: 'Root',
  children: [
    { id: 'a', value: 'A', children: [{ id: 'a1', value: 'A1', children: [] }] },
    { id: 'b', value: 'B', children: [] },
  ],
};

describe('tree algorithms', () => {
  it('traverses in each supported order and finds deterministic paths', () => {
    expect(traverseTree(tree).map((node) => node.id)).toEqual(['root', 'a', 'a1', 'b']);
    expect(traverseTree(tree, 'postorder').map((node) => node.id)).toEqual(['a1', 'a', 'b', 'root']);
    expect(traverseTree(tree, 'breadth-first').map((node) => node.id)).toEqual(['root', 'a', 'b', 'a1']);
    expect(findTreeNode(tree, (node) => node.value === 'A1')?.id).toBe('a1');
    expect(findTreePath(tree, 'a1')).toEqual(['root', 'a', 'a1']);
  });

  it('reports duplicate IDs and reference cycles without looping', () => {
    const cyclicChildren: TreeNode<number>[] = [];
    const cyclic = { id: 'root', value: 1, children: cyclicChildren };
    cyclic.children.push(cyclic, { id: 'root', value: 2, children: [] });

    expect(validateTree(cyclic)).toEqual({
      valid: false,
      duplicateIds: ['root'],
      cycleIds: ['root'],
    });
  });
});
