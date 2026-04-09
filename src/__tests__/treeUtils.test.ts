import { describe, it, expect } from '@jest/globals'
import { calculateDepth, type Node } from '@/utils/treeUtils'

const tree: Node = {
  name: 'root',
  parentName: null,
  children: [
    {
      name: 'a',
      parentName: 'root',
      children: [
        { name: 'a1', parentName: 'a', children: [] },
        { name: 'a2', parentName: 'a', children: [] },
      ],
    },
    { name: 'b', parentName: 'root', children: [] },
  ],
}

describe('calculateDepth', () => {
  it('leaf nodes have depth 1', () => {
    const depth = calculateDepth(tree)
    expect(depth['a1']).toBe(1)
    expect(depth['a2']).toBe(1)
    expect(depth['b']).toBe(1)
  })

  it('parent depth equals sum of children depths + 1', () => {
    const depth = calculateDepth(tree)
    expect(depth['a']).toBe(3) // 1 + a1(1) + a2(1)
  })

  it('root depth covers the whole tree', () => {
    const depth = calculateDepth(tree)
    expect(depth['root']).toBe(5) // 1 + a(3) + b(1)
  })

  it('single node tree has depth 1', () => {
    const single: Node = { name: 'only', parentName: null, children: [] }
    const depth = calculateDepth(single)
    expect(depth['only']).toBe(1)
  })
})
