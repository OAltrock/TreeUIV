export type Node = {
  name: string;
  parentName: string | null;
  children?: Node[];
}

export function calculateDepth(node: Node): Record<string, number> {
  const depth: Record<string, number> = {};
  function traverse(n: Node): number {
    if (!n.children?.length) {
      depth[n.name] = 1;
      return 1;
    } else {
      const childDepths =
        1 + n.children.reduce((acc, child) => acc + traverse(child), 0);
      depth[n.name] = childDepths;
      return childDepths;
    }
  }
  traverse(node);
  return depth;
}
