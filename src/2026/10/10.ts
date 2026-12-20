import { PriorityQueue, Queue } from 'js-sdsl'
import range from 'lodash/range'
import {
  at,
  Coord,
  findCharPosition,
  get2DKey,
  get4Directions,
  outOfBounds,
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
  return product(input.map(region => parallelBfs(region)))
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

function calculateDistancesFromGoal(parts: string[][][]) {
  const result = []
  for (const part of parts) {
    const goal = findCharPosition(part, 'S')
    const queue = new Queue<[Coord, number]>([[goal, 0] as [Coord, number]])
    const visited = new Set<number>([get2DKey(goal)])

    const distances = part.map(row => row.map(_ => Infinity))

    while (!queue.empty()) {
      const current = queue.pop()!
      distances[current[0][1]][current[0][0]] = current[1]
      for (const d of get4Directions()) {
        const next = step(current[0], d)
        if (
          !outOfBounds(part, next) &&
          !visited.has(get2DKey(next)) &&
          at(part, next) !== '#'
        ) {
          queue.push([next, current[1] + 1])
          visited.add(get2DKey(next))
        }
      }
    }
    result.push(distances)
  }
  return result
}

function parallelBfs(parts: string[][][]) {
  const starts = parts.map(map => findCharPosition(map, '@'))
  const distances = calculateDistancesFromGoal(parts)

  // experimentally chosen - first to succeed was 10, then tried make it as low as possible with same results
  const k = 6
  const queue = new PriorityQueue<[Coord[], number, number]>(
    [
      [starts, sum(starts.map((s, i) => at(distances[i], s)!)), 0] as [
        Coord[],
        number,
        number
      ]
    ],
    (a, b) => a[1] + a[2] * k - (b[1] + b[2] * k)
  )
  let currentDistances = starts.map((c, i) => at(distances[i], c)!)
  const visited = new Set<string>([getMultiKey(starts)])

  while (!queue.empty()) {
    const current = queue.pop()!
    for (const d of get4Directions()) {
      const next = current[0]
        .map(c => step(c, d))
        .map((p, i) => (parts[i][p[1]][p[0]] === '#' ? current[0][i] : p))
      const nextDistances = next.map((c, i) => at(distances[i], c)!)
      if (
        visited.has(getMultiKey(next)) ||
        nextDistances.every((d, i) => d >= currentDistances[i])
      ) {
        continue
      }
      const chars = range(parts.length).map(
        i => parts[i][next[i][1]][next[i][0]]
      )
      if (chars.every(c => c === 'S')) {
        return current[2] + 1
      }
      queue.push([next, sum(nextDistances), current[2] + 1])
      visited.add(getMultiKey(next))
    }
  }
  return Infinity
}
