import { Queue, Stack } from 'js-sdsl'
import range from 'lodash/range'
import {
  at,
  Coord,
  coordsEqual,
  DirectionName,
  get2DKey,
  getDirectionNames,
  oppositeDirectionMap,
  outOfBounds,
  parseCharGrid,
  printMap,
  stepByName,
  sum
} from '../../utils'

type Input = ReturnType<typeof parse>
type Trace = '7' | '|' | '-' | 'L' | 'F' | 'J'

const replacements: Record<string, string> = {
  '7': '┐',
  '|': '│',
  '-': '─',
  L: '└',
  F: '┌',
  J: '┘',
  '.': '·',
  '#': '#'
}

const traceMap: Record<Trace, DirectionName[]> = {
  '7': ['v', '<'],
  '|': ['^', 'v'],
  '-': ['<', '>'],
  L: ['^', '>'],
  F: ['v', '>'],
  J: ['^', '<']
}

type DoubleDirectionKey = `${DirectionName}${DirectionName}`

const directionMap: Partial<Record<DoubleDirectionKey, Trace>> = {
  '<>': '-',
  '<^': 'J',
  '<v': '7',
  '>^': 'L',
  '>v': 'F',
  '^v': '|'
}

const basePrices: Record<Trace, number> = {
  '|': 2,
  '-': 3,
  F: 5,
  '7': 7,
  L: 11,
  J: 13
}
const traces = Object.keys(traceMap)
const isTrace = (x: string | undefined): x is Trace =>
  x !== undefined && traces.includes(x)

export function parse(input: string) {
  return parseCharGrid(input)
}

export function partOne(input: Input) {
  placeSureTraces(input)
  return calculatePrice(input)
}

export function partTwo(input: Input) {
  placeSureTraces(input)
  return placeAllTraces(input)
}

function calculatePrice(input: Input) {
  let price = 0
  for (const y of range(input.length)) {
    for (const x of range(input[y].length)) {
      const char = input[y][x]
      if (isTrace(char)) {
        price += basePrices[char] * (1 + x * 1000 + y)
      }
    }
  }
  return price
}

function print(input: Input) {
  printMap(
    input.map(line =>
      line.map(c => (Object.hasOwn(replacements, c) ? replacements[c] : c))
    )
  )
  console.log()
}

function findOtherEnd(
  map: Input,
  start: Coord,
  initialDirection?: DirectionName,
  endMap?: Set<number>
) {
  const directions = traceMap[at(map, start) as Trace]
  let direction = initialDirection
    ? initialDirection
    : oppositeDirectionMap[
        directions.find(d => at(map, stepByName(start, d)) === '.')!
      ]
  let position = start

  while (true) {
    direction = traceMap[at(map, position) as Trace].find(
      d => d !== oppositeDirectionMap[direction]
    )!
    const next = stepByName(position, direction)
    if (at(map, next) === '.') {
      return position
    } else if (endMap && endMap.has(get2DKey(next))) {
      return next
    }
    position = stepByName(position, direction)
  }
}

let totalTraceCount: number | null = null
function getTotalTraceCount(map: Input) {
  if (totalTraceCount === null) {
    totalTraceCount =
      map.length * map[0].length -
      sum(map.map(line => line.filter(c => c === '#').length))
  }
  return totalTraceCount as number
}

function hasCycle(map: Input, start: Coord) {
  let direction = traceMap[at(map, start) as Trace][0]
  let position = start
  let length = 0
  while (true) {
    direction = traceMap[at(map, position) as Trace].find(
      d => d !== oppositeDirectionMap[direction]
    )!
    const next = stepByName(position, direction)
    length++
    if (at(map, next) === '.') {
      return false
    }
    if (get2DKey(start) === get2DKey(next)) {
      if (length >= getTotalTraceCount(map)) {
        return false
      }
      return true
    }
    position = stepByName(position, direction)
  }
}

function placeAllTraces(map: Input) {
  // first, collect all ends
  const endSet = new Set<number>()
  for (const y of range(map.length)) {
    for (const x of range(map[y].length)) {
      if (map[y][x] === '.') {
        for (const d of getDirectionNames()) {
          if (isEnd(map, [x, y], d)) {
            const firstEnd = stepByName([x, y], d)
            endSet.add(get2DKey(firstEnd))
            endSet.add(get2DKey(findOtherEnd(map, firstEnd)))
          }
        }
      }
    }
  }

  // next find all islands with dots, and find all coverings without cycles
  const visited = new Set<number>()
  const covering: {
    island: Island
    islandStart: Coord
    coverings: [Coord, Trace][][]
  }[] = []

  for (const y of range(map.length)) {
    for (const x of range(map[y].length)) {
      if (map[y][x] === '.' && !visited.has(get2DKey([x, y]))) {
        // found an island
        const coverings = fillIsland(map, [x, y], endSet)
        coverings.coverings[0].forEach(([position]) => {
          visited.add(get2DKey(position))
        })

        if (coverings.coverings.length === 1) {
          coverings.coverings[0].forEach(([position, trace]) => {
            map[position[1]][position[0]] = trace
          })
        }

        if (coverings.coverings.length > 1) {
          covering.push({ islandStart: [x, y], ...coverings })
        }
      }
    }
  }

  if (covering.length === 0) {
    return calculatePrice(map)
  }

  const tried = covering.map(c => 0)
  let islandCounter = 0

  while (islandCounter >= 0) {
    if (tried[islandCounter] >= covering[islandCounter].coverings.length) {
      covering[islandCounter].coverings[0].forEach(c => {
        map[c[0][1]][c[0][0]] = '.'
      })
      tried[islandCounter] = 0
      islandCounter--
      continue
    }

    // apply new covering
    covering[islandCounter].coverings[tried[islandCounter]++].forEach(c => {
      map[c[0][1]][c[0][0]] = c[1]
    })

    // check cycles
    if (
      !covering[islandCounter].island.ends.some(end =>
        hasCycle(map, end.position)
      )
    ) {
      islandCounter++
      if (islandCounter >= covering.length) {
        // gg
        print(map)
        return calculatePrice(map)
      }
    }
  }
}

