import { Queue } from 'js-sdsl'
import range from 'lodash/range'
import {
  Coord,
  findCharPosition,
  get2DKey,
  get4Directions,
  parseCharGrid,
  product,
  step,
  sum
} from '../../utils'

type Input = ReturnType<typeof parse>

export function parse(input: string) {
  return input.split('\n\n').map(region => {
    const map = parseCharGrid(region)
    const startIndices = map[1]
      .map((c, i) => [c, i] as [string, number])
      .filter(([c, _]) => c === '@')
      .map(([_, i]) => i)
    return range(startIndices.length).map(i =>
      map.map(line =>
        line.slice(
          startIndices[i] - 1,
          i === startIndices.length - 1 ? line.length : startIndices[i + 1]
        )
      )
    )
  })
}

export function partOne(input: Input) {
  return product(input.map(region => sum(region.map(part => bfs(part)))))
}

export function partTwo(input: Input) {
  let product = 1
  for (const region of input) {
    const i = parallelBfs(region)
    console.log(i)
    product *= i
  }
  return product
  // return product(input.map(region => parallelBfs(region)))
}

function bfs(map: string[][]) {
  const start = findCharPosition(map, '@')

  const queue = new Queue<[Coord, number]>([[start, 0] as [Coord, number]])
  const visited = new Set<number>([get2DKey(start)])

  while (!queue.empty()) {
    const current = queue.pop()!

    for (const d of get4Directions()) {
      const next = step(current[0], d)
      if (visited.has(get2DKey(next))) {
        continue
      }
      const char = map[next[1]][next[0]]
      if (char === 'S') {
        return current[1] + 1
      }
      if (char === '.') {
        queue.push([next, current[1] + 1])
        visited.add(get2DKey(next))
      }
    }
  }
  return Infinity
}

function getMultiKey(positions: Coord[]) {
  return positions.map(p => p.join(',')).join(';')
}

function parallelBfs(parts: string[][][]) {
  const starts = parts.map(map => findCharPosition(map, '@'))

  const queue = new Queue<[Coord[], number]>([[starts, 0] as [Coord[], number]])
  const visited = new Set<string>([getMultiKey(starts)])
  const lengths = new Set<number>()

  while (!queue.empty()) {
    const current = queue.pop()!
    for (const d of get4Directions()) {
      const next = current[0]
        .map(c => step(c, d))
        .map((p, i) => (parts[i][p[1]][p[0]] === '#' ? current[0][i] : p))
      if (!lengths.has(current[1])) {
        lengths.add(current[1])
        console.log(`length: ${current[1]}, size: ${visited.size}`)
      }
      if (visited.has(getMultiKey(next))) {
        continue
      }
      const chars = range(parts.length).map(
        i => parts[i][next[i][1]][next[i][0]]
      )
      if (chars.every(c => c === 'S')) {
        return current[1] + 1
      }
      queue.push([next, current[1] + 1])
      visited.add(getMultiKey(next))
    }
  }
  return Infinity
}
