/** A serializable rooted tree node. Node identifiers must be unique within a tree. */
export interface TreeNode<T> {
  readonly id: string;
  readonly value: T;
  readonly children: readonly TreeNode<T>[];
}

export type TreeTraversalOrder = 'preorder' | 'postorder' | 'breadth-first';

export interface TreeValidationResult {
  readonly valid: boolean;
  readonly duplicateIds: readonly string[];
  readonly cycleIds: readonly string[];
}

/**
 * Visits each node of a rooted tree in the requested deterministic order.
 *
 * @param root - The tree root, or `undefined` for an empty tree.
 * @param order - Preorder, postorder, or breadth-first traversal order.
 * @returns Nodes in traversal order. The source tree is never mutated.
 * @complexity O(n) time and O(n) auxiliary space. A malformed cyclic structure is
 * returned only once per object identity to prevent non-termination.
 */
export function traverseTree<T>(
  root: TreeNode<T> | undefined,
  order: TreeTraversalOrder = 'preorder',
): readonly TreeNode<T>[] {
  if (root === undefined) {
    return [];
  }

  if (order === 'breadth-first') {
    const visited = new Set<TreeNode<T>>();
    const result: TreeNode<T>[] = [];
    const queue: TreeNode<T>[] = [root];

    for (let index = 0; index < queue.length; index += 1) {
      const node = queue[index];
      if (node === undefined || visited.has(node)) {
        continue;
      }
      visited.add(node);
      result.push(node);
      queue.push(...node.children);
    }
    return result;
  }

  const result: TreeNode<T>[] = [];
  const visited = new Set<TreeNode<T>>();
  const visit = (node: TreeNode<T>): void => {
    if (visited.has(node)) {
      return;
    }
    visited.add(node);
    if (order === 'preorder') {
      result.push(node);
    }
    for (const child of node.children) {
      visit(child);
    }
    if (order === 'postorder') {
      result.push(node);
    }
  };

  visit(root);
  return result;
}

/**
 * Finds the first node matching a predicate using a deterministic tree traversal.
 *
 * @param root - The tree root, or `undefined` for an empty tree.
 * @param predicate - A pure condition evaluated once for each reachable node.
 * @param order - The traversal order used to determine the first match.
 * @returns The first matching node, or `undefined` when none matches.
 * @complexity O(n) time and O(n) space in the worst case; handles malformed cycles.
 */
export function findTreeNode<T>(
  root: TreeNode<T> | undefined,
  predicate: (node: TreeNode<T>) => boolean,
  order: TreeTraversalOrder = 'preorder',
): TreeNode<T> | undefined {
  return traverseTree(root, order).find(predicate);
}

/**
 * Validates node identifier uniqueness and detects object-reference cycles.
 *
 * @param root - The tree root, or `undefined` for an empty valid tree.
 * @returns Validation details with sorted, duplicate-free offending identifiers.
 * @complexity O(n) time and O(n) space. Reused node references are permitted unless
 * they have duplicate IDs; only references on the active ancestor path are cycles.
 */
export function validateTree<T>(root: TreeNode<T> | undefined): TreeValidationResult {
  const ids = new Set<string>();
  const duplicateIds = new Set<string>();
  const cycleIds = new Set<string>();
  const active = new Set<TreeNode<T>>();
  const visited = new Set<TreeNode<T>>();

  const inspect = (node: TreeNode<T>): void => {
    if (active.has(node)) {
      cycleIds.add(node.id);
      return;
    }
    if (visited.has(node)) {
      return;
    }
    visited.add(node);
    active.add(node);
    if (ids.has(node.id)) {
      duplicateIds.add(node.id);
    } else {
      ids.add(node.id);
    }
    for (const child of node.children) {
      inspect(child);
    }
    active.delete(node);
  };

  if (root !== undefined) {
    inspect(root);
  }

  const sortIds = (left: string, right: string): number =>
    left < right ? -1 : left > right ? 1 : 0;
  const duplicateIdList = [...duplicateIds].sort(sortIds);
  const cycleIdList = [...cycleIds].sort(sortIds);
  return {
    valid: duplicateIdList.length === 0 && cycleIdList.length === 0,
    duplicateIds: duplicateIdList,
    cycleIds: cycleIdList,
  };
}

/**
 * Returns the root-to-node identifier path for a node ID.
 *
 * @param root - The tree root, or `undefined` for an empty tree.
 * @param targetId - Identifier to locate.
 * @returns The inclusive path, or `undefined` if no reachable node has the ID.
 * @complexity O(n) time and O(h) space, where h is the maximum tree depth. Cycles
 * are ignored after their first active-path encounter.
 */
export function findTreePath<T>(
  root: TreeNode<T> | undefined,
  targetId: string,
): readonly string[] | undefined {
  if (root === undefined) {
    return undefined;
  }
  const active = new Set<TreeNode<T>>();
  const path: string[] = [];
  const visit = (node: TreeNode<T>): boolean => {
    if (active.has(node)) {
      return false;
    }
    active.add(node);
    path.push(node.id);
    if (node.id === targetId) {
      return true;
    }
    for (const child of node.children) {
      if (visit(child)) {
        return true;
      }
    }
    path.pop();
    active.delete(node);
    return false;
  };

  return visit(root) ? [...path] : undefined;
}