type Island = {
  ends: { position: Coord; direction: DirectionName }[]
  dots: Coord[]
}

function mapIsland(
  map: Input,
  start: Coord,
  endSet: Set<number>
): Island {
  // first find out all positions and ends
  const queue = new Queue([start])
  const visited = new Set<number>([get2DKey(start)])
  const ends: { position: Coord; direction: DirectionName }[] = []
  const dots: Coord[] = []

  while (!queue.empty()) {
    const current = queue.pop()!
    dots.push(current)
    for (const d of getDirectionNames()) {
      const next = stepByName(current, d)
      if (visited.has(get2DKey(next))) {
        continue
      }
      visited.add(get2DKey(next))

      if (!outOfBounds(map, next)) {
        if (endSet.has(get2DKey(next))) {
          ends.push({
            position: next,
            direction: traceMap[at(map, next) as Trace].find(
              d => at(map, stepByName(next, d)) === '.'
            )!
          })
        } else if (at(map, next) === '.') {
          queue.push(next)
        }
      }
    }
  }

  return { ends, dots }
}

type Item = {
  index: number
  position: Coord
  usedTraces: Trace[]
}
function fillIsland(map: Input, start: Coord, endSet: Set<number>) {
  // dfs with backtracking - if no options work for a position, go back
  const stack = new Stack<Item>([{ index: 0, position: start, usedTraces: [] }])
  const inStack = new Set<number>()

  const island = mapIsland(map, start, endSet)
  const coverings: [Coord, Trace][][] = []

  while (!stack.empty()) {
    const { index, position, usedTraces } = stack.top()!
    const [connections, dots] = getConnectionsAndDots(map, position)

    const options = possibleTraces(connections, dots).filter(
      option => !usedTraces.includes(option)
    )

    if (options.length === 0) {
      map[position[1]][position[0]] = '.'
      stack.pop()
      inStack.delete(get2DKey(position))
      continue
    }

    map[position[1]][position[0]] = options[0]
    usedTraces.push(options[0])

    if (index >= island.dots.length - 1) {
      if (!island.ends.some(end => hasCycle(map, end.position))) {
        coverings.push(island.dots.map(dot => [dot, at(map, dot) as Trace]))
      }
    } else {
      const next = island.dots[index + 1]
      stack.push({
        index: index + 1,
        position: next,
        usedTraces: []
      })
    }
  }

  return { coverings, island }
}

function getTrace(directions: DirectionName[]): Trace {
  return directionMap[directions.sort().join('') as DoubleDirectionKey]!
}

function isEnd(map: Input, from: Coord, direction: DirectionName) {
  const c = at(map, stepByName(from, direction))
  return isTrace(c) && traceMap[c].includes(oppositeDirectionMap[direction])
}

function placeSureTraces(input: Input) {
  for (const y of range(input.length)) {
    for (const x of range(input[y].length)) {
      // if it's a dot, process + follow neighbours
      if (input[y][x] === '.') processField(input, [x, y])
    }
  }
}

function getConnectionsAndDots(map: Input, [x, y]: Coord) {
  const connections: DirectionName[] = []
  const dots: DirectionName[] = []
  for (const d of getDirectionNames()) {
    const moved = stepByName([x, y], d)
    if (outOfBounds(map, moved)) {
      continue
    }
    const char = map[moved[1]][moved[0]]

    if (isTrace(char) && traceMap[char].includes(oppositeDirectionMap[d])) {
      connections.push(d)
    } else if (char === '.') {
      dots.push(d)
    }
  }
  return [connections, dots] satisfies [DirectionName[], DirectionName[]]
}

function possibleTraces(connections: DirectionName[], dots: DirectionName[]) {
  if (connections.length + dots.length < 2 || connections.length > 2) {
    return []
  }

  if (connections.length === 2) {
    return [getTrace(connections)]
  }

  return connections.length > 0
    ? dots.map(dot => getTrace([connections[0], dot]))
    : [...dots].flatMap(d1 =>
        [...dots].filter(d2 => d1 !== d2).map(d2 => getTrace([d1, d2]))
      )
}

function processField(map: Input, [x, y]: Coord) {
  const [connections, dots] = getConnectionsAndDots(map, [x, y])
  if (connections.length === 2 || dots.length + connections.length === 2) {
    map[y][x] = getTrace([
      ...connections,
      ...(connections.length === 2 ? [] : dots)
    ])

    for (const dot of dots) {
      processField(map, stepByName([x, y], dot))
    }
  }
}
