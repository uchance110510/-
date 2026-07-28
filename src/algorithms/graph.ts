/** A directed weighted edge. Weights must be finite, non-negative numbers. */
export interface GraphEdge {
  readonly from: string;
  readonly to: string;
  readonly weight?: number;
}

export interface Graph {
  readonly nodeIds: readonly string[];
  readonly edges: readonly GraphEdge[];
}

export interface ShortestPathResult {
  readonly distance: number;
  readonly path: readonly string[];
}

const compareIds = (left: string, right: string): number =>
  left < right ? -1 : left > right ? 1 : 0;

function adjacencyFor(graph: Graph): ReadonlyMap<string, readonly GraphEdge[]> {
  const nodes = new Set(graph.nodeIds);
  const adjacency = new Map<string, GraphEdge[]>();
  for (const nodeId of nodes) {
    adjacency.set(nodeId, []);
  }
  for (const edge of graph.edges) {
    const weight = edge.weight ?? 1;
    if (!nodes.has(edge.from) || !nodes.has(edge.to)) {
      throw new Error(`Edge references an unknown node: ${edge.from} -> ${edge.to}`);
    }
    if (!Number.isFinite(weight) || weight < 0) {
      throw new Error(`Edge weight must be a finite non-negative number: ${edge.from} -> ${edge.to}`);
    }
    adjacency.get(edge.from)?.push({ ...edge, weight });
  }
  for (const edges of adjacency.values()) {
    edges.sort((left, right) => compareIds(left.to, right.to) || (left.weight ?? 1) - (right.weight ?? 1));
  }
  return adjacency;
}

/**
 * Traverses all nodes reachable from `startId` in deterministic breadth-first order.
 *
 * @param graph - A directed graph with an explicit node collection.
 * @param startId - The node from which traversal begins.
 * @returns Reachable node IDs, including the start node; empty if it is unknown.
 * @complexity O(V + E) time and O(V) space. Duplicate edges and cycles are visited once.
 */
export function breadthFirstSearch(graph: Graph, startId: string): readonly string[] {
  const adjacency = adjacencyFor(graph);
  if (!adjacency.has(startId)) {
    return [];
  }
  const visited = new Set<string>([startId]);
  const result: string[] = [];
  const queue = [startId];
  for (let index = 0; index < queue.length; index += 1) {
    const nodeId = queue[index];
    if (nodeId === undefined) {
      continue;
    }
    result.push(nodeId);
    for (const edge of adjacency.get(nodeId) ?? []) {
      if (!visited.has(edge.to)) {
        visited.add(edge.to);
        queue.push(edge.to);
      }
    }
  }
  return result;
}

/**
 * Traverses all nodes reachable from `startId` in deterministic depth-first order.
 *
 * @param graph - A directed graph with an explicit node collection.
 * @param startId - The node from which traversal begins.
 * @returns Reachable node IDs, including the start node; empty if it is unknown.
 * @complexity O(V + E) time and O(V) space. Cycles and duplicate edges are visited once.
 */
export function depthFirstSearch(graph: Graph, startId: string): readonly string[] {
  const adjacency = adjacencyFor(graph);
  if (!adjacency.has(startId)) {
    return [];
  }
  const visited = new Set<string>();
  const result: string[] = [];
  const visit = (nodeId: string): void => {
    if (visited.has(nodeId)) {
      return;
    }
    visited.add(nodeId);
    result.push(nodeId);
    for (const edge of adjacency.get(nodeId) ?? []) {
      visit(edge.to);
    }
  };
  visit(startId);
  return result;
}

/**
 * Computes a minimum-distance path using Dijkstra's algorithm.
 *
 * @param graph - A directed graph whose edge weights are finite and non-negative.
 * @param startId - Path origin.
 * @param targetId - Destination node.
 * @returns Distance and inclusive node path, or `undefined` when either node is
 * unknown or no directed route exists. Equal-cost alternatives follow deterministic
 * lexical edge and frontier ordering.
 * @complexity O((V + E) log V) time and O(V + E) space using a sorted frontier.
 */
export function shortestPath(
  graph: Graph,
  startId: string,
  targetId: string,
): ShortestPathResult | undefined {
  const adjacency = adjacencyFor(graph);
  if (!adjacency.has(startId) || !adjacency.has(targetId)) {
    return undefined;
  }
  const distance = new Map<string, number>([[startId, 0]]);
  const paths = new Map<string, readonly string[]>([[startId, [startId]]]);
  const frontier: Array<{ readonly nodeId: string; readonly distance: number }> = [
    { nodeId: startId, distance: 0 },
  ];

  while (frontier.length > 0) {
    frontier.sort((left, right) => left.distance - right.distance || compareIds(left.nodeId, right.nodeId));
    const current = frontier.shift();
    if (current === undefined || current.distance !== distance.get(current.nodeId)) {
      continue;
    }
    if (current.nodeId === targetId) {
      const path = paths.get(targetId);
      return path === undefined ? undefined : { distance: current.distance, path };
    }
    const currentPath = paths.get(current.nodeId);
    if (currentPath === undefined) {
      continue;
    }
    for (const edge of adjacency.get(current.nodeId) ?? []) {
      const candidateDistance = current.distance + (edge.weight ?? 1);
      const candidatePath = [...currentPath, edge.to];
      const knownDistance = distance.get(edge.to);
      if (knownDistance === undefined || candidateDistance < knownDistance) {
        distance.set(edge.to, candidateDistance);
        paths.set(edge.to, candidatePath);
        frontier.push({ nodeId: edge.to, distance: candidateDistance });
      }
    }
  }
  return undefined;
}
