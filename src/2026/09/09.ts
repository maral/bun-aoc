import range from 'lodash/range'
import {
  Coord,
  DirectionName,
  getDirectionNames,
  oppositeDirectionMap,
  outOfBounds,
  parseCharGrid,
  printMap,
  stepByName
} from '../../utils'

type Input = ReturnType<typeof parse>
type Trace = '7' | '|' | '-' | 'L' | 'F' | 'J'

const traceMap: Record<Trace, DirectionName[]> = {
  '7': ['v', '<'],
  '|': ['^', 'v'],
  '-': ['<', '>'],
  L: ['^', '>'],
  F: ['v', '>'],
  J: ['^', '<']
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
const isTrace = (x: string): x is Trace => traces.includes(x)

export function parse(input: string) {
  return parseCharGrid(input)
}

export function partOne(input: Input) {
  for (const y of range(input.length)) {
    for (const x of range(input[y].length)) {
      // if it's a dot, process + follow neighbours
      if (input[y][x] === '.') processField(input, [x, y])
    }
  }
  return calculatePrice(input)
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

function processField(input: Input, [x, y]: Coord) {
  const connections: DirectionName[] = []
  const dots: DirectionName[] = []
  for (const d of getDirectionNames()) {
    const moved = stepByName([x, y], d)
    if (outOfBounds(input, moved)) {
      continue
    }
    const char = input[moved[1]][moved[0]]

    if (isTrace(char) && traceMap[char].includes(oppositeDirectionMap[d])) {
      connections.push(d)
    } else if (char === '.') {
      dots.push(d)
    }
  }
  if (connections.length === 2 || dots.length + connections.length === 2) {
    const search = [...connections, ...(connections.length === 2 ? [] : dots)]
    const [trace] = Object.entries(traceMap).find(([_, directions]) =>
      search.every(d => directions.includes(d))
    )!
    input[y][x] = trace

    for (const dot of dots) {
      processField(input, stepByName([x, y], dot))
    }
  }
}

export function partTwo(input: Input) {}
